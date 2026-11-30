"""Stationary branches of a zero-field Landau polynomial in reduced units."""
import numpy as np


def stationary(r, b):
    """Return real extrema, always retaining the symmetric solution."""
    roots = np.roots([1, b, r])
    positive = sorted({float(z.real) for z in roots if abs(z.imag) < 1e-10 and z.real > 0})
    return np.sort([0.0] + [sign*np.sqrt(y) for y in positive for sign in (-1, 1)])


def energy(m, r, b):
    return r*m**2/2 + b*m**4/4 + m**6/6


if __name__ == "__main__":
    for r, b in [(-0.02, 1), (0.1875, -1), (0.22, -1), (0.26, -1)]:
        m = stationary(r, b)
        f = energy(m, r, b)
        minima = m[np.isclose(f, f.min(), atol=1e-12)]
        print(f"r={r:g}, b={b:g}, equilibria {minima.round(6)}")
    b = -1
    m = np.sqrt(-3*b/4)
    np.testing.assert_allclose(energy(m, 3*b*b/16, b), 0, atol=1e-14)
    for exponent in (2, 4, 6):
        r = -10.0**(-exponent)
        m = stationary(r, 1)[-1]
        print(f"|r|={abs(r):g}, m/sqrt(|r|)={m/np.sqrt(-r):.6f}")
