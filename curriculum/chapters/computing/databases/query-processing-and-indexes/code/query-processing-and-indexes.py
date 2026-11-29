import math, random, sqlite3, bisect

# 1. Why B+-trees are shallow: fanout from page size, height from table size.
page, key, ptr = 8192, 8, 8
fanout = page // (key + ptr)
for n in [10**6, 10**9, 10**12]:
    print(f"{n:>17,} keys, fanout {fanout}: height {math.ceil(math.log(n, fanout))}")

# 2. A tiny B+-tree built bottom-up from sorted keys, searched level by level, counting page reads.
def build(keys, fan=4):
    level = [keys[i:i + fan] for i in range(0, len(keys), fan)]          # leaves
    tree = [level]
    while len(level) > 1:
        level = [[node[0] for node in level[i:i + fan]] for i in range(0, len(level), fan)]
        tree.append(level)
    return tree[::-1]                                                   # root first
def search(tree, k, fan=4):
    idx, reads = 0, 0
    for depth, level in enumerate(tree):
        node = level[idx]; reads += 1
        pos = max(0, bisect.bisect_right(node, k) - 1)
        if depth == len(tree) - 1: return k in node, reads
        idx = idx * fan + pos
keys = list(range(0, 200, 3))
tree = build(keys)
print("B+-tree levels:", [len(l) for l in tree], "| find 99:", search(tree, 99), "| find 100:", search(tree, 100))

# 3. Join algorithms counted in page I/Os (textbook cost model): R has M pages, S has N, buffer B pages.
M, N, B = 1000, 500, 102
costs = {"simple nested loop (per tuple, 100 tuples/page)": M + 100 * M * N,
         "block nested loop": M + math.ceil(M / (B - 2)) * N,
         "sort-merge (2 passes each)": 2 * 2 * (M + N) + (M + N),
         "grace hash join": 3 * (M + N)}
for name, c in costs.items(): print(f"{name:48}: {c:>12,} I/Os")

# 4. Hash join and sort-merge join on real rows agree.
rng = random.Random(1)
R = [(i, rng.randrange(50)) for i in range(2000)]               # (id, key)
S = [(rng.randrange(50), j) for j in range(300)]                # (key, payload)
table = {}
for k, j in S: table.setdefault(k, []).append(j)                # build on the smaller input
hj = sorted((i, j) for i, k in R for j in table.get(k, []))
Rs, Ss, out, a, b = sorted(R, key=lambda t: t[1]), sorted(S), [], 0, 0
while a < len(Rs) and b < len(Ss):
    if Rs[a][1] < Ss[b][0]: a += 1
    elif Rs[a][1] > Ss[b][0]: b += 1
    else:
        k = Ss[b][0]; b2 = b
        while b2 < len(Ss) and Ss[b2][0] == k: b2 += 1
        while a < len(Rs) and Rs[a][1] == k: out += [(Rs[a][0], Ss[x][1]) for x in range(b, b2)]; a += 1
        b = b2
print(f"hash join {len(hj):,} rows, sort-merge {len(out):,} rows, identical: {hj == sorted(out)}")

# 5. Cardinality estimation: independence assumption versus correlated columns.
rows = [(c, c if rng.random() < 0.9 else rng.randrange(10)) for c in (rng.randrange(10) for _ in range(100_000))]
est = len(rows) * (sum(r[0] == 3 for r in rows) / len(rows)) * (sum(r[1] == 3 for r in rows) / len(rows))
true = sum(r[0] == 3 and r[1] == 3 for r in rows)
print(f"rows with city=3 and zone=3: estimated {est:,.0f} assuming independence, actually {true:,}")

# 6. The optimiser at work: SQLite switches from a scan to an index search once the index exists.
db = sqlite3.connect(":memory:")
db.execute("CREATE TABLE orders (id INTEGER PRIMARY KEY, customer INTEGER, total REAL)")
db.executemany("INSERT INTO orders VALUES (?, ?, ?)", ((i, rng.randrange(10_000), rng.random()) for i in range(100_000)))
plan = lambda: db.execute("EXPLAIN QUERY PLAN SELECT total FROM orders WHERE customer = 42").fetchall()[0][-1]
print("before index:", plan())
db.execute("CREATE INDEX by_customer ON orders(customer)")
print("after index: ", plan())

# 7. Row store versus column store: bytes read to sum one column of a 10-column table.
rows_n, cols, width = 10**8, 10, 8
print(f"sum one column of {rows_n:,} rows: row store reads {rows_n * cols * width / 1e9:.0f} GB, column store {rows_n * width / 1e9:.1f} GB before compression")

#         1,000,000 keys, fanout 512: height 3
#     1,000,000,000 keys, fanout 512: height 4
# 1,000,000,000,000 keys, fanout 512: height 5
# B+-tree levels: [1, 2, 5, 17] | find 99: (True, 4) | find 100: (False, 4)
# simple nested loop (per tuple, 100 tuples/page) :   50,001,000 I/Os
# block nested loop                               :        6,000 I/Os
# sort-merge (2 passes each)                      :        7,500 I/Os
# grace hash join                                 :        4,500 I/Os
# hash join 12,124 rows, sort-merge 12,124 rows, identical: True
# rows with city=3 and zone=3: estimated 999 assuming independence, actually 9,064
# before index: SCAN orders
# after index:  SEARCH orders USING INDEX by_customer (customer=?)
# sum one column of 100,000,000 rows: row store reads 8 GB, column store 0.8 GB before compression
