"""Repeated entropic mirror steps for a fixed linear loss on three weights."""
from math import exp, log
for eta in (0.25,0.5,1):
    p=[1/3]*3
    for t in range(1,9):
        unnormalised=[w*exp(-eta*g) for w,g in zip(p,(0,1,2))]
        p=[w/sum(unnormalised) for w in unnormalised]
        if t in (1,4,8):
            print(f"eta={eta}, t={t}: p0={p[0]:.6f}, loss={p[1]+2*p[2]:.6f}, KL(e0||p)={-log(p[0]):.6f}")
