"""Legendre transform, numerical Maxwell relation and local stability for one ideal gas."""
import numpy as np


CV = 1.5


def helmholtz(t, v):
    return CV*t*(1-np.log(t))-t*np.log(v)


def entropy(t, v):
    return CV*np.log(t)+np.log(v)


def pressure(t, v):
    return t/v


def gibbs(t, p):
    v = t/p
    return helmholtz(t,v)+p*v


def derivative(f, x, step=1e-5):
    return (f(x+step)-f(x-step))/(2*step)


if __name__ == "__main__":
    t,p = 1.5,1.25
    v = t/p
    dsdv = derivative(lambda u:entropy(t,u),v)
    dpdt = derivative(lambda u:pressure(u,v),t)
    dvdt = derivative(lambda u:u/p,t)
    dsdp = derivative(lambda u:entropy(t,t/u),p)
    print(f"T={t}, p={p}, V*={v:.4f}, curvature={t/v**2:.6f}, G={gibbs(t,p):.6f}")
    print(f"(dS/dV)_T={dsdv:.6f}, (dp/dT)_V={dpdt:.6f}")
    print(f"(dV/dT)_p={dvdt:.6f}, -(dS/dp)_T={-dsdp:.6f}")
    np.testing.assert_allclose([dsdv,dvdt], [dpdt,-dsdp], rtol=1e-8)
    np.testing.assert_allclose(derivative(lambda u:gibbs(t,u),p), v)
    assert np.all(helmholtz(t,np.linspace(0.1,4,801))+p*np.linspace(0.1,4,801)>=gibbs(t,p)-1e-12)
