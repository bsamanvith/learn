"""The Fokker–Planck equation: every number in the text, checked.

Run: python3 curriculum/chapters/math/ode/fokker-planck/sims/fokker_planck.py

The density is computed by a finite-volume scheme for dp/dt = d/dx( T pi d/dx(p/pi) ), pi = e^{-U/T},
which is the Fokker–Planck equation of dX = -U'(X) dt + sqrt(2T) dW written in detailed-balance form.
The scheme keeps pi exactly stationary and is symmetric after a diagonal rescaling, so p_t = exp(At) p_0
comes from one eigendecomposition. Particles are simulated by Euler–Maruyama for comparison.
"""

import numpy as np

rng = np.random.default_rng(0)


def fp_operator(U, Tmp, x):
    """Finite-volume FP generator on cell centres x, for potential U and temperature Tmp. Returns A (dp/dt = A p)."""
    dx = x[1] - x[0]
    pi = np.exp(-(U(x) - U(x).min()) / Tmp)
    n = len(x)
    A = np.zeros((n, n))
    for i in range(n - 1):
        c = Tmp * np.sqrt(pi[i] * pi[i + 1]) / dx ** 2  # conductance of the face between i and i+1
        # flux i -> i+1 is c (p_i/pi_i - p_{i+1}/pi_{i+1}) dx
        A[i, i] -= c / pi[i]; A[i, i + 1] += c / pi[i + 1]
        A[i + 1, i + 1] -= c / pi[i + 1]; A[i + 1, i] += c / pi[i]
    return A, pi


def evolver(A, pi):
    """exp(At) via the symmetric matrix S = D^{-1/2} A D^{1/2}, D = diag(pi)."""
    s = np.sqrt(pi)
    S = A * s[None, :] / s[:, None]
    S = 0.5 * (S + S.T)
    lam, V = np.linalg.eigh(S)
    def at(p0, t):
        return s * (V @ (np.exp(lam * t) * (V.T @ (p0 / s))))
    return lam, at


# 1. The derivation, checked on OU: dX = -theta X dt + sigma dW from N(2, 0.25), against the exact Gaussian.
theta, sigma = 1.0, 1.0
x = np.linspace(-5, 5, 801); dx = x[1] - x[0]
A, pi = fp_operator(lambda z: theta * z ** 2 / 2, sigma ** 2 / 2, x)
lam, at = evolver(A, pi)
gauss = lambda z, m, v: np.exp(-(z - m) ** 2 / (2 * v)) / np.sqrt(2 * np.pi * v)
p0 = gauss(x, 2.0, 0.25)
for t in (0.5, 1.5, 4.0):
    m, v = 2 * np.exp(-theta * t), 0.25 * np.exp(-2 * theta * t) + sigma ** 2 / (2 * theta) * (1 - np.exp(-2 * theta * t))
    pt = at(p0, t)
    print(f"1. OU at t = {t}: L1 distance FP solver vs exact N({m:.4f}, {v:.4f}) = {np.sum(np.abs(pt - gauss(x, m, v))) * dx:.1e}, mass = {pt.sum() * dx:.6f}")
print(f"   OU spectrum (first four decay rates): {np.round(-np.sort(lam)[::-1][:4], 4)}  (theory 0, theta, 2 theta, 3 theta)")

# 2. Double well U = (x^2 - 1)^2 at temperature T = 0.25: stationary density, relaxation and Kramers.
U = lambda z: (z ** 2 - 1) ** 2
Tmp = 0.25
x = np.linspace(-2.2, 2.2, 881); dx = x[1] - x[0]
A, pi = fp_operator(U, Tmp, x)
lam, at = evolver(A, pi)
rates = -np.sort(lam)[::-1]
kramers = np.sqrt(8 * 4) / (2 * np.pi) * np.exp(-1 / Tmp)
print(f"2. double well, T = {Tmp}: slowest nonzero decay rate = {rates[1]:.5f}, next = {rates[2]:.3f}")
print(f"   Kramers: escape rate k = sqrt(U''(1)|U''(0)|)/(2 pi) e^(-dU/T) = {kramers:.5f}; relaxation rate 2k = {2 * kramers:.5f}")
print(f"   so the mean time to hop wells is about 1/k = {1 / kramers:.0f}, against an intra-well relaxation time of about {1 / rates[2]:.2f}")
Z = pi.sum() * dx
print(f"   stationary density e^(-U/T)/Z: mass in x > 0 = {pi[x > 0].sum() * dx / Z:.4f}, density at x = 0 relative to x = 1: {np.exp(-1 / Tmp):.4f}")

# 3. Start everything in the left well; mass in the right well over time, FP vs 20,000 Langevin particles.
p0 = gauss(x, -1.0, 0.01)
P, h = 20_000, 0.002
X = rng.normal(-1.0, 0.1, P)
tnow, marks = 0.0, [5, 20, 50, 100]
right = lambda p: p[x > 0].sum() * dx
kl = lambda p: np.sum(np.where(p > 1e-300, p * np.log(np.maximum(p, 1e-300) / (pi / Z)), 0)) * dx
for tm in marks:
    while tnow < tm - 1e-9:
        X += -4 * X * (X ** 2 - 1) * h + np.sqrt(2 * Tmp * h) * rng.standard_normal(P)
        tnow += h
    pt = at(p0, tm)
    pred = 0.5 * (1 - np.exp(-rates[1] * tm))
    print(f"3. t = {tm:>3}: right-well mass FP {right(pt):.4f}, particles {np.mean(X > 0):.4f}, two-state model 0.5(1 - e^(-2kt)) with the exact rate {pred:.4f};  KL(p_t || pi) = {kl(pt):.4f}")

# 4. KL decreases at the rate of the relative Fisher information: dKL/dt = -T * int p |d/dx log(p/pi)|^2.
p_a, p_b = at(p0, 1.0), at(p0, 1.0 + 1e-3)
ratio = np.log(np.maximum(p_a, 1e-300) / pi)
fisher = Tmp * np.sum(0.5 * (p_a[1:] + p_a[:-1]) * (np.diff(ratio) / dx) ** 2) * dx
print(f"4. at t = 1: dKL/dt (finite difference) = {(kl(p_b) - kl(p_a)) / 1e-3:.4f},  -T * Fisher = {-fisher:.4f}")

# 5. Probability-flow ODE in the double well: x' = -U'(x) - T d/dx log p_t(x), particles moved deterministically.
#    Heun's method (RK2) with h = 0.01; Euler at the same step loses about 12% of the crossing mass (0.057 at t = 5).
def vel(z, t):
    sc = np.gradient(np.log(np.maximum(at(p0, t), 1e-300)), dx)
    return -4 * z * (z ** 2 - 1) - Tmp * np.interp(z, x, sc)
Xo = rng.normal(-1.0, 0.1, P)
h, tnow = 0.01, 0.0
for tm in (5, 20):
    while tnow < tm - 1e-9:
        k1 = vel(Xo, tnow); k2 = vel(Xo + h * k1, tnow + h)
        Xo += h / 2 * (k1 + k2); tnow += h
    print(f"5. probability-flow ODE at t = {tm}: right-well mass {np.mean(Xo > 0):.4f} (FP {right(at(p0, tm)):.4f}); no randomness after t = 0")

# 6. Reverse-time SDE with the exact score: data = 0.3 N(-2, 0.25^2) + 0.7 N(1.5, 0.5^2), forward dX = -X dt + sqrt(2) dW to T = 5.
w, mu, sd = np.array([0.3, 0.7]), np.array([-2.0, 1.5]), np.array([0.25, 0.5])
def score(z, t):
    m, v = mu * np.exp(-t), sd ** 2 * np.exp(-2 * t) + 1 - np.exp(-2 * t)
    comp = w * np.exp(-(z[:, None] - m) ** 2 / (2 * v)) / np.sqrt(v)
    r = comp / comp.sum(1, keepdims=True)
    return np.sum(r * (-(z[:, None] - m) / v), 1)
Tend, N = 5.0, 1000
hr = Tend / N
for name, stoch in (("reverse SDE", True), ("reverse probability-flow ODE", False)):
    Y = rng.standard_normal(P)
    for i in range(N):
        t = Tend - i * hr
        drift = -Y - (2.0 if stoch else 1.0) * score(Y, t)  # f - g^2 score (SDE) or f - g^2/2 score (ODE), g^2 = 2
        Y = Y - hr * drift + (np.sqrt(2 * hr) * rng.standard_normal(P) if stoch else 0)
    L, R = Y[Y < 0], Y[Y >= 0]
    print(f"6. {name}: fraction left {len(L) / P:.3f} (0.3), left mean/sd {L.mean():.3f}/{L.std():.3f} (-2/0.25), right mean/sd {R.mean():.3f}/{R.std():.3f} (1.5/0.5)")

# 7. Zero-flux stationary density with multiplicative noise: CIR dX = (a - bX) dt + sigma sqrt(X) dW.
#    p ∝ g^-2 exp(int 2f/g^2) = x^(2a/sigma^2 - 1) e^(-2bx/sigma^2): Gamma(shape 2a/sigma^2, rate 2b/sigma^2).
a_, b_, s_ = 1.0, 1.0, 1.0
Xc, h = np.ones(P), 0.002
for _ in range(int(20 / h)):
    Xp = np.maximum(Xc, 0)
    Xc = Xc + (a_ - b_ * Xp) * h + s_ * np.sqrt(Xp * h) * rng.standard_normal(P)
Xc = np.maximum(Xc, 0)
k_, r_ = 2 * a_ / s_ ** 2, 2 * b_ / s_ ** 2
print(f"7. CIR at t = 20: mean {Xc.mean():.4f}, variance {Xc.var():.4f}; Gamma(shape {k_:.0f}, rate {r_:.0f}) has mean {k_ / r_:.4f}, variance {k_ / r_ ** 2:.4f};"
      f" P(X < 0.5) = {np.mean(Xc < 0.5):.4f} vs {1 - np.exp(-1) * 2:.4f}")
