from math import comb

def triangular(n):
    return n*(n+1)//2

candidates = [triangular, lambda n: triangular(n)+n*(n-1)*(n-2),
              lambda n: n*n, lambda n: n]
for limit in (1, 2, 3, 8):
    passed = sum(all(f(n) == sum(range(n+1)) for n in range(limit+1))
                 for f in candidates)
    pass_two = 1 - comb(len(candidates)-passed, 2)/comb(len(candidates), 2)
    print(f"through n={limit} passing={passed}/4 pass@2={pass_two:.3f}")

# through n=1 passing=4/4 pass@2=1.000
# through n=2 passing=2/4 pass@2=0.833
# through n=3 passing=1/4 pass@2=0.500
# through n=8 passing=1/4 pass@2=0.500
