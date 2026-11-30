"""Recover the optimal binary writer analytically and by grid search."""
from math import exp, log, log1p

def kl(p, q):
    return sum(a * log(a / b) for a, b in ((p, q), (1-p, 1-q)) if a)

def optimal(q, gap, beta):
    odds = q / (1-q) * exp(gap / beta)
    return odds / (1 + odds)

if __name__ == "__main__":
    q = 0.25
    gap = log(60 / 20)
    print(f"vote fraction = {60/80:.2f}, reward gap = {gap:.3f}")
    for beta in (1, 0.5):
        p = optimal(q, gap, beta)
        grid = max((i/10000 for i in range(10001)), key=lambda x: x*gap - beta*kl(x,q))
        margin = beta * (log(p/q) - log((1-p)/(1-q)))
        assert abs(p-grid) <= 0.0001
        print(f"beta={beta}, odds multiplier={exp(gap/beta):.0f}, p={p:.2f}, grid={grid:.2f}, winner loss={log1p(exp(-margin)):.4f}")
