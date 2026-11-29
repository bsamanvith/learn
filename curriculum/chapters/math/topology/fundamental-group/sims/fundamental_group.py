"""The fundamental group and covering spaces: every number in the text, recomputed.

Run: python3 curriculum/chapters/math/topology/fundamental-group/sims/fundamental_group.py
"""

from itertools import permutations, product
from math import factorial, pi, atan2, sin, cos, isclose
import numpy as np

# ---- lifting loops on the circle: the end point of the lift is the degree ----
def lift(theta_of_t, N=20000):
    """Lift t ↦ e^{iθ(t)} through p(s) = e^{2πis}, using only the points on the circle (not θ itself)."""
    s = 0.0; prev = theta_of_t(0)
    pts = [complex(cos(prev), sin(prev))]
    for k in range(1, N + 1):
        th = theta_of_t(k / N); z = complex(cos(th), sin(th))
        d = atan2((z / pts[-1]).imag, (z / pts[-1]).real)   # the small step, in (−π, π]
        s += d / (2 * pi); pts.append(z)
    return s
for n in range(-3, 4):
    for w in (0, 1.2, 3):
        assert isclose(lift(lambda t: 2 * pi * n * t + w * sin(6 * pi * t)), n, abs_tol=1e-9)
print("lift of θ(t) = 2πnt + w·sin 6πt ends at n for n = −3..3 and wobble w = 0, 1.2, 3")

# ---- winding numbers and the fundamental theorem of algebra ----
def winding(f, R, N=20000):
    t = np.linspace(0, 2 * np.pi, N + 1); w = f(R * np.exp(1j * t))
    d = np.angle(w[1:] / w[:-1]); return round(d.sum() / (2 * np.pi), 9)
p = lambda z: z ** 3 - 2 * z + 5
assert winding(p, 10) == 3 and winding(p, 0.1) == 0
r = np.roots([1, 0, -2, 5]); print("roots of z³ − 2z + 5:", np.round(r, 4), "| winding on |z|=10: 3, on |z|=0.1: 0")
print("the winding number jumps near radii", sorted({round(abs(x), 2) for x in r}))

# ---- loops round two punctures as words; winding numbers are exponent sums ----
inv = lambda g: g.swapcase()
def reduce(w):
    st = []
    for g in w:
        if st and st[-1] == inv(g): st.pop()
        else: st.append(g)
    return "".join(st)
assert reduce("abAB") == "abAB" and reduce("aAbB") == "" and reduce("abBA") == ""
expsum = lambda w, x: w.count(x) - w.count(x.upper())
assert expsum("abAB", "a") == 0 and expsum("abAB", "b") == 0
# number of reduced words of length n in the free group on 2 letters: 4·3^(n−1)
for n in range(1, 8):
    cnt = sum(1 for w in product("aAbB", repeat=n) if reduce("".join(w)) == "".join(w))
    assert cnt == 4 * 3 ** (n - 1)
print("reduced words of length n in F₂: 4·3^(n−1), checked n = 1..7")

# ---- the commutator is not trivial: send a ↦ (1 2), b ↦ (2 3) in S₃ ----
def compose(p, q):  # p after q, permutations of {0,1,2} as tuples
    return tuple(p[q[i]] for i in range(len(q)))
def inverse(p):
    r = [0] * len(p)
    for i, x in enumerate(p): r[x] = i
    return tuple(r)
def image(word, A, B):
    g = tuple(range(len(A)))
    for x in word:
        h = {"a": A, "A": inverse(A), "b": B, "B": inverse(B)}[x]
        g = compose(g, h)
    return g
A, B = (1, 0, 2), (0, 2, 1)
c = image("abAB", A, B)
print("a ↦ (1 2), b ↦ (2 3): the commutator a b a⁻¹ b⁻¹ ↦", c, "≠ identity, of order", next(k for k in range(1, 7) if image("abAB" * k, A, B) == (0, 1, 2)))
assert c != (0, 1, 2)
# lifting the commutator loop to the 3-sheeted cover given by this action: starting on sheet 0 it ends on another sheet
def lift_sheet(word, sheet, A, B):
    for x in word:
        h = {"a": A, "A": inverse(A), "b": B, "B": inverse(B)}[x]
        sheet = h[sheet]
    return sheet
print("lift of a b a⁻¹ b⁻¹ to the 3-sheeted cover, starting on each sheet, ends on:", [lift_sheet("abAB", s, A, B) for s in range(3)])
assert any(lift_sheet("abAB", s, A, B) != s for s in range(3))

# ---- subgroups of finite index in F₂ = connected coverings of the figure-eight ----
def transitive_pairs(n):
    cnt = 0
    for P in permutations(range(n)):
        for Q in permutations(range(n)):
            seen, todo = {0}, [0]
            while todo:
                x = todo.pop()
                for y in (P[x], Q[x], P.index(x), Q.index(x)):
                    if y not in seen: seen.add(y); todo.append(y)
            cnt += len(seen) == n
    return cnt
counts = [transitive_pairs(n) // factorial(n - 1) for n in range(1, 5)]
# Hall's recursion for F₂: a_n = n·n! − Σ_{k<n} (n−k)! a_k
a = []
for n in range(1, 6):
    a.append(n * factorial(n) - sum(factorial(n - k) * a[k - 1] for k in range(1, n)))
print("subgroups of index n in F₂ (connected n-sheeted covers of the figure-eight):", counts, "Hall:", a)
assert counts == a[:4] == [1, 3, 13, 71] and a[4] == 461

# ---- the n-fold cover z ↦ zⁿ of the circle and its subgroup nℤ ----
# a loop of degree d lifts to a closed loop in the cover z ↦ zⁿ iff n | d
for n in (2, 3):
    for d in range(-4, 5):
        # the lift of t ↦ e^{2πidt} through z ↦ zⁿ is t ↦ e^{2πidt/n}: closed iff n | d
        closed = abs(np.exp(2j * np.pi * d / n) - 1) < 1e-12
        assert closed == (d % n == 0)
print("z ↦ zⁿ: a loop of degree d lifts to a loop iff n divides d (the subgroup nℤ)")

# ---- Brouwer in dimension 2, in practice: a continuous map of the disc to itself has a fixed point ----
F = lambda z: 0.6 * z * np.exp(0.9j) + 0.3 + 0.2j * np.conj(z) ** 2 / 2
z = 0
for _ in range(200):
    z = F(z)
assert abs(F(z) - z) < 1e-12 and abs(z) < 1
print(f"a map of the closed unit disc into itself: iterating finds its fixed point {z:.6f}")
# the retraction argument: the 'push to the boundary' map would be a retraction D² → S¹; the boundary loop has degree 1
assert winding(lambda w: w, 1) == 1
print("all checks passed")
