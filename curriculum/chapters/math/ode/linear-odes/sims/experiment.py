"""Forced undamped oscillator from rest; compare exact resonance and detuning."""
from math import sin, cos, pi

def position(t,w):
    return t*sin(t)/2 if w==1 else (cos(w*t)-cos(t))/(1-w*w)

for w in (0.8,1,1.2):
    values=[position(i*0.01,w) for i in range(4001)]
    print(f"drive {w:.1f}: max |x| on grid to t=40: {max(map(abs,values)):.4f}, x(5π/2)={position(5*pi/2,w):.4f}")
