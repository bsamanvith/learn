# Imitation and inverse reinforcement learning, from scratch: compounding error, DAgger, max-ent IRL.
import numpy as np

# ---- Part 1: compounding error. A car drives for T steps on a road with lanes -K..K. Each step it
# moves one lane left, stays, or moves one lane right, and pays 1 for every step it is off the centre
# lane. The expert always steers towards the centre, so its demonstrations only ever show the centre.
# A learned policy copies the expert's action with probability 1 - eps in every lane it has labels
# for, and otherwise takes one of the two other actions at random. In a lane it has no labels for,
# its features extrapolate the wrong way and it keeps steering outwards, until it is in the ditch at
# the edge of the road, where it stays. Costs are computed exactly by propagating the distribution.
K = 10
def expected_cost(labelled, eps, T):
    n = 2 * K + 1; p = np.zeros(n); p[K] = 1.0; cost = 0.0
    for t in range(T):
        cost += 1 - p[K]
        q = np.zeros(n)
        for i in range(n):
            if p[i] == 0: continue
            lane = i - K; good = -np.sign(lane)               # expert action: towards the centre
            if labelled[i]:
                probs = {a: (1 - eps if a == good else eps / 2) for a in (-1, 0, 1)}
            else:
                probs = {int(np.sign(lane)): 1.0}                # unlabelled: drift outwards
            for a, pa in probs.items():
                q[min(max(i + a, 0), n - 1)] += p[i] * pa
        p = q
    return cost

def dagger_labels(eps, T, rounds):
    """DAgger: each round, run the current policy, and add expert labels for every lane it visits
    with probability at least 1e-3 (the expected-state version of collecting new data)."""
    labelled = np.zeros(2 * K + 1, bool); labelled[K] = True
    for _ in range(rounds):
        n = 2 * K + 1; p = np.zeros(n); p[K] = 1.0; seen = p > 0
        for t in range(T):
            q = np.zeros(n)
            for i in range(n):
                if p[i] == 0: continue
                good = -np.sign(i - K)
                probs = {a: (1 - eps if a == good else eps / 2) for a in (-1, 0, 1)} if labelled[i] else {int(np.sign(i - K)): 1.0}
                for a, pa in probs.items(): q[min(max(i + a, 0), n - 1)] += p[i] * pa
            p = q; seen |= p > 1e-3
        labelled |= seen
    return labelled

eps = 0.01
print(f"per-step error eps = {eps}; cost = expected number of steps off the centre lane")
for T in [10, 30, 100, 300]:
    bc = expected_cost(np.eye(2 * K + 1, dtype=bool)[K], eps, T)
    dg = expected_cost(dagger_labels(eps, T, 5), eps, T)
    print(f"T = {T:3d}: behaviour cloning {bc:7.2f} (eps T^2 = {eps * T * T:6.1f}); DAgger after 5 rounds {dg:5.2f} (eps T = {eps * T:4.1f})")

# ---- Part 2: maximum-entropy inverse RL on an 8 x 8 grid with three terrains: road (reward 0), grass
# (-0.3) and a pond (-2), plus a goal cell (+2); r(s) = w . phi(s) with phi a one-hot of the terrain
# and the goal. The expert is the max-ent optimal policy for horizon 16 under the true w, starting
# anywhere; demonstrations are sampled from it. IRL fits w by matching feature counts; behaviour
# cloning copies the most frequent demonstrated action per state and acts randomly elsewhere.
N, H = 8, 16
MOVES = [(-1, 0), (0, 1), (1, 0), (0, -1), (0, 0)]
terrain = np.zeros((N, N), int)                               # 0 road, 1 grass, 2 pond, 3 goal
terrain[:, :] = 1; terrain[3, :] = 0; terrain[:, 5] = 0      # a road across and a road down
terrain[5:8, 1:4] = 2; terrain[0:2, 0:3] = 2; terrain[0, 7] = 3
S, A = N * N, len(MOVES)
nxt = np.zeros((S, A), int)
for r in range(N):
    for c in range(N):
        for a, (dr, dc) in enumerate(MOVES):
            r2, c2 = r + dr, c + dc
            nxt[r * N + c, a] = (r2 * N + c2) if 0 <= r2 < N and 0 <= c2 < N else r * N + c
phi = np.eye(4)[terrain.ravel()]
w_true = np.array([0.0, -0.3, -2.0, 2.0])
start = np.ones(S) / S

def soft_policy(w):
    """Finite-horizon soft value iteration: pi_t(a|s) = exp(Q_t(s, a) - V_t(s))."""
    r = phi @ w; V = np.zeros(S); pis = []
    for t in range(H):
        Q = r[:, None] + V[nxt]
        m = Q.max(1); V = m + np.log(np.exp(Q - m[:, None]).sum(1))
        pis.append(np.exp(Q - V[:, None]))
    return pis[::-1]                                          # pis[t] for t = 0..H-1

def visitation(pis):
    d = start.copy(); D = np.zeros(S)
    for t in range(H):
        D += d; dn = np.zeros(S)
        for a in range(A): np.add.at(dn, nxt[:, a], d * pis[t][:, a])
        d = dn
    return D

def true_return(pis):
    """Expected sum of true rewards over the horizon, from the uniform start, for a time-varying policy."""
    return visitation(pis) @ (phi @ w_true)

def greedy(pis):
    return [np.eye(A)[p.argmax(1)] for p in pis]

expert = soft_policy(w_true)
rng = np.random.default_rng(0)
def demos(m):
    trajs = []
    for _ in range(m):
        s = rng.choice(S, p=start); tr = []
        for t in range(H):
            a = rng.choice(A, p=expert[t][s]); tr.append((s, a)); s = nxt[s, a]
        trajs.append(tr)
    return trajs

def optimal(w):
    r = phi @ w; V = np.zeros(S); pis = []
    for t in range(H):
        Q = r[:, None] + V[nxt]; V = Q.max(1); pis.append(np.eye(A)[Q.argmax(1)])
    return pis[::-1]
print(f"optimal policy for the true reward: true return {true_return(optimal(w_true)):.3f}")
print(f"expert (max-ent optimal under the true reward): true return {true_return(expert):.3f}; its greedy version {true_return(greedy(expert)):.3f};"
      f" uniform random policy {true_return([np.ones((S, A)) / A] * H):.3f}")
for m in [5, 20, 100, 500]:
    D = demos(m)
    f_exp = sum(phi[s] for tr in D for s, a in tr) / m
    w = np.zeros(4)
    for it in range(300):                                     # gradient ascent on the demonstrations' log-likelihood
        f_pol = visitation(soft_policy(w)) @ phi
        w += 0.05 * (f_exp - f_pol)
    w_learned = w - w[0]                                      # rewards are identified only up to a shift; fix road = 0
    cnt = np.zeros((S, A))
    for tr in D:
        for s, a in tr: cnt[s, a] += 1
    bc = np.where(cnt.sum(1, keepdims=True) > 0, np.eye(A)[cnt.argmax(1)], 1 / A)
    seen = (cnt.sum(1) > 0).mean()
    print(f"{m:3d} demonstrations (states covered {100 * seen:3.0f}%): IRL reward (road, grass, pond, goal) = {np.round(w_learned, 2)};"
          f" true return of the optimal policy for the learned reward {true_return(optimal(w)):.3f}; behaviour cloning {true_return([bc] * H):.3f}")

# per-step error eps = 0.01; cost = expected number of steps off the centre lane
# T =  10: behaviour cloning    0.44 (eps T^2 =    1.0); DAgger after 5 rounds  0.09 (eps T =  0.1)
# T =  30: behaviour cloning    3.97 (eps T^2 =    9.0); DAgger after 5 rounds  0.29 (eps T =  0.3)
# T = 100: behaviour cloning   36.60 (eps T^2 =  100.0); DAgger after 5 rounds  0.99 (eps T =  1.0)
# T = 300: behaviour cloning  204.90 (eps T^2 =  900.0); DAgger after 5 rounds  3.00 (eps T =  3.0)
# optimal policy for the true reward: true return 16.456
# expert (max-ent optimal under the true reward): true return 13.304; its greedy version 16.103; uniform random policy -9.475
#   5 demonstrations (states covered  34%): IRL reward (road, grass, pond, goal) = [ 0.   -0.25 -7.44  2.03]; true return of the optimal policy for the learned reward 16.347; behaviour cloning 2.233
#  20 demonstrations (states covered  84%): IRL reward (road, grass, pond, goal) = [ 0.   -0.24 -0.57  1.63]; true return of the optimal policy for the learned reward 16.456; behaviour cloning 11.791
# 100 demonstrations (states covered  98%): IRL reward (road, grass, pond, goal) = [ 0.   -0.4  -1.37  1.9 ]; true return of the optimal policy for the learned reward 16.456; behaviour cloning 15.919
# 500 demonstrations (states covered 100%): IRL reward (road, grass, pond, goal) = [ 0.   -0.33 -1.43  1.96]; true return of the optimal policy for the learned reward 16.456; behaviour cloning 16.144
