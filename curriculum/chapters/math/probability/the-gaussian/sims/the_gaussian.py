"""The Gaussian: every number in the text, recomputed.

Run: python3 curriculum/chapters/math/probability/the-gaussian/sims/the_gaussian.py
"""

import math
import numpy as np
from scipy import stats, integrate

rng = np.random.default_rng(0)
Z = stats.norm

print("1. Hook: a 6-sigma day")
p6 = 2 * Z.sf(6)
print(f"  P(|Z| > 6) = {p6:.3e}; one such day per {1 / p6 / 252:.3g} years of 252 trading days")
for k in [4, 5, 20]:
    print(f"  P(Z < -{k}) = {Z.sf(k):.3e}")
# Student t with 3 degrees of freedom scaled to variance 1, for comparison
t3 = stats.t(3, scale=1 / math.sqrt(3))
print(f"  t_3 scaled to variance 1: P(|X| > 6) = {2 * t3.sf(6):.3e}, i.e. once per {1 / (2 * t3.sf(6)) / 252:.1f} years")

print("\n2. The 68-95-99.7 rule and the peak ratio")
for k in [1, 2, 3]:
    print(f"  P(|Z| <= {k}) = {Z.cdf(k) - Z.cdf(-k):.4f}")
print(f"  density at 3 sigma / peak = e^-4.5 = {math.exp(-4.5):.5f} = 1/{1 / math.exp(-4.5):.0f}")
print(f"  97.5% point {Z.ppf(0.975):.4f}, 99.5% point {Z.ppf(0.995):.4f}")

print("\n3. Normalising constant and moments")
I, _ = integrate.quad(lambda x: math.exp(-x * x / 2), -np.inf, np.inf)
print(f"  integral of e^(-x^2/2) = {I:.6f}, sqrt(2 pi) = {math.sqrt(2 * math.pi):.6f}")
for k in [2, 4, 6, 8]:
    m, _ = integrate.quad(lambda x: x ** k * Z.pdf(x), -np.inf, np.inf)
    print(f"  E Z^{k} = {m:.4f}, (k-1)!! = {math.prod(range(k - 1, 0, -2))}")

print("\n4. Mills-ratio tail bounds: phi(t)(1/t - 1/t^3) <= 1 - Phi(t) <= phi(t)/t")
for t in [1, 2, 3, 4, 6]:
    print(f"  t={t}: lower {Z.pdf(t) * (1 / t - 1 / t ** 3):.4e}, exact {Z.sf(t):.4e}, upper {Z.pdf(t) / t:.4e}, Chernoff e^(-t^2/2) = {math.exp(-t * t / 2):.4e}")

print("\n5. Worked example: heights N(170, 10^2) and a component tolerance")
print(f"  P(height > 190) = {Z.sf(2):.4f}; P(165 < h < 185) = {Z.cdf(1.5) - Z.cdf(-0.5):.4f}; 90th percentile = {170 + 10 * Z.ppf(0.9):.2f}")
# Sum of two independent: rod lengths 50 +- 0.3 and 30 +- 0.4 (sd), tolerance 80 +- 1
sd = math.hypot(0.3, 0.4)
print(f"  sum sd = {sd:.3f}, P(|sum - 80| > 1) = {2 * Z.sf(1 / sd):.4f}")

print("\n6. Maximum entropy: differential entropies (nats) at variance 1")
print(f"  Gaussian 0.5 log(2 pi e) = {0.5 * math.log(2 * math.pi * math.e):.4f}")
print(f"  Laplace (b = 1/sqrt 2): 1 + log(2b) = {1 + math.log(2 / math.sqrt(2)):.4f}")
print(f"  Uniform (width sqrt 12): log sqrt 12 = {math.log(math.sqrt(12)):.4f}")

print("\n7. Stein's lemma E[Z g(Z)] = E[g'(Z)], Monte Carlo")
z = rng.normal(size=2_000_000)
for name, g, gp in [("z^3", lambda z: z ** 3, lambda z: 3 * z ** 2), ("sin z", np.sin, np.cos), ("tanh z", np.tanh, lambda z: 1 / np.cosh(z) ** 2)]:
    print(f"  g = {name}: E[Z g] = {np.mean(z * g(z)):.4f}, E[g'] = {np.mean(gp(z)):.4f}")

print("\n8. Tweedie: x ~ N(0, tau^2), y = x + sigma eps; E[x|y] = y + sigma^2 d/dy log p(y)")
tau, sig = 2.0, 1.0
x = rng.normal(0, tau, 2_000_000); y = x + rng.normal(0, sig, x.size)
sel = np.abs(y - 3.0) < 0.02
print(f"  at y = 3: simulated E[x|y] = {x[sel].mean():.4f}, formula y - sigma^2 y/(tau^2+sigma^2) = {3 - sig ** 2 * 3 / (tau ** 2 + sig ** 2):.4f}")

print("\n9. High dimensions: norm of a standard Gaussian vector")
for d in [2, 10, 100, 1000]:
    r = np.linalg.norm(rng.normal(size=(20_000, d)), axis=1)
    print(f"  d={d}: mean |Z| {r.mean():.3f} (sqrt d = {math.sqrt(d):.3f}), sd {r.std():.3f}, P(|Z| < sqrt(d) - 3) = {np.mean(r < math.sqrt(d) - 3):.4f}")
print(f"  density at origin vs at radius sqrt(d), d = 1000: ratio e^(d/2) = e^500")

print("\n10. Products of Gaussian densities: prior N(0, 4) times likelihood N(y=3, 1) in mu")
prec = 1 / 4 + 1; m = (0 / 4 + 3 / 1) / prec
print(f"  posterior mean {m:.3f}, variance {1 / prec:.3f}")

print("\n11. Exercises")
print(f"  G.1 P(Z > 1.5) = {Z.sf(1.5):.4f}; P(-1 < Z < 2) = {Z.cdf(2) - Z.cdf(-1):.4f}")
print(f"  G.2 IQ N(100, 15^2): P(> 130) = {Z.sf(2):.4f}; top 1% cutoff = {100 + 15 * Z.ppf(0.99):.1f}")
# G.3 X ~ N(1,4), Y ~ N(-2, 9) independent: 2X - Y
print(f"  G.3 2X - Y ~ N(4, {4 * 4 + 9}); P(2X - Y > 0) = {Z.sf(-4 / 5):.4f}")
# G.6 E|Z| = sqrt(2/pi)
print(f"  G.6 E|Z| = sqrt(2/pi) = {math.sqrt(2 / math.pi):.4f}; MC {np.mean(np.abs(z)):.4f}")
# G.7 E max of two iid N(0,1) = 1/sqrt(pi)
z2 = rng.normal(size=(1_000_000, 2))
print(f"  G.7 E max(Z1, Z2) = 1/sqrt(pi) = {1 / math.sqrt(math.pi):.4f}; MC {z2.max(1).mean():.4f}")
# G.12 lognormal mean
print(f"  G.12 E e^Z = e^(1/2) = {math.exp(0.5):.4f}; median 1; Var = (e - 1)e = {(math.e - 1) * math.e:.4f}")
# G.13 expected max of n Gaussians vs sqrt(2 log n)
for n in [10, 100, 1000, 10_000]:
    mx = rng.normal(size=(2000, n)).max(1).mean()
    print(f"  G.13 n={n}: E max {mx:.3f}, sqrt(2 ln n) = {math.sqrt(2 * math.log(n)):.3f}")
