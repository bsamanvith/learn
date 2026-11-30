"""Reconstruct invariant fields using finite differences of transformed potentials."""
import numpy as np


def potentials(x,t,a):
    return -x+a*np.sin(x)*np.sin(t), a*np.cos(x)*np.cos(t), 0.6*x


def reconstructed(x,t,a,step=1e-5):
    xp, xm = potentials(x+step,t,a), potentials(x-step,t,a)
    tp, tm = potentials(x,t+step,a), potentials(x,t-step,a)
    return -(xp[0]-xm[0]+tp[1]-tm[1])/(2*step), (xp[2]-xm[2])/(2*step)


if __name__ == "__main__":
    x=np.linspace(-np.pi,np.pi,101)
    for strength in (-1,0,1.5):
        ex,bz=reconstructed(x,0.9,strength)
        print(f"a={strength:g}: max |Ex-1|={max(abs(ex-1)):.2g}, max |Bz-0.6|={max(abs(bz-0.6)):.2g}")
        assert np.allclose(ex, 1, atol=1e-8, rtol=0)
        assert np.allclose(bz, 0.6, atol=1e-8, rtol=0)
    print("At x=0, t=π/2, a=1.5: scalar contribution = -0.5, vector contribution = 1.5")

