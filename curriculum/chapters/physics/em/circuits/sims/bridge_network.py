"""Nodal solution of a low-voltage bridge, plus independent transient and AC checks."""
import numpy as np


def bridge(ratio, source=1.0):
    # Drive and ground connect through two dividers. All resistances
    # are one kilohm, except the variable top resistor on the right.
    conductance = np.array([[3, -1], [-1, 2+1/ratio]])
    v = np.linalg.solve(conductance, [source, source/ratio])
    pairs = [(source,v[0],1), (source,v[1],ratio), (v[0],0,1), (v[1],0,1), (v[0],v[1],1)]
    input_current = (source-v[0])+(source-v[1])/ratio
    assert np.isclose(source*input_current, sum((a-b)**2/r for a,b,r in pairs))
    return v[0], v[1], v[0]-v[1]


if __name__ == "__main__":
    for ratio in (0.5, 1, 2, 4):
        a,b,i = bridge(ratio)
        print(f"R={ratio:g} kohm  left={a:.6f} V  right={b:.6f} V  bridge={i:.6f} mA")
    assert np.isclose(bridge(1)[2], 0)
    print(f"RC step at one time constant = {1-np.exp(-1):.6f} of final voltage")
    resistance, inductance, capacitance = 10, 0.04, 1e-4
    omega = 1/np.sqrt(inductance*capacitance)
    z = resistance + 1j*omega*inductance + 1/(1j*omega*capacitance)
    print(f"RLC series resonance: omega={omega:g} rad/s, Z={z:g} ohm")
    assert np.isclose(z, resistance)

