"""Ordinary differential equations and flows: every claim in the text, checked numerically.

Run: python3 curriculum/chapters/math/ode/odes-and-flows/sims/odes_flows.py
"""

import numpy as np

np.set_printoptions(precision=5, suppress=True)

def euler(f, x, t0, T, h):
    n = round((T - t0) / h); t = t0
    for _ in range(n): x = x + h * f(t, x); t += h
    return x

def rk4(f, x, t0, T, h):
    n = round((T - t0) / h); t = t0
    for _ in range(n):
        k1 = f(t, x); k2 = f(t + h / 2, x + h / 2 * k1); k3 = f(t + h / 2, x + h / 2 * k2); k4 = f(t + h, x + h * k3)
        x = x + h / 6 * (k1 + 2 * k2 + 2 * k3 + k4); t += h
    return x

# 1. Orders of accuracy on x' = x, x(0) = 1, at T = 1 (exact e).
print("1. x' = x on [0, 1]: global error at T = 1")
for h in (0.1, 0.05, 0.025):
    eE = abs(euler(lambda t, x: x, 1.0, 0, 1, h) - np.e); eR = abs(rk4(lambda t, x: x, 1.0, 0, 1, h) - np.e)
    print(f"   h = {h:<6}: Euler {eE:.4e}   RK4 {eR:.4e}")
print("   Euler's leading term e*h/2 at h = 0.1:", round(np.e * 0.1 / 2, 4))

# 2. Picard iteration for x' = x gives the Taylor polynomials of e^t.
from math import factorial
print("2. Picard iterates for x' = x at t = 1:", [round(sum(1 / factorial(j) for j in range(k + 1)), 5) for k in range(6)], " e =", round(np.e, 5))

# 3. Non-uniqueness and blow-up.
t = np.linspace(0, 2, 5)
print("3. x' = sqrt|x|, x(0) = 0: x = 0 and x = t^2/4 both solve it; residual of the second:",
      np.max(np.abs(t / 2 - np.sqrt(t ** 2 / 4))))
print("   x' = x^2, x(0) = 1: RK4 at t = 0.9, 0.99 vs 1/(1 - t):",
      [round(rk4(lambda t, x: x * x, 1.0, 0, T, 1e-4), 3) for T in (0.9, 0.99)], [10.0, 100.0])

# 4. Linear system: x' = A x with the tour's stable spiral.
A = np.array([[-0.25, 1.0], [-1.0, -0.25]])
lam, V = np.linalg.eig(A)
x0 = np.array([2.2, 0.4])
expAt = lambda t: (V @ np.diag(np.exp(lam * t)) @ np.linalg.inv(V)).real
print("4. spiral: eigenvalues", lam, " e^{At} x0 at t = 6:", expAt(6) @ x0, " RK4:", rk4(lambda t, x: A @ x, x0, 0, 6, 1e-3))
print("   |x(t)| / |x0| at t = 6:", round(np.linalg.norm(expAt(6) @ x0) / np.linalg.norm(x0), 5), " e^{-0.25*6} =", round(np.exp(-1.5), 5))

# 5. Liouville: det D(phi_t) = exp(trace A * t), and for a nonlinear field exp(int div f).
J = np.column_stack([(rk4(lambda t, x: A @ x, x0 + 1e-6 * e, 0, 2, 1e-3) - rk4(lambda t, x: A @ x, x0 - 1e-6 * e, 0, 2, 1e-3)) / 2e-6 for e in np.eye(2)])
print("5. det of the flow's Jacobian at t = 2:", round(np.linalg.det(J), 5), " exp(tr A * 2) =", round(np.exp(-0.5 * 2), 5))
vdp = lambda t, p: np.array([p[1], (1 - p[0] ** 2) * p[1] - p[0]])
def vdp_aug(t, z):                       # state and log det, d/dt log det = div f = 1 - x^2
    return np.array([z[1], (1 - z[0] ** 2) * z[1] - z[0], 1 - z[0] ** 2])
z = rk4(vdp_aug, np.array([0.5, 0.0, 0.0]), 0, 3, 1e-3)
Jv = np.column_stack([(rk4(vdp, np.array([0.5, 0.0]) + 1e-6 * e, 0, 3, 1e-3) - rk4(vdp, np.array([0.5, 0.0]) - 1e-6 * e, 0, 3, 1e-3)) / 2e-6 for e in np.eye(2)])
print("   Van der Pol from (0.5, 0) to t = 3: det Jacobian", round(np.linalg.det(Jv), 5), " exp(int div f dt)", round(np.exp(z[2]), 5))

# 6. Change of variables along the flow: a Gaussian pushed by x' = A x stays Gaussian.
mu0, S0 = np.array([1.0, 0.0]), np.diag([0.3, 0.1])
T = 2.0; M = expAt(T); muT, ST = M @ mu0, M @ S0 @ M.T
logN = lambda x, m, S: -0.5 * (x - m) @ np.linalg.solve(S, x - m) - 0.5 * np.log(np.linalg.det(2 * np.pi * S))
xs = np.array([1.3, -0.2]); xT = M @ xs
print("6. log p_T(x_T) =", round(logN(xT, muT, ST), 6), "  log p_0(x_0) - int_0^T div f dt =", round(logN(xs, mu0, S0) - np.trace(A) * T, 6))

# 7. Gronwall: nearby trajectories separate at most like e^{Lt}; here L = |A|_2.
Lip = np.linalg.norm(A, 2); d0 = 1e-3
sep = np.linalg.norm(expAt(4) @ (x0 + np.array([d0, 0])) - expAt(4) @ x0)
print("7. separation at t = 4:", f"{sep:.3e}", "<= d0 e^{L t} =", f"{d0 * np.exp(Lip * 4):.3e}")

# 8. Stiffness: x' = -50 (x - cos t). Forward Euler with h = 0.05 has factor |1 - 50 h| = 1.5 > 1.
f = lambda t, x: -50 * (x - np.cos(t))
xe = euler(f, 0.0, 0, 2, 0.05)
xb, tt = 0.0, 0.0
for _ in range(40):                      # backward Euler: x_{n+1} = (x_n + 50 h cos t_{n+1}) / (1 + 50 h)
    tt += 0.05; xb = (xb + 50 * 0.05 * np.cos(tt)) / (1 + 50 * 0.05)
ref = rk4(f, 0.0, 0, 2, 1e-4)
print(f"8. stiff, h = 0.05 at t = 2: forward Euler {xe:.3e}, backward Euler {xb:.5f}, reference {ref:.5f}")
