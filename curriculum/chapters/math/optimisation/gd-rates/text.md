# How fast gradient descent converges

The tour showed the answers. This text proves them: the quadratic upper bound and the descent lemma,
the $O(1/k)$ rate for convex functions, linear convergence under strong convexity (and under the weaker
Polyak–Łojasiewicz condition), the exact analysis on quadratics, Nesterov's lower bound, and what
survives without convexity. Every number is recomputed by [`sims/gd_rates.py`](/math/optimisation/gd-rates/sims/gd_rates/).

Notation: $f : \mathbb R^d \to \mathbb R$ is differentiable, $f^* = \inf f$, and when the infimum is attained
$\mathbf x^*$ is a minimiser. Gradient descent with step $\eta > 0$ is $\mathbf x_{k+1} = \mathbf x_k - \eta\nabla f(\mathbf x_k)$.
$\lVert\cdot\rVert$ is the Euclidean norm, and for a symmetric matrix $A \preceq B$ means $B - A$ is positive semidefinite.

## 1. Hook: one number decides the cost

Gradient descent on $f = \frac12(x^2 + y^2)$ with $\eta = 1$ lands on the minimum in one step. On
$f = \frac12(0.01x^2 + y^2)$, which is just as smooth and has the same minimiser, it needs **458** steps
to cut the gap $f(\mathbf x_k) - f^*$ to a millionth of its starting value from $(1, 1)$. Stretch the bowl ten
times more and the count grows roughly tenfold. Nothing about the dimension, the starting point or the
formula for $f$ matters as much as one ratio: the steepest curvature over the gentlest. This chapter makes
that precise, and then shows the ratio is a property of the *problem class*, not of the algorithm being
lazy: no method that only sees gradients can avoid paying it, though momentum pays only its square root.

## 2. Intuition: guaranteed progress, and a reason it can't stall

Two inequalities do all the work.

- **An upper bowl** (smoothness). If the curvature of $f$ never exceeds $L$, then at every point $f$ lies
  below a parabola of curvature $L$ that touches it there. Stepping to that parabola's bottom is the step
  $\eta = 1/L$, and it lowers $f$ by at least $\lVert\nabla f\rVert^2/2L$. Big gradient, big progress.
- **A lower bowl** (strong convexity). If the curvature never drops below $\mu > 0$, then $f$ lies above a
  parabola of curvature $\mu$. A function squeezed above such a parabola can't be far above its
  minimum while its gradient is small. So the gradient is big whenever the gap is big.

Chain them: each step removes a fixed fraction, $\mu/L = 1/\kappa$, of the remaining gap. When there is no
lower bowl ($\mu = 0$, merely convex) the gradient can be small far from the minimum, the fraction removed
shrinks as you approach, and the rate drops from geometric to $1/k$. When there's no convexity at all,
only the upper bowl survives, and all it can promise is that the gradient eventually becomes small.

## 3. Definition: smoothness, strong convexity, the condition number

**$L$-smooth.** $f$ is differentiable and $\lVert\nabla f(\mathbf x) - \nabla f(\mathbf y)\rVert \le L\lVert\mathbf x - \mathbf y\rVert$ for all $\mathbf x, \mathbf y$.
If $f$ is twice continuously differentiable this is equivalent to $-L I \preceq \nabla^2 f(\mathbf x) \preceq L I$ everywhere
(for convex $f$, to $\nabla^2 f \preceq LI$).

**$\mu$-strongly convex** ($\mu > 0$). $f(\mathbf y) \ge f(\mathbf x) + \nabla f(\mathbf x)^\top(\mathbf y - \mathbf x) + \frac\mu2\lVert\mathbf y - \mathbf x\rVert^2$
for all $\mathbf x, \mathbf y$. Equivalently, $f - \frac\mu2\lVert\cdot\rVert^2$ is convex; for $C^2$ functions, $\nabla^2 f \succeq \mu I$.
A strongly convex function has exactly one minimiser.

**Condition number.** For $f$ both $L$-smooth and $\mu$-strongly convex, $\kappa = L/\mu \ge 1$. For a quadratic
$\frac12\mathbf x^\top H\mathbf x - \mathbf b^\top\mathbf x$ with $H \succ 0$, the best constants are $L = \lambda_{\max}(H)$ and $\mu = \lambda_{\min}(H)$,
and $\kappa$ is the condition number of $H$ from <Ref to="math/linalg/conditioning-and-norms">conditioning and norms</Ref>.

**Polyak–Łojasiewicz (PL) inequality.** $\frac12\lVert\nabla f(\mathbf x)\rVert^2 \ge \mu\,(f(\mathbf x) - f^*)$ for all $\mathbf x$. Strong
convexity implies it (Lemma 3 below), but it is strictly weaker: $f(x) = x^2 + 3\sin^2 x$ satisfies PL
and isn't convex.

**Rates.** A sequence of gaps $e_k$ converges *linearly* (geometrically) if $e_k \le C\rho^k$ for some $\rho < 1$,
and *sublinearly* if only $e_k = O(k^{-p})$. "Iteration complexity" is the number of steps to reach $e_k \le \varepsilon$:
$O(\kappa\log\frac1\varepsilon)$ for the first kind, $O(1/\varepsilon)$ for $p = 1$.

## 4. Worked examples

### (a) The quadratic from the tour, by hand

Take $f(\mathbf x) = \frac12(\mu x_1^2 + Lx_2^2)$ with $\mu = 1$, $L = 10$, start $\mathbf x_0 = (1, 1)$, so $f(\mathbf x_0) = 5.5$ and $f^* = 0$.
The gradient is $(\mu x_1, Lx_2)$, so a step multiplies each coordinate by its own factor:

$$
x_{1,k+1} = (1 - \eta\mu)\,x_{1,k}, \qquad x_{2,k+1} = (1 - \eta L)\,x_{2,k}.
$$

| step $\eta$ | factors $\lvert 1 - \eta\mu\rvert,\ \lvert 1 - \eta L\rvert$ | $f(\mathbf x_{50})$ |
|---|---|---|
| $1/L = 0.1$ | $0.9,\ 0$ | $1.33\times10^{-5}$ |
| $2/(\mu + L) \approx 0.182$ | $0.818,\ 0.818$ | $1.06\times10^{-8}$ |
| $0.199$ | $0.801,\ 0.990$ | $1.83$ |
| $0.201$ | $0.799,\ 1.010$ | $13.5$ (diverging) |

With $\eta = 1/L$: $f(\mathbf x_k) = \frac12\cdot 0.81^k$ for $k \ge 1$, so $f(\mathbf x_1) = 0.405$, $f(\mathbf x_{10}) = 0.0608$,
$f(\mathbf x_{30}) = 8.99\times10^{-4}$. The proved bound $(1 - \mu/L)^k f(\mathbf x_0)$ gives $4.95$, $1.92$ and $0.233$: valid,
and loose, because it assumes the slow axis carries all of the gap and shrinks the gap only by $0.9$ per step,
while the truth is $0.9^2$. The step $0.199$ is "stable" but nearly useless: the steep axis now barely shrinks.

### (b) Reading off a step count

How many steps of size $1/L$ guarantee $f(\mathbf x_k) - f^* \le 10^{-6}(f(\mathbf x_0) - f^*)$ when $\kappa = 100$?
Need $(1 - 1/\kappa)^k \le 10^{-6}$. Since $\ln(1 - 1/\kappa) \le -1/\kappa$, it suffices that $k \ge \kappa\ln 10^6 \approx 1{,}382$.
The exact solution of $(0.99)^k = 10^{-6}$ is $k = 1{,}375$; the simpler bound costs almost nothing.

### (c) The convex rate on a function with no strong convexity

The Huber function $h(x) = \frac12x^2$ for $\lvert x\rvert \le 1$, $\lvert x\rvert - \frac12$ otherwise, is convex and 1-smooth, but its
curvature is zero on the linear parts, so $\mu = 0$. Summed over two coordinates from $\mathbf x_0 = (30, -12)$
with step 1, the theorem promises $f(\mathbf x_k) \le \lVert\mathbf x_0\rVert^2/2k = 522/k$. At $k = 5, 20$ the true gaps are $31$ and $9.5$
against bounds $104$ and $26$. On the linear part each step moves only distance 1, which is why the rate is slow
while you are far away.

## 5. Faded example

Same shape as (a), with $f = \frac12(x_1^2 + 4x_2^2)$ and $\mathbf x_0 = (2, 1)$.

1. $\mu = $ ___ , $L = $ ___ , $\kappa = $ ___ .
2. With $\eta = 1/L$, the factors are ___ and ___ , so $\mathbf x_k = $ ___ for $k \ge 1$.
3. The largest stable step is ___ ; the best fixed step is ___ with contraction ___ .

<details><summary>Answers</summary>

1. $\mu = 1$, $L = 4$, $\kappa = 4$.
2. Factors $1 - \frac14 = 0.75$ and $1 - 1 = 0$, so $\mathbf x_k = (2\cdot0.75^k, 0)$ and $f(\mathbf x_k) = 2\cdot0.75^{2k}$.
3. $\eta < 2/L = 0.5$; $\eta^* = 2/(1 + 4) = 0.4$ with factor $(\kappa - 1)/(\kappa + 1) = 0.6$ on both axes.
</details>

## 6. Quick checks

<details><summary>Which assumption gives "each step lowers f", and which gives "by a fixed fraction of the gap"?</summary>

Smoothness gives the decrease $\lVert\nabla f\rVert^2/2L$; strong convexity (or PL) converts it into a fraction $1/\kappa$ of the gap.
</details>

<details><summary>Convex, $L = 2$, $\lVert\mathbf x_0 - \mathbf x^*\rVert = 3$. Bound the gap after 100 steps of size 1/2.</summary>

$L\lVert\mathbf x_0 - \mathbf x^*\rVert^2/2k = 2\cdot 9/200 = 0.09$.
</details>

<details><summary>Why does a step above $2/L$ diverge on a quadratic?</summary>

The coordinate along the top eigenvector is multiplied by $\lvert 1 - \eta L\rvert > 1$ every step.
</details>

## 7. Theory

Throughout, $f$ is $L$-smooth.

**Lemma 1 (quadratic upper bound).** For all $\mathbf x, \mathbf y$,
$f(\mathbf y) \le f(\mathbf x) + \nabla f(\mathbf x)^\top(\mathbf y - \mathbf x) + \frac L2\lVert\mathbf y - \mathbf x\rVert^2$.

*Proof.* Let $\boldsymbol\delta = \mathbf y - \mathbf x$ and $\phi(t) = f(\mathbf x + t\boldsymbol\delta)$. Then $\phi'(t) = \nabla f(\mathbf x + t\boldsymbol\delta)^\top\boldsymbol\delta$ is continuous
(a Lipschitz gradient is continuous), so by the fundamental theorem of calculus

$$
f(\mathbf y) - f(\mathbf x) - \nabla f(\mathbf x)^\top\boldsymbol\delta = \int_0^1 \big(\nabla f(\mathbf x + t\boldsymbol\delta) - \nabla f(\mathbf x)\big)^\top\boldsymbol\delta\,dt
\le \int_0^1 Lt\lVert\boldsymbol\delta\rVert\cdot\lVert\boldsymbol\delta\rVert\,dt = \frac L2\lVert\boldsymbol\delta\rVert^2,
$$

using Cauchy–Schwarz and the Lipschitz condition. $\square$

This is the integral form of Taylor's theorem with the remainder bounded by the worst curvature
(<Ref to="math/calculus/taylor-series">Taylor series</Ref>).

**Lemma 2 (descent lemma).** If $0 < \eta \le 1/L$ then $f(\mathbf x - \eta\nabla f(\mathbf x)) \le f(\mathbf x) - \frac\eta2\lVert\nabla f(\mathbf x)\rVert^2$.
For $\eta = 1/L$ the decrease is $\lVert\nabla f(\mathbf x)\rVert^2/2L$.

*Proof.* Put $\mathbf y = \mathbf x - \eta\mathbf g$, $\mathbf g = \nabla f(\mathbf x)$, in Lemma 1: $f(\mathbf y) \le f(\mathbf x) - \eta\lVert\mathbf g\rVert^2 + \frac{L\eta^2}2\lVert\mathbf g\rVert^2 = f(\mathbf x) - \eta(1 - \frac{L\eta}2)\lVert\mathbf g\rVert^2$,
and $1 - L\eta/2 \ge \frac12$ when $\eta \le 1/L$. $\square$

More generally the decrease is positive for every $\eta < 2/L$, and $\eta(1 - L\eta/2)$ is largest at $\eta = 1/L$, which is why
$1/L$ is the default step in proofs.

### The convex rate

**Theorem 1.** Let $f$ be convex and $L$-smooth with a minimiser $\mathbf x^*$. Gradient descent with $\eta = 1/L$ satisfies

$$
f(\mathbf x_k) - f^* \le \frac{L\lVert\mathbf x_0 - \mathbf x^*\rVert^2}{2k} \qquad (k \ge 1),
$$

and $\lVert\mathbf x_k - \mathbf x^*\rVert$ never increases.

*Proof.* Write $\mathbf g_k = \nabla f(\mathbf x_k)$. Convexity's first-order condition (from
<Ref to="math/optimisation/convexity-and-constraints">convexity and constraints</Ref>) at $\mathbf x_k$, evaluated at $\mathbf x^*$, gives
$f(\mathbf x_k) \le f^* + \mathbf g_k^\top(\mathbf x_k - \mathbf x^*)$. Add Lemma 2:

$$
f(\mathbf x_{k+1}) \le f^* + \mathbf g_k^\top(\mathbf x_k - \mathbf x^*) - \frac1{2L}\lVert\mathbf g_k\rVert^2
= f^* + \frac L2\Big(\lVert\mathbf x_k - \mathbf x^*\rVert^2 - \big\lVert\mathbf x_k - \mathbf x^* - \tfrac1L\mathbf g_k\big\rVert^2\Big),
$$

where the equality is expanding the square. The last vector is $\mathbf x_{k+1} - \mathbf x^*$. So

$$
f(\mathbf x_{k+1}) - f^* \le \frac L2\Big(\lVert\mathbf x_k - \mathbf x^*\rVert^2 - \lVert\mathbf x_{k+1} - \mathbf x^*\rVert^2\Big).
$$

The left side is $\ge 0$, which proves the distances don't increase. Summing over $k = 0, \dots, K-1$ telescopes the right side:
$\sum_{i=1}^{K}(f(\mathbf x_i) - f^*) \le \frac L2\lVert\mathbf x_0 - \mathbf x^*\rVert^2$. By Lemma 2 the gaps are non-increasing, so the
smallest, $f(\mathbf x_K) - f^*$, is at most their average, $L\lVert\mathbf x_0 - \mathbf x^*\rVert^2/2K$. $\square$

### Strong convexity and the PL inequality

**Lemma 3.** If $f$ is $\mu$-strongly convex, then $\lVert\nabla f(\mathbf x)\rVert^2 \ge 2\mu(f(\mathbf x) - f^*)$ for all $\mathbf x$.

*Proof.* Minimise both sides of $f(\mathbf y) \ge f(\mathbf x) + \mathbf g^\top(\mathbf y - \mathbf x) + \frac\mu2\lVert\mathbf y - \mathbf x\rVert^2$ over $\mathbf y$. The left
gives $f^*$. The right is a quadratic in $\mathbf y$ minimised at $\mathbf y = \mathbf x - \mathbf g/\mu$, with value $f(\mathbf x) - \lVert\mathbf g\rVert^2/2\mu$.
So $f^* \ge f(\mathbf x) - \lVert\mathbf g\rVert^2/2\mu$. $\square$

**Theorem 2 (linear convergence).** If $f$ is $L$-smooth and satisfies the PL inequality with constant $\mu$
(in particular, if it is $\mu$-strongly convex), gradient descent with $\eta = 1/L$ satisfies

$$
f(\mathbf x_k) - f^* \le \Big(1 - \frac\mu L\Big)^k\big(f(\mathbf x_0) - f^*\big) \le e^{-k/\kappa}\big(f(\mathbf x_0) - f^*\big).
$$

*Proof.* Lemma 2 and PL: $f(\mathbf x_{k+1}) - f^* \le f(\mathbf x_k) - f^* - \frac1{2L}\lVert\mathbf g_k\rVert^2 \le (1 - \frac\mu L)(f(\mathbf x_k) - f^*)$. Iterate,
and use $1 - t \le e^{-t}$. $\square$

The proof never used convexity, only PL. That matters: PL holds for some non-convex problems, including
over-parameterised least squares and, locally, wide neural networks near a global minimum (Karimi, Nutini and
Schmidt, 2016; Liu, Zhu and Belkin, 2022). On those, gradient descent converges linearly to a *global* minimum.

### Quadratics, exactly

**Theorem 3.** Let $f(\mathbf x) = \frac12\mathbf x^\top H\mathbf x - \mathbf b^\top\mathbf x$ with $H$ symmetric, eigenvalues $0 < \mu = \lambda_1 \le \dots \le \lambda_d = L$.
Then $\mathbf x_k - \mathbf x^* = (I - \eta H)^k(\mathbf x_0 - \mathbf x^*)$, and

1. gradient descent converges from every start if and only if $0 < \eta < 2/L$;
2. $\lVert\mathbf x_k - \mathbf x^*\rVert \le \rho(\eta)^k\lVert\mathbf x_0 - \mathbf x^*\rVert$ with $\rho(\eta) = \max(\lvert 1 - \eta\mu\rvert, \lvert 1 - \eta L\rvert)$, with equality for some start;
3. $\rho$ is minimised by $\eta^* = 2/(\mu + L)$, where $\rho(\eta^*) = \frac{\kappa - 1}{\kappa + 1}$.

*Proof.* $\nabla f(\mathbf x) = H\mathbf x - \mathbf b = H(\mathbf x - \mathbf x^*)$ since $H\mathbf x^* = \mathbf b$, so $\mathbf x_{k+1} - \mathbf x^* = (I - \eta H)(\mathbf x_k - \mathbf x^*)$. Diagonalise
$H = Q\Lambda Q^\top$ with orthogonal $Q$ (the spectral theorem). In the coordinates $\mathbf z = Q^\top(\mathbf x - \mathbf x^*)$ each $z_i$ is
multiplied by $1 - \eta\lambda_i$ per step. All tend to zero for every start iff every $\lvert 1 - \eta\lambda_i\rvert < 1$, i.e.
$0 < \eta < 2/\lambda_i$ for all $i$, i.e. $\eta < 2/L$. The norm is preserved by $Q$, so
$\lVert\mathbf x_k - \mathbf x^*\rVert^2 = \sum_i(1 - \eta\lambda_i)^{2k}z_{i,0}^2 \le \max_i\lvert 1 - \eta\lambda_i\rvert^{2k}\lVert\mathbf z_0\rVert^2$, with equality when $\mathbf z_0$ lies
along the worst eigenvector. The map $\lambda \mapsto \lvert 1 - \eta\lambda\rvert$ is convex, so its maximum over $[\mu, L]$ is at an endpoint. As $\eta$
grows, $\lvert 1 - \eta\mu\rvert$ falls and $\lvert 1 - \eta L\rvert$ eventually rises; the max is smallest where they're equal, $1 - \eta\mu = \eta L - 1$,
giving $\eta^* = 2/(\mu + L)$ and $\rho = (L - \mu)/(L + \mu)$. $\square$

With $\eta^*$, accuracy $\varepsilon$ in distance takes about $\frac{\kappa}{2}\ln\frac1\varepsilon$ steps, since $\ln\frac{\kappa+1}{\kappa-1} \approx 2/\kappa$.
For general $L$-smooth, $\mu$-strongly convex $f$ the same contraction holds with $\eta = 2/(\mu + L)$; the proof replaces the eigenvalues
by the co-coercivity inequality $(\nabla f(\mathbf x) - \nabla f(\mathbf y))^\top(\mathbf x - \mathbf y) \ge \frac{\mu L}{\mu + L}\lVert\mathbf x - \mathbf y\rVert^2 + \frac1{\mu + L}\lVert\nabla f(\mathbf x) - \nabla f(\mathbf y)\rVert^2$
(Nesterov, *Lectures on Convex Optimization*, Thm 2.1.12 and 2.1.15).

### Lower bounds

A *first-order method* is any algorithm whose iterates satisfy $\mathbf x_k \in \mathbf x_0 + \operatorname{span}\{\nabla f(\mathbf x_0), \dots, \nabla f(\mathbf x_{k-1})\}$.
Gradient descent, heavy ball, Nesterov's method and conjugate gradients all qualify.

**Theorem 4 (Nesterov, Thm 2.1.7).** For every $k$ with $1 \le k \le \frac{n-1}{2}$ and every $L > 0$ there is a convex, $L$-smooth quadratic
$f$ on $\mathbb R^n$ such that every first-order method started at $\mathbf x_0 = \mathbf 0$ has

$$
f(\mathbf x_k) - f^* \ge \frac{3L\lVert\mathbf x_0 - \mathbf x^*\rVert^2}{32(k+1)^2}.
$$

*Proof.* For $m \le n$ let $A_m$ be the $n\times n$ matrix with the tridiagonal $m\times m$ block $\operatorname{tridiag}(-1, 2, -1)$ in its top-left corner and
zeros elsewhere, and let $f_m(\mathbf x) = \frac L4\big(\frac12\mathbf x^\top A_m\mathbf x - x_1\big)$. Then $0 \preceq A_m \preceq 4I$ (Gershgorin), so $f_m$ is convex and $L$-smooth.

*Support grows by one per step.* Let $\mathbb R^{n}_i$ be the vectors whose coordinates beyond $i$ are zero. Because $A_m$ is tridiagonal,
$\nabla f_m(\mathbf x) = \frac L4(A_m\mathbf x - \mathbf e_1) \in \mathbb R^n_{i+1}$ whenever $\mathbf x \in \mathbb R^n_i$. By induction every first-order iterate satisfies $\mathbf x_k \in \mathbb R^n_k$.

*The best you can do with support $k$.* The minimiser of $f_m$ restricted to its first $m$ coordinates solves the
tridiagonal system, giving $\bar x_i = 1 - \frac{i}{m+1}$ for $i \le m$, and $f_m^* = \frac L8\big(-1 + \frac1{m+1}\big)$. On $\mathbb R^n_k$ the function
$f_{2k+1}$ agrees with $f_k$ (the extra chain terms involve only zero coordinates, except $\frac12 x_k^2$, which $f_k$ also has),
so $f_{2k+1}(\mathbf x_k) \ge f_k^*$.

*Put it together.* Take $f = f_{2k+1}$. Then

$$
f(\mathbf x_k) - f^* \ge f_k^* - f_{2k+1}^* = \frac L8\Big(\frac1{k+1} - \frac1{2k+2}\Big) = \frac{L}{16(k+1)},
\qquad
\lVert\mathbf x^*\rVert^2 = \sum_{i=1}^{2k+1}\Big(1 - \frac{i}{2k+2}\Big)^2 \le \frac{2k+2}{3}.
$$

Dividing, $f(\mathbf x_k) - f^* \ge \frac{L}{16(k+1)}\cdot\frac{3}{2k+2}\lVert\mathbf x^*\rVert^2 = \frac{3L\lVert\mathbf x_0 - \mathbf x^*\rVert^2}{32(k+1)^2}$. $\square$

The condition $k \le (n-1)/2$ is essential: in $n$ dimensions conjugate gradients solves a quadratic exactly in $n$ steps,
so lower bounds are statements about the regime $k \ll n$, which is the regime of machine learning. The same chain,
with a strongly convex term added, gives the strongly convex lower bound
$\lVert\mathbf x_k - \mathbf x^*\rVert \ge \big(\frac{\sqrt\kappa - 1}{\sqrt\kappa + 1}\big)^k\lVert\mathbf x_0 - \mathbf x^*\rVert$ (Nesterov, Thm 2.1.13). Gradient descent's
$1/k$ and $\kappa$ are therefore *not* optimal; Nesterov's accelerated gradient attains $1/k^2$ and $\sqrt\kappa$, which
<a href="/math/optimisation/momentum-and-adam/">momentum and Adam</a> derives.

### Going deeper: non-convex functions

**Theorem 5.** If $f$ is $L$-smooth and bounded below by $f_{\inf}$, gradient descent with $\eta = 1/L$ satisfies

$$
\min_{0 \le i < k}\lVert\nabla f(\mathbf x_i)\rVert^2 \le \frac{2L\big(f(\mathbf x_0) - f_{\inf}\big)}{k}.
$$

*Proof.* Sum Lemma 2 over $i < k$: $\frac1{2L}\sum_{i<k}\lVert\mathbf g_i\rVert^2 \le f(\mathbf x_0) - f(\mathbf x_k) \le f(\mathbf x_0) - f_{\inf}$. The minimum is at most the average. $\square$

So a point with $\lVert\nabla f\rVert \le \varepsilon$ is found within $2L(f(\mathbf x_0) - f_{\inf})/\varepsilon^2$ steps, and for first-order methods on
general smooth non-convex functions the $\varepsilon^{-2}$ is again optimal (Carmon, Duchi, Hinder and Sidford, 2020).

**Strict saddles.** A critical point $\mathbf x^\circ$ is a *strict saddle* if $\nabla^2 f(\mathbf x^\circ)$ has a negative eigenvalue $-\gamma$. Near it,
gradient descent is approximately the linear map $I - \eta\nabla^2 f(\mathbf x^\circ)$, which multiplies the component along that
eigenvector by $1 + \eta\gamma > 1$. Lee, Simchowitz, Jordan and Recht (2016) turned this into a theorem: if $f$ is $C^2$
and $L$-smooth and $\eta < 1/L$, the set of starting points from which gradient descent converges to a strict saddle has
measure zero. The proof is the stable manifold theorem: the starting points that flow into the saddle form a manifold of
dimension below $d$. Two caveats keep this honest. It is a statement about *limits*: Du et al. (2017) built smooth
functions on which gradient descent takes exponentially long to escape a sequence of saddles. And it says nothing about
bad local minima. Adding noise (perturbed gradient descent, or the noise in SGD) gives escape in polynomial time.

## 8. Pitfalls

- **Treating the bound as a prediction.** $(1 - 1/\kappa)^k$ is a worst case over starts and functions. Example (a) beat it by
  orders of magnitude. Bounds tell you how the cost scales with $\kappa$ and $\varepsilon$, not the step count on your problem.
- **Using a local curvature as $L$.** $L$ must bound the curvature everywhere the iterates go. $x^4$ is not $L$-smooth on $\mathbb R$ for
  any $L$, and a step that is safe near the minimum can blow up from far away.
- **"Convex, so linear convergence."** Linear needs $\mu > 0$ or PL. Logistic regression on separable data is convex with no
  minimiser at all, and gradient descent drifts to infinity with the loss decaying like $1/k$.
- **Confusing gap and distance rates.** Theorem 2 is about $f(\mathbf x_k) - f^*$ and Theorem 3 about $\lVert\mathbf x_k - \mathbf x^*\rVert$. Strong convexity
  links them: $\frac\mu2\lVert\mathbf x - \mathbf x^*\rVert^2 \le f(\mathbf x) - f^* \le \frac L2\lVert\mathbf x - \mathbf x^*\rVert^2$.
- **Reading "no method beats $1/k^2$" as "for every function".** Lower bounds are about the worst function in a class. On a
  given problem, second-order methods or a clever preconditioner can do far better.

## 9. Simulation

[`sims/gd_rates.py`](/math/optimisation/gd-rates/sims/gd_rates/) runs example (a) at the four step sizes, checks the descent lemma at
2,000 random points of a logistic loss, checks Theorem 1 on the Huber function at every step, builds Nesterov's chain for
$k = 10$ and $k = 50$ and confirms the support grows by one coordinate per step and the lower bound holds, checks Theorem 5 on
$\frac12x^2 + \cos 3y$, and starts 1,000 runs within $10^{-6}$ of a saddle to watch every one escape.

## 12. Connections

- **← <Ref to="math/optimisation/convexity-and-constraints">convexity and constraints</Ref>:** the first-order condition used in Theorem 1.
- **← <Ref to="math/calculus/taylor-series">Taylor series</Ref>:** Lemma 1 is Taylor's theorem with the remainder bounded.
- **← <Ref to="math/linalg/conditioning-and-norms">conditioning and norms</Ref>:** $\kappa$ is the condition number of the Hessian.
- **← <a href="/math/calculus/gradients/">gradients and the loss bowl</a>:** the $2/\lambda_{\max}$ rule, seen first on a picture.
- **→ <a href="/math/optimisation/momentum-and-adam/">momentum and Adam</a>:** acceleration to $\sqrt\kappa$ and $1/k^2$.
- **→ <a href="/math/optimisation/second-order-methods/">second-order methods</a>:** Newton's method removes $\kappa$ by using the Hessian.
- **→ <a href="/math/optimisation/stochastic-approximation/">stochastic approximation</a>:** the same proofs with noisy gradients and decaying steps.
- **→ <Ref to="ml/nn/stochastic-optimisation">stochastic optimisation</Ref>:** learning-rate rules and warm-up in practice.

## Further reading

- Bubeck, *Convex Optimization: Algorithms and Complexity* (2015), ch. 3: every rate in this chapter in a few lines each. Free on arXiv.
- Nesterov, *Lectures on Convex Optimization* (2018), §2.1: the lower bounds and the classes $\mathcal F_L^{1,1}$ and $\mathcal S_{\mu,L}^{1,1}$, with full proofs.
- Boyd and Vandenberghe, *Convex Optimization*, §9.1–9.3: the same results from the engineer's side, with the condition number front and centre.
- Karimi, Nutini and Schmidt (2016): the PL inequality and why linear convergence doesn't need convexity.
