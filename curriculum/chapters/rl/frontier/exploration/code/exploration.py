# Exploration and intrinsic motivation, from scratch: dithering against deep exploration, and RND.
import numpy as np

# ---- Part 1: a combination lock (a "deep sea"). States 0..N-1, start at 0. In each state one of two
# actions (chosen at random per state, fixed) moves on; the other ends the episode with reward 0. Moving
# on costs 0.01/N, and moving on from state N-1 opens the lock: reward 1. Episodes until the lock first
# opens (at most 3,000), for tabular Q-learning (gamma = 0.99, step size 0.5) with:
#   eps     : eps-greedy, eps = 0.1, Q starts at 0
#   bonus   : greedy, reward plus a count bonus 0.1 / sqrt(n(s, a)), Q starts at 0
#   optimism: the same bonus, but Q starts at 1 (the largest reward), so untried actions look good
#   ensemble: 10 Q-tables with random N(0, 1) priors, each trained on a random half of the transitions;
#             one table is sampled per episode and followed greedily (bootstrapped DQN with priors)
def run(N, agent, seed, max_ep=3000, gamma=0.99, lr=0.5, beta=0.1):
    rng = np.random.default_rng(seed)
    good = rng.integers(0, 2, N)
    H = 10 if agent == "ensemble" else 1
    Q = np.zeros((H, N + 1, 2)) + (1.0 if agent == "optimism" else 0.0); Q[:, N] = 0   # N = terminal
    prior = rng.normal(0, 1.0, (H, N + 1, 2)) if agent == "ensemble" else np.zeros((1, N + 1, 2))
    prior[:, N] = 0
    n = np.zeros((N, 2))
    for ep in range(max_ep):
        h = rng.integers(H); s = 0
        while True:
            q = Q[h, s] + prior[h, s]
            if agent == "eps" and rng.random() < 0.1: a = int(rng.integers(2))
            else: a = int(rng.choice(np.flatnonzero(q == q.max())))
            n[s, a] += 1
            if a == good[s]:
                s2 = s + 1
                if s2 == N: return ep + 1                              # the lock opens
                r, done = -0.01 / N, False
            else:
                s2, r, done = N, 0.0, True
            rb = r + (beta / np.sqrt(n[s, a]) if agent in ("bonus", "optimism") else 0.0)
            for k in range(H):
                if H > 1 and rng.random() < 0.5: continue              # bootstrap mask
                nxt = 0.0 if done else (Q[k, s2] + prior[k, s2]).max()
                Q[k, s, a] += lr * (rb + gamma * nxt - prior[k, s, a] - Q[k, s, a])
            if done: break
            s = s2
    return None

agents = ["eps", "bonus", "optimism", "ensemble"]
print("Episodes until the lock first opens: median over 20 seeds (seeds solved within 3,000 episodes)")
print("   N " + "".join(f"{a:>18s}" for a in agents))
for N in [5, 10, 20, 30, 50]:
    row = []
    for agent in agents:
        e = [run(N, agent, seed) for seed in range(20)]
        med = np.median([x if x is not None else np.inf for x in e])
        row.append(f"{('>3000' if med == np.inf else f'{med:.0f}'):>9s} ({sum(x is not None for x in e):2d}/20)")
    print(f"{N:4d} " + "".join(f"{c:>18s}" for c in row))

# ---- Part 2: random network distillation. States are points in the unit square. A fixed, randomly
# initialised network f maps a state to 16 numbers; a predictor g of the same shape is trained by
# regression to match f on the states the agent has visited, which are drawn from a density that
# puts 90% of its mass in the bottom-left quarter and 10% in the rest, except the top-right quarter,
# which is never visited. The bonus is the predictor's squared error ||g(x) - f(x)||^2.
rng = np.random.default_rng(1)
def mlp(sizes):
    return [(rng.normal(0, 1, (a, b)) * np.sqrt(2 / a), np.zeros(b)) for a, b in zip(sizes[:-1], sizes[1:])]
def forward(P, x, keep=False):
    hs = [x]
    for i, (W, b) in enumerate(P):
        x = x @ W + b
        if i < len(P) - 1: x = np.maximum(x, 0)
        hs.append(x)
    return (x, hs) if keep else x
def feat(x):                                                  # random Fourier features of the position
    return np.hstack([np.sin(x @ B), np.cos(x @ B)])
B = rng.normal(0, 3, (2, 32))
f = mlp([64, 64, 16]); g = mlp([64, 64, 16])
def sample(m):
    x = np.empty((m, 2)); u = rng.random(m)
    corner = u < 0.9
    x[corner] = rng.random((corner.sum(), 2)) * 0.5
    rest = ~corner; k = rest.sum(); y = rng.random((k, 2))
    top_right = (y[:, 0] > 0.5) & (y[:, 1] > 0.5)
    while top_right.any():                                    # resample anything in the unvisited quarter
        y[top_right] = rng.random((top_right.sum(), 2)); top_right = (y[:, 0] > 0.5) & (y[:, 1] > 0.5)
    x[rest] = y
    return x
lr, m_, v_ = 1e-3, [np.zeros_like(p) for W, b in g for p in (W, b)], [np.zeros_like(p) for W, b in g for p in (W, b)]
for step in range(1, 3001):
    x = feat(sample(256)); y = forward(f, x)
    out, hs = forward(g, x, keep=True); d = 2 * (out - y) / len(x)
    grads = []
    for i in range(len(g) - 1, -1, -1):
        W, b = g[i]; grads = [hs[i].T @ d, d.sum(0)] + grads
        d = d @ W.T
        if i: d = d * (hs[i] > 0)
    flat = [p for W, b in g for p in (W, b)]
    for j, (p, gr) in enumerate(zip(flat, grads)):
        m_[j] = 0.9 * m_[j] + 0.1 * gr; v_[j] = 0.999 * v_[j] + 0.001 * gr ** 2
        p -= lr * (m_[j] / (1 - 0.9 ** step)) / (np.sqrt(v_[j] / (1 - 0.999 ** step)) + 1e-8)
def bonus(x):
    xf = feat(x); return ((forward(g, xf) - forward(f, xf)) ** 2).sum(1)
grid = np.stack(np.meshgrid(np.linspace(0.025, 0.975, 20), np.linspace(0.025, 0.975, 20)), -1).reshape(-1, 2)
b = bonus(grid)
regions = {"bottom-left (90% of visits)": (grid[:, 0] < 0.5) & (grid[:, 1] < 0.5),
           "top-left and bottom-right (10%)": ((grid[:, 0] < 0.5) ^ (grid[:, 1] < 0.5)),
           "top-right (never visited)": (grid[:, 0] > 0.5) & (grid[:, 1] > 0.5)}
print("RND bonus after 3,000 training steps, mean over a 20 x 20 grid of states in each region:")
for name, mask in regions.items():
    print(f"  {name:32s} {b[mask].mean():8.4f}")
