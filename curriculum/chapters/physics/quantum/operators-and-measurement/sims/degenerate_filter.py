"""Two measurements of the same degenerate observable with distinct instruments."""
import numpy as np

A = np.diag([1., 1., -1.])
P = (np.eye(3) + A) / 2
bright = np.array([1, 1, 0]) / np.sqrt(2)
B = np.outer(bright, bright)
for weight in (0.05, 0.6, 1.0):
    for phase in (0, 90, 180):
        state = np.array([np.sqrt(weight / 2), np.exp(1j * np.deg2rad(phase)) *
                          np.sqrt(weight / 2), np.sqrt(1 - weight)])
        rho = np.outer(state, state.conj())
        selected = P @ rho @ P
        prob = np.trace(selected).real
        preserved = np.trace(B @ selected).real / prob
        refined = np.trace(B @ np.diag(np.diag(selected))).real / prob
        mean = np.vdot(state, A @ state).real
        assert np.allclose([prob, mean, preserved, refined],
                           [weight, 2 * weight - 1, (1 + np.cos(np.deg2rad(phase))) / 2, 0.5])
        print(f"p={prob:.2f} phase={phase} mean={mean:.2f} bright={preserved:.3f}/{refined:.3f}")
X = np.array([[0, 1], [1, 0]])
Y = np.array([[0, -1j], [1j, 0]])
up = np.array([1, 0])
assert np.allclose(np.vdot(up, (X @ Y - Y @ X) @ up), 2j)
