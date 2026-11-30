"""Ideal incoherent stellar pair from the circular-pupil Airy amplitude."""
import numpy as np


def amplitude(z):
    # J1(z) from its angular integral, with the analytic limit at the origin.
    angles=(np.arange(192)+0.5)*np.pi/192
    z=np.atleast_1d(z).astype(float)
    j1=np.cos(angles[None,:]-z[:,None]*np.sin(angles)).mean(axis=1)
    return np.divide(2*j1,z,out=np.ones_like(z),where=abs(z)>1e-9)


def profile(x,separation,aperture=1):
    return sum(amplitude(np.pi*aperture*(x-sign*separation/2))**2 for sign in (-1,1))


if __name__ == "__main__":
    lo,hi=1.0,1.4
    for _ in range(45):
        mid=(lo+hi)/2
        if amplitude(np.pi*mid)[0]>0:
            lo=mid
        else:
            hi=mid
    rayleigh=(lo+hi)/2
    x=np.linspace(-3,3,1601)
    print(f"Rayleigh separation in lambda/D = {rayleigh:.6f}")
    for separation in (0.5,rayleigh,1.8):
        y=profile(x,separation)
        centre=profile(np.array([0]),separation)[0]
        print(f"separation {separation:.6f}: centre/peak={centre/y.max():.6f}")
    np.testing.assert_allclose(rayleigh,1.21967,rtol=1e-5)
