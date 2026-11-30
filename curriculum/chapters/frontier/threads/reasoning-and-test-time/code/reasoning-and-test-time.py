from math import comb

def majority(n, p):
    return sum(comb(n, k) * p**k * (1-p)**(n-k)
               for k in range(n//2 + 1, n + 1))

p, stuck = 0.6, 0.25
for n in (1, 3, 5, 9, 17):
    oracle = (1-stuck) * (1-(1-p)**n)
    vote = (1-stuck) * majority(n, p)
    marginal = (1-stuck) * p
    naive = 1-(1-marginal)**n
    print(f"n={n:2d}  oracle={oracle:.3f}  vote={vote:.3f}  "
          f"pooled={naive:.3f}")

# n= 1  oracle=0.450  vote=0.450  pooled=0.450
# n= 3  oracle=0.702  vote=0.486  pooled=0.834
# n= 5  oracle=0.742  vote=0.512  pooled=0.950
# n= 9  oracle=0.750  vote=0.550  pooled=0.995
# n=17  oracle=0.750  vote=0.601  pooled=1.000
