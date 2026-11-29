"""Continuous-time Markov chains and queues: numbers quoted in the chapter.

1. Two-state chain: P(t) = e^{tQ} in closed form against scipy's expm.
2. Gillespie simulation of the M/M/1 queue: time-average length, waiting time, Little's law.
3. Pooling: one fast server against two slow ones (M/M/1 at rate 2 vs M/M/2 at rate 1 each).
4. Erlang's loss formula for telephone lines.
5. M/M/infinity (immigration-death): stationary law Poisson(lambda/mu).
6. Explosion: pure birth with rates n^2 explodes in finite time, mean pi^2/6.
7. Jump chain against the CTMC: stationary laws differ by the holding rates.
8. Uniformization: P(t) as a Poisson mixture of powers of a stochastic matrix.
9. Masked (absorbing) discrete diffusion: the reverse-time rate of unmasking.
"""
import numpy as np
from math import exp, factorial, pi, log
from scipy.linalg import expm

rng = np.random.default_rng(11)

# 1. Two-state chain, rates a: 0 -> 1 and b: 1 -> 0.
a, b = 1.0, 2.0
Q = np.array([[-a, a], [b, -b]])
for t in (0.1, 0.5, 2.0):
    P = expm(t * Q)
    p00 = b / (a + b) + a / (a + b) * exp(-(a + b) * t)
    print(f"[two-state] t={t}: expm P00 = {P[0,0]:.6f}, formula {p00:.6f}")
print(f"[two-state] stationary pi = (b, a)/(a+b) = ({b/(a+b):.4f}, {a/(a+b):.4f}); relaxation time 1/(a+b) = {1/(a+b):.4f}")

# 2. M/M/1 by Gillespie: lambda = 0.8, mu = 1.
def mm1(lam, mu, T, servers=1):
    t, n, area = 0.0, 0, 0.0
    arrivals, waits = [], []
    queue = []  # arrival times of customers in system (FIFO)
    while t < T:
        rate_out = mu * min(n, servers)
        R = lam + rate_out
        dt = rng.exponential(1 / R)
        area += n * dt; t += dt
        if rng.random() < lam / R:
            n += 1; queue.append(t)
        else:
            # FIFO departure: with c servers the first in queue among those in service leaves;
            # for waiting-time accounting with exponential service any in-service customer is equally likely.
            k = rng.integers(min(n, servers)) if servers > 1 else 0
            waits.append(t - queue.pop(k)); n -= 1
    return area / t, np.mean(waits), len(waits) / t
lam, mu = 0.8, 1.0
Lbar, Wbar, thr = mm1(lam, mu, 2e5)
rho = lam / mu
print(f"[mm1] rho=0.8: L sim {Lbar:.3f} vs rho/(1-rho) = {rho/(1-rho):.3f}; W sim {Wbar:.3f} vs 1/(mu-lambda) = {1/(mu-lam):.3f}; Little: lambda W = {thr*Wbar:.3f}")
for r in (0.5, 0.9, 0.95, 0.99):
    print(f"[mm1] rho={r}: L = {r/(1-r):.1f}, W (in units of service time) = {1/(1-r):.1f}")

# 3. Pooling. M/M/2 with mu = 1 each against M/M/1 with mu = 2, lambda = 1.6.
lam = 1.6
def erlang_c(c, A):
    s = sum(A ** k / factorial(k) for k in range(c))
    top = A ** c / factorial(c) * c / (c - A)
    return top / (s + top)
c, A = 2, lam / 1.0
Pw = erlang_c(c, A)
Wq2 = Pw / (c * 1.0 - lam); W2 = Wq2 + 1.0
W1 = 1 / (2.0 - lam)
L2, W2s, _ = mm1(lam, 1.0, 2e5, servers=2)
print(f"[pool] lambda=1.6: one server at rate 2: W = {W1:.3f}; two servers at rate 1: P(wait) = {Pw:.4f}, W = {W2:.3f} (sim {W2s:.3f}); "
      f"two separate queues each lambda=0.8, mu=1: W = {1/(1-0.8):.3f}")

# 4. Erlang B.
def erlang_b(c, A):
    B = 1.0
    for k in range(1, c + 1):
        B = A * B / (k + A * B)
    return B
for c in (10, 15, 20):
    print(f"[erlangB] offered load 10 erlangs, {c} lines: blocking {erlang_b(c, 10.0):.4f}")

# 5. M/M/infinity with lambda = 5, mu = 1: time-average distribution vs Poisson(5).
lamb, mu, T = 5.0, 1.0, 5e4
t, n = 0.0, 0; occ = np.zeros(40)
while t < T:
    R = lamb + mu * n; dt = rng.exponential(1 / R); occ[min(n, 39)] += dt; t += dt
    n += 1 if rng.random() < lamb / R else -1
occ /= occ.sum()
pois = np.array([exp(-5) * 5 ** k / factorial(k) for k in range(40)])
print(f"[mminf] P(N=5) sim {occ[5]:.4f} vs Poisson(5) {pois[5]:.4f}; mean sim {np.dot(np.arange(40), occ):.3f}")

# 6. Explosion of the pure birth process with rates n^2 starting from 1.
T = np.array([sum(rng.exponential(1 / k ** 2) for k in range(1, 2000)) for _ in range(4000)])
print(f"[explode] rates n^2: mean explosion time sim {T.mean():.4f} vs pi^2/6 = {pi**2/6:.4f} (truncated at 2000 jumps)")

# 7. Jump chain vs CTMC stationary laws for a 3-state chain.
Q = np.array([[-1.0, 0.5, 0.5], [2.0, -4.0, 2.0], [0.25, 0.25, -0.5]])
w, v = np.linalg.eig(Q.T); piQ = np.real(v[:, np.argmin(np.abs(w))]); piQ /= piQ.sum()
q = -np.diag(Q); J = Q / q[:, None]; np.fill_diagonal(J, 0)
w, v = np.linalg.eig(J.T); piJ = np.real(v[:, np.argmin(np.abs(w - 1))]); piJ /= piJ.sum()
chk = piJ / q; chk /= chk.sum()
print(f"[jump] pi (CTMC) = {np.round(piQ, 4)}; jump chain pi_J = {np.round(piJ, 4)}; pi_J/q normalised = {np.round(chk, 4)}")

# 8. Uniformization: P(t) = sum_k e^{-nu t} (nu t)^k / k! * R^k with R = I + Q/nu.
nu = q.max(); Rm = np.eye(3) + Q / nu; t = 1.5
Pu = sum(exp(-nu * t) * (nu * t) ** k / factorial(k) * np.linalg.matrix_power(Rm, k) for k in range(80))
print(f"[uniform] max |P_uniformized - expm| = {np.abs(Pu - expm(t * Q)).max():.2e}")

# 9. Absorbing (masked) diffusion: each token is masked at rate 1. At time t a masked token's
# reverse-time unmasking rate is e^{-t}/(1 - e^{-t}) (times the data distribution of its value).
for t in (0.1, 1.0, 3.0):
    print(f"[mask] t={t}: fraction masked {1-exp(-t):.4f}; reverse unmasking rate per masked token {exp(-t)/(1-exp(-t)):.4f}")
# check by simulation: among tokens masked at time t, fraction that were masked during (t - h, t]
h, t = 0.002, 1.0
tau = rng.exponential(size=10 ** 7)
masked = tau <= t
frac = np.mean(tau[masked] > t - h) / h
print(f"[mask] simulated reverse rate at t=1: {frac:.4f} vs {exp(-1)/(1-exp(-1)):.4f}")

# 10. QN.15: slow convergence of a heavily loaded queue. M/M/1 at rho = 0.95 from empty.
for T in (1e3, 1e4, 1e5):
    vals = [mm1(0.95, 1.0, T)[0] for _ in range(20)]
    print(f"[QN.15] rho=0.95, horizon {T:.0e}: time-average L over 20 runs: mean {np.mean(vals):.2f}, min {np.min(vals):.2f}, max {np.max(vals):.2f} (stationary 19)")
# 11. QN.4: time for the two-state chain to get within 1% of stationarity from 0 (a=1, b=2)
print(f"[QN.4] t = log(100/3)/3 = {log(100/3)/3:.4f}")
# 12. QN.13: M/D/1 vs M/M/1 waiting in queue at rho = 0.8 (mu = 1)
print(f"[QN.13] Wq M/M/1 = {0.8*2/(2*0.2):.2f}, M/D/1 = {0.8*1/(2*0.2):.2f}")
