"""Lie groups and Lie algebras: every number in the text, recomputed.

Run: python3 curriculum/chapters/math/algebra/lie-groups/sims/lie.py
"""

import cmath, math, random
random.seed(1)

# ---- small complex matrix toolkit ----
def mul(A, B): return [[sum(A[i][k] * B[k][j] for k in range(len(B))) for j in range(len(B[0]))] for i in range(len(A))]
def add(A, B, c=1): return [[a + c * b for a, b in zip(r, s)] for r, s in zip(A, B)]
def sc(c, A): return [[c * a for a in r] for r in A]
def eye(n): return [[1 if i == j else 0 for j in range(n)] for i in range(n)]
def dag(A): return [[complex(A[j][i]).conjugate() for j in range(len(A))] for i in range(len(A[0]))]
def tr(A): return sum(A[i][i] for i in range(len(A)))
def T(A): return [list(r) for r in zip(*A)]
def norm(A): return math.sqrt(sum(abs(a) ** 2 for r in A for a in r))
def br(A, B): return add(mul(A, B), mul(B, A), -1)
def det(A):
    n = len(A)
    if n == 1: return A[0][0]
    return sum((-1) ** j * A[0][j] * det([r[:j] + r[j + 1:] for r in A[1:]]) for j in range(n))
def expm(A, terms=40):
    # scaling and squaring + Taylor
    n = len(A); s = max(0, int(math.log2(max(norm(A), 1e-300))) + 2)
    B = sc(1 / 2 ** s, A); E = eye(n); P = eye(n)
    for k in range(1, terms): P = sc(1 / k, mul(P, B)); E = add(E, P)
    for _ in range(s): E = mul(E, E)
    return E
close = lambda A, B, e=1e-9: norm(add(A, B, -1)) < e

# ---- so(3): generators, brackets, exp = Rodrigues ----
Lx = [[0, 0, 0], [0, 0, -1], [0, 1, 0]]; Ly = [[0, 0, 1], [0, 0, 0], [-1, 0, 0]]; Lz = [[0, -1, 0], [1, 0, 0], [0, 0, 0]]
assert close(br(Lx, Ly), Lz) and close(br(Ly, Lz), Lx) and close(br(Lz, Lx), Ly)
hat = lambda w: add(add(sc(w[0], Lx), sc(w[1], Ly)), sc(w[2], Lz))
for _ in range(5):
    w = [random.uniform(-2, 2) for _ in range(3)]; th = math.sqrt(sum(x * x for x in w)); K = sc(1 / th, hat(w))
    R = expm(hat(w)); rod = add(add(eye(3), sc(math.sin(th), K)), sc(1 - math.cos(th), mul(K, K)))
    assert close(R, rod) and close(mul(T(R), R), eye(3)) and abs(det(R) - 1) < 1e-9
    assert abs(tr(R) - (1 + 2 * math.cos(th))) < 1e-9
    # the axis is fixed
    assert all(abs(sum(R[i][j] * w[j] for j in range(3)) - w[i]) < 1e-9 for i in range(3))
# hat(u) v = u x v, and [hat u, hat v] = hat(u x v)
cross = lambda u, v: [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]
u, v = [1, 2, 3], [-1, 0.5, 2]
assert close(br(hat(u), hat(v)), hat(cross(u, v)))
# Jacobi identity on random matrices
A, B, C = ([[random.random() for _ in range(3)] for _ in range(3)] for _ in range(3))
assert close(add(add(br(A, br(B, C)), br(B, br(C, A))), br(C, br(A, B))), [[0] * 3] * 3)
print("so(3): [Lx, Ly] = Lz, exp = Rodrigues, tr R = 1 + 2 cos(theta), Jacobi holds")

# ---- the group commutator of two small rotations is a rotation by eps^2 about the bracket ----
for eps in (0.2, 0.1, 0.05):
    X, Y = sc(eps, Lx), sc(eps, Ly)
    Cm = mul(mul(expm(X), expm(Y)), mul(expm(sc(-1, X)), expm(sc(-1, Y))))
    err = norm(add(Cm, expm(br(X, Y)), -1))
    assert err < 2 * eps ** 3, (eps, err)
# the scene's path: rotate a point by Rx(e), Ry(e), Rx(-e), Ry(-e); the gap is about e^2 |z x p|
p0 = [0.3, 0.4, math.sqrt(1 - 0.25)]
for eps in (0.3, 0.1):
    M = mul(mul(expm(sc(-eps, Ly)), expm(sc(-eps, Lx))), mul(expm(sc(eps, Ly)), expm(sc(eps, Lx))))
    p4 = [sum(M[i][j] * p0[j] for j in range(3)) for i in range(3)]
    gap = math.dist(p4, p0); pred = eps ** 2 * math.hypot(*cross([0, 0, 1], p0))
    assert abs(gap / pred - 1) < 2 * eps, (eps, gap, pred)
print("group commutator exp(eX) exp(eY) exp(-eX) exp(-eY) = exp(e^2 [X, Y]) + O(e^3)")

# ---- BCH to second order: log(e^X e^Y) = X + Y + [X, Y]/2 + O(3) ----
def logm_near_I(M, terms=60):
    D = add(M, eye(len(M)), -1); P = eye(len(M)); S = [[0] * len(M) for _ in M]
    for k in range(1, terms): P = mul(P, D); S = add(S, sc((-1) ** (k + 1) / k, P))
    return S
for eps in (0.1, 0.05):
    X, Y = sc(eps, [[0.3, 1, 0], [0, -0.2, 0.5], [1, 0, 0.1]]), sc(eps, [[0, 0.4, 1], [-0.7, 0, 0], [0.2, 0.3, 0.5]])
    Z = logm_near_I(mul(expm(X), expm(Y)))
    bch2 = add(add(X, Y), sc(0.5, br(X, Y)))
    assert norm(add(Z, bch2, -1)) < 0.5 * eps ** 3 * 10
    third = add(sc(1 / 12, br(X, br(X, Y))), sc(-1 / 12, br(Y, br(X, Y))))
    assert norm(add(Z, add(bch2, third), -1)) < 5 * eps ** 4

# ---- det(exp A) = exp(tr A) ----
for _ in range(4):
    A = [[complex(random.uniform(-1, 1), random.uniform(-1, 1)) for _ in range(3)] for _ in range(3)]
    assert abs(det(expm(A)) - cmath.exp(tr(A))) < 1e-9

# ---- dimensions of Lie algebras, as solution spaces of linear constraints ----
def rank(M):
    M = [r[:] for r in M]; rk = 0; cols = len(M[0]) if M else 0
    for c in range(cols):
        piv = max(range(rk, len(M)), key=lambda r: abs(M[r][c]), default=None)
        if piv is None or abs(M[piv][c]) < 1e-12: continue
        M[rk], M[piv] = M[piv], M[rk]
        for r in range(len(M)):
            if r != rk and abs(M[r][c]) > 1e-15: f = M[r][c] / M[rk][c]; M[r] = [a - f * b for a, b in zip(M[r], M[rk])]
        rk += 1
    return rk
def dim_real(n, kind):
    # unknowns: real and imaginary parts of the n x n entries (complex) or just real entries
    cpx = kind in ("su", "u")
    N = 2 * n * n if cpx else n * n
    rows = []
    def e(i, j, part=0): return (2 * (i * n + j) + part) if cpx else (i * n + j)
    if kind == "so":   # X + X^T = 0
        for i in range(n):
            for j in range(i, n): r = [0] * N; r[e(i, j)] += 1; r[e(j, i)] += 1; rows.append(r)
    if kind == "sl":   # tr X = 0
        r = [0] * N
        for i in range(n): r[e(i, i)] = 1
        rows.append(r)
    if kind in ("su", "u"):   # X + X^dagger = 0 (real part antisymmetric, imaginary part symmetric), and tr X = 0 for su
        for i in range(n):
            for j in range(i, n):
                r = [0] * N; r[e(i, j, 0)] += 1; r[e(j, i, 0)] += 1; rows.append(r)
                r = [0] * N; r[e(i, j, 1)] += 1; r[e(j, i, 1)] -= 1; rows.append(r)
        if kind == "su":
            r = [0] * N
            for i in range(n): r[e(i, i, 1)] = 1
            rows.append(r)
    return N - rank(rows) if rows else N
for n in range(2, 5):
    assert dim_real(n, "so") == n * (n - 1) // 2 and dim_real(n, "sl") == n * n - 1
    assert dim_real(n, "su") == n * n - 1 and dim_real(n, "u") == n * n
print("dims: so(n) = n(n-1)/2, sl(n) = su(n) = n^2 - 1, u(n) = n^2 for n = 2, 3, 4")

# ---- SU(2) -> SO(3): the double cover ----
I2 = eye(2); sx = [[0, 1], [1, 0]]; sy = [[0, -1j], [1j, 0]]; sz = [[1, 0], [0, -1]]
sig = [sx, sy, sz]
assert close(br(sx, sy), sc(2j, sz))
# basis of su(2): -i sigma_k / 2 satisfies the so(3) relations
E = [sc(-0.5j, s) for s in sig]
assert close(br(E[0], E[1]), E[2]) and close(br(E[1], E[2]), E[0])
def Ad(U):  # the rotation R_ij = (1/2) tr(sigma_i U sigma_j U^dagger)
    return [[(0.5 * tr(mul(mul(sig[i], U), mul(sig[j], dag(U))))).real for j in range(3)] for i in range(3)]
def su2(n, th):  # exp(-i th n.sigma / 2)
    X = sc(-0.5j * th, add(add(sc(n[0], sx), sc(n[1], sy)), sc(n[2], sz)))
    return expm(X)
for _ in range(4):
    n = [random.gauss(0, 1) for _ in range(3)]; L = math.sqrt(sum(x * x for x in n)); n = [x / L for x in n]; th = random.uniform(0, 6)
    U = su2(n, th); R = Ad(U)
    assert close(R, expm(hat([th * x for x in n])), 1e-8)       # Ad(exp(-i th n.s/2)) = rotation by th about n
    assert close(mul(U, dag(U)), I2) and abs(det(U) - 1) < 1e-9
U1, U2 = su2([0, 0, 1], 0.7), su2([1, 0, 0], 1.3)
assert close(Ad(mul(U1, U2)), mul(Ad(U1), Ad(U2)), 1e-8)                   # homomorphism
assert close(su2([0, 0, 1], 2 * math.pi), sc(-1, I2)) and close(Ad(su2([0, 0, 1], 2 * math.pi)), eye(3), 1e-8)
assert close(su2([0, 0, 1], 4 * math.pi), I2)
print("SU(2) -> SO(3): Ad is a homomorphism onto rotations, kernel {I, -I}: 2 pi gives -I, 4 pi gives I")

# ---- exp is not onto SL(2, R): traces of exp(sl2) are >= -2 ----
for _ in range(2000):
    a, b, c = (random.uniform(-3, 3) for _ in range(3))
    M = expm([[a, b], [c, -a]])
    assert tr(M).real >= -2 - 1e-9
assert tr([[-2, 0], [0, -0.5]]) == -2.5    # so diag(-2, -1/2) in SL(2, R) is not an exponential
# but it is a product of two exponentials: exp(pi J) diag(2, 1/2) with J the rotation generator
J = [[0, -1], [1, 0]]
assert close(mul(expm(sc(math.pi, J)), expm([[math.log(2), 0], [0, -math.log(2)]])), [[-2, 0], [0, -0.5]])

# ---- spin-j representations: dimension 2j + 1, Casimir j(j + 1) ----
def spin(j2):  # j = j2/2; matrices of J_z, J_+, J_- in the basis m = j, j-1, ..., -j
    j = j2 / 2; ms = [j - k for k in range(j2 + 1)]; d = j2 + 1
    Jz = [[ms[a] if a == b else 0 for b in range(d)] for a in range(d)]
    Jp = [[math.sqrt(j * (j + 1) - ms[b] * (ms[b] + 1)) if a == b - 1 else 0 for b in range(d)] for a in range(d)]
    Jm = T(Jp)
    Jx = sc(0.5, add(Jp, Jm)); Jy = sc(-0.5j, add(Jp, Jm, -1))
    return Jx, Jy, Jz, j
for j2 in range(1, 6):
    Jx, Jy, Jz, j = spin(j2)
    assert close(br(Jx, Jy), sc(1j, Jz))
    Cas = add(add(mul(Jx, Jx), mul(Jy, Jy)), mul(Jz, Jz))
    assert close(Cas, sc(j * (j + 1), eye(j2 + 1)))
    # exp(2 pi i J_z) = (-1)^{2j}: half-integer spins are representations of SU(2) but not SO(3)
    assert close(expm(sc(2j * math.pi, Jz)), sc((-1) ** j2, eye(j2 + 1)), 1e-8)
print("spin j: [Jx, Jy] = i Jz, J^2 = j(j+1), exp(2 pi i Jz) = (-1)^{2j}")

print("all checks passed")
