"""Layered plane capacitor in vacuum reference units; finite-volume series check."""
import numpy as np


def stack(fraction, kappa, fixed_voltage, cells=400):
    # Relative permittivity is cellwise constant; interface lies on a cell face.
    n_material = round(fraction*cells)
    assert np.isclose(n_material/cells, fraction)
    epsilon = np.ones(cells)
    epsilon[:n_material] = kappa
    inverse_capacitance = (1/epsilon).mean()
    displacement = 1/inverse_capacitance if fixed_voltage else 1
    field = displacement/epsilon
    voltage = field.mean()
    polarization = (epsilon-1)*field
    energy = np.mean(field*displacement)/2
    assert np.isclose(voltage, displacement*(fraction/kappa+1-fraction))
    assert np.isclose(energy, displacement*voltage/2)
    return displacement, voltage, field[0], field[-1], polarization[0], energy


if __name__ == "__main__":
    for fixed in (False, True):
        d, v, inside, gap, bound, energy = stack(0.5, 4, fixed)
        print(f"fixed {'V' if fixed else 'Q'}: D={d:g} V={v:g} E(mat)={inside:g} E(gap)={gap:g} bound={bound:g} U={energy:g}")
    for f in (0.25, 0.5, 0.75):
        for k in (1, 2, 4, 8):
            assert np.isclose(stack(f,k,True)[0], 1/(1-f+f/k))

