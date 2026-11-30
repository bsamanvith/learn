"""Rectangular perfect-conductor waveguide and a weakly damped cavity."""
import numpy as np


def axial_wave_number(freq, m, n, aspect=0.6):
    # Length measured in wide-side units, frequency in TE10 cutoff units.
    fc = np.hypot(m,n/aspect)
    return np.pi * np.sqrt(complex(freq**2-fc**2))


if __name__ == "__main__":
    for freq in (0.8,1,1.25,2):
        k=axial_wave_number(freq,1,0)
        print(f"f/f10={freq:g}: beta*a={k.real:.6f}, alpha*a={k.imag:.6f}")
        if freq>1:
            vg=k.real/(np.pi*freq)
            vp=1/vg
            print(f"  vg/c={vg:.6f}  vp/c={vp:.6f}")
    # Verify the Dirichlet TM(1,1) transverse eigenvalue by finite differences.
    aspect=0.6
    h=1e-4
    x,y=0.25,0.2
    val=lambda x,y: np.sin(np.pi*x)*np.sin(np.pi*y/aspect)
    lap=(val(x+h,y)+val(x-h,y)+val(x,y+h)+val(x,y-h)-4*val(x,y))/h**2
    assert np.isclose(-lap/val(x,y), np.pi**2*(1+1/aspect**2),rtol=1e-6)
    omega0, quality=1000, 200
    tau=quality/omega0
    print(f"Cavity energy lifetime={tau:.6f} s, angular linewidth={omega0/quality:.6f} rad/s")

