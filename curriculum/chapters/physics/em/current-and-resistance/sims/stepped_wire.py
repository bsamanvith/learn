"""Ohmic wire with two cross-sections, ideal contacts and uniform material."""
import numpy as np


def profile(area_ratio, drive, voltage_control):
    length = 1.0
    resistivity = 1e-6
    area0 = 1e-6
    areas = area0*np.array([1, area_ratio])
    segment_r = resistivity*length/(2*areas)
    current = drive/segment_r.sum() if voltage_control else drive
    field = resistivity*current/areas
    power = current**2*segment_r
    assert np.isclose(sum(power), current*sum(field*length/2))
    return current, current*segment_r, power, current/areas


if __name__ == "__main__":
    for clamp in (False, True):
        i, drops, power, density = profile(0.5, 0.1, clamp)
        print(f"fixed {'voltage' if clamp else 'current'}: I={i:.6f} A, drops={drops}, power={power} W")
        assert np.isclose(drops[1], 2*drops[0])
        assert np.isclose(density[1], 2*density[0])
    n, e = 5e28, 1.602176634e-19
    print(f"Wide-section drift speed at 0.1 A: {0.1/(1e-6*n*e)*1000:.6g} mm/s")

