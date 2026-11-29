# Algebra, equations and inequalities

The tour solved a Babylonian field problem, met identities, watched two lines cross (or fail to), completed
a square with a picture, derived the quadratic formula, solved inequalities with a sign chart and proved
AM–GM with a semicircle. This text states what an identity and an equation are, proves the solution theory
of $2\times2$ linear systems with the determinant, derives the quadratic formula, Vieta's formulas and the
discriminant test, proves the rules for manipulating inequalities from the order axioms, and proves
AM–GM for $n$ numbers, Cauchy–Schwarz and Bernoulli's inequality.

Notation: letters stand for real numbers unless said otherwise. $\Delta = b^2 - 4ac$ is the discriminant of $ax^2 + bx + c$.

## 1. Hook: the oldest word problem

"A field is 7 longer than it is wide and has area 60." The Babylonian recipe (halve 7, square, add 60, take the root, subtract the half) gives the width $5$ without a single symbol. For three thousand years, algebra was recipes like this, written in words and justified by pictures. The idea that makes it a subject is that you can name the unknown, $w$, write the condition as an equation, $w^2 + 7w = 60$, and then move symbols by rules that are guaranteed to preserve the solutions.

Those rules are the axioms of the real numbers from <Ref to="math/precalculus/number-systems">number systems</Ref>: commutativity, associativity, distributivity, inverses, and the order axioms. Everything in this chapter is a consequence of them.

## 2. Intuition: balance, and pictures of products

**Balance.** An equation is a balance. Doing the same thing to both sides keeps it balanced, as long as the thing can be undone: adding $3$ (undone by subtracting $3$), multiplying by $5$ (undone by dividing). Multiplying by $0$ or squaring can't be undone, and that's where extra or lost solutions come from.

**Products are areas.** $(a + b)^2$ is a square of side $a + b$, cut into an $a^2$ square, a $b^2$ square and two $ab$ rectangles. Completing the square reads the same picture backwards: $x^2 + bx$ is a square and a strip, and the strip folds round two sides of the square leaving a corner $(b/2)^2$ to fill.

**Lines and crossings.** A linear equation $a_1x + b_1y = c_1$ is a line. Two lines in the plane meet once, never (parallel), or everywhere (the same line). The determinant measures how far from parallel they are. When it's nearly zero the crossing point is far away and very sensitive to the data.

**Inequalities and the number line.** Multiplying by $-1$ reflects the number line about $0$, which reverses left and right. That's why it flips an inequality.

## 3. Definition

**Expression, identity, equation.** An *expression* is built from numbers and letters by $+, -, \times, \div$ and powers. An *identity* is an equation between expressions that holds for every value of the letters (where both sides are defined). An *equation* in an unknown $x$ asks for the set of values that make it true, its *solution set*.

**Equivalent equations.** Two equations are *equivalent* if they have the same solution set. Adding the same expression to both sides, or multiplying both sides by a nonzero number, gives an equivalent equation.

**Linear system.** $a_1x + b_1y = c_1$, $a_2x + b_2y = c_2$. Its *determinant* is $D = a_1b_2 - a_2b_1$.

**Quadratic.** $ax^2 + bx + c$ with $a \ne 0$. Its *roots* are the solutions of $ax^2 + bx + c = 0$; its *discriminant* is $\Delta = b^2 - 4ac$.

**Inequality.** $A < B$, $A \le B$, $A > B$ or $A \ge B$ between expressions; its solution set is usually a union of intervals, written $(a, b)$ (ends excluded), $[a, b]$ (included), with $\pm\infty$ for unbounded ends.

**Means.** For $a_1, \dots, a_n > 0$: arithmetic $A = \frac1n\sum a_i$, geometric $G = (a_1\cdots a_n)^{1/n}$, harmonic $H = n\big/\sum\frac1{a_i}$, quadratic $Q = \sqrt{\frac1n\sum a_i^2}$.

## 4. Worked examples

### (a) Identities

$(a + b)^2 = (a + b)(a + b) = a^2 + ab + ba + b^2 = a^2 + 2ab + b^2$ by distributivity and commutativity. Likewise $(a - b)(a + b) = a^2 - b^2$ and $(a - b)(a^2 + ab + b^2) = a^3 - b^3$. In use: $49 \times 51 = 50^2 - 1 = 2499$; $103^2 = 100^2 + 2\cdot300 + 9 = 10609$; $x^4 - 16 = (x^2 - 4)(x^2 + 4) = (x - 2)(x + 2)(x^2 + 4)$.

### (b) A linear system, three ways

$2x + y = 4$ and $x + 1.5y = 1$. *Substitution*: $y = 4 - 2x$, so $x + 6 - 3x = 1$, $x = 2.5$, $y = -1$. *Elimination*: second minus half the first: $(1.5 - 0.5)y = 1 - 2$, $y = -1$. *Cramer*: $D = 2\cdot1.5 - 1\cdot1 = 2$, $x = \frac{4\cdot1.5 - 1\cdot1}{2} = 2.5$, $y = \frac{2\cdot1 - 1\cdot4}2 = -1$.

Sensitivity: with $x + ky = 1$, the solution is $x = \frac{4k - 1}{2k - 1}$, $y = \frac{-2}{2k - 1}$. At $k = 1.5$ it's $(2.5, -1)$; at $k = 0.6$, $(7, -10)$; at $k = 0.51$, $(52, -100)$. Raising the right-hand side $1$ by $0.1$ moves the solution by $0.112$, $1.12$ and $11.2$ respectively: a tenfold smaller determinant, a tenfold larger error.

A $3\times3$ system goes the same way: $x + y + z = 6$, $2x - y + z = 3$, $x + 2y - z = 2$. Subtract twice the first from the second, and the first from the third: $-3y - z = -9$, $y - 2z = -4$. Then $y = 2z - 4$, so $-6z + 12 - z = -9$, $z = 3$, $y = 2$, $x = 1$.

### (c) Quadratics

| equation | $\Delta$ | roots | sum $= -b/a$ | product $= c/a$ |
|---|---|---|---|---|
| $x^2 - 5x + 6$ | $1$ | $2, 3$ | $5$ | $6$ |
| $2x^2 + 3x - 2$ | $25$ | $\tfrac12, -2$ | $-\tfrac32$ | $-1$ |
| $x^2 - 6x + 9$ | $0$ | $3$ (double) | $6$ | $9$ |
| $x^2 + 2x + 5$ | $-16$ | $-1 \pm 2i$ | $-2$ | $5$ |
| $x^2 - x - 1$ | $5$ | $\frac{1 \pm \sqrt5}2 = 1.618, -0.618$ | $1$ | $-1$ |

The last one's positive root is the golden ratio $\varphi$, and $\varphi^2 = \varphi + 1$.

### (d) Inequalities

- $x^2 - x - 6 < 0$: $(x - 3)(x + 2) < 0$; sign chart: $+$ on $(-\infty, -2)$, $-$ on $(-2, 3)$, $+$ on $(3, \infty)$. Solution $(-2, 3)$.
- $\frac{x - 1}{x + 2} \ge 0$: numerator zero at $1$, denominator zero at $-2$ (excluded). Signs: $+, -, +$. Solution $(-\infty, -2) \cup [1, \infty)$.
- $|2x - 1| \le 5$: $-5 \le 2x - 1 \le 5$, so $-2 \le x \le 3$.

### (e) Means

For $a = 7$, $b = 3$: $H = \frac{2\cdot21}{10} = 4.2$, $G = \sqrt{21} = 4.583$, $A = 5$, $Q = \sqrt{29} = 5.385$, in the order $H \le G \le A \le Q$. A rectangle with perimeter $20$ has sides $x$ and $10 - x$; by AM–GM, $x(10 - x) \le \left(\frac{x + 10 - x}2\right)^2 = 25$, with equality at the $5\times5$ square.

## 5. Faded example

Solve $3x^2 - 12x + 7 = 0$ by completing the square.

1. Divide by $\underline{\quad}$: $x^2 - 4x + \underline{\quad} = 0$.
2. Add and subtract $(\underline{\quad})^2$: $(x - \underline{\quad})^2 = \underline{\quad}$.
3. Take square roots: $x = \underline{\quad} \pm \underline{\quad}$.

<details><summary>Check</summary>

1. By $3$: $x^2 - 4x + \frac73 = 0$.
2. Half of $-4$ is $-2$: $(x - 2)^2 - 4 + \frac73 = 0$, so $(x - 2)^2 = \frac53$.
3. $x = 2 \pm \sqrt{5/3} = 2 \pm 1.291$, so $x = 3.291$ or $0.709$. The formula agrees: $\frac{12 \pm \sqrt{144 - 84}}6 = 2 \pm \frac{\sqrt{60}}6$.
</details>

## 6. Quick checks

1. Is $x^2 - 1 = (x - 1)(x + 1)$ an identity or an equation? And $x^2 = 2x$?
2. Which step in "$x^2 = 2x$, so $x = 2$" loses a solution?
3. What is the discriminant of $x^2 + x + 1$, and how many real roots does it have?
4. Solve $\frac1x < 1$.

<details><summary>Answers</summary>

1. An identity; an equation, with solutions $0$ and $2$.
2. Dividing by $x$, which is not allowed when $x = 0$. Factor instead: $x(x - 2) = 0$.
3. $\Delta = 1 - 4 = -3 < 0$: no real roots.
4. $x < 0$ or $x > 1$. (Multiplying by $x$ without knowing its sign is the trap.)
</details>

## 7. Theory

**Theorem 1 (zero products).** $ab = 0$ if and only if $a = 0$ or $b = 0$.

*Proof.* If $a = 0$ then $ab = 0\cdot b = 0$ (from $0\cdot b = (0 + 0)b = 0\cdot b + 0\cdot b$). Conversely if $ab = 0$ and $a \ne 0$, multiply by $a^{-1}$: $b = a^{-1}ab = 0$. $\square$

This is why we factor and set each factor to zero, and it is exactly the field property: in $\mathbb Z/6$, $2\cdot3 = 0$, and "factor and set to zero" fails.

**Theorem 2 ($2\times2$ systems).** Let $D = a_1b_2 - a_2b_1$.
1. If $D \ne 0$ the system has exactly one solution, $x = \frac{c_1b_2 - c_2b_1}D$, $y = \frac{a_1c_2 - a_2c_1}D$ (Cramer's rule).
2. If $D = 0$ (and the equations are genuine lines, not $0 = c$) it has no solution or infinitely many.

*Proof.* Multiply the first equation by $b_2$, the second by $b_1$, and subtract: $(a_1b_2 - a_2b_1)x = c_1b_2 - c_2b_1$. Similarly eliminating $x$ gives $Dy = a_1c_2 - a_2c_1$. If $D \ne 0$ these force the stated values; substituting back shows they do satisfy both equations, so the solution exists and is unique. If $D = 0$, the coefficient vectors $(a_1, b_1)$ and $(a_2, b_2)$ are proportional, say $(a_2, b_2) = \lambda(a_1, b_1)$ (both are nonzero). Then the second equation reads $\lambda(a_1x + b_1y) = c_2$. If $c_2 = \lambda c_1$ it's the same line as the first (infinitely many solutions); otherwise the two are inconsistent (none). $\square$

Perturbing the right side by $(\delta_1, \delta_2)$ moves the solution by $\frac1D(b_2\delta_1 - b_1\delta_2,\ a_1\delta_2 - a_2\delta_1)$, which is why a small $|D|$ means large sensitivity. This is the $2\times2$ case of the condition number.

**Theorem 3 (quadratic formula).** Let $a \ne 0$. Then $ax^2 + bx + c = a\left[\left(x + \frac b{2a}\right)^2 - \frac{\Delta}{4a^2}\right]$, and:
- if $\Delta > 0$ the roots are $x_{1,2} = \frac{-b \pm \sqrt\Delta}{2a}$, distinct and real;
- if $\Delta = 0$ the only root is $-\frac b{2a}$;
- if $\Delta < 0$ there are no real roots.

*Proof.* Expand: $a\left(x^2 + \frac bax + \frac{b^2}{4a^2}\right) - \frac{b^2 - 4ac}{4a} = ax^2 + bx + c$. So the equation is $\left(x + \frac b{2a}\right)^2 = \frac\Delta{4a^2}$. A real square is $\ge 0$, so there's no root if $\Delta < 0$. If $\Delta \ge 0$, $u^2 = v^2$ with $v = \frac{\sqrt\Delta}{2|a|} \ge 0$ means $(u - v)(u + v) = 0$, so $u = \pm v$ by Theorem 1. $\square$

**Theorem 4 (Vieta).** If $ax^2 + bx + c$ has roots $x_1, x_2$ (counted twice if double, complex allowed) then $ax^2 + bx + c = a(x - x_1)(x - x_2)$, so $x_1 + x_2 = -\frac ba$ and $x_1x_2 = \frac ca$.

*Proof.* From Theorem 3, $x_1 + x_2 = \frac{-2b}{2a}$ and $x_1x_2 = \frac{b^2 - \Delta}{4a^2} = \frac{4ac}{4a^2}$. Then $a(x - x_1)(x - x_2) = a(x^2 - (x_1 + x_2)x + x_1x_2) = ax^2 + bx + c$. $\square$

Vieta works backwards too: two numbers with sum $s$ and product $p$ are the roots of $t^2 - st + p$. That's the Babylonian problem: $w$ and $-(w + 7)$ have sum $-7$ and product $-60$.

**Numerical note.** When $b^2 \gg |4ac|$ one root of the formula subtracts two nearly equal numbers. For $x^2 - 10^8x + 1$, the naive formula in double precision gives the small root as $7.45\times10^{-9}$; the true value is $1.00\times10^{-8}$. Compute the large root by the formula with the sign that adds, and the small one from Vieta, $x_2 = \frac c{ax_1}$. See <a href="/computing/numerical/floating-point/">floating point</a>.

**Theorem 5 (rules for inequalities).** For reals:
1. $a < b \iff a + c < b + c$.
2. If $c > 0$: $a < b \iff ac < bc$. If $c < 0$: $a < b \iff ac > bc$.
3. If $0 < a < b$ then $\frac1a > \frac1b > 0$.
4. If $a, b \ge 0$: $a < b \iff a^2 < b^2$.
5. $x^2 \ge 0$, with equality only at $x = 0$.

*Proof.* (1) is an order axiom (and its converse, adding $-c$). (2) The first part is an axiom. If $c < 0$ then $-c > 0$ (add $-c$ to $c < 0$), so $a(-c) < b(-c)$, and adding $ac + bc$ gives $bc < ac$. (3) $\frac1a > 0$ since $a\cdot\frac1a = 1 > 0$ and a positive times a negative is negative. Multiply $a < b$ by the positive $\frac1{ab}$. (4) $b^2 - a^2 = (b - a)(b + a)$, and $b + a > 0$ unless $a = b = 0$; use (2). (5) If $x > 0$, $x\cdot x > 0\cdot x = 0$; if $x < 0$, $x\cdot x > 0$ by (2) with $c = x < 0$ applied to $x < 0$. $\square$

Squaring is safe only between nonnegatives: $-3 < 2$ but $9 > 4$.

**Theorem 6 (sign charts).** If $p$ is a polynomial with real roots $r_1 < \cdots < r_k$, then $p$ has constant sign on each interval between consecutive roots.

*Proof sketch.* Write $p(x) = q(x)\prod(x - r_i)^{m_i}$ where $q$ has no real roots. A polynomial with no real roots has constant sign (by the intermediate value theorem, proved in <a href="/math/calculus/limits-and-continuity/">limits and continuity</a>: a sign change would force a root). Each $(x - r_i)^{m_i}$ has constant sign on each interval. $\square$

A factor of odd multiplicity changes sign at its root; one of even multiplicity doesn't.

**Theorem 7 (AM–GM, two numbers).** For $a, b \ge 0$, $\frac{a + b}2 \ge \sqrt{ab}$, with equality iff $a = b$.

*Proof.* $0 \le (\sqrt a - \sqrt b)^2 = a - 2\sqrt{ab} + b$, with equality iff $\sqrt a = \sqrt b$. $\square$

*The picture.* Put $a$ and $b$ end to end as the diameter of a semicircle. The radius is $\frac{a + b}2$. The perpendicular at the join meets the circle at height $h$, and the two right triangles it forms are similar (Thales' theorem, in <a href="/math/geometry/circles/">circles</a>), so $\frac ha = \frac bh$, $h = \sqrt{ab}$. A half-chord is never longer than the radius.

**Theorem 8 (AM–GM, $n$ numbers).** For $a_1, \dots, a_n \ge 0$, $\frac{a_1 + \cdots + a_n}n \ge (a_1\cdots a_n)^{1/n}$, with equality iff all are equal.

*Proof (Cauchy, forward–backward induction).* Write $P(n)$ for the claim with $n$ numbers. $P(2)$ is Theorem 7.
*Forward:* $P(n) \Rightarrow P(2n)$. Split $2n$ numbers into two halves with means $A_1, A_2$ and geometric means $G_1, G_2$. Then $A = \frac{A_1 + A_2}2 \ge \sqrt{A_1A_2} \ge \sqrt{G_1G_2} = G$. So $P$ holds for every power of $2$.
*Backward:* $P(n) \Rightarrow P(n - 1)$. Given $a_1, \dots, a_{n-1}$ with mean $A$, apply $P(n)$ to $a_1, \dots, a_{n-1}, A$: the mean is still $A$, so $A \ge (a_1\cdots a_{n-1}A)^{1/n}$, i.e. $A^n \ge a_1\cdots a_{n-1}A$, so $A^{n-1} \ge a_1\cdots a_{n-1}$ (if $A > 0$; if $A = 0$ all are $0$).
Every $n$ is below some power of $2$, so $P(n)$ holds for all $n$. Equality propagates through each step only when all numbers are equal. $\square$

**Theorem 9 (HM ≤ GM ≤ AM ≤ QM).** For positive $a_1, \dots, a_n$, $H \le G \le A \le Q$.

*Proof.* $G \le A$ is Theorem 8. Applying it to $\frac1{a_i}$ gives $\frac1G \le \frac1H$, i.e. $H \le G$. For $A \le Q$: $Q^2 - A^2 = \frac1n\sum(a_i - A)^2 \ge 0$, the variance. $\square$

### Going deeper

**Cauchy–Schwarz by a discriminant.** For real $u_1, \dots, u_n$ and $v_1, \dots, v_n$, the quadratic $f(t) = \sum(u_it + v_i)^2 = \left(\sum u_i^2\right)t^2 + 2\left(\sum u_iv_i\right)t + \sum v_i^2$ is $\ge 0$ for all $t$, so it has at most one real root and its discriminant is $\le 0$:
$$\Big(\sum u_iv_i\Big)^2 \le \Big(\sum u_i^2\Big)\Big(\sum v_i^2\Big),$$
with equality iff some $t$ makes every $u_it + v_i = 0$, i.e. the vectors are proportional. For $u = (1, 2, 3)$, $v = (4, -1, 2)$: $64 \le 14\cdot21 = 294$. This is the inequality behind the angle between vectors in <a href="/math/linalg/vectors-and-dot-product/">the dot product</a> and behind correlations lying in $[-1, 1]$.

**Bernoulli's inequality.** For $x \ge -1$ and integer $n \ge 1$, $(1 + x)^n \ge 1 + nx$. Induction: $(1 + x)^{n+1} \ge (1 + nx)(1 + x) = 1 + (n + 1)x + nx^2 \ge 1 + (n + 1)x$, using $1 + x \ge 0$ to multiply. Example: $1.03^{10} = 1.344 \ge 1.3$.

**Beyond quadratics.** Cubics and quartics have formulas in radicals too (del Ferro, Tartaglia, Cardano and Ferrari, 1500s), but the general quintic does not: Abel (1824) and Galois (1830s) proved no formula built from $+, -, \times, \div$ and $n$th roots can solve every degree-5 equation. See <a href="/math/algebra/galois-theory/">Galois theory</a>.

## 8. Pitfalls

- **Dividing by an unknown.** $x^2 = 2x \Rightarrow x = 2$ loses $x = 0$. Move everything to one side and factor.
- **Squaring both sides.** $\sqrt{x + 2} = x$ gives $x^2 - x - 2 = 0$, so $x = 2$ or $-1$. But $-1$ fails: $\sqrt1 = 1 \ne -1$. Squaring is not reversible, so check every root in the original.
- **Multiplying an inequality by something of unknown sign.** $\frac1x < 1$ is not $1 < x$: for $x < 0$ it's true too.
- **$\sqrt{a^2 + b^2} = a + b$.** False ($\sqrt{9 + 16} = 5 \ne 7$). Square roots don't distribute over sums, and neither do squares: $(a + b)^2 \ne a^2 + b^2$.
- **AM–GM with negatives.** $\frac{-1 + (-4)}2 = -2.5 < \sqrt4 = 2$. The inequality needs nonnegative numbers.
- **Forgetting the double root.** $\Delta = 0$ gives one root counted twice; the parabola touches the axis.

## 9. Simulation

[`sims/algebra.py`](sims/algebra.py) checks the identities at random points, solves the field problem, the $2\times2$ system at $k = 1.5, 0.6, 0.51, 0.5$ with its sensitivity, and the $3\times3$ system; tabulates discriminants, roots and Vieta's sums and products; shows the cancellation in $x^2 - 10^8x + 1$; solves the three inequalities on a fine grid; and checks the four means, the perimeter-20 rectangle, $x + 1/x \ge 2$, AM–GM on 10,000 random lists, Cauchy–Schwarz and Bernoulli's inequality.

## 12. Connections

- **← <Ref to="math/precalculus/number-systems">number systems</Ref>:** the field and order axioms are the only rules used.
- **→ <Ref to="math/linalg/systems-and-elimination">systems and elimination</Ref>:** Theorem 2's elimination, run on $n$ equations, is Gaussian elimination; $D$ becomes the determinant, and small $|D|$ becomes ill-conditioning.
- **→ <Ref to="math/optimisation/convexity-and-constraints">convexity</Ref>:** AM–GM is Jensen's inequality for the concave $\log$: $\log\frac{\sum a_i}n \ge \frac1n\sum\log a_i$.
- **→** <a href="/math/precalculus/polynomials/">polynomials</a> extend the factor-and-roots story to every degree; <a href="/math/precalculus/functions-and-graphs/">functions and graphs</a> draw the parabola.

## Further reading

- **Gelfand and Shen, *Algebra*.** Written for strong school students by a great mathematician: identities, quadratics, Vieta, inequalities, with problems that make you think.
- **Stewart, Redlin and Watson, *Precalculus*, §1.3–1.8.** Standard drill on expressions, equations and inequalities.
- **Zeitz, *The Art and Craft of Problem Solving*, ch. 5.** AM–GM, Cauchy–Schwarz and the algebraic tricks of olympiad problems.
