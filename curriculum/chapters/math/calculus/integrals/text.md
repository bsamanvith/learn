# Integrals and the fundamental theorem

The tour defined the integral as a limit of slice sums, compared the error rates of five rules, watched
the area function grow at the rate $f$, reversed the chain and product rules, met integrals over infinite
intervals, and read integrals as averages. This text defines the Riemann integral through upper and lower
sums, proves that continuous and monotone functions are integrable, proves both halves of the
fundamental theorem, substitution and parts, derives the error of the midpoint and trapezoid rules, and
sets up improper integrals and expectations.

Notation: a *partition* $P$ of $[a, b]$ is $a = x_0 < x_1 < \dots < x_n = b$, with mesh $\lVert P\rVert = \max_i(x_i - x_{i-1})$ and $\Delta x_i = x_i - x_{i-1}$. $f$ is bounded on
$[a, b]$ throughout §3–§7 unless the integral is improper. $M_i = \sup_{[x_{i-1}, x_i]}f$ and $m_i = \inf_{[x_{i-1}, x_i]}f$.

## 1. Hook: two problems that turned out to be one

For two thousand years, finding areas (Archimedes' parabola, Kepler's wine barrels) and finding tangents
(Fermat, Descartes) were separate arts with separate tricks. In the 1660s and 1670s Barrow, Newton and
Leibniz saw that they are inverse problems: the rate at which area accumulates under a curve is the
height of the curve. Every table of integrals is a table of derivatives read backwards.

The same theorem is what makes probability computable. A density $p$ is a function whose integral over a
set is the probability of the set; the CDF $F(x) = \int_{-\infty}^xp$ has $F' = p$; and every expectation, entropy,
KL divergence and evidence lower bound in machine learning is an integral.

## 2. Intuition: accumulation

Picture a car's speedometer reading $v(t)$. Over a short interval of length $h$ the car covers about $v(t)h$,
and the total distance is the sum of many such pieces: $\int_a^bv(t)dt$. If $s(t)$ is the odometer reading,
the same distance is $s(b) - s(a)$, and $s' = v$. So *the integral of a rate is the net change of the
quantity*. That is the fundamental theorem.

Why the slice sums converge: on a thin slice a continuous $f$ barely changes, so it hardly matters where
in the slice you measure its height. Upper and lower sums (tallest and shortest heights on each slice)
squeeze together as the slices thin. A function that wildly jumps on every scale, like the indicator of the
rationals, defeats the squeeze, and has no Riemann integral at all.

Why some rules are better: on one slice, $f(x) \approx f(c) + f'(c)(x - c)$. The left rule uses the height at the edge
and misses the linear term's area, an error proportional to $h^2$ per slice and $h$ in total. The midpoint
rule measures at the centre, where the linear term integrates to zero, so only the curvature term $h^3$
per slice, $h^2$ in total, remains.

## 3. Definition

**Darboux sums.** $U(f, P) = \sum M_i\Delta x_i$ and $L(f, P) = \sum m_i\Delta x_i$. Refining $P$ lowers $U$ and raises $L$, and $L(f, P) \le U(f, Q)$ for
any two partitions.

**Riemann integral.** $f$ is integrable on $[a, b]$ if $\sup_PL(f, P) = \inf_PU(f, P)$, and $\int_a^bf$ is this common value. Equivalently, for
every $\varepsilon > 0$ there is a partition with $U(f, P) - L(f, P) < \varepsilon$ (the Riemann criterion). Then every Riemann sum
$\sum f(x_i^*)\Delta x_i$ with $x_i^* \in [x_{i-1}, x_i]$ converges to $\int_a^bf$ as $\lVert P\rVert \to 0$.

**Conventions.** $\int_b^af = -\int_a^bf$, and $\int_a^af = 0$. Area below the axis counts as negative.

**Antiderivative.** $G$ is an antiderivative of $f$ on an interval if $G' = f$ there. Two antiderivatives differ by a constant
(mean value theorem); $\int f(x)dx$ denotes the family $G + C$.

**Improper integral.** $\int_a^\infty f = \lim_{M\to\infty}\int_a^Mf$ if the limit exists, and similarly for an unbounded integrand at an
endpoint. $\int_{-\infty}^\infty f$ needs both halves to converge separately.

**Average and expectation.** The average of $f$ on $[a, b]$ is $\frac1{b - a}\int_a^bf$. For a random variable with density $p$,
$\mathbb E[g(X)] = \int g(x)p(x)dx$ when $\int|g|p < \infty$.

## 4. Worked examples

### (a) Rates of convergence for $\int_0^1e^x\,dx = e - 1 = 1.7182818$

| $n$ | left | right | midpoint | trapezoid | Simpson |
|---|---|---|---|---|---|
| $10$ | $-8.45\times10^{-2}$ | $+8.73\times10^{-2}$ | $-7.16\times10^{-4}$ | $+1.43\times10^{-3}$ | $+6.0\times10^{-8}$ |
| $100$ | $-8.58\times10^{-3}$ | $+8.61\times10^{-3}$ | $-7.16\times10^{-6}$ | $+1.43\times10^{-5}$ | $+6.0\times10^{-12}$ |
| $1000$ | $-8.59\times10^{-4}$ | $+8.59\times10^{-4}$ | $-7.16\times10^{-8}$ | $+1.43\times10^{-7}$ | (rounding) |

The predictions of Theorem 7: left $\approx -\tfrac h2(f(b) - f(a)) = -0.0859$ at $n = 10$; midpoint $\approx -\tfrac{h^2}{24}(f'(b) - f'(a)) = -7.16\times10^{-4}$;
trapezoid twice that with the opposite sign. Simpson's rule, $\tfrac23$ midpoint $+ \tfrac13$ trapezoid, cancels the $h^2$ terms and
is fourth order. Monte Carlo with $n$ uniform samples has standard error $\sigma/\sqrt n$, where
$\sigma^2 = \operatorname{Var}e^U = \frac{e^2 - 1}2 - (e - 1)^2 = 0.242036$: $0.0049$ at $n = 10^4$ (one run: $-1.2\times10^{-3}$).

### (b) The fundamental theorem with a variable limit

$\frac d{dx}\int_0^xe^{-t^2}dt = e^{-x^2}$: at $x = 1$, $0.367879$, matching a difference quotient of $\tfrac{\sqrt\pi}2\operatorname{erf}$. With a variable
upper limit $g(x)$, the chain rule gives $\frac d{dx}\int_a^{g(x)}f = f(g(x))g'(x)$: for $\int_0^{x^2}\sin t\,dt$, $2x\sin x^2$, which is $1.682942$ at $x = 1$.

### (c) Substitution and parts

- $\int_0^1xe^{x^2}dx$, $u = x^2$: $\tfrac12(e - 1) = 0.859141$.
- $\int_0^1xe^xdx$, parts with $u = x$, $v' = e^x$: $[xe^x]_0^1 - [e^x]_0^1 = 1$.
- $\int_1^e\log x\,dx$, parts with $u = \log x$, $v' = 1$: $[x\log x - x]_1^e = 1$.
- $\int_0^{\pi/2}\sin^2x\,dx$: $\sin^2 = \tfrac12(1 - \cos2x)$, so $\frac\pi4$.
- $\Gamma(n + 1) = \int_0^\infty x^ne^{-x}dx$: parts gives $\Gamma(n + 1) = n\Gamma(n)$, $\Gamma(1) = 1$, so $\Gamma(n + 1) = n!$; $\int_0^\infty x^5e^{-x}dx = 120$.

### (d) Improper integrals

$\int_1^Mx^{-p}dx = \frac{M^{1-p} - 1}{1 - p}$ ($p \ne 1$) or $\log M$ ($p = 1$). At $M = 10, 10^3, 10^6$: for $p = \tfrac12$, $4.32, 61.2, 1998$; for $p = 1$,
$2.30, 6.91, 13.8$; for $p = 2$, $0.9, 0.999, 0.999999$. Near zero the roles swap: $\int_0^1x^{-1/2}dx = 2$ but $\int_0^1x^{-1}dx = \infty$.

The Dirichlet integral $\int_0^\infty\frac{\sin x}xdx = \frac\pi2$ converges but not absolutely: $\int_0^{200\pi} = 1.56920$ against $\pi/2 = 1.57080$, and
$\int_0^\infty\frac{|\sin x|}x = \infty$ (each lobe contributes at least $\frac2{(k + 1)\pi}$, a harmonic series).

### (e) Averages and expectations

- The average of $\sin$ on $[0, \pi]$ is $\frac1\pi\int_0^\pi\sin = \frac2\pi = 0.63662$.
- $X \sim \operatorname{Exp}(1)$, $p(x) = e^{-x}$ on $[0, \infty)$: $\mathbb E[X^2] = \Gamma(3) = 2$.
- $Z \sim \mathcal N(0, 1)$: $\mathbb E[\max(Z, 0)] = \int_0^\infty z\frac{e^{-z^2/2}}{\sqrt{2\pi}}dz = \frac1{\sqrt{2\pi}}[-e^{-z^2/2}]_0^\infty = 0.39894$ (simulated: $0.39881$).

## 5. Faded example

Compute $\int_0^2x\sqrt{1 + x^2}\,dx$.

1. Substitute $u = \ \_\_$, so $du = \ \_\_\,dx$.
2. The limits become $u = \ \_\_$ to $u = \ \_\_$.
3. The integral is $\tfrac12\int\ \_\_\,du = \ \_\_$.

<details><summary>Check</summary>

1. $u = 1 + x^2$, $du = 2x\,dx$.
2. $1$ to $5$.
3. $\tfrac12\int_1^5u^{1/2}du = \tfrac13(5^{3/2} - 1) = 3.393447$.
</details>

## 6. Quick checks

1. State both parts of the fundamental theorem.
2. Why is the midpoint rule second order while the left rule is first order?
3. For which $p$ does $\int_1^\infty x^{-p}dx$ converge? $\int_0^1x^{-p}dx$?
4. Write $\int_0^1g(x)dx$ as an expectation.

<details><summary>Answers</summary>

1. If $f$ is continuous, $F(x) = \int_a^xf$ has $F' = f$; and if $G' = f$ on $[a, b]$ with $f$ integrable, $\int_a^bf = G(b) - G(a)$.
2. Measuring at the centre of each slice makes the linear term of $f$ integrate to zero; only the curvature term is left.
3. $p > 1$; $p < 1$.
4. $\mathbb E[g(U)]$ for $U \sim \operatorname{Uniform}(0, 1)$.
</details>

## 7. Theory

**Theorem 1 (continuous functions are integrable).** If $f$ is continuous on $[a, b]$, it is integrable.

*Proof.* By Heine–Cantor ([limits and continuity](/math/calculus/limits-and-continuity/), Theorem 9) $f$ is uniformly continuous: given $\varepsilon$, there is $\delta$
with $|f(x) - f(y)| < \frac\varepsilon{b - a}$ whenever $|x - y| < \delta$. For any partition with mesh below $\delta$, $M_i - m_i \le \frac\varepsilon{b - a}$ on every slice, so
$U - L < \varepsilon$. ∎

**Theorem 2 (monotone functions are integrable).** *Proof.* For increasing $f$ and the uniform partition into $n$ slices,
$U - L = \sum(f(x_i) - f(x_{i-1}))\frac{b - a}n = (f(b) - f(a))\frac{b - a}n \to 0$; the sum telescopes. ∎

Monotone functions can have infinitely many jumps, so integrability is much weaker than continuity.
**Not integrable:** the indicator of $\mathbb Q$ on $[0, 1]$ has $U = 1$ and $L = 0$ for every partition.

**Properties.** Integrable functions form a vector space and $\int$ is linear; $f \le g$ implies $\int f \le \int g$; $|\int f| \le \int|f|$;
$\int_a^b = \int_a^c + \int_c^b$. Each follows from the corresponding inequality for Darboux sums.

**Theorem 3 (mean value theorem for integrals).** If $f$ is continuous on $[a, b]$, then $\int_a^bf = f(c)(b - a)$ for some $c \in [a, b]$. More
generally, if $w \ge 0$ is integrable, $\int fw = f(c)\int w$.

*Proof.* With $m = \min f$, $M = \max f$ (extreme value theorem), $m\int w \le \int fw \le M\int w$. So $\int fw/\int w$ (if $\int w > 0$) lies in $[m, M]$,
and the intermediate value theorem gives $c$. ∎

**Theorem 4 (fundamental theorem, part 1).** If $f$ is integrable on $[a, b]$ and continuous at $x$, then $F(x) = \int_a^xf$ is
differentiable at $x$ with $F'(x) = f(x)$.

*Proof.* For $h \ne 0$, $\frac{F(x + h) - F(x)}h - f(x) = \frac1h\int_x^{x+h}(f(t) - f(x))dt$. Given $\varepsilon$, continuity at $x$ gives $\delta$ with $|f(t) - f(x)| < \varepsilon$ for
$|t - x| < \delta$; for $|h| < \delta$ the right side is at most $\varepsilon$ in absolute value. ∎

$F$ is always continuous (in fact Lipschitz, with constant $\sup|f|$), even where $f$ jumps; at a jump $F$ has a corner.

**Theorem 5 (fundamental theorem, part 2).** If $G$ is differentiable on $[a, b]$ with $G' = f$ integrable, then $\int_a^bf = G(b) - G(a)$.

*Proof.* For any partition, the mean value theorem gives $t_i \in (x_{i-1}, x_i)$ with $G(x_i) - G(x_{i-1}) = f(t_i)\Delta x_i$. Summing,
$G(b) - G(a) = \sum f(t_i)\Delta x_i$, which lies between $L(f, P)$ and $U(f, P)$. Since this holds for every $P$, it equals $\int_a^bf$. ∎

Part 2 does not need $f$ continuous, only integrable. (A derivative can exist everywhere and still fail to be
Riemann integrable, which is one reason Lebesgue built a better integral.)

**Theorem 6 (substitution and parts).** (i) If $g$ is $C^1$ on $[a, b]$ and $f$ is continuous on $g([a, b])$, then
$\int_a^bf(g(x))g'(x)dx = \int_{g(a)}^{g(b)}f(u)du$. (ii) If $u, v$ are $C^1$, $\int_a^buv' = [uv]_a^b - \int_a^bu'v$.

*Proof.* (i) Let $F$ be an antiderivative of $f$ (Theorem 4). By the chain rule $(F \circ g)' = (f \circ g)g'$, so by Theorem 5 both sides
equal $F(g(b)) - F(g(a))$. (ii) $(uv)' = u'v + uv'$; integrate with Theorem 5. ∎

**Theorem 7 (error of the elementary rules).** Let $h = (b - a)/n$. If $f$ is $C^1$, the left rule's error is
$-\tfrac h2(f(b) - f(a)) + o(h)$. If $f$ is $C^2$, the midpoint and trapezoid errors are

$$
M_n - \int_a^bf = -\frac{h^2}{24}\int_a^bf'' + o(h^2), \qquad T_n - \int_a^bf = \frac{h^2}{12}\int_a^bf'' + o(h^2),
$$

with exact bounds $|M_n - I| \le \frac{(b - a)h^2}{24}\max|f''|$ and $|T_n - I| \le \frac{(b - a)h^2}{12}\max|f''|$.

*Proof (midpoint).* On a slice $[c - \tfrac h2, c + \tfrac h2]$, Taylor gives $f(x) = f(c) + f'(c)(x - c) + \tfrac12f''(\xi_x)(x - c)^2$. The linear term
integrates to zero by symmetry, so $\int_{\text{slice}}f - hf(c) = \tfrac12\int f''(\xi_x)(x - c)^2dx$, which lies between $\tfrac{h^3}{24}\min f''$ and $\tfrac{h^3}{24}\max f''$
on the slice. Sum over slices: $I - M_n = \frac{h^2}{24}\sum f''(\eta_i)h$, a Riemann sum for $\frac{h^2}{24}\int f''$. The trapezoid case is the same
with the expansion about an endpoint. ∎

**Theorem 8 (comparison for improper integrals).** If $0 \le f \le g$ on $[a, \infty)$ and $\int_a^\infty g < \infty$, then $\int_a^\infty f < \infty$.
If $\int|f| < \infty$ (absolute convergence) then $\int f$ converges.

*Proof.* $M \mapsto \int_a^Mf$ is increasing and bounded by $\int_a^\infty g$, so it converges (monotone convergence for functions of $M$).
For the second claim apply the first to $f^+ = \max(f, 0)$ and $f^- = \max(-f, 0)$, both at most $|f|$. ∎

So $\int_{-\infty}^\infty e^{-x^2}dx$ converges: $e^{-x^2} \le e^{-|x| + 1/4}$ (since $x^2 - |x| + \tfrac14 = (|x| - \tfrac12)^2 \ge 0$). Its value $\sqrt\pi$ is computed in
[multiple integrals](/math/calculus/multiple-integrals/).

**Monte Carlo.** If $U_1, \dots, U_n$ are independent uniform on $[a, b]$, $\hat I_n = \frac{b - a}n\sum f(U_i)$ has mean $\int_a^bf$ and standard
deviation $(b - a)\sigma_f/\sqrt n$, where $\sigma_f^2$ is the variance of $f(U)$. In $d$ dimensions a grid rule with $n$ points has spacing
$n^{-1/d}$ and error like $n^{-2/d}$ (midpoint), while Monte Carlo stays at $n^{-1/2}$: it wins as soon as $d > 4$.

### Going deeper

- **Lebesgue's criterion.** A bounded function is Riemann integrable iff its set of discontinuities has measure
  zero (it can be covered by intervals of arbitrarily small total length). Thomae's function is integrable,
  with integral $0$; the indicator of $\mathbb Q$ is not (Abbott, §7.6).
- **The Lebesgue integral** slices the range instead of the domain, integrates the indicator of $\mathbb Q$ (to $0$),
  and has the monotone and dominated convergence theorems, which let you swap limits and integrals.
  It is the integral of measure-theoretic probability.
- **Euler–Maclaurin** expands $T_n - I$ in even powers of $h$ with Bernoulli-number coefficients. It explains why
  the trapezoid rule is spectrally accurate for smooth periodic functions, and gives Richardson extrapolation
  and Romberg integration.
- **Gaussian quadrature** chooses $n$ nodes and weights to integrate polynomials of degree $2n - 1$ exactly, and is
  how libraries compute one-dimensional integrals.
- **Quasi-Monte Carlo** replaces random points by low-discrepancy sequences, with error close to $1/n$ for smooth
  integrands in moderate dimension.

## 8. Pitfalls

- **Forgetting to change the limits** in a substitution, or changing them and then also substituting back.
- **Antiderivatives across a singularity.** $\int_{-1}^1x^{-2}dx$ is not $[-1/x]_{-1}^1 = -2$: the integrand is positive and the
  integral diverges. Theorem 5 needs $G' = f$ on the *whole* interval.
- **Signed area.** $\int_0^{2\pi}\sin = 0$. For total area, integrate $|f|$.
- **"Improper" is not "divergent".** Many improper integrals converge; decide with Theorem 8 before computing.
- **Splitting $\int_{-\infty}^\infty$ symmetrically.** $\lim_{M\to\infty}\int_{-M}^Mx\,dx = 0$, but $\int_{-\infty}^\infty x\,dx$ does not exist. A Cauchy random variable has
  no mean for the same reason.
- **Trusting Monte Carlo's error bar** for heavy-tailed integrands, where $\sigma_f$ is infinite.

## 9. Simulation

[`sims/integrals.py`](/math/calculus/integrals/sims/integrals/) reproduces the hook's right sums, the error table in (a) with the predicted
leading terms, Monte Carlo at three sample sizes, the fundamental-theorem derivatives by difference
quotients, every substitution and parts example by Simpson's rule, the improper integrals and the
Dirichlet integral, and the expectations in (e).

## 12. Connections

- **← <Ref to="math/calculus/derivatives">derivatives</Ref>:** the mean value theorem proves part 2, and every derivative rule gives an integration rule.
- **← <Ref to="math/calculus/limits-and-continuity">limits and continuity</Ref>:** uniform continuity makes continuous functions integrable; the extreme and intermediate value theorems give the mean value theorem for integrals.
- **→ <Ref to="math/statistics/monte-carlo">Monte Carlo</Ref>:** an integral is an expectation, estimated by an average with error $\sigma/\sqrt n$ in any dimension.
- **→ [multiple integrals](/math/calculus/multiple-integrals/):** iterated integrals, change of variables, and the Gaussian integral.
- **→ [sequences and series](/math/calculus/sequences-and-series/):** the integral test, and improper integrals as continuous series.
- **→ [Taylor series](/math/calculus/taylor-series/):** the integral form of the remainder is the fundamental theorem applied repeatedly.

## Further reading

- Spivak, *Calculus*, ch. 13–14 (the integral and the fundamental theorem) and ch. 18–19 (techniques).
- Abbott, *Understanding Analysis*, ch. 7: the Riemann integral and Lebesgue's criterion.
- Rudin, *Principles of Mathematical Analysis*, ch. 6.
- 3Blue1Brown, *Essence of Calculus*, ch. 8–9: integration, and why area and slope are inverse.
