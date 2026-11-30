from math import comb

p = 0.1
for n in (5, 10, 20, 40):
    mass = [comb(n,k)*p**k*(1-p)**(n-k) for k in range(n+1)]
    assert abs(sum(mass)-1) < 1e-12
    print(f"batch={n:2d} expected={n*p:.1f} missing={mass[0]:.4f} at most one={sum(mass[:2]):.4f}")

# batch= 5 expected=0.5 missing=0.5905 at most one=0.9185
# batch=10 expected=1.0 missing=0.3487 at most one=0.7361
# batch=20 expected=2.0 missing=0.1216 at most one=0.3917
# batch=40 expected=4.0 missing=0.0148 at most one=0.0805
