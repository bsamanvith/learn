"""Exact spin decimation and finite-ring normalisation."""
import numpy as np


def coarse(k):
    return np.logaddexp(2*k,-2*k)/2 - np.log(2)/2


def log_partition(k, sites):
    return sites*np.log(2*np.cosh(k)) + np.log1p(np.tanh(k)**sites)


if __name__ == "__main__":
    k, sites = 1.0, 64
    for step in range(5):
        t = np.tanh(k)
        xi = -1/np.log(t)
        print(f"step={step} spacing={2**step} K={k:.7f} xi in retained sites={xi:.6f}")
        next_k = coarse(k)
        log_a = np.log(2) + next_k
        np.testing.assert_allclose(log_partition(k, sites), sites/2*log_a +
                                   log_partition(next_k, sites//2), atol=1e-12)
        np.testing.assert_allclose(np.tanh(next_k), t**2, atol=1e-14)
        k, sites = next_k, sites//2
