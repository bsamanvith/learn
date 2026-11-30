"""Exact enumeration for group-relative rewards; Python standard library only."""
from itertools import product
from math import sqrt

def mixed(p, g):
    return 1 - p**g - (1-p)**g

def centred_gradient(p, g):
    total = 0
    for rewards in product((0,1), repeat=g):
        wins = sum(rewards)
        weight = p**wins * (1-p)**(g-wins)
        total += weight * sum((r-wins/g)*(r-p) for r in rewards) / g
    return total

def pass_at(probabilities, k):
    return sum(1-(1-p)**k for p in probabilities)/len(probabilities)

if __name__ == "__main__":
    for p in (0.1,0.5):
        value = centred_gradient(p,4)
        assert abs(value - 0.75*p*(1-p)) < 1e-12
        print(f"p={p}, mixed={mixed(p,4):.4f}, expected gradient={value:.6f}")
    for r in (1,0):
        a = r-0.25
        print("centred", a, "standardised", round(a/sqrt(0.25*0.75),3))
    for a in (1,-1):
        for ratio in (1.4,0.6):
            print("PPO surrogate", a, ratio, min(a*ratio, a*min(max(ratio,0.8),1.2)))
    for probs in ((0.5,0.5),(0.95,0.1)):
        print("pass@1 and pass@4", *(round(pass_at(probs,k),4) for k in (1,4)))
