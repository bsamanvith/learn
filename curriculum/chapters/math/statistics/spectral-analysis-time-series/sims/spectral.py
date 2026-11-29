"""Spectral analysis of time series: the numbers quoted in the chapter.

Convention: f(nu) = sum_h gamma(h) exp(-2 pi i nu h) on nu in [-1/2, 1/2], so the integral of f is gamma(0)
and white noise has f = sigma^2. Periodogram I(nu_j) = |sum_t x_t exp(-2 pi i nu_j t)|^2 / n at nu_j = j/n.
"""
import numpy as np
from scipy import stats, signal

rng = np.random.default_rng(1)

def periodogram(x):
    n = len(x)
    X = np.fft.rfft(x - x.mean())
    return np.arange(len(X)) / n, np.abs(X) ** 2 / n

def ar_spec(phi, nu, s2=1.0):
    z = np.exp(-2j * np.pi * nu)
    p = 1 - sum(c * z ** (k + 1) for k, c in enumerate(phi))
    return s2 / np.abs(p) ** 2

def ar_sim(phi, n, burn=500):
    e = rng.standard_normal(n + burn)
    x = np.zeros(n + burn)
    for t in range(n + burn):
        x[t] = e[t] + sum(c * x[t - k - 1] for k, c in enumerate(phi) if t - k - 1 >= 0)
    return x[burn:]

# 1. Hook: a faint cycle in noise.
print("== hook: cos of amplitude 0.3, period 16, in N(0,1) noise, n = 1024")
n, A, nu0 = 1024, 0.3, 1 / 16
t = np.arange(n)
hits, peaks, rmax, acf16 = 0, [], [], []
for r in range(2000):
    x = A * np.cos(2 * np.pi * nu0 * t + rng.uniform(0, 2 * np.pi)) + rng.standard_normal(n)
    nu, I = periodogram(x)
    I = I[1:-1]; nu = nu[1:-1]
    j = np.argmax(I)
    hits += abs(nu[j] - nu0) < 1e-9
    peaks.append(I[np.argmin(abs(nu - nu0))])
    rmax.append(np.max(np.delete(I, np.argmin(abs(nu - nu0)))))
    xc = x - x.mean()
    acf16.append(np.dot(xc[16:], xc[:-16]) / np.dot(xc, xc))
print(f"expected peak n A^2/4 + 1 = {n * A**2 / 4 + 1:.1f}; mean peak {np.mean(peaks):.1f}; mean max of the other {len(I)-1} ordinates {np.mean(rmax):.2f}")
print(f"largest ordinate at the true frequency in {hits / 20:.1f}% of 2000 runs")
print(f"acf at lag 16: mean {np.mean(acf16):.3f} (theory A^2/2/(1+A^2/2) = {A**2/2/(1+A**2/2):.3f}); noise sd 1/sqrt(n) = {1/np.sqrt(n):.3f}")
# variance share
print(f"share of variance in the cycle: {A**2/2/(1+A**2/2)*100:.1f}%")

# 2. The periodogram is not consistent.
print("== periodogram of AR(1) phi=0.5: I/f across n")
for n in [128, 1024, 8192]:
    rat = []
    for r in range(400):
        x = ar_sim([0.5], n)
        nu, I = periodogram(x)
        k = slice(1, len(I) - 1)
        rat.append(I[k] / ar_spec([0.5], nu[k]))
    rat = np.concatenate(rat)
    print(f"n={n}: mean I/f {rat.mean():.3f}, sd {rat.std():.3f}, P(I/f < 0.1) {np.mean(rat < 0.1):.3f} (Exp(1): {1-np.exp(-0.1):.3f}), P(I/f > 3) {np.mean(rat > 3):.3f} ({np.exp(-3):.3f})")

# 3. AR(2) spectrum peak vs ACF period.
phi = [1.0, -0.5]
nu = np.linspace(0, 0.5, 200001)
f = ar_spec(phi, nu)
pk = nu[np.argmax(f)]
print("== AR(2) phi=(1,-0.5)")
print(f"spectral peak at nu={pk:.4f}, period {1/pk:.2f}; formula cos(2pi nu) = phi1(phi2-1)/(4 phi2) = {phi[0]*(phi[1]-1)/(4*phi[1]):.3f}")
print(f"ACF period 2pi/arccos(r) with r = phi1/(2 sqrt(-phi2)): {2*np.pi/np.arccos(phi[0]/(2*np.sqrt(-phi[1]))):.2f}")
print(f"f(0)={ar_spec(phi,np.array([0.0]))[0]:.3f}, f(peak)={f.max():.3f}, f(0.5)={ar_spec(phi,np.array([0.5]))[0]:.3f}, gamma0 from integral 2*int_0^.5 f = {2*np.trapezoid(f, nu):.4f}")
# gamma0 for AR(2): (1-phi2)/((1+phi2)((1-phi2)^2-phi1^2))
p1, p2 = phi
print(f"gamma0 closed form {(1-p2)/((1+p2)*((1-p2)**2-p1**2)):.4f}")

# 4. Smoothing: Daniell and Welch on AR(2), n = 1024.
print("== smoothing AR(2) phi=(1,-0.5), n=1024: relative error at the peak and bias")
n = 1024
res = {}
for r in range(400):
    x = ar_sim(phi, n)
    nu, I = periodogram(x)
    for m in [0, 2, 5, 10, 25]:
        k = 2 * m + 1
        sm = np.convolve(I, np.ones(k) / k, mode="same")
        j = np.argmin(abs(nu - pk))
        res.setdefault(("dan", m), []).append(sm[j])
    for L in [64, 128, 256]:
        fw, Pw = signal.welch(x, fs=1.0, window="hann", nperseg=L, noverlap=L // 2, detrend="constant", return_onesided=True, scaling="density")
        # scipy one-sided density = 2 f(nu) for 0<nu<1/2 in our convention
        j = np.argmin(abs(fw - pk))
        res.setdefault(("welch", L), []).append(Pw[j] / 2)
ftrue = ar_spec(phi, np.array([pk]))[0]
for key, v in res.items():
    v = np.array(v)
    print(key, f"mean {v.mean():.3f} (true {ftrue:.3f}), bias {100*(v.mean()/ftrue-1):+.1f}%, rel sd {v.std()/v.mean():.3f}")
print("Daniell m: theory rel sd 1/sqrt(2m+1):", [round(1/np.sqrt(2*m+1), 3) for m in [0, 2, 5, 10, 25]])
# chi-square CI for Daniell m=5: dof 2(2m+1) = 22
d = 22
print(f"95% CI multipliers for dof {d}: [{d/stats.chi2.ppf(0.975,d):.3f}, {d/stats.chi2.ppf(0.025,d):.3f}]")
# coverage of that CI at the peak and at nu=0.3 (flatter)
cov = {}
for r in range(1000):
    x = ar_sim(phi, n)
    nu, I = periodogram(x)
    sm = np.convolve(I, np.ones(11) / 11, mode="same")
    for nn in [pk, 0.3]:
        j = np.argmin(abs(nu - nn)); ft = ar_spec(phi, np.array([nu[j]]))[0]
        lo, hi = d * sm[j] / stats.chi2.ppf(0.975, d), d * sm[j] / stats.chi2.ppf(0.025, d)
        cov.setdefault(nn, []).append(lo <= ft <= hi)
for k, v in cov.items():
    print(f"coverage at nu={k:.3f}: {100*np.mean(v):.1f}%")

# 5. Leakage: rectangular vs Hann taper, sinusoid between Fourier freqs next to a weak one.
print("== leakage: strong cos at nu=0.1013 (amp 1) + weak cos at nu=0.2 (amp 0.001, -60 dB), n=256, no noise")
n = 256; t = np.arange(n)
x = np.cos(2 * np.pi * 0.1013 * t) + 0.001 * np.cos(2 * np.pi * 0.2 * t)
for name, w in [("rect", np.ones(n)), ("hann", np.hanning(n))]:
    X = np.abs(np.fft.rfft(x * w)) ** 2; X /= X.max(); nu = np.arange(len(X)) / n
    j = np.argmin(abs(nu - 0.2))
    floor = np.median(X[(nu > 0.15) & (nu < 0.19)])
    print(f"{name}: level at 0.2 {10*np.log10(X[j]):.1f} dB, leakage floor near 0.17 {10*np.log10(floor):.1f} dB")
print("sidelobes: rect first sidelobe -13.3 dB, Hann -31.5 dB")

# 6. Filtering: gain of differencing and of a 12-term moving average.
print("== filters")
for nn in [0.01, 1/12, 0.25, 0.5]:
    gd = 4 * np.sin(np.pi * nn) ** 2
    ma = abs(np.sum(np.exp(-2j * np.pi * nn * np.arange(12))) / 12) ** 2
    print(f"nu={nn:.4f}: |1-e^-2pi i nu|^2 = {gd:.4f}; 12-MA gain {ma:.4f}")

# 7. Coherence: y = lag-3 copy of x + noise, x AR(1) 0.7; average over 200 runs.
print("== coherence: x AR(1) 0.7, y_t = 0.8 x_{t-3} + N(0,1), n=2048, Welch segments 128, 200 runs")
n = 2048
Cs, delays = [], []
for r in range(200):
    x = ar_sim([0.7], n + 3)
    y = 0.8 * x[:-3] + rng.standard_normal(n)
    x = x[3:]
    fc, Cxy = signal.coherence(x, y, fs=1.0, nperseg=128, noverlap=64, window="hann")
    Cs.append(Cxy)
    _, Pxy = signal.csd(x, y, fs=1.0, nperseg=128, noverlap=64, window="hann")
    delays.append(-np.polyfit(fc[1:20], np.unwrap(np.angle(Pxy[1:20])), 1)[0] / (2 * np.pi))
Cs = np.mean(Cs, axis=0)
fx = ar_spec([0.7], fc)
Ct = 0.64 * fx / (0.64 * fx + 1)
for nn in [0.02, 0.1, 0.25, 0.45]:
    j = np.argmin(abs(fc - nn))
    print(f"nu={fc[j]:.3f}: mean coherence est {Cs[j]:.3f}, theory {Ct[j]:.3f}")
print(f"delay from phase slope: mean {np.mean(delays):.2f}, sd {np.std(delays):.2f} (true 3)")
