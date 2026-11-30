def score(a, b, coupling):
    return a + b + coupling*a*b

for coupling in (0, 1, 2, 4):
    base, only_a, only_b, both = [score(a,b,coupling)
                                 for a,b in ((0,0),(1,0),(0,1),(1,1))]
    interaction = both-only_a-only_b+base
    recovery = (only_a-base)/(both-base)
    print(f"coupling={coupling} single={only_a} full={both} recovery={recovery:.3f} interaction={interaction}")

# coupling=0 single=1 full=2 recovery=0.500 interaction=0
# coupling=1 single=1 full=3 recovery=0.333 interaction=1
# coupling=2 single=1 full=4 recovery=0.250 interaction=2
# coupling=4 single=1 full=6 recovery=0.167 interaction=4
