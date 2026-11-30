from math import comb

both, only_a, only_b, neither = 5, 1, 3, 3
n = both + only_a + only_b + neither
changed = only_a + only_b
tail = sum(comb(changed,k) for k in range(min(only_a,only_b)+1)) / 2**changed
print(f"A={(both+only_a)/n:.3f}  B={(both+only_b)/n:.3f}")
print(f"paired gain={(only_b-only_a)/n:.3f}  discordant={changed}")
print(f"two-sided exact p={min(1,2*tail):.3f}")

# A=0.500  B=0.667
# paired gain=0.167  discordant=4
# two-sided exact p=0.625
