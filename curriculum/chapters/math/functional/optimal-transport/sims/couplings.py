"""Enumerate couplings on a grid with exact row and column masses one half."""
from math import exp, log

def cost(a):
    # Sources 0 and 2, targets 1 and 3; diagonal entries a.
    return 2*a + 10*(0.5-a)

def entropy_term(a):
    entries=[a,0.5-a]*2
    return sum(x*log(x) for x in entries if x)

print("cost at crossed, independent, monotone plans:",*[cost(a) for a in (0,0.25,0.5)])
for eps in (0.5,1,2,4):
    optimum=0.5/(1+exp(-4/eps))
    sampled=min((i/20000 for i in range(10001)),key=lambda a:cost(a)+eps*entropy_term(a))
    print(f"epsilon {eps}: diagonal entry {optimum:.6f}, grid {sampled:.5f}, raw cost {cost(optimum):.6f}")
