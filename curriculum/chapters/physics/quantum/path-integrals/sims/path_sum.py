"""Compose two-site propagators, enumerate histories, and group their amplitudes."""
from itertools import product
from math import comb
import numpy as np

for angle in (0., np.pi / 4, np.pi / 2, 2.4):
    for n in (2, 4, 7, 12):
        c, s = np.cos(angle / n), -1j * np.sin(angle / n)
        step = np.array([[c, s], [s, c]])
        histories = np.zeros(2, dtype=complex)
        for flips in product((0, 1), repeat=n):
            count = sum(flips)
            histories[count % 2] += c ** (n - count) * s ** count
        grouped = np.array([sum(comb(n, k) * c ** (n-k) * s ** k
                                for k in range(end, n + 1, 2)) for end in (0, 1)])
        assert np.allclose(histories, grouped)
        assert np.allclose(grouped, np.linalg.matrix_power(step, n)[:, 0])
        assert np.allclose(grouped, [np.cos(angle), -1j * np.sin(angle)])
        print(f"angle={angle:.5f} slices={n} return={abs(grouped[0])**2:.6f} switch={abs(grouped[1])**2:.6f}")
