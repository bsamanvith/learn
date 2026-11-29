"""Every number in the conditional-probability chapter and its exercises.

Run: python3 sims/conditional_probability.py
"""
from fractions import Fraction as F
import itertools
import numpy as np

rng = np.random.default_rng(1)


def posterior(prev, sens, spec):
    tp, fp = prev * sens, (1 - prev) * (1 - spec)
    return tp / (tp + fp)


print("1. Base rates: prevalence 1/1000, sensitivity = specificity = 0.99")
p = posterior(0.001, 0.99, 0.99)
print(f"  P(D | +) = {p:.4f}; per 100,000 people: {100000*0.001*0.99:.0f} true and {100000*0.999*0.01:.0f} false positives")
odds = (0.001 / 0.999) * 99
print(f"  odds form: prior odds 1:999, LR+ = 99, posterior odds = {odds:.4f} -> {odds/(1+odds):.4f}")
odds2 = odds * 99
print(f"  second independent positive: odds {odds2:.3f} -> P = {odds2/(1+odds2):.4f}")
lrm = 0.01 / 0.99
print(f"  a negative test: LR- = {lrm:.4f}, P(D | -) = {(0.001/0.999*lrm)/(1+0.001/0.999*lrm):.2e}")
for prev in [0.0001, 0.001, 0.01, 0.1, 0.5]:
    print(f"    prevalence {prev}: P(D|+) = {posterior(prev, 0.99, 0.99):.4f}")

print("\n2. Monty Hall by enumeration and simulation")
win_stay = win_switch = 0
N = 200000
car = rng.integers(0, 3, N); pick = rng.integers(0, 3, N)
print(f"  simulated: stay {np.mean(car == pick):.4f}, switch {np.mean(car != pick):.4f}")
# Host who opens a random other door, and it happens to show a goat
opens_goat = 0; sw = 0
for c, k in zip(car[:60000], pick[:60000]):
    others = [d for d in range(3) if d != k]
    h = others[rng.integers(0, 2)]
    if h != c:
        opens_goat += 1
        sw += (c != k)
print(f"  ignorant host who reveals a goat by chance: switch wins {sw/opens_goat:.4f}")

print("\n3. Two children (each B/G equally likely, independent)")
fam = list(itertools.product("BG", repeat=2))
atl = [f for f in fam if "B" in f]
print(f"  P(both boys | at least one boy) = {F(sum(f == ('B','B') for f in atl), len(atl))}")
old = [f for f in fam if f[0] == "B"]
print(f"  P(both boys | older is a boy) = {F(sum(f == ('B','B') for f in old), len(old))}")

print("\n4. Total probability: three machines")
share = [F(1, 2), F(3, 10), F(1, 5)]; rate = [F(1, 100), F(2, 100), F(3, 100)]
pd = sum(s * r for s, r in zip(share, rate))
print(f"  P(defect) = {pd} = {float(pd):.3f}")
for i, (s, r) in enumerate(zip(share, rate)):
    print(f"  P(machine {i+1} | defect) = {s*r/pd} = {float(s*r/pd):.3f}")

print("\n5. Conditionally independent but dependent: a coin that is fair or 0.9-biased, 50/50")
pH = F(1, 2) * F(1, 2) + F(1, 2) * F(9, 10)
pHH = F(1, 2) * F(1, 4) + F(1, 2) * F(81, 100)
print(f"  P(H1) = {pH} = {float(pH)}, P(H1 H2) = {pHH} = {float(pHH)}, P(H1)P(H2) = {float(pH*pH)}")
print(f"  P(H2 | H1) = {pHH/pH} = {float(pHH/pH):.4f}")
print(f"  P(biased | H1) = {F(1,2)*F(9,10)/pH} = {float(F(1,2)*F(9,10)/pH):.4f}")

print("\n6. Independent but conditionally dependent: two fair coins, C = at least one head")
o = list(itertools.product([0, 1], repeat=2))
C = [w for w in o if max(w) == 1]
pA_C = F(sum(w[0] for w in C), len(C))
CB = [w for w in C if w[1] == 1]
print(f"  P(A | C) = {pA_C}, P(A | C, B) = {F(sum(w[0] for w in CB), len(CB))}, P(A | C, not B) = 1")

print("\n7. Pairwise but not mutually independent: A = H1, B = H2, C = {H1 = H2}")
pa = F(1, 2); pabc = F(1, 4)
print(f"  P(A)=P(B)=P(C)=1/2, P(AB)=P(AC)=P(BC)=1/4, P(ABC) = {pabc} vs P(A)P(B)P(C) = {pa**3}")

print("\n8. Simpson's paradox (kidney stones, Charig et al. 1986)")
data = {"A": [(81, 87), (192, 263)], "B": [(234, 270), (55, 80)]}
for t, rows in data.items():
    s = sum(a for a, _ in rows); n = sum(b for _, b in rows)
    print(f"  treatment {t}: small {rows[0][0]}/{rows[0][1]} = {rows[0][0]/rows[0][1]:.3f}, large {rows[1][0]}/{rows[1][1]} = {rows[1][0]/rows[1][1]:.3f}, overall {s}/{n} = {s/n:.3f}")

print("\n9. Exercises")
# CP.1 cards: P(both aces | at least one ace) and P(both aces | ace of spades)
from math import comb
both = comb(4, 2); atleast = comb(52, 2) - comb(48, 2)
print(f"  CP.1 P(two aces | at least one ace) = {F(both, atleast)} = {both/atleast:.4f}")
print(f"       P(two aces | ace of spades) = {F(3, 51)} = {3/51:.4f}")
# CP.2 dice: P(sum 8 | first die even)
ev = [(a, b) for a in range(1, 7) for b in range(1, 7) if a % 2 == 0]
print(f"  CP.2 P(sum = 8 | first even) = {F(sum(a + b == 8 for a, b in ev), len(ev))}; P(sum=8) = {F(5,36)}")
print(f"       P(sum = 7 | first even) = {F(sum(a + b == 7 for a, b in ev), len(ev))}; P(sum=7) = {F(6,36)}")
# CP.4 spam filter: P(spam) = 0.4, word 'free' in 30% spam, 2% ham
ps = 0.4 * 0.3 / (0.4 * 0.3 + 0.6 * 0.02)
print(f"  CP.4 P(spam | 'free') = {ps:.4f}")
# naive Bayes with second word 'winner' in 10% spam, 0.5% ham
o = (0.4 / 0.6) * (0.3 / 0.02) * (0.1 / 0.005)
print(f"       with 'winner' too (naive Bayes): odds {o:.1f}, P = {o/(1+o):.5f}")
# CP.6 Monty Hall with 100 doors: host opens 98 goats
print(f"  CP.6 100 doors: switch wins {F(99, 100)}")
# CP.6 Gambler's ruin-ish: three prisoners -> same as Monty
# CP.7 Polya urn: P(second red | first red) with 1 red 1 blue, add one of drawn colour
print(f"  CP.7 Polya urn: P(R2 | R1) = {F(2,3)}, P(R2) = {F(1,2)*F(2,3)+F(1,2)*F(1,3)}")
# CP.8 Bayes with three hypotheses: box with coins
pri = [F(1, 3)] * 3; lik = [F(1, 1), F(1, 2), F(0, 1)]  # two-headed, fair, two-tailed
post = [a * b for a, b in zip(pri, lik)]; z = sum(post)
print(f"  CP.8 P(two-headed | heads) = {post[0]/z}; P(next heads | heads) = {sum(p_/z*l for p_, l in zip(post, lik))}")
# CP.9 sequential test with 5% prevalence, 2 tests sens .9 spec .9
o = 0.05 / 0.95 * 9 * 9
print(f"  CP.9 two positives (sens=spec=0.9, prev 5%): P = {o/(1+o):.4f}; one positive: {0.05/0.95*9/(1+0.05/0.95*9):.4f}")
# CP.10 birthday-ish conditional: P(at least one six in 4 rolls | at least one roll is even)
outs = list(itertools.product(range(1, 7), repeat=4))
cond = [w for w in outs if any(x % 2 == 0 for x in w)]
print(f"  CP.10 P(some six | some even, 4 rolls) = {F(sum(6 in w for w in cond), len(cond))} = {sum(6 in w for w in cond)/len(cond):.4f}; unconditional {1-(5/6)**4:.4f}")
# CP.12 boy born on Tuesday
fam = [(s1, d1, s2, d2) for s1 in "BG" for d1 in range(7) for s2 in "BG" for d2 in range(7)]
c = [f for f in fam if (f[0] == "B" and f[1] == 2) or (f[2] == "B" and f[3] == 2)]
print(f"  CP.12 P(two boys | a boy born on Tuesday) = {F(sum(f[0]=='B' and f[2]=='B' for f in c), len(c))}")
# CP.14 P(flush | all five cards red)
print(f"  CP.14 P(flush | all red) = {F(2*comb(13,5), comb(26,5))} = {2*comb(13,5)/comb(26,5):.4f}; P(flush) = {4*comb(13,5)/comb(52,5):.5f}")
# CP.15 simulate base-rate sweep for the widget's defaults
print(f"  CP.15 prevalence 1%, sens 0.9, spec 0.95: P(D|+) = {posterior(0.01, 0.9, 0.95):.4f}")
M = 1_000_000
d = rng.random(M) < 0.01
t = np.where(d, rng.random(M) < 0.9, rng.random(M) < 0.05)
print(f"       simulated by filtering {M:,} people: {d[t].mean():.4f} ({t.sum():,} positives)")
