"""Sum two point-charge fields in units in which k=1 and each charge has magnitude one."""
import numpy as np


def field(point, sources, charges):
    delta = np.asarray(point) - sources
    return np.sum(charges[:, None]*delta/np.linalg.norm(delta,axis=1)[:, None]**3, axis=0)


if __name__ == "__main__":
    positions = np.array([[-0.5, 0], [0.5, 0]])
    dipole = np.array([-1, 1])
    for radius in (2, 4, 8, 16):
        axial = field([radius,0], positions, dipole)[0]
        equatorial = field([0,radius], positions, dipole)[0]
        exact_axis = 2*radius/(radius**2-0.25)**2
        assert np.isclose(axial, exact_axis)
        print(f"r={radius}: axis={axial:.7f} equator={equatorial:.7f} axis/dipole={axial*radius**3/2:.6f}")
    assert np.allclose(field([0,0],positions,np.ones(2)), [0,0])
    uniform = np.array([0.0, 1.0])
    forces = dipole[:, None]*uniform
    torque = np.sum(positions[:,0]*forces[:,1] - positions[:,1]*forces[:,0])
    print(f"net external force={forces.sum(axis=0)}, torque={torque:g}")
    assert np.isclose(torque, 1)

