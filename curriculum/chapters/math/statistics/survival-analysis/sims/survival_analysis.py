"""Survival analysis: Kaplan–Meier, Greenwood, Nelson–Aalen, the log-rank test and the Cox model, from scratch.

Run: python3 curriculum/chapters/math/statistics/survival-analysis/sims/survival_analysis.py
"""

import numpy as np
from scipy import stats

# Freireich et al. (1963): weeks of remission in acute leukaemia, 6-MP against placebo. d = 1 relapse, 0 censored.
T_MP = [6, 6, 6, 6, 7, 9, 10, 10, 11, 13, 16, 17, 19, 20, 22, 23, 25, 32, 32, 34, 35]
D_MP = [1, 1, 1, 0, 1, 0, 1, 0, 0, 1, 1, 0, 0, 0, 1, 1, 0, 0, 0, 0, 0]
T_PL = [1, 1, 2, 2, 3, 4, 4, 5, 5, 8, 8, 8, 8, 11, 11, 12, 12, 15, 17, 22, 23]
D_PL = [1] * 21


def km(t, d):
    t, d = np.asarray(t, float), np.asarray(d, int)
    times = np.unique(t[d == 1]); S = 1.0; gw = 0.0; rows = []
    for u in times:
        n = np.sum(t >= u); e = np.sum((t == u) & (d == 1))
        S *= 1 - e / n; gw += e / (n * (n - e)) if n > e else np.inf; rows.append((u, n, e, S, S * np.sqrt(gw) if S > 0 else 0.0))
    return rows


def median(rows):
    for u, n, e, S, se in rows:
        if S <= 0.5: return u
    return np.inf


print("== Kaplan–Meier, 6-MP group: time, at risk, relapses, S, Greenwood SE")
for r in km(T_MP, D_MP): print("  ", r[0], r[1], r[2], round(r[3], 3), round(r[4], 3))
print("median 6-MP", median(km(T_MP, D_MP)), "placebo", median(km(T_PL, D_PL)))
print("6-MP: relapses", sum(D_MP), "of 21; S(10) =", round([r for r in km(T_MP, D_MP) if r[0] <= 10][-1][3], 3))

# Naive alternatives for the 6-MP group.
t, d = np.array(T_MP, float), np.array(D_MP)
print("\n== Naive summaries for 6-MP")
print("mean of all times (censored as relapse):", round(t.mean(), 2), "; mean of relapse times only:", round(t[d == 1].mean(), 2))
print("share relapsed by week 10, censored dropped:", round(np.sum((t <= 10) & (d == 1)) / np.sum((d == 1) | (t > 10)), 3),
      "; censored as relapse:", round(np.mean(t <= 10), 3), "; KM:", round(1 - 0.753, 3))
print("restricted mean to 23 weeks (area under KM):", end=" ")
rows = km(T_MP, D_MP); grid = [0] + [r[0] for r in rows if r[0] < 23] + [23]; Sv = [1] + [r[3] for r in rows if r[0] < 23]
print(round(sum(Sv[i] * (grid[i + 1] - grid[i]) for i in range(len(Sv))), 2))

# Exponential MLE: lambda = d / total time.
print("exponential MLE rate 6-MP", round(d.sum() / t.sum(), 4), "/week, mean", round(t.sum() / d.sum(), 1), "weeks; placebo rate", round(21 / sum(T_PL), 4), "mean", round(sum(T_PL) / 21, 2))

# Nelson–Aalen for placebo at week 8.
tp = np.array(T_PL, float); H = 0
for u in np.unique(tp):
    if u > 8: break
    H += np.sum(tp == u) / np.sum(tp >= u)
print("Nelson–Aalen H(8) placebo", round(H, 3), "exp(-H)", round(np.exp(-H), 3), "KM S(8)", round([r for r in km(T_PL, D_PL) if r[0] <= 8][-1][3], 3))

# Log-rank test.
def logrank(t1, d1, t2, d2):
    t = np.r_[t1, t2].astype(float); d = np.r_[d1, d2]; g = np.r_[np.ones(len(t1)), np.zeros(len(t2))]
    O = E = V = 0
    for u in np.unique(t[d == 1]):
        r = t >= u; n = r.sum(); n1 = (r & (g == 1)).sum(); e = ((t == u) & (d == 1)).sum(); e1 = ((t == u) & (d == 1) & (g == 1)).sum()
        O += e1; E += e * n1 / n; V += e * (n1 / n) * (1 - n1 / n) * (n - e) / max(n - 1, 1)
    return O, E, V, (O - E) ** 2 / V

O, E, V, X2 = logrank(T_MP, D_MP, T_PL, D_PL)
print("\n== Log-rank: observed 6-MP relapses", O, "expected", round(E, 2), "variance", round(V, 2), "chi2", round(X2, 2), "p", f"{stats.chi2.sf(X2, 1):.1e}")

# Cox model, Breslow and Efron ties, by Newton's method.
def cox(t, d, x, ties="breslow"):
    t, d, x = np.asarray(t, float), np.asarray(d), np.asarray(x, float); b = 0.0
    def parts(b):
        l = g = h = 0.0
        for u in np.unique(t[d == 1]):
            R = t >= u; D = (t == u) & (d == 1); m = D.sum(); w = np.exp(b * x)
            s0, s1, s2 = w[R].sum(), (w * x)[R].sum(), (w * x * x)[R].sum()
            d0, d1, d2 = w[D].sum(), (w * x)[D].sum(), (w * x * x)[D].sum()
            l += b * x[D].sum(); g += x[D].sum()
            for k in range(m):
                f = k / m if ties == "efron" else 0.0
                a0, a1, a2 = s0 - f * d0, s1 - f * d1, s2 - f * d2
                l -= np.log(a0); g -= a1 / a0; h -= a2 / a0 - (a1 / a0) ** 2
        return l, g, h
    for _ in range(50):
        l, g, h = parts(b); b -= g / h
    l, g, h = parts(b); l0 = parts(0.0)
    return b, np.sqrt(-1 / h), l, l0

x = np.r_[np.ones(21), np.zeros(21)]; tt = np.r_[T_MP, T_PL]; dd = np.r_[D_MP, D_PL]
for ties in ["breslow", "efron"]:
    b, se, l, (l0, g0, h0) = cox(tt, dd, x, ties)
    print(f"Cox ({ties}): beta {b:.3f} SE {se:.3f} HR {np.exp(b):.3f} CI ({np.exp(b - 1.96 * se):.3f}, {np.exp(b + 1.96 * se):.3f});"
          f" LR {2 * (l - l0):.2f}, Wald {(b / se) ** 2:.2f}, score {g0 ** 2 / -h0:.2f}")

# Simulation: censoring, naive estimates and the Cox model.
print("\n== Simulation: Weibull(k = 1.5) times, HR 0.5 for treatment, uniform censoring; 2000 datasets of 100 per arm")
r = np.random.default_rng(3); R = 2000; out = {"cox": [], "drop": [], "ascens": [], "cov": 0, "cens": []}
for _ in range(R):
    n = 200; g = np.r_[np.ones(100), np.zeros(100)]
    T = (r.exponential(size=n) / np.exp(np.log(0.5) * g)) ** (1 / 1.5)
    Cn = r.uniform(0, 2.5, n); tt_ = np.minimum(T, Cn); dd_ = (T <= Cn).astype(int); out["cens"].append(1 - dd_.mean())
    b, se, *_ = cox(tt_, dd_, g); out["cox"].append(b); out["cov"] += abs(b - np.log(0.5)) < 1.96 * se
    # Naive: ratio of event proportions (relapse risk) and mean observed times.
    out["drop"].append(np.mean(tt_[(g == 1) & (dd_ == 1)]) / np.mean(tt_[(g == 0) & (dd_ == 1)]))
print("censored share", round(np.mean(out["cens"]), 3), "; Cox mean log HR", round(np.mean(out["cox"]), 3), "(true", round(np.log(0.5), 3), ") coverage", round(out["cov"] / R, 3))
true_ratio = 0.5 ** (-1 / 1.5)
print("ratio of mean event times among the uncensored only:", round(np.mean(out["drop"]), 3), "; true ratio of mean survival times", round(true_ratio, 3))

# Exercises.
print("\n== Exercises")
print("SV.2 exponential: S(t)=exp(-0.1 t): S(5)", round(np.exp(-0.5), 3), "median", round(np.log(2) / 0.1, 2))
print("SV.3 Weibull H(t)=(t/2)^1.5: h(1)", round(1.5 / 2 * (1 / 2) ** 0.5, 3), "S(1)", round(np.exp(-(0.5) ** 1.5), 3))
print("SV.4 KM by hand: placebo S(4)", round([q for q in km(T_PL, D_PL) if q[0] <= 4][-1][3], 3))
