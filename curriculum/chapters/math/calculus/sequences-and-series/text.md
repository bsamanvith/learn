# Sequences and series

The tour defined convergence, summed the geometric series, compared partial sums of $p$-series against
their limits, rearranged the alternating harmonic series to a target, and differentiated a power series
term by term. This text proves the monotone convergence theorem and the Cauchy criterion from
completeness, proves each convergence test, proves Riemann's rearrangement theorem, and establishes the
radius of convergence and term-by-term differentiation of power series.

Notation: a sequence is $(a_n)_{n\ge1}$ (or from $n = 0$). The partial sums of $\sum a_n$ are $S_N = \sum_{n\le N}a_n$, and the series
*converges to* $S$ if $S_N \to S$. $\limsup_na_n = \lim_{N\to\infty}\sup_{n\ge N}a_n$.

## 1. Hook: Zeno, Oresme and the discount factor

Zeno argued that a runner can never finish a race: first half the distance, then half the remainder, and
so on, infinitely many steps. The answer is that $\tfrac12 + \tfrac14 + \tfrac18 + \dots = 1$, so infinitely many steps can take
finite time. Around 1350 Nicole Oresme showed the opposite surprise: $1 + \tfrac12 + \tfrac13 + \dots$ is infinite, even though
its terms shrink to zero.

The same question sits under reinforcement learning. An agent that values a reward $t$ steps away at $\gamma^t$
times its face value has a total return $\sum\gamma^tr_t$, an infinite sum. It is finite exactly because it is
dominated by a geometric series, and the speed at which value iteration converges is the same geometric
rate.

## 2. Intuition: running totals

Do not think of an infinite sum as adding everything at once. Think of a running total that updates as
each term arrives, and ask whether the running total settles. Terms that shrink fast (like $r^n$ or $1/n^2$)
add less and less, and the total settles. Terms that shrink slowly (like $1/n$) keep adding enough, in
aggregate, to push the total past any bound.

Every convergence test is a comparison with a series whose behaviour we already know. The geometric
series is the main yardstick (ratio and root tests); integrals are the other (the integral test). When
signs alternate, cancellation can make a sum converge even though the sizes of the terms do not, but
that convergence depends on the order of the terms.

## 3. Definition

**Convergent sequence.** $a_n \to L$ if for every $\varepsilon > 0$ there is $N$ with $|a_n - L| < \varepsilon$ for all $n \ge N$. A sequence that
converges to nothing diverges; $a_n \to \infty$ means for every $M$ eventually $a_n > M$.

**Cauchy sequence.** For every $\varepsilon > 0$ there is $N$ with $|a_m - a_n| < \varepsilon$ for all $m, n \ge N$.

**Series.** $\sum_{n=1}^\infty a_n = S$ means $S_N \to S$. **Absolutely convergent**: $\sum|a_n| < \infty$. **Conditionally convergent**: convergent
but not absolutely.

**Rearrangement.** For a bijection $\sigma: \mathbb N \to \mathbb N$, the series $\sum a_{\sigma(n)}$.

**Power series** about $0$: $\sum_{n\ge0}c_nx^n$. Its **radius of convergence** is $R = 1/\limsup|c_n|^{1/n}$, with $1/0 = \infty$, $1/\infty = 0$.

## 4. Worked examples

### (a) $e$ as a limit

$a_n = (1 + 1/n)^n$. By the binomial theorem, $a_n = \sum_{k=0}^n\frac1{k!}\prod_{j<k}(1 - \tfrac jn)$. Each term increases with $n$ and there are more
terms, so $a_n$ is increasing. Each term is at most $1/k!$, and $\sum1/k! \le 1 + 1 + \tfrac12 + \tfrac14 + \dots = 3$, so $a_n < 3$. By Theorem 1,
$a_n$ converges. Values: $2$, $2.593742$, $2.704814$, $2.716924$, $2.718280$ at $n = 1, 10, 10^2, 10^3, 10^6$, approaching $e = 2.718282$.

### (b) Geometric series

$\sum_{n\ge0}r^n = 1/(1 - r)$ for $|r| < 1$, and diverges for $|r| \ge 1$ (the terms do not tend to $0$). Two uses:

- **Decimals.** $0.999\dots = \sum_{n\ge1}9\cdot10^{-n} = \frac{9/10}{1 - 1/10} = 1$. Every repeating decimal is a geometric series: $0.\overline{12} = 12/99$.
- **Discounting.** For rewards $|r_t| \le R_{\max}$, $|\sum\gamma^tr_t| \le R_{\max}/(1 - \gamma)$. With $\gamma = 0.9$ the bound is $10R_{\max}$ and the weights drop
  below $1\%$ after $44$ steps; with $\gamma = 0.99$, $100R_{\max}$ and $459$ steps ($\gamma^{100} = 0.366$).

### (c) Using the tests

- $\sum n/2^n$: ratio $\frac{n + 1}{2n} \to \tfrac12 < 1$, converges (to $2$, by (e)).
- $\sum1/n!$: ratio $1/(n + 1) \to 0$, converges, to $e$.
- $\sum\frac1{n(n + 1)}$: telescopes, $\frac1n - \frac1{n + 1}$, so $S_N = 1 - \frac1{N + 1} \to 1$ ($S_{100} = 0.990099$).
- $\sum1/n^2$: integral test, converges. The tail after $N$ lies between $\int_{N+1}^\infty x^{-2}dx = \frac1{N + 1}$ and $\frac1N$; at $N = 1000$ the gap
  to $\pi^2/6$ is $0.001000$, inside $[0.000999, 0.001]$.
- $\sum\frac{n^2}{3^n}$: ratio $\to\tfrac13$, converges (to $\tfrac32$).

### (d) Conditional convergence and rearrangement

$\sum(-1)^{n+1}/n$ converges by the alternating series test, with error after $N$ terms below $\frac1{N + 1}$; a million
terms give $0.6931467$, within $5\times10^{-7}$ of $\log2$. Taking two positive terms then one negative,
$1 + \tfrac13 - \tfrac12 + \tfrac15 + \tfrac17 - \tfrac14 + \dots$, gives $\tfrac32\log2 = 1.039721$. The greedy rearrangement (add odd-denominator terms
while below the target, subtract even ones while above) reaches $0$, $2$, $-1$ or $\pi$ to four or five digits
in $10^5$ terms.

### (e) Differentiating a power series

$\sum_{n\ge0}x^n = \frac1{1 - x}$ for $|x| < 1$. By Theorem 9, differentiate term by term: $\sum_{n\ge1}nx^{n-1} = \frac1{(1 - x)^2}$; at $x = \tfrac12$
this is $4$, so $\sum n/2^n = \tfrac12\cdot4 = 2$. Integrate term by term from $0$: $\sum_{n\ge1}x^n/n = -\log(1 - x)$; at $x = \tfrac12$, $\log2 = 0.693147$.

## 5. Faded example

Sum $\sum_{n\ge0}\frac{2^n + 3^n}{5^n}$.

1. Split: $\sum(\ \_\_\ )^n + \sum(\ \_\_\ )^n$, each convergent because $\ \_\_\ $.
2. Each is $\frac1{1 - r}$: $\ \_\_\ $ and $\ \_\_\ $.
3. Total: $\ \_\_\ $.

<details><summary>Check</summary>

1. $(2/5)^n$ and $(3/5)^n$; both ratios are below $1$ (splitting is allowed because both converge).
2. $5/3$ and $5/2$.
3. $25/6 \approx 4.166667$.
</details>

## 6. Quick checks

1. If $a_n \to 0$, must $\sum a_n$ converge?
2. When is the ratio test inconclusive? Give two series it cannot tell apart.
3. What does absolute convergence buy you?
4. What is the radius of convergence of $\sum n!x^n$? Of $\sum x^n/n!$?

<details><summary>Answers</summary>

1. No: the harmonic series. (The converse holds: if $\sum a_n$ converges then $a_n \to 0$.)
2. When the ratio tends to $1$ (or has no limit and is not eventually below some $\rho < 1$): $\sum1/n$ and $\sum1/n^2$.
3. Convergence, and the same sum under every rearrangement.
4. $0$ and $\infty$.
</details>

## 7. Theory

**Theorem 1 (monotone convergence).** A bounded increasing sequence converges, to $\sup_na_n$.

*Proof.* Let $L = \sup a_n$, which exists by completeness. Given $\varepsilon$, $L - \varepsilon$ is not an upper bound, so $a_N > L - \varepsilon$ for some $N$.
For $n \ge N$, $L - \varepsilon < a_N \le a_n \le L$. ∎

**Theorem 2 (Cauchy criterion).** A real sequence converges iff it is Cauchy.

*Proof.* (⇒) $|a_m - a_n| \le |a_m - L| + |L - a_n|$. (⇐) A Cauchy sequence is bounded (take $\varepsilon = 1$), so by Bolzano–Weierstrass
(see [limits and continuity](/math/calculus/limits-and-continuity/), Theorem 7) a subsequence converges to some $L$. Given $\varepsilon$, choose $N$ for $\varepsilon/2$ in the Cauchy
condition and a subsequence index $n_k \ge N$ with $|a_{n_k} - L| < \varepsilon/2$; then $|a_n - L| < \varepsilon$ for $n \ge N$. ∎

For series the criterion reads: $\sum a_n$ converges iff for every $\varepsilon$ there is $N$ with $|\sum_{n=m}^ka_n| < \varepsilon$ for all $k \ge m \ge N$. Taking
$k = m$ shows $a_n \to 0$ is necessary.

**Theorem 3 (comparison).** If $0 \le a_n \le b_n$ and $\sum b_n$ converges, then $\sum a_n$ converges; if $\sum a_n$ diverges, so does $\sum b_n$.

*Proof.* The partial sums of $\sum a_n$ increase and are bounded by $\sum b_n$; apply Theorem 1. ∎

**Theorem 4 (absolute convergence implies convergence).** *Proof.* $|\sum_m^ka_n| \le \sum_m^k|a_n|$, so the Cauchy criterion for $\sum|a_n|$
gives it for $\sum a_n$. ∎

**Theorem 5 (ratio and root tests).** Let $\rho = \limsup|a_n|^{1/n}$. If $\rho < 1$, $\sum a_n$ converges absolutely; if $\rho > 1$, it diverges.
If $|a_{n+1}/a_n| \to \rho$ then also $|a_n|^{1/n} \to \rho$, so the same conclusions hold.

*Proof.* If $\rho < r < 1$, eventually $|a_n| < r^n$; compare with the geometric series. If $\rho > 1$, $|a_n| > 1$ infinitely often, so
$a_n \not\to 0$. For the ratio version: if $|a_{n+1}/a_n| < r$ for $n \ge N$ then $|a_n| \le |a_N|r^{n-N}$, so $\limsup|a_n|^{1/n} \le r$; similarly from
below. ∎

**Theorem 6 (integral test).** If $f \ge 0$ is decreasing on $[1, \infty)$, then $\int_1^{N+1}f \le \sum_{n=1}^Nf(n) \le f(1) + \int_1^Nf$. So the series and the
integral converge or diverge together, and for a convergent series $\int_{N+1}^\infty f \le \sum_{n>N}f(n) \le \int_N^\infty f$.

*Proof.* On $[n, n + 1]$, $f(n + 1) \le f \le f(n)$; integrate and sum. ∎

So $\sum1/n^p$ converges iff $p > 1$ ($\int_1^\infty x^{-p}dx$ is finite iff $p > 1$), and $H_N = \sum_{n\le N}1/n$ satisfies $\log(N + 1) \le H_N \le 1 + \log N$.
In fact $H_N - \log N$ decreases to the Euler–Mascheroni constant $\gamma = 0.5772\dots$: $H_{1000} = 7.48547$ against $\log1000 + \gamma = 7.48497$.

**Theorem 7 (alternating series).** If $b_n$ decreases to $0$, then $\sum(-1)^{n+1}b_n$ converges, and the error after $N$ terms is at most $b_{N+1}$.

*Proof.* $S_{2k}$ increases and $S_{2k+1}$ decreases (each step adds $b_{2k+1} - b_{2k+2} \ge 0$, resp. subtracts), with $S_{2k} \le S_{2k+1}$. Both
are monotone and bounded, so converge; their difference $b_{2k+1} \to 0$, so to the same $S$, which lies between consecutive
partial sums. ∎

**Theorem 8 (rearrangements).** (i) If $\sum a_n$ converges absolutely, every rearrangement converges to the same sum.
(ii) (Riemann) If $\sum a_n$ converges conditionally, then for every $T \in \mathbb R$ some rearrangement converges to $T$.

*Proof.* (i) Given $\varepsilon$, pick $N$ with $\sum_{n>N}|a_n| < \varepsilon$, then $M$ so large that $\sigma(1), \dots, \sigma(M)$ include $1, \dots, N$. For $m \ge M$, the
difference between $\sum_{k\le m}a_{\sigma(k)}$ and $\sum_{n\le N}a_n$ consists of terms with index $> N$, so has size $< \varepsilon$.
(ii) Let $p_1, p_2, \dots$ be the nonnegative terms in order and $q_1, q_2, \dots$ the absolute values of the negative ones. Both $\sum p_i$
and $\sum q_i$ diverge (if one converged, conditional convergence would force the other to, and then $\sum|a_n|$
would too), and $p_i, q_i \to 0$. Take $p$'s until the total first exceeds $T$, then $q$'s until it first drops below $T$, and
repeat. Each crossing is possible because the remaining $p$'s and $q$'s still sum to infinity, every term is
eventually used, and after each crossing the total is within the last term used of $T$. Those terms tend to
$0$, so the rearranged series converges to $T$. ∎

**Theorem 9 (power series).** Let $R = 1/\limsup|c_n|^{1/n}$. Then $\sum c_nx^n$ converges absolutely for $|x| < R$ and diverges for
$|x| > R$. On $|x| < R$, $f(x) = \sum c_nx^n$ is differentiable with $f'(x) = \sum nc_nx^{n-1}$, which has the same radius, and
$\int_0^xf = \sum c_nx^{n+1}/(n + 1)$.

*Proof.* The first part is the root test: $\limsup|c_nx^n|^{1/n} = |x|/R$. Since $n^{1/n} \to 1$, $\sum nc_nx^{n-1}$ has the same $\limsup$, hence the
same radius. For differentiability, fix $|x| < r < R$ and $|h|$ small with $|x| + |h| < r$. Then

$$
\frac{f(x + h) - f(x)}h - \sum nc_nx^{n-1} = \sum c_n\Big(\frac{(x + h)^n - x^n}h - nx^{n-1}\Big).
$$

By the mean value theorem, $\frac{(x + h)^n - x^n}h = n\xi^{n-1}$ for some $\xi$ between $x$ and $x + h$, and applying it again to $t^{n-1}$,
$|n\xi^{n-1} - nx^{n-1}| \le n(n - 1)r^{n-2}|\xi - x| \le n(n - 1)r^{n-2}|h|$. Since $\sum|c_n|n(n - 1)r^{n-2}$ converges (same radius again, applied twice),
the whole difference is at most $|h|\sum|c_n|n(n - 1)r^{n-2}$. So the difference is $O(|h|) \to 0$. Integration follows
by applying differentiation to $\sum c_nx^{n+1}/(n + 1)$. ∎

At $|x| = R$ the theorem is silent: $\sum x^n$ diverges at both ends, $\sum x^n/n$ converges only at $-1$, $\sum x^n/n^2$ at both.

### Going deeper

- **The Basel problem.** Euler guessed $\sum1/n^2 = \pi^2/6$ by treating $\frac{\sin x}x = \prod(1 - \frac{x^2}{n^2\pi^2})$ as a polynomial and matching
  the $x^2$ coefficient. The rigorous proofs use Fourier series (Parseval's identity for $f(x) = x$) or a double
  integral. Euler–Maclaurin corrects the partial sum: $S_{100} + \frac1{100} - \frac1{2\cdot100^2}$ is within $2\times10^{-7}$ of $\pi^2/6$.
- **Uniform convergence.** A series of functions converges uniformly if the tails go to $0$ at the same rate
  everywhere. Uniform limits of continuous functions are continuous (repairing Cauchy's 1821 error), and
  the Weierstrass $M$-test, $|f_n| \le M_n$ with $\sum M_n < \infty$, is the usual way to get it (Abbott, ch. 6).
- **Summation methods.** Cesàro and Abel summation assign values to some divergent series
  ($1 - 1 + 1 - \dots$ gets $\tfrac12$), and analytic continuation gives the notorious "$1 + 2 + 3 + \dots = -\tfrac1{12}$" as $\zeta(-1)$, which is not
  a statement about partial sums.
- **Contraction mappings.** If $|a_{n+1} - a_n| \le \gamma|a_n - a_{n-1}|$ with $\gamma < 1$, the differences are dominated by a geometric
  series and $(a_n)$ is Cauchy. This is the Banach fixed point theorem, and it is exactly why value iteration
  converges at rate $\gamma^k$.

## 8. Pitfalls

- **Terms to zero is not enough.** $\sum1/n$ diverges. Only the converse is a theorem.
- **The ratio test at $1$.** A ratio tending to $1$ says nothing; switch to comparison or the integral test.
- **Rearranging conditionally convergent series.** Regrouping, reordering or splitting into positive and
  negative parts can change the answer. Check absolute convergence first.
- **Splitting a sum.** $\sum(a_n + b_n) = \sum a_n + \sum b_n$ only if (at least) both on the right converge; $\sum(1 - 1)$ is fine,
  $\sum1 - \sum1$ is not.
- **The edge of the disc.** The radius tells you nothing about $|x| = R$; test the endpoints separately.

## 9. Simulation

[`sims/series.py`](/math/calculus/sequences-and-series/sims/series/) computes $H_n$ against $\log n + \gamma$, the sequence $(1 + 1/n)^n$, the discounting
horizons, the partial sums and integral bounds in (c), the alternating harmonic series and its
rearrangements (two-up-one-down and greedy to several targets), and the term-by-term derivative and
integral of the geometric series.

## 12. Connections

- **← <Ref to="math/calculus/limits-and-continuity">limits and continuity</Ref>:** the definition of a limit, completeness and Bolzano–Weierstrass.
- **→ <Ref to="rl/foundations/mdps-and-bellman">MDPs and the Bellman equation</Ref>:** the discounted return is dominated by a geometric series, and value iteration is a contraction with rate $\gamma$.
- **→ [Taylor series](/math/calculus/taylor-series/):** power series built from derivatives, with the radius of Theorem 9.
- **→ [integrals](/math/calculus/integrals/):** the integral test, and improper integrals as the continuous cousin of series.

## Further reading

- Spivak, *Calculus*, ch. 22–24: sequences, series, and uniform convergence.
- Abbott, *Understanding Analysis*, ch. 2 (with the rearrangement theorem) and ch. 6 (power series).
- Rudin, *Principles of Mathematical Analysis*, ch. 3.
- 3Blue1Brown, *Why is pi here? And why is it squared?*: a geometric proof of the Basel problem.
