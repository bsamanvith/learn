"""Check OU reversal on a two-Gaussian mixture and a fluctuation identity on a ring."""
import numpy as np


def parameters(t):
    return 2 * np.exp(-t), 1 - 0.84 * np.exp(-2 * t)


def score(x, t):
    m, v = parameters(t)
    return (m * np.tanh(m * x / v) - x) / v


def reverse(seed=17, n=20000, steps=800, horizon=2):
    rng = np.random.default_rng(seed)
    m, v = parameters(horizon)
    terminal = rng.choice([-m, m], n) + np.sqrt(v) * rng.normal(size=n)
    sde, ode = terminal.copy(), terminal.copy()
    h = horizon / steps
    for j in range(steps):
        t = horizon - j * h
        sde += (sde + 2 * score(sde, t)) * h + np.sqrt(2 * h) * rng.normal(size=n)
        ode += (ode + score(ode, t)) * h
    return terminal, sde, ode


if __name__ == "__main__":
    p, q, stay = .6, .2, .2
    entropy = np.log(p / q)
    print("Ring mean entropy", (p-q) * entropy)
    print("Mean exp(-entropy)", p*np.exp(-entropy) + q*np.exp(entropy) + stay)
    for t in [0, .5, 2]:
        m, v = parameters(t)
        print(f"t={t:g}: component centre {m:.4f}, component variance {v:.4f}, total variance {v + m*m:.4f}")
    terminal, sde, ode = reverse()
    for name, sample in [("terminal", terminal), ("reverse SDE", sde), ("reverse ODE", ode)]:
        print(f"{name}: variance {np.var(sample):.3f}, fraction in (-1,1) {np.mean(abs(sample)<1):.3f}")
    for sample in [sde, ode]:
        assert abs(np.var(sample) - 4.16) < 0.12
        assert np.mean(abs(sample) < 1) < .025
