# Limits and continuity

The tour played the ε–δ game, squeezed $\sin x/x$ to $1$, sorted discontinuities into three kinds and ran
bisection. This text gives the definitions precisely, proves the limit laws and the squeeze theorem, shows
that the ε–δ and sequence definitions agree, and proves the intermediate value, extreme value and
uniform continuity theorems from the one axiom that separates $\mathbb R$ from $\mathbb Q$: completeness.

Notation: $f$ is defined on a set $D \subseteq \mathbb R$, and $a$ is a limit point of $D$ (every interval around $a$ contains
points of $D$ other than $a$). A *punctured neighbourhood* of $a$ is $\{x : 0 < |x - a| < \delta\}$.

## 1. Hook: two hundred years without a definition

Newton and Leibniz differentiated by dividing by an "infinitely small" $h$ and then setting it to $0$. It
worked, and nobody could say why it was legitimate. Berkeley called the infinitesimals "the ghosts of
departed quantities". Fourier series, which converge to discontinuous functions, made the confusion
dangerous: Cauchy "proved" in 1821 that a convergent series of continuous functions is continuous, and
Fourier's own series are counterexamples.

The resolution, finished by Weierstrass in the 1860s, is to never mention infinitely small numbers. "$f(x)$
approaches $L$" becomes a statement about ordinary inequalities with two quantifiers. It is the first
place in mathematics where most students meet $\forall\exists$, which is why this chapter leans on
<Ref to="math/proof/logic-and-proof">logic and proof</Ref>.

## 2. Intuition: tolerances and windows

Think of $\varepsilon$ as a tolerance demanded by a customer ("I need $f(x)$ within $\varepsilon$ of $L$") and $\delta$ as a
manufacturing spec ("then keep $x$ within $\delta$ of $a$"). The limit exists when every tolerance, however
tight, can be met by some spec. Tighter tolerance, tighter spec: $\delta$ depends on $\varepsilon$, and usually on $a$.

The definition is deliberately blind to $f(a)$. The difference quotient $(f(a + h) - f(a))/h$ is undefined at
$h = 0$, so a definition that needed the value at the point would be useless for derivatives. Continuity
is the separate, stronger statement that the value is where the function was heading.

What can go wrong: a jump (left and right heading to different places), oscillation (heading nowhere),
or blowing up (heading to $\pm\infty$, which is not a real number). In each case a single tolerance
$\varepsilon$ defeats every $\delta$.

## 3. Definition

**Limit.** $\lim_{x\to a}f(x) = L$ if for every $\varepsilon > 0$ there is a $\delta > 0$ such that $|f(x) - L| < \varepsilon$ for all $x \in D$ with
$0 < |x - a| < \delta$.

**One-sided limits.** $\lim_{x\to a^+}f(x) = L$ uses only $x$ with $a < x < a + \delta$, and similarly from the left. The two-sided
limit exists iff both one-sided limits exist and agree.

**Limits at infinity and infinite limits.** $\lim_{x\to\infty}f(x) = L$ if for every $\varepsilon > 0$ there is $M$ with $|f(x) - L| < \varepsilon$
for $x > M$. $\lim_{x\to a}f(x) = \infty$ if for every $M$ there is $\delta > 0$ with $f(x) > M$ for $0 < |x - a| < \delta$.

**Continuity.** $f$ is continuous at $a \in D$ if for every $\varepsilon > 0$ there is a $\delta > 0$ with $|f(x) - f(a)| < \varepsilon$ whenever $x \in D$
and $|x - a| < \delta$. It is continuous on $D$ if it is continuous at every point of $D$.

**Uniform continuity.** $f$ is uniformly continuous on $D$ if for every $\varepsilon > 0$ there is a $\delta > 0$ with $|f(x) - f(y)| < \varepsilon$
for *all* $x, y \in D$ with $|x - y| < \delta$. The $\delta$ may depend on $\varepsilon$ but not on the point.

**Completeness.** Every nonempty set of reals that is bounded above has a least upper bound (supremum). This
is an axiom about $\mathbb R$, and it is false in $\mathbb Q$: $\{q \in \mathbb Q : q^2 < 2\}$ has no rational supremum.

## 4. Worked examples

### (a) A polynomial: $\lim_{x\to2}x^2 = 4$

*Scratch work.* $|x^2 - 4| = |x - 2|\,|x + 2|$. The factor $|x - 2|$ is what we control; the other must be bounded.
If we insist on $|x - 2| < 1$, then $1 < x < 3$ and $|x + 2| < 5$.

*Proof.* Given $\varepsilon > 0$, let $\delta = \min(1, \varepsilon/5)$. If $0 < |x - 2| < \delta$ then $|x + 2| < 5$ and $|x^2 - 4| < 5\delta \le \varepsilon$. ∎

At $\varepsilon = 0.5, 0.1, 0.01$ this gives $\delta = 0.1, 0.02, 0.002$. The largest $\delta$ that works is $\min(\sqrt{4 + \varepsilon} - 2, 2 - \sqrt{4 - \varepsilon})$,
which is $0.1213$, $0.02485$, $0.0025$. A proof never needs the best $\delta$, only a valid one.

### (b) A quotient: $\lim_{x\to3}1/x = 1/3$

$|1/x - 1/3| = |x - 3|/(3|x|)$. If $|x - 3| < 1$ then $|x| > 2$, so this is less than $|x - 3|/6$. Take $\delta = \min(1, 6\varepsilon)$. At
$\varepsilon = 0.1$: $\delta = 0.6$ (the largest is $0.692$).

### (c) A square root: $\lim_{x\to4}\sqrt x = 2$

Rationalise: $|\sqrt x - 2| = \frac{|x - 4|}{\sqrt x + 2} \le \frac{|x - 4|}2$. So $\delta = 2\varepsilon$ works for every $\varepsilon$ (with $x \ge 0$).

### (d) Squeezing: $\sin x/x \to 1$ and $x\sin(1/x) \to 0$

For $0 < x < \pi/2$, in the unit circle the triangle with vertices $0$, $(1, 0)$, $(\cos x, \sin x)$ has area $\tfrac12\sin x$; the sector
has area $\tfrac x2$; the triangle $0$, $(1, 0)$, $(1, \tan x)$ has area $\tfrac12\tan x$. They are nested, so $\sin x < x < \tan x$, which
rearranges to $\cos x < \frac{\sin x}x < 1$. Both functions are even, so this holds for $0 < |x| < \pi/2$. Since $\cos x \to 1$ the squeeze
gives $\sin x/x \to 1$. (The hook's numbers fit $1 - x^2/6$: $0.99833$ at $x = 0.1$.)

For $x\sin(1/x)$: $|x\sin(1/x)| \le |x|$, so $\delta = \varepsilon$ works directly.

### (e) No limit: the step and $\sin(1/x)$

*The step.* Suppose $H(x) \to L$ at $0$. Take $\varepsilon = \tfrac12$. Any punctured window contains some $x < 0$ (with $H = 0$) and
some $x > 0$ (with $H = 1$), so we would need $|L| < \tfrac12$ and $|1 - L| < \tfrac12$, which is impossible.

*$\sin(1/x)$.* $x_k = 1/(2\pi k + \pi/2) \to 0$ with $\sin(1/x_k) = 1$, and $y_k = 1/(2\pi k - \pi/2) \to 0$ with $\sin(1/y_k) = -1$. By Theorem 4
below, a limit would have to equal both $1$ and $-1$.

## 5. Faded example

Prove $\lim_{x\to1}(x^2 + x) = 2$.

1. Factor: $x^2 + x - 2 = (x - 1)(\ \_\_\ )$.
2. If $|x - 1| < 1$, bound the other factor: $|\ \_\_\ | < \ \_\_$.
3. So $\delta = \min(1, \ \_\_)$ works.
4. At $\varepsilon = 0.03$, $\delta = \ \_\_$.

<details><summary>Check</summary>

1. $x + 2$.
2. $0 < x < 2$, so $|x + 2| < 4$.
3. $\varepsilon/4$.
4. $0.0075$ (the largest valid $\delta$ is $0.00997$).
</details>

## 6. Quick checks

1. Does the value $f(a)$ affect $\lim_{x\to a}f(x)$?
2. State the squeeze theorem.
3. Name the three kinds of discontinuity, with an example of each.
4. Why does $x^2 - 2$ show that the intermediate value theorem needs completeness?

<details><summary>Answers</summary>

1. No. The definition only looks at $0 < |x - a| < \delta$.
2. If $g \le f \le h$ on a punctured neighbourhood of $a$ and $g, h \to L$, then $f \to L$.
3. Removable ($\frac{x^2 - 1}{x - 1}$ at $1$), jump (the step at $0$), essential ($\sin(1/x)$ at $0$).
4. On $\mathbb Q \cap [1, 2]$ it goes from $-1$ to $2$ without ever being $0$, because $\sqrt2$ is irrational.
</details>

## 7. Theory

**Theorem 1 (uniqueness).** A function has at most one limit at $a$.

*Proof.* If $f \to L$ and $f \to M$ with $L \ne M$, take $\varepsilon = |L - M|/2$ and the smaller of the two $\delta$s. Any $x$ in the punctured
window satisfies $|L - M| \le |L - f(x)| + |f(x) - M| < 2\varepsilon = |L - M|$, a contradiction. ∎

**Theorem 2 (limit laws).** If $f \to L$ and $g \to M$ at $a$, then (i) $f + g \to L + M$, (ii) $fg \to LM$, (iii) $1/g \to 1/M$ if $M \ne 0$, and
hence $f/g \to L/M$.

*Proof.* (i) Given $\varepsilon$, choose $\delta_1, \delta_2$ with $|f - L| < \varepsilon/2$ and $|g - M| < \varepsilon/2$, and let $\delta = \min(\delta_1, \delta_2)$. The triangle
inequality finishes it.
(ii) $|fg - LM| = |f(g - M) + M(f - L)| \le |f|\,|g - M| + |M|\,|f - L|$. With $\varepsilon = 1$, $|f| < |L| + 1$ near $a$. Now make $|g - M| < \frac{\varepsilon}{2(|L| + 1)}$
and $|f - L| < \frac{\varepsilon}{2(|M| + 1)}$.
(iii) Near $a$, $|g - M| < |M|/2$, so $|g| > |M|/2$. Then $|1/g - 1/M| = \frac{|g - M|}{|g|\,|M|} < \frac{2|g - M|}{M^2}$, which is made less than $\varepsilon$
by $|g - M| < \varepsilon M^2/2$. ∎

**Theorem 3 (squeeze).** If $g \le f \le h$ on a punctured neighbourhood of $a$ and $g, h \to L$, then $f \to L$.

*Proof.* Given $\varepsilon$, near $a$ both $L - \varepsilon < g$ and $h < L + \varepsilon$, so $L - \varepsilon < g \le f \le h < L + \varepsilon$. ∎

**Theorem 4 (sequential characterisation).** $\lim_{x\to a}f(x) = L$ iff $f(x_n) \to L$ for every sequence $x_n \to a$ with $x_n \ne a$.

*Proof.* (⇒) Given $\varepsilon$, take $\delta$ from the definition, then $N$ with $0 < |x_n - a| < \delta$ for $n \ge N$; then $|f(x_n) - L| < \varepsilon$.
(⇐) Suppose the limit is not $L$. Negating the definition, there is $\varepsilon > 0$ such that for every $\delta = 1/n$ some $x_n$ has
$0 < |x_n - a| < 1/n$ and $|f(x_n) - L| \ge \varepsilon$. Then $x_n \to a$ but $f(x_n) \not\to L$. ∎

The (⇐) direction is a template worth memorising: negate, then let $\delta = 1/n$ to manufacture a sequence.

**Theorem 5 (composition).** If $g$ is continuous at $a$ and $f$ is continuous at $g(a)$, then $f \circ g$ is continuous at $a$.

*Proof.* Given $\varepsilon$, pick $\eta$ with $|f(y) - f(g(a))| < \varepsilon$ for $|y - g(a)| < \eta$, then $\delta$ with $|g(x) - g(a)| < \eta$ for $|x - a| < \delta$. ∎

With Theorem 2 this makes polynomials, rational functions (off their poles), and anything built from
$\exp$, $\sin$ and friends by these operations continuous.

**Theorem 6 (intermediate value theorem).** If $f$ is continuous on $[a, b]$ and $f(a) < y < f(b)$, there is $c \in (a, b)$ with $f(c) = y$.

*Proof.* Replace $f$ by $f - y$ so that $f(a) < 0 < f(b)$. Let $A = \{x \in [a, b] : f(x) < 0\}$. It is nonempty ($a \in A$) and bounded
by $b$, so by completeness $c = \sup A$ exists. If $f(c) < 0$, continuity keeps $f < 0$ on $[c, c + \delta)$, so $c$ is not an upper
bound of $A$. If $f(c) > 0$, continuity keeps $f > 0$ on $(c - \delta, c]$, so $c - \delta$ is a smaller upper bound. Hence $f(c) = 0$. ∎

**Bisection** is the constructive version: keep halving the interval and keep the half with a sign change.
After $n$ steps the root is located to within $(b - a)2^{-n}$, so $20$ steps give six decimal places, and the
nested intervals shrink to a point by completeness (the nested interval property).

**Theorem 7 (Bolzano–Weierstrass).** Every bounded sequence has a convergent subsequence.

*Proof.* Bisect an interval containing the sequence; one half contains infinitely many terms. Repeat. The
nested halves shrink to a point $c$, and choosing one term from each half, with increasing indices, gives a
subsequence converging to $c$. ∎

**Theorem 8 (extreme value theorem).** A continuous $f$ on $[a, b]$ is bounded and attains its supremum and infimum.

*Proof.* If $f$ were unbounded, pick $x_n$ with $|f(x_n)| > n$. By Theorem 7 a subsequence converges to some $c \in [a, b]$
(closedness keeps $c$ in the interval), and continuity gives $f(x_{n_k}) \to f(c)$, contradicting $|f(x_{n_k})| \to \infty$. So $M = \sup f$
is finite. Pick $x_n$ with $f(x_n) > M - 1/n$; a subsequence converges to $c$, and $f(c) = \lim f(x_{n_k}) = M$. ∎

Both hypotheses matter. On $(0, 1]$, $1/x$ is continuous and unbounded. On $(0, 1)$, $f(x) = x$ is bounded with
supremum $1$ but never attains it.

**Theorem 9 (Heine–Cantor).** A continuous function on $[a, b]$ is uniformly continuous.

*Proof.* If not, there is $\varepsilon > 0$ and, for each $n$, points with $|x_n - y_n| < 1/n$ but $|f(x_n) - f(y_n)| \ge \varepsilon$. By Theorem 7,
$x_{n_k} \to c$, and then $y_{n_k} \to c$ too. Continuity at $c$ gives $f(x_{n_k}) - f(y_{n_k}) \to 0$, a contradiction. ∎

Uniform continuity is what the [integrals](/math/calculus/integrals/) chapter needs: it lets one mesh size make
every Riemann sum accurate at once. $1/x$ on $(0, 1]$ and $x^2$ on $\mathbb R$ are continuous but not uniformly so.

### Going deeper

- **Topology.** Replace intervals by open sets: $f$ is continuous iff the preimage of every open set is open.
  The proofs of Theorems 8 and 9 use only that $[a, b]$ is *compact* (every sequence has a convergent
  subsequence), and generalise word for word to compact metric spaces (Rudin, ch. 4).
- **Constructing $\mathbb R$.** Dedekind cuts or Cauchy sequences of rationals build a field in which
  completeness holds. Every theorem in §7 after Theorem 5 fails over $\mathbb Q$.
- **Pathologies.** Thomae's function is continuous exactly at the irrationals; by the Baire category
  theorem, no function is continuous exactly at the rationals. Weierstrass's function
  $\sum a^n\cos(b^n\pi x)$ is continuous everywhere and differentiable nowhere.
- **Lipschitz continuity**, $|f(x) - f(y)| \le K|x - y|$, is the quantitative version used throughout optimisation
  and in the existence theorem for ODEs. A Lipschitz function is uniformly continuous with $\delta = \varepsilon/K$.

## 8. Pitfalls

- **Plugging in.** $\lim_{x\to a}f(x) = f(a)$ is the *definition of continuity*, not a rule. It works for continuous
  functions and fails for every interesting limit, which is always $0/0$ or similar.
- **Quantifier order.** "$\exists\delta\ \forall\varepsilon$" would demand one window for all tolerances, which forces $f$ to equal $L$
  near $a$. The order $\forall\varepsilon\ \exists\delta$ lets $\delta$ depend on $\varepsilon$.
- **Choosing $\delta$ in terms of $x$.** $\delta$ may depend on $\varepsilon$ and $a$, never on $x$: it has to be fixed before $x$ is chosen.
- **Checking a few sequences.** Theorem 4 needs *every* sequence. $f(1/n) \to 0$ for $f(x) = \sin(\pi/x)$, but the limit
  at $0$ does not exist.
- **Intermediate values without continuity.** A sign change of $1/(x - 1.3)$ on $[1, 2]$ does not give a root, and
  bisection will happily converge to the pole.

## 9. Simulation

[`sims/limits.py`](/math/calculus/limits-and-continuity/sims/limits/) computes the largest working $\delta$ for each worked example on a fine
grid and compares it with the $\delta$ from the proof, checks the squeeze examples, runs bisection on
$x^3 - x - 2$, $\cos x - x$ and the pole $1/(x - 1.3)$, and evaluates Thomae's function at a few fractions.

## 12. Connections

- **← <Ref to="math/proof/logic-and-proof">logic and proof</Ref>:** quantifiers, negation, and proof by contradiction, all used in §7.
- **→ [derivatives](/math/calculus/derivatives/):** a derivative is the limit of a difference quotient, and the limit laws give the product and chain rules.
- **→ [sequences and series](/math/calculus/sequences-and-series/):** the same definition with $n \to \infty$, and the same completeness axiom.
- **→ [integrals](/math/calculus/integrals/):** uniform continuity (Theorem 9) is why continuous functions are integrable.
- **→ [real analysis](/math/calculus/real-analysis/):** compactness, metric spaces and uniform convergence.

## Further reading

- Spivak, *Calculus*, ch. 5–8: limits, continuity, and the three hard theorems, with superb problems.
- Abbott, *Understanding Analysis*, ch. 1 and 4: completeness first, then continuity and compactness.
- Rudin, *Principles of Mathematical Analysis*, ch. 4: continuity in metric spaces.
- 3Blue1Brown, *Essence of Calculus*, ch. 7: limits and the ε–δ game, animated.
