"""Compare the active-set simulation with a direct predicate. Run: python3 automata_and_regular_languages.py"""
from itertools import product

def trace(word):
    active = {0}
    yield active
    for bit in word:
        destinations = {0}
        if bit == "0":
            destinations.add(1)
        if bit == "1" and 1 in active:
            destinations.add(2)
        active = destinations
        yield active

count = 0
for length in range(9):
    for letters in product("01", repeat=length):
        word = "".join(letters)
        assert (2 in list(trace(word))[-1]) == word.endswith("01")
        count += 1
print("Inputs checked:", count)
print("101:", list(trace("101")))
