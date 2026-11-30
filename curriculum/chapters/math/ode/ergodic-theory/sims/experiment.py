"""Time averages of an interval indicator under rational and irrational circle rotations."""
from math import sqrt
for name,angle in [('quarter',0.25),('golden',(sqrt(5)-1)/2)]:
    x=0.02;hits=0
    for n in range(1,4097):
        hits+=x<0.2
        x=(x+angle)%1
        if n in (16,64,256,1024,4096):
            print(f"{name}, n={n}: hits={hits}, mean={hits/n:.6f}")
