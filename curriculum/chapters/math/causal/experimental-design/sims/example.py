"""Enumerate random assignments and compute both the classroom and factorial comparisons.

Run: python3 sims/example.py
"""
from itertools import combinations
import numpy as np

baseline = np.array([50., 50., 70., 70.])
estimates = []
for pair in combinations(range(4), 2):
    treated = np.isin(np.arange(4), pair)
    observed = baseline + 2 * treated
    estimates.append(observed[treated].mean() - observed[~treated].mean())
assert np.isclose(np.mean(estimates), 2)
print("all contrasts", estimates)
print("unequal room mix", np.dot([.25,.75],[52,72]), np.dot([.75,.25],[50,70]))
effects = np.array([54-50, 60-53])
print("main effect and interaction", effects.mean(), effects[1]-effects[0])
