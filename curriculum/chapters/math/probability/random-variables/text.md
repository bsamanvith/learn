# Random variables, expectation and variance

A random variable is a number whose value is decided by chance: the face of a die, the loss on a
random training example, the error of a model on a random test point. You can't predict the value
itself, but its distribution has two summaries that support most of probability. The
**expectation** is where the distribution balances. The **variance** is how far it typically
strays. This chapter defines both carefully, proves the rules for computing with them (linearity,
LOTUS, the variance of a sum, Jensen, the tail-sum formula), and shows the trick of writing counts
as sums of indicators.

## 1. Hook: collecting all six toys

Each cereal box holds one of 6 toys, equally likely and independent from box to box. How many boxes
do you expect to buy to collect all six? Guess before reading on.

The answer is $14.7$. That's well above 6, because the last toy is hard to get: once you have five,
each box has only a 1-in-6 chance of the one you're missing. The calculation takes three lines once
you split the wait into stages (section 4a). The distribution has a long right tail: the standard
deviation is 6.2 boxes, the median is 13, and 15% of collectors need more than 20. Collecting $N$
toys takes about $N\ln N$ boxes, which is why "gotta catch 'em all" is a good business model.

## 2. Intuition: a balance point and a spread

Put a weight $p(x)$ at each position $x$ on a seesaw. The **expectation** $\mathbb E X$ is where the
seesaw balances, the probability-weighted average of the values. It is the long-run average of many
independent draws, not the most likely value. A fair die balances at 3.5, which it never shows.

Two distributions can balance at the same point and look very different: "always 3.5" against "1 or
6 with equal chance". The **variance** measures the difference. It is the average squared distance
from the balance point.

The most useful property is that expectation is **linear**: the mean of a sum is the sum of the
means, *whatever the dependence*. That lets you take a complicated count, write it as a sum of
simple 0/1 indicators, and add up their probabilities. You never need the distribution of the
count itself. Variance is less forgiving, because it adds only when the pieces are uncorrelated. The
difference between the two is the whole story of covariance.

## 3. Definition: random variables, distributions, moments

Fix a probability space $(\Omega, \mathcal F, P)$ as in
<Ref to="math/probability/axioms">the axioms</Ref>.

- A **random variable** is a function $X: \Omega \to \mathbb R$ such that $\{X \le x\} \in \mathcal F$
  for every $x$, so that we may ask its probability. Its **distribution** is the probability measure
  $B \mapsto P(X \in B)$ on $\mathbb R$. It is pinned down by the **CDF** $F(x) = P(X \le x)$, which
  is non-decreasing, right-continuous, and goes from 0 at $-\infty$ to 1 at $+\infty$.
- $X$ is **discrete** if it takes countably many values, with **pmf** $p(x) = P(X = x)$. It is
  **continuous** with **density** $f$ if $P(a \le X \le b) = \int_a^b f(x)\,dx$. A density is
  probability per unit length: $f(x)$ can exceed 1, and $P(X = x) = 0$ for every single $x$.
- The **expectation** is $\mathbb E X = \sum_x x\,p(x)$ or $\int x f(x)\,dx$. It is defined
  only when $\sum |x|\,p(x) < \infty$ (respectively $\int |x| f < \infty$). The Cauchy distribution
  and the St Petersburg game have no finite mean.
- **LOTUS** (the law of the unconscious statistician): $\mathbb E\,g(X) = \sum_x g(x)\,p(x)$ or
  $\int g(x) f(x)\,dx$. You don't need the distribution of $g(X)$.
- The **variance** is $\operatorname{Var}X = \mathbb E(X - \mu)^2 = \mathbb E X^2 - \mu^2$, and
  $\operatorname{sd}X = \sqrt{\operatorname{Var}X}$. The **covariance** is
  $\operatorname{Cov}(X, Y) = \mathbb E[(X - \mu_X)(Y - \mu_Y)] = \mathbb E[XY] - \mu_X\mu_Y$.
- $X$ and $Y$ are **independent** if $P(X \in A, Y \in B) = P(X \in A)P(Y \in B)$ for all sets
  $A, B$.

The distributions you will meet most often:

| distribution | story | pmf / density | mean | variance |
|---|---|---|---|---|
| Bernoulli($p$) | one trial, 1 if success | $p^x(1-p)^{1-x}$ | $p$ | $p(1-p)$ |
| Binomial($n, p$) | successes in $n$ trials | $\binom nx p^x(1-p)^{n-x}$ | $np$ | $np(1-p)$ |
| Geometric($p$) | trials until the first success | $(1-p)^{x-1}p$, $x \ge 1$ | $1/p$ | $(1-p)/p^2$ |
| Poisson($\lambda$) | rare events in a fixed window | $e^{-\lambda}\lambda^x/x!$ | $\lambda$ | $\lambda$ |
| Uniform($a, b$) | equally likely on an interval | $1/(b-a)$ | $(a+b)/2$ | $(b-a)^2/12$ |
| Exponential($\lambda$) | waiting time, memoryless | $\lambda e^{-\lambda x}$, $x \ge 0$ | $1/\lambda$ | $1/\lambda^2$ |
| Normal($\mu, \sigma^2$) | sums of many small effects | see <a href="/math/probability/the-gaussian/">the Gaussian</a> | $\mu$ | $\sigma^2$ |

## 4. Worked examples

### (a) The coupon collector

Let $T$ be the number of boxes needed to collect all $n = 6$ toys. Split $T = G_1 + G_2 + \dots + G_6$,
where $G_k$ is the number of boxes spent while you have exactly $k - 1$ toys. During that stage each
box is new with probability $p_k = (n - k + 1)/n$, independently, so $G_k \sim$ Geometric$(p_k)$
with mean $1/p_k$. By linearity,

$$\mathbb E T = \sum_{k=1}^{6}\frac{6}{7 - k} = 6\Big(1 + \frac12 + \frac13 + \frac14 + \frac15 + \frac16\Big) = 6 \cdot 2.45 = 14.7.$$

The stages are independent, so variances add too:
$\operatorname{Var}T = \sum_k (1 - p_k)/p_k^2 = 38.99$, and $\operatorname{sd}T = 6.24$. For $N$ toys,
$\mathbb E T = N H_N \approx N\ln N + 0.577N$. That's 519 boxes for 100 toys.

### (b) Expected collisions among 23 people

For each of the $\binom{23}{2} = 253$ pairs, let $I_{ij} = 1$ if the pair shares a birthday. Then
$\mathbb E I_{ij} = 1/365$, so the expected number of shared pairs is $253/365 = 0.693$. That's
close to 1, which is why $P(\text{some shared birthday}) = 0.507$ is about one half. The indicators
are dependent: if $A$ and $B$ share and $B$ and $C$ share, then so do $A$ and $C$. Linearity doesn't
care. The same count, $\binom m2/N$, estimates hash collisions among $m$ keys in $N$ buckets.

### (c) Why weights are initialised with variance $1/d$

A neuron computes $z = \sum_{j=1}^d w_jx_j$ with independent zero-mean $w_j$ and $x_j$. Each term
has variance $\mathbb E[w_j^2x_j^2] = \sigma_w^2\sigma_x^2$, and the terms are uncorrelated, so
$\operatorname{Var}z = d\,\sigma_w^2\sigma_x^2$. To keep the signal's variance constant from layer
to layer, set $\sigma_w^2 = 1/d$. With ReLU, which zeros half the signal, use $2/d$ (He
initialisation). In the sim, ten ReLU layers of width 512 with $\sigma_w^2 = 1/d$ shrink the mean
square activation to 0.001, about $2^{-10}$, while $2/d$ keeps it near 1.

### (d) An infinite mean

In the St Petersburg game a fair coin is tossed until it lands heads, and you win $2^k$ if that
takes $k$ tosses. The expected payout is

$$\mathbb E = \sum_{k \ge 1} 2^k \cdot 2^{-k} = 1 + 1 + 1 + \dots = \infty .$$

The law of large numbers needs a finite mean, and here it fails. The average of $N$ simulated plays
keeps growing, roughly like $\tfrac12\log_2 N$, and never settles.

## 5. Faded example

The **variance** of the number $N$ of people who get their own hat back, with $n \ge 2$ people.
Write $N = \sum_k I_k$, where $I_k = 1$ if person $k$ gets their own hat.

1. $\mathbb E I_k = 1/n$, and since $I_k^2 = I_k$, $\operatorname{Var}I_k = \frac1n - \frac1{n^2}$.
2. For $j \ne k$: $\mathbb E[I_jI_k] = P(\text{both get their own}) = \frac1n\cdot\frac1{n-1}$, so
   $\operatorname{Cov}(I_j, I_k) = \frac{1}{n(n-1)} - \frac1{n^2} = \frac{1}{n^2(n-1)}$.
3. $\operatorname{Var}N = \sum_k \operatorname{Var}I_k + \sum_{j \ne k}\operatorname{Cov}(I_j, I_k) = n\Big(\frac1n - \frac1{n^2}\Big) + n(n-1)\cdot\frac{1}{n^2(n-1)} = \_\_\_$.
4. Your turn: the expected number of *pairs* of people who swapped hats (each got the other's).

<details><summary>Answers</summary>

3: $1 - \frac1n + \frac1n = 1$. Mean 1 and variance 1, just like a Poisson(1) variable, which is $N$'s limit.
4: There are $\binom n2$ pairs, each swaps with probability $\frac{1}{n(n-1)}$, so the expectation is $\frac12$.

</details>

## 6. Quick checks

1. Can $\mathbb E X$ be a value $X$ never takes?
2. Is $\mathbb E[XY] = \mathbb E X\,\mathbb E Y$ always true? When is it?
3. $X$ has variance 4. What are the variance and sd of $3X - 7$?
4. Give two random variables with covariance 0 that are not independent.
5. What's the expected number of heads in 100 tosses of a coin with $P(\text{heads}) = 0.3$, and the variance?
6. Is $\mathbb E[1/X] = 1/\mathbb E X$?

<details><summary>Answers</summary>

1. Yes: a fair die has mean 3.5.
2. No. It holds when $X$ and $Y$ are uncorrelated, in particular when they are independent.
3. Variance $9 \cdot 4 = 36$ and sd 6. The shift doesn't matter.
4. $X$ uniform on $\{-1, 0, 1\}$ and $Y = X^2$: $\operatorname{Cov} = \mathbb E X^3 - \mathbb E X\,\mathbb E X^2 = 0$, but $Y$ is a function of $X$.
5. Mean 30, variance $100 \cdot 0.3 \cdot 0.7 = 21$.
6. Not in general. For positive $X$, Jensen gives $\mathbb E[1/X] \ge 1/\mathbb E X$. For a fair die it's 0.408 against 0.286.

</details>

## 7. Theory: the rules of expectation

### LOTUS and linearity

**LOTUS.** For discrete $X$ and any $g$ with $\sum |g(x)|\,p(x) < \infty$,
$\mathbb E\,g(X) = \sum_x g(x)\,p(x)$.

*Proof.* Group the values of $X$ by the value of $g$:

$$\mathbb E\,g(X) = \sum_y y\,P(g(X) = y) = \sum_y y\sum_{x: g(x) = y}p(x) = \sum_x g(x)\,p(x).$$

Absolute convergence allows the rearrangement. $\square$

The continuous version holds too, but its proof needs either a change of variables (for monotone
$g$) or the general integral.

**Linearity.** If $\mathbb E|X|, \mathbb E|Y| < \infty$, then
$\mathbb E[aX + bY] = a\,\mathbb E X + b\,\mathbb E Y$.

*Proof* (discrete). Apply LOTUS to the pair $(X, Y)$ with $g(x, y) = ax + by$:

$$\sum_{x,y}(ax + by)\,p(x, y) = a\sum_x x\sum_y p(x, y) + b\sum_y y\sum_x p(x, y) = a\,\mathbb E X + b\,\mathbb E Y,$$

because the inner sums are the marginals. No independence was used. In general, expectation is a
Lebesgue integral $\int_\Omega X\,dP$, and integrals are linear. $\square$

**Indicators.** For an event $A$, $\mathbf 1_A$ has $\mathbb E\mathbf 1_A = P(A)$. A count of events
is a sum of indicators, so its mean is the sum of the probabilities.

### Products and variances of sums

**Independence gives products.** If $X$ and $Y$ are independent with finite means, then
$\mathbb E[XY] = \mathbb E X\,\mathbb E Y$.

*Proof* (discrete). $\sum_{x,y}xy\,p_X(x)p_Y(y) = \big(\sum_x x\,p_X(x)\big)\big(\sum_y y\,p_Y(y)\big)$. $\square$

The converse fails: covariance measures only *linear* association.

**Variance of a sum.** Expand the square and use linearity:

$$\operatorname{Var}\Big(\sum_i X_i\Big) = \sum_i\operatorname{Var}X_i + 2\sum_{i<j}\operatorname{Cov}(X_i, X_j).$$

For uncorrelated terms, variances add. In particular $\operatorname{Var}\bar X = \sigma^2/n$ for $n$
uncorrelated copies, which is the root of every standard error. Covariance is an inner product on
zero-mean variables, $\langle X, Y\rangle = \mathbb E[XY]$. "Uncorrelated" means orthogonal, and
"variances add" is Pythagoras. Cauchy–Schwarz then gives $|\operatorname{Cov}| \le \sigma_X\sigma_Y$,
proved in <a href="/math/probability/joint-and-conditional/">joint distributions</a>.

**The mean minimises squared error.**
$\mathbb E(X - c)^2 = \operatorname{Var}X + (\mathbb E X - c)^2$. Expand around $\mu$, and the cross
term vanishes because $\mathbb E[X - \mu] = 0$. This is minimised exactly at $c = \mu$. (The median
minimises $\mathbb E|X - c|$; see <a href="/math/statistics/choosing-a-loss/">choosing a loss</a>.)

### Jensen's inequality

**Theorem.** If $\varphi$ is convex and $X$ and $\varphi(X)$ are integrable, then
$\varphi(\mathbb E X) \le \mathbb E\,\varphi(X)$. Equality holds for strictly convex $\varphi$ only
if $X$ is constant.

*Proof.* A convex function lies above its tangent (or a supporting line) at $\mu = \mathbb E X$:
$\varphi(x) \ge \varphi(\mu) + c(x - \mu)$ for some $c$. Substitute $X$ and take expectations; the
last term has mean 0. $\square$

Consequences:
- $\operatorname{Var}X \ge 0$, from $\varphi(x) = x^2$.
- $\mathbb E[1/X] \ge 1/\mathbb E X$ for $X > 0$.
- $\mathbb E\log X \le \log\mathbb E X$. This is the inequality behind Gibbs' inequality in
  <a href="/math/information/entropy-and-kl/">entropy and KL</a> and behind the ELBO.

### The tail-sum formula

**Theorem.** If $X \ge 0$, then $\mathbb E X = \int_0^\infty P(X > t)\,dt$. For $X$ taking values in
$\{0, 1, 2, \dots\}$, $\mathbb E X = \sum_{k \ge 1}P(X \ge k)$.

*Proof.* Write $X = \int_0^\infty \mathbf 1\{X > t\}\,dt$ pointwise, take expectations, and swap the
expectation and integral by Tonelli, which applies since the integrand is non-negative. $\square$

Example: for $X \sim$ Geometric($p$), $P(X \ge k) = (1-p)^{k-1}$, so
$\mathbb E X = \sum_k(1-p)^{k-1} = 1/p$. The same idea underlies Markov's inequality,
$P(X \ge a) \le \mathbb E X/a$, the first step toward the
<a href="/math/probability/limit-theorems/">law of large numbers</a>.

### Going deeper

- **Expectation as an integral.** In measure-theoretic probability,
  $\mathbb E X = \int_\Omega X\,dP$. It is defined first for simple functions, then for $X \ge 0$ as
  a supremum, and then for $X = X^+ - X^-$. Discrete and continuous cases become one, and the
  monotone and dominated convergence theorems say when $\mathbb E\lim = \lim\mathbb E$. See
  <a href="/math/probability/measure-theory/">measure-theoretic probability</a>.
- **Moment generating functions.** $M_X(t) = \mathbb E e^{tX}$ packages all moments,
  $M^{(k)}(0) = \mathbb E X^k$. Independent sums multiply MGFs, and convergence of MGFs gives the
  CLT. $\log M_X$ generates the **cumulants**: mean, variance, then skewness and kurtosis scaled.
- **Higher moments and tails.** A finite $k$-th moment gives $P(|X| \ge t) \le \mathbb E|X|^k/t^k$.
  Heavy-tailed variables, such as Pareto, Cauchy and many quantities in language data, lack high
  moments, and averages of them converge slowly or not at all.
- **Conditional expectation** $\mathbb E[X \mid Y]$ is itself a random variable: the best
  predictor of $X$ given $Y$. Its tower property $\mathbb E\,\mathbb E[X \mid Y] = \mathbb E X$ is in
  <a href="/math/probability/joint-and-conditional/">joint and conditional distributions</a>.

## 8. Pitfalls

- **The expected value is not the typical value.** The coupon-collector mean is 14.7, but the
  median is 13. For a skewed variable, mean, median and mode differ.
- **Variances add; standard deviations don't.** $\operatorname{sd}(X + Y) = \sqrt{\sigma_X^2 + \sigma_Y^2}$
  for independent terms, not $\sigma_X + \sigma_Y$.
- **$\operatorname{Var}(X - Y)$ is $\operatorname{Var}X + \operatorname{Var}Y$, not the
  difference** (for independent terms). Subtracting noisy things adds their noise.
- **Uncorrelated is not independent.** $(X, X^2)$ with $X$ symmetric is the standard
  counterexample. For jointly Gaussian variables, though, the two coincide.
- **$\mathbb E[g(X)] \ne g(\mathbb E X)$** unless $g$ is linear. The error is Jensen's gap,
  $\mathbb E[1/X]$ against $1/\mathbb E X$ for example.
- **Not every random variable has a mean.** Check $\mathbb E|X| < \infty$ before averaging. A
  sample mean always exists, but it may estimate nothing.

## 9. Simulation

[`sims/random_variables.py`](sims/random_variables.py) recomputes every number above:
- the coupon collector exactly (as fractions) and by 200,000 simulations, with $N H_N$ against
  $N\ln N$;
- the die's moments and the birthday indicators;
- the hat-check mean, variance and the $1/e$ limit;
- the tail-sum formula for the geometric;
- St Petersburg averages that never settle;
- the Jensen gap;
- the initialisation variances through ten ReLU layers;
- the exercise answers.

## 12. Connections

- ← A random variable is a function on the probability space of
  <Ref to="math/probability/axioms">the axioms</Ref>.
- → Linearity makes a minibatch gradient an unbiased estimate in
  <Ref to="ml/nn/stochastic-optimisation">stochastic optimisation</Ref>, and the variance of a sum
  fixes the scale of <Ref to="ml/nn/training-deep-networks">initialisation</Ref>.
- → A test accuracy is a mean of indicators, with standard error $\sqrt{p(1-p)/n}$. See
  <Ref to="ml/classical/evaluating-classifiers">evaluating classifiers</Ref> and
  <a href="/math/statistics/confidence-and-testing/">confidence intervals</a>.
- → Bias, variance and noise organise <Ref to="ml/classical/generalisation">generalisation</Ref>,
  and squared error with its conditional mean is <Ref to="ml/classical/linear-regression">linear regression</Ref>.
- → Next come <a href="/math/probability/the-gaussian/">the Gaussian</a>,
  <a href="/math/probability/joint-and-conditional/">joint distributions</a> and
  <a href="/math/probability/limit-theorems/">the limit theorems</a>.

## Further reading

- Blitzstein and Hwang, *Introduction to Probability*, ch. 3–5 and 7: random variables, indicators,
  LOTUS, with excellent story proofs.
- Grimmett and Stirzaker, *Probability and Random Processes*, ch. 2–4: the same material with more
  rigour and harder exercises.
- Durrett, *Probability: Theory and Examples*, ch. 1: expectation as an integral, Jensen, and the
  convergence theorems.
