"""Stable exact KdV two-soliton field, with numerical PDE and mass checks."""
import numpy as np


def collision(x,t,k1=0.85,k2=0.5):
    x=np.asarray(x)
    rates=np.array([0,2*k1,2*k2,2*(k1+k2)])
    e1=2*k1*(x-4*k1**2*t)
    e2=2*k2*(x-4*k2**2*t)
    log_weights=np.stack((np.zeros_like(x),e1,e2,e1+e2+2*np.log((k1-k2)/(k1+k2))))
    weight=np.exp(log_weights-log_weights.max(axis=0))
    weight/=weight.sum(axis=0)
    mean=rates@weight
    return 2*np.sum(weight*(rates[:,None]-mean)**2,axis=0)


if __name__ == "__main__":
    x=np.linspace(-60,60,12001)
    for t in (-4,0,4):
        u=collision(x,t)
        mass=np.trapezoid(u,x)
        np.testing.assert_allclose(mass,4*(0.85+0.5),atol=1e-9)
        print(f"t={t:g}: integrated field={mass:.6f}, peak={max(u):.6f}")
    dx=x[1]-x[0]; dt=0.0001
    u=collision(x,0); ut=(collision(x,dt)-collision(x,-dt))/(2*dt)
    ux=np.gradient(u,dx)
    uxxx=np.gradient(np.gradient(ux,dx),dx)
    residual=ut+6*u*ux+uxxx
    print(f"max interior PDE residual={abs(residual[4:-4]).max():.6g}")
    assert abs(residual[4:-4]).max()<0.005
    for k in (0.85,0.5):
        print(f"kappa={k:g}, isolated amplitude={2*k*k:.4f}, speed={4*k*k:.4f}")
