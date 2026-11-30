"""Faraday emf of a classroom model coil and reciprocity of coupled inductors."""
import numpy as np


if __name__ == "__main__":
    turns, field, area = 20, 0.05, 0.002
    frequency = 2
    t = np.linspace(0,1/frequency,2001)
    omega = 2*np.pi*frequency
    linkage = turns*field*area*np.cos(omega*t)
    emf = turns*field*area*omega*np.sin(omega*t)
    numeric = -np.gradient(linkage,t,edge_order=2)
    assert np.max(abs(emf-numeric)) < 5e-8
    print(f"Flux-linkage peak={linkage.max()*1000:.6f} mWb turn, emf peak={emf.max()*1000:.6f} mV")
    print(f"With 10 ohm purely resistive load, mean power={np.mean(emf[:-1]**2/10)*1e6:.6f} microwatt")
    coils = np.array([[0.04, 0.01], [0.01, 0.02]])
    currents = np.array([0.1, 0.2])
    energy = currents @ coils @ currents / 2
    assert np.all(np.linalg.eigvalsh(coils)>0)
    print(f"Coupled-inductor energy={energy*1000:.6f} mJ")

