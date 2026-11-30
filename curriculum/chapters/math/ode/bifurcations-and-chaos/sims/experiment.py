"""Finite-time Lyapunov estimates on a seeded logistic orbit."""
from math import log
for r in (2.8,3.2,3.5,3.8,4.0):
    x=0.217
    for _ in range(1000): x=r*x*(1-x)
    total=0; tail=[]
    for _ in range(5000):
        total+=log(abs(r*(1-2*x)))
        x=r*x*(1-x);tail.append(x)
    print(f"r={r:.1f}: exponent {total/5000:.4f}, last four",*[round(v,5) for v in tail[-4:]])
