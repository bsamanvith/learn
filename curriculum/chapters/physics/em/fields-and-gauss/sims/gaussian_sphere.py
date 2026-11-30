"""Flux from an off-centre point charge through a unit sphere, k=q=1."""
import numpy as np


def normal_field(mu, offset):
    # mu is the cosine of the angle from the displacement axis.
    return (1-offset*mu)/(1+offset**2-2*offset*mu)**1.5


if __name__ == "__main__":
    mu, weight = np.polynomial.legendre.leggauss(192)
    for d in (0,0.5,0.9,1.1,1.5,2):
        flux = 2*np.pi*np.dot(weight, normal_field(mu,d))
        print(f"offset={d:g}  flux/(4π)={flux/(4*np.pi):.8f}  near={normal_field(1,d):.3f}  far={normal_field(-1,d):.3f}")
        assert np.isclose(flux/(4*np.pi), d<1, atol=2e-11)
    inner, outer = 1.0, 2.0
    voltage = 1/inner-1/outer
    print(f"Spherical capacitor: V={voltage:g}, C={1/voltage:g}, energy={voltage/2:g} in k=q=1 units")

