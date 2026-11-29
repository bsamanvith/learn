"""What fixed-depth attention can and cannot do, with NumPy.

1. Sensitivity: in a random soft-attention transformer, flipping one input bit moves the output at another
   position by O(1/n). Parity needs the output to flip, so its margin must shrink like 1/n.
2. Precision: one uniform-attention head computes the fraction of ones, k/n. Majority reads it with a threshold;
   parity needs cos(pi * n * k/n), which breaks once n outgrows the number of bits in the attention output.
3. Order: products in the abelian group Z_5 depend only on counts (one averaging layer); products in S_5
   depend on order. A balanced tree of pairwise products needs ceil(log2 T) rounds; chain of thought needs T steps.
4. Position without positional encodings: with a causal mask and a start token, uniform attention yields 1/i.
Run: python3 transformer-expressivity.py   (a few seconds)
"""
import numpy as np, itertools, math
rng = np.random.default_rng(0)

# 1. Sensitivity of soft attention
def make_model(d=32, L=2, seed=1):
    r = np.random.default_rng(seed)
    return [dict(Q=r.normal(size=(d, d)) / np.sqrt(d), K=r.normal(size=(d, d)) / np.sqrt(d), V=r.normal(size=(d, d)) / np.sqrt(d),
                 W1=r.normal(size=(d, 2 * d)) / np.sqrt(d), W2=r.normal(size=(2 * d, d)) / np.sqrt(2 * d)) for _ in range(L)], r.normal(size=(2, d)), r.normal(size=d)
def ln(h): return (h - h.mean(-1, keepdims=True)) / (h.std(-1, keepdims=True) + 1e-6)
def forward(model, bits):
    layers, emb, readout = model
    h = ln(emb[bits])                                                   # no positional encoding: order is irrelevant here
    for P in layers:
        q, k, v = h @ P["Q"], h @ P["K"], h @ P["V"]
        s = q @ k.T / np.sqrt(h.shape[1]); a = np.exp(s - s.max(1, keepdims=True)); a /= a.sum(1, keepdims=True)
        h = ln(h + a @ v); h = ln(h + np.maximum(h @ P["W1"], 0) @ P["W2"])
    return h[-1] @ readout                                              # read out at the last position
model = make_model()
print("1. flip one bit (not the last) of a random input; mean |change| of the output at the last position")
ns, chg = [16, 64, 256, 1024], []
for n in ns:
    c = []
    for t in range(40):
        x = rng.integers(0, 2, n); j = rng.integers(0, n - 1); y = x.copy(); y[j] ^= 1
        c.append(abs(forward(model, x) - forward(model, y)))
    chg.append(np.mean(c)); print(f"   n = {n:5d}: {chg[-1]:.5f}   (n x change = {n * chg[-1]:.3f})")
print(f"   fitted exponent {np.polyfit(np.log(ns), np.log(chg), 1)[0]:.3f} (theory -1)")

# 2. Majority and parity from one uniform-attention head, read at b bits of precision
def rounded(m, b): return np.round(m * 2 ** b) / 2 ** b
print("\n2. accuracy over all k = 0..n of reading k/n at b bits of precision")
for b in [8, 12, 16]:
    row = []
    for n in [10, 100, 1000, 10000, 100000]:
        k = np.arange(n + 1); m = rounded(k / n, b)
        maj = np.mean((m > 0.5) == (k > n / 2))                          # n odd/even ties count as 0
        par = np.mean((np.cos(np.pi * n * m) < 0) == (k % 2 == 1))
        row.append(f"n={n}: maj {maj:.3f} par {par:.3f}")
    print(f"   b = {b:2d}: " + " | ".join(row))

# 3. Order matters in S_5, not in Z_5
def compose(p, q): return tuple(p[i] for i in q)                      # (p o q)(i) = p(q(i))
perms = list(itertools.permutations(range(5)))
T = 12; seq = [perms[i] for i in rng.integers(0, 120, T)]
ident = tuple(range(5)); prod = ident
for g in seq: prod = compose(g, prod)
shuffled = set()
for _ in range(200):
    s = [seq[i] for i in rng.permutation(T)]; pr = ident
    for g in s: pr = compose(g, pr)
    shuffled.add(pr)
print(f"\n3. a product of {T} random elements of S_5: reordering the same {T} elements gives {len(shuffled)} different products in 200 shuffles")
zs = rng.integers(0, 5, T); print(f"   in Z_5 every reordering gives the same sum, {zs.sum() % 5}: it is a function of the counts, which one averaging head computes")
def tree_rounds(xs):
    rounds = 0
    while len(xs) > 1:
        xs = [compose(xs[i + 1], xs[i]) if i + 1 < len(xs) else xs[i] for i in range(0, len(xs), 2)]; rounds += 1
    return xs[0], rounds
for T in [8, 100, 1000, 10000]:
    seq = [perms[i] for i in rng.integers(0, 120, T)]
    serial = ident
    for g in seq: serial = compose(g, serial)
    tree, r = tree_rounds(seq)
    print(f"   T = {T:5d}: balanced tree needs {r:2d} rounds (ceil log2 T = {math.ceil(math.log2(T))}), agrees with the serial product: {tree == serial}; chain of thought writes {T} intermediate states")

# 4. Absolute position from a causal mask alone (no positional encoding)
n = 12; v = np.zeros(n); v[0] = 1.0                                     # only the start token carries value 1
A = np.tril(np.ones((n, n))); A /= A.sum(1, keepdims=True)              # equal scores + causal mask = uniform over the prefix
print("\n4. uniform causal attention to a start token: position i (1-based) receives " + ", ".join(f"{x:.3f}" for x in (A @ v)[:6]) + ", ... = 1/i")
