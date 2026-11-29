# Polynomials and rational functions

The tour factored a cubic from one root, divided polynomials, dragged roots to shape a graph, divided
polynomials to get rational functions with poles and asymptotes, and put polynomials through points until
they misbehaved. This text proves division with remainder, the factor and remainder theorems, the bound of
$n$ roots, the rational root theorem, the end-behaviour and turning-point facts, the asymptote rules, and
existence and uniqueness of the interpolating polynomial, with the error formula that explains Runge's
phenomenon.

Notation: $\mathbb R[x]$ is the set of polynomials with real coefficients. For $p = \sum_{k=0}^na_kx^k$ with $a_n \ne 0$, $\deg p = n$ and $a_n$ is the leading coefficient; $\deg0 = -\infty$.

## 1. Hook: why polynomials

A computer can add and multiply, and nothing else, quickly. Every value of $\sin$, $\exp$ or $\log$ your laptop prints was computed by evaluating a polynomial (or a ratio of two) cleverly chosen to be accurate on some interval. Polynomials are the functions you can actually compute, and much of numerical mathematics is about choosing the right one.

They're also the simplest functions whose behaviour is completely controlled by a finite list of numbers: the coefficients, or equivalently the leading coefficient and the roots. Knowing the roots tells you where the graph crosses, how it bends and how it ends. And they are the first example of a theme that runs through machine learning: give a model enough parameters and it can fit any finite data exactly, which is not the same as learning the rule behind it.

## 2. Intuition: roots, ends and bends

**Roots are factors.** If $p(a) = 0$ you can pull out a factor $x - a$, just as a number divisible by 7 has a factor 7. Each root found lowers the degree by one, so a degree-$n$ polynomial runs out of roots after $n$.

**Ends follow the leading term.** For $|x|$ large, $a_nx^n$ is much bigger than everything else ($x^3$ beats $100x^2$ once $x > 100$). So the graph's far ends look like $a_nx^n$: a cup for even $n$, an S for odd $n$, flipped if $a_n < 0$.

**Multiplicity is how the graph meets the axis.** Near a root $a$ of multiplicity $m$, $p(x) \approx c(x - a)^m$ with $c \ne 0$: a straight crossing for $m = 1$, a touch-and-turn like a parabola for $m = 2$, a flattened crossing like $x^3$ for $m = 3$.

**Rational functions blow up where the denominator vanishes.** Near a simple pole $a$, $r(x) \approx \frac c{x - a}$, which runs to $+\infty$ on one side and $-\infty$ on the other. Far away, long division splits $r$ into a polynomial (the asymptote) plus a proper fraction that tends to zero.

**Interpolation has as many unknowns as equations.** A polynomial of degree $\le n$ has $n + 1$ coefficients; asking it to pass through $n + 1$ points gives $n + 1$ linear equations. They always have exactly one solution, because two different polynomials of degree $\le n$ can't agree at $n + 1$ points (their difference would have too many roots).

## 3. Definition

**Polynomial.** $p(x) = a_nx^n + \cdots + a_1x + a_0$ with real (or complex) coefficients. Polynomials are added and multiplied as expressions; $\deg(pq) = \deg p + \deg q$ for nonzero $p, q$ (the leading coefficients multiply to something nonzero).

**Root, multiplicity.** $a$ is a *root* of $p$ if $p(a) = 0$. It has *multiplicity* $m$ if $(x - a)^m$ divides $p$ but $(x - a)^{m+1}$ doesn't.

**Divides.** $d \mid p$ if $p = dq$ for some polynomial $q$.

**Rational function.** $r = \frac pq$ with $q \ne 0$, defined where $q(x) \ne 0$. Write it in *lowest terms* by cancelling common factors. A *pole* is a root of the denominator in lowest terms. A *hole* is a point where the original denominator vanishes but the lowest-terms one doesn't.

**Asymptotes.** $x = a$ is a *vertical asymptote* if $|r(x)| \to \infty$ as $x \to a$ from at least one side. A line $y = mx + c$ is an *asymptote at infinity* if $r(x) - (mx + c) \to 0$ as $x \to \infty$ or $x \to -\infty$; it's horizontal if $m = 0$ and slant otherwise.

**Interpolating polynomial.** Given nodes $x_0, \dots, x_n$ (distinct) and values $y_0, \dots, y_n$, a polynomial $P$ with $\deg P \le n$ and $P(x_i) = y_i$ for all $i$.

## 4. Worked examples

### (a) Factor and remainder

$p(x) = x^3 - 6x^2 + 11x - 6$ has $p(1) = 0$. Synthetic division by $x - 1$ (bring down $1$; $1\cdot1 - 6 = -5$; $-5\cdot1 + 11 = 6$; $6\cdot1 - 6 = 0$) gives $x^2 - 5x + 6$ with remainder $0$, so $p = (x - 1)(x - 2)(x - 3)$. Its roots $1, 2, 3$ have sum $6$, pairwise products summing to $11$ and product $6$: Vieta's formulas for a cubic.

$x^4 - 3x^2 + x - 5$ at $x = 2$ is $16 - 12 + 2 - 5 = 1$, which is its remainder on division by $x - 2$. And $x^{100} + 1$ leaves remainder $2$ on division by $x + 1$.

### (b) Long division

$2x^3 + 3x^2 - x + 5 = (x^2 + 1)(2x + 3) + (-3x + 2)$, so $\frac{2x^3 + 3x^2 - x + 5}{x^2 + 1} = 2x + 3 + \frac{-3x + 2}{x^2 + 1}$, with slant asymptote $y = 2x + 3$ and no poles (since $x^2 + 1 > 0$).

### (c) Rational roots

For $2x^3 - 3x^2 - 3x + 2$ the candidates are $\pm1, \pm2, \pm\frac12$. Testing gives the roots $2$, $-1$, $\frac12$, so it's $(x - 2)(x + 1)(2x - 1)$.

### (d) Turning points

$x^3 - 3x$ has roots $0, \pm\sqrt3$ and turning points at $x = \pm1$ (where its slope $3x^2 - 3$ vanishes), with values $2$ and $-2$. The tour's default cubic $(x + 2)(x - 0.5)(x - 2.5) = x^3 - x^2 - 4.75x + 2.5$ has roots summing to $1$ and multiplying to $-2.5$.

### (e) Rational functions

| $r(x)$ | poles | holes | asymptote at $\pm\infty$ |
|---|---|---|---|
| $\frac{(x + 2)(x - 1)}x = x + 1 - \frac2x$ | $0$ | none | $y = x + 1$ (slant) |
| $\frac{2x^2 + 1}{x^2 - 4}$ | $\pm2$ | none | $y = 2$ |
| $\frac{x^2 - 1}{x - 1}$ | none | $x = 1$ | (it's $x + 1$ with a hole at $(1, 2)$) |
| $\frac{x}{x^2 + 1}$ | none | none | $y = 0$ |

At $x = 100$, $\frac{(x + 2)(x - 1)}x - (x + 1) = -0.02 = -\frac2{100}$; at $x = 1000$, $\frac{2x^2 + 1}{x^2 - 4} = 2.000009$.

### (f) Interpolation and Runge

Through $(0, 1), (1, 3), (2, 7)$: write $P = a + bx + cx^2$; then $a = 1$, $a + b + c = 3$, $a + 2b + 4c = 7$, so $b = c = 1$ and $P = x^2 + x + 1$.

Interpolating $f(x) = \frac1{1 + 25x^2}$ on $[-1, 1]$:

| nodes $n$ | 5 | 9 | 11 | 15 | 21 |
|---|---|---|---|---|---|
| equally spaced, max error | $0.438$ | $1.05$ | $1.92$ | $7.19$ | $59.8$ |
| Chebyshev, max error | $0.402$ | $0.171$ | $0.109$ | $0.047$ | $0.015$ |

## 5. Faded example

Find all roots of $p(x) = x^3 + x^2 - 10x + 8$.

1. Candidates from the rational root theorem: $\pm\underline{\quad}$.
2. $p(1) = \underline{\quad}$, so divide by $x - 1$: $p = (x - 1)(x^2 + \underline{\quad}x - \underline{\quad})$.
3. Factor the quadratic.

<details><summary>Check</summary>

1. Divisors of 8: $\pm1, \pm2, \pm4, \pm8$.
2. $p(1) = 1 + 1 - 10 + 8 = 0$. Synthetic division: $1, 2, -8, 0$, so $p = (x - 1)(x^2 + 2x - 8)$.
3. $x^2 + 2x - 8 = (x + 4)(x - 2)$. Roots $1, 2, -4$; they sum to $-1$ (the negative of the $x^2$ coefficient) and multiply to $-8$.
</details>

## 6. Quick checks

1. What's the degree of $(x^2 + 1)^3(x - 2)$?
2. Can a degree-4 polynomial have exactly 3 distinct real roots?
3. What is the horizontal asymptote of $\frac{3x - 1}{x + 5}$?
4. How many polynomials of degree $\le 2$ pass through $(1, 0), (2, 0), (3, 0)$?

<details><summary>Answers</summary>

1. $7$.
2. Yes, with one root double: $(x - 1)^2(x - 2)(x - 3)$.
3. $y = 3$.
4. One: the zero polynomial. (A nonzero one of degree $\le 2$ has at most 2 roots.)
</details>

## 7. Theory

**Theorem 1 (division with remainder).** For $p, d \in \mathbb R[x]$ with $d \ne 0$ there are unique $q, r$ with $p = dq + r$ and $\deg r < \deg d$.

*Proof.* Existence, by induction on $\deg p$. If $\deg p < \deg d$ take $q = 0$, $r = p$. Otherwise let $p$ have leading term $a x^n$ and $d$ have leading term $b x^m$, $n \ge m$. Then $p_1 = p - \frac abx^{n-m}d$ has $\deg p_1 < n$, so by induction $p_1 = dq_1 + r$ with $\deg r < \deg d$, and $p = d\left(q_1 + \frac abx^{n-m}\right) + r$. Uniqueness: if $dq + r = dq' + r'$ then $d(q - q') = r' - r$. If $q \ne q'$ the left side has degree $\ge \deg d$ and the right side less. So $q = q'$ and $r = r'$. $\square$

This is the long-division algorithm. It works over any field (the step divides by $b$), but not over $\mathbb Z$: $x^2$ divided by $2x$ needs the coefficient $\frac12$.

**Theorem 2 (remainder and factor theorems).** The remainder of $p$ on division by $x - a$ is $p(a)$. Hence $x - a$ divides $p$ iff $p(a) = 0$.

*Proof.* $p = (x - a)q + r$ with $\deg r < 1$, so $r$ is a constant. Put $x = a$: $p(a) = r$. $\square$

**Theorem 3 (at most $n$ roots).** A nonzero polynomial of degree $n$ has at most $n$ roots, even counted with multiplicity.

*Proof.* Induction on $n$. Degree $0$: a nonzero constant has no roots. If $\deg p = n \ge 1$ and $p(a) = 0$, then $p = (x - a)q$ with $\deg q = n - 1$. Any other root $b \ne a$ has $0 = (b - a)q(b)$, so $q(b) = 0$ (no zero divisors in $\mathbb R$). By induction $q$ has at most $n - 1$ roots with multiplicity, so $p$ has at most $n$. $\square$

**Corollary 4 (identity of polynomials).** If two polynomials of degree $\le n$ agree at $n + 1$ points, they are equal (coefficient by coefficient). In particular a polynomial that is zero for every real $x$ has all coefficients zero.

*Proof.* Their difference has degree $\le n$ and $n + 1$ roots, so it's the zero polynomial. $\square$

That's why "polynomial identities" can be checked by comparing coefficients, and why $p(x) = p(-x)$ for all $x$ forces $p$ to have only even powers.

**Theorem 5 (rational root theorem).** If $p(x) = a_nx^n + \cdots + a_0$ has integer coefficients and a rational root $\frac rs$ in lowest terms, then $r \mid a_0$ and $s \mid a_n$.

*Proof.* Multiply $p(r/s) = 0$ by $s^n$: $a_nr^n + a_{n-1}r^{n-1}s + \cdots + a_0s^n = 0$. Every term but the last is divisible by $r$, so $r \mid a_0s^n$; since $\gcd(r, s) = 1$, $r \mid a_0$. Likewise every term but the first is divisible by $s$, so $s \mid a_n$. $\square$

With $a_n = 1$ every rational root is an integer. Applied to $x^2 - 2$, the only candidates are $\pm1, \pm2$, none of which work, which is yet another proof that $\sqrt2$ is irrational.

**Theorem 6 (end behaviour).** If $\deg p = n \ge 1$ with leading coefficient $a_n$, then $\frac{p(x)}{a_nx^n} \to 1$ as $|x| \to \infty$. So $p(x) \to +\infty$ as $x \to +\infty$ when $a_n > 0$, and as $x \to -\infty$, $p(x)$ has the sign of $(-1)^na_n$.

*Proof.* $\frac{p(x)}{a_nx^n} = 1 + \frac{a_{n-1}}{a_n}\frac1x + \cdots + \frac{a_0}{a_n}\frac1{x^n}$, and each term after the $1$ tends to $0$. $\square$

*Root bound.* If $|x| > 1 + \max_{k<n}\left|\frac{a_k}{a_n}\right| = 1 + M$, then $\left|\sum_{k<n}\frac{a_k}{a_n}x^k\right| \le M\frac{|x|^n - 1}{|x| - 1} < |x|^n$, so $p(x) \ne 0$. All roots lie in $|x| \le 1 + M$ (Cauchy's bound): for $x^3 - 6x^2 + 11x - 6$ that's $12$.

**Theorem 7 (turning points).** A polynomial of degree $n \ge 1$ has at most $n - 1$ turning points (local maxima or minima), and odd-degree polynomials have at least one real root.

*Proof.* A turning point of a differentiable function is a root of its derivative (proved in <a href="/math/calculus/derivatives/">derivatives</a>), and $p'$ has degree $n - 1$, so at most $n - 1$ roots by Theorem 3. For odd $n$, Theorem 6 says $p$ takes both signs, and by the intermediate value theorem it has a root. $\square$

*Multiplicity and crossing.* If $p = (x - a)^mq$ with $q(a) \ne 0$, then near $a$, $q$ keeps the sign of $q(a)$ (continuity), so $p$ has the sign of $(x - a)^m q(a)$: it changes sign at $a$ iff $m$ is odd.

**Theorem 8 (asymptotes of rational functions).** Let $r = p/q$ in lowest terms, and $p = qs + t$ with $\deg t < \deg q$ (Theorem 1). Then:
1. $r$ has a vertical asymptote at each root of $q$;
2. $r(x) - s(x) = \frac{t(x)}{q(x)} \to 0$ as $|x| \to \infty$. So $r$ approaches $y = 0$ if $\deg p < \deg q$; the constant $\frac{a_n}{b_n}$ if the degrees are equal; and the line $s(x)$ if $\deg p = \deg q + 1$.

*Proof.* (1) At a root $a$ of $q$, $p(a) \ne 0$ (lowest terms and Theorem 2), so $|r(x)| = \frac{|p(x)|}{|q(x)|}$ with numerator near $|p(a)| > 0$ and denominator tending to $0$. (2) By Theorem 6, $\frac{t(x)}{q(x)}$ behaves like $\frac{c}{x^{\deg q - \deg t}}$ with a positive power, which tends to $0$. $\square$

**Theorem 9 (Lagrange interpolation).** For distinct nodes $x_0, \dots, x_n$ and any values $y_0, \dots, y_n$ there is exactly one polynomial $P$ of degree $\le n$ with $P(x_i) = y_i$, namely
$$P(x) = \sum_{i=0}^ny_i\ell_i(x), \qquad \ell_i(x) = \prod_{j\ne i}\frac{x - x_j}{x_i - x_j}.$$

*Proof.* Each $\ell_i$ has degree $n$, with $\ell_i(x_i) = 1$ and $\ell_i(x_j) = 0$ for $j \ne i$. So $P(x_k) = y_k$. Uniqueness is Corollary 4. $\square$

In matrix language, the coefficients solve $Va = y$ with the Vandermonde matrix $V_{ij} = x_i^j$, and Theorem 9 says $V$ is invertible; indeed $\det V = \prod_{i<j}(x_j - x_i) \ne 0$ (for nodes $0, 1, 2, 4$ it's $48$).

### Going deeper

**The interpolation error.** If $f$ has $n + 1$ continuous derivatives and $P$ interpolates it at $x_0, \dots, x_n$ in $[a, b]$, then for each $x$ there's a $\xi \in [a, b]$ with
$$f(x) - P(x) = \frac{f^{(n+1)}(\xi)}{(n + 1)!}\prod_{i=0}^n(x - x_i).$$
(Proof: for fixed $x$ not a node, the function $g(t) = f(t) - P(t) - K\prod(t - x_i)$, with $K$ chosen so $g(x) = 0$, has $n + 2$ roots; apply Rolle's theorem $n + 1$ times to get a root $\xi$ of $g^{(n+1)} = f^{(n+1)} - (n + 1)!K$.) Two things fight: the derivatives of Runge's function grow like $(n + 1)!\,5^{n+1}$, and the node polynomial $\prod(x - x_i)$ is huge near the ends when the nodes are equally spaced. Chebyshev nodes $x_i = \cos\frac{(2i + 1)\pi}{2n + 2}$ minimise $\max_{[-1,1]}|\prod(x - x_i)|$, to $2^{-n}$, which is why they win. See <Ref to="computing/numerical/interpolation-and-approximation">interpolation and approximation</Ref>.

**The fundamental theorem of algebra.** Every nonconstant polynomial with complex coefficients has a complex root. Applying the factor theorem repeatedly, $p(x) = a_n\prod_{k=1}^n(x - z_k)$ over $\mathbb C$. For real $p$, nonreal roots come in conjugate pairs $z, \bar z$, and $(x - z)(x - \bar z) = x^2 - 2\operatorname{Re}z\,x + |z|^2$ is a real quadratic with negative discriminant. So every real polynomial factors into real linear and irreducible quadratic factors. Proofs need analysis or topology (Gauss gave four); one short one uses Liouville's theorem from <a href="/math/complex/cauchy-integral-theorem/">complex analysis</a>.

**Partial fractions.** In lowest terms with $\deg p < \deg q$ and $q$ factored, $\frac pq$ is a sum of terms $\frac{A}{(x - a)^k}$ and $\frac{Bx + C}{(x^2 + bx + c)^k}$. For example $\frac1{x(x + 1)} = \frac1x - \frac1{x + 1}$, which makes $\sum\frac1{n(n + 1)}$ telescope to $1$. It's the standard way to integrate rational functions and to invert Laplace and $z$-transforms.

**Vieta in general.** If $p = a_n\prod(x - z_k)$, expanding gives $\sum z_k = -\frac{a_{n-1}}{a_n}$, $\sum_{j<k}z_jz_k = \frac{a_{n-2}}{a_n}$, …, $\prod z_k = (-1)^n\frac{a_0}{a_n}$.

## 8. Pitfalls

- **Missing a zero coefficient in division.** Divide $x^4 - 3x^2 + x - 5$ by writing it as $x^4 + 0x^3 - 3x^2 + x - 5$; leaving out the $0x^3$ shifts every later column.
- **Calling a hole an asymptote.** $\frac{x^2 - 1}{x - 1}$ has no asymptote at $1$; cancel first, then look for poles.
- **"The graph never crosses its asymptote."** It can: $\frac{x}{x^2 + 1}$ crosses $y = 0$ at the origin. An asymptote is about what happens far away (or near a pole), not everywhere.
- **Trusting a high-degree fit.** A polynomial through every data point (degree $n - 1$ for $n$ points) has zero training error and can be wildly wrong between and beyond the points. This is overfitting, and Runge's phenomenon is its cleanest example.
- **Counting roots without multiplicity.** $(x - 1)^2$ has one distinct root but two counted with multiplicity; Vieta's formulas count both.

## 9. Simulation

[`sims/polynomials.py`](sims/polynomials.py) checks the hook's circle-region polynomial, synthetic and long division, the remainder theorem examples, the rational roots of $2x^3 - 3x^2 - 3x + 2$, the turning points of $x^3 - 3x$, Vieta's formulas, the asymptote and hole examples, a partial fraction, the interpolating parabola, the Runge error table for equally spaced and Chebyshev nodes, the Vandermonde determinant, and Cauchy's root bound.

## 12. Connections

- **← <Ref to="math/precalculus/algebra-and-equations">algebra</Ref>:** quadratics, factoring and Vieta are the degree-2 case.
- **← <Ref to="math/precalculus/functions-and-graphs">functions and graphs</Ref>:** end behaviour, asymptotes and sign charts are graph-reading.
- **→ <Ref to="math/calculus/taylor-series">Taylor series</Ref>:** the best polynomial approximation near a point, with an error formula of the same shape as the interpolation error above.
- **→ <Ref to="computing/numerical/interpolation-and-approximation">interpolation and approximation</Ref>:** Chebyshev nodes, barycentric formulas and splines.
- **→** <a href="/math/algebra/fields-and-polynomials/">fields and polynomials</a> generalises division with remainder and irreducibility to any field.

## Further reading

- **Stewart, Redlin and Watson, *Precalculus*, ch. 3.** Division, the factor and rational root theorems, graphs and asymptotes, with drill.
- **Gelfand and Shen, *Algebra*.** Polynomials, Bézout's theorem and Vieta, with problems that reward thought.
- **Courant and Robbins, *What Is Mathematics?*.** For the fundamental theorem of algebra and why it's true.
