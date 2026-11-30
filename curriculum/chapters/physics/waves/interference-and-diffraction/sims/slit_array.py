"""Independent phasor sum and Fraunhofer envelope for regularly spaced slits."""
import numpy as np


def intensity(q, count, fraction):
    # q=d sin(theta)/lambda, slit width a=fraction*d.
    centres = np.arange(count)-(count-1)/2
    array = np.exp(2j*np.pi*np.outer(q,centres)).mean(axis=1)
    return abs(array*np.sinc(fraction*q))**2


if __name__ == "__main__":
    for n in (2,4,8):
        q = np.array([0,1/n,1,2])
        vals = intensity(q,n,0.5)
        np.testing.assert_allclose(vals,[1,0,(2/np.pi)**2,0],atol=1e-12)
        print(f"{n} slits: first array null at q={1/n:g}; I(1)={vals[2]:.6f}; I(2)={vals[3]:.6f}")
    # Integrate one slit directly, independent of the analytic sinc.
    x=(np.arange(10000)+0.5)/10000-0.5
    amplitudes=np.exp(2j*np.pi*np.outer([0.5,1,2],x)).mean(axis=1)
    np.testing.assert_allclose(amplitudes.real,np.sinc([0.5,1,2]),atol=1e-8)
