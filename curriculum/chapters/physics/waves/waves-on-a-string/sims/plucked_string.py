"""Compare a fixed string's finite-difference motion with the travelling-wave solution."""
import numpy as np


def triangle(x, pluck):
    """Odd, period-two extension of a unit triangular pluck on [0,1]."""
    wrapped = np.mod(x, 2)
    folded = np.minimum(wrapped, 2 - wrapped)
    return np.where(wrapped <= 1, 1, -1)*np.minimum(folded/pluck, (1-folded)/(1-pluck))


def exact(x, t, pluck):
    return (triangle(x-t, pluck) + triangle(x+t, pluck)) / 2


if __name__ == "__main__":
    x = np.linspace(0, 1, 601)
    dx = x[1] - x[0]
    pluck, ratio = 1/3, 1.0
    dt = ratio * dx
    initial = triangle(x, pluck)
    old = initial.copy()
    current = old.copy()
    current[1:-1] += 0.5 * ratio**2 * np.diff(old, n=2)
    for step in range(1, 300):
        new = np.zeros_like(current)
        new[1:-1] = 2*current[1:-1] - old[1:-1] + ratio**2 * np.diff(current, n=2)
        old, current = current, new
    error = np.max(abs(current - exact(x, 300*dt, pluck)))
    print(f"t={300*dt:g}  maximum error={error:.3g}")
    assert error < 1e-9
    for n in range(1, 5):
        integrand = 2 * initial * np.sin(n*np.pi*x)
        numerical = np.sum((integrand[1:] + integrand[:-1])*dx / 2)
        predicted = 2*np.sin(n*np.pi*pluck) / (pluck*(1-pluck)*(n*np.pi)**2)
        print(f"n={n}  quadrature={numerical:.6f}  analytic={predicted:.6f}")
        assert abs(numerical - predicted) < 5e-6
    assert np.max(abs(exact(x,2,pluck)-initial)) < 1e-12

