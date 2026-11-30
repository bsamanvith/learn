"""Find drum frequencies from an angular quadrature for integer-order Bessel functions."""
import numpy as np


def bessel(order, x):
    theta = 2 * np.pi * np.arange(128) / 128
    return np.mean(np.cos(order * theta - np.asarray(x)[..., None] * np.sin(theta)), axis=-1)


def root(order, low, high):
    sign = np.sign(bessel(order, low))
    assert sign * bessel(order, high) < 0
    for _ in range(48):
        middle = (low + high) / 2
        if sign * bessel(order, middle) > 0:
            low = middle
        else:
            high = middle
    return (low + high) / 2


if __name__ == "__main__":
    radii = np.linspace(0, 1, 1001)
    roots = [root(m, lo, hi) for m, lo, hi in [(0, 2, 3), (1, 3, 4), (2, 5, 5.5), (0, 5.4, 5.7)]]
    for order, zero in zip([0, 1, 2, 0], roots):
        print(f"m={order}  ka={zero:.7f}  ratio={zero/roots[0]:.6f}")
        assert abs(bessel(order, zero)) < 1e-13
    # The radial inner product carries the polar area weight r.
    first, second = (bessel(0, zero * radii) for zero in (roots[0], roots[-1]))
    product = radii * first * second
    integral = np.sum((product[:-1] + product[1:]) * np.diff(radii) / 2)
    print(f"Axisymmetric radial overlap: {integral:.3g}")
    assert abs(integral) < 1e-6

