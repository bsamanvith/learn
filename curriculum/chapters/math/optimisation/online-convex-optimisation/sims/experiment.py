"""Projected online gradient descent on alternating linear losses."""
from math import sqrt
for rounds in (16,64,256):
    for step in (1,1/sqrt(rounds)):
        x=0; loss=0; cumulative_gradient=0
        for t in range(rounds):
            g=1 if t%2==0 else -1
            loss+=x*g; cumulative_gradient+=g
            x=max(-1,min(1,x-step*g))
        print(f"T={rounds}, eta={step:g}, regret={loss+abs(cumulative_gradient):g}")
