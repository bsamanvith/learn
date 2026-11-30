"""Independent two-state moments and a toy ensemble of rectangular hysterons."""
import numpy as np


def branch(field, direction, spread):
    thresholds = np.linspace(0.15,0.85,101)*spread
    if direction=="up":
        return np.mean(np.where(field[:,None] >= thresholds, 1.0, -1.0),axis=1)
    return np.mean(np.where(field[:,None] <= -thresholds, -1.0, 1.0),axis=1)


if __name__ == "__main__":
    h=np.linspace(-1.5,1.5,6001)
    for scale in (0.5,1,1.5):
        up, down=branch(h,"up",scale), branch(h,"down",scale)
        width=down-up
        loss=np.sum((width[1:]+width[:-1])*np.diff(h)/2)
        print(f"threshold scale={scale:g}, normalized major-loop area={loss:.5f}")
        assert abs(loss-2*scale)<0.002
    for T in (0.5,1,2):
        dh=1e-5
        chi = np.tanh(dh/T)/dh
        print(f"T={T:g}: zero-field slope={chi:g}")
        assert np.isclose(chi,1/T)

