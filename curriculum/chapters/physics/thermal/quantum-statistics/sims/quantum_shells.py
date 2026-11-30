"""Compare finite ideal Bose and Fermi clouds in the same harmonic trap."""
import numpy as np


def shells(statistics, temperature, mean_number=50, maximum_shell=36):
    level = np.arange(maximum_shell + 1)
    degeneracy = (level + 1) * (level + 2) / 2
    bosons = statistics == "Bose"
    lo, hi = -100.0, (-1e-12 if bosons else 36.0)
    def populations(mu):
        x = (level-mu)/temperature
        return degeneracy/(np.expm1(x) if bosons else np.exp(x)+1)
    for _ in range(80):
        mid = (lo+hi)/2
        if populations(mid).sum() < mean_number:
            lo = mid
        else:
            hi = mid
    mu = (lo+hi)/2
    counts = populations(mu)
    np.testing.assert_allclose(counts.sum(), mean_number)
    if not bosons:
        assert np.all(counts <= degeneracy)
    return mu, counts


if __name__ == "__main__":
    for temp in (0.5, 1.5, 3.0):
        for stats in ("Bose", "Fermi"):
            mu, n = shells(stats, temp)
            print(f"{stats} T={temp:g}: mu={mu:.5f}, n0={n[0]:.4f}, peak shell={n.argmax()}")
