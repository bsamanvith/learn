"""Measure RMS pulse duration and bandwidth with a sampled Fourier transform."""
import numpy as np


def widths(sigma, chirp):
    t = np.linspace(-32, 32, 2**14, endpoint=False)
    dt = t[1]-t[0]
    pulse = np.exp(-(1-1j*chirp)*t**2/(4*sigma**2))
    freq = np.fft.fftfreq(len(t),dt)*2*np.pi
    transform = np.fft.fft(pulse)*dt
    time_width = np.sqrt(np.average(t**2,weights=np.abs(pulse)**2))
    bandwidth = np.sqrt(np.average(freq**2,weights=np.abs(transform)**2))
    dw = 2*np.pi/(len(t)*dt)
    np.testing.assert_allclose(np.sum(abs(pulse)**2)*dt,np.sum(abs(transform)**2)*dw/(2*np.pi))
    np.testing.assert_allclose(bandwidth,np.sqrt(1+chirp**2)/(2*sigma))
    return time_width, bandwidth


if __name__ == "__main__":
    for s,b in [(1,0),(0.5,0),(1,2),(2,-2)]:
        duration,bandwidth = widths(s,b)
        print(f"sigma={s}, chirp={b}: duration {duration:.6f}, bandwidth {bandwidth:.6f}, product {duration*bandwidth:.6f}")
