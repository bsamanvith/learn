"""Fixed-point theorems: every number in the text, recomputed.

Run: python3 curriculum/chapters/math/topology/fixed-point-theorems/sims/fixed_points.py
"""

from math import cos, sin, isclose, sqrt, factorial, e
import numpy as np

rng = np.random.default_rng(1)

# ---- Banach: iterate cos x ----
x = 0.0; xs = [x]
for _ in range(100): x = cos(x); xs.append(x)
dottie = x
assert isclose(cos(dottie), dottie, abs_tol=1e-15)
k = sin(1.0)                 # |cos'| = |sin| ≤ sin 1 on [0, 1], and cos maps [0, 1] into [cos 1, 1] ⊂ [0, 1]
assert 0.84 < k < 0.842
for n in range(1, 60):
    bound = k ** n / (1 - k) * abs(xs[1] - xs[0])
    assert abs(xs[n] - dottie) <= bound
n_needed = next(n for n in range(1000) if k ** n / (1 - k) * abs(xs[1] - xs[0]) < 1e-6)
n_actual = next(n for n in range(1000) if abs(xs[n] - dottie) < 1e-6)
print(f"cos x: fixed point {dottie:.10f}; k = sin 1 ≈ {k:.4f}; the a-priori bound needs {n_needed} steps for 1e−6, the iteration takes {n_actual}")
# near the fixed point the error shrinks by |sin(0.739)| ≈ 0.674 per step
ratio = abs(xs[41] - dottie) / abs(xs[40] - dottie)
assert isclose(ratio, sin(dottie), rel_tol=1e-3)
print(f"asymptotic error ratio {ratio:.4f} = sin(0.7391) = {sin(dottie):.4f}")

# ---- Newton's method for √2 is a contraction on [1, 2] ----
N = lambda x: (x + 2 / x) / 2
x = 2.0
for _ in range(6): x = N(x)
assert isclose(x, sqrt(2), rel_tol=1e-15)
# N'(x) = (1 − 2/x²)/2, so |N'| ≤ 1/2 on [1, 2]; and N maps [1, 2] into [√2, 1.5]
grid = np.linspace(1, 2, 1001)
assert np.max(np.abs((1 - 2 / grid ** 2) / 2)) <= 0.5 + 1e-12 and np.min(N(grid)) >= sqrt(2) - 1e-12 and np.max(N(grid)) <= 1.5 + 1e-12
print("Newton for √2: a contraction of [1, 2] with k = ½; six steps from 2 give √2 to machine precision")

# ---- Picard iteration for y' = y, y(0) = 1, on [0, ½] ----
T = np.linspace(0, 0.5, 2001)
y = np.ones_like(T)
for n in range(1, 12):
    integral = np.concatenate([[0], np.cumsum((y[1:] + y[:-1]) / 2 * np.diff(T))])
    y = 1 + integral
    taylor = sum(T ** j / factorial(j) for j in range(n + 1))
    assert np.max(np.abs(y - taylor)) < 1e-6
assert np.max(np.abs(y - np.exp(T))) < 1e-7
print("Picard iterates for y' = y are the Taylor polynomials of eᵗ; on [0, ½] the integral operator has constant L·T = ½")

# ---- value iteration: the Bellman operator is a γ-contraction in the sup norm ----
P = {0: [np.array([0.9, 0.1]), np.array([0.2, 0.8])], 1: [np.array([0.5, 0.5]), np.array([0.0, 1.0])]}   # P[s][a] = next-state distribution
R = {0: [1.0, 0.0], 1: [0.0, 2.0]}
g = 0.9
def bellman(v):
    return np.array([max(R[s][a] + g * P[s][a] @ v for a in (0, 1)) for s in (0, 1)])
for _ in range(200):
    v1, w1 = rng.normal(size=2) * 5, rng.normal(size=2) * 5
    assert np.max(np.abs(bellman(v1) - bellman(w1))) <= g * np.max(np.abs(v1 - w1)) + 1e-12
v = np.zeros(2)
for _ in range(400): v = bellman(v)
vstar = v
v = np.zeros(2); errs = []
for n in range(60):
    errs.append(np.max(np.abs(v - vstar))); v = bellman(v)
assert all(errs[n + 1] <= g * errs[n] + 1e-12 for n in range(59))
print(f"value iteration: γ = 0.9 contraction; V* = ({vstar[0]:.4f}, {vstar[1]:.4f}); error shrinks by at least 0.9 per sweep")
assert isclose(vstar[1], 2 / (1 - g)) 
print("in state 1 the best action stays put with reward 2: V*(1) = 2/(1 − 0.9) = 20")

# ---- Brouwer in practice: a continuous map of the triangle and Sperner's lemma ----
M = np.array([[0.6, 0.3, 0.1], [0.2, 0.5, 0.3], [0.3, 0.2, 0.5]])   # row-stochastic: p ↦ pM maps the simplex to itself
w, V = np.linalg.eig(M.T); pi = np.real(V[:, np.argmin(np.abs(w - 1))]); pi /= pi.sum()
assert np.allclose(pi @ M, pi)
print(f"the Markov map p ↦ pM on the triangle has fixed point π = ({pi[0]:.4f}, {pi[1]:.4f}, {pi[2]:.4f}), its stationary distribution")
def sperner(f, n):
    """Label grid points of the n-subdivided triangle by the first coordinate that f decreases; return the fully labelled cells."""
    pts = {}
    for i in range(n + 1):
        for j in range(n + 1 - i):
            p = np.array([i, j, n - i - j]) / n; q = f(p)
            lab = next((c for c in range(3) if q[c] < p[c] - 1e-15), int(np.argmax(p)))
            pts[(i, j)] = (p, lab)
    full = []
    for i in range(n):
        for j in range(n - i):
            cells = [((i, j), (i + 1, j), (i, j + 1))]
            if i + j + 1 < n: cells.append(((i + 1, j), (i, j + 1), (i + 1, j + 1)))
            for c in cells:
                if {pts[v][1] for v in c} == {0, 1, 2}: full.append(np.mean([pts[v][0] for v in c], axis=0))
    return pts, full
for n in (4, 8, 16, 32, 64):
    pts, full = sperner(lambda p: p @ M, n)
    # Sperner's condition: a point with p_c = 0 never gets label c
    assert all(p[lab] > 0 for p, lab in pts.values())
    assert len(full) % 2 == 1
    err = min(np.max(np.abs(c - pi)) for c in full)
    assert err <= 1.5 / n + 1e-9
print("Sperner labelling of p ↦ pM: an odd number of fully labelled cells at n = 4, 8, 16, 32, 64, within 1.5/n of π")
# random Sperner labellings: still odd
for trial in range(200):
    n = rng.integers(2, 12); cnt = 0; lab = {}
    for i in range(n + 1):
        for j in range(n + 1 - i):
            allowed = [c for c, v in enumerate((i, j, n - i - j)) if v > 0]
            lab[(i, j)] = int(rng.choice(allowed))
    for i in range(n):
        for j in range(n - i):
            cells = [((i, j), (i + 1, j), (i, j + 1))]
            if i + j + 1 < n: cells.append(((i + 1, j), (i, j + 1), (i + 1, j + 1)))
            cnt += sum({lab[v] for v in c} == {0, 1, 2} for c in cells)
    assert cnt % 2 == 1
print("200 random Sperner labellings: the number of fully labelled cells is always odd")

# ---- Nash equilibria ----
def is_nash(A, B, x, y, tol=1e-9):
    """x, y mixed strategies; A, B payoff matrices of the row and column player."""
    return (x @ A @ y >= np.max(A @ y) - tol) and (x @ B @ y >= np.max(x @ B) - tol)
pennies_A = np.array([[1, -1], [-1, 1]]); pennies_B = -pennies_A
assert is_nash(pennies_A, pennies_B, np.array([.5, .5]), np.array([.5, .5]))
assert not is_nash(pennies_A, pennies_B, np.array([1., 0]), np.array([1., 0]))
rps = np.array([[0, -1, 1], [1, 0, -1], [-1, 1, 0]])
u = np.ones(3) / 3
assert is_nash(rps, -rps, u, u)
bos_A = np.array([[2, 0], [0, 1]]); bos_B = np.array([[1, 0], [0, 2]])
eqs = [(np.array([1., 0]), np.array([1., 0])), (np.array([0., 1]), np.array([0., 1])), (np.array([2 / 3, 1 / 3]), np.array([1 / 3, 2 / 3]))]
for x_, y_ in eqs: assert is_nash(bos_A, bos_B, x_, y_)
print("Nash equilibria: matching pennies (½, ½); rock–paper–scissors (⅓, ⅓, ⅓); battle of the sexes: two pure and the mixed ((⅔, ⅓), (⅓, ⅔))")
# the mixed equilibrium of battle of the sexes: each player makes the other indifferent
x_, y_ = eqs[2]
assert isclose((bos_A @ y_)[0], (bos_A @ y_)[1]) and isclose((x_ @ bos_B)[0], (x_ @ bos_B)[1])
print("in the mixed equilibrium each player is indifferent between their two actions, with payoffs ⅔ and ⅔")

# ---- Lefschetz numbers on the circle: z ↦ z^d has |1 − d| fixed points ----
for d in (-3, -1, 2, 3, 5):
    m = abs(d - 1)                                  # z^d = z on |z| = 1  ⟺  z^(d−1) = 1
    fixed = np.exp(2j * np.pi * np.arange(m) / m)
    assert np.allclose(fixed ** d, fixed) and len(set(np.round(fixed, 9))) == m
    t = np.linspace(0, 2 * np.pi, 100001)[:-1]; z = np.exp(1j * t)
    near = np.abs(z ** d - z) < 1e-3
    assert np.all(np.min(np.abs(z[near][:, None] - fixed[None, :]), axis=1) < 1e-2)
print("on the circle, z ↦ z^d has exactly |1 − d| fixed points, the Lefschetz number 1 − d up to sign")

# ---- no fixed point without the hypotheses ----
rot = lambda z: z * np.exp(0.5j)               # rotation of an annulus: compact, not convex
shift = lambda x: x + 1                        # translation of R: not compact
assert np.all(np.abs(rot(np.array([1.5, 1.5j, -1.5])) - np.array([1.5, 1.5j, -1.5])) > 0.5)
print("rotating an annulus and translating the line have no fixed points: Brouwer needs compact and convex (or contractible)")
print("all checks passed")
