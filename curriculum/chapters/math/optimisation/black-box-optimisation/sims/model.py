"""Monte Carlo error of central differences with independent noisy function queries."""
from random import Random
rng=Random(42)
sigma=0.01
for h in (0.01,0.05,0.1,0.2,0.5):
    err=0
    for _ in range(20000):
        right=(1+h)**3+rng.gauss(0,sigma)
        left=(1-h)**3+rng.gauss(0,sigma)
        err+=((right-left)/(2*h)-3)**2
    exact=h**4+sigma**2/(2*h*h)
    print(f"h={h:.2f}: sampled MSE {err/20000:.6f}, theoretical {exact:.6f}")
