"""The Boltzmann distribution: every number in the text, recomputed.

Run: python3 curriculum/chapters/physics/thermal/boltzmann-distribution/sims/boltzmann.py
"""

from math import comb, exp, log
import numpy as np

np.set_printoptions(precision=4, suppress=True)
rng = np.random.default_rng(0)

# 1. One oscillator touching a bath of N Einstein oscillators that share q quanta in total.
#    Count microstates exactly: Omega(N, q) = C(q + N - 1, q).
N, q = 50, 100
omega = lambda n_osc, quanta: comb(quanta + n_osc - 1, quanta)
total = omega(N + 1, q)
P = np.array([omega(N, q - n) / total for n in range(q + 1)])
beta = log(1 + N / q)  # d ln Omega_bath / dq for the bath, in units of the quantum
boltz = (1 - exp(-beta)) * np.exp(-beta * np.arange(q + 1))
print(f"bath N={N}, q={q}: beta = ln(1 + N/q) = {beta:.4f}  (kT = {1/beta:.3f} quanta)")
print("n      exact P(n)   Boltzmann   ratio")
for n in [0, 1, 2, 5, 10]:
    print(f"{n:<6} {P[n]:.5f}      {boltz[n]:.5f}     {P[n]/boltz[n]:.4f}")
print(f"sum of exact P = {P.sum():.6f}; mean quanta exact {np.dot(np.arange(q+1), P):.4f}, "
      f"q/(N+1) = {q/(N+1):.4f}, Boltzmann mean 1/(e^beta - 1) = {1/(exp(beta)-1):.4f}")
for Nb, qb in [(500, 1000), (5000, 10000)]:
    tot = comb(qb + Nb, qb); b = log(1 + Nb / qb)
    ex = [comb(qb - n + Nb - 1, qb - n) / tot for n in range(6)]
    bz = [(1 - exp(-b)) * exp(-b * n) for n in range(6)]
    print(f"bath N={Nb}: max |exact/Boltzmann - 1| over n<=5 = {max(abs(e/z - 1) for e, z in zip(ex, bz)):.5f}")

# 2. Max entropy: random distributions on the same energies with the same mean energy have lower entropy.
E = np.array([0.0, 1.0, 2.0, 3.0])
T = 1.2
p = np.exp(-E / T); p /= p.sum()
H = lambda x: -np.sum(x[x > 0] * np.log(x[x > 0]))
Ebar = p @ E
worse = 0
for _ in range(20000):
    # random direction in the plane {sum d = 0, E.d = 0}, step small enough to stay positive
    d = rng.normal(size=4); A = np.vstack([np.ones(4), E]); d -= A.T @ np.linalg.solve(A @ A.T, A @ d)
    t = 0.9 * min(p[d < 0] / -d[d < 0]) if (d < 0).any() else 1.0
    qd = p + rng.uniform(0, 1) * t * d
    worse += H(qd) < H(p)
print(f"\nmax-ent: Boltzmann at T={T} has <E>={Ebar:.4f}, S={H(p):.4f} nats; "
      f"{worse}/20000 random same-mean distributions have lower entropy")

# 3. Temperature as a dial: softmax(z / T) for logits z = (2, 1, 0.5, -1), energies E = -z.
z = np.array([2.0, 1.0, 0.5, -1.0])
for T in [0.1, 0.5, 1.0, 2.0, 10.0]:
    s = np.exp(z / T - (z / T).max()); s /= s.sum()
    print(f"T = {T:>4}: softmax(z/T) = {s},  entropy {H(s):.3f} (max ln 4 = {log(4):.3f})")

# 4. Equipartition: sample x ~ e^{-k x^2 / 2kT} and p ~ e^{-p^2 / 2mkT}; average each quadratic energy.
kT, k, m = 0.7, 3.0, 2.0
x = rng.normal(0, np.sqrt(kT / k), 10**6); pm = rng.normal(0, np.sqrt(m * kT), 10**6)
print(f"\nequipartition, kT={kT}: <k x^2/2> = {np.mean(k*x**2/2):.4f}, <p^2/2m> = {np.mean(pm**2/(2*m)):.4f}, kT/2 = {kT/2}")
# a quartic degree of freedom gets kT/4 (the generalised equipartition theorem: <x dU/dx> = kT)
xs = np.linspace(-6, 6, 200001); w = np.exp(-xs**4 / kT)
print(f"quartic U = x^4: <U> = {np.sum(xs**4 * w) / np.sum(w):.4f}, kT/4 = {kT/4:.4f}")
# quantum oscillator: <E> = hbar w (1/2 + 1/(e^{beta hbar w} - 1)) -> kT only when kT >> hbar w
for r in [0.1, 1.0, 10.0]:  # r = kT / (hbar w)
    Eq = 0.5 + 1 / (exp(1 / r) - 1)
    print(f"quantum oscillator, kT = {r} hbar w: <E> - zero point = {Eq - 0.5:.4f} hbar w  (classical kT = {r})")

# 5. Numbers at room temperature.
kB, eV = 1.380649e-23, 1.602176634e-19
kT300 = kB * 300
print(f"\nkT at 300 K = {kT300:.3e} J = {kT300/eV*1000:.2f} meV; "
      f"population ratio for a 1 eV gap: e^(-1 eV/kT) = {exp(-eV/kT300):.2e}")
# barometric formula: oxygen scale height kT / (m g)
mO2 = 32 * 1.66054e-27
print(f"scale height of O2 at 300 K: kT/(mg) = {kT300/(mO2*9.81)/1000:.2f} km")
