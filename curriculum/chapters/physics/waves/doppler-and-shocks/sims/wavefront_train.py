"""Track geometrical wavefronts for a harmless synthetic moving pulse source."""
import numpy as np


def arrival_times(emissions, receiver_x, source_speed, wave_speed=1.0):
    return emissions + np.abs(receiver_x-source_speed*emissions)/wave_speed


if __name__ == "__main__":
    emissions = np.arange(6,dtype=float)
    for m in (0.0,0.4,0.8):
        front = arrival_times(emissions,20,m)
        rear = arrival_times(emissions,-20,m)
        np.testing.assert_allclose(np.diff(front),1-m)
        np.testing.assert_allclose(np.diff(rear),1+m)
        print(f"M={m:.1f}: forward f/f0={1/np.mean(np.diff(front)):.6f}, rear f/f0={1/np.mean(np.diff(rear)):.6f}")
    for m in (1.25,2.0):
        theta = np.arcsin(1/m)
        age = 5
        centre = np.array([-m*age,0])
        contact = np.array([-m*age+age/m,age*np.sqrt(1-1/m**2)])
        np.testing.assert_allclose(np.linalg.norm(contact-centre),age)
        np.testing.assert_allclose(np.dot(contact,contact-centre),0,atol=1e-12)
        print(f"M={m:g}: tangent half-angle={np.degrees(theta):.6f} degrees")
