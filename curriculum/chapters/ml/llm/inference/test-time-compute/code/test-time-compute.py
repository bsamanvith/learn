"""Test-time compute: every number in the chapter, recomputed.

1. Majority vote: exact accuracy against the Hoeffding-and-union bound of Proposition 2.
2. Parallel samples on a GPU: the time for N samples of one prompt against one sample (memory-bound decoding).
3. Step-level search with a process verifier against outcome-only best-of-N (Proposition 4).
4. Small model with many samples against a large model with few, at equal compute (Proposition 5),
   on a population of problems of varying difficulty.
Run: python code/test-time-compute.py
"""
import numpy as np
from math import comb, exp, log
rng = np.random.default_rng(0)

print("1. majority vote: right answer p = 0.4, wrong answers 0.3, 0.2, 0.1")
P = np.array([0.4, 0.3, 0.2, 0.1])
def vote_acc(P, n, trials=100000):
    c = rng.multinomial(n, P, size=trials)
    top = c.max(1, keepdims=True); winners = (c == top)
    return np.mean(winners[:, 0] / winners.sum(1))          # ties broken uniformly
for n in (1, 5, 15, 45, 135, 405):
    bound = min(1.0, sum((1 - (P[0] ** 0.5 - q ** 0.5) ** 2) ** n for q in P[1:]))
    print(f"  n = {n:3d}: majority right {vote_acc(P, n):.3f}; Proposition 2 says wrong with probability <= {bound:.3f}")

print("2. N samples of one prompt, 8B model in BF16 on an H100, prompt 1,000 tokens, 2,000 tokens generated each")
BW, PEAK = 3.35e12, 989e12
Wb, Np, kv = 16.06e9, 8.03e9, 131072            # bytes of weights, parameters, KV bytes per token
def gen_time(N, share=True, prompt=1000, out=2000):
    t = 0.0
    for s in range(0, out, 50):                         # coarse steps of 50 tokens
        ctx = (prompt if share else N * prompt) + N * s  # shared prompt cache read once per step
        by = Wb + ctx * kv if share else Wb + (N * prompt + N * s) * kv
        t += 50 * max(by / BW, 2 * Np * N / PEAK)
    return t
t1 = gen_time(1)
for N in (1, 4, 16, 64, 256):
    tN, tNs = gen_time(N), gen_time(N, share=False)
    print(f"  N = {N:3d}: {tN:5.1f} s with the prompt's cache shared ({tN/t1:5.2f} x one sample), {tNs:5.1f} s without; "
          f"KV cache {(1000 + N*2000)*kv/1e9:6.1f} GB")

print("3. step-level search: a solution needs S correct steps, each sampled step is correct with probability s")
for s, S in ((0.8, 10), (0.6, 10), (0.6, 20)):
    print(f"  s = {s}, S = {S}: one full chain is right with probability {s**S:.2e}; outcome-only search needs"
          f" {s**-S:,.0f} chains (x {S} steps = {S*s**-S:,.0f} steps); a perfect step verifier needs {S/s:.1f} steps")
def stepsearch(s, S, fa, fr, trials=20000):
    ok = 0; cost = 0
    for _ in range(trials):
        good = True
        for _ in range(S):
            while True:
                cost += 1
                right = rng.random() < s
                accept = (rng.random() >= fr) if right else (rng.random() < fa)
                if accept: break
            good &= right
        ok += good
    return ok / trials, cost / trials
for fa, fr in ((0.0, 0.0), (0.1, 0.1), (0.2, 0.1)):
    acc, cost = stepsearch(0.6, 20, fa, fr)
    c = 0.6 * (1 - fr) / (0.6 * (1 - fr) + 0.4 * fa)
    print(f"  s = 0.6, S = 20, verifier accepts wrong steps {fa:.0%}, rejects right steps {fr:.0%}: chain right {acc:.3f}"
          f" (formula c^S = {c**20:.3f}), {cost:.1f} sampled steps")

print("4. small model (8B) sampled N times against large model (70B), equal compute, oracle verifier (pass@N)")
def success(a, diff): return 1 / (1 + np.exp(-(a - diff)))      # per-problem success rate of one sample
r = 70 / 8.0
grid = np.linspace(-6, 10, 801)
for mu, name in ((-1.0, "easy"), (2.0, "medium"), (5.0, "hard")):
    w = np.exp(-0.5 * ((grid - mu) / 1.5) ** 2); w /= w.sum()
    ps, pl = success(0.0, grid), success(3.0, grid)
    line = []
    for M in (1, 4, 16):
        small = np.sum(w * (1 - (1 - ps) ** int(round(r * M))))
        large = np.sum(w * (1 - (1 - pl) ** M))
        line.append(f"budget of {M} large sample{'s' if M > 1 else ''}: small x{int(round(r*M))} {small:.1%}, large x{M} {large:.1%}")
    frac = np.sum(w * (r * -np.log1p(-ps) > -np.log1p(-pl)))
    print(f"  {name} problems (difficulty mean {mu}): " + "; ".join(line))
    print(f"    share of problems where the small model's samples win (r ln(1-p_s) < ln(1-p_l)): {frac:.0%}")
