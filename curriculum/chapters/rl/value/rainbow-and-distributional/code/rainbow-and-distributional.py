from math import floor

support = (0, 2, 4)
for target in (-1, 0, 1, 2.5, 4, 5):
    pos = min(4, max(0, target)) / 2
    low = floor(pos)
    frac = pos-low
    mass = [0., 0., 0.]
    mass[low] += 1-frac
    mass[min(2,low+1)] += frac
    mean = sum(p*x for p,x in zip(mass,support))
    var = sum(p*(x-mean)**2 for p,x in zip(mass,support))
    print(f"target={target:4.1f}  mass={mass}  mean={mean:.2f}  var={var:.2f}")

# target=-1.0  mass=[1.0, 0.0, 0.0]  mean=0.00  var=0.00
# target= 0.0  mass=[1.0, 0.0, 0.0]  mean=0.00  var=0.00
# target= 1.0  mass=[0.5, 0.5, 0.0]  mean=1.00  var=1.00
# target= 2.5  mass=[0.0, 0.75, 0.25]  mean=2.50  var=0.75
# target= 4.0  mass=[0.0, 0.0, 1.0]  mean=4.00  var=0.00
# target= 5.0  mass=[0.0, 0.0, 1.0]  mean=4.00  var=0.00
