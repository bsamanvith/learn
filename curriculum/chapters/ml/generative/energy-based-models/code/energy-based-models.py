from itertools import product
from math import exp, log

states = list(product((-1, 1), repeat=2))
def stats(j):
    weights = [exp(j * x * y) for x, y in states]
    z = sum(weights)
    mean = sum(w * x * y for w, (x, y) in zip(weights, states)) / z
    return 0.5 * j - log(z), mean

for j in (0.0, 0.3, log(3) / 2):
    h = 1e-5
    finite = (stats(j+h)[0] - stats(j-h)[0]) / (2*h)
    exact = 0.5 - stats(j)[1]
    assert abs(finite-exact) < 1e-8
    print(f"J={j:.3f} model product={stats(j)[1]:.3f} gradient={abs(exact):.3f} (magnitude)")

# J=0.000 model product=0.000 gradient=0.500 (magnitude)
# J=0.300 model product=0.291 gradient=0.209 (magnitude)
# J=0.549 model product=0.500 gradient=0.000 (magnitude)
