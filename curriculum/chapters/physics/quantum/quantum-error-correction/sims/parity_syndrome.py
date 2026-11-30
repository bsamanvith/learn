"""Enumerate independent bit errors, measure parity syndromes and recover a codeword."""
from itertools import product
import numpy as np

word = np.zeros(8,complex)
word[0], word[-1] = np.sqrt(0.4), 1j*np.sqrt(0.6)
for p in (0., 0.1, 0.25, 0.5):
    failure = 0.
    for mask in product((0,1),repeat=3):
        a,b,c = mask
        label = 4*a+2*b+c
        perm = np.arange(8) ^ label
        damaged = word[perm]
        parity = (a^b,b^c)
        fix = {(0,0):0,(1,0):4,(1,1):2,(0,1):1}[parity]
        restored = damaged[np.arange(8) ^ fix]
        n = sum(mask)
        assert np.allclose(restored, word if n<=1 else word[::-1])
        failure += (n>=2)*p**n*(1-p)**(3-n)
    assert np.isclose(failure, 3*p**2 - 2*p**3)
    print(f"physical flip={p:.2f} logical flip={failure:.5f}")
