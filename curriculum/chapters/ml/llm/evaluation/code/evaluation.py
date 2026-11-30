"""Reproduce paired, clustered and finite-candidate evaluation examples."""
from itertools import combinations
from math import comb, sqrt
from statistics import mean, stdev

def pass_at(n, c, k):
    if not 0 <= c <= n or not 1 <= k <= n:
        raise ValueError("require valid success count and positive subset size")
    return 1 - comb(n-c,k)/comb(n,k)

if __name__ == "__main__":
    print("perplexity", 1/sqrt(0.5*0.125))
    clusters = [0]*5 + [1]*5
    diff = [1]*6 + [-1]*2 + [0]*12
    print("independent and cluster SE", sqrt(0.25/40), stdev(clusters)/sqrt(10))
    print("paired gain and SE", mean(diff), stdev(diff)/sqrt(20))
    outcomes = [0,0,0,1,1]
    for k in range(1,6):
        exact = mean(any(subset) for subset in combinations(outcomes,k))
        assert abs(exact-pass_at(5,2,k)) < 1e-12
        print(f"k={k}, subset estimate={exact:.3f}, plug-in={1-(1-2/5)**k:.3f}")
    print("micro and macro", 91/110, (0.9+0.1)/2)
