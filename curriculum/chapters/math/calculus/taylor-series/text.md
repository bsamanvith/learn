# Taylor series and approximation

The tour built the polynomial that matches a function's derivatives at a point, bounded its error,
watched the series converge for some functions and fail for others, and used the quadratic model in
several variables to run Newton's method. This text proves Taylor's theorem in three forms, shows that
the Taylor polynomial is the unique best local polynomial, explains when the series converges to the
function and what sets the radius, proves that Newton's method converges quadratically, and collects
the linearisations used across machine learning.

Notation: $f$ is $C^n$ on an interval $I$ if $f, f', \dots, f^{(n)}$ exist and are continuous there. $a \in I$ is the centre and
$T_{n,a}f(x) = \sum_{k=0}^n\frac{f^{(k)}(a)}{k!}(x - a)^k$ (written $T_n$ when $f$ and $a$ are clear). $R_n = f - T_n$ is the remainder.

## 1. Hook: why $\sin x \approx x$

Engineers write $\sin\theta \approx \theta$ for small angles, statisticians write $\log(1 + r) \approx r$ for small returns, and
physicists write the period of a pendulum as $2\pi\sqrt{\ell/g}$, which is only true because of the first. How small is
"small"? At $\theta = 0.1$ rad (about $6°$), $\sin\theta = 0.0998334$, an error of $0.17\%$. At $\theta = 0.5$ it is $4\%$.

Taylor's theorem turns "approximately" into an inequality: $|\sin\theta - \theta| \le |\theta|^3/6$. It also says what to add
when that isn't good enough, and, for functions like $\log(1 + x)$, where adding more terms stops helping.

## 2. Intuition: a polynomial with the right derivatives

Derivatives at a point describe the function near that point: the value, the slope, how the slope is
changing, how *that* is changing, and so on. A polynomial is the simplest function whose derivatives at a
point are free to choose: the $k$-th derivative of $c_0 + c_1(x - a) + \dots + c_n(x - a)^n$ at $a$ is $k!\,c_k$. So setting
$c_k = f^{(k)}(a)/k!$ gives the polynomial that agrees with $f$ to order $n$.

Why should that be close to $f$? Because $f$ and $T_n$ start together and their first $n$ derivatives start together,
they can only drift apart through the $(n + 1)$-th derivative, and that drift is slow near $a$: it takes $n + 1$
integrations to turn it into a difference of values, giving the factor $(x - a)^{n+1}/(n + 1)!$.

Limits of the picture: "slow drift" needs the next derivative to be modest. For $\log(1 + x)$ at $0$,
$f^{(n+1)}(x) = (-1)^nn!/(1 + x)^{n+1}$ grows like $n!$, which cancels the $(n + 1)!$ in the bound and leaves the geometric
factor $|x|^{n+1}$: fine for $|x| < 1$, hopeless beyond.

## 3. Definition

**Taylor polynomial.** For $f$ with $n$ derivatives at $a$, $T_n(x) = \sum_{k=0}^n\frac{f^{(k)}(a)}{k!}(x - a)^k$. It is the unique polynomial of
degree at most $n$ with $T_n^{(k)}(a) = f^{(k)}(a)$ for $k = 0, \dots, n$.

**Taylor series.** If $f$ is $C^\infty$ near $a$, its Taylor series is $\sum_{k=0}^\infty\frac{f^{(k)}(a)}{k!}(x - a)^k$. It may diverge, or converge
to something other than $f$. $f$ is **analytic** at $a$ if the series converges to $f$ on some interval around $a$.

**Radius of convergence.** For a power series $\sum c_k(x - a)^k$, $\rho = 1/\limsup_k|c_k|^{1/k}$ (with $1/0 = \infty$). The series
converges absolutely for $|x - a| < \rho$ and diverges for $|x - a| > \rho$ (Cauchy–Hadamard).

**Second-order model.** For $f: \mathbb R^n \to \mathbb R$ that is $C^2$, $q(\mathbf h) = f(\mathbf x) + \nabla f(\mathbf x)^\top\mathbf h + \tfrac12\mathbf h^\top H(\mathbf x)\mathbf h$. **Newton's method** is
$\mathbf x_{k+1} = \mathbf x_k - H(\mathbf x_k)^{-1}\nabla f(\mathbf x_k)$, the stationary point of $q$ at $\mathbf x_k$.

## 4. Worked examples

### (a) The standard series

| $f$ | Taylor series at $0$ | converges to $f$ for |
|---|---|---|
| $e^x$ | $\sum x^k/k!$ | all $x$ |
| $\sin x$ | $x - x^3/3! + x^5/5! - \dots$ | all $x$ |
| $\cos x$ | $1 - x^2/2! + x^4/4! - \dots$ | all $x$ |
| $1/(1 - x)$ | $\sum x^k$ | $|x| < 1$ |
| $\log(1 + x)$ | $x - x^2/2 + x^3/3 - \dots$ | $-1 < x \le 1$ |
| $1/(1 + x^2)$ | $1 - x^2 + x^4 - \dots$ | $|x| < 1$ |
| $(1 + x)^\alpha$ | $\sum\binom\alpha kx^k$ | $|x| < 1$ (for $\alpha \notin \mathbb N$) |

### (b) Error bounds that are sharp

- $e$ from $T_{10}$ at $0$: $2.7182818011$, error $2.73\times10^{-8}$; Lagrange's bound with $f^{(11)} \le e < 3$ on $[0, 1]$: $3/11! = 7.5\times10^{-8}$.
- $\sin0.1 \approx 0.1 - 0.1^3/6 = 0.0998333$; error $8.331\times10^{-8}$, bound $0.1^5/120 = 8.333\times10^{-8}$. Since $\sin$'s Taylor polynomial of degree 3 is also of degree 4, the bound uses the fifth derivative.
- $\sqrt{1.1}$ at $a = 1$: $T_1 = 1.05$ (error $1.2\times10^{-3}$), $T_2 = 1.04875$ (error $5.9\times10^{-5}$), $T_3 = 1.0488125$ (error $3.7\times10^{-6}$).

### (c) Slow and failed convergence

- $\log2 = 1 - \tfrac12 + \tfrac13 - \dots$: at the edge of the interval, $1000$ terms give $0.69265$ against $0.69315$, an error of $5\times10^{-4}$. Convergence at the boundary is painfully slow.
- $1/(1 + x^2)$ at $x = 0.9$: $10$, $20$, $40$ terms give $0.6069$, $0.5591$, $0.5526$ against $0.5525$. At $x = 1.1$ they give $4.1$, $25.2$, $1122$: divergence, though the function is $0.4525$ there.

### (d) Newton's method

On $x^2 - 2$ from $x_0 = 1$ (Newton for a root, the same idea one derivative down): errors $0.414$, $0.0858$, $2.45\times10^{-3}$,
$2.12\times10^{-6}$, $1.59\times10^{-12}$. Each error is about $0.35$ times the square of the previous one, as Theorem 6 predicts with
$M/2m = 1/(2\sqrt2)$.

On the banana $f = (1 - x)^2 + 5(y - x^2)^2$ from $(-1.2, 1.3)$, pure Newton gives $f = 4.94, 5.18, 1.32, 4.40, 0.026, 0.0035, 10^{-8}, 5\times10^{-16}$:
not monotone at first (the model is poor and the Hessian can be badly conditioned far away), then quadratic.
In practice Newton is combined with a line search or trust region.

### (e) The delta method

$X \sim \mathcal N(2, 0.1^2)$ and $Y = \log X$. First order: $\operatorname{sd}Y \approx |g'(2)|\cdot0.1 = 0.05$. Simulation with $10^6$ draws: $0.0502$. The
second-order term shifts the mean: $\mathbb EY \approx \log2 - \tfrac12\cdot\tfrac14\cdot0.01 = \log2 - 0.00125$.

## 5. Faded example

Approximate $\cos0.2$ with an error below $10^{-6}$.

1. The Taylor series of $\cos$ at $0$ is $\underline{\quad}$.
2. $T_2(0.2) = \underline{\quad}$; Lagrange's bound (using that $T_2 = T_3$) is $0.2^4/4! = \underline{\quad}$. Not enough.
3. $T_4(0.2) = \underline{\quad}$, with bound $0.2^6/6! = \underline{\quad}$.
4. The true value is $0.98006658$, so the error of $T_4$ is $\underline{\quad}$.

<details><summary>Check</summary>

1. $1 - x^2/2 + x^4/24 - x^6/720 + \dots$
2. $0.98$; $6.7\times10^{-5}$.
3. $0.98 + 0.0016/24 = 0.9800667$; $8.9\times10^{-8}$.
4. $8.9\times10^{-8}$, essentially the next term.
</details>

## 6. Quick checks

1. Write $T_2$ of $f$ at $a$.
2. What is the Lagrange form of the remainder?
3. Is every $C^\infty$ function equal to its Taylor series near each point?
4. What decides the radius of convergence of $1/(1 + x^2)$ at $a$?

<details><summary>Answers</summary>

1. $f(a) + f'(a)(x - a) + \tfrac12f''(a)(x - a)^2$.
2. $R_n(x) = f^{(n+1)}(\xi)(x - a)^{n+1}/(n + 1)!$ for some $\xi$ between $a$ and $x$.
3. No: $e^{-1/x^2}$ (with $f(0) = 0$) is $C^\infty$ with all derivatives zero at $0$.
4. The distance from $a$ to the poles $\pm i$: $\sqrt{a^2 + 1}$.
</details>

## 7. Theory

**Theorem 1 (Taylor's theorem, Lagrange form).** If $f$ is $C^n$ on $[a, x]$ (or $[x, a]$) and $f^{(n+1)}$ exists on the open
interval, then for some $\xi$ strictly between $a$ and $x$,

$$
f(x) = T_n(x) + \frac{f^{(n+1)}(\xi)}{(n + 1)!}(x - a)^{n+1}.
$$

*Proof.* Fix $x \ne a$ and choose the constant $K$ so that $g(t) = f(x) - \sum_{k=0}^n\frac{f^{(k)}(t)}{k!}(x - t)^k - K\frac{(x - t)^{n+1}}{(n + 1)!}$ has $g(a) = 0$. Also
$g(x) = f(x) - f(x) = 0$. Differentiating, the sum telescopes:

$$
g'(t) = -\frac{f^{(n+1)}(t)}{n!}(x - t)^n + K\frac{(x - t)^n}{n!}.
$$

By Rolle's theorem $g'(\xi) = 0$ for some $\xi$ between $a$ and $x$, so $K = f^{(n+1)}(\xi)$, and $g(a) = 0$ is the claim. ∎

**Theorem 2 (integral form).** If $f$ is $C^{n+1}$ on the interval, $R_n(x) = \frac1{n!}\int_a^xf^{(n+1)}(t)(x - t)^n\,dt$.

*Proof.* Induction on $n$. For $n = 0$ it is the fundamental theorem of calculus. Integrating by parts,
$\frac1{n!}\int_a^xf^{(n+1)}(t)(x - t)^ndt = \frac{f^{(n+1)}(a)}{(n + 1)!}(x - a)^{n+1} + \frac1{(n + 1)!}\int_a^xf^{(n+2)}(t)(x - t)^{n+1}dt$, which is $R_n = (\text{next term}) + R_{n+1}$. ∎

The integral form is the one that generalises: to vector-valued $f$, where there is no single $\xi$, and to error
analysis of ODE solvers.

**Theorem 3 (uniqueness, Peano form).** If $f$ is $C^n$ near $a$, then $f(x) = T_n(x) + o((x - a)^n)$. Conversely, if $p$ is a polynomial
of degree at most $n$ with $f(x) - p(x) = o((x - a)^n)$, then $p = T_n$.

*Proof.* By Theorem 1 with $n - 1$, $f - T_{n-1} = \frac{f^{(n)}(\xi)}{n!}(x - a)^n$, so $f - T_n = \frac{f^{(n)}(\xi) - f^{(n)}(a)}{n!}(x - a)^n = o((x - a)^n)$ by continuity of $f^{(n)}$.
For uniqueness, $q = p - T_n$ is a polynomial of degree $\le n$ with $q(x) = o((x - a)^n)$. If $q \ne 0$, let $c_k(x - a)^k$ be its lowest
nonzero term; then $q(x)/(x - a)^k \to c_k \ne 0$, contradicting $q = o((x - a)^n)$ with $k \le n$. ∎

Uniqueness is a practical tool: any way of producing a polynomial that agrees to order $n$ gives the Taylor
polynomial. For example, substituting $-x^2$ into $1/(1 - u) = 1 + u + u^2 + \dots$ gives the series of $1/(1 + x^2)$ without
computing a single derivative.

**Theorem 4 (when the series converges to $f$).** $f$ equals its Taylor series at $x$ iff $R_n(x) \to 0$. In particular, if
$|f^{(n)}| \le CA^n$ on the interval between $a$ and $x$ for all $n$, then $R_n(x) \to 0$, because $CA^{n+1}|x - a|^{n+1}/(n + 1)! \to 0$. This covers
$e^x$, $\sin$ and $\cos$ for every $x$ ($A = 1$, or $C = e^{|x|}$).

**Example 5 (smooth but not analytic).** Let $f(x) = e^{-1/x^2}$ for $x \ne 0$ and $f(0) = 0$. For $x \ne 0$, induction shows
$f^{(n)}(x) = P_n(1/x)e^{-1/x^2}$ for a polynomial $P_n$, and $u^ke^{-u^2} \to 0$ as $u \to \infty$ for every $k$. So each $f^{(n)}$ extends continuously to $0$
with value $0$, and the difference quotients at $0$ confirm $f^{(n)}(0) = 0$. The Taylor series is $0$, and $R_n(x) = f(x) > 0$ for
every $x \ne 0$ and every $n$. This function is the standard ingredient of smooth "bump" functions.

**Why the radius is what it is.** A power series with radius $\rho$ defines a function of a *complex* variable on
the disc $|z - a| < \rho$, and the theory of analytic functions shows that $\rho$ is exactly the distance from $a$ to the
nearest point where the function cannot be continued analytically. For $\log(1 + x)$ that point is $-1$; for $1/(1 + x^2)$
it is $\pm i$; for $e^x$ there is none. Real analysis alone cannot see why $1/(1 + x^2)$ has radius $1$; complex analysis
explains it in one line. (Trefethen's ATAP ch. 8 has the details and the pictures.)

**Theorem 6 (Newton's method converges quadratically).** In one variable, suppose $g(r) = 0$, $g$ is $C^2$ near $r$, $|g'| \ge m > 0$
and $|g''| \le M$ near $r$. Then Newton's iteration $x_{k+1} = x_k - g(x_k)/g'(x_k)$ satisfies $|x_{k+1} - r| \le \frac M{2m}|x_k - r|^2$ for $x_k$ close
enough to $r$; so once $\frac M{2m}|x_0 - r| < 1$, it converges and the number of correct digits roughly doubles each step.

*Proof.* Taylor at $x_k$ with Lagrange remainder: $0 = g(r) = g(x_k) + g'(x_k)(r - x_k) + \tfrac12g''(\xi)(r - x_k)^2$. Divide by $g'(x_k)$ and
rearrange: $x_k - \frac{g(x_k)}{g'(x_k)} - r = \frac{g''(\xi)}{2g'(x_k)}(x_k - r)^2$. The left side is $x_{k+1} - r$. ∎

For minimisation, apply it to $g = f'$; in $\mathbb R^n$ the same argument with the integral remainder gives
$\lVert\mathbf e_{k+1}\rVert \le \frac{L}{2m}\lVert\mathbf e_k\rVert^2$ when $H$ is $L$-Lipschitz and $\lVert H^{-1}\rVert \le 1/m$ near the minimiser (Nocedal and Wright, Theorem 3.5).

**Theorem 7 (second order in many variables).** If $f: \mathbb R^n \to \mathbb R$ is $C^2$, then
$f(\mathbf x + \mathbf h) = f(\mathbf x) + \nabla f(\mathbf x)^\top\mathbf h + \tfrac12\mathbf h^\top H(\mathbf x)\mathbf h + o(\lVert\mathbf h\rVert^2)$. This is Theorem 1 applied to $t \mapsto f(\mathbf x + t\mathbf h)$; see
[Jacobians and Hessians](/math/calculus/jacobians-and-hessians/), Theorem 2.

### Going deeper

- **Borel's theorem.** *Any* sequence of numbers is the sequence of derivatives at $0$ of some $C^\infty$ function. So
  the Taylor series of a smooth function can have radius $0$.
- **Asymptotic series.** Stirling's series for $\log n!$ diverges for every $n$, yet truncating it after a few terms
  gives superb approximations for large $n$. "Converges" and "is useful" are different properties.
- **Better polynomials on an interval.** Taylor is the best polynomial *at a point*. Over an interval, Chebyshev
  interpolation is nearly optimal and converges at a rate set by the largest ellipse of analyticity (Trefethen).
- **Padé approximants** use rational functions $p/q$ matched to the Taylor series, and can see past poles that
  stop the series.
- **Taylor-mode autodiff** propagates truncated Taylor series through a program, giving all derivatives up to
  order $k$ in one pass. It is used for higher-order ODE solvers and in some diffusion-model samplers.

## 8. Pitfalls

- **The remainder's $\xi$ depends on $x$.** You can't pick it; bound $|f^{(n+1)}|$ over the whole interval.
- **More terms are not always better.** Outside the radius of convergence, the error grows with $n$. Inside but
  near the edge, convergence can be very slow (the series for $\log2$).
- **Smooth is not analytic.** $e^{-1/x^2}$ shows that matching every derivative at a point says nothing about the
  function a little way off.
- **Linearisation hides curvature.** The delta method's standard error is fine for small spreads, but
  $\mathbb E\log X < \log\mathbb EX$ (Jensen) is a second-order effect that the first-order expansion misses entirely.
- **Newton far from the solution.** The quadratic model can be a saddle or a dome (an indefinite or negative
  definite Hessian), and the step goes to the wrong kind of point. Use a line search, a trust region, or
  modify the Hessian.

## 9. Simulation

[`sims/taylor.py`](/math/calculus/taylor-series/sims/taylor/) recomputes the hook, every error bound in (b), the slow and divergent
partial sums in (c), Newton on $x^2 - 2$ and on the banana, the delta method by simulation, the faded
example, the softplus expansion, and the flat function's derivatives at $0$, and checks Euler's method's
$O(h)$ global error against a second-order method's $O(h^2)$.

## 12. Connections

- **← <Ref to="math/calculus/derivatives">derivatives</Ref>:** the coefficients, and the mean value theorem behind the remainder.
- **← <Ref to="math/calculus/sequences-and-series">sequences and series</Ref>:** convergence of the power series, and the radius.
- **→ <Ref to="math/optimisation/second-order-methods">second-order methods</Ref>:** Newton's method minimises the quadratic model, and Theorem 6 is why it is fast.
- **→ <Ref to="ml/generative/score-and-guidance">score-based diffusion</Ref>:** samplers discretise a probability-flow ODE or reverse SDE; Euler's step is first-order Taylor, and higher-order solvers cancel more terms.
- **→ [Jacobians and Hessians](/math/calculus/jacobians-and-hessians/):** the second-order model in many variables.

## Further reading

- Spivak, *Calculus*, ch. 20 (Taylor polynomials) and ch. 23–24 (series and uniform convergence).
- Abbott, *Understanding Analysis*, §6.6: Taylor's theorem and the non-analytic smooth function.
- Trefethen, *Approximation Theory and Approximation Practice*, ch. 8: convergence and singularities.
- Nocedal and Wright, *Numerical Optimization*, §3.3: Newton's method and its convergence.
- 3Blue1Brown, *Essence of Calculus*, ch. 11: Taylor series, animated.
