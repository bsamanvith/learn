"""Trees and balanced search trees: heights and costs, measured against the theorems.

Run: python3 search_trees.py
"""
import math, random, sys
sys.setrecursionlimit(100000)

class Node:
    __slots__ = ("k", "l", "r", "h")
    def __init__(self, k): self.k, self.l, self.r, self.h = k, None, None, 1

def bst_insert(t, k):
    # iterative, so sorted input (a path of n nodes) doesn't hit the recursion limit
    if t is None: return Node(k)
    x = t
    while True:
        if k < x.k:
            if x.l is None: x.l = Node(k); return t
            x = x.l
        else:
            if x.r is None: x.r = Node(k); return t
            x = x.r

def height(t):
    # iterative: number of nodes on the longest root-to-leaf path
    best, st = 0, [(t, 1)] if t else []
    while st:
        x, d = st.pop(); best = max(best, d)
        if x.l: st.append((x.l, d + 1))
        if x.r: st.append((x.r, d + 1))
    return best

def depth_sum(t):
    s, st = 0, [(t, 1)] if t else []
    while st:
        x, d = st.pop(); s += d
        if x.l: st.append((x.l, d + 1))
        if x.r: st.append((x.r, d + 1))
    return s

def H(n): return sum(1 / i for i in range(1, n + 1))

# 1. Traversals of a small tree.
t = None
for k in [8, 3, 10, 1, 6, 14, 4, 7, 13]: t = bst_insert(t, k)
def pre(x): return [x.k] + pre(x.l) + pre(x.r) if x else []
def ino(x): return ino(x.l) + [x.k] + ino(x.r) if x else []
def post(x): return post(x.l) + post(x.r) + [x.k] if x else []
print("preorder ", pre(t)); print("inorder  ", ino(t)); print("postorder", post(t))

# 2. Random insertion order: average depth ~ 2 ln n, height ~ 4.311 ln n.
random.seed(1)
for n in (100, 1000, 10000, 100000):
    trials = 20 if n <= 10000 else 4
    ad = hh = 0
    for _ in range(trials):
        keys = list(range(n)); random.shuffle(keys); t = None
        for k in keys: t = bst_insert(t, k)
        ad += depth_sum(t) / n; hh += height(t)
    print(f"random BST n={n}: average depth {ad / trials:.2f} (theory 2(1+1/n)H_n - 3 = {2 * (1 + 1 / n) * H(n) - 3:.2f}),"
          f" height {hh / trials:.1f} = {hh / trials / math.log(n):.2f} ln n (limit 4.311 ln n; log2 n = {math.log2(n):.1f})")

# 3. Sorted insertion: a path.
t = None
for k in range(1000): t = bst_insert(t, k)
print("sorted BST n=1000: height", height(t), "average depth", depth_sum(t) / 1000)

# 4. AVL trees.
rot = 0
def h_(x): return x.h if x else 0
def upd(x): x.h = 1 + max(h_(x.l), h_(x.r)); return x
def rot_r(y):
    global rot; rot += 1; x = y.l; y.l = x.r; x.r = y; upd(y); return upd(x)
def rot_l(x):
    global rot; rot += 1; y = x.r; x.r = y.l; y.l = x; upd(x); return upd(y)
def avl_insert(t, k):
    if t is None: return Node(k)
    if k < t.k: t.l = avl_insert(t.l, k)
    else: t.r = avl_insert(t.r, k)
    upd(t); b = h_(t.l) - h_(t.r)
    if b > 1:
        if k >= t.l.k: t.l = rot_l(t.l)
        return rot_r(t)
    if b < -1:
        if k < t.r.k: t.r = rot_r(t.r)
        return rot_l(t)
    return t
def avl_ok(x):
    if not x: return True
    return abs(h_(x.l) - h_(x.r)) <= 1 and x.h == 1 + max(h_(x.l), h_(x.r)) and avl_ok(x.l) and avl_ok(x.r)

for order in ("sorted", "random"):
    for n in (15, 1000, 100000):
        keys = list(range(n))
        if order == "random": random.shuffle(keys)
        rot = 0; t = None
        for k in keys: t = avl_insert(t, k)
        assert avl_ok(t) and ino(t) == sorted(keys) if n <= 1000 else True
        bound = 1.4405 * math.log2(n + 2) - 0.3277
        print(f"AVL {order} n={n}: height {t.h} (min possible {math.ceil(math.log2(n + 1))}, AVL bound {bound:.2f}),"
              f" average depth {depth_sum(t) / n:.2f}, rotations per insert {rot / n:.3f}")

# Fewest nodes in an AVL tree of height h (counted in nodes): N(h) = N(h-1) + N(h-2) + 1 = F(h+2) - 1.
N = {0: 0, 1: 1}
for h in range(2, 12): N[h] = N[h - 1] + N[h - 2] + 1
F = [0, 1]
for _ in range(20): F.append(F[-1] + F[-2])
print("min AVL nodes by height:", [N[h] for h in range(1, 12)], "| F(h+2) - 1:", [F[h + 2] - 1 for h in range(1, 12)])

# 5. B-trees: height for big n.
def btree_height_bound(n, t):  # levels below the root: h <= log_t((n+1)/2)
    return math.log((n + 1) / 2, t)
for n, t in ((10 ** 6, 2), (10 ** 9, 50), (10 ** 9, 500)):
    print(f"B-tree n={n:.0e}, min degree t={t}: height <= {btree_height_bound(n, t):.2f} below the root, "
          f"so at most {math.floor(btree_height_bound(n, t)) + 1} node reads per search")
