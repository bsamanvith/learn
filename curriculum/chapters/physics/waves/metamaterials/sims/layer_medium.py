"""Quasistatic dielectric laminate and a separate ideal interface mode."""
import numpy as np


def average(f,eps_a=8,eps_b=2):
    eps = np.where(np.arange(10000)+0.5 < f*10000,eps_a,eps_b)
    tangential = np.mean(eps)
    normal = 1/np.mean(1/eps)
    np.testing.assert_allclose([tangential,normal],[f*eps_a+(1-f)*eps_b,1/(f/eps_a+(1-f)/eps_b)])
    return tangential,normal


if __name__ == "__main__":
    for f in (0.25,0.5,0.75):
        a,b=average(f)
        print(f"fraction {f:g}: parallel {a:.5f}, normal {b:.5f}")
    ed,em=1.0,-4.0
    beta=np.sqrt(ed*em/(ed+em))
    kd,km=np.sqrt(beta**2-ed),np.sqrt(beta**2-em)
    np.testing.assert_allclose(kd/ed+km/em,0,atol=1e-12)
    print(f"ideal surface mode: beta/k0={beta:.6f}, decay kd/k0={kd:.6f}, km/k0={km:.6f}")
