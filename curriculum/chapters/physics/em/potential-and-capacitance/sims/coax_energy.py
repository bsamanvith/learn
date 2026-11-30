"""Integrate voltage and field energy in the annulus of a long coaxial capacitor."""
import numpy as np


if __name__ == "__main__":
    # Inner radius a=1, permittivity=1, voltage between conductors=1.
    for b in (2,4,8):
        r=np.geomspace(1,b,10001)
        c_per_length=2*np.pi/np.log(b)
        field=1/(r*np.log(b))
        energy_per_radius=np.pi*r*field**2
        voltage=np.sum((field[1:]+field[:-1])*np.diff(r)/2)
        energy=np.sum((energy_per_radius[1:]+energy_per_radius[:-1])*np.diff(r)/2)
        assert abs(voltage-1)<1e-8
        assert np.isclose(energy,c_per_length/2)
        print(f"b/a={b}, C/l={c_per_length:.6f}, U/l={energy:.6f}, half-energy radius={np.sqrt(b):.6f}")

