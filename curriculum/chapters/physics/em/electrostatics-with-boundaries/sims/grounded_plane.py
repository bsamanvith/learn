"""Point charge above a grounded infinite plane, q=k=1 in length units."""
import numpy as np


def potential(radius, z, height):
    return 1/np.hypot(radius,z-height) - 1/np.hypot(radius,z+height)


if __name__ == "__main__":
    h = 1.0
    radii = np.linspace(0, 3, 12001)
    dz = 1e-5
    # Second-order one-sided derivative of potential immediately above the plane.
    surface_field = (3*potential(radii,0,h)-4*potential(radii,dz,h)+potential(radii,2*dz,h))/(2*dz)
    sigma = surface_field/(4*np.pi)
    exact_sigma = -h/(2*np.pi*(radii**2+h**2)**1.5)
    assert np.max(abs(sigma-exact_sigma)) < 1e-8
    annulus = 2*np.pi*radii*sigma
    total = np.sum((annulus[:-1]+annulus[1:])*np.diff(radii)/2)
    predicted = -(1-h/np.hypot(h,radii[-1]))
    print(f"Within radius {radii[-1]:g}: numerical charge={total:.7f}, exact={predicted:.7f}")
    assert abs(total-predicted) < 1e-7
    print(f"Half-charge radius = {np.sqrt(3)*h:.6f}, force = {-1/(4*h**2):g}")
    assert np.all(potential(radii,0,h)==0)

