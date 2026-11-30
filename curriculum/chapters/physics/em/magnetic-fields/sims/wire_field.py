"""Ampère circulation in a cylindrical wire and an independent Biot–Savart ring."""
import numpy as np


def normal_field(r, hollow):
    """B divided by its value at the outer radius for a uniform current annulus."""
    r = np.asarray(r)
    enclosed = np.clip((r*r-hollow*hollow)/(1-hollow*hollow),0,1)
    return np.divide(enclosed,r,out=np.zeros_like(r,dtype=float),where=r>0)


if __name__ == "__main__":
    for hollow in (0,0.5):
        r=np.array([0.25,0.75,1,2])
        b=normal_field(r,hollow)
        print(f"inner/outer = {hollow}: normalized B = {b}")
        assert np.isclose(b[-1]*r[-1], 1)
    # Biot–Savart field of a circular current loop on its symmetry axis,
    # with radius, current and permeability all set to one.
    angle = np.arange(512)*2*np.pi/512
    source = np.stack([np.cos(angle),np.sin(angle),np.zeros_like(angle)],axis=1)
    dl = np.stack([-np.sin(angle),np.cos(angle),np.zeros_like(angle)],axis=1)*2*np.pi/512
    for height in (0,1,2):
        delta = np.array([0,0,height])-source
        field = np.sum(np.cross(dl,delta)/np.linalg.norm(delta,axis=1)[:,None]**3,axis=0)/(4*np.pi)
        assert np.allclose(field,[0,0,1/(2*(1+height**2)**1.5)])
        print(f"loop axial field at z={height}: {field[2]:.6f}")

