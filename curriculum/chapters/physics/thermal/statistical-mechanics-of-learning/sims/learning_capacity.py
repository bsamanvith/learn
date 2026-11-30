"""Finite-size perceptron capacity and independent teacher–student checks."""
from math import comb, acos, pi
import numpy as np


def separable(patterns, dimension):
    return sum(comb(patterns-1,j) for j in range(min(dimension,patterns))) / 2**(patterns-1)


if __name__ == "__main__":
    for dimension in (8, 32, 96):
        values = [separable(p,dimension) for p in (dimension,2*dimension,3*dimension)]
        np.testing.assert_allclose(values[1],0.5)
        print(f"d={dimension}, P(separable) at loads 1,2,3: {values}")
    rng = np.random.default_rng(705)
    x = rng.normal(size=(150_000,2))
    teacher, student = np.array([1,0]), np.array([0.5,np.sqrt(0.75)])
    disagreement = np.mean((x @ teacher > 0) != (x @ student > 0))
    print(f"teacher disagreement {disagreement:.5f}, angular prediction {acos(0.5)/pi:.5f}")
    # Expected squared coefficients for pure noise, iid standard normal design.
    for n,d in ((40,20),(40,60)):
        risk = []
        for _ in range(200):
            design = rng.normal(size=(n,d))
            noise = rng.normal(size=n)
            estimate = np.linalg.lstsq(design, noise, rcond=None)[0]
            risk.append(estimate @ estimate)
        expected = min(n,d)/(abs(n-d)-1)
        print(f"n={n},d={d}: sample risk {np.mean(risk):.4f}, theory {expected:.4f}")
