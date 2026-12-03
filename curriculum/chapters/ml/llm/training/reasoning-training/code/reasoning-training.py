"""Conditional selection of reasoning strategies and a reproducible simulation."""
from random import Random

def retained(prior, count_pass, guess_pass):
    total = prior * count_pass + (1-prior)*guess_pass
    if not total:
        raise ValueError("no traces pass")
    return total, prior*count_pass/total

if __name__ == "__main__":
    prior, count_pass, guess_pass = 0.5, 0.8, 0.2
    total, share = retained(prior,count_pass,guess_pass)
    print("pass rate, share counting after selection, fresh accuracy:",
          total, share, round(share*count_pass+(1-share)*guess_pass, 2))
    rng = Random(17)
    accepted = counts = 0
    for _ in range(100000):
        count = rng.random() < prior
        if rng.random() < (count_pass if count else guess_pass):
            accepted += 1
            counts += count
    print(f"simulation: {counts}/{accepted} = {counts/accepted:.4f}")
    print("net value of thinking:", round(0.04 - 30*0.001, 2))
