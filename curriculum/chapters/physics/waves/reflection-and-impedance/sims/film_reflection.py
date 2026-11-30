"""Normal incidence from index 1 onto a dielectric film and index 2.25 substrate."""
import numpy as np


def film(index, optical_thickness, substrate=2.25):
    delta=2*np.pi*optical_thickness
    matrix=np.array([[np.cos(delta),1j*np.sin(delta)/index],
                     [1j*index*np.sin(delta),np.cos(delta)]])
    e,h=matrix@np.array([1.0,substrate])
    admittance=h/e
    power=abs((1-admittance)/(1+admittance))**2
    r01=(1-index)/(1+index)
    r12=(index-substrate)/(index+substrate)
    phase=np.exp(-2j*delta)
    amplitude=(r01+r12*phase)/(1+r01*r12*phase)
    np.testing.assert_allclose(power,abs(amplitude)**2,atol=1e-14)
    return power


if __name__ == "__main__":
    for n,q in [(1.5,0),(1.5,0.25),(1.5,0.5),(1.2,0.25)]:
        print(f"film index={n}, nd/lambda={q:.2f}: R={film(n,q):.6f}")
    z1,z2=1,4
    r=(z1-z2)/(z1+z2)
    t=1+r
    np.testing.assert_allclose(r*r+(z2/z1)*t*t,1)
    print(f"string example: r={r:.3f}, t={t:.3f}, R={r*r:.3f}, T={z2/z1*t*t:.3f}")
