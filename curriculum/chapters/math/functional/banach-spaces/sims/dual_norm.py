"""Maximise x+2y on sampled planar p-unit circles and compare with the dual norm."""
from math import cos, sin, pi

for p in (1, 2, 4, 8):
    best = 0
    for j in range(3600):
        x, y = cos(2*pi*j/3600), sin(2*pi*j/3600)
        norm = (abs(x)**p + abs(y)**p)**(1/p)
        best = max(best,(x+2*y)/norm)
    q = p/(p-1) if p>1 else float('inf')
    exact = (1+2**q)**(1/q) if p>1 else 2
    print(f"p={p}: sampled {best:.5f}, dual norm {exact:.5f}")
