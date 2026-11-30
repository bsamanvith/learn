from math import comb

def paired_p(a_wins, b_wins):
    m = a_wins + b_wins
    tail = sum(comb(m, k) for k in range(min(a_wins, b_wins) + 1))
    return min(1, 2 * tail / 2**m)

for a in (5, 8, 9, 10):
    print(a, 10 - a, f"{paired_p(a, 10-a):.6f}")

# 5 5 1.000000
# 8 2 0.109375
# 9 1 0.021484
# 10 0 0.001953
