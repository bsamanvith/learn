"""Evaluate the two-by-two changes and enumerate a population of compliers and never-takers.

Run: python3 sims/example.py
"""
import numpy as np

rates = np.array([[60, 72], [50, 55]])
changes = rates[:,1] - rates[:,0]
print("before-after, DiD", changes[0], changes[0]-changes[1])
complies = np.arange(100) < 30
uptake = complies.astype(float)
outcome_change = .2 * uptake
print("first stage, reduced form, Wald", uptake.mean(), outcome_change.mean(),
      outcome_change.mean()/uptake.mean())
assert np.isclose((outcome_change.mean()+.03)/uptake.mean(), .3)
