from itertools import product
from math import exp

def score(path, bonus):
    first, second = path
    return (first == "N") + (second == "N") + bonus * (path == ("N", "V"))

for bonus in (0, 1, 2):
    paths = list(product("NV", repeat=2))
    scores = [score(p, bonus) for p in paths]
    z = sum(exp(s) for s in scores)
    winners = [p for p, s in zip(paths, scores) if s == max(scores)]
    expected_nv = exp(score(("N", "V"), bonus)) / z
    print(bonus, ["".join(p) for p in winners], f"E[count NV] = {expected_nv:.3f}")

# 0 ['NN'] E[count NV] = 0.197
# 1 ['NN', 'NV'] E[count NV] = 0.399
# 2 ['NV'] E[count NV] = 0.644
