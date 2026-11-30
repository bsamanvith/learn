"""Linearised two-species dispersion rates around a stable reaction equilibrium."""
from cmath import sqrt
for diffusion in (0.02,1):
    def growth(q):
        # J=[[1,-2],[2,-3]] minus q*diag(diffusion,1), q=|k|^2.
        trace=-2-(1+diffusion)*q
        det=1+(3*diffusion-1)*q+diffusion*q*q
        return ((trace+sqrt(trace*trace-4*det))/2).real
    modes=[i/100 for i in range(6001)]
    peak=max(modes,key=growth)
    print(f"D1={diffusion}: peak sampled q={peak:.2f}, rate={growth(peak):.5f}")
    for q in (0,1,4,16,49): print(f"  q={q}: rate {growth(q):.5f}")
