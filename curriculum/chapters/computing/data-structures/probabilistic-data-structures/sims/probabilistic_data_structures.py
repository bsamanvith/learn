"""Enumerate a toy filter and all MinHash orders. Run: python3 probabilistic_data_structures.py"""
from fractions import Fraction
from itertools import permutations, product

occupied = {1, 5} | {3, 5}
queries = list(product(range(8), repeat=2))
passed = sum(set(pair) <= occupied for pair in queries)
print("Bloom positives:", passed, "out of", len(queries))
assert Fraction(passed, len(queries)) == Fraction(9, 64)
left, right = {"red", "blue"}, {"blue", "gold"}
orders = list(permutations(sorted(left | right)))
def first(order, group):
    return next(item for item in order if item in group)

matches = sum(first(order, left) == first(order, right) for order in orders)
print("MinHash agreements:", matches, "out of", len(orders))
assert Fraction(matches, len(orders)) == Fraction(1, 3)
