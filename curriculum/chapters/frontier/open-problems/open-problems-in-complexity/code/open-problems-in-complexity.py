"""Small experiments around four open problems in complexity theory.

1. Random 3-SAT: the fraction of satisfiable formulas and the work a DPLL solver does, against the clause ratio.
2. Strassen's algorithm: seven products instead of eight, checked numerically, and the multiplication counts.
3. Polynomial identity testing: random evaluation (Schwartz-Zippel) and its error bound d/|S|.
4. One-way functions: multiplying two primes is fast; Pollard's rho needs about N^(1/4) steps to undo it.
Run: python3 open-problems-in-complexity.py   (about a minute; --dump prints the 3-SAT table)
"""
import numpy as np, random, math, sys
rng = np.random.default_rng(0); random.seed(0)

# 1. Random 3-SAT and DPLL
def random_3sat(n, m):
    return [tuple(v if random.random() < 0.5 else -v for v in random.sample(range(1, n + 1), 3)) for _ in range(m)]
def dpll(clauses, n):
    nodes = 0
    def solve(cls, assign):
        nonlocal nodes; nodes += 1
        while True:                                          # unit propagation
            unit = None
            for c in cls:
                if len(c) == 0: return False
                if len(c) == 1: unit = c[0]; break
            if unit is None: break
            cls = simplify(cls, unit)
        if not cls: return True
        counts = {}                                          # branch on the most frequent variable
        for c in cls:
            for l in c: counts[abs(l)] = counts.get(abs(l), 0) + 1
        v = max(counts, key=counts.get)
        return solve(simplify(cls, v), assign) or solve(simplify(cls, -v), assign)
    def simplify(cls, lit):
        return [tuple(l for l in c if l != -lit) for c in cls if lit not in c]
    sat = solve([tuple(c) for c in clauses], {})
    return sat, nodes
ratios = np.arange(2.0, 7.01, 0.25)
table = {}
print("1. random 3-SAT: fraction satisfiable and median DPLL nodes, by clauses per variable")
for n in [25, 50, 75]:
    row = []
    for r in ratios:
        res = [dpll(random_3sat(n, int(round(r * n))), n) for _ in range(40)]
        row.append((round(float(r), 2), float(np.mean([s for s, _ in res])), float(np.median([k for _, k in res]))))
    table[n] = row
    peak = max(row, key=lambda t: t[2])
    half = min(row, key=lambda t: abs(t[1] - 0.5))
    print(f"   n = {n}: satisfiable fraction crosses 1/2 near ratio {half[0]}; hardest ratio {peak[0]} with median {peak[2]:.0f} nodes; "
          f"at ratio 2: {row[0][2]:.0f} nodes, at ratio 7: {row[-1][2]:.0f}")
if "--dump" in sys.argv: print(table)

# 2. Strassen
def strassen2(A, B):
    (a, b), (c, d) = A; (e, f), (g, h) = B
    m1 = (a + d) * (e + h); m2 = (c + d) * e; m3 = a * (f - h); m4 = d * (g - e)
    m5 = (a + b) * h; m6 = (c - a) * (e + f); m7 = (b - d) * (g + h)
    return [[m1 + m4 - m5 + m7, m3 + m5], [m2 + m4, m1 - m2 + m3 + m6]]
A = rng.normal(size=(2, 2)); B = rng.normal(size=(2, 2))
err = np.abs(np.array(strassen2(A.tolist(), B.tolist())) - A @ B).max()
print(f"\n2. Strassen's seven products on random 2x2 matrices: max error {err:.1e}")
for k in [1, 5, 10, 13]:
    n = 2 ** k
    print(f"   n = {n:5d}: scalar multiplications, schoolbook {8 ** k:.3e}, Strassen fully recursive {7 ** k:.3e}, ratio {(7 / 8) ** k:.3f}")
print(f"   exponent log2 7 = {math.log2(7):.4f}")

# 3. Schwartz-Zippel
p = 10007
def detects(poly, nvars, S, trials=20000):
    hits = 0
    for _ in range(trials):
        x = [random.randrange(S) for _ in range(nvars)]
        if poly(x) % p != 0: hits += 1
    return hits / trials
d = 20
bad = lambda x: math.prod(x[0] - i for i in range(1, d + 1))          # degree 20, nonzero, many roots in S
for S in [40, 100, 1000]:
    print(f"\n3. nonzero polynomial (x-1)(x-2)...(x-{d}) evaluated at a random point of {{0..{S - 1}}}: " if S == 40 else "   ", end="")
    miss = 1 - detects(bad, 1, S)
    print(f"|S| = {S}: wrongly looks like zero with frequency {miss:.3f}; bound d/|S| = {d / S:.3f}")
def det_identity(x):                                              # det of a 3x3 Vandermonde minus the product formula: zero
    a, b, c = x[:3]; V = (b - a) * (c - a) * (c - b)
    det = (b * c * c - c * b * b) - (a * c * c - c * a * a) + (a * b * b - b * a * a)
    return det - V
print(f"   a true identity, det(Vandermonde) = product of differences: nonzero at {detects(det_identity, 3, p, 5000):.3f} of random points")

# 4. Multiplying versus factoring
def is_prime(n):
    if n < 2: return False
    for q in [2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37]:
        if n % q == 0: return n == q
    d, s = n - 1, 0
    while d % 2 == 0: d //= 2; s += 1
    for a in [2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37]:
        x = pow(a, d, n)
        if x in (1, n - 1): continue
        for _ in range(s - 1):
            x = x * x % n
            if x == n - 1: break
        else: return False
    return True
def rand_prime(bits):
    while True:
        q = random.getrandbits(bits) | (1 << bits - 1) | 1
        if is_prime(q): return q
def rho(N):
    for c in range(1, 50):
        x = y = 2; g = 1; steps = 0
        while g == 1:
            x = (x * x + c) % N; y = (y * y + c) % N; y = (y * y + c) % N; g = math.gcd(abs(x - y), N); steps += 1
        if g != N: return g, steps
print("\n4. N = pq with random primes of b bits each: Pollard rho steps (median of 9), against sqrt(sqrt N) = 2^(b/2)")
for b in [16, 20, 24, 28, 32]:
    st = []
    for _ in range(9):
        q1, q2 = rand_prime(b), rand_prime(b); f, s = rho(q1 * q2); assert f in (q1, q2); st.append(s)
    print(f"   b = {b}: {int(np.median(st)):7d} steps   (2^(b/2) = {2 ** (b / 2):7.0f})")
