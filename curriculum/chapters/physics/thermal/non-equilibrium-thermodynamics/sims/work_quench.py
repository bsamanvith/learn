"""Translate a dimensionless harmonic trap and check work fluctuation identities."""
import numpy as np


def quench(displacement=2.0, offset=0.5, count=200_000):
    # k_B T = spring constant = 1, with independent equilibrium preparations.
    rng = np.random.default_rng(1729)
    forward_position = rng.normal(size=count)
    reverse_position = rng.normal(loc=displacement, size=count)
    forward = displacement**2 / 2 - displacement * forward_position + offset
    reverse = displacement * reverse_position - displacement**2 / 2 - offset
    width = abs(displacement)
    midpoint = displacement**2 / 2
    print(f"exact means E[W_F]={offset+midpoint:.3f}, E[-W_R]={offset-midpoint:.3f}")
    print(f"sample mean forward={np.mean(forward):.4f}, reflected reverse={-np.mean(reverse):.4f}")
    print(f"sample exponential average={np.exp(-forward).mean():.4f}, exact={np.exp(-offset):.4f}")
    for work in [offset - width, offset, offset + width]:
        log_ratio = ((work-offset+midpoint)**2 - (work-offset-midpoint)**2) / (2*width**2)
        print(f"W={work:.2f}, log density ratio={log_ratio:.2f}")
        np.testing.assert_allclose(log_ratio, work-offset, atol=1e-12)


if __name__ == "__main__":
    quench()
