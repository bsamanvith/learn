"""Change-point detection: the numbers quoted in the chapter.

Online: Shewhart vs CUSUM average run lengths for a unit mean shift in N(0,1) data.
Offline: optimal partitioning vs PELT, and binary segmentation, on a piecewise-constant mean.
Bayesian online change-point detection (Adams-MacKay) with a Gaussian mean model.
"""
import numpy as np
from scipy import stats

rng = np.random.default_rng(11)

# ---------- online ----------
def run_len_cusum(delta, k, h, nmax=200000, reps=4000, block=4000):
    """Average run length of the one-sided CUSUM S_t = max(0, S_{t-1} + x_t - k) with x ~ N(delta, 1)."""
    out = np.empty(reps)
    for r in range(reps):
        s, t = 0.0, 0
        while True:
            x = rng.normal(delta, 1, block)
            for v in x:
                t += 1; s = max(0.0, s + v - k)
                if s > h: break
            else:
                continue
            break
        out[r] = t
    return out

def shewhart_arl(delta, c): return 1 / (stats.norm.sf(c - delta))

print("== one-sided schemes for an upward shift, in-control ARL ~ 500")
c = stats.norm.isf(1 / 500)
print(f"Shewhart threshold for ARL0 = 500: x > {c:.3f}")
for d in [0.5, 1.0, 2.0]:
    print(f"  shift {d}: Shewhart ARL1 = {shewhart_arl(d, c):.1f}")
# Siegmund approximation for CUSUM ARL0 with k = 0.5: ARL ~ (exp(2 k b) - 2 k b - 1) / (2 k^2), b = h + 1.166
def siegmund(delta, k, h):
    m = delta - k; b = h + 1.166
    if abs(m) < 1e-9: return b * b
    return (np.exp(-2 * m * b) + 2 * m * b - 1) / (2 * m * m)
hs = np.linspace(3, 6, 3001)
h = hs[np.argmin(abs(np.array([siegmund(0, 0.5, x) for x in hs]) - 500))]
print(f"CUSUM k=0.5: h for ARL0 = 500 by Siegmund {h:.3f}")
rl0 = run_len_cusum(0.0, 0.5, h, reps=1500)
print(f"  simulated ARL0 {rl0.mean():.0f} (se {rl0.std()/np.sqrt(len(rl0)):.0f})")
for d in [0.5, 1.0, 2.0]:
    rl = run_len_cusum(d, 0.5, h, reps=4000)
    print(f"  shift {d}: CUSUM ARL1 = {rl.mean():.1f}  (Siegmund {siegmund(d, 0.5, h):.1f}); sd {rl.std():.1f}")
# Lorden lower bound: ARL1 ~ log(ARL0) / KL, KL = delta^2/2
for d in [0.5, 1.0, 2.0]:
    print(f"  shift {d}: log(500)/(delta^2/2) = {np.log(500)/(d*d/2):.1f}")

# Delay after a change at time 200 (conditional on no false alarm before).
print("== detection after a change at t = 200, shift 1, 2000 runs")
delays_c, delays_s, fa_c, fa_s = [], [], 0, 0
for r in range(2000):
    x = np.r_[rng.standard_normal(200), rng.normal(1, 1, 2000)]
    s = 0; alarm = None
    for t, v in enumerate(x):
        s = max(0, s + v - 0.5)
        if s > h: alarm = t; break
    if alarm < 200: fa_c += 1
    else: delays_c.append(alarm - 199)
    a2 = np.argmax(x > c)
    if a2 < 200: fa_s += 1
    else: delays_s.append(a2 - 199)
print(f"CUSUM: false alarm before the change {100*fa_c/2000:.1f}%, median delay {np.median(delays_c):.0f}, mean {np.mean(delays_c):.1f}")
print(f"Shewhart: false alarm {100*fa_s/2000:.1f}%, median delay {np.median(delays_s):.0f}, mean {np.mean(delays_s):.1f}")

# ---------- offline ----------
def seg_cost(cs, cs2, i, j):
    """Gaussian (known variance 1) cost of segment x[i:j] = sum (x - mean)^2."""
    n = j - i; s = cs[j] - cs[i]; return (cs2[j] - cs2[i]) - s * s / n

def optimal_partition(x, beta, prune=False, minseg=2):
    n = len(x); cs = np.r_[0, np.cumsum(x)]; cs2 = np.r_[0, np.cumsum(x * x)]
    F = np.full(n + 1, np.inf); F[0] = -beta; last = np.zeros(n + 1, int); R = [0]; evals = 0
    for t in range(minseg, n + 1):
        cand = [s for s in R if t - s >= minseg]
        vals = [F[s] + seg_cost(cs, cs2, s, t) + beta for s in cand]; evals += len(cand)
        j = int(np.argmin(vals)); F[t] = vals[j]; last[t] = cand[j]
        if prune:
            R = [s for s, v in zip(cand, vals) if v - beta <= F[t]] + [s for s in R if t - s < minseg]
        R.append(t - minseg + 1)
    cps = []; t = n
    while t > 0:
        t = last[t]
        if t > 0: cps.append(t)
    return sorted(cps), evals

def binseg(x, beta, minseg=2):
    cs = np.r_[0, np.cumsum(x)]; cs2 = np.r_[0, np.cumsum(x * x)]
    segs = [(0, len(x))]; cps = []
    while True:
        best = None
        for (i, j) in segs:
            if j - i < 2 * minseg: continue
            base = seg_cost(cs, cs2, i, j)
            for t in range(i + minseg, j - minseg + 1):
                g = base - seg_cost(cs, cs2, i, t) - seg_cost(cs, cs2, t, j)
                if best is None or g > best[0]: best = (g, i, j, t)
        if best is None or best[0] <= beta: break
        g, i, j, t = best; cps.append(t); segs.remove((i, j)); segs += [(i, t), (t, j)]
    return sorted(cps)

print("== offline: means 0, 1.5, 0.5, 2, -0.5 on segments ending 100, 180, 260, 400, 500; sd 1")
true = [100, 180, 260, 400]
mus = [0, 1.5, 0.5, 2, -0.5]
def make():
    b = [0] + true + [500]
    return np.concatenate([rng.normal(m, 1, b[i + 1] - b[i]) for i, m in enumerate(mus)])
x = make(); n = len(x); beta = 2 * np.log(n)
cp_op, ev_op = optimal_partition(x, beta)
cp_pelt, ev_pelt = optimal_partition(x, beta, prune=True)
cp_bs = binseg(x, beta)
print(f"beta = 2 log n = {beta:.2f}")
print(f"optimal partitioning: {cp_op}, cost evaluations {ev_op}")
print(f"PELT: {cp_pelt}, cost evaluations {ev_pelt} (identical: {cp_op == cp_pelt})")
print(f"binary segmentation: {cp_bs}")
# accuracy over 200 data sets
hits = {"pelt": [], "bs": []}; nk = {"pelt": [], "bs": []}
for r in range(200):
    x = make()
    for nm, f in [("pelt", lambda x: optimal_partition(x, beta, prune=True)[0]), ("bs", lambda x: binseg(x, beta))]:
        cp = f(x); nk[nm].append(len(cp))
        hits[nm].append(np.mean([min([abs(c - t) for c in cp] + [999]) <= 5 for t in true]))
for nm in hits:
    k = np.array(nk[nm])
    print(f"{nm}: number found = 4 in {100*np.mean(k==4):.0f}%, mean {k.mean():.2f}; share of true changes found within 5: {100*np.mean(hits[nm]):.1f}%")
# a trap for binary segmentation: a short bump in the middle of a long flat stretch
print("== a short bump: mean 0, then 1.5 on [240,260), then 0, n = 500")
miss_bs, miss_pelt = 0, 0
for r in range(200):
    x = rng.standard_normal(500); x[240:260] += 1.5
    bs = binseg(x, beta); pe = optimal_partition(x, beta, prune=True)[0]
    ok = lambda cp: any(abs(c - 240) <= 5 for c in cp) and any(abs(c - 260) <= 5 for c in cp)
    miss_bs += not ok(bs); miss_pelt += not ok(pe)
print(f"both ends found: binseg {100 - miss_bs/2:.0f}%, PELT {100 - miss_pelt/2:.0f}%")
# PELT cost scaling
for n in [500, 1000, 2000]:
    reps = n // 100
    x = np.concatenate([rng.normal(rng.normal(0, 1.5), 1, 100) for _ in range(reps)])
    _, e1 = optimal_partition(x, 2 * np.log(n), prune=True); _, e0 = optimal_partition(x, 2 * np.log(n))
    print(f"n={n}, a change every 100: PELT evaluations {e1} ({e1/n:.0f} per point), OP {e0} ({e0/n:.0f} per point)")

# ---------- BOCPD ----------
print("== BOCPD, Gaussian mean with known variance 1, prior N(0, 2^2), hazard 1/100")
def bocpd(x, H=1 / 100, m0=0.0, v0=4.0):
    T = len(x); R = np.zeros((T + 1, T + 1)); R[0, 0] = 1
    mu = np.array([m0]); var = np.array([v0]); maxrl = []
    for t, v in enumerate(x):
        pred = stats.norm.pdf(v, mu, np.sqrt(var + 1))
        growth = R[t, :t + 1] * pred * (1 - H)
        cp = np.sum(R[t, :t + 1] * pred * H)
        R[t + 1, 1:t + 2] = growth; R[t + 1, 0] = cp; R[t + 1] /= R[t + 1].sum()
        nv = 1 / (1 / var + 1); nm = nv * (mu / var + v)
        mu = np.r_[m0, nm]; var = np.r_[v0, nv]
        maxrl.append(np.argmax(R[t + 1]))
    return R, np.array(maxrl)
x = np.r_[rng.normal(0, 1, 150), rng.normal(2, 1, 100), rng.normal(0.5, 1, 150)]
R, ml = bocpd(x)
for t in [148, 152, 155, 160, 250, 253, 256, 262]:
    print(f"t={t+1}: MAP run length {ml[t]}, P(run length <= 10) {R[t+1,:11].sum():.3f}")
