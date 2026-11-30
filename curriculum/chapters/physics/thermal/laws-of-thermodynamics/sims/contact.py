"""Two isolated blocks with constant positive heat capacities in thermal contact."""
import numpy as np

hot, cold = 400., 280.                 # K
Ch, Cc, conductance = 200., 100., 2.   # J/K, J/K, W/K
final = (Ch*hot + Cc*cold)/(Ch+Cc)
tau = 1/(conductance*(1/Ch+1/Cc))
for timescale in (0., 1., 3., np.inf):
    gap = (hot-cold)*np.exp(-timescale)
    Th, Tc = final+Cc*gap/(Ch+Cc), final-Ch*gap/(Ch+Cc)
    dS = Ch*np.log(Th/hot)+Cc*np.log(Tc/cold)
    assert np.isclose(Ch*Th+Cc*Tc, Ch*hot+Cc*cold)
    print(f"t/tau={timescale:g}: Th={Th:.3f}, Tc={Tc:.3f}, entropy gain {dS:.4f} J/K")
print(f"time constant: {tau:.4f} s")

