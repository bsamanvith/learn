"""Current through a charging capacitor and inward electromagnetic power at its rim."""
import numpy as np


if __name__ == "__main__":
    # Dimensionless units: epsilon, area, spacing, final voltage and RC time = 1.
    # Plate area and spacing set the normalization; use a thin gap for the model.
    t=np.linspace(0,4,4001)
    q=1-np.exp(-t)
    i=np.exp(-t)
    energy=q*q/2
    displacement=np.gradient(q,t,edge_order=2)
    power=np.gradient(energy,t,edge_order=2)
    assert np.max(abs(displacement-i))<1e-6
    assert np.max(abs(power-q*i))<3e-6
    probe=1000
    print(f"t/RC=1: Q/Qfinal={q[probe]:.6f}, I/Iinitial={i[probe]:.6f}, normalized rim power={q[probe]*i[probe]:.6f}")
    # At radius r relative to plate radius, cylindrical circulation divided by mu0 I.
    for r in (0.5,1,2):
        print(f"r/a={r:g}: enclosed displacement-current fraction={min(r*r,1):g}")

