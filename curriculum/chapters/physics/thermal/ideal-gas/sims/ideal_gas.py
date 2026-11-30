"""Equilibrium heat capacity of a dilute idealised heteronuclear diatomic gas."""
import numpy as np

theta_r, theta_v = 2.0, 3000.0  # characteristic temperatures (K) of the model
j = np.arange(300)
levels = theta_r * j * (j+1)   # E/kB in kelvin


def contributions(T):
    weights = (2*j+1)*np.exp(-levels/T)
    p = weights/weights.sum()
    rot = p @ (levels - p @ levels)**2 / T**2
    x = theta_v/T
    vib = x*x*np.exp(-x)/(-np.expm1(-x))**2
    return np.array([1.5, rot, vib])


for T in (0.25, 2., 30., 300., 3000.):
    trans, rot, vib = contributions(T)
    print(f"T={T:g} K: translation {trans:.5f}, rotation {rot:.5f}, "
          f"vibration {vib:.5f}, total {trans+rot+vib:.5f} NkB")
rng = np.random.default_rng(23)
v = rng.normal(size=(200_000, 3))
print(f"Gaussian velocity sample in units kBT/m=1: wall-normal mean square "
      f"{np.mean(v[:,0]**2):.4f}; mean speed squared / 3 = {np.mean(v**2):.4f}")

