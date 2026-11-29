"""Describing data: every number in the text, recomputed.

Run: python3 curriculum/chapters/math/statistics/descriptive-statistics/sims/descriptive_statistics.py
"""

import numpy as np
from scipy import stats

rng = np.random.default_rng(0)

print("1. Ten salaries (thousands): mean, median, SD, IQR, MAD")
s = np.array([42, 45, 48, 50, 52, 55, 58, 60, 65, 400], float)
def summary(a):
    q1, q3 = np.percentile(a, [25, 75])
    return dict(mean=a.mean(), median=np.median(a), sd=a.std(ddof=1), iqr=q3 - q1, q1=q1, q3=q3,
                mad=np.median(np.abs(a - np.median(a))))
for name, a in [("with the founder", s), ("without", s[:-1])]:
    print("  ", name, {k: round(v, 2) for k, v in summary(a).items()})
print("   trimmed mean (10% each side):", stats.trim_mean(s, 0.1))
print("   1.4826*MAD (consistent for sigma under normality):", 1.4826 * summary(s)["mad"])
fence = summary(s)["q3"] + 1.5 * summary(s)["iqr"]
print("   upper 1.5 IQR fence:", fence, "-> flagged:", s[s > fence])

print("\n2. The mean minimises squared deviation; the median absolute deviation")
c = np.linspace(0, 120, 120001)
sq = ((s[:, None] - c) ** 2).sum(0); ab = np.abs(s[:, None] - c).sum(0)
print("   argmin sum sq:", c[sq.argmin()], " argmin sum abs:", c[ab.argmin()], "(any point in [52,55] works)")

print("\n3. Dividing by n vs n-1: average of the two variance estimates over 200k samples of size 5 from N(0,1)")
X = rng.standard_normal((200000, 5))
print("   E[S^2 with n-1] ~", X.var(1, ddof=1).mean().round(4), "  E[with n] ~", X.var(1, ddof=0).mean().round(4), "(theory 0.8)")

print("\n4. DKW: n needed for sup|F_n - F| <= 0.05 with prob 0.95: n >= log(2/0.05)/(2*0.05^2)")
n_dkw = np.log(2 / 0.05) / (2 * 0.05 ** 2); print("   n =", n_dkw)
# Check by simulation at n = 738.
n = int(np.ceil(n_dkw)); D = []
for _ in range(4000):
    u = np.sort(rng.random(n)); i = np.arange(1, n + 1)
    D.append(max((i / n - u).max(), (u - (i - 1) / n).max()))
print(f"   simulated P(sup > 0.05) at n = {n}: {np.mean(np.array(D) > 0.05):.4f} (bound 0.05)")

print("\n5. Anscombe's quartet")
x = np.array([10, 8, 13, 9, 11, 14, 6, 4, 12, 7, 5], float)
ys = [np.array([8.04, 6.95, 7.58, 8.81, 8.33, 9.96, 7.24, 4.26, 10.84, 4.82, 5.68]),
      np.array([9.14, 8.14, 8.74, 8.77, 9.26, 8.10, 6.13, 3.10, 9.13, 7.26, 4.74]),
      np.array([7.46, 6.77, 12.74, 7.11, 7.81, 8.84, 6.08, 5.39, 8.15, 6.42, 5.73]),
      np.array([6.58, 5.76, 7.71, 8.84, 8.47, 7.04, 5.25, 12.50, 5.56, 7.91, 6.89])]
xs = [x, x, x, np.array([8, 8, 8, 8, 8, 8, 8, 19, 8, 8, 8], float)]
for k, (a, b) in enumerate(zip(xs, ys), 1):
    sl, ic = np.polyfit(a, b, 1)
    print(f"   {k}: mean x {a.mean():.2f} var x {a.var(ddof=1):.2f} mean y {b.mean():.3f} var y {b.var(ddof=1):.3f}"
          f" r {np.corrcoef(a, b)[0, 1]:.3f} line y = {ic:.2f} + {sl:.3f}x  spearman {stats.spearmanr(a, b)[0]:.3f}")

print("\n6. Correlation of a perfect parabola on a symmetric range is zero")
t = np.linspace(-1, 1, 21); print("   r(t, t^2) =", round(np.corrcoef(t, t ** 2)[0, 1], 12))
t2 = np.linspace(0, 1, 21); print("   on [0,1]: r =", round(np.corrcoef(t2, t2 ** 2)[0, 1], 4), " spearman", stats.spearmanr(t2, t2 ** 2)[0])

print("\n7. Simpson's paradox: kidney stones (Charig et al. 1986)")
A = {"small": (81, 87), "large": (192, 263)}; B = {"small": (234, 270), "large": (55, 80)}
for g in ["small", "large"]:
    print(f"   {g}: A {A[g][0]}/{A[g][1]} = {A[g][0]/A[g][1]:.3f}   B {B[g][0]}/{B[g][1]} = {B[g][0]/B[g][1]:.3f}")
ta = sum(v[0] for v in A.values()), sum(v[1] for v in A.values()); tb = sum(v[0] for v in B.values()), sum(v[1] for v in B.values())
print(f"   pooled: A {ta[0]}/{ta[1]} = {ta[0]/ta[1]:.3f}   B {tb[0]}/{tb[1]} = {tb[0]/tb[1]:.3f}")
print(f"   share of A's patients with large stones {263/350:.3f}, B's {80/350:.3f}")
# Standardised (adjusted) rates: weight each group by the overall group size.
w = {"small": (87 + 270) / 700, "large": (263 + 80) / 700}
print("   standardised A", round(sum(w[g] * A[g][0] / A[g][1] for g in w), 3), " B", round(sum(w[g] * B[g][0] / B[g][1] for g in w), 3))

print("\n8. Exercise numbers")
d = np.array([2, 3, 3, 4, 5, 7, 9, 30], float)
print("   DS.2 data", d, summary(d))
print("   DS.6 MAD/IQR of N(0,1): MAD", stats.norm.ppf(0.75), " IQR", 2 * stats.norm.ppf(0.75), " 1/MAD", 1 / stats.norm.ppf(0.75))
# DS.9 combine two groups: means 10 (n=30, sd 2) and 14 (n=10, sd 3)
n1, m1, s1, n2, m2, s2 = 30, 10, 2, 10, 14, 3
m = (n1 * m1 + n2 * m2) / (n1 + n2)
ss = (n1 - 1) * s1**2 + (n2 - 1) * s2**2 + n1 * (m1 - m) ** 2 + n2 * (m2 - m) ** 2
print("   DS.9 pooled mean", m, " sd", np.sqrt(ss / (n1 + n2 - 1)))
# DS.12 correlation under restriction of range
z = rng.standard_normal((200000, 2)); xx = z[:, 0]; yy = 0.8 * xx + 0.6 * z[:, 1]
keep = xx > 1
print("   DS.12 r full", np.corrcoef(xx, yy)[0, 1].round(3), " r given x>1", np.corrcoef(xx[keep], yy[keep])[0, 1].round(3))
v = stats.truncnorm(1, np.inf).var(); print("   theory r|x>1 =", np.sqrt(0.64 * v / (0.64 * v + 0.36)).round(3), " var(x|x>1) =", round(v, 4))
