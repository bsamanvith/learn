from itertools import product

def mass(stripe, copy):
    p = 0.5
    for left, right in zip(stripe, stripe[1:]):
        p *= copy if left == right else 1 - copy
    return p

for copy in (0.5, 0.8, 0.95):
    stripes = list(product((0, 1), repeat=3))
    total = sum(mass(s, copy) for s in stripes)
    flips = sum(mass(s, copy) * sum(a != b for a, b in zip(s, s[1:]))
                for s in stripes)
    print(f"copy={copy:.2f} sum={total:.3f} P(000)={mass((0,0,0), copy):.3f} flips={flips:.3f}")

# copy=0.50 sum=1.000 P(000)=0.125 flips=1.000
# copy=0.80 sum=1.000 P(000)=0.320 flips=0.400
# copy=0.95 sum=1.000 P(000)=0.451 flips=0.100
