# Maximum-entropy RL and soft actor-critic, from scratch with numpy.
import numpy as np, time

# ---- Part 1: soft value iteration on a gridworld, exactly. A 5 x 5 grid, start at the bottom left,
# goal (+1, episode ends) at the top right; every other step costs 0.04; four moves, walls stop you;
# gamma = 0.95. Soft Bellman: Q(s, a) = r + gamma V(s'), V(s) = alpha log sum_a exp(Q(s, a)/alpha),
# pi(a|s) = exp((Q(s, a) - V(s))/alpha). alpha -> 0 gives ordinary value iteration.
N, G, STEP, GAMMA = 5, (0, 4), -0.04, 0.95
MOVES = [(-1, 0), (0, 1), (1, 0), (0, -1)]          # up, right, down, left; row 0 is the top
cells = [(r, c) for r in range(N) for c in range(N)]
idx = {s: i for i, s in enumerate(cells)}
START = idx[(4, 0)]
nxt = np.zeros((N * N, 4), int); rew = np.zeros((N * N, 4))
for s in cells:
    for a, (dr, dc) in enumerate(MOVES):
        r2, c2 = s[0] + dr, s[1] + dc
        s2 = (r2, c2) if 0 <= r2 < N and 0 <= c2 < N else s
        nxt[idx[s], a] = idx[s2]; rew[idx[s], a] = 1.0 if s2 == G else STEP
term = np.array([s == G for s in cells])

def soft_vi(alpha, iters=3000):
    V = np.zeros(N * N)
    for _ in range(iters):
        Q = rew + GAMMA * np.where(term[nxt], 0.0, V[nxt])
        if alpha == 0:
            V = Q.max(1)
        else:
            m = Q.max(1); V = m + alpha * np.log(np.exp((Q - m[:, None]) / alpha).sum(1))
        V[term] = 0.0
    if alpha:
        z = (Q - Q.max(1, keepdims=True)) / alpha; pi = np.exp(z); pi /= pi.sum(1, keepdims=True)
    else:
        pi = np.eye(4)[Q.argmax(1)]
    return V, Q, pi

def evaluate(pi):
    """Expected ordinary (reward-only) return from the start, and the expected number of steps."""
    P = np.zeros((N * N, N * N)); R = (pi * rew).sum(1)
    for s in range(N * N):
        if not term[s]:
            for a in range(4): P[s, nxt[s, a]] += pi[s, a]
    P[term] = 0; R[term] = 0
    J = np.linalg.solve(np.eye(N * N) - GAMMA * P, R)
    T = np.linalg.solve(np.eye(N * N) - P, np.where(term, 0.0, 1.0))
    return J[START], T[START]

V0, _, pi0 = soft_vi(0)
print(f"alpha = 0 (ordinary value iteration): V*(start) = {V0[START]:.4f}; greedy policy takes {evaluate(pi0)[1]:.0f} steps")
for alpha in [0.001, 0.01, 0.02, 0.03, 0.05, 0.1]:
    V, Q, pi = soft_vi(alpha)
    H = -(pi * np.log(pi)).sum(1)
    J, T = evaluate(pi)
    print(f"alpha = {alpha:<5}: soft V(start) = {V[START]:+.4f} (bound V* + alpha log 4 / (1 - gamma) = {V0[START] + alpha * np.log(4) / (1 - GAMMA):+.4f});"
          f" entropy at start {H[START]:.3f} nats; P(up), P(right) at start {pi[START, 0]:.3f}, {pi[START, 1]:.3f};"
          f" reward-only return {J:+.4f}, expected steps {T:.3g}")

# ---- Part 2: SAC and TD3 on Pendulum, from scratch. Swing a pendulum up and hold it: reward
# -(theta^2 + 0.1 thetadot^2 + 0.001 u^2), torque u in [-2, 2], 200 steps per episode, observation
# (cos theta, sin theta, thetadot). Both use two Q-networks, a replay buffer, Polyak-averaged targets.
class Pendulum:
    def __init__(self, rng): self.rng = rng
    def reset(self):
        self.th, self.thd, self.t = self.rng.uniform(-np.pi, np.pi), self.rng.uniform(-1, 1), 0
        return self.obs()
    def obs(self): return np.array([np.cos(self.th), np.sin(self.th), self.thd])
    def step(self, u):
        u = float(np.clip(u, -2, 2)); th = ((self.th + np.pi) % (2 * np.pi)) - np.pi
        r = -(th ** 2 + 0.1 * self.thd ** 2 + 0.001 * u ** 2)
        self.thd = np.clip(self.thd + (15.0 * np.sin(self.th) + 3.0 * u) * 0.05, -8, 8)
        self.th += self.thd * 0.05; self.t += 1
        return self.obs(), r, self.t >= 200

class Net:
    """ReLU MLP with Adam; backward returns the gradient with respect to the input too."""
    def __init__(self, sizes, rng, lr):
        self.P = []
        for a, b in zip(sizes[:-1], sizes[1:]):
            self.P += [rng.normal(0, 1, (a, b)) * np.sqrt(2 / a), np.zeros(b)]
        self.P[-2] *= 0.1
        self.m = [np.zeros_like(p) for p in self.P]; self.v = [np.zeros_like(p) for p in self.P]; self.k = 0; self.lr = lr
    def forward(self, x):
        self.h = [x]
        for i in range(0, len(self.P), 2):
            x = x @ self.P[i] + self.P[i + 1]
            if i < len(self.P) - 2: x = np.maximum(x, 0)
            self.h.append(x)
        return x
    def backward(self, g):
        grads = [None] * len(self.P)
        for i in range(len(self.P) - 2, -1, -2):
            grads[i] = self.h[i // 2].T @ g; grads[i + 1] = g.sum(0)
            g = g @ self.P[i].T
            if i: g = g * (self.h[i // 2] > 0)
        return grads, g
    def adam(self, grads):
        self.k += 1
        for j, (p, gr) in enumerate(zip(self.P, grads)):
            self.m[j] = 0.9 * self.m[j] + 0.1 * gr; self.v[j] = 0.999 * self.v[j] + 0.001 * gr ** 2
            p -= self.lr * (self.m[j] / (1 - 0.9 ** self.k)) / (np.sqrt(self.v[j] / (1 - 0.999 ** self.k)) + 1e-8)
    def copy(self):
        c = Net.__new__(Net); c.P = [p.copy() for p in self.P]; return c
    def polyak(self, src, tau):
        for p, q in zip(self.P, src.P): p *= 1 - tau; p += tau * q

def q_update(Q, s, a, y):
    q = Q.forward(np.hstack([s, a]))[:, 0]
    grads, _ = Q.backward(((q - y) / len(y))[:, None]); Q.adam(grads)

def dq_da(Q, s, a):
    Q.forward(np.hstack([s, a])); _, gin = Q.backward(np.ones((len(s), 1)) / len(s))
    return gin[:, 3:] * len(s)

def run(algo, seed, steps=15000, start=1000, batch=128, gamma=0.99, tau=0.005, lr=1e-3):
    rng = np.random.default_rng(seed); env = Pendulum(rng)
    hid = [3 + 1, 64, 64, 1]
    Q1, Q2 = Net(hid, rng, lr), Net(hid, rng, lr); T1, T2 = Q1.copy(), Q2.copy()
    actor = Net([3, 64, 64, 2 if algo == "sac" else 1], rng, lr); actor_t = actor.copy()
    log_alpha, H_target, alphas = 0.0, -1.0, []
    S, A, R, S2 = (np.zeros((steps, k)) for k in (3, 1, 1, 3))
    def sac_act(s, eps):
        out = actor.forward(s); mu, ls = out[:, :1], np.clip(out[:, 1:], -5, 2)
        std = np.exp(ls); u = mu + std * eps; t = np.tanh(u)
        logp = (-0.5 * eps ** 2 - ls - 0.5 * np.log(2 * np.pi) - np.log(2 * (1 - t ** 2) + 1e-6)).sum(1)
        return 2 * t, logp, (mu, ls, std, u, t, out)
    s = env.reset(); ret, returns = 0.0, []
    for i in range(steps):
        if i < start: a = rng.uniform(-2, 2, 1)
        elif algo == "sac": a = sac_act(s[None], rng.normal(size=(1, 1)))[0][0]
        else: a = np.clip(2 * np.tanh(actor.forward(s[None])[0]) + rng.normal(0, 0.2, 1), -2, 2)
        s2, r, done = env.step(a[0]); S[i], A[i], R[i], S2[i] = s, a, r, s2; ret += r; s = s2
        if done: returns.append(ret); ret = 0.0; s = env.reset()
        if i < start: continue
        j = rng.integers(0, i + 1, batch); sb, ab, rb, s2b = S[j], A[j], R[j, 0], S2[j]
        alpha = np.exp(log_alpha)
        if algo == "sac":
            a2, lp2, _ = sac_act(s2b, rng.normal(size=(batch, 1)))
            q2 = np.minimum(T1.forward(np.hstack([s2b, a2])), T2.forward(np.hstack([s2b, a2])))[:, 0]
            y = rb + gamma * (q2 - alpha * lp2)            # soft target: subtract alpha log pi
        else:
            noise = np.clip(rng.normal(0, 0.4, (batch, 1)), -1, 1)   # target policy smoothing
            a2 = np.clip(2 * np.tanh(actor_t.forward(s2b)) + noise, -2, 2)
            y = rb + gamma * np.minimum(T1.forward(np.hstack([s2b, a2])), T2.forward(np.hstack([s2b, a2])))[:, 0]
        q_update(Q1, sb, ab, y); q_update(Q2, sb, ab, y)
        if algo == "sac":
            eps = rng.normal(size=(batch, 1)); a_new, lp, (mu, ls, std, u, t, out) = sac_act(sb, eps)
            q1 = Q1.forward(np.hstack([sb, a_new])); q2 = Q2.forward(np.hstack([sb, a_new]))
            use1 = (q1 <= q2)
            g_a = np.where(use1, dq_da(Q1, sb, a_new), dq_da(Q2, sb, a_new))
            dL_du = alpha * 2 * t - g_a * 2 * (1 - t ** 2)          # L = alpha log pi - min Q, reparametrised
            dmu, dls = dL_du, -alpha + dL_du * std * eps
            dls = dls * ((out[:, 1:] > -5) & (out[:, 1:] < 2))
            actor.forward(sb); grads, _ = actor.backward(np.hstack([dmu, dls]) / batch); actor.adam(grads)
            log_alpha -= lr * -(lp + H_target).mean()               # automatic temperature
            alphas.append(alpha)
            T1.polyak(Q1, tau); T2.polyak(Q2, tau)
        elif i % 2 == 0:                                            # TD3: delayed actor and target updates
            z = actor.forward(sb); a_new = 2 * np.tanh(z)
            g_a = dq_da(Q1, sb, a_new)
            actor.forward(sb); grads, _ = actor.backward(-g_a * 2 * (1 - np.tanh(z) ** 2) / batch); actor.adam(grads)
            T1.polyak(Q1, tau); T2.polyak(Q2, tau); actor_t.polyak(actor, tau)
    return returns, alphas

for algo in ["sac", "td3"]:
    res = []
    t0 = time.time()
    for seed in range(3):
        rets, alphas = run(algo, seed)
        res.append(rets)
    first = [next((k + 1 for k in range(10, len(r)) if np.mean(r[k - 9:k + 1]) > -200), None) for r in res]
    print(f"{algo.upper()}: mean return of the last 10 of {len(res[0])} episodes per seed:"
          f" {', '.join(f'{np.mean(r[-10:]):.0f}' for r in res)}; first episode at which the last-10 average exceeds -200: {first}"
          + (f"; final alpha {alphas[-1]:.3f}" if algo == "sac" else "") + f"  ({time.time() - t0:.0f} s)")

# alpha = 0 (ordinary value iteration): V*(start) = 0.4570; greedy policy takes 8 steps
# alpha = 0.001: soft V(start) = +0.4607 (bound V* + alpha log 4 / (1 - gamma) = +0.4847); entropy at start 0.693 nats; P(up), P(right) at start 0.500, 0.500; reward-only return +0.4570, expected steps 8
# alpha = 0.01 : soft V(start) = +0.4942 (bound V* + alpha log 4 / (1 - gamma) = +0.7343); entropy at start 0.714 nats; P(up), P(right) at start 0.498, 0.498; reward-only return +0.4567, expected steps 8.01
# alpha = 0.02 : soft V(start) = +0.5342 (bound V* + alpha log 4 / (1 - gamma) = +1.0115); entropy at start 0.950 nats; P(up), P(right) at start 0.464, 0.464; reward-only return +0.4464, expected steps 8.17
# alpha = 0.03 : soft V(start) = +0.5850 (bound V* + alpha log 4 / (1 - gamma) = +1.2888); entropy at start 1.192 nats; P(up), P(right) at start 0.401, 0.401; reward-only return +0.4074, expected steps 8.82
# alpha = 0.05 : soft V(start) = +0.7578 (bound V* + alpha log 4 / (1 - gamma) = +1.8433); entropy at start 1.374 nats; P(up), P(right) at start 0.289, 0.289; reward-only return +0.1438, expected steps 14.1
# alpha = 0.1  : soft V(start) = +1.9614 (bound V* + alpha log 4 / (1 - gamma) = +3.2296); entropy at start 1.386 nats; P(up), P(right) at start 0.249, 0.249; reward-only return -0.7999, expected steps 2.73e+05
# SAC: mean return of the last 10 of 75 episodes per seed: -118, -121, -123; first episode at which the last-10 average exceeds -200: [25, 48, 40]; final alpha 0.035
# TD3: mean return of the last 10 of 75 episodes per seed: -157, -170, -157; first episode at which the last-10 average exceeds -200: [44, 51, 57]
