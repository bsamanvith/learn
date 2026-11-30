"""Copulas and dependence: the numbers quoted in the chapter."""
import numpy as np
from scipy import stats, integrate, optimize

rng = np.random.default_rng(21)
N = 2_000_000

def gauss_cop(rho, n):
    z = rng.multivariate_normal([0, 0], [[1, rho], [rho, 1]], size=n); return stats.norm.cdf(z)
def t_cop(rho, nu, n):
    z = rng.multivariate_normal([0, 0], [[1, rho], [rho, 1]], size=n); w = rng.chisquare(nu, n) / nu
    return stats.t.cdf(z / np.sqrt(w)[:, None], nu)
def clayton(th, n):
    u = rng.uniform(size=n); w = rng.uniform(size=n)
    v = ((w ** (-th / (1 + th)) - 1) * u ** (-th) + 1) ** (-1 / th); return np.c_[u, v]
def frank(th, n):
    u = rng.uniform(size=n); w = rng.uniform(size=n)
    v = -np.log(1 + w * (np.exp(-th) - 1) / (w + (1 - w) * np.exp(-th * u))) / th; return np.c_[u, v]
def debye1(th): return integrate.quad(lambda t: t / np.expm1(t), 0, th)[0] / th
def frank_tau(th): return 1 - 4 / th * (1 - debye1(th))

# 1. Hook: same marginals (N(0,1) returns), same correlation 0.5; joint 1% crash.
print("== hook: Gaussian vs t(3) copula, rho = 0.5, N(0,1) marginals")
for nm, U in [("gauss", gauss_cop(0.5, N)), ("t3", t_cop(0.5, 3, N))]:
    X = stats.norm.ppf(U)
    r = np.corrcoef(X.T)[0, 1]
    for q in [0.05, 0.01, 0.001]:
        both = np.mean((U[:, 0] < q) & (U[:, 1] < q))
        print(f"{nm}: pearson {r:.3f}; q={q}: P(both below) {both:.2e} = {both/q**2:.1f} x independent; P(B crash | A crash) {both/q:.3f}")
print("exact Gaussian P(both<0.01):", stats.multivariate_normal([0, 0], [[1, .5], [.5, 1]]).cdf(stats.norm.ppf([0.01, 0.01])))

# 2. Tail dependence coefficients.
print("== tail dependence")
for rho in [0.3, 0.5, 0.7]:
    for nu in [3, 10]:
        lam = 2 * stats.t.cdf(-np.sqrt((nu + 1) * (1 - rho) / (1 + rho)), nu + 1)
        print(f"t copula rho={rho}, nu={nu}: lambda = {lam:.3f}")
for tau in [0.3, 0.5]:
    th = 2 * tau / (1 - tau)
    print(f"Clayton tau={tau}: theta={th:.3f}, lambda_L = 2^(-1/theta) = {2**(-1/th):.3f}")
    thg = 1 / (1 - tau); print(f"Gumbel tau={tau}: theta={thg:.3f}, lambda_U = 2 - 2^(1/theta) = {2 - 2**(1/thg):.3f}")

# 3. Rank correlations: invariance and formulas.
print("== rank vs linear correlation under monotone transforms (Gaussian copula rho=0.7)")
U = gauss_cop(0.7, 200000); X = stats.norm.ppf(U)
for nm, f in [("normal", lambda z: z), ("lognormal sd 1", np.exp), ("lognormal sd 2", lambda z: np.exp(2 * z)), ("cube", lambda z: z ** 3)]:
    Y = f(X)
    print(f"{nm:15s}: Pearson {np.corrcoef(Y.T)[0,1]:.3f}, Spearman {stats.spearmanr(Y[:20000,0], Y[:20000,1])[0]:.3f}, Kendall {stats.kendalltau(Y[:5000,0], Y[:5000,1])[0]:.3f}")
print(f"theory: Spearman (6/pi) asin(rho/2) = {6/np.pi*np.arcsin(0.35):.3f}, Kendall (2/pi) asin(rho) = {2/np.pi*np.arcsin(0.7):.3f}")
# Max Pearson for lognormals sd 1 and sd 2 (Frechet bounds)
s1, s2 = 1, 2
rmax = (np.exp(s1 * s2) - 1) / np.sqrt((np.exp(s1**2) - 1) * (np.exp(s2**2) - 1))
rmin = (np.exp(-s1 * s2) - 1) / np.sqrt((np.exp(s1**2) - 1) * (np.exp(s2**2) - 1))
print(f"attainable Pearson for LN(0,1) and LN(0,4): [{rmin:.3f}, {rmax:.3f}]")

# 4. Families at equal Kendall tau = 0.5: scatter properties and fits.
print("== families at Kendall tau = 0.5")
tau = 0.5
thf = optimize.brentq(lambda t: frank_tau(t) - tau, 0.1, 50)
fams = {"Gaussian": gauss_cop(np.sin(np.pi * tau / 2), N), "t3": t_cop(np.sin(np.pi * tau / 2), 3, N), "Clayton": clayton(2 * tau / (1 - tau), N), "Frank": frank(thf, N)}
print(f"Gaussian rho {np.sin(np.pi*tau/2):.3f}, Clayton theta {2*tau/(1-tau):.2f}, Frank theta {thf:.3f}")
for nm, U in fams.items():
    q = 0.01
    lo = np.mean((U[:, 0] < q) & (U[:, 1] < q)) / q; hi = np.mean((U[:, 0] > 1 - q) & (U[:, 1] > 1 - q)) / q
    print(f"{nm:8s}: P(V<1%|U<1%) {lo:.3f}; P(V>99%|U>99%) {hi:.3f}; Kendall check {stats.kendalltau(U[:3000,0], U[:3000,1])[0]:.3f}")

# 5. Fitting: pseudo-observations from ranks, family choice by likelihood.
print("== fitting: data from a t(4) copula rho=0.6 with exponential and lognormal marginals, n=1000, 200 reps")
def ll_gauss(rho, U):
    z = stats.norm.ppf(U); a, b = z[:, 0], z[:, 1]
    return np.sum(-0.5 * np.log(1 - rho**2) - (rho**2 * (a*a + b*b) - 2 * rho * a * b) / (2 * (1 - rho**2)))
def ll_t(p, U):
    rho, nu = p
    if not (-0.99 < rho < 0.99 and 2 < nu < 60): return -1e10
    x = stats.t.ppf(U, nu); a, b = x[:, 0], x[:, 1]
    dens = stats.multivariate_t([0, 0], [[1, rho], [rho, 1]], df=nu).logpdf(x)
    return np.sum(dens - stats.t.logpdf(a, nu) - stats.t.logpdf(b, nu))
def ll_clayton(th, U):
    u, v = U[:, 0], U[:, 1]
    return np.sum(np.log(1 + th) - (1 + th) * np.log(u * v) - (2 + 1 / th) * np.log(u ** -th + v ** -th - 1))
wins = {"Gaussian": 0, "t": 0, "Clayton": 0}; nus = []
for r in range(200):
    U = t_cop(0.6, 4, 1000)
    X = np.c_[stats.expon.ppf(U[:, 0]), stats.lognorm(1).ppf(U[:, 1])]
    P = (stats.rankdata(X, axis=0)) / (len(X) + 1)
    g = optimize.minimize_scalar(lambda r_: -ll_gauss(r_, P), bounds=(-0.95, 0.95), method="bounded")
    t = optimize.minimize(lambda p: -ll_t(p, P), [0.5, 6], method="Nelder-Mead")
    c = optimize.minimize_scalar(lambda th: -ll_clayton(th, P), bounds=(0.01, 20), method="bounded")
    aic = {"Gaussian": 2 * g.fun + 2, "t": 2 * t.fun + 4, "Clayton": 2 * c.fun + 2}
    wins[min(aic, key=aic.get)] += 1; nus.append(t.x[1])
print("AIC picks:", wins, f"; median fitted nu {np.median(nus):.1f}")
