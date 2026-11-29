import numpy as np

rng = np.random.default_rng(0)

# 1. Data: a mixture of 8 Gaussians on a circle of radius 2, standard deviation s = 0.15.
# Source: x0 ~ N(0, I). Path: x_t = (1 - t) x0 + t x1, from noise (t = 0) to data (t = 1).
K, R, s = 8, 2.0, 0.15
mu = R * np.stack([np.cos(2 * np.pi * np.arange(K) / K), np.sin(2 * np.pi * np.arange(K) / K)], 1)

def sample_data(n):
    return mu[rng.integers(K, size=n)] + s * rng.normal(size=(n, 2))

# 2. The exact marginal velocity. Given component k, (x_t, x1) is jointly Gaussian:
# x_t ~ N(t mu_k, c_t I) with c_t = (1 - t)^2 + t^2 s^2, and
# E[x1 - x0 | x_t, k] is linear in x_t. Average over k with posterior weights.
def v_star(x, t):
    c = (1 - t) ** 2 + t ** 2 * s ** 2
    d = x[:, None, :] - t * mu[None]                                   # (n, K, 2)
    logw = -(d ** 2).sum(-1) / (2 * c); w = np.exp(logw - logw.max(1, keepdims=True)); w /= w.sum(1, keepdims=True)
    # E[x1 | x_t, k] = mu_k + t s^2 / c * d,  E[x0 | x_t, k] = -(1 - t) / c * d
    cond = mu[None] + (t * s ** 2 - (1 - t)) / c * d                  # E[x1 - x0 | x_t, k]
    return (w[..., None] * cond).sum(1)

def score(x, t):
    """Exact score of p_t, for checking the velocity-score identity."""
    c = (1 - t) ** 2 + t ** 2 * s ** 2
    d = x[:, None, :] - t * mu[None]
    logw = -(d ** 2).sum(-1) / (2 * c); w = np.exp(logw - logw.max(1, keepdims=True)); w /= w.sum(1, keepdims=True)
    return (w[..., None] * (-d / c)).sum(1)

def integrate(v, x, steps, rk4=False):
    h = 1.0 / steps
    for i in range(steps):
        t = i * h
        if rk4:
            k1 = v(x, t); k2 = v(x + h / 2 * k1, t + h / 2); k3 = v(x + h / 2 * k2, t + h / 2); k4 = v(x + h * k3, t + h)
            x = x + h / 6 * (k1 + 2 * k2 + 2 * k3 + k4)
        else:
            x = x + h * v(x, t)
    return x

def quality(x):
    """Mean distance to the nearest mode centre (data: about s * sqrt(pi/2) = 0.188), and the mode counts."""
    dist = np.linalg.norm(x[:, None] - mu[None], axis=-1)
    return dist.min(1).mean(), np.bincount(dist.argmin(1), minlength=K)

z = rng.normal(size=(4000, 2))
x_exact = integrate(v_star, z, 200, rk4=True)
q, counts = quality(x_exact)
print(f"exact flow, RK4 200 steps: mean distance to nearest mode {q:.3f} (data {quality(sample_data(4000))[0]:.3f}); "
      f"samples per mode {counts.min()}..{counts.max()} of 4000")
for n in [1, 2, 4, 8, 32]:
    print(f"   Euler, {n:2d} step{'s' if n > 1 else ' '}: mean distance {quality(integrate(v_star, z, n))[0]:.3f}")

# 3. Conditional flow matching = flow matching, up to a constant. Regress on the per-sample
# target x1 - x0 (CFM) or on the true marginal velocity (FM), at the same points.
n = 100000
x0, x1 = rng.normal(size=(n, 2)), sample_data(n)
tb = rng.integers(400, size=n); t = (tb + 0.5) / 400            # t on a fine grid, so v_star can be evaluated in groups
xt = (1 - t)[:, None] * x0 + t[:, None] * x1
target_c = x1 - x0                                                  # per-sample (conditional) target
target_m = np.zeros((n, 2))                                         # true marginal velocity at the same points
for b in range(400):
    idx = tb == b; target_m[idx] = v_star(xt[idx], (b + 0.5) / 400)

# A model that can be fitted exactly: v_theta(x, t) = W^T phi(x, t), with 600 random Fourier features.
F = 600
Om, ph = rng.normal(size=(3, F)) * np.array([[1.2], [1.2], [4.0]]), rng.uniform(0, 2 * np.pi, F)
def phi(x, t):
    return np.sqrt(2 / F) * np.cos(np.c_[x, t] @ Om + ph)
P = phi(xt, t)
A = P.T @ P + 1e-3 * np.eye(F)
W_c = np.linalg.solve(A, P.T @ target_c)
W_m = np.linalg.solve(A, P.T @ target_m)
loss = lambda W, y: np.mean(((P @ W - y) ** 2).sum(1))
print(f"fitted on CFM targets: CFM loss {loss(W_c, target_c):.4f}, FM loss {loss(W_c, target_m):.4f}")
print(f"fitted on FM targets:  CFM loss {loss(W_m, target_c):.4f}, FM loss {loss(W_m, target_m):.4f}")
print(f"CFM loss - FM loss is the same for both: {loss(W_c, target_c) - loss(W_c, target_m):.4f} vs {loss(W_m, target_c) - loss(W_m, target_m):.4f};"
      f" relative difference of the two fitted fields {np.linalg.norm(P @ (W_c - W_m)) / np.linalg.norm(P @ W_m):.4f}")
v_fit = lambda x, t: phi(x, np.full(len(x), t)) @ W_c
print(f"samples from the fitted model, RK4 100 steps: mean distance {quality(integrate(v_fit, z, 100, rk4=True))[0]:.3f}")

# 4. Straightness, and reflow. For the exact flow, compare E||x1 - z||^2 with E int ||v||^2 dt
# (equal only for straight paths). Then refit on the coupled pairs (z, x1 = flow(z)): rectified flow.
def path_energy(v, x, steps=200):
    h, e = 1.0 / steps, 0.0
    for i in range(steps):
        u = v(x, (i + 0.5) * h); e += h * (u ** 2).sum(1).mean(); x = x + h * u
    return e, x
e, xe = path_energy(v_star, z)
print(f"1-rectified (exact) flow: E int|v|^2 dt = {e:.3f}, E|x1 - x0|^2 = {((xe - z) ** 2).sum(1).mean():.3f}")
z2 = rng.normal(size=(n, 2))
pairs_x1 = integrate(v_star, z2, 100, rk4=True)
xt2 = (1 - t)[:, None] * z2 + t[:, None] * pairs_x1
P2 = phi(xt2, t)
W_r = np.linalg.solve(P2.T @ P2 + 1e-3 * np.eye(F), P2.T @ (pairs_x1 - z2))
v_re = lambda x, t: phi(x, np.full(len(x), t)) @ W_r
e2, xe2 = path_energy(v_re, z)
print(f"2-rectified (reflowed) fit: E int|v|^2 dt = {e2:.3f}, E|x1 - x0|^2 = {((xe2 - z) ** 2).sum(1).mean():.3f}")
for k in [1, 2, 4]:
    print(f"   {k} Euler step{'s' if k > 1 else ' '}: first fit {quality(integrate(v_fit, z, k))[0]:.3f}, reflowed {quality(integrate(v_re, z, k))[0]:.3f}")

# 5. Diffusion link: for this path the score is a linear function of the velocity,
# grad log p_t(x) = (t v(x, t) - x) / (1 - t). Check it against the exact score.
xs = sample_data(1000) * 0.6 + rng.normal(size=(1000, 2)) * 0.5
for tt in [0.2, 0.5, 0.8]:
    lhs, rhs = score(xs, tt), (tt * v_star(xs, tt) - xs) / (1 - tt)
    print(f"t = {tt}: max |score - (t v - x)/(1 - t)| = {np.abs(lhs - rhs).max():.1e}")
