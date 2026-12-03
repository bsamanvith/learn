"""Numerical checks of pendulum similarity, scale factors and a synthetic loss law."""
import numpy as np


def period(length, gravity, amplitude):
    """Integrate one quarter cycle after sin(theta/2) = sin(amplitude/2) sin(u)."""
    n = 8192
    u = (np.arange(n) + 0.5) * np.pi / (2 * n)
    integrand = 1 / np.sqrt(1 - (np.sin(amplitude / 2) * np.sin(u)) ** 2)
    return 2 * np.pi * np.sqrt(length / gravity) * integrand.mean()


if __name__ == "__main__":
    g = 9.81
    for deg in [5, 60]:
        ratios = []
        for length in [0.25, 1.0, 4.0]:
            t = period(length, g, np.deg2rad(deg))
            ratios.append(t * np.sqrt(g / length))
            print(f"{deg:2d} degrees, {length:4.2f} m: period {t:.4f} s, scaled {ratios[-1]:.5f}")
        np.testing.assert_allclose(ratios, ratios[0])
    # Dimensions of T, L, g: rows for length and time.
    dimensions = np.array([[0, 1, 1], [1, 0, -2]])
    print("rank:", np.linalg.matrix_rank(dimensions))
    np.testing.assert_array_equal(dimensions @ np.array([1, -0.5, 0.5]), [0, 0])
    print("Library reshelving hours:", 24 * 40 / 60)
    compute = np.array([1, 4, 16, 64])
    loss = 1.5 + 0.8 * compute ** -0.25
    slope = np.polyfit(np.log(compute), np.log(loss - 1.5), 1)[0]
    print("Synthetic losses:", np.round(loss, 4), "fitted exponent:", -slope)
