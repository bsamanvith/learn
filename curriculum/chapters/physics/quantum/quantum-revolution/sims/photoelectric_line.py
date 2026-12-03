"""Check threshold frequencies and ideal stopping voltages for a model surface."""
import numpy as np

h_eV_THz = 4.135667696923859e-3
charge = 1.602176634e-19
planck = 6.62607015e-34
assert np.isclose(h_eV_THz,planck*1e12/charge)
for work in (1.5,2.,3.):
    threshold = work/h_eV_THz
    for freq in (400,600,800,1000):
        energy = planck*freq*1e12
        emitted = energy>work*charge
        voltage = max(0.,energy/charge-work)
        assert emitted == (freq>threshold)
        print(f"W={work:g} eV threshold={threshold:.3f} THz f={freq} THz emitted={emitted} stopping={voltage:.5f} V")
mass, electron = 9.1093837139e-31, charge
for volts in (25.,100.):
    wavelength = planck/np.sqrt(2*mass*electron*volts)
    print(f"kinetic energy={volts:g} eV wavelength={wavelength*1e9:.5f} nm")
print(f"Balmer 3 to 2 (infinite nuclear mass, rounded R): {1e9/(10973731.568*(1/4-1/9)):.4f} nm")
