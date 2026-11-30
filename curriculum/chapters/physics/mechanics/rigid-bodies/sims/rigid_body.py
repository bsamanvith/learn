"""Torque-free asymmetric rotor, dimensionless principal moments (1, 2, 3)."""
import numpy as np

INERTIA = np.array([1., 2., 3.])


def euler(omega):
    return np.cross(INERTIA * omega, omega) / INERTIA


def integrate(axis, tilt=0.03, dt=0.02, duration=24.0):
    omega = np.full(3, tilt)
    omega[axis] = 1.
    history = [omega.copy()]
    for _ in range(round(duration / dt)):
        k1 = euler(omega)
        k2 = euler(omega + dt * k1 / 2)
        k3 = euler(omega + dt * k2 / 2)
        k4 = euler(omega + dt * k3)
        omega = omega + dt * (k1 + 2*k2 + 2*k3 + k4) / 6
        history.append(omega)
    return np.array(history)


for axis, name in enumerate(("least", "middle", "greatest")):
    omega = integrate(axis)
    momentum = INERTIA * omega
    energy = (omega * momentum).sum(axis=1) / 2
    magnitude = np.linalg.norm(momentum, axis=1)
    cosine = momentum[:, axis] / magnitude
    flips = np.flatnonzero(np.diff(np.sign(cosine)))
    print(f"{name}: cosine range [{cosine.min():.4f}, {cosine.max():.4f}], "
          f"first equator crossing {0.02 * flips[0]:.2f}" if len(flips)
          else f"{name}: cosine range [{cosine.min():.4f}, {cosine.max():.4f}], no crossing")
    print(f"  energy drift {np.ptp(energy):.2e}, |L| drift {np.ptp(magnitude):.2e}")
    fine = integrate(axis, dt=0.01)[::2]
    print(f"  step refinement max component difference {np.max(abs(fine - omega)):.2e}")
print(f"Middle-axis linear growth rate at unit spin: {np.sqrt(1 / 3):.4f}")

