"""Jones polarization states, time averaging and linear analyser transmission."""
import numpy as np


def analyse(alpha, delta, theta):
    a, d, t = np.deg2rad([alpha,delta,theta])
    jones = np.array([np.cos(a), np.exp(1j*d)*np.sin(a)])
    analyser = np.array([np.cos(t), np.sin(t)])
    projection = analyser @ jones
    phases = np.exp(-1j*np.linspace(0,2*np.pi,1024,endpoint=False))
    real_fields = np.real(jones[:,None]*phases)
    transmitted = np.mean((analyser @ real_fields)**2)/np.mean(np.sum(real_fields**2,axis=0))
    assert np.isclose(transmitted, abs(projection)**2)
    return transmitted


if __name__ == "__main__":
    for alpha,delta,theta in [(0,0,30),(45,90,0),(45,90,67),(30,60,20)]:
        print(f"alpha={alpha}, delta={delta}, analyser={theta} deg: Iout/Iin={analyse(alpha,delta,theta):.6f}")
    c = 299792458
    print(f"Frequency of 600 nm vacuum light = {c/600e-9/1e12:.6f} THz")

