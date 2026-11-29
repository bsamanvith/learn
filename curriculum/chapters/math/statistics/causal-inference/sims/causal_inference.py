"""Causal inference basics: numbers quoted in the chapter.

1. Simpson's paradox: the kidney-stone data (Charig et al. 1986).
2. Confounding: naive difference vs backdoor adjustment vs randomised trial, on a simulated population.
3. Inverse-probability weighting gives the same answer as adjustment.
4. Potential outcomes with heterogeneous effects: ATE vs ATT.
5. Collider bias: selecting on X + Y > c makes independent X and Y negatively correlated.
6. Berkeley admissions-style reversal in a two-department toy.
"""
import numpy as np

rng = np.random.default_rng(6)

# 1. Kidney stones: (successes, total) by treatment and stone size
data = {("A", "small"): (81, 87), ("A", "large"): (192, 263), ("B", "small"): (234, 270), ("B", "large"): (55, 80)}
for t in "AB":
    s = sum(data[(t, z)][0] for z in ("small", "large")); n = sum(data[(t, z)][1] for z in ("small", "large"))
    by = ", ".join(f"{z} {data[(t, z)][0]}/{data[(t, z)][1]} = {data[(t, z)][0]/data[(t, z)][1]:.3f}" for z in ("small", "large"))
    print(f"[simpson] {t}: overall {s}/{n} = {s/n:.3f}; {by}")
# Backdoor-adjusted success under do(A) and do(B), weighting strata by the overall share of stone sizes
nz = {z: sum(data[(t, z)][1] for t in "AB") for z in ("small", "large")}; N = sum(nz.values())
for t in "AB":
    adj = sum(data[(t, z)][0] / data[(t, z)][1] * nz[z] / N for z in ("small", "large"))
    print(f"[simpson] adjusted P(success | do({t})) = {adj:.3f}  (P(small) = {nz['small']/N:.3f})")

# 2. Confounding: Z severity ~ Bern(0.5); P(X=1 | Z) = 0.2 or 0.8; Y = 2 X - 3 Z + noise; true effect 2
n = 200_000
Z = rng.random(n) < 0.5
X = rng.random(n) < np.where(Z, 0.8, 0.2)
Y = 2.0 * X - 3.0 * Z + rng.normal(0, 1, n)
naive = Y[X].mean() - Y[~X].mean()
adj = sum((Y[X & (Z == z)].mean() - Y[~X & (Z == z)].mean()) * np.mean(Z == z) for z in (0, 1))
print(f"[confound] true effect 2.000; naive difference {naive:.3f} (theory 2 - 3 * 0.6 = {2 - 3 * 0.6:.3f}); adjusted for Z {adj:.3f}")
Xr = rng.random(n) < 0.5
Yr = 2.0 * Xr - 3.0 * Z + rng.normal(0, 1, n)
print(f"[confound] randomised trial difference {Yr[Xr].mean() - Yr[~Xr].mean():.3f}")

# 3. IPW
e = np.where(Z, 0.8, 0.2)
ipw = np.mean(X * Y / e) - np.mean((~X) * Y / (1 - e))
print(f"[ipw] inverse-probability-weighted estimate {ipw:.3f}")

# 4. Heterogeneous effects: effect 4 for severe (Z=1), 0 for mild; treated are mostly severe
Y0 = -3.0 * Z + rng.normal(0, 1, n); Y1 = Y0 + np.where(Z, 4.0, 0.0)
Yobs = np.where(X, Y1, Y0)
print(f"[het] ATE = E[Y1 - Y0] = {np.mean(Y1 - Y0):.3f} (2), ATT = E[Y1 - Y0 | X=1] = {np.mean((Y1 - Y0)[X]):.3f} (3.2), ATC = {np.mean((Y1 - Y0)[~X]):.3f} (0.8)")
print(f"[het] naive difference {Yobs[X].mean() - Yobs[~X].mean():.3f}")

# 5. Collider bias
A = rng.normal(0, 1, n); B = rng.normal(0, 1, n)
for c in [-1.0, 0.0, 1.0, 2.0]:
    sel = A + B > c
    print(f"[collider] select A + B > {c:+.0f}: kept {sel.mean():.3f}, corr(A, B | selected) = {np.corrcoef(A[sel], B[sel])[0, 1]:+.3f} (overall {np.corrcoef(A, B)[0, 1]:+.3f})")

# 6. Two departments: women apply mostly to the hard one
apps = {("men", "easy"): (800, 0.6), ("men", "hard"): (200, 0.2), ("women", "easy"): (200, 0.7), ("women", "hard"): (800, 0.25)}
for g in ("men", "women"):
    adm = sum(apps[(g, d)][0] * apps[(g, d)][1] for d in ("easy", "hard")); tot = sum(apps[(g, d)][0] for d in ("easy", "hard"))
    print(f"[admissions] {g}: overall admit rate {adm/tot:.3f}; easy {apps[(g,'easy')][1]}, hard {apps[(g,'hard')][1]}")

# 7. CA.15: continuous confounder, nonlinear outcome. Z ~ N(0,1), e(Z) = sigmoid(1.5 Z), Y = 2 X + exp(Z) + noise
n = 200_000
Zc = rng.normal(0, 1, n); e = 1 / (1 + np.exp(-1.5 * Zc)); Xc = rng.random(n) < e
Yc = 2.0 * Xc + np.exp(Zc) + rng.normal(0, 1, n)
naive = Yc[Xc].mean() - Yc[~Xc].mean()
D = np.column_stack([np.ones(n), Xc, Zc]); lin = np.linalg.lstsq(D, Yc, rcond=None)[0][1]
D2 = np.column_stack([np.ones(n), Xc, Zc, Zc**2]); quad = np.linalg.lstsq(D2, Yc, rcond=None)[0][1]
ipw = np.mean(Xc * Yc / e) - np.mean((~Xc) * Yc / (1 - e))
hajek = np.sum(Xc * Yc / e) / np.sum(Xc / e) - np.sum((~Xc) * Yc / (1 - e)) / np.sum((~Xc) / (1 - e))
print(f"[ca15] true 2; naive {naive:.3f}; linear regression on X, Z {lin:.3f}; adding Z^2 {quad:.3f}; IPW {ipw:.3f}; normalised IPW {hajek:.3f}; max weight {np.max(np.where(Xc, 1 / e, 1 / (1 - e))):.0f}")
