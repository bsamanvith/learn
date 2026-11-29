import random
from collections import Counter

# 1. A compact Raft: randomised election timeouts, votes with the up-to-date check, log replication with the
#    consistency check, a lossy network with delays, and crashes. We check Raft's safety properties on every run.
class Node:
    def __init__(s, i, n, rng):
        s.i, s.n, s.rng = i, n, rng
        s.term, s.voted, s.log, s.commit, s.role, s.up = 0, None, [], 0, "follower", True
        s.deadline = rng.uniform(150, 300)
def simulate(seed, n=5, T=6000, loss=0.1, check_log=True, crash=0.0008):
    rng = random.Random(seed); nodes = [Node(i, n, rng) for i in range(n)]; net = []
    leaders = {}                                            # term -> set of leaders seen
    committed = {}                                          # index -> (term, command) once committed anywhere
    def send(t, dst, msg):
        if rng.random() > loss: net.append((t + rng.uniform(5, 20), dst, msg))
    def last(s): return (s.log[-1][0] if s.log else 0, len(s.log))
    def step_down(s, term, t):
        s.term, s.voted, s.role = term, None, "follower"; s.deadline = t + rng.uniform(150, 300)
    for t in range(T):
        if rng.random() < crash:                           # crash or restart a random node (keeps its log)
            s = rng.choice(nodes); s.up = not s.up; s.role = "follower"; s.deadline = t + rng.uniform(150, 300)
        for s in nodes:
            if not s.up: continue
            if s.role != "leader" and t >= s.deadline:     # election timeout: become candidate
                s.term += 1; s.role, s.voted, s.votes = "candidate", s.i, {s.i}; s.deadline = t + rng.uniform(150, 300)
                for d in range(n):
                    if d != s.i: send(t, d, ("vote?", s.term, s.i, last(s)))
            if s.role == "leader":
                if rng.random() < 0.02: s.log.append((s.term, f"cmd{t}"))          # a client request
                if t % 50 == 0:                                                     # heartbeat / replication
                    for d in range(n):
                        if d == s.i: continue
                        ni = s.next[d]; prev = s.log[ni - 1][0] if ni > 0 else 0
                        send(t, d, ("append", s.term, s.i, ni, prev, s.log[ni:], s.commit))
        due = [m for m in net if m[0] <= t]; net[:] = [m for m in net if m[0] > t]
        for _, d, msg in due:
            s = nodes[d]
            if not s.up: continue
            kind, term = msg[0], msg[1]
            if term > s.term: step_down(s, term, t)
            if kind == "vote?":
                _, term, c, (lt, ll) = msg
                ok = term == s.term and s.voted in (None, c) and (not check_log or (lt, ll) >= last(s))
                if ok: s.voted = c; s.deadline = t + rng.uniform(150, 300)
                send(t, c, ("vote", s.term, s.i, ok))
            elif kind == "vote" and s.role == "candidate" and term == s.term and msg[3]:
                s.votes.add(msg[2])
                if len(s.votes) > n // 2:
                    s.role = "leader"; s.next = [len(s.log)] * n; s.match = [0] * n
                    leaders.setdefault(s.term, set()).add(s.i)
            elif kind == "append":
                _, term, ld, ni, prev, ents, lc = msg
                if term < s.term: send(t, ld, ("ack", s.term, s.i, False, 0)); continue
                s.role = "follower"; s.deadline = t + rng.uniform(150, 300)
                if ni > len(s.log) or (ni > 0 and s.log[ni - 1][0] != prev):
                    send(t, ld, ("ack", s.term, s.i, False, ni)); continue
                for k, e in enumerate(ents):                # delete conflicting entries, append new ones
                    j = ni + k
                    if j < len(s.log) and s.log[j][0] != e[0]: del s.log[j:]
                    if j >= len(s.log): s.log.append(e)
                s.commit = max(s.commit, min(lc, ni + len(ents)))
                send(t, ld, ("ack", s.term, s.i, True, ni + len(ents)))
            elif kind == "ack" and s.role == "leader" and term == s.term:
                _, _, f, ok, idx = msg
                if ok: s.match[f] = max(s.match[f], idx); s.next[f] = s.match[f]
                else: s.next[f] = max(0, s.next[f] - 1)
                for N in range(len(s.log), s.commit, -1):   # commit entries of the current term on a majority
                    if s.log[N - 1][0] == s.term and 1 + sum(s.match[x] >= N for x in range(n) if x != s.i) > n // 2:
                        s.commit = N; break
        for s in nodes:                                    # state-machine safety: committed entries never differ
            for k in range(s.commit):
                if committed.setdefault(k, s.log[k]) != s.log[k]: return False, leaders, 0
    return all(len(v) == 1 for v in leaders.values()), leaders, max(s.commit for s in nodes)
runs = [simulate(seed) for seed in range(40)]
print(f"40 random runs: safety held in {sum(r[0] for r in runs)}; terms with a leader per run {sum(len(r[1]) for r in runs) / 40:.1f}; "
      f"entries committed per run {sum(r[2] for r in runs) / 40:.0f}")
bad = [simulate(seed, check_log=False, crash=0.003) for seed in range(40)]
good = [simulate(seed, crash=0.003) for seed in range(40)]
print(f"with frequent crashes: safety held in {sum(r[0] for r in good)} of 40 runs; "
      f"without the up-to-date check on votes, in {sum(r[0] for r in bad)} of 40")

# 2. Why randomise election timeouts: how often do the first two of 4 followers time out within 20 ms of each other?
rng = random.Random(1)
for lo, hi in [(150, 155), (150, 200), (150, 300), (150, 600)]:
    race = 0
    for _ in range(20_000):
        xs = sorted(rng.uniform(lo, hi) for _ in range(4)); race += xs[1] - xs[0] < 20
    print(f"timeouts uniform on [{lo}, {hi}] ms: two candidates within 20 ms in {race / 20_000:.0%} of elections")

# 3. Quorum sizes: crash faults need n = 2f + 1 and majorities f + 1; Byzantine faults need n = 3f + 1 and quorums 2f + 1.
for f in [1, 2, 3]:
    n = 3 * f + 1; q = 2 * f + 1
    print(f"f = {f}: crash-tolerant needs {2 * f + 1} nodes; Byzantine needs {n}, quorums of {q} overlap in {2 * q - n} > f = {f} nodes")

# 40 random runs: safety held in 40; terms with a leader per run 1.7; entries committed per run 89
# with frequent crashes: safety held in 40 of 40 runs; without the up-to-date check on votes, in 32 of 40
# timeouts uniform on [150, 155] ms: two candidates within 20 ms in 100% of elections
# timeouts uniform on [150, 200] ms: two candidates within 20 ms in 87% of elections
# timeouts uniform on [150, 300] ms: two candidates within 20 ms in 43% of elections
# timeouts uniform on [150, 600] ms: two candidates within 20 ms in 17% of elections
# f = 1: crash-tolerant needs 3 nodes; Byzantine needs 4, quorums of 3 overlap in 2 > f = 1 nodes
# f = 2: crash-tolerant needs 5 nodes; Byzantine needs 7, quorums of 5 overlap in 3 > f = 2 nodes
# f = 3: crash-tolerant needs 7 nodes; Byzantine needs 10, quorums of 7 overlap in 4 > f = 3 nodes
