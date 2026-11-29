# Concentration inequalities

The <Ref to="math/probability/limit-theorems">limit theorems</Ref> describe averages as $n \to \infty$.
Machine learning, statistics and algorithms need statements at a *fixed* $n$, with no hidden
"for $n$ large enough": with 1,659 samples per arm, every estimate is within 0.05, with probability at
least 0.95. **Concentration inequalities** give exactly that. One idea, Markov's inequality applied to
$e^{\lambda X}$, produces all of them, and a second idea, the union bound, makes them work for
thousands or billions of events at once.

## 1. Hook: Chebyshev is too timid

A fair coin is tossed 1,000 times. The probability of at least 550 heads is exactly
$P(\bar X \ge 0.55) = 8.65 \times 10^{-4}$. Chebyshev's inequality, the best tool so far, only says it is
at most $\frac{0.25}{1000 \times 0.05^2} = 0.1$. (Cantelli's one-sided version gives 0.091.) It's not
that Chebyshev is badly proved: it is *sharp* for variables about which you know only a variance.
But a coin is bounded, and that fact is worth a factor of 100 here, and an exponential factor in general.

## 2. Intuition: a sum is unlikely to be large because every term would have to cooperate

For $S_n$ to be $nt$ above its mean, the $n$ independent terms must, between them, conspire to push in one
direction. Each term pushing a little is a "cost" that multiplies across terms, so the probability is
a product of $n$ factors less than one: exponentially small. The moment generating function makes this
precise, because it turns sums into products, $\mathbb E e^{\lambda S_n} = \prod_i\mathbb E e^{\lambda X_i}$.

Chebyshev uses $\mathbb E X^2$ only. The MGF $\mathbb E e^{\lambda X} = \sum_k \lambda^k\mathbb E X^k/k!$ uses
every moment at once, and a bounded variable has very tame moments.

> 🎛 **Play:** the tour's tail figure plots the exact binomial tail on a log scale against five bounds. Drag $n$ up:
> the exponential bounds stay parallel to the truth, while Chebyshev's $1/n$ falls behind. Then try $p = 0.01$.

The picture has a limit: it needs independence (or a martingale structure), and variables whose tails are
already heavy (no MGF) concentrate only polynomially.

## 3. Definition

Let $X$ be a random variable with mean $\mu$. Its **centred log-MGF** is $\psi(\lambda) = \log\mathbb E e^{\lambda(X - \mu)}$.

- $X$ is **sub-Gaussian with variance proxy $\sigma^2$** if $\psi(\lambda) \le \lambda^2\sigma^2/2$ for all $\lambda \in \mathbb R$.
- $X$ is **sub-exponential with parameters $(\nu^2, \alpha)$** if $\psi(\lambda) \le \lambda^2\nu^2/2$ for $|\lambda| < 1/\alpha$.

A **concentration inequality** is a bound on $P(S_n - \mathbb E S_n \ge t)$ (or on $|S_n - \mathbb E S_n|$) that holds for every $n$.
The main ones, for independent $X_1, \dots, X_n$ and $\bar X_n = S_n/n$:

| Inequality | Hypothesis | $P(\bar X_n - \mu \ge t) \le$ |
|---|---|---|
| Chebyshev | variance $\sigma^2$ | $\sigma^2/(nt^2)$ |
| Hoeffding | $X_i \in [a, b]$ | $\exp(-2nt^2/(b - a)^2)$ |
| Sub-Gaussian | proxy $\sigma^2$ | $\exp(-nt^2/(2\sigma^2))$ |
| Bernstein | $\lvert X_i - \mu\rvert \le c$, variance $\sigma^2$ | $\exp\big(-nt^2/(2\sigma^2 + \tfrac23 ct)\big)$ |
| Chernoff (Bernoulli) | $X_i \sim$ Bernoulli($p$) | $\exp(-n\,\mathrm{KL}(p + t\,\Vert\,p))$ |

All of them also bound the lower tail $P(\bar X_n - \mu \le -t)$ by the same expression (apply them to $-X_i$),
so the two-sided versions carry a factor 2.

## 4. Worked examples

### (a) The thousand coins

$n = 1000$, $p = 0.5$, $t = 0.05$:

| Method | Value |
|---|---|
| exact $P(S \ge 550)$ | $8.65 \times 10^{-4}$ |
| Chebyshev | 0.1000 |
| Cantelli (one-sided) | 0.0909 |
| Hoeffding $e^{-2nt^2} = e^{-5}$ | $6.74 \times 10^{-3}$ |
| Chernoff $e^{-n\,\mathrm{KL}(0.55\Vert0.5)}$, KL $= 0.00501$ nats | $6.68 \times 10^{-3}$ |
| CLT $1 - \Phi(3.16)$ (an approximation, not a bound) | $7.83 \times 10^{-4}$ |

For $p = \tfrac12$, Hoeffding and Chernoff almost coincide, because $\mathrm{KL}(\tfrac12 + t\,\Vert\,\tfrac12) = 2t^2 + O(t^4)$.

### (b) A rare event

$n = 1000$ trials of a 1% event; how likely are 20 or more? The exact tail is 0.0033. Hoeffding gives
$e^{-2 \cdot 1000 \cdot 0.01^2} = e^{-0.2} = 0.82$. Bernstein, with $\sigma^2 = 0.0099$ and $c = 1$, gives
$\exp\!\big(-\frac{1000 \cdot 10^{-4}}{0.0198 + 0.00667}\big) = e^{-3.78} = 0.023$, and Chernoff-KL gives 0.020.

### (c) Sizing a multi-armed experiment

$K = 100$ arms with rewards in $[0, 1]$; we want every empirical mean within $\varepsilon = 0.05$ of the truth with
probability $1 - \delta = 0.95$. Hoeffding (two-sided) plus a union bound over arms:

$$
P(\exists\text{ arm off by} > \varepsilon) \le 2K e^{-2n\varepsilon^2} \le \delta
\iff n \ge \frac{\ln(2K/\delta)}{2\varepsilon^2} = \frac{\ln 4000}{0.005} = 1658.8 .
$$

So 1,659 pulls per arm; one arm alone needs 738. Simulating 2,000 such experiments with fair-coin arms,
some arm was off in 0.35% of them, comfortably inside the guaranteed 5% (the union bound and Hoeffding
both give something away).

## 5. Faded example

A classifier is tested on $n$ held-out examples, and its error rate $\hat e$ is reported. How large must $n$ be so that
$|\hat e - e| \le 0.02$ with probability at least 0.99?

1. Each example contributes a loss $\mathbf 1\{\text{wrong}\} \in [\_, \_]$.
2. Two-sided Hoeffding: $P(|\hat e - e| > \varepsilon) \le \_\_\_$.
3. Set it $\le 0.01$ with $\varepsilon = 0.02$ and solve: $n \ge \_\_\_$.
4. If you compare 50 models on the same test set and want all 50 estimates accurate at once, $n \ge \_\_\_$.

<details><summary>Answers</summary>

1. $[0, 1]$.
2. $2e^{-2n\varepsilon^2}$.
3. $n \ge \ln(200)/(2 \cdot 0.0004) = 5.298/0.0008 = 6{,}623$.
4. Union bound over 50 models: $n \ge \ln(10000)/0.0008 = 11{,}513$. (And if you *choose* the best of 50 by test error, you need this bound, or a fresh test set, to trust its score.)

</details>

## 6. Quick checks

1. State the Chernoff bound in one line.
2. What's the variance proxy of a sum of independent sub-Gaussians?
3. Is an Exponential(1) variable sub-Gaussian?
4. In Johnson–Lindenstrauss, how does $k$ depend on the original dimension $d$?

<details><summary>Answers</summary>

1. $P(X \ge t) \le \inf_{\lambda > 0}e^{-\lambda t}\mathbb E e^{\lambda X}$.
2. The sum of the proxies.
3. No: its MGF is infinite for $\lambda \ge 1$, and $P(X \ge t) = e^{-t}$ is not $\le e^{-ct^2}$. It is sub-exponential.
4. It doesn't: $k = O(\varepsilon^{-2}\log N)$.

</details>

## 7. Theory

### The Chernoff method

**Theorem.** For any random variable $X$ and $t \in \mathbb R$, $P(X \ge t) \le \inf_{\lambda \ge 0}e^{-\lambda t}\,\mathbb E e^{\lambda X}$.

*Proof.* For $\lambda > 0$, $x \mapsto e^{\lambda x}$ is increasing and positive, so Markov gives
$P(X \ge t) = P(e^{\lambda X} \ge e^{\lambda t}) \le e^{-\lambda t}\mathbb E e^{\lambda X}$. ($\lambda = 0$ gives the trivial bound 1.) Take the infimum. ∎

**Corollary (Chernoff for coins).** If $X_i$ are i.i.d. Bernoulli($p$) and $p < q < 1$, then $P(\bar X_n \ge q) \le e^{-n\,\mathrm{KL}(q\Vert p)}$, where
$\mathrm{KL}(q\Vert p) = q\log\frac qp + (1-q)\log\frac{1-q}{1-p}$.

*Proof.* $P(S_n \ge nq) \le e^{-\lambda nq}(1 - p + pe^\lambda)^n = \exp\!\big(-n[\lambda q - \log(1 - p + pe^\lambda)]\big)$. The bracket is
concave in $\lambda$; setting its derivative to zero gives $\frac{pe^\lambda}{1 - p + pe^\lambda} = q$, i.e. $e^\lambda = \frac{q(1-p)}{p(1-q)}$, and substituting
back gives the bracket's maximum value $\mathrm{KL}(q\Vert p)$. ∎

The exponent is exact: by Cramér's theorem, $\frac1n\log P(\bar X_n \ge q) \to -\mathrm{KL}(q\Vert p)$. In general the optimal exponent is the
**Legendre transform** of the log-MGF, $I(q) = \sup_\lambda(\lambda q - \log\mathbb E e^{\lambda X})$, the rate function of large-deviations theory.
The <Ref to="math/information/entropy-and-kl">KL divergence</Ref> appearing here is no accident: $\mathrm{KL}(q\Vert p)$ is how surprised a $p$-coin is to look like a $q$-coin.

### Hoeffding

**Lemma (Hoeffding).** If $X \in [a, b]$ almost surely, then $\mathbb E e^{\lambda(X - \mathbb E X)} \le e^{\lambda^2(b-a)^2/8}$ for all $\lambda$.

*Proof.* Let $\psi(\lambda) = \log\mathbb E e^{\lambda(X - \mu)}$. Then $\psi(0) = 0$ and $\psi'(0) = 0$. Differentiating twice,

$$
\psi''(\lambda) = \frac{\mathbb E[(X - \mu)^2e^{\lambda X}]}{\mathbb E e^{\lambda X}} - \Big(\frac{\mathbb E[(X - \mu)e^{\lambda X}]}{\mathbb E e^{\lambda X}}\Big)^2,
$$

which is the variance of $X$ under the "tilted" law $dQ_\lambda \propto e^{\lambda X}dP$. That law also lives on $[a, b]$, and any variable on
$[a, b]$ has variance at most $(b-a)^2/4$ (it's at most $\mathbb E(X - \frac{a+b}2)^2 \le (\frac{b-a}2)^2$). So $\psi'' \le (b-a)^2/4$, and Taylor's
theorem with remainder gives $\psi(\lambda) = \tfrac12\psi''(\xi)\lambda^2 \le \lambda^2(b-a)^2/8$. ∎

**Theorem (Hoeffding's inequality).** If $X_i \in [a_i, b_i]$ are independent, then for $t > 0$,

$$
P\Big(\sum_i (X_i - \mathbb E X_i) \ge s\Big) \le \exp\Big(-\frac{2s^2}{\sum_i (b_i - a_i)^2}\Big).
$$

*Proof.* Chernoff, independence and the lemma: the bound is $\inf_\lambda\exp\big(-\lambda s + \frac{\lambda^2}{8}\sum_i(b_i - a_i)^2\big)$, minimised at
$\lambda = 4s/\sum_i(b_i - a_i)^2$. ∎ With $s = nt$ and $[a_i, b_i] = [0, 1]$, this is $e^{-2nt^2}$.

### Sub-Gaussian variables

**Theorem.** (1) If $X$ is sub-Gaussian with proxy $\sigma^2$, then $P(X - \mu \ge t) \le e^{-t^2/2\sigma^2}$ and $P(|X - \mu| \ge t) \le 2e^{-t^2/2\sigma^2}$.
(2) If $X_1, \dots, X_n$ are independent and sub-Gaussian with proxies $\sigma_i^2$, then $\sum_iX_i$ is sub-Gaussian with proxy $\sum_i\sigma_i^2$.

*Proof.* (1) Chernoff with $\lambda = t/\sigma^2$: $e^{-\lambda t + \lambda^2\sigma^2/2} = e^{-t^2/2\sigma^2}$. (2) Centred log-MGFs of independent variables add. ∎

Examples: $N(\mu, \sigma^2)$ (equality in the definition); a random sign, since $\cosh\lambda = \sum\lambda^{2k}/(2k)! \le \sum\lambda^{2k}/(2^kk!) = e^{\lambda^2/2}$
(numerically $\cosh 1 = 1.543 \le e^{1/2} = 1.649$); any bounded variable, by Hoeffding's lemma. Up to constants, sub-Gaussianity is
equivalent to each of: tails $P(|X| \ge t) \le 2e^{-t^2/K^2}$; moments $(\mathbb E|X|^p)^{1/p} \le K\sqrt p$; and $\mathbb E e^{X^2/K^2} \le 2$ (Vershynin, Prop. 2.5.2).

**A union bound in action: the maximum of Gaussians.** If $X_1, \dots, X_N$ are sub-Gaussian with proxy $\sigma^2$ (not necessarily independent), then
$\mathbb E\max_i X_i \le \sigma\sqrt{2\ln N}$. *Proof:* for $\lambda > 0$, Jensen gives
$e^{\lambda\mathbb E\max X_i} \le \mathbb E e^{\lambda\max X_i} \le \sum_i\mathbb E e^{\lambda X_i} \le Ne^{\lambda^2\sigma^2/2}$, so
$\mathbb E\max X_i \le \frac{\ln N}{\lambda} + \frac{\lambda\sigma^2}2$; take $\lambda = \sqrt{2\ln N}/\sigma$. ∎ For independent $N(0,1)$s the simulated
expected maximum is 1.60, 3.26, 4.38 at $N = 10, 10^3, 10^5$, against bounds 2.15, 3.72, 4.80.

### Bernstein

**Theorem (Bernstein).** Let $X_i$ be independent with $\mathbb E X_i = \mu$, $\operatorname{Var}X_i = \sigma^2$ and $|X_i - \mu| \le c$. Then

$$
P\big(\bar X_n - \mu \ge t\big) \le \exp\Big(-\frac{nt^2}{2(\sigma^2 + ct/3)}\Big).
$$

*Proof.* Let $Y = X - \mu$. For $k \ge 2$, $\mathbb E|Y|^k \le c^{k-2}\mathbb E Y^2 = c^{k-2}\sigma^2$. Using $k! \ge 2 \cdot 3^{k-2}$, for $0 < \lambda < 3/c$:

$$
\mathbb E e^{\lambda Y} \le 1 + \sum_{k\ge2}\frac{\lambda^k c^{k-2}\sigma^2}{k!} \le 1 + \frac{\lambda^2\sigma^2}{2}\sum_{j\ge0}\Big(\frac{\lambda c}{3}\Big)^j = 1 + \frac{\lambda^2\sigma^2}{2(1 - \lambda c/3)} \le \exp\Big(\frac{\lambda^2\sigma^2}{2(1 - \lambda c/3)}\Big).
$$

Chernoff for the sum gives $P(S_n - n\mu \ge s) \le \exp\big(-\lambda s + \frac{n\lambda^2\sigma^2}{2(1 - \lambda c/3)}\big)$. Choose $\lambda = \frac{s}{n\sigma^2 + cs/3}$
(which is $< 3/c$); the exponent becomes $-\frac{s^2}{2(n\sigma^2 + cs/3)}$. Put $s = nt$. ∎

The bound has two regimes: for $t \ll \sigma^2/c$ it is $\approx e^{-nt^2/2\sigma^2}$, Gaussian with the *true* variance; for $t \gg \sigma^2/c$ it is
$\approx e^{-3nt/2c}$, a Poisson-like tail. Hoeffding replaces $\sigma^2$ by its worst case $c^2$ (for $[0,1]$ variables, $\tfrac14$), which is why it fails for rare events.

### Johnson–Lindenstrauss

**Lemma (χ² concentration).** Let $g_1, \dots, g_k$ be i.i.d. $N(0, 1)$ and $Q = \frac1k\sum_i g_i^2$. For $0 < \varepsilon < 1$,
$P(|Q - 1| \ge \varepsilon) \le 2e^{-k(\varepsilon^2 - \varepsilon^3)/4}$.

*Proof.* $\mathbb E e^{\lambda g^2} = (1 - 2\lambda)^{-1/2}$ for $\lambda < \tfrac12$. Upper tail, by Chernoff with $\lambda = \frac{\varepsilon}{2(1 + \varepsilon)}$:

$$
P(Q \ge 1 + \varepsilon) \le e^{-\lambda k(1+\varepsilon)}(1 - 2\lambda)^{-k/2} = \big((1 + \varepsilon)e^{-\varepsilon}\big)^{k/2} \le e^{-k(\varepsilon^2/2 - \varepsilon^3/3)/2} \le e^{-k(\varepsilon^2 - \varepsilon^3)/4},
$$

using $\log(1 + \varepsilon) \le \varepsilon - \varepsilon^2/2 + \varepsilon^3/3$. Lower tail, with $\lambda = -\frac{\varepsilon}{2(1-\varepsilon)}$: $P(Q \le 1 - \varepsilon) \le \big((1 - \varepsilon)e^{\varepsilon}\big)^{k/2} \le e^{-k\varepsilon^2/4}$,
using $\log(1 - \varepsilon) \le -\varepsilon - \varepsilon^2/2$. ∎

**Theorem (Johnson–Lindenstrauss, 1984).** Let $x_1, \dots, x_N \in \mathbb R^d$, $0 < \varepsilon < 1$, and $k \ge \frac{12\ln N}{\varepsilon^2 - \varepsilon^3}$. If $A$ is $k \times d$ with
i.i.d. $N(0, 1/k)$ entries, then with probability at least $1 - 1/N$, for all $i, j$:

$$
(1 - \varepsilon)\|x_i - x_j\|^2 \le \|Ax_i - Ax_j\|^2 \le (1 + \varepsilon)\|x_i - x_j\|^2.
$$

*Proof.* Fix a pair and $u = (x_i - x_j)/\|x_i - x_j\|$. Each coordinate of $\sqrt kAu$ is $\sum_l\sqrt k A_{ml}u_l \sim N(0, \|u\|^2) = N(0,1)$, and the $k$ coordinates are independent
(distinct rows). So $\|Au\|^2$ has the law of $Q$ in the lemma, and fails the $1 \pm \varepsilon$ test with probability $\le 2e^{-k(\varepsilon^2 - \varepsilon^3)/4} \le 2N^{-3}$. A union bound over the
$\binom N2 < N^2/2$ pairs gives total failure probability $< 1/N$. ∎

For a million points and $\varepsilon = 0.1$ this gives $k = 18{,}421$, independent of $d$. In simulation (60 points in $\mathbb R^{2000}$), the spread of the squared-distance
ratio is $0.232, 0.100, 0.050$ at $k = 50, 200, 800$, matching $\sqrt{2/k}$; at $k = 800$ no pair moved by more than 20%. Uses: fast nearest-neighbour search,
sketching, compressed sensing, and the intuition for why random features and random initialisations "just work" in high dimension.

### Going deeper

**Martingales: Azuma–Hoeffding and McDiarmid.** Independence can be replaced by a martingale structure: if $M_k - M_{k-1} \in [a_k, b_k]$ given the past, then
$P(M_n - M_0 \ge s) \le e^{-2s^2/\sum(b_k - a_k)^2}$. Consequence (**McDiarmid's bounded-differences inequality**): if changing any one input of $f(X_1, \dots, X_n)$ changes
$f$ by at most $c_i$, then $P(f - \mathbb E f \ge s) \le e^{-2s^2/\sum c_i^2}$. This is the tool for functions that aren't sums, such as the sup over a class of empirical errors in
<Ref to="ml/theory/pac-and-vc">learning theory</Ref>.

**Gaussian concentration.** If $f: \mathbb R^n \to \mathbb R$ is $L$-Lipschitz and $Z \sim N(0, I_n)$, then $P(f(Z) - \mathbb E f(Z) \ge t) \le e^{-t^2/2L^2}$, with no dependence on $n$.
For example the norm $\|Z\|$ concentrates within $O(1)$ of $\sqrt n$: a high-dimensional Gaussian lives on a thin shell (Vershynin ch. 5).

**Matrix concentration.** For sums of independent random symmetric matrices, the matrix Bernstein inequality bounds $\|\sum X_i\|$ with a $\log d$ price for dimension
(Tropp, 2015). It's behind randomised SVD and spectral-method guarantees.

**Lower bounds.** Cramér's theorem shows the Chernoff exponent can't be improved; Bahadur–Rao gives the prefactor, $P(\bar X_n \ge q) \sim \frac{e^{-n\mathrm{KL}(q\Vert p)}}{c\sqrt n}$, which
is why in §4(a) the Chernoff bound is within a factor of 8 (about $\sqrt n$ up to a constant) of the truth.

## 8. Pitfalls

- **Using Hoeffding for rare events.** It ignores the variance; for a 1% event it can be off by a factor of hundreds. Use Bernstein or the KL form.
- **Forgetting the union bound when you look at many things.** Picking the best of 50 models on one test set and quoting its test error with a
  single-model confidence interval is the "garden of forking paths". Pay $\ln 50$, or use a fresh test set.
- **Applying sub-Gaussian bounds to heavy tails.** Losses with outliers, heavy-tailed gradients or rewards with infinite variance don't satisfy the
  hypotheses, and median-of-means or truncation is needed.
- **Dependence.** Samples from a Markov chain or a time series are not independent; Hoeffding with the nominal $n$ is overconfident. Use a mixing-time
  correction or a martingale version.
- **Confusing a bound with an estimate.** Hoeffding says the error is *at most* this, with this probability. The actual error is usually far smaller,
  so bounds are for guarantees and design, not for reporting.

## 9. Simulation

[`sims/concentration.py`](sims/concentration.py) computes the exact binomial tails and all five bounds in §4(a) and (b), the sample sizes in §4(c) together with a
2,000-run simulation of the 100-arm experiment, the Rademacher and Hoeffding-lemma MGF bounds, the χ² Chernoff bound against exact tails, the
Johnson–Lindenstrauss distortions at three target dimensions, and the expected maximum of Gaussians against $\sqrt{2\ln N}$.

## 12. Connections

- ← <Ref to="math/probability/limit-theorems">Markov, Chebyshev and the law of large numbers</Ref> are where this starts.
- ← The <Ref to="math/probability/axioms#union-bound">union bound</Ref> from the axioms turns one tail bound into a bound for many events.
- ← The Chernoff exponent for coins is a <Ref to="math/information/entropy-and-kl">KL divergence</Ref>.
- → <Ref to="rl/foundations/bandits">Bandits</Ref>: UCB's exploration bonus $\sqrt{2\ln t/n}$ is a Hoeffding confidence width.
- → <Ref to="ml/theory/pac-and-vc">PAC learning and VC dimension</Ref>: generalisation bounds are concentration plus a (clever) union bound.

## Further reading

- Vershynin, *High-Dimensional Probability*, ch. 2–3 and 5: the modern standard, sub-Gaussian and sub-exponential variables, and concentration in high dimensions. Free online.
- Boucheron, Lugosi and Massart, *Concentration Inequalities*, ch. 2: the reference for the Chernoff method and its sharp forms.
