"""Partition functions and free energy: every number in the text, recomputed.

Run: python3 curriculum/chapters/physics/thermal/partition-functions/sims/partition.py
"""

from itertools import product
from math import comb, cosh, exp, log, pi, sinh, sqrt
import numpy as np

rng = np.random.default_rng(1)

def thermo(E, beta):
    w = -beta * np.asarray(E, float); m = w.max(); lz = m + log(np.exp(w - m).sum())
    p = np.exp(w - lz); U = p @ E; V = p @ (np.asarray(E) - U) ** 2
    return lz, p, U, V

# 1. Derivatives of log Z by finite differences, for the 5-level ladder at kT = 0.7.
E = np.arange(5.0); b = 1 / 0.7; h = 1e-4
lz, p, U, V = thermo(E, b)
d1 = -(thermo(E, b + h)[0] - thermo(E, b - h)[0]) / (2 * h)
d2 = (thermo(E, b + h)[0] - 2 * lz + thermo(E, b - h)[0]) / h**2
print(f"ladder at kT=0.7: <E> = {U:.6f}, -dlnZ/dbeta = {d1:.6f};  Var E = {V:.6f}, d2lnZ/dbeta2 = {d2:.6f}")
S = -(p * np.log(p)).sum(); F = -lz / b
print(f"  F = -kT ln Z = {F:.6f};  U - T S = {U - S / b:.6f}")

# 2. Two-level system: the Schottky peak of C/k = x^2 e^x / (1 + e^x)^2, x = eps/kT.
x = np.linspace(0.01, 10, 200001); C = x**2 * np.exp(x) / (1 + np.exp(x)) ** 2
i = C.argmax(); print(f"\ntwo-level Schottky peak: C/k = {C[i]:.4f} at x = {x[i]:.4f}, kT = {1/x[i]:.4f} eps")

# 3. Quantum oscillator (hbar w = 1): Z = e^{-b/2} / (1 - e^{-b}); F, S, C.
for T in [0.1, 0.5, 1.0, 3.0]:
    b = 1 / T; lz = -b / 2 - log(1 - exp(-b)); U = 0.5 + 1 / (exp(b) - 1)
    Cq = b**2 * exp(b) / (exp(b) - 1) ** 2
    print(f"oscillator kT={T}: ln Z = {lz:.4f}, F = {-T*lz:.4f}, U = {U:.4f}, S/k = {lz + b*U:.4f}, C/k = {Cq:.4f}")

# 4. Ideal gas: thermal wavelength of helium at 300 K.
hP, kB, amu = 6.62607015e-34, 1.380649e-23, 1.66053907e-27
lam = hP / sqrt(2 * pi * 4.0026 * amu * kB * 300)
n = 101325 / (kB * 300)
print(f"\nhelium at 300 K: thermal wavelength {lam*1e10:.3f} angstrom; n lambda^3 = {n*lam**3:.2e} at 1 atm")

# 5. Factorisation: two independent subsystems.
EA, EB = np.array([0.0, 1.0, 3.0]), np.array([0.0, 0.5])
b = 1.3; ZA = np.exp(-b * EA).sum(); ZB = np.exp(-b * EB).sum()
Zjoint = sum(exp(-b * (a + c)) for a in EA for c in EB)
print(f"factorisation: Z_A Z_B = {ZA*ZB:.6f}, Z_joint = {Zjoint:.6f}")

# 6. The variational principle: F[q] >= F, gap = kT KL(q||p), on three levels.
E3 = np.array([0.0, 1.0, 1.8]); T = 0.8; lz, p, U, V = thermo(E3, 1 / T); F = -T * lz
for q in [np.array([0.5, 0.25, 0.25]), np.array([0.7, 0.2, 0.1]), p]:
    Fq = q @ E3 + T * (q * np.log(q)).sum(); kl = (q * np.log(q / p)).sum()
    print(f"q = {q.round(4)}: F[q] = {Fq:.5f}, F = {F:.5f}, F[q]-F = {Fq-F:.5f}, kT KL = {T*kl:.5f}")

# 7. 1-D Ising ring (J = 1): exact Z by brute force and by the transfer matrix.
def Z_brute(N, b, hf=0.0):
    tot = 0.0
    for s in product([-1, 1], repeat=N):
        s = np.array(s); E = -(s * np.roll(s, -1)).sum() - hf * s.sum(); tot += exp(-b * E)
    return tot
def Z_tm(N, b, hf=0.0):
    T = np.array([[exp(b * (1 + hf)), exp(-b)], [exp(-b), exp(b * (1 - hf))]])
    return np.trace(np.linalg.matrix_power(T, N))
for N, b, hf in [(8, 0.7, 0.0), (10, 0.4, 0.3)]:
    print(f"Ising ring N={N}, beta={b}, h={hf}: brute {Z_brute(N, b, hf):.6f}, transfer matrix {Z_tm(N, b, hf):.6f}"
          + (f", closed form {(2*cosh(b))**N + (2*sinh(b))**N:.6f}" if hf == 0 else ""))

# 8. Why Z is hard: naive Monte Carlo for the ring, relative variance 2^N Z(2b)/Z(b)^2 - 1.
lnZ = lambda N, b: log((2 * cosh(b)) ** N + (2 * sinh(b)) ** N)
for N, b in [(10, 1.0), (40, 1.0), (100, 1.0), (40, 0.3)]:
    rel = exp(N * log(2) + lnZ(N, 2 * b) - 2 * lnZ(N, b)) - 1
    print(f"N={N:>3}, beta={b}: relative variance of the uniform estimator = {rel:.3e}; samples for 10%: {100*rel:.2e}")
N, b = 40, 1.0
s = rng.choice([-1, 1], size=(10**5, N)); Es = -(s * np.roll(s, -1, axis=1)).sum(1)
est = N * log(2) + log(np.mean(np.exp(-b * Es)))
print(f"N=40, beta=1: exact ln Z = {lnZ(N, b):.4f}, 10^5 uniform samples give {est:.4f}")

# 9. Thermodynamic integration: ln Z(b1) - ln Z(b0) = -int <E>_b db, for the ring.
N = 40; bs = np.linspace(0, 1, 2001)
Ub = [-N * (np.tanh(bb) + np.tanh(bb) ** (N - 1)) / (1 + np.tanh(bb) ** N) for bb in bs]  # exact <E>, ring
ti = -np.trapezoid(Ub, bs)
print(f"thermodynamic integration: -int <E> dbeta = {ti:.6f}; ln Z(1) - ln Z(0) = {lnZ(N,1)-N*log(2):.6f}")
