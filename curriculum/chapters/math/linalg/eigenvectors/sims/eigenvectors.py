"""Eigenvectors and eigenvalues: every number in the text, recomputed.

Run: python3 curriculum/chapters/math/linalg/eigenvectors/sims/eigenvectors.py
"""

import numpy as np

np.set_printoptions(precision=4, suppress=True)

# (a) The running example.
A = np.array([[4.0, 1.0], [2.0, 3.0]])
lam, S = np.linalg.eig(A)
print("A =\n", A)
print("trace", np.trace(A), " det", np.linalg.det(A), " eigenvalues", lam)
for v in ([1.0, 1.0], [1.0, -2.0]):
    v = np.array(v)
    print(f"A @ {v} = {A @ v}  (ratio {(A @ v)[0] / v[0]:.1f})")
S = np.array([[1.0, 1.0], [1.0, -2.0]])
L = np.diag([5.0, 2.0])
print("S Λ S⁻¹ == A:", np.allclose(S @ L @ np.linalg.inv(S), A))
A10 = np.linalg.matrix_power(A, 10)
print("A^10 =\n", A10)
print("S Λ^10 S⁻¹ =\n", S @ np.diag([5.0**10, 2.0**10]) @ np.linalg.inv(S))
print("closed form A^10 = (5^10/3)[[2,1],[2,1]] + (2^10/3)[[1,-1],[-2,2]]:",
      np.allclose(A10, 5**10 / 3 * np.array([[2, 1], [2, 1]]) + 2**10 / 3 * np.array([[1, -1], [-2, 2]])))

# (b) Fibonacci through eigenvalues.
F = np.array([[1.0, 1.0], [1.0, 0.0]])
phi, psi = (1 + 5**0.5) / 2, (1 - 5**0.5) / 2
print("\nFibonacci eigenvalues", np.linalg.eigvals(F), " phi, psi =", phi, psi)
fib = [0, 1]
for _ in range(40):
    fib.append(fib[-1] + fib[-2])
binet = [(phi**n - psi**n) / 5**0.5 for n in range(42)]
print("F_30 =", fib[30], " Binet:", round(binet[30], 6), " F_31/F_30 =", fib[31] / fib[30])
print("Fibonacci matrix power F^10 =", np.linalg.matrix_power(F, 10)[0], "(F_11, F_10)")

# (c) Power iteration on A: direction error shrinks like (2/5)^k.
x = np.array([1.0, 0.0])
v1 = np.array([1.0, 1.0]) / 2**0.5
print("\npower iteration on A from (1, 0):")
for k in range(1, 9):
    x = A @ x
    x = x / np.linalg.norm(x)
    ang = np.arccos(min(1.0, abs(x @ v1)))
    print(f"  k={k}: x={x}, angle to v1 = {ang:.2e} rad, Rayleigh quotient {x @ A @ x:.6f}")
print("  ratio |λ2/λ1| =", 2 / 5)

# (d) Rotation-scaling: complex eigenvalues.
a, b = 0.8, 0.6
R = np.array([[a, -b], [b, a]])
ev = np.linalg.eigvals(R)
print("\nrotation [[a,-b],[b,a]] with a=0.8, b=0.6: eigenvalues", ev, " modulus", abs(ev), " angle (deg)", np.degrees(np.angle(ev)))
M = np.array([[1.0, -2.0], [1.0, 3.0]])
ev = np.linalg.eigvals(M)
print("M = [[1,-2],[1,3]]: eigenvalues", ev, " modulus", abs(ev[0]), "= sqrt(det) =", np.sqrt(np.linalg.det(M)))

# (e) Defective: one eigenvector only.
J = np.array([[2.0, 1.0], [0.0, 2.0]])
print("\nJordan block J =\n", J)
print("rank(J - 2I) =", np.linalg.matrix_rank(J - 2 * np.eye(2)), "→ eigenspace dimension", 2 - np.linalg.matrix_rank(J - 2 * np.eye(2)))
print("J^5 =", np.linalg.matrix_power(J, 5).tolist(), " formula [[2^k, k 2^(k-1)], [0, 2^k]] =", [[32, 5 * 16], [0, 32]])

# (f) Faded example: B = [[1, 2], [2, 1]]... no, the faded one: C = [[5, -2], [1, 2]].
C = np.array([[5.0, -2.0], [1.0, 2.0]])
print("\nfaded example C =", C.tolist(), " trace", np.trace(C), " det", np.linalg.det(C), " eigenvalues", np.sort(np.linalg.eigvals(C)))
for lam_, v in ((4.0, [2.0, 1.0]), (3.0, [1.0, 1.0])):
    print(f"  C @ {v} = {C @ np.array(v)} = {lam_} * {v}")

# (g) Markov chain: stationary distribution is the eigenvector for eigenvalue 1.
P = np.array([[0.9, 0.5], [0.1, 0.5]])          # columns sum to 1
w, V = np.linalg.eig(P)
i = np.argmin(abs(w - 1))
pi = V[:, i] / V[:, i].sum()
print("\nMarkov P (columns sum to 1): eigenvalues", w, " stationary", pi)
print("P^50 @ (0, 1) =", np.linalg.matrix_power(P, 50) @ np.array([0.0, 1.0]))

# (h) Gershgorin discs contain the eigenvalues.
G = np.array([[10.0, 1.0, 0.5], [0.2, 4.0, 0.3], [1.0, 1.0, -2.0]])
radii = np.sum(abs(G), axis=1) - abs(np.diag(G))
print("\nGershgorin: centres", np.diag(G), " radii", radii, " eigenvalues", np.sort(np.linalg.eigvals(G).real))

# (i) Distinct eigenvalues -> independent eigenvectors (random check).
rng = np.random.default_rng(0)
B = rng.standard_normal((6, 6))
w, V = np.linalg.eig(B)
print("\nrandom 6x6: eigenvector matrix rank", np.linalg.matrix_rank(V), " trace vs sum λ:", np.trace(B), w.sum().real,
      " det vs prod λ:", np.linalg.det(B), np.prod(w).real)
