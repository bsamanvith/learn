"""Superpose two counterpropagating vacuum plane waves with parallel E polarization."""
import numpy as np


def fields(x, t, b):
    forward, backward = np.cos(x-t), b*np.cos(x+t)
    return forward+backward, forward-backward   # E and cB in matching units


if __name__ == "__main__":
    x = np.linspace(0,2*np.pi,256,endpoint=False)
    t = np.linspace(0,2*np.pi,512,endpoint=False)[:,None]
    for amplitude in (0,0.5,1):
        e, cb = fields(x[None,:],t,amplitude)
        flux = e*cb
        energy = (e**2+cb**2)/2
        assert np.allclose(flux.mean(axis=0), (1-amplitude**2)/2)
        assert np.allclose(energy.mean(axis=0), (1+amplitude**2)/2)
        print(f"return amplitude={amplitude:g}: mean flux={flux.mean():.4f}, mean energy={energy.mean():.4f}")
    c = 299792458
    intensity = 100
    print(f"Normal pressure at {intensity} W/m²: absorber={intensity/c:.7g} Pa, mirror={2*intensity/c:.7g} Pa")

