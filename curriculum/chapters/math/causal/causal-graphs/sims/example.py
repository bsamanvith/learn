"""Enumerate the guide risks and the selected qualification cells without Monte Carlo noise.

Run: python3 sims/example.py
"""
import numpy as np

risks = np.array([[0.3, 0.7], [0.5, 0.9]])
for row, observed in zip(risks, [[0.2, 0.8], [0.8, 0.2]]):
    print("observed and standardised", row @ observed, row.mean())
pairs = np.array([[a, b] for a in (0, 1) for b in (0, 1)])
invited = pairs[pairs.any(axis=1)]
print("selected covariance", np.cov(invited.T, bias=True)[0, 1])
assert np.isclose(np.cov(invited.T, bias=True)[0, 1], -1/9)
