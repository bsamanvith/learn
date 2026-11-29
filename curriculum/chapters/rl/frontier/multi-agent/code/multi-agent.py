# Multi-agent RL and game theory, from scratch: learning dynamics in a zero-sum matrix game,
# counterfactual regret minimisation on Kuhn poker, and independent learners in a cooperative game.
import itertools
import numpy as np

# ---- Part 1: rock-paper-scissors with a twist. The row player's payoff matrix (the column player gets
# the negative); winning with rock against scissors pays 2 instead of 1. The equilibrium is fully mixed,
# so it solves A y = v 1 (column player) and x^T A = v 1^T (row player) with probabilities summing to 1.
A = np.array([[0., -1., 2.], [1., 0., -1.], [-1., 1., 0.]])
def solve(M):                       # the mixed strategy p with M^T p constant, and that constant
    n = len(M); K = np.zeros((n + 1, n + 1)); K[:n, :n] = M.T; K[:n, n] = -1; K[n, :n] = 1
    sol = np.linalg.solve(K, np.r_[np.zeros(n), 1]); return sol[:n], sol[n]
x_star, v = solve(A); y_star, _ = solve(-A.T)
print("equilibrium: row", np.round(x_star, 4), "column", np.round(y_star, 4), "value", round(v, 4))
def exploitability(x, y):           # how much the two best responses gain against (x, y); 0 at equilibrium
    return (A.T @ x).min() * -1 + (A @ y).max()

# Three learning rules in self-play, each started from the same slightly perturbed strategies:
#   hedge: multiplicative weights, x ∝ exp(eta * cumulative payoff), eta = 0.1
#   regret matching: play in proportion to positive cumulative regret (the rule inside CFR)
#   fictitious play: best-respond to the opponent's empirical average strategy
def run(rule, T=20000):
    x, y = np.array([0.5, 0.25, 0.25]), np.array([0.25, 0.5, 0.25])
    gx, gy = np.zeros(3), np.zeros(3); rx, ry = np.zeros(3), np.zeros(3)
    xs, ys = np.zeros(3), np.zeros(3); out = {}
    cx, cy = x * 1.0, y * 1.0                                   # counts for fictitious play
    for t in range(1, T + 1):
        xs += x; ys += y
        ux, uy = A @ y, -A.T @ x                                # each action's payoff against the other
        if rule == "hedge":
            gx += ux; gy += uy
            x = np.exp(0.1 * (gx - gx.max())); x /= x.sum(); y = np.exp(0.1 * (gy - gy.max())); y /= y.sum()
        elif rule == "regret matching":
            rx += ux - x @ ux; ry += uy - y @ uy
            px, py = np.maximum(rx, 0), np.maximum(ry, 0)
            x = px / px.sum() if px.sum() > 0 else np.ones(3) / 3; y = py / py.sum() if py.sum() > 0 else np.ones(3) / 3
        else:
            x = np.eye(3)[np.argmax(A @ (cy / cy.sum()))]; y = np.eye(3)[np.argmax(-A.T @ (cx / cx.sum()))]
            cx += x; cy += y
        if t in (100, 1000, 20000):
            out[t] = (exploitability(x, y), exploitability(xs / t, ys / t))
    return out
print("exploitability of the last strategies / of the average strategies, after T rounds of self-play")
for rule in ["hedge", "regret matching", "fictitious play"]:
    o = run(rule)
    print(f"  {rule:16s}" + "".join(f"  T = {t:5d}: {a:.3f} / {b:.4f}" for t, (a, b) in o.items()))

# ---- Part 2: counterfactual regret minimisation on Kuhn poker. Cards J < Q < K, each player antes 1
# and gets one card; player 1 checks or bets 1; player 2 checks or bets after a check, calls or folds
# after a bet; after check-bet, player 1 calls or folds. Twelve information sets, two actions each.
CARDS = [0, 1, 2]
def terminal(h): return h in ("pp", "bp", "bb", "pbp", "pbb")
def payoff(h, c1, c2):              # to player 1
    if h == "bp": return 1
    if h == "pbp": return -1
    stake = 2 if "b" in h and h[-1] == "b" else 1
    return stake if c1 > c2 else -stake
regret, strat_sum = {}, {}
def strategy(I):
    r = np.maximum(regret.setdefault(I, np.zeros(2)), 0)
    return r / r.sum() if r.sum() > 0 else np.array([0.5, 0.5])
def cfr(cards, h, p1, p2):          # returns the value to player 1; p1, p2 are the players' reach probabilities
    if terminal(h): return payoff(h, *cards)
    me = len(h) % 2; I = str(cards[me]) + h; s = strategy(I)
    strat_sum.setdefault(I, np.zeros(2)); strat_sum[I] += (p1 if me == 0 else p2) * s
    u = np.array([cfr(cards, h + a, p1 * (s[i] if me == 0 else 1), p2 * (s[i] if me == 1 else 1)) for i, a in enumerate("pb")])
    node = s @ u; sign = 1 if me == 0 else -1
    regret[I] += (p2 if me == 0 else p1) * sign * (u - node)
    return node
def avg(I): s = strat_sum[I]; return s / s.sum()
def value(sigma1, sigma2):           # expected value to player 1 when both follow given strategies
    def go(cards, h):
        if terminal(h): return payoff(h, *cards)
        me = len(h) % 2; s = (sigma1 if me == 0 else sigma2)(str(cards[me]) + h)
        return sum(s[i] * go(cards, h + a) for i, a in enumerate("pb"))
    return np.mean([go(d, "") for d in itertools.permutations(CARDS, 2)])
SETS = {0: [str(c) + h for c in CARDS for h in ("", "pb")], 1: [str(c) + h for c in CARDS for h in ("p", "b")]}
def best_response_value(player, sigma):   # enumerate the 2^6 pure strategies of the responding player
    best = -np.inf
    for bits in itertools.product([0, 1], repeat=6):
        pure = {I: np.eye(2)[b] for I, b in zip(SETS[player], bits)}
        val = value(lambda I: pure[I], sigma) if player == 0 else -value(sigma, lambda I: pure[I])
        best = max(best, val)
    return best
print("CFR on Kuhn poker (game value to player 1 is -1/18 = -0.0556)")
it = 0
for target in [10, 100, 1000, 10000]:
    while it < target:
        for d in itertools.permutations(CARDS, 2): cfr(d, "", 1.0, 1.0)
        it += 1
    e = (best_response_value(0, avg) + best_response_value(1, avg)) / 2
    print(f"  {target:6d} iterations: value of the average strategies {value(avg, avg):+.4f}, exploitability {e:.4f}")
J, Q, K = "0", "1", "2"
print(f"  player 1 bets with J {avg(J)[1]:.3f}, with Q {avg(Q)[1]:.3f}, with K {avg(K)[1]:.3f} (equilibrium: alpha, 0, 3 alpha);"
      f" calls a bet with Q {avg(Q + 'pb')[1]:.3f} (alpha + 1/3)")
print(f"  player 2 bets after a check with J {avg(J + 'p')[1]:.3f} (1/3), calls a bet with Q {avg(Q + 'b')[1]:.3f} (1/3)")

# ---- Part 3: the climbing game (Claus and Boutilier, 1998), fully cooperative: both players get the
# payoff. The best joint action (a, a) pays 11 but sits next to -30s; (b, b) pays 7, (c, c) pays 5.
G = np.array([[11., -30., 0.], [-30., 7., 6.], [0., 0., 5.]])
def climb(kind, seed, T=5000, eps=0.1, lr=0.1):
    rng = np.random.default_rng(seed)
    if kind == "joint":                                     # one learner over the 9 joint actions
        Q = np.zeros(9)
        for t in range(T):
            j = rng.integers(9) if rng.random() < eps else int(np.argmax(Q))
            Q[j] += lr * (G[j // 3, j % 3] - Q[j])
        j = int(np.argmax(Q)); return j // 3, j % 3
    Q1, Q2 = np.zeros(3), np.zeros(3)
    for t in range(T):
        a = rng.integers(3) if rng.random() < eps else int(np.argmax(Q1))
        b = rng.integers(3) if rng.random() < eps else int(np.argmax(Q2))
        r = G[a, b]
        if kind == "independent":
            Q1[a] += lr * (r - Q1[a]); Q2[b] += lr * (r - Q2[b])
        else:                                               # optimistic ("lenient") learners: ignore drops
            if r > Q1[a]: Q1[a] += lr * (r - Q1[a])
            if r > Q2[b]: Q2[b] += lr * (r - Q2[b])
    return int(np.argmax(Q1)), int(np.argmax(Q2))
print("climbing game, 200 runs of 5,000 rounds: number of runs whose greedy joint action ends at each cell")
for kind in ["independent", "optimistic", "joint"]:
    ends = [climb(kind, s) for s in range(200)]
    cells = [(a, b) for a in range(3) for b in range(3) if ends.count((a, b))]
    print(f"  {kind:12s} " + ", ".join(f"{'abc'[a]}{'abc'[b]} {ends.count((a, b))} (pays {G[a, b]:.0f})" for a, b in cells))
