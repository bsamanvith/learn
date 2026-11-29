# Functions and their graphs

The tour asked whether a circle is a function, found domains and ranges, read symmetry off graphs, moved
graphs with four sliders, chained functions, and inverted them by reflecting in $y = x$. This text gives
the precise definitions, proves the transformation rule as a statement about point sets, proves that a
function has an inverse exactly when it is a bijection onto its range, that strictly monotone functions
are invertible with monotone inverses, and the even–odd decomposition, and ends with functional equations.

Notation: $f: A \to B$ has domain $A$ and codomain $B$. $f(S) = \{f(x) : x \in S\}$ is the image of a set $S$, and $f(A)$ is the range.
$\operatorname{graph}f = \{(x, f(x)) : x \in A\}$. $\mathrm{id}_A(x) = x$.

## 1. Hook: rules, not formulas

In 1700 a "function" meant a formula like $x^3 + 2x$. Then Fourier (1807) showed that wildly different
formulas, infinite sums of sines, could describe a square wave with corners and jumps, and mathematicians
had to ask what they meant by a function at all. The answer that won is simple: a function is any rule
that assigns to each input exactly one output. No formula needed.

That definition is what machine learning runs on. An image classifier is a function from arrays of
pixels to probability vectors, a language model is a function from token sequences to distributions over
the next token, and training is a search through a family of functions. Every one of them is built by
composing simple pieces, and understanding how composition, shifting and stretching act on a graph is
the first step to understanding them.

## 2. Intuition: machines and pictures

**A machine.** Put in $x$, get out $f(x)$. The domain is what the machine accepts; the range is what can come out. Two machines in a row, $g$ then $f$, make a new machine $f \circ g$. A machine that runs another backwards is its inverse, and it exists only if no two inputs give the same output, because otherwise running backwards wouldn't know which input to return.

**A picture.** The graph turns the rule into a shape. Each vertical line $x = c$ meets the graph once, at height $f(c)$. Questions about $f$ become questions about the shape: where it crosses the axis (roots), where it's highest (maximum), whether it's symmetric.

**Moving pictures.** To draw $f(x) + 3$ lift the graph by 3. To draw $f(x - 3)$, ask where the new graph reaches the old value $f(0)$: at $x = 3$. So the graph moves *right*. Inside changes run backwards because they change the input before $f$ sees it, and to get the same output you must start from a different input.

**Undoing as reflecting.** If $(2, 5)$ is on the graph of $f$, then $f^{-1}(5) = 2$, so $(5, 2)$ is on the graph of $f^{-1}$. Swapping coordinates is reflection in the diagonal $y = x$.

## 3. Definition

**Function.** Given sets $A$ and $B$, a function $f: A \to B$ is a rule assigning to each $x \in A$ exactly one $f(x) \in B$. Formally, $f$ is a subset of $A \times B$ (its graph) such that for each $x \in A$ there is exactly one $y$ with $(x, y) \in f$. Two functions are equal when they have the same domain and the same value at every point.

**Natural domain.** When a real function is given by a formula and no domain, the domain is the largest set of reals where the formula makes sense: no division by zero, no even root of a negative, no log of a nonpositive.

**Injective, surjective, bijective.** $f$ is *injective* (one-to-one) if $f(x_1) = f(x_2)$ implies $x_1 = x_2$; *surjective* (onto $B$) if $f(A) = B$; *bijective* if both.

**Even, odd, monotone.** For $A$ symmetric ($x \in A \Rightarrow -x \in A$), $f$ is *even* if $f(-x) = f(x)$ and *odd* if $f(-x) = -f(x)$ for all $x \in A$. $f$ is *increasing* (strictly) on $I$ if $x_1 < x_2$ in $I$ implies $f(x_1) < f(x_2)$, and *decreasing* if it implies $f(x_1) > f(x_2)$.

**Composition.** If $g: A \to B$ and $f: B \to C$, then $f \circ g: A \to C$ is $(f \circ g)(x) = f(g(x))$. For real functions the domain of $f \circ g$ is $\{x \in \operatorname{dom}g : g(x) \in \operatorname{dom}f\}$.

**Inverse.** $h: f(A) \to A$ is an *inverse* of $f: A \to B$ if $h(f(x)) = x$ for all $x \in A$ and $f(h(y)) = y$ for all $y \in f(A)$. It's written $f^{-1}$.

**Transformation.** For $a, b \ne 0$, $T_{a,b,h,k}f$ is the function $x \mapsto a\,f(b(x - h)) + k$.

## 4. Worked examples

### (a) Domains and ranges

- $\frac{\sqrt{4 - x^2}}{x - 1}$: need $-2 \le x \le 2$ and $x \ne 1$, so the domain is $[-2, 1) \cup (1, 2]$.
- $x^2 + 1$ on $[-2, 3]$: it decreases on $[-2, 0]$ and increases on $[0, 3]$, so the range is $[f(0), \max(f(-2), f(3))] = [1, 10]$.
- $\frac1x$ on $(0, \infty)$ has range $(0, \infty)$; on $[1, \infty)$ it has range $(0, 1]$.

### (b) Transformations

From $f(x) = x^2$, the point $(1, 1)$ on the graph moves to $(h + \frac1b, k + a)$:

| $a, b, h, k$ | $g(x)$ | $(1, 1) \mapsto$ |
|---|---|---|
| $2, 1, 1, -3$ | $2(x - 1)^2 - 3$ | $(2, -1)$ |
| $1, 2, 0, 0$ | $(2x)^2$ | $(0.5, 1)$ |
| $-1, 0.5, 2, 1$ | $-\left(\frac{x - 2}2\right)^2 + 1$ | $(4, 0)$ |

$2(x - 1)^2 - 3$ has vertex $(1, -3)$, $g(0) = -1$, $g(3) = 5$. For exponentials a horizontal shift is a vertical stretch: $2^{x - 3} = \frac18\cdot2^x$. For $x^2$ a horizontal squeeze is a vertical stretch: $(2x)^2 = 4x^2$.

### (c) Composition

$f(x) = x + 3$, $g(x) = x^2$: $f(g(x)) = x^2 + 3$ and $g(f(x)) = (x + 3)^2$; at $x = 2$, $7$ and $25$. For $\sqrt{\frac{x - 1}{x + 1}}$ the inner function needs $x \ne -1$ and the root needs $\frac{x - 1}{x + 1} \ge 0$: the domain is $(-\infty, -1) \cup [1, \infty)$. So $x = 2$ and $x = -3$ are in it and $x = 0$ is not.

### (d) Inverses

- $f(x) = 2x + 1$: $f^{-1}(y) = \frac{y - 1}2$, and $f^{-1}(5) = 2$.
- $f(x) = \frac{x + 1}{x - 2}$ on $x \ne 2$: from $y(x - 2) = x + 1$, $x = \frac{2y + 1}{y - 1}$, defined for $y \ne 1$. The value $y = 1$ is the one $f$ never takes (its horizontal asymptote). Check: $f(3) = 4$ and $\frac{2\cdot4 + 1}{4 - 1} = 3$.
- $\sin$ is not injective, so $\arcsin$ inverts it only on $[-\frac\pi2, \frac\pi2]$: $\arcsin(\sin2) = \pi - 2 = 1.1416$, not $2$.

### (e) Even and odd parts

$e^x = \cosh x + \sinh x$ with $\cosh x = \frac{e^x + e^{-x}}2$ (even) and $\sinh x = \frac{e^x - e^{-x}}2$ (odd). At $x = 1$: $1.543081 + 1.175201 = 2.718282$.

### (f) A tent from ReLUs

With $\operatorname{relu}(x) = \max(0, x)$, $t(x) = \operatorname{relu}(x) - 2\operatorname{relu}(x - 1) + \operatorname{relu}(x - 2)$ is a tent: $0$ at $x = 0$, rising to $1$ at $x = 1$, back to $0$ at $x = 2$, flat outside. Composing $x \mapsto 2t(x)$ with itself and finishing with $t$ gives zigzags with $1, 2, 4, 8$ peaks at depths $1, 2, 3, 4$: $2^{k}$ linear pieces from $3k$ ReLUs.

## 5. Faded example

Find the inverse of $f(x) = \sqrt{x - 1} + 2$ on $x \ge 1$, with its domain.

1. The range of $f$ is $[\underline{\quad}, \infty)$, so that's the domain of $f^{-1}$.
2. Solve $y = \sqrt{x - 1} + 2$: $\sqrt{x - 1} = \underline{\quad}$, so $x = \underline{\quad}$.
3. Check with $x = 5$.

<details><summary>Check</summary>

1. $\sqrt{x - 1} \ge 0$, so $f(x) \ge 2$: the range is $[2, \infty)$.
2. $\sqrt{x - 1} = y - 2$, and squaring (allowed since $y - 2 \ge 0$), $x = (y - 2)^2 + 1$.
3. $f(5) = 2 + 2 = 4$ and $(4 - 2)^2 + 1 = 5$. As a graph: half a sideways parabola, reflected into half an upright one.
</details>

## 6. Quick checks

1. Does $x = y^2$ define $y$ as a function of $x$?
2. Is the composition of two odd functions odd or even? Two even ones?
3. What's the inverse of $x \mapsto x^3 - 1$?
4. If $f$ is increasing, what about $-f$? And $f(-x)$?

<details><summary>Answers</summary>

1. No: $x = 4$ gives $y = \pm2$. It defines $x$ as a function of $y$.
2. Odd: $f(g(-x)) = f(-g(x)) = -f(g(x))$. Even.
3. $y \mapsto \sqrt[3]{y + 1}$.
4. Both are decreasing.
</details>

## 7. Theory

**Theorem 1 (vertical line test).** A set $\Gamma \subseteq \mathbb R^2$ is the graph of a function with domain $A = \{x : \exists y,\ (x, y) \in \Gamma\}$ if and only if every vertical line meets $\Gamma$ in at most one point.

*Proof.* This is the definition rewritten: "for each $x$ exactly one $y$" says each vertical line $\{x\} \times \mathbb R$ meets $\Gamma$ once if $x \in A$ and never otherwise. $\square$

**Theorem 2 (transformations).** Let $a, b \ne 0$ and $g(x) = a\,f(b(x - h)) + k$. Then $\operatorname{graph}g = \Phi(\operatorname{graph}f)$ where $\Phi(u, v) = \left(h + \frac ub,\ k + av\right)$, and $\operatorname{dom}g = \Phi_1(\operatorname{dom}f) = \{h + u/b : u \in \operatorname{dom}f\}$.

*Proof.* $(x, y) \in \operatorname{graph}g$ iff $u = b(x - h) \in \operatorname{dom}f$ and $y = a f(u) + k$ iff $(u, v) = (b(x - h), f(u)) \in \operatorname{graph}f$ with $x = h + \frac ub$ and $y = k + av$, i.e. $(x, y) = \Phi(u, v)$. $\Phi$ is a bijection of the plane (its inverse is $(x, y) \mapsto (b(x - h), (y - k)/a)$), so this is a two-way correspondence. $\square$

Reading off $\Phi$: the horizontal coordinate is divided by $b$ (a squeeze by factor $b$, plus a flip if $b < 0$) then shifted by $h$; the vertical one is multiplied by $a$ then shifted by $k$. Note the order inside: $f(bx - h)$ is $f\big(b(x - h/b)\big)$, a shift by $h/b$, not $h$.

**Theorem 3 (composition is associative, not commutative).** $(f \circ g) \circ h = f \circ (g \circ h)$ wherever defined, and $\mathrm{id} \circ f = f \circ \mathrm{id} = f$. In general $f \circ g \ne g \circ f$.

*Proof.* Both sides send $x$ to $f(g(h(x)))$. The counterexample is §4(c). $\square$

**Theorem 4 (inverses).** $f: A \to B$ has an inverse $f^{-1}: f(A) \to A$ if and only if $f$ is injective, and then the inverse is unique. The graph of $f^{-1}$ is the reflection of the graph of $f$ in $y = x$: $\operatorname{graph}f^{-1} = \{(y, x) : (x, y) \in \operatorname{graph}f\}$.

*Proof.* If $f$ is injective, each $y \in f(A)$ equals $f(x)$ for exactly one $x$; define $f^{-1}(y)$ to be that $x$. Then $f^{-1}(f(x)) = x$ and $f(f^{-1}(y)) = y$. Conversely if $h$ is an inverse and $f(x_1) = f(x_2)$, then $x_1 = h(f(x_1)) = h(f(x_2)) = x_2$. Uniqueness: if $h_1, h_2$ are both inverses, $h_1(y) = h_1(f(h_2(y))) = h_2(y)$. Graph: $(y, x) \in \operatorname{graph}f^{-1}$ iff $x = f^{-1}(y)$ iff $y = f(x)$. Reflection in $y = x$ is the map $(x, y) \mapsto (y, x)$. $\square$

The horizontal line test is Theorem 1 applied to the reflected graph. And $(f \circ g)^{-1} = g^{-1} \circ f^{-1}$: to undo "socks then shoes" you take off the shoes first.

**Theorem 5 (monotone functions).** If $f$ is strictly increasing on an interval $I$, then $f$ is injective on $I$ and $f^{-1}$ is strictly increasing on $f(I)$. The same holds with "decreasing".

*Proof.* If $x_1 \ne x_2$, say $x_1 < x_2$, then $f(x_1) < f(x_2)$, so $f(x_1) \ne f(x_2)$. For the inverse, let $y_1 < y_2$ in $f(I)$ with $y_i = f(x_i)$. If $x_1 \ge x_2$ then $f(x_1) \ge f(x_2)$, i.e. $y_1 \ge y_2$, a contradiction. So $x_1 < x_2$. $\square$

That's why $\sqrt{\ }$, $\log$, $\arcsin$ and $\arctan$ exist: each inverts a function restricted to an interval where it is strictly monotone. (That a *continuous* injective function on an interval must be monotone, and has a continuous inverse, needs the intermediate value theorem; see <a href="/math/calculus/limits-and-continuity/">limits and continuity</a>.)

**Theorem 6 (even–odd decomposition).** Every $f$ on a symmetric domain is uniquely $f = E + O$ with $E$ even and $O$ odd, namely $E(x) = \frac{f(x) + f(-x)}2$ and $O(x) = \frac{f(x) - f(-x)}2$.

*Proof.* These $E$ and $O$ are even and odd and add to $f$. If also $f = E' + O'$, then $E - E' = O' - O$ is both even and odd, and a function with $g(-x) = g(x) = -g(x)$ is $0$. $\square$

Products follow sign rules: even·even and odd·odd are even, even·odd is odd. A polynomial is even iff it has only even powers, and odd iff only odd powers. An odd function defined at $0$ has $f(0) = -f(0)$, so $f(0) = 0$.

### Going deeper

**Functions as sets.** In set theory a function *is* its graph, a set of ordered pairs. That makes "the function $f$" and "the curve $y = f(x)$" literally the same object, and it lets you talk about functions with no formula and no picture, like the indicator of the rationals ($1$ on $\mathbb Q$, $0$ elsewhere), whose graph can't be drawn. See <Ref to="math/proof/sets-and-functions">sets, functions and relations</Ref>.

**Counting with bijections.** Two sets have the same size exactly when there's a bijection between them. $x \mapsto 2x$ is a bijection from $\mathbb N$ to the even numbers, so "half" of $\mathbb N$ is as big as $\mathbb N$; $\tan$ is a bijection from $(-\frac\pi2, \frac\pi2)$ to $\mathbb R$, so a short interval has as many points as the whole line.

**Functional equations.** Sometimes a function is pinned down by a property instead of a formula. If $f: \mathbb R \to \mathbb R$ is continuous and $f(x + y) = f(x) + f(y)$ for all $x, y$ (Cauchy's equation), then $f(x) = cx$ with $c = f(1)$. Proof: $f(0) = 2f(0)$ gives $f(0) = 0$; then $f(nx) = nf(x)$ for integers $n$ by induction and oddness; so $f(p/q) = \frac pqf(1)$ for rationals; continuity and density of $\mathbb Q$ extend it to all reals. Without continuity there are wild solutions (built with the axiom of choice) whose graphs are dense in the plane. Likewise the continuous solutions of $f(x + y) = f(x)f(y)$ that aren't identically zero are exactly $f(x) = a^x$, which is one way to *define* exponentials (<a href="/math/precalculus/exponentials-and-logarithms/">exponentials and logarithms</a>).

**Depth and composition.** §4(f) is a theorem in disguise: a sum of $m$ ReLUs of $x$ (one hidden layer) has at most $m + 1$ linear pieces, but $k$ compositions of a three-ReLU tent have $2^k$. So a deep network can represent functions that a shallow one needs exponentially many units for (Telgarsky 2016). Composition, not addition, is where the expressive power of <Ref to="ml/nn/mlp">multilayer perceptrons</Ref> comes from.

## 8. Pitfalls

- **$f^{-1}(x)$ is not $\frac1{f(x)}$.** For $f(x) = 2x + 1$, $f^{-1}(3) = 1$ while $\frac1{f(3)} = \frac17$. The $-1$ is about composition, not powers. (Confusingly, $\sin^2x$ does mean $(\sin x)^2$, but $\sin^{-1}x$ means $\arcsin x$.)
- **$f(x + h) \ne f(x) + h$** and $f(2x) \ne 2f(x)$ in general. Only linear functions $f(x) = cx$ behave like that.
- **The shift goes the wrong way.** $f(x - 3)$ moves the graph right. Test one point.
- **Forgetting the domain of a composition.** $\sqrt{x}^2 = x$ only for $x \ge 0$; $\sqrt{x^2} = |x|$, not $x$.
- **Inverting a function that isn't one-to-one.** "$\sqrt{x^2} = x$" and "$\arcsin(\sin x) = x$" are the same mistake: they hold only on the piece where the inverse was defined.
- **Range read from the endpoints.** On $[-2, 3]$, $x^2 + 1$ has its minimum inside, at $0$. Check turning points, not just ends.

## 9. Simulation

[`sims/functions.py`](sims/functions.py) checks the domains and range of §4(a), the transformation table and the moved point $(1, 1)$, the composition values and domain, the inverses of $2x + 1$ and $\frac{x + 1}{x - 2}$ at several points, $\arcsin(\sin2) = \pi - 2$, the even and odd parts of $e^x$, and the peak counts of composed ReLU tents.

## 12. Connections

- **← <Ref to="math/precalculus/algebra-and-equations">algebra</Ref>:** domains are inequalities, inverses are equations solved for $x$.
- **→ <Ref to="math/calculus/derivatives">derivatives</Ref>:** the slope of $a\,f(b(x - h)) + k$ is $ab\,f'(b(x - h))$, the first case of the chain rule.
- **→ <Ref to="ml/nn/mlp">multilayer perceptrons</Ref>:** networks are compositions of affine maps and simple nonlinearities.
- **→ <Ref to="math/proof/sets-and-functions">sets and functions</Ref>:** the formal definition and the algebra of injections and bijections.
- **→** <a href="/math/precalculus/polynomials/">polynomials</a>, <a href="/math/precalculus/exponentials-and-logarithms/">exponentials and logarithms</a> and <a href="/math/geometry/trigonometry/">trigonometry</a> are the families of functions you'll transform and invert.

## Further reading

- **Gelfand, Glagoleva and Shnol, *Functions and Graphs*.** A slim book that teaches you to draw a graph in your head by shifting, stretching and combining. The best intuition builder for this chapter.
- **Stewart, Redlin and Watson, *Precalculus*, ch. 2.** Functions, graphs, transformations and inverses with plenty of drill.
- **OpenStax, *Precalculus*, ch. 1.** The same material, free online.
- **Velleman, *How to Prove It*, ch. 5.** Functions as sets of pairs, with proofs about injections, surjections and inverses.
