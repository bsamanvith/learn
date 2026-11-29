import numpy as np
rng = np.random.default_rng(0)

# 1. One diagonal SSM, three ways to run it. Continuous: h' = a h + b x, y = Re(c h), per channel of the state.
N, T = 16, 2048
a = -np.exp(rng.normal(-1, 0.5, N)) + 1j * np.pi * np.arange(N)       # stable: Re a < 0 (S4D-Lin style)
b = np.ones(N, complex); c = rng.normal(size=N) + 1j * rng.normal(size=N)
dt = 0.01
A_bar = np.exp(dt * a); B_bar = (A_bar - 1) / a * b                     # zero-order hold
x = rng.normal(size=T)

def run_recurrent(x):
    h = np.zeros(N, complex); y = np.empty(len(x))
    for t, xt in enumerate(x):                                          # T sequential steps
        h = A_bar * h + B_bar * xt
        y[t] = (c * h).sum().real
    return y

def run_convolution(x):
    K = (c[None, :] * A_bar[None, :] ** np.arange(len(x))[:, None] * B_bar[None, :]).sum(1).real   # K_k = Re(c Ā^k B̄)
    L = 2 * len(x)
    return np.fft.irfft(np.fft.rfft(K, L) * np.fft.rfft(x, L), L)[:len(x)]

def run_scan(x):
    # Each step is the affine map h -> A_bar h + B_bar x_t. Composing two such maps is associative,
    # so all prefixes can be combined in log2(T) rounds of doubling (a Hillis-Steele scan).
    Aa = np.tile(A_bar, (len(x), 1)); Bb = B_bar[None, :] * x[:, None]
    shift, rounds = 1, 0
    while shift < len(x):
        A_prev = np.vstack([np.ones((shift, N)), Aa[:-shift]]); B_prev = np.vstack([np.zeros((shift, N)), Bb[:-shift]])
        Bb = Aa * B_prev + Bb; Aa = Aa * A_prev                          # (A2, B2) ∘ (A1, B1) = (A2 A1, A2 B1 + B2)
        shift *= 2; rounds += 1
    return (c[None, :] * Bb).sum(1).real, rounds

y1 = run_recurrent(x); y2 = run_convolution(x); y3, rounds = run_scan(x)
print(f"T = {T}: recurrence vs FFT convolution max diff {np.abs(y1 - y2).max():.1e}, vs parallel scan {np.abs(y1 - y3).max():.1e} ({rounds} parallel rounds)")

# 2. HiPPO-LegS: N numbers that summarise the whole history f(s), 0 <= s <= t, in Legendre polynomials
def hippo_legs(N):
    n = np.arange(N); q = np.sqrt(2 * n + 1)
    A = -np.tril(np.outer(q, q), -1) - np.diag(n + 1)
    return A, q.copy()

def legs_reconstruct(f, N, T=4000):
    A, B = hippo_legs(N); I = np.eye(N); cst = np.zeros(N)
    for k in range(1, T + 1):                                           # bilinear step for c' = (A c + B f)/t
        M = I - A / (2 * k)
        cst = np.linalg.solve(M, (I + A / (2 * k)) @ cst + B * f(k / T) / k)
    s = np.linspace(0, 1, 400)
    P = np.polynomial.legendre.legvander(2 * s - 1, N - 1) * np.sqrt(2 * np.arange(N) + 1)
    return np.sqrt(np.mean((P @ cst - f(s)) ** 2))

f = lambda s: np.sin(12 * s) + 0.5 * np.cos(31 * s) * (s > 0.5)
for n_state in (8, 16, 32, 64):
    print(f"HiPPO-LegS with N = {n_state:2d}: RMS error reconstructing the whole history from the final state = {legs_reconstruct(f, n_state):.4f}")

# 3. Why selectivity: remember one token across a run of filler tokens
def remember(fillers, selective):
    h, decay = 0.0, 0.9
    for tok in [1.0] + [0.0] * fillers:                                 # the important token, then fillers
        keep = 1.0 if (selective and tok == 0.0) else decay             # selective: Δ = 0 on fillers, so the state is held
        h = keep * h + (1 - keep) * tok if selective else decay * h + (1 - decay) * tok
    return h
for gap in (1, 10, 50, 200):
    print(f"after {gap:3d} fillers: LTI state {remember(gap, False):.2e}   selective state {remember(gap, True):.2e}")

# T = 2048: recurrence vs FFT convolution max diff 1.2e-14, vs parallel scan 9.7e-15 (11 parallel rounds)
# HiPPO-LegS with N =  8: RMS error reconstructing the whole history from the final state = 0.2373
# HiPPO-LegS with N = 16: RMS error reconstructing the whole history from the final state = 0.1055
# HiPPO-LegS with N = 32: RMS error reconstructing the whole history from the final state = 0.0375
# HiPPO-LegS with N = 64: RMS error reconstructing the whole history from the final state = 0.0248
# after   1 fillers: LTI state 9.00e-02   selective state 1.00e-01
# after  10 fillers: LTI state 3.49e-02   selective state 1.00e-01
# after  50 fillers: LTI state 5.15e-04   selective state 1.00e-01
# after 200 fillers: LTI state 7.06e-11   selective state 1.00e-01
