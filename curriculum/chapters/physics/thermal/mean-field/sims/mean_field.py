"""Mean-field minima and exact free energy of a short finite Ising ring."""
import numpy as np

def binary_entropy(m):
    p=(1+m)/2
    return -p*np.log(p) - (1-p)*np.log1p(-p)

grid=np.linspace(-1+1e-8,1-1e-8,20001)
for T in (.7,1.,1.3):
    # Units zJ=kB=1; zero external field. Select the positive grid minimum.
    f=-grid**2/2-T*binary_entropy(grid)
    m=grid[10000+np.argmin(f[10000:])]
    print(f"T={T:g}: product minimum m={m:.4f}, f={min(f):.6f}, "
          f"fixed-point residual {m-np.tanh(m/T):.2e}")
# On a ring z=2; choose J=1/2 to match the scale above.
n,T,J=12,.7,.5
K=J/T
logZ=n*np.log(2*np.cosh(K))+np.log1p(np.tanh(K)**n)
exact=-T*logZ/n
product=np.min(-grid**2/2-T*binary_entropy(grid))
print(f"N={n} ring at T={T:g}, exact f={exact:.6f}, product upper bound {product:.6f}, gap={product-exact:.6f}")

