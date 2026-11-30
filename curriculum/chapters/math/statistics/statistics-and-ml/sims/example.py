"""The duplicate-sensor experiment separates coefficient identification from prediction on the observed support. The residual experiment checks the correction directly.

Run: python3 sims/example.py
"""
import numpy as np

first = np.arange(5.)
for slopes in [(1, 2), (2, 1)]:
    fitted = (slopes[0] + slopes[1]) * first
    assert np.allclose(fitted, 3 * first)
    print("slopes", slopes, "forecast at (2, 1)", np.dot(slopes, [2, 1]))
outcomes = np.arange(6., 15.)
predictions = outcomes - 2
residuals = (outcomes - predictions)[::2]
print("prediction mean, correction, corrected mean",
      predictions.mean(), residuals.mean(), predictions.mean() + residuals.mean())
assert np.isclose(predictions.mean() + residuals.mean(), outcomes.mean())
