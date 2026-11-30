"""Independent ray-matrix and thin-lens image checks in units of focal length."""
import numpy as np


def drift(distance):
    return np.array([[1.0,distance],[0.0,1.0]])


def lens(f):
    return np.array([[1.0,0.0],[-1/f,1.0]])


if __name__ == "__main__":
    for u in (0.6,1.0,2.0,3.0):
        train = lens(1) @ drift(u)
        slopes = np.array([-0.2,0.0,0.15])
        rays = train @ np.stack([np.full_like(slopes,0.5),slopes])
        if np.isclose(train[1,1],0):
            np.testing.assert_allclose(rays[1],np.full_like(slopes,-0.5))
            print(f"u={u:.2f}: parallel emerging rays, slope {rays[1,0]:.2f}")
            continue
        v = -train[0,1]/train[1,1]
        image = drift(v) @ rays
        m = -v/u
        np.testing.assert_allclose(image[0],np.full_like(slopes,0.5*m))
        np.testing.assert_allclose(np.linalg.det(drift(v) @ train),1)
        print(f"u={u:.2f}: v={v:.4f}, magnification={m:.4f}, image height={image[0,0]:.4f}")
