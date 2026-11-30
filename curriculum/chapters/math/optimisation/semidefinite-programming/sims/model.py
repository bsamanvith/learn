"""Compare exact triangle cuts with the Gram relaxation and hyperplane rounding."""
from math import pi, cos, sin
from itertools import product

angles=[0,2*pi/3,4*pi/3]
pairs=[(0,1),(1,2),(2,0)]
def cut(signs):
    return sum(signs[i]!=signs[j] for i,j in pairs)
print("best sign cut:",max(cut(s) for s in product((-1,1),repeat=3)))
print("Gram objective:",sum((1-cos(angles[i]-angles[j]))/2 for i,j in pairs))
for t in (0.25,0.5,1):
    a=[t*x for x in angles]
    rounded=[cut([cos(theta-2*pi*(k+0.37)/12000)>0 for theta in a]) for k in range(12000)]
    expected=sum(min(abs(a[i]-a[j]),2*pi-abs(a[i]-a[j]))/pi for i,j in pairs)
    print(f"spread {t}: sampled cut {sum(rounded)/len(rounded):.4f}, exact {expected:.4f}")
