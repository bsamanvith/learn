"""Compare a ramp derivative's test integral with its squared L2 norm."""
from math import cos, sin
for eps in (0.5,0.25,0.125,0.0625):
    # Centred unit-area box samples cos(x) on [-eps,eps].
    n=1000
    pair=sum(cos(-eps+(j+0.5)*2*eps/n) for j in range(n))/n
    energy=1/(2*eps)
    print(f"half-width {eps:g}: pairing {pair:.7f}, exact {sin(eps)/eps:.7f}, squared norm {energy:g}")
