"""Propagate a Gaussian envelope via its Fourier modes on a long periodic grid."""
import numpy as np


def packet(t, curvature, sigma=1.0, group_speed=1.0):
    x = np.linspace(-64, 64, 2**13, endpoint=False)
    q = 2*np.pi*np.fft.fftfreq(len(x),x[1]-x[0])
    initial = np.exp(-x*x/(4*sigma*sigma))
    omega = group_speed*q+curvature*q*q/2
    envelope = np.fft.ifft(np.fft.fft(initial)*np.exp(-1j*omega*t))
    intensity = abs(envelope)**2
    centre = np.average(x,weights=intensity)
    width = np.sqrt(np.average((x-centre)**2,weights=intensity))
    expected = sigma*np.hypot(1,curvature*t/(2*sigma*sigma))
    np.testing.assert_allclose([centre,width,intensity.sum()],[group_speed*t,expected,(initial**2).sum()],atol=1e-9)
    return centre,width


if __name__ == "__main__":
    k0, omega0, group_speed = 3, 4, 1
    print(f"central k={k0}, omega={omega0}, phase speed={omega0/k0:.6f}, group speed={group_speed}")
    for t,d in [(0,0),(4,0),(4,0.5),(4,-0.5),(6,1)]:
        centre,width=packet(t,d)
        print(f"time={t}, curvature={d:g}, centroid={centre:.4f}, RMS width={width:.6f}")
