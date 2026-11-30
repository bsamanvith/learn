"""Ensemble speckle contrast and a finite disordered chain. Requires NumPy."""
import numpy as np


def intensities(rng, paths, exposures, samples=16000):
    means = np.zeros(samples)
    for _ in range(exposures):
        phase = rng.uniform(0, 2*np.pi, (samples, paths))
        field = np.exp(1j*phase).sum(axis=1) / np.sqrt(paths)
        means += abs(field)**2 / exposures
    return means


def band_center_participation(rng, sites, disorder):
    hopping = np.diag(np.ones(sites - 1), 1)
    chain = hopping + hopping.T + np.diag(rng.uniform(-disorder/2, disorder/2, sites))
    energy, modes = np.linalg.eigh(chain)
    middle = np.argsort(abs(energy))[:10]
    return np.median(1 / np.sum(abs(modes[:, middle])**4, axis=0))


if __name__ == "__main__":
    rng = np.random.default_rng(5701)
    paths = 24
    for exposures in (1, 4, 8):
        intensity = intensities(rng, paths, exposures)
        contrast = intensity.std() / intensity.mean()
        expected = np.sqrt((1-1/paths) / exposures)
        print(f"M={exposures}: mean={intensity.mean():.4f} contrast={contrast:.4f} predicted={expected:.4f}")
        assert abs(contrast - expected) < 0.035
    for sites in (64, 128):
        for disorder in (0, 8):
            participation = band_center_participation(rng, sites, disorder)
            print(f"N={sites}  W={disorder}  median participation={participation:.3f}")
            if disorder == 0:
                assert np.isclose(participation, 2*(sites+1)/3)

