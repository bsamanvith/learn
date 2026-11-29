import numpy as np

rng = np.random.default_rng(0)

# ---- 1. Parallel test-time compute on a population of problems ----
# Each problem has a success rate p (most problems are hard), wrong answers that split between
# one "attractor" (a tempting wrong answer, share a of the wrong mass) and many rare ones, and a
# verifier that ranks every sample. A "deceptive" wrong answer, produced with probability d per
# sample, fools the verifier: it scores above every correct answer.
P = 400
p = rng.beta(0.6, 1.4, P)
a = rng.uniform(0.2, 0.8, P)
d = 0.002 * (1 - p)
Ns = [1, 4, 16, 64, 256, 1024]

def coverage(N):           # pass@N: at least one of N samples is right (exact)
    return np.mean(1 - (1 - p) ** N)

def best_of_n(N):          # the verifier's top sample is right iff no deceptive sample and >= 1 right
    return np.mean((1 - d) ** N - (1 - d - p) ** N)

def majority(N, trials=200):  # simulated; ties broken at random
    acc = 0.0
    for i in range(P):
        probs = np.array([p[i], (1 - p[i]) * a[i]] + [(1 - p[i]) * (1 - a[i]) / 50] * 50)
        c = rng.multinomial(N, probs, size=trials)
        top = c.max(axis=1)
        wins = (c[:, 0] == top) / (c == top[:, None]).sum(axis=1)
        acc += wins.mean()
    return acc / P

print("parallel sampling, 400 problems:")
print("    N   pass@N   majority   best-of-N (verifier)")
for N in Ns:
    print(f"{N:5d}   {coverage(N):.3f}    {majority(N):.3f}      {best_of_n(N):.3f}")
Nstar = max(range(1, 4097), key=best_of_n)
print(f"best-of-N peaks at N = {Nstar}, accuracy {best_of_n(Nstar):.3f}; at N = 4096 it is {best_of_n(4096):.3f}")

# coverage is roughly linear in log N over a wide range: fit pass@N = c0 + c1 log2 N on 4..256
x = np.log2([4, 16, 64, 256]); y = [coverage(N) for N in [4, 16, 64, 256]]
c1, c0 = np.polyfit(x, y, 1)
print(f"pass@N gains {c1:.3f} per doubling of N between 4 and 256")

# ---- 2. Process rewards from Monte Carlo rollouts ----
# A solution has L steps. Each step goes wrong with probability e; after the first wrong step the
# final answer is right only by luck, with probability luck. The value of a prefix, the probability
# that completing it gives a right answer, is what a process reward model learns.
L, e, luck = 8, 0.1, 0.05

def value(i, ok):          # after i steps; ok = no error so far
    if not ok:
        return luck
    q = (1 - e) ** (L - i)
    return q + (1 - q) * luck

print("\nvalue of a prefix after step i, if all steps so far are right:",
      " ".join(f"{value(i, True):.2f}" for i in range(L + 1)))
print("after any wrong step:", luck)

# Math-Shepherd's "hard" label: step is good if any of n rollouts from it succeeds.
print("hard labels from n rollouts: P(right step labelled bad), P(wrong step labelled good)")
for n in [1, 4, 16, 64]:
    fn = (1 - value(1, True)) ** n       # a right first step
    fp = 1 - (1 - luck) ** n             # a wrong step
    print(f"  n = {n:2d}: {fn:.3f}  {fp:.3f}")

# Locate the first wrong step from soft MC estimates: the first step whose estimate drops
# below half the previous one.
def locate(n, trials=4000):
    hit = 0
    for _ in range(trials):
        first = rng.integers(1, L + 1)          # the first wrong step, 1..L
        v_prev = rng.binomial(n, value(0, True)) / n
        found = None
        for i in range(1, L + 1):
            v = rng.binomial(n, value(i, i < first)) / n
            if v < 0.5 * v_prev:
                found = i
                break
            v_prev = v
        hit += found == first
    return hit / trials

print("first wrong step located from n rollouts per step:",
      ", ".join(f"n = {n}: {locate(n):.2f}" for n in [1, 4, 16, 64]))

# ---- 3. Outcome reward only: how much credit reaches the wrong step ----
# With a 0/1 outcome reward and a group baseline, every step of a failed solution gets the same
# negative advantage. Average over failed solutions: what fraction of the blame lands on steps
# that were actually wrong?
fails = 0; blame_wrong = 0.0
for _ in range(20000):
    wrong = rng.random(L) < e
    if wrong.any() and rng.random() > luck:
        fails += 1
        blame_wrong += wrong.sum() / L
print(f"\noutcome reward: a failed solution has {L * blame_wrong / fails:.2f} wrong steps of {L} on average;"
      f" the share of its blame that lands on them is {blame_wrong / fails:.2f}")
