"""Four discrete equal-speed directions; one allowed reversible elastic collision."""
import numpy as np

def derivative(f):
    rate = f[0]*f[1] - f[2]*f[3]  # E+W -> N+S minus the reverse
    return rate*np.array([-1., -1., 1., 1.])

def advance(f, h):
    k1=derivative(f)
    k2=derivative(f+h*k1/2)
    k3=derivative(f+h*k2/2)
    return f+h*(k1+2*k2+2*k3+derivative(f+h*k3))/6

f=np.array([.45,.45,.05,.05])
for t in range(6):
    exact=.25+.2*np.exp(-t)
    print(f"t={t}: horizontal fraction {f[:2].sum():.5f}, "
          f"H={f @ np.log(f):.6f}, mass={f.sum():.4f}, east error {abs(f[0]-exact):.2e}")
    for _ in range(100):
        f=advance(f,.01)
rng=np.random.default_rng(17)
# Isotropic flight lengths with unit mean, unit speed, two spatial dimensions.
lengths=rng.exponential(1.,size=200000)
print(f"Renewal estimate of D: <length²>/(4 <flight time>)={np.mean(lengths**2)/(4*np.mean(lengths)):.5f}, exact 0.5")

