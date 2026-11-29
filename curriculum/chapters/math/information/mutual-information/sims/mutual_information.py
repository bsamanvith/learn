"""Every number in the mutual-information chapter and its exercises.

Run: python3 sims/mutual_information.py
"""
import math
import numpy as np
from scipy.special import logsumexp

rng = np.random.default_rng(8)
H = lambda p: -sum(x * math.log2(x) for x in np.ravel(p) if x > 0)
h2 = lambda e: H([e, 1 - e])


def mi(P):
    P = np.asarray(P, float); P = P / P.sum()
    return H(P.sum(1)) + H(P.sum(0)) - H(P)


print("1. Hook: X uniform on {-2,...,2}, Y = X^2")
xs = np.arange(-2, 3); ys = xs ** 2
P = np.zeros((5, 3)); [P.__setitem__((i, [0, 1, 4].index(ys[i])), 0.2) for i in range(5)]
cov = np.mean(xs * ys) - xs.mean() * ys.mean()
print(f"  Cov(X, Y) = {cov:.3f}; H(X) = {H(np.full(5, 0.2)):.3f} bits, H(Y) = {H(P.sum(0)):.3f}, I(X; Y) = {mi(P):.3f} bits")

print("\n2. Medical test: prevalence 1%, sensitivity 0.9, specificity 0.95")
P = np.array([[0.01 * 0.9, 0.01 * 0.1], [0.99 * 0.05, 0.99 * 0.95]])
print(f"  H(D) = {H(P.sum(1)):.4f} bits, H(T) = {H(P.sum(0)):.4f}, I(D; T) = {mi(P):.4f} bits = {mi(P) / H(P.sum(1)):.1%} of H(D)")
P2 = np.array([[0.5 * 0.9, 0.5 * 0.1], [0.5 * 0.05, 0.5 * 0.95]])
print(f"  at prevalence 50%: I(D; T) = {mi(P2):.4f} bits of H(D) = 1")

print("\n3. Binary symmetric channel, flip probability eps")
for e in [0.0, 0.1, 0.25, 0.5]:
    print(f"  eps = {e}: capacity 1 - H(eps) = {1 - h2(e):.4f} bits")
q = np.linspace(0.01, 0.99, 99)
Iq = [mi(np.array([[a * 0.9, a * 0.1], [(1 - a) * 0.1, (1 - a) * 0.9]])) for a in q]
print(f"  eps = 0.1: I maximised at input P(X=1) = {q[int(np.argmax(Iq))]:.2f}, I = {max(Iq):.4f}")
print(f"  two BSC(0.1) in series: effective eps = {0.1 * 0.9 * 2:.2f}, I(X; Z) = {1 - h2(0.18):.4f} <= I(X; Y) = {1 - h2(0.1):.4f}")

print("\n4. Gaussians with correlation rho: I = -(1/2) log2(1 - rho^2)")
for r in [0.5, 0.9, 0.99, 0.999]:
    print(f"  rho = {r}: I = {-0.5 * math.log2(1 - r * r):.4f} bits = {-0.5 * math.log(1 - r * r):.4f} nats")

print("\n5. XOR: X, Y fair and independent, Z = X xor Y")
J = np.zeros((2, 2, 2))
for x in (0, 1):
    for y in (0, 1):
        J[x, y, x ^ y] = 0.25
Ixy = mi(J.sum(2)); Ixz = mi(J.sum(1))
Ixy_z = sum(J[:, :, z].sum() * mi(J[:, :, z]) for z in (0, 1))
print(f"  I(X; Y) = {Ixy:.3f}, I(X; Z) = {Ixz:.3f}, I(X; Y | Z) = {Ixy_z:.3f}")

print("\n6. Fano: 26 letters, H(X | Y) = 2 bits")
print(f"  P_e >= (H(X|Y) - 1) / log2(25) = {(2 - 1) / math.log2(25):.4f}")

print("\n7. Plug-in bias: X, Y independent uniform on 10 values")
for n in [200, 2000]:
    est = []
    for _ in range(500):
        x = rng.integers(0, 10, n); y = rng.integers(0, 10, n)
        C = np.zeros((10, 10)); np.add.at(C, (x, y), 1); est.append(mi(C))
    print(f"  n = {n}: mean plug-in I = {np.mean(est):.4f} bits (truth 0); Miller-Madow (|X|-1)(|Y|-1)/(2 n ln 2) = {81 / (2 * n * math.log(2)):.4f}")

print("\n8. InfoNCE with the optimal critic f(x, y) = log p(y | x) - log p(y), correlated Gaussians")
def infonce(rho, K, batches=200):
    vals = []
    for _ in range(batches):
        x = rng.normal(size=K); y = rho * x + math.sqrt(1 - rho ** 2) * rng.normal(size=K)
        # critic matrix F[i, j] = log p(y_j | x_i) - log p(y_j)
        F = (-(y[None, :] - rho * x[:, None]) ** 2 / (2 * (1 - rho ** 2)) - 0.5 * math.log(1 - rho ** 2)) + y[None, :] ** 2 / 2
        vals.append(np.mean(np.diag(F) - logsumexp(F, axis=1)) + math.log(K))
    return np.mean(vals)
for rho in [0.9, 0.999]:
    I = -0.5 * math.log(1 - rho * rho)
    row = ", ".join(f"K={K}: {infonce(rho, K):.3f}" for K in [2, 16, 128, 1024])
    print(f"  rho = {rho}, true I = {I:.3f} nats: {row}; log K = {', '.join(f'{math.log(K):.2f}' for K in [2, 16, 128, 1024])}")

print("\n9. Exercises")
print(f"  MI.1 [[0.4, 0.1], [0.1, 0.4]]: I = {mi([[0.4, 0.1], [0.1, 0.4]]):.4f} bits = 1 - H(0.2) = {1 - h2(0.2):.4f}")
Pc = np.array([[0.5 * 0.7, 0.5 * 0.3], [0.5 * 0.3, 0.5 * 0.7]])  # theta in {0.3, 0.7} (rows: theta=0.7, 0.3), Y = heads?
print(f"  MI.13 theta in {{0.3, 0.7}}, one flip: I(theta; Y) = {mi(Pc):.4f} bits = 1 - H(0.3) = {1 - h2(0.3):.4f}")
# expected KL(posterior || prior)
post = 0.7  # after heads, P(theta = 0.7) = 0.7
kl = post * math.log2(post / 0.5) + (1 - post) * math.log2((1 - post) / 0.5)
print(f"  MI.13 KL(posterior || prior) after either outcome = {kl:.4f} bits")
print(f"  MI.14 Gaussian channel, SNR 15: (1/2) log2(1 + 15) = {0.5 * math.log2(16):.1f} bits per use; SNR 3: {0.5 * math.log2(4):.1f}")
