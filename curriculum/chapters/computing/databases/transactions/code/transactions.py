import itertools

# 1. Conflict serialisability: build the precedence graph of a schedule and look for a cycle.
def precedence(schedule):                    # schedule: list of (txn, op, item), op in "rw"
    edges = set()
    for (i, a), (j, b) in itertools.combinations(enumerate(schedule), 2):
        if a[0] != b[0] and a[2] == b[2] and "w" in (a[1], b[1]): edges.add((a[0], b[0]))
    return edges
def serial_order(schedule):
    edges, nodes = precedence(schedule), sorted({t for t, _, _ in schedule})
    order = []
    while nodes:
        free = [n for n in nodes if not any(v == n and u in nodes for u, v in edges)]
        if not free: return None                 # every remaining node has an incoming edge: a cycle
        order.append(free[0]); nodes.remove(free[0])
    return order
lost_update = [(1, "r", "x"), (2, "r", "x"), (1, "w", "x"), (2, "w", "x")]
fine = [(1, "r", "x"), (1, "w", "x"), (2, "r", "x"), (1, "r", "y"), (2, "w", "x"), (1, "w", "y")]
for name, s in [("lost update", lost_update), ("interleaved but fine", fine)]:
    print(f"{name}: edges {sorted(precedence(s))}, equivalent serial order {serial_order(s)}")

# 2. Count interleavings of two read-modify-write transactions that are serialisable.
T1 = [(1, "r", "x"), (1, "w", "x")]; T2 = [(2, "r", "x"), (2, "w", "x")]
ok = total = 0
for pos in itertools.combinations(range(4), 2):
    s, a, b = [], iter(T1), iter(T2)
    for k in range(4): s.append(next(a) if k in pos else next(b))
    total += 1; ok += serial_order(s) is not None
print(f"serialisable interleavings of two increments: {ok} of {total}")

# 3. Snapshot isolation permits write skew: two doctors each check that someone else is on call.
def run_si(order):
    db = {"alice": True, "bob": True}; snaps, writes = {}, {}
    for t, step in order:
        if step == "begin": snaps[t] = dict(db); writes[t] = {}
        elif step == "check":                             # read from the snapshot
            others = [d for d, on in snaps[t].items() if on and d != t]
            if others: writes[t][t] = False               # safe to go off call, in my snapshot
        elif step == "commit":
            # first-committer-wins only rejects write-write conflicts on the same item
            db.update(writes[t])
    return db
print("snapshot isolation, both doctors check then commit:",
      run_si([("alice", "begin"), ("bob", "begin"), ("alice", "check"), ("bob", "check"), ("alice", "commit"), ("bob", "commit")]))

# 4. Write-ahead logging and recovery: redo committed transactions, undo the rest.
log = [("T1", "begin"), ("T1", "set", "a", 10, 20), ("T2", "begin"), ("T2", "set", "b", 5, 7),
       ("T1", "commit"), ("T2", "set", "a", 20, 30)]       # crash here: T2 never committed
disk = {"a": 30, "b": 5}        # whatever pages happened to reach disk: a with T2's write, b without
committed = {r[0] for r in log if r[1] == "commit"}
for r in log:                                              # redo pass: repeat history
    if r[1] == "set": disk[r[2]] = r[4]
for r in reversed(log):                                    # undo pass: roll back losers, newest first
    if r[1] == "set" and r[0] not in committed: disk[r[2]] = r[3]
print("after recovery:", disk, "(T1's a = 20 kept, T2's writes undone)")

# lost update: edges [(1, 2), (2, 1)], equivalent serial order None
# interleaved but fine: edges [(1, 2)], equivalent serial order [1, 2]
# serialisable interleavings of two increments: 2 of 6
# snapshot isolation, both doctors check then commit: {'alice': False, 'bob': False}
# after recovery: {'a': 20, 'b': 5} (T1's a = 20 kept, T2's writes undone)
