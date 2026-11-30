"""Exact-radius comparison for simultaneous GDA and extragradient on xy."""
from math import hypot
for eta in (0.25,0.5,1,1.1):
    x,y=1,0
    u,v=1,0
    for k in range(1,13):
        x,y=x-eta*y,y+eta*x
        look_u,look_v=u-eta*v,v+eta*u
        u,v=u-eta*look_v,v+eta*look_u
        if k in (1,4,12):
            print(f"eta={eta}, k={k}: GDA radius {hypot(x,y):.5f}, extragradient radius {hypot(u,v):.5f}")
