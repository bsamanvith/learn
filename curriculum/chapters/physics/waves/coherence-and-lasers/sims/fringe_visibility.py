"""Fringe contrast from spectral averaging in a two-arm interferometer."""
import numpy as np


def visibility(delay, ratio):
    detuning = np.linspace(-9,9,4001)
    weights = np.exp(-detuning**2/2)
    coherence = np.sum(weights*np.exp(1j*detuning*delay))/weights.sum()
    phase = np.linspace(0,2*np.pi,4097)
    intensity = 1+2*np.sqrt(ratio)/(1+ratio)*np.real(coherence*np.exp(1j*phase))
    measured = (intensity.max()-intensity.min())/(intensity.max()+intensity.min())
    exact = 2*np.sqrt(ratio)/(1+ratio)*np.exp(-delay**2/2)
    np.testing.assert_allclose(measured,exact,atol=1e-12)
    return measured


if __name__ == "__main__":
    for delay,ratio in [(0,1),(1,1),(0,0.25),(1,0.25),(2,1)]:
        print(f"scaled delay {delay}, arm ratio {ratio}: contrast {visibility(delay,ratio):.6f}")
