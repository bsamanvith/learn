"""Uniform load on a string with fixed ends: truncated Fourier solve."""
from math import pi,sin
for rank in (1,3,7,15):
    def u(x):
        return sum(4*sin(k*pi*x)/(k*pi)**3 for k in range(1,rank+1,2))
    err=max(abs(u(j/1000)-(j/1000)*(1-j/1000)/2) for j in range(1001))
    print(f"max mode {rank}: midpoint {u(.5):.8f}, grid max error {err:.8f}")
