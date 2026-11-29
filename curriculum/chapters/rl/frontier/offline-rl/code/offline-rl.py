# Offline reinforcement learning: extrapolation error, policy constraints and pessimism, from scratch.
import numpy as np

# ---- Part 1: extrapolation error with function approximation. One state, a continuous action a in
# [-2, 2], true Q(a) = 1 - (a - 0.5)^2. The dataset has 30 actions drawn uniformly from [-0.5, 1]
# with noisy returns (standard deviation 0.3). Fit a cubic in a by least squares, then act greedily
# over the whole action range, or only over the range the data covers.
rng = np.random.default_rng(0)
Qtrue = lambda a: 1 - (a - 0.5) ** 2
grid = np.linspace(-2, 2, 401); inside = (grid >= -0.5) & (grid <= 1.0)
stats = {"unconstrained": [], "within data": []}
for trial in range(2000):
    a = rng.uniform(-0.5, 1.0, 30); y = Qtrue(a) + rng.normal(0, 0.3, 30)
    w = np.polyfit(a, y, 3); qhat = np.polyval(w, grid)
    for name, mask in [("unconstrained", np.ones_like(inside)), ("within data", inside)]:
        i = np.argmax(np.where(mask, qhat, -np.inf))
        stats[name].append((qhat[i], Qtrue(grid[i]), not inside[i]))
for name, v in stats.items():
    v = np.array(v, float)
    print(f"{name:13s}: predicted Q of the chosen action {v[:, 0].mean():+.3f}, true Q {v[:, 1].mean():+.3f};"
          f" chosen action outside the data in {100 * v[:, 2].mean():.1f}% of fits; worst true Q {v[:, 1].min():+.2f}")

# ---- Part 2: a chain with tempting gambles. States 0..5; action 0 moves forward (reward 0, and +1
# for leaving state 5, which ends the episode); actions 1-4 are gambles that end the episode with
# reward +1 or -1, mean -0.2. gamma = 0.95, so always going forward is optimal (value 0.95^5 = 0.774).
# Two behaviour policies collect the data. "Good": forward with probability 0.9, otherwise a random
# gamble. "Mediocre": forward with probability 0.5, otherwise gamble 1 (three times in four) or a
# random gamble. Each offline method plans on the dataset's empirical MDP (certainty equivalence).
L, K, GAMMA, MU, EPS = 6, 4, 0.95, -0.2, 0.1

def true_value(pol):
    v = 0.0
    for s in range(L - 1, -1, -1):
        v = (1.0 if s == L - 1 else GAMMA * v) if pol[s] == 0 else MU
    return v

def dataset(n, rng, behaviour):
    cnt, tot = np.zeros((L, K + 1)), np.zeros((L, K + 1))
    for _ in range(n):
        for s in range(L):
            if behaviour == "good":
                a = 0 if rng.random() > EPS else 1 + rng.integers(K)
            else:
                a = 0 if rng.random() < 0.5 else (1 if rng.random() < 0.75 else 1 + rng.integers(K))
            cnt[s, a] += 1
            if a == 0:
                tot[s, 0] += 1.0 if s == L - 1 else 0.0
            else:
                tot[s, a] += 1.0 if rng.random() < (1 + MU) / 2 else -1.0
                break
    return cnt, tot

def plan(cnt, tot, beta=0.0, min_count=1):
    """Backward induction on the empirical MDP, using only actions seen at least min_count times,
    each penalised by beta / n(s, a) (the 1/pi_beta shape of conservative Q-learning's penalty)."""
    v, pol = 0.0, [0] * L
    for s in range(L - 1, -1, -1):
        q = np.full(K + 1, -np.inf)
        for a in range(K + 1):
            if cnt[s, a] >= min_count:
                q[a] = ((1.0 if s == L - 1 else GAMMA * v) if a == 0 else tot[s, a] / cnt[s, a]) - beta / cnt[s, a]
        pol[s] = int(np.argmax(q)); v = q[pol[s]]
    return pol

methods = {
    "naive (empirical MDP)": lambda c, t: plan(c, t),
    "support (n >= 5)": lambda c, t: plan(c, t, min_count=5),
    "pessimism beta = 0.5": lambda c, t: plan(c, t, beta=0.5),
    "pessimism beta = 2": lambda c, t: plan(c, t, beta=2.0),
    "behaviour cloning": lambda c, t: [int(np.argmax(c[s])) for s in range(L)],
}
print(f"optimal value {true_value([0] * L):.3f}")
for behaviour, sizes in [("good", [20, 50, 200, 1000]), ("mediocre", [200, 1000, 5000])]:
    for n in sizes:
        res = {m: [] for m in methods}
        for seed in range(1000):
            cnt, tot = dataset(n, np.random.default_rng(seed), behaviour)
            for m, f in methods.items():
                res[m].append(true_value(f(cnt, tot)))
        print(f"{behaviour:8s} behaviour, {n:4d} episodes: " + "; ".join(f"{m} {np.mean(v):+.3f}" for m, v in res.items()))

# unconstrained: predicted Q of the chosen action +3.814, true Q -1.410; chosen action outside the data in 59.9% of fits; worst true Q -5.25
# within data  : predicted Q of the chosen action +1.052, true Q +0.942; chosen action outside the data in 0.0% of fits; worst true Q +0.00
# optimal value 0.774
# good     behaviour,   20 episodes: naive (empirical MDP) -0.124; support (n >= 5) +0.774; pessimism beta = 0.5 +0.636; pessimism beta = 2 +0.717; behaviour cloning +0.774
# good     behaviour,   50 episodes: naive (empirical MDP) -0.175; support (n >= 5) +0.774; pessimism beta = 0.5 +0.490; pessimism beta = 2 +0.770; behaviour cloning +0.774
# good     behaviour,  200 episodes: naive (empirical MDP) +0.041; support (n >= 5) +0.731; pessimism beta = 0.5 +0.617; pessimism beta = 2 +0.773; behaviour cloning +0.774
# good     behaviour, 1000 episodes: naive (empirical MDP) +0.774; support (n >= 5) +0.774; pessimism beta = 0.5 +0.774; pessimism beta = 2 +0.774; behaviour cloning +0.774
# mediocre behaviour,  200 episodes: naive (empirical MDP) -0.061; support (n >= 5) +0.002; pessimism beta = 0.5 +0.225; pessimism beta = 2 -0.045; behaviour cloning +0.010
# mediocre behaviour, 1000 episodes: naive (empirical MDP) +0.247; support (n >= 5) +0.759; pessimism beta = 0.5 +0.737; pessimism beta = 2 +0.764; behaviour cloning +0.287
# mediocre behaviour, 5000 episodes: naive (empirical MDP) +0.765; support (n >= 5) +0.773; pessimism beta = 0.5 +0.774; pessimism beta = 2 +0.774; behaviour cloning +0.649
