"""ISTA and FISTA on a two-coordinate weighted least-squares problem."""
from math import sqrt

def step(x):
    proposals=[x[0]-(x[0]-3)/9,x[1]-(x[1]+0.3)]
    return [max(0,z-1/9)-max(0,-z-1/9) for z in proposals]

def objective(x):
    return 0.5*(x[0]-3)**2+4.5*(x[1]+0.3)**2+sum(map(abs,x))

opt=[2,-0.3+1/9]
a=b=y=[0,0]
t=1
for k in range(1,33):
    a=step(a); updated=step(y); next_t=(1+sqrt(1+4*t*t))/2
    y=[v+(t-1)/next_t*(v-old) for v,old in zip(updated,b)]
    b=updated; t=next_t
    if k in (1,4,8,16,32):
        print(f"k={k}: ISTA gap {objective(a)-objective(opt):.7f}, FISTA gap {objective(b)-objective(opt):.7f}")
