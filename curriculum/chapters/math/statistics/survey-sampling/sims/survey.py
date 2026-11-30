"""Survey sampling: SRS and the finite-population correction, stratification, clustering,
Horvitz-Thompson weights, non-response and raking, and the big-data paradox.

Run: python3 survey.py   (numpy only)
"""
import numpy as np

rng = np.random.default_rng(2024)
R = 4000  # replications

print("1. Simple random sampling without replacement")
N = 10_000
y = np.round(rng.lognormal(10.5, 0.6, N))       # incomes
Ybar, S2 = y.mean(), y.var(ddof=1)
for n in [100, 1000, 5000]:
    means = np.array([y[rng.choice(N, n, replace=False)].mean() for _ in range(R)])
    se_fpc = np.sqrt((1 - n / N) * S2 / n)
    print(f"  n {n:5}: simulated SE {means.std():8.1f}; formula with FPC {se_fpc:8.1f}; without {np.sqrt(S2/n):8.1f}; bias {means.mean()-Ybar:+.1f}")
print("  poll of n = 1000 for p = 0.5, 95% margin: " + ", ".join(
    f"N = {M:.0e}: ±{1.96*np.sqrt((1-1000/M)*0.25/1000)*100:.2f}%" for M in [1e4, 1e6, 3.3e8]))

print("\n2. Stratified sampling: three regions")
sizes = np.array([5000, 3000, 2000])
mus, sds = np.array([40, 60, 90]), np.array([10, 15, 30])
strata = [rng.normal(m, s, k) for m, s, k in zip(mus, sds, sizes)]
pop = np.concatenate(strata)
W = sizes / sizes.sum()
Sh = np.array([s.std(ddof=1) for s in strata])
n = 300
prop = np.round(n * W).astype(int)
ney = np.round(n * W * Sh / (W * Sh).sum()).astype(int)
def strat(alloc):
    est = []
    for _ in range(R):
        est.append(sum(w * s[rng.choice(len(s), a, replace=False)].mean() for w, s, a in zip(W, strata, alloc)))
    return np.array(est)
srs = np.array([pop[rng.choice(len(pop), n, replace=False)].mean() for _ in range(R)])
e_prop, e_ney = strat(prop), strat(ney)
print(f"  pop mean {pop.mean():.2f}; strata sd {np.round(Sh,1)}; proportional {prop}, Neyman {ney}")
print(f"  SE: SRS {srs.std():.3f}, proportional {e_prop.std():.3f}, Neyman {e_ney.std():.3f}; design effects {e_prop.var()/srs.var():.2f}, {e_ney.var()/srs.var():.2f}")

print("\n3. Cluster sampling: 400 schools of 25 pupils, intraclass correlation rho")
for rho in [0.05, 0.2]:
    Mc, m = 400, 25
    u = rng.normal(0, np.sqrt(rho), Mc)
    scores = (u[:, None] + rng.normal(0, np.sqrt(1 - rho), (Mc, m))).ravel()
    flat = scores
    # sample 20 whole schools (500 pupils) vs SRS of 500 pupils
    cl = np.array([scores.reshape(Mc, m)[rng.choice(Mc, 20, replace=False)].mean() for _ in range(R)])
    sr = np.array([flat[rng.choice(Mc * m, 500, replace=False)].mean() for _ in range(R)])
    print(f"  rho {rho}: deff simulated {cl.var()/sr.var():.2f}; 1 + (m - 1) rho = {1 + 24*rho:.2f}; effective n {500/(cl.var()/sr.var()):.0f}")

print("\n4. Unequal probabilities: Horvitz-Thompson")
N = 2000
size = rng.lognormal(0, 1, N)                      # firm size
yv = 5 * size + rng.normal(0, 1, N) * size         # revenue, roughly proportional to size
T = yv.sum()
n_exp = 100
pi = np.minimum(1, n_exp * size / size.sum())      # probability proportional to size (Poisson sampling)
ht, hajek, naive, srs_t = [], [], [], []
for _ in range(R):
    s = rng.random(N) < pi
    ht.append((yv[s] / pi[s]).sum())
    hajek.append(N * (yv[s] / pi[s]).sum() / (1 / pi[s]).sum())
    naive.append(N * yv[s].mean())
    idx = rng.choice(N, n_exp, replace=False)
    srs_t.append(N * yv[idx].mean())
for nm, v in [("HT", ht), ("Hajek", hajek), ("unweighted", naive), ("SRS expansion", srs_t)]:
    v = np.array(v)
    print(f"  {nm:14}: mean/true {v.mean()/T:.3f}, CV {v.std()/T:.3f}")

print("\n5. Non-response and raking")
N = 100_000
age = rng.choice(3, N, p=[0.3, 0.4, 0.3])          # young, middle, old
region = rng.choice(2, N, p=[0.6, 0.4])            # urban, rural
p_support = 0.35 + 0.15 * age + 0.1 * region      # opinion depends on age and region
yb = rng.random(N) < p_support
truth = yb.mean()
def poll(resp_p, n=2000, rake=True):
    out = []
    for _ in range(600):
        idx = rng.choice(N, 20000, replace=False)
        r = idx[rng.random(len(idx)) < resp_p[idx]]
        r = r[:n] if len(r) > n else r
        w = np.ones(len(r))
        if rake:
            for _ in range(25):  # iterative proportional fitting to the known margins
                for var, margins in [(age, [0.3, 0.4, 0.3]), (region, [0.6, 0.4])]:
                    for k, target in enumerate(margins):
                        sel = var[r] == k
                        w[sel] *= target / (w[sel].sum() / w.sum())
        out.append((w * yb[r]).sum() / w.sum())
    return np.array(out)
resp_cov = 0.05 + 0.10 * age + 0.05 * (1 - region)                 # response depends on age and region only
resp_y = 0.10 + 0.08 * yb                                          # response depends on the opinion itself
print(f"  true support {truth:.3f}")
for nm, rp in [("response depends on covariates", resp_cov), ("response depends on opinion", resp_y)]:
    raw, rk = poll(rp, rake=False), poll(rp, rake=True)
    print(f"  {nm:32}: raw {raw.mean():.3f} (sd {raw.std():.3f}); raked {rk.mean():.3f} (sd {rk.std():.3f})")

print("\n6. The big-data paradox (Meng 2018): n_eff = f / ((1 - f) rho^2)")
for f, rho in [(0.01, 0.005), (0.01, 0.05), (0.5, 0.005)]:
    print(f"  f = {f}, data-defect correlation {rho}: effective SRS size {f/((1-f)*rho**2):,.0f}")
