"""Compare exact two-level spectra with a nondegenerate expansion."""
import numpy as np

for gap in (0., 0.4, 1., 2.):
    for coupling in (0., 0.1, 0.2, 0.5):
        H = np.array([[-gap/2, coupling], [coupling, gap/2]])
        levels, states = np.linalg.eigh(H)
        exact = np.hypot(gap/2, coupling)
        assert np.allclose(levels, [-exact, exact])
        assert np.allclose(H @ states, states * levels)
        if gap:
            approx = gap/2 + coupling**2/gap
            print(f"gap={gap:g} coupling={coupling:g} exact upper={exact:.6f} second order={approx:.6f}")
        else:
            assert np.isclose(exact, abs(coupling))
            print(f"degenerate: upper={exact:.6f}")
