"""Brownian motion and Einstein's relation: every number in the text, recomputed.

Run: python3 curriculum/chapters/physics/stochastic/brownian-motion/sims/brownian.py
"""

from math import exp, pi, sqrt
import numpy as np

rng = np.random.default_rng(3)
kB, NA, R = 1.380649e-23, 6.02214076e23, 8.314462618

# 1. A 1-micron bead (a = 0.5 um) in water at 20 C.
T, eta, a, rho = 293.15, 1.0016e-3, 0.5e-6, 1050.0
kT = kB * T
gamma = 6 * pi * eta * a
D = kT / gamma
m = 4 / 3 * pi * a**3 * rho
tau = m / gamma
print(f"bead a = 0.5 um in water at 20 C: gamma = {gamma:.3e} kg/s, D = kT/gamma = {D:.3e} m^2/s = {D*1e12:.3f} um^2/s")
print(f"  rms displacement per axis: 1 s -> {sqrt(2*D)*1e6:.2f} um, 30 s -> {sqrt(2*D*30)*1e6:.2f} um, 1 h -> {sqrt(2*D*3600)*1e6:.1f} um")
print(f"  mass {m:.2e} kg, momentum relaxation time tau = m/gamma = {tau:.2e} s")
print(f"  thermal speed sqrt(kT/m) = {sqrt(kT/m)*1e3:.2f} mm/s, ballistic distance v tau = {sqrt(kT/m)*tau*1e9:.3f} nm")
print(f"  apparent speed from frames 1/30 s apart: sqrt(2 D dt)/dt = {sqrt(2*D/30)*30*1e6:.2f} um/s")

# 2. Sedimentation equilibrium (Perrin's other method): gamboge grains, a = 0.2 um, density excess 200 kg/m^3.
ag, drho = 0.2e-6, 200.0
meff = 4 / 3 * pi * ag**3 * drho
print(f"\nsedimentation: m_eff = {meff:.2e} kg, scale height kT/(m_eff g) = {kT/(meff*9.81)*1e6:.1f} um")

# 3. Einstein's relation from the barometric balance, checked by simulating overdamped particles in gravity
#    above a reflecting floor: the density should be exponential with scale height D gamma / F = kT / F.
F, gam_, kT_ = 1.0, 1.0, 0.5
Dsim = kT_ / gam_; h = 1e-3; x = np.abs(rng.normal(0, 1, 20000))
for _ in range(20000):
    x += -F / gam_ * h + sqrt(2 * Dsim * h) * rng.normal(size=x.size)
    x = np.abs(x)
print(f"simulated sedimentation: mean height {x.mean():.4f}, theory kT/F = {kT_/F:.4f}")

# 4. The Ornstein-Uhlenbeck MSD, simulated (exact velocity update) vs 2D(t - tau(1 - e^{-t/tau})).
mm, g, kTo = 1.0, 2.0, 1.0
tauo, Do = mm / g, kTo / g
K, dt = 4000, 0.005
v = rng.normal(0, sqrt(kTo / mm), K); xx = np.zeros(K)
A = exp(-g / mm * dt); s = sqrt(kTo / mm * (1 - A * A))
checkpoints = {0.05: None, 0.5: None, 5.0: None, 50.0: None}; t = 0.0
for step in range(1, int(50 / dt) + 1):
    v0 = v.copy(); v = A * v + s * rng.normal(size=K); xx += 0.5 * (v0 + v) * dt; t = step * dt
    for c in checkpoints:
        if checkpoints[c] is None and abs(t - c) < dt / 2: checkpoints[c] = np.mean(xx**2)
print("\nOrnstein-Uhlenbeck MSD (m = 1, gamma = 2, kT = 1, so tau = 0.5, D = 0.5):")
for c, msd in checkpoints.items():
    th = 2 * Do * (c - tauo * (1 - exp(-c / tauo)))
    print(f"  t = {c:>5}: simulated {msd:.4f}, exact {th:.4f}, ballistic (kT/m)t^2 = {kTo/mm*c*c:.4f}, diffusive 2Dt = {2*Do*c:.4f}")

# 5. Green-Kubo: D = integral of the velocity autocorrelation (kT/m) e^{-t/tau}.
ts = np.linspace(0, 20 * tauo, 200001)
print(f"Green-Kubo: integral of (kT/m) e^(-t/tau) = {np.trapezoid(kTo/mm*np.exp(-ts/tauo), ts):.5f}; kT/gamma = {Do:.5f}")

# 6. Measuring Avogadro's number from simulated tracks (Perrin-style): 50 particles, 20 positions each, 30 s apart.
Dtrue = R * T / (NA * 6 * pi * eta * a)
dx = rng.normal(0, sqrt(2 * Dtrue * 30), size=(50, 20, 2)).ravel()
Dest = np.mean(dx**2) / (2 * 30)
NAest = R * T / (6 * pi * eta * a * Dest)
print(f"\nPerrin-style estimate from {dx.size} displacements: N_A = {NAest:.3e} (true {NA:.3e}), "
      f"relative standard error sqrt(2/n) = {sqrt(2/dx.size):.3f}")

# 7. Scaling of the Wiener path: difference quotients blow up like dt^{-1/2}.
for dtt in [1e-2, 1e-4, 1e-6]:
    q = np.abs(rng.normal(0, sqrt(dtt), 100000)) / dtt
    print(f"dt = {dtt:.0e}: median |W(t+dt) - W(t)|/dt = {np.median(q):.1f}  (0.674/sqrt(dt) = {0.674/sqrt(dtt):.1f})")
