"""Incoherent optical transfer from a one-dimensional rectangular pupil."""
import numpy as np


def sampled_otf(cutoff=1.0):
    # Cell-centre pupil samples: the interval has exactly length 2*q_c.
    cells = 1000
    step = 2*cutoff/cells
    pupil = np.ones(cells)
    corr = np.correlate(pupil,pupil,mode="full")/cells
    freq = np.arange(1-cells,cells)*step
    np.testing.assert_allclose(corr, np.maximum(1-abs(freq)/(2*cutoff),0),atol=1e-12)
    return freq,corr


if __name__ == "__main__":
    q,m = sampled_otf()
    x = np.arange(4096)*8/4096
    bins = np.fft.fftfreq(x.size,d=x[1]-x[0])
    transfer = np.interp(bins,q,m,left=0,right=0)
    for f in (0.5,1,1.5,2.5):
        chart = 1+0.8*np.cos(2*np.pi*f*x)
        image = np.fft.ifft(np.fft.fft(chart)*transfer).real
        contrast = (image.max()-image.min())/(image.max()+image.min())
        np.testing.assert_allclose(contrast,0.8*max(1-f/2,0),atol=1e-12)
        print(f"frequency={f:g}, chart contrast=0.8, image contrast={contrast:.4f}")
