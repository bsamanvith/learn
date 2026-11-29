# Modes of convergence

A sequence of numbers either converges or it doesn't. A sequence of random variables is a sequence of
*functions* on a probability space, so there are several reasonable meanings of "$X_n \to X$", and they
differ. The laws of large numbers and the central limit theorem are statements in different modes. So
are consistency and asymptotic normality in statistics, and the convergence results for stochastic
gradient descent. This chapter defines the four standard modes, proves exactly which implies which,
shows the counterexamples for the rest, and collects the tools that move between them.

This chapter covers:
- almost sure convergence, convergence in probability, in $L^p$ and in distribution;
- the implications between them, with proofs, and the standard counterexamples;
- the Borel–Cantelli lemmas, and the strong law by fourth moments;
- partial converses: subsequences, constant limits, uniform integrability, Skorokhod representation;
- the portmanteau theorem, continuous mapping, Slutsky's lemma and the delta method.

## 1. Hook: the sweeping spotlight

Let $U$ be uniform on $[0, 1]$. Write each $n \ge 1$ as $n = 2^k + j$ with $0 \le j < 2^k$, and set

$$X_n = \mathbf 1\Big\{\tfrac{j}{2^k} \le U < \tfrac{j + 1}{2^k}\Big\}.$$

Picture a spotlight of width $2^{-k}$ that sweeps across $[0, 1]$ from left to right in $2^k$ steps, then
halves its width and sweeps again. $X_n$ records whether the spotlight is on the point $U$ at step $n$.

- $P(X_n = 1) = 2^{-k} \to 0$, so for large $n$, $X_n$ is very likely to be 0.
- But each sweep covers the whole interval, so for every outcome $U = u$ there is exactly one $n$ in each
  sweep with $X_n(u) = 1$. The sequence $X_n(u)$ contains infinitely many 1s and infinitely many 0s, so it
  converges for **no** $u$.

The simulation confirms it: for 10,000 random points and $n < 2^{12}$, every point is lit exactly 12 times,
once per sweep. Whether "$X_n \to 0$" is true depends on what you mean, and the two most common meanings
disagree here.

## 2. Intuition: the same outcome, or the same picture?

Think of $\omega$ as the state of the world and $X_n(\omega)$ as the $n$-th measurement.

- **Almost surely** asks about each world separately: in almost every world, does the sequence of
  measurements settle down? It is a statement about the *paths* $n \mapsto X_n(\omega)$.
- **In probability** asks about each time separately: at a large fixed time $n$, is $X_n$ close to $X$
  in most worlds? Different worlds may be the exceptions at different times. In the spotlight, the
  bad set at time $n$ is small, but it moves, and over time it visits every world.
- **In $L^p$** asks for the average size of the error to vanish. A rare but huge error can keep the
  average large, even when the error is usually zero.
- **In distribution** forgets $\omega$ altogether and asks only whether the histogram of $X_n$ looks like
  the histogram of $X$. It says nothing about $X_n$ and $X$ being close to each other.

## 3. Definitions

Let $X, X_1, X_2, \dots$ be random variables, defined on one probability space $(\Omega, \mathcal F, P)$ for
the first three modes (see <Ref to="math/probability/random-variables">random variables</Ref>).

**Almost surely.** $X_n \to X$ a.s. if $P(\{\omega : X_n(\omega) \to X(\omega)\}) = 1$. Equivalently, for every
$\varepsilon > 0$,

$$P\big(\lvert X_n - X\rvert > \varepsilon \text{ for infinitely many } n\big) = 0, \qquad\text{or}\qquad P\Big(\sup_{m \ge n}\lvert X_m - X\rvert > \varepsilon\Big) \to 0 .$$

**In probability.** $X_n \xrightarrow{P} X$ if $P(\lvert X_n - X\rvert > \varepsilon) \to 0$ for every $\varepsilon > 0$.

**In $L^p$** ($p \ge 1$). $\mathbb E\lvert X_n\rvert^p < \infty$ for all $n$ and $\mathbb E\lvert X_n - X\rvert^p \to 0$. Since
$\lVert\cdot\rVert_p \le \lVert\cdot\rVert_q$ for $p \le q$ (Jensen), $L^q$ convergence implies $L^p$ convergence.

**In distribution** (or in law, or weakly). $X_n \xrightarrow{d} X$ if $F_{X_n}(x) \to F_X(x)$ at every $x$
where $F_X$ is continuous. The variables may live on different spaces; only their laws matter.

The **portmanteau theorem** lists equivalent forms of convergence in distribution:

1. $F_n(x) \to F(x)$ at every continuity point $x$ of $F$;
2. $\mathbb E f(X_n) \to \mathbb E f(X)$ for every bounded continuous $f$;
3. $\mathbb E f(X_n) \to \mathbb E f(X)$ for every bounded Lipschitz $f$;
4. $\limsup P(X_n \in C) \le P(X \in C)$ for closed $C$, and $\liminf P(X_n \in G) \ge P(X \in G)$ for open $G$;
5. $P(X_n \in A) \to P(X \in A)$ for every Borel $A$ with $P(X \in \partial A) = 0$.

Form 2 is the definition used for random vectors and for random elements of metric spaces, such as
random paths. **Lévy's continuity theorem** adds a sixth: $\varphi_{X_n}(t) \to \varphi_X(t)$ for every $t$,
where $\varphi$ is the characteristic function. That is how the CLT is proved.

The restriction to continuity points is necessary. $X_n = 1/n$ should converge to $X = 0$, but
$F_n(0) = 0$ for every $n$ while $F(0) = 1$. The point $0$ is a discontinuity of $F$, so it is excluded.

## 4. Worked examples

### Example 1: the escaping spike

Let $U$ be uniform on $[0, 1]$ and $X_n = n^r\,\mathbf 1\{U < 1/n\}$ with $r > 0$.

- **Almost surely to 0.** For each $u > 0$, $X_n(u) = 0$ as soon as $n > 1/u$. The only bad point is
  $u = 0$, which has probability 0.
- **In probability to 0**, since a.s. convergence implies it; directly, $P(X_n \ne 0) = 1/n$.
- **In $L^p$:** $\mathbb E X_n^p = n^{rp}/n = n^{rp - 1}$, which tends to 0 if and only if $rp < 1$.

With $r = 1$ we get $\mathbb E X_n = 1$ for every $n$, even though $X_n \to 0$ almost surely: the mass of
the spike escapes to infinity. The limit of the integrals is 1 and the integral of the limit is 0. With
$r = \frac12$, $X_n \to 0$ in $L^1$ ($\mathbb E X_n = n^{-1/2}$) but $\mathbb E X_n^2 = 1$, so not in $L^2$.

### Example 2: the spotlight in $L^p$

In §1, $\mathbb E\lvert X_n\rvert^p = P(X_n = 1) = 2^{-k} \to 0$ for every $p$. So the spotlight converges
to 0 in every $L^p$ and in probability, but not almost surely. Together with Example 1 this shows that
almost sure and $L^p$ convergence are not comparable: neither implies the other.

### Example 3: maxima of exponentials, two modes at once

Let $E_1, E_2, \dots$ be i.i.d. Exp(1) and $M_n = \max_{i \le n} E_i$. Then

$$P(M_n - \log n \le x) = \big(1 - e^{-x - \log n}\big)^n = \Big(1 - \frac{e^{-x}}{n}\Big)^n \to \exp(-e^{-x}),$$

so $M_n - \log n$ converges in distribution to the **Gumbel** law. At $x = 1$ the limit is $0.6922$, and
already at $n = 10$ the exact value is $0.6874$. It does not converge in probability to anything: by
Kolmogorov's 0–1 law any limit would be constant, and the Gumbel law is not a point mass.

On the other hand $M_n/\log n \to 1$ almost surely. For the upper bound,
$P(E_n > (1 + \varepsilon)\log n) = n^{-1-\varepsilon}$ is summable, so by Borel–Cantelli (§7.2)
$E_n \le (1 + \varepsilon)\log n$ eventually, which forces $\limsup M_n/\log n \le 1 + \varepsilon$. For the lower bound,
$P(M_n \le (1 - \varepsilon)\log n) = (1 - n^{-1+\varepsilon})^n \le \exp(-n^\varepsilon)$ is summable. So the
*scale* of the maximum is pinned down almost surely, while the *fluctuation* around it converges only in
law. The convergence is slow: on one simulated path the ratio was 1.15, 1.24 and 0.95 at
$n = 10^2, 10^4, 10^6$.

### Example 4: records and the second lemma

Let $Z_1, Z_2, \dots$ be i.i.d. with a continuous distribution, and $A_n = \{Z_n > \max_{i < n} Z_i\}$, the
event that the $n$-th value is a record. By symmetry, each of $Z_1, \dots, Z_n$ is equally likely to be the
largest, so $P(A_n) = 1/n$. The $A_n$ are independent: whether $Z_n$ is the largest of the first $n$ says
nothing about the relative order of $Z_1, \dots, Z_{n-1}$.

Since $\sum 1/n = \infty$, the second Borel–Cantelli lemma says there are infinitely many records,
almost surely. The expected number among the first $n$ is $H_n = \sum_{k \le n} 1/k \approx \log n + 0.577$:
7.49 for $n = 1000$ (simulation: 7.35), and only about 14.4 for $n = 10^6$.

### Example 5: the $t$-statistic by Slutsky

Let $X_1, X_2, \dots$ be i.i.d. with mean $\mu$ and variance $\sigma^2 \in (0, \infty)$, and
$T_n = \sqrt n(\bar X_n - \mu)/S_n$ with $S_n^2$ the sample variance.

1. By the CLT, $\sqrt n(\bar X_n - \mu)/\sigma \xrightarrow{d} N(0, 1)$.
2. By the weak law applied to $X_i$ and $X_i^2$, $S_n^2 \xrightarrow{P} \sigma^2$, and by continuous mapping
   $\sigma/S_n \xrightarrow{P} 1$.
3. By Slutsky, $T_n = \frac{\sqrt n(\bar X_n - \mu)}{\sigma}\cdot\frac{\sigma}{S_n} \xrightarrow{d} N(0, 1)$.

So the $t$-interval $\bar X \pm t_{0.975}S/\sqrt n$ has coverage tending to 95% for any finite-variance
data. For Exp(1) data, simulated coverage was 0.881, 0.904, 0.929, 0.943 and 0.950 at
$n = 5, 10, 30, 100, 1000$. The misses are lopsided: at $n = 30$, $P(T \le -1.96) = 0.071$ but
$P(T \ge 1.96) = 0.009$, because $\bar X$ and $S$ are positively correlated for right-skewed data.

## 5. Faded example

Let $X_1, X_2, \dots$ be i.i.d. Poisson($\lambda$). Find the limit law of $\sqrt n\big(\sqrt{\bar X_n} - \sqrt\lambda\big)$.

1. The CLT gives $\sqrt n(\bar X_n - \lambda) \xrightarrow{d} N(0, \sigma^2)$ with $\sigma^2 =$ ____.
2. Take $g(x) = \sqrt x$, so $g'(\lambda) =$ ____.
3. The delta method gives $\sqrt n\big(\sqrt{\bar X_n} - \sqrt\lambda\big) \xrightarrow{d} N(0, g'(\lambda)^2\sigma^2) = N(0, \underline{\quad\quad})$.
4. The limit variance does not depend on $\lambda$. Why is that useful?

(Answers: $\lambda$; $1/(2\sqrt\lambda)$; $\frac14$; the square root is a **variance-stabilising**
transformation, so $\sqrt{\bar X} \pm 1.96/(2\sqrt n)$ is a confidence interval for $\sqrt\lambda$ whose width
does not need an estimate of $\lambda$.)

## 6. Quick checks

1. Does $X_n \xrightarrow{P} X$ imply $\mathbb E X_n \to \mathbb E X$? *(No: the escaping spike. It does under uniform integrability, §7.4.)*
2. If $X_n \xrightarrow{d} X$, does $X_n - X \xrightarrow{d} 0$? *(No: $X_n = -X$ symmetric gives $X_n - X = -2X$.)*
3. Is convergence in probability metrizable? *(Yes, by $d(X, Y) = \mathbb E\min(1, \lvert X - Y\rvert)$. Almost sure convergence is not given by any metric, which is one way to see the subsequence principle of §7.3.)*
4. $X_n \sim N(0, 1/n)$. In distribution to what? *(To the constant 0, hence also in probability.)*
5. Independent $X_n \sim$ Bernoulli($p_n$). When does $X_n \to 0$ almost surely? *(Exactly when $\sum p_n < \infty$, by the two lemmas together.)*

## 7. Theory

### 7.1 The implications

**Proposition.** (a) a.s. $\Rightarrow$ in probability; (b) $L^p$ $\Rightarrow$ in probability; (c) in probability
$\Rightarrow$ in distribution.

*Proof.* (a) Let $B_n = \{\sup_{m \ge n}\lvert X_m - X\rvert > \varepsilon\}$. These decrease, and their intersection is
contained in the null set where $X_n \not\to X$, so $P(B_n) \to 0$ by continuity of measure. And
$\{\lvert X_n - X\rvert > \varepsilon\} \subseteq B_n$.

(b) Markov: $P(\lvert X_n - X\rvert > \varepsilon) \le \varepsilon^{-p}\,\mathbb E\lvert X_n - X\rvert^p \to 0$.

(c) Fix a continuity point $x$ of $F_X$ and $\varepsilon > 0$. If $X_n \le x$ then either $X \le x + \varepsilon$
or $\lvert X_n - X\rvert > \varepsilon$, so $F_n(x) \le F(x + \varepsilon) + P(\lvert X_n - X\rvert > \varepsilon)$. Likewise
$F(x - \varepsilon) \le F_n(x) + P(\lvert X_n - X\rvert > \varepsilon)$. Let $n \to \infty$ and then $\varepsilon \to 0$, using
continuity of $F$ at $x$. $\square$

**Constant limits.** If $X_n \xrightarrow{d} c$ then $X_n \xrightarrow{P} c$, since
$P(\lvert X_n - c\rvert > \varepsilon) \le F_n(c - \varepsilon) + 1 - F_n(c + \varepsilon/2) \to 0 + 1 - 1$, as $c \pm \varepsilon$ are
continuity points of the step function at $c$.

### 7.2 The Borel–Cantelli lemmas

For events $A_n$, write $\{A_n \text{ i.o.}\} = \bigcap_{n}\bigcup_{m \ge n} A_m = \limsup A_n$: the outcomes that lie in
infinitely many $A_n$.

**First lemma.** If $\sum P(A_n) < \infty$ then $P(A_n \text{ i.o.}) = 0$.

*Proof.* $P(A_n \text{ i.o.}) \le P\big(\bigcup_{m \ge n} A_m\big) \le \sum_{m \ge n} P(A_m) \to 0$. Equivalently, $N = \sum_n \mathbf 1_{A_n}$
has $\mathbb E N = \sum P(A_n) < \infty$, so $N < \infty$ almost surely. $\square$

**Second lemma.** If the $A_n$ are independent and $\sum P(A_n) = \infty$, then $P(A_n \text{ i.o.}) = 1$.

*Proof.* The complement is $\bigcup_n \bigcap_{m \ge n} A_m^c$. By independence and $1 - x \le e^{-x}$,

$$P\Big(\bigcap_{m = n}^{N} A_m^c\Big) = \prod_{m = n}^{N}\big(1 - P(A_m)\big) \le \exp\Big(-\sum_{m = n}^{N} P(A_m)\Big) \xrightarrow[N \to \infty]{} 0 .$$

So each $\bigcap_{m \ge n} A_m^c$ is null, and so is their countable union. $\square$

Independence cannot simply be dropped: $A_n = \{U < 1/n\}$ has $\sum P(A_n) = \infty$, but the events are
nested and $U$ lies in only finitely many of them (unless $U = 0$). Pairwise independence is enough
(Erdős–Rényi), and so is $\liminf \frac{\sum_{j,k \le n} P(A_j \cap A_k)}{(\sum_{k \le n} P(A_k))^2} = 1$ (Kochen–Stone).

The simulation checks both regimes with $P(A_n) = n^{-s}$, $n \le 10^5$: for $s = 2$ the mean number of
events was 1.70 against $\sum n^{-2} \approx \pi^2/6 = 1.645$, and the probability of none after $n = 10$ is
$\prod_{n > 10}(1 - n^{-2}) = 10/11$ exactly (the product telescopes). For $s = 1$ it was 12.03 against
$H_{100000} = 12.09$, and it keeps growing like $\log n$.

**The almost sure criterion.** If $\sum_n P(\lvert X_n - X\rvert > \varepsilon) < \infty$ for every $\varepsilon > 0$, then
$X_n \to X$ almost surely. Apply the first lemma for $\varepsilon = 1/k$ and intersect over $k$.

### 7.3 The strong law by fourth moments, and the subsequence principle

**Theorem.** If $X_i$ are i.i.d. with $\mathbb E X_1^4 < \infty$, then $\bar X_n \to \mu$ almost surely.

*Proof.* Take $\mu = 0$. Expanding $S_n^4 = (\sum X_i)^4$, every term containing some $X_i$ to the first power
has mean 0. What remains is $n$ terms $X_i^4$ and $3n(n - 1)$ terms $X_i^2X_j^2$ with $i \ne j$, so
$\mathbb E S_n^4 = n\,\mathbb E X^4 + 3n(n - 1)\sigma^4 \le Cn^2$. (For $\pm1$ steps and $n = 50$ this is 7400; the
simulation gave 7434.) Markov's inequality on the fourth power gives

$$P(\lvert S_n/n\rvert > \varepsilon) \le \frac{\mathbb E S_n^4}{n^4\varepsilon^4} \le \frac{C}{n^2\varepsilon^4},$$

which is summable, so the criterion of §7.2 applies. $\square$

The full strong law needs only $\mathbb E\lvert X_1\rvert < \infty$; that proof (Etemadi's) truncates, uses
Chebyshev along the geometric subsequence $n_k = \lfloor\alpha^k\rfloor$, and interpolates. See
<Ref to="math/probability/limit-theorems">the limit theorems</Ref>.

**Subsequence principle.** $X_n \xrightarrow{P} X$ if and only if every subsequence has a further subsequence
converging to $X$ almost surely.

*Proof.* ($\Rightarrow$) Given a subsequence, pick $n_k$ along it with $P(\lvert X_{n_k} - X\rvert > 2^{-k}) < 2^{-k}$;
the first lemma gives $\lvert X_{n_k} - X\rvert \le 2^{-k}$ eventually. ($\Leftarrow$) If $X_n \not\xrightarrow{P} X$ there are
$\varepsilon, \delta$ and a subsequence with $P(\lvert X_n - X\rvert > \varepsilon) > \delta$ along it; no further subsequence can
converge almost surely, by 7.1(a). $\square$

This principle explains why almost sure convergence is not metrizable (it would then satisfy the same
"sub-subsequence" property, and the spotlight would converge almost surely). It also gives cheap
corollaries: if $X_n \xrightarrow{P} X$ and $g$ is continuous then $g(X_n) \xrightarrow{P} g(X)$, and dominated
convergence holds with "in probability" in place of "almost surely".

### 7.4 Uniform integrability

A family $\{X_n\}$ is **uniformly integrable** (UI) if

$$\lim_{K \to \infty}\ \sup_n\ \mathbb E\big[\lvert X_n\rvert\,\mathbf 1\{\lvert X_n\rvert > K\}\big] = 0 .$$

Sufficient conditions: $\lvert X_n\rvert \le Y$ with $\mathbb E Y < \infty$ (domination), or $\sup_n \mathbb E\lvert X_n\rvert^q < \infty$ for
some $q > 1$, since $\mathbb E[\lvert X\rvert\mathbf 1\{\lvert X\rvert > K\}] \le K^{1-q}\,\mathbb E\lvert X\rvert^q$.

**Theorem (Vitali).** $X_n \to X$ in $L^1$ if and only if $X_n \xrightarrow{P} X$ and $\{X_n\}$ is UI.

*Proof of $\Leftarrow$.* Let $\phi_K(x) = \max(-K, \min(K, x))$, which is bounded and 1-Lipschitz. Then

$$\mathbb E\lvert X_n - X\rvert \le \mathbb E\lvert X_n - \phi_K(X_n)\rvert + \mathbb E\lvert\phi_K(X_n) - \phi_K(X)\rvert + \mathbb E\lvert\phi_K(X) - X\rvert .$$

The first term is at most $\sup_n\mathbb E[\lvert X_n\rvert\mathbf 1\{\lvert X_n\rvert > K\}]$, small for large $K$ uniformly in $n$. The
third is small for large $K$ because $X$ is integrable (Fatou along an a.s. subsequence gives
$\mathbb E\lvert X\rvert \le \sup_n \mathbb E\lvert X_n\rvert < \infty$). The middle term tends to 0 as $n \to \infty$ by bounded
convergence in probability, which holds by the subsequence principle. $\square$

The escaping spike with $r = 1$ is the standard non-UI sequence: for every $K$ and every $n > K$,
$\mathbb E[X_n\mathbf 1\{X_n > K\}] = 1$. Uniform integrability is also exactly the condition under which a
martingale's optional stopping theorem and its $L^1$ convergence hold; see
[martingales](/math/probability/martingales/).

### 7.5 Skorokhod representation

**Theorem.** If $X_n \xrightarrow{d} X$ on $\mathbb R$, there exist $Y, Y_1, Y_2, \dots$ on one probability space with
$Y_n \overset{d}{=} X_n$, $Y \overset{d}{=} X$ and $Y_n \to Y$ almost surely.

*Proof sketch.* Let $U$ be uniform and $Y_n = F_n^{-1}(U)$, $Y = F^{-1}(U)$, with
$F^{-1}(u) = \inf\{x : F(x) \ge u\}$. Then $Y_n \sim F_n$, and convergence of $F_n$ at continuity points
implies $F_n^{-1}(u) \to F^{-1}(u)$ at every $u$ where $F^{-1}$ is continuous, which excludes only countably
many $u$. $\square$

It turns distributional statements into pointwise ones. For instance, if $X_n \xrightarrow{d} X$ and $g$ is
continuous then $g(Y_n) \to g(Y)$ almost surely, so $g(X_n) \xrightarrow{d} g(X)$. That is the continuous
mapping theorem. With Fatou, $\mathbb E\lvert X\rvert \le \liminf \mathbb E\lvert X_n\rvert$ whenever $X_n \xrightarrow{d} X$.

### 7.6 Continuous mapping, Slutsky and the delta method

**Continuous mapping.** If $X_n \to X$ in any of the modes a.s., in probability or in distribution, and $g$
is continuous at every point of a set $C$ with $P(X \in C) = 1$, then $g(X_n) \to g(X)$ in the same mode.

**Slutsky's lemma.** If $X_n \xrightarrow{d} X$ and $Y_n \xrightarrow{P} c$ for a constant $c$, then
$(X_n, Y_n) \xrightarrow{d} (X, c)$, and hence $X_n + Y_n \xrightarrow{d} X + c$, $Y_nX_n \xrightarrow{d} cX$, and $X_n/Y_n \xrightarrow{d} X/c$ if
$c \ne 0$.

*Proof of the joint statement.* For a bounded Lipschitz $f(x, y)$ with constant $L$ and bound $B$,
$\lvert\mathbb E f(X_n, Y_n) - \mathbb E f(X_n, c)\rvert \le L\varepsilon + 2B\,P(\lvert Y_n - c\rvert > \varepsilon)$, and
$\mathbb E f(X_n, c) \to \mathbb E f(X, c)$ because $x \mapsto f(x, c)$ is bounded and continuous. The rest is continuous
mapping. $\square$

The constant matters. If $Y_n$ converges in law to a non-degenerate $Y$, the joint law of $(X_n, Y_n)$ is
not determined by the marginals, and $X_n + Y_n$ can do anything (Quick check 2).

**Delta method.** If $\sqrt n(T_n - \theta) \xrightarrow{d} N(0, \sigma^2)$ and $g$ is differentiable at $\theta$, then

$$\sqrt n\big(g(T_n) - g(\theta)\big) \xrightarrow{d} N\big(0, g'(\theta)^2\sigma^2\big).$$

*Proof.* Write $g(T_n) - g(\theta) = (g'(\theta) + R_n)(T_n - \theta)$, where $R_n \to 0$ whenever $T_n \to \theta$.
$T_n - \theta = n^{-1/2}\cdot\sqrt n(T_n - \theta) \xrightarrow{P} 0$ by Slutsky, so $R_n \xrightarrow{P} 0$, and Slutsky again
finishes. $\square$

For Exp(1) data and $g = \log$, $\sqrt n\log\bar X_n$ had simulated mean $-0.16$, $-0.06$, $-0.01$ and standard
deviation 1.02, 1.00, 1.00 at $n = 10, 50, 500$: the spread is right early, and the bias of order
$1/\sqrt n$ fades more slowly. For $N(2, 1)$ data, $\sqrt n(\bar X^2 - 4)$ at $n = 400$ had variance 16.3
against the limit $(2\mu)^2 = 16$. If $g'(\theta) = 0$ the first-order limit is degenerate and the
second-order term takes over: $n(g(T_n) - g(\theta)) \xrightarrow{d} \frac12 g''(\theta)\sigma^2\chi^2_1$.

### 7.7 Where the modes appear

- **Weak and strong laws.** $\bar X_n \to \mu$ in probability, and almost surely; see
  <Ref to="math/probability/limit-theorems">the limit theorems</Ref>.
- **The CLT** is convergence in distribution only. $\sqrt n(\bar X_n - \mu)/\sigma$ does not converge in
  probability: its values at $n$ and $2n$ have correlation $1/\sqrt2$ forever.
- **Consistency** of an estimator is convergence in probability (weak consistency) or almost surely
  (strong consistency). **Asymptotic normality** is convergence in distribution, after which Slutsky and the
  delta method produce standard errors.
- **Stochastic approximation.** Robbins–Monro and SGD convergence theorems are almost sure statements,
  proved with supermartingale convergence.
- **Weak convergence of processes.** Donsker's theorem says a rescaled random walk converges in
  distribution, as a random continuous function, to [Brownian motion](/math/probability/brownian-motion/).

## 8. Pitfalls

- **Treating convergence in distribution as closeness.** $X_n \xrightarrow{d} X$ says nothing about
  $\lvert X_n - X\rvert$. You cannot add two such limits, or substitute one for the other inside an expression, unless
  one limit is constant (Slutsky) or you have joint convergence.
- **Exchanging limit and expectation without checking.** Almost sure convergence does not imply
  convergence of means. Check domination, a bounded higher moment, or uniform integrability.
- **Using the second Borel–Cantelli lemma without independence.** Nested events with divergent
  probabilities can still occur only finitely often.
- **Forgetting continuity points.** $1/n \to 0$ in distribution although $F_n(0) \not\to F(0)$.
- **Reading "asymptotically normal" as "normal at my $n$".** Coverage of a nominal 95% interval was 88%
  at $n = 5$ and 93% at $n = 30$ for exponential data, with one-sided error rates of 7% and 1%.
- **Moments of the limit law are not limits of moments.** If $\sqrt n(T_n - \theta) \xrightarrow{d} N(0, v)$, the
  variance of $\sqrt n(T_n - \theta)$ need not tend to $v$, and need not even be finite. "Asymptotic
  variance" means the variance of the limit.

## 9. Simulation

[`sims/modes_of_convergence.py`](../sims/modes_of_convergence.py) checks the numbers in this chapter: the
spotlight (every point lit exactly once per sweep), the escaping spike ($P(X_n \ne 0) = 1/n$ while
$\mathbb E X_n = 1$), both Borel–Cantelli regimes and the telescoping product $10/11$, the expected number of
records (7.35 against $H_{1000} = 7.49$), the Gumbel limit for exponential maxima and the almost sure
ratio $M_n/\log n$, coverage of the $t$-interval for exponential data, the delta method for
$\log\bar X$ and $\bar X^2$, the example $X_n = -X$, and the fourth-moment identity behind the strong law.

## 12. Connections

- ← Random variables as functions on a sample space, and their distribution functions:
  <Ref to="math/probability/random-variables">random variables</Ref>.
- → The weak law (in probability), the strong law (almost surely) and the CLT (in distribution):
  <Ref to="math/probability/limit-theorems">the limit theorems</Ref>.
- → Uniform integrability is the condition behind optional stopping and $L^1$ convergence of
  [martingales](/math/probability/martingales/).
- → Exponential rates in the weak law: [large deviations](/math/probability/large-deviations/).
- ↔ The measure-theoretic background (Fatou, dominated convergence, the escaping-mass examples):
  [measure-theoretic probability](/math/probability/measure-theory/).
- → Consistency and asymptotic normality of estimators, and the delta method for standard errors:
  [asymptotics of the MLE](/math/statistics/mle-asymptotics/) and [extreme value theory](/math/statistics/extreme-value-theory/) (the Gumbel limit of Example 3).

## Further reading

Grimmett and Stirzaker, ch. 7, is the best first source, with many counterexamples. Williams,
*Probability with Martingales*, ch. 13 and 17, covers uniform integrability and weak convergence
concisely. Van der Vaart, *Asymptotic Statistics*, ch. 2–3, is the reference for Slutsky, stochastic
$O_P$ notation and the delta method as used in statistics. Billingsley, *Convergence of Probability
Measures*, takes weak convergence to spaces of paths.
