# Information inequalities: data processing and Fano

Information theory gives statistics something it otherwise lacks: a way to prove that a problem is *hard*. An
upper bound on the error of an estimator is a matter of analysing one procedure. A lower bound must hold for every
procedure anyone could ever invent, and the inequalities in this chapter supply it. Data processing says that
no computation on the data can increase the information it carries about the truth. Fano says that if the data
carries little information, every estimate errs often. Pinsker connects information to the probability that a
test can tell two distributions apart. Together they produce the *minimax lower bounds* that certify an estimator
as optimal.

This chapter covers:
- the data processing inequality, for mutual information and for every f-divergence, and its strong form;
- Fano's inequality, its proof, and its weak form for uniform priors;
- Pinsker's inequality, the Bretagnolle–Huber bound, and Le Cam's identity for the best test;
- minimax lower bounds by Le Cam's two-point method and Fano's method, with the Gaussian mean as the worked case.

It builds on <Ref to="math/information/mutual-information">mutual information</Ref>, whose chapter states the
data processing inequality; here we prove it in general and put it to work.

## 1. Hook: twenty questions

A friend thinks of one of a million objects, and you may ask yes-or-no questions. Since $2^{20} \approx 10^6$, twenty
well-chosen questions always suffice. What if you are allowed only fifteen?

Some strategy might be lucky, but every strategy must be *wrong* some fraction of the time, and the fraction can
be computed without knowing anything about the strategy. Fifteen answers carry at most 15 bits about the object,
which leaves at least $\log_2 10^6 - 15 = 4.93$ bits of uncertainty. Fano's inequality turns that leftover
uncertainty into a guarantee: the probability of naming the wrong object is at least **21%**, for every strategy,
however clever. With 19 bits the bound drops to 3.6%, and with 10 bits it is 45%.

Exactly the same argument shows that no estimator of a $d$-dimensional Gaussian mean from $n$ samples can have
mean squared error much below $\sigma^2 d/n$, the error of the sample mean. The objects to identify are a well-spread
set of candidate means, and the "answers" are the samples.

## 2. Intuition: information as a budget

Think of the truth $X$, the data $Y$ and whatever you compute from the data $Z$ as a pipeline $X \to Y \to Z$.
Each stage can only lose information about $X$: a blurred photo cannot be sharpened beyond what the camera
recorded, and a summary statistic knows no more than the data it summarises. That is **data processing**.

Now suppose $Z$ is a guess $\hat X$ at $X$. If the guess is usually right, it must "know" most of $X$: when $X$
is one of $M$ equally likely values and $\hat X$ is right with probability $1 - P_e$, then $X$ given $\hat X$ is
left with little uncertainty. **Fano** makes this quantitative: the uncertainty left is at most $h(P_e) + P_e
\log(M - 1)$, the cost of saying whether the guess was wrong and, if so, which of the other $M - 1$ values is true.
Read backwards, a lot of leftover uncertainty forces a large error.

Finally, two hypotheses can be told apart only if their distributions differ. **Pinsker** measures the difference
in KL divergence, which adds up over independent samples, and converts it into total variation, which decides how
well the best test can do.

## 3. Definitions

**Markov chain.** Random variables $X \to Y \to Z$ form a Markov chain if $Z$ is conditionally independent of $X$
given $Y$: $p(x, y, z) = p(x)p(y \mid x)p(z \mid y)$. Any $Z = g(Y)$, or $Z$ computed from $Y$ with independent
randomness, qualifies.

**f-divergence.** For convex $f$ with $f(1) = 0$, $D_f(P \| Q) = \mathbb E_Q[f(dP/dQ)]$. KL divergence has $f(t) = t \log t$,
total variation $\mathrm{TV}(P, Q) = \sup_A |P(A) - Q(A)|$ has $f(t) = \frac12|t - 1|$, and $\chi^2$ has $f(t) = (t - 1)^2$.

**Error probability.** Given an estimator $\hat X = g(Y)$ of a discrete $X$, $P_e = P(\hat X \ne X)$. We write
$h(p) = -p\log p - (1 - p)\log(1 - p)$ for the binary entropy.

**Test.** A test between $P_0$ and $P_1$ is a function $\psi$ of the data with values in $\{0, 1\}$. Its average
error is $\frac12 P_0(\psi = 1) + \frac12 P_1(\psi = 0)$.

**Minimax risk.** For a family $\{P_\theta\}$ and a loss $\ell$, $\mathfrak M = \inf_{\hat\theta}\sup_\theta \mathbb E_\theta\,\ell(\hat\theta, \theta)$: the best worst-case risk over all
estimators. An upper bound exhibits one estimator; a lower bound must defeat all of them. Minimax rules themselves
are the subject of <Ref to="math/statistics/decision-theory">decision theory</Ref>.

The four inequalities:

$$I(X; Z) \le I(X; Y) \quad (X \to Y \to Z), \qquad H(X \mid Y) \le h(P_e) + P_e\log(M - 1),$$

$$\mathrm{TV}(P, Q) \le \sqrt{\tfrac12 \mathrm{KL}(P\|Q)}, \qquad \inf_\psi \big[P_0(\psi = 1) + P_1(\psi = 0)\big] = 1 - \mathrm{TV}(P_0, P_1).$$

## 4. Worked examples

### Example 1: a chain of noisy copies

Let $X$ be a fair bit, and pass it through a binary symmetric channel with crossover $p = 0.1$ again and again,
giving $Y_1, Y_2, \dots$. Two flips with probability $p$ compose to one flip with probability $p_2$ where
$1 - 2p_2 = (1 - 2p)^2$, so $Y_k$ is $X$ through BSC($p_k$) with $1 - 2p_k = (1 - 2p)^k$, and $I(X; Y_k) = 1 - h(p_k)$ bits:

| $k$ | 1 | 2 | 3 | 4 | 5 |
|---|---|---|---|---|---|
| $p_k$ | 0.100 | 0.180 | 0.244 | 0.295 | 0.336 |
| $I(X; Y_k)$ (bits) | 0.531 | 0.320 | 0.198 | 0.125 | 0.079 |

The information falls at every step, as data processing demands, and it falls *geometrically*: the ratio
$I(X; Y_{k+1})/I(X; Y_k)$ climbs from 0.60 towards $\eta = (1 - 2p)^2 = 0.64$ and never exceeds it. This is the strong data
processing inequality of §7.1. After 20 copies about $10^{-4}$ bits remain; this is why a rumour passed through a long
chain of people says almost nothing about its source.

### Example 2: Fano for a letter

A letter $X$ is uniform on the 26 letters, and after seeing noisy data $Y$ there are $H(X \mid Y) = 2$ bits of
uncertainty left. Fano's inequality with $M = 26$ reads $h(P_e) + P_e\log_2 25 \ge 2$. The left side increases in $P_e$
on $[0, 25/26]$, so the smallest admissible error solves $h(P_e) + 4.644\,P_e = 2$, giving $P_e \ge 0.2545$. The weak form
$P_e \ge 1 - (I + 1)/\log_2 M$ with $I = \log_2 26 - 2 = 2.70$ bits gives 0.213: weaker, but it needs no equation solving.

Fano is **tight**. Let $Y = X$ with probability $0.7$ and otherwise a uniformly random *other* letter. Then $H(X \mid Y) =
h(0.3) + 0.3\log_2 25 = 2.274$ bits, and guessing $\hat X = Y$ errs with probability exactly 0.3, the value Fano returns.

### Example 3: how many coin flips to tell 0.5 from 0.6?

Let $P = \mathrm{Bern}(0.5)$ and $Q = \mathrm{Bern}(0.6)$. Then $\mathrm{TV}(P, Q) = 0.1$ and $\mathrm{KL}(P \| Q) = 0.0204$ nats, and Pinsker's bound
$\sqrt{0.0204/2} = 0.101$ is almost exact. With $n$ independent flips, KL adds up, $\mathrm{KL}(P^n \| Q^n) = 0.0204\,n$, while TV
does not have a simple product formula; Pinsker bridges the gap. Le Cam's identity says the best test errs on average
with probability $\frac12(1 - \mathrm{TV}(P^n, Q^n))$, which we can compute exactly from binomial probabilities:

| $n$ | 10 | 25 | 50 | 100 | 200 | 400 |
|---|---|---|---|---|---|---|
| best test error | 0.372 | 0.306 | 0.237 | 0.157 | 0.077 | 0.022 |
| Pinsker bound $\frac12(1 - \sqrt{n\,\mathrm{KL}/2})$ | 0.340 | 0.247 | 0.143 | 0 | 0 | 0 |
| Bretagnolle–Huber $\frac14 e^{-n\,\mathrm{KL}}$ | 0.204 | 0.150 | 0.090 | 0.033 | 0.004 | 0.0001 |

Pinsker is sharp while $n\,\mathrm{KL}$ is small and then becomes useless at $n \approx 98$; Bretagnolle–Huber never vanishes. Either way,
telling 0.5 from 0.6 reliably takes on the order of $1/\mathrm{KL} \approx 50$ flips, and that is a statement about every test.

### Example 4: no estimator of a coin's bias beats $1/n$

Turn Example 3 around. Two candidate biases $\theta_0 = \frac12$ and $\theta_1 = \frac12 + \delta$ with $\delta = 1/(2\sqrt n)$ have $n\,\mathrm{KL} \approx 2n\delta^2 = 0.5$.
Any estimator $\hat\theta$ defines a test (pick the closer candidate), and if the test is wrong then $|\hat\theta - \theta| \ge \delta/2$. So

$$\max_{i}\mathbb E_{\theta_i}(\hat\theta - \theta_i)^2 \ge \Big(\frac\delta2\Big)^2\cdot\frac12\Big(1 - \sqrt{n\,\mathrm{KL}/2}\Big) = \frac{0.0156}{n}.$$

The sample mean has risk at most $1/(4n)$. The two-point method has proved that $1/n$ is the right rate; only the constant
is loose.

## 5. Faded example

The Gaussian mean in $d$ dimensions. Observe $n$ samples from $N(\theta, \sigma^2 I_d)$. We show every estimator has worst-case
risk $\mathbb E\|\hat\theta - \theta\|^2 \ge c\,\sigma^2 d/n$.

1. **Packing.** By the Varshamov–Gilbert lemma there is a set $V \subset \{-1, 1\}^d$ of at least $e^{d/8}$ sign vectors, any two
   differing in at least $d/8$ coordinates. Put $\theta_v = \delta v$. Each differing coordinate contributes $4\delta^2$ to $\|\theta_v - \theta_w\|^2$, so $\|\theta_v - \theta_w\|^2 \ge$ ____.
2. **KL.** For $n$ samples, $\mathrm{KL}(P_v^n \| P_w^n) = n\|\theta_v - \theta_w\|^2/(2\sigma^2)$. The squared distance is at most $4\delta^2 d$, so the KL divergence is at most ____.
3. **Fano.** With $V$ uniform, $I(V; \text{data}) \le \max_{v, w}\mathrm{KL}$, and $\log M \ge d/8$. Choosing $\delta^2 = \sigma^2/(64n)$ makes $I \le d/32$,
   so $P_e \ge 1 - (d/32 + \log 2)/(d/8) =$ ____ $- \,8\log 2/d$, which is at least $\frac12$ once $d \ge 23$.
4. **Reduction.** If $\|\hat\theta - \theta_v\|$ is less than half the separation, the nearest $\theta_w$ is $\theta_v$. So $\mathbb E\|\hat\theta - \theta\|^2 \ge \frac{\delta^2 d}{8}\cdot P_e \ge$ ____.

(Answers: $\delta^2 d/2$; $2n\delta^2 d/\sigma^2$; $\frac34$; $\sigma^2 d/(1024 n)$. The sample mean has risk exactly $\sigma^2 d/n$, so it is minimax optimal
up to a constant factor; the simulation checks both numbers.)

## 6. Quick checks

1. Is $I(X; Y) \le I(X; g(Y))$ or $\ge$? *($\ge$: $X \to Y \to g(Y)$ is a Markov chain, and processing loses information. Equality holds when $g(Y)$ is sufficient for $X$.)*
2. With $M = 2$, what does Fano say? *($H(X \mid Y) \le h(P_e)$: the conditional entropy is at most the binary entropy of the error.)*
3. Why do lower bounds use KL rather than TV, when TV is what controls testing? *(KL tensorises, $\mathrm{KL}(P^n\|Q^n) = n\,\mathrm{KL}(P\|Q)$, and Pinsker converts back to TV.)*
4. In Fano's method, why do we need *many* hypotheses rather than two? *(The error bound compares $I$ with $\log M$. To get a rate that grows with dimension, $\log M$ must grow like $d$.)*
5. What is the best average error of a test between $P$ and $Q$? *($\frac12(1 - \mathrm{TV}(P, Q))$, achieved by the likelihood ratio test.)*

## 7. Theory

### 7.1 Data processing

**Theorem (data processing).** If $X \to Y \to Z$ then $I(X; Z) \le I(X; Y)$, with equality if and only if $X \to Z \to Y$ is also a Markov chain.

*Proof.* Expand $I(X; Y, Z)$ by the chain rule in two ways:
$$I(X; Y, Z) = I(X; Z) + I(X; Y \mid Z) = I(X; Y) + I(X; Z \mid Y).$$
The Markov property gives $I(X; Z \mid Y) = 0$, so $I(X; Z) = I(X; Y) - I(X; Y \mid Z) \le I(X; Y)$, with equality exactly when $I(X; Y \mid Z) = 0$. $\square$

In particular $I(X; g(Y)) \le I(X; Y)$, with equality when $g(Y)$ is a sufficient statistic. The same holds for divergences.

**Theorem (data processing for f-divergences).** If $P_Y$ and $Q_Y$ are the outputs of one channel $K$ fed with $P_X$ and $Q_X$,
then $D_f(P_Y \| Q_Y) \le D_f(P_X \| Q_X)$.

*Proof.* Write $\frac{dP_Y}{dQ_Y}(y) = \mathbb E\big[\frac{dP_X}{dQ_X}(X) \,\big|\, Y = y\big]$ where $X \sim Q_X$, $Y \sim K(\cdot \mid X)$. By Jensen's inequality for the convex $f$,
$f\big(\frac{dP_Y}{dQ_Y}(Y)\big) \le \mathbb E\big[f\big(\frac{dP_X}{dQ_X}(X)\big) \mid Y\big]$; take expectations. $\square$

Mutual information is itself a KL divergence, $I(X; Y) = \mathrm{KL}(P_{XY}\|P_X \otimes P_Y)$, so the first theorem is a special case of
the second applied to the channel $(x, y) \mapsto (x, z)$.

**Strong data processing.** For many channels the loss is a fixed fraction. Define the contraction coefficient
$$\eta_{\mathrm{KL}}(K) = \sup \mathrm{KL}(P_XK \| Q_XK)/\mathrm{KL}(P_X \| Q_X)$$. Then $I(U; Z) \le \eta_{\mathrm{KL}}(K)\,I(U; Y)$ for every $U \to Y \to Z$ with $Z$ obtained from $Y$
through $K$. For the BSC($p$), $\eta_{\mathrm{KL}} = (1 - 2p)^2$, which is the factor seen in Example 1; for the erasure channel BEC($\varepsilon$),
$\eta_{\mathrm{KL}} = 1 - \varepsilon$. Strong data processing gives lower bounds for distributed estimation and for computation on noisy
circuits, where information must cross many noisy links.

### 7.2 Fano's inequality

**Theorem (Fano).** Let $X$ take values in a set of size $M$, let $X \to Y \to \hat X$, and let $P_e = P(\hat X \ne X)$. Then
$$H(X \mid Y) \le H(X \mid \hat X) \le h(P_e) + P_e \log(M - 1).$$

*Proof.* The first inequality is data processing: $I(X; \hat X) \le I(X; Y)$. For the second, let $E = \mathbf 1\{\hat X \ne X\}$. Expand
$H(E, X \mid \hat X)$ two ways:
$$H(X \mid \hat X) + \underbrace{H(E \mid X, \hat X)}_{=0} = H(E \mid \hat X) + H(X \mid E, \hat X).$$
Now $H(E \mid \hat X) \le H(E) = h(P_e)$. Given $E = 0$, $X = \hat X$ and there is no uncertainty; given $E = 1$, $X$ is one of the
$M - 1$ other values, so $H(X \mid E = 1, \hat X) \le \log(M - 1)$. Hence $H(X \mid E, \hat X) \le P_e\log(M - 1)$. $\square$

**Weak form.** Since $h(P_e) \le \log 2$ and $\log(M - 1) \le \log M$, if $X$ is uniform then $H(X \mid Y) = \log M - I(X; Y)$ and
$$P_e \ge 1 - \frac{I(X; Y) + \log 2}{\log M}.$$

The bound is achieved by the channel in Example 2, so it cannot be improved without more assumptions. The same argument gives the
converse of the channel coding theorem: if $nR$ bits are sent with error $P_e$ over $n$ uses of a channel of capacity $C$, then
$nR \le nC + 1 + P_e nR$, so $P_e \ge 1 - C/R - 1/(nR)$, which stays away from zero when $R > C$.

### 7.3 Pinsker, Bretagnolle–Huber and Le Cam

**Le Cam's identity.** For any test $\psi$, $P_0(\psi = 1) + P_1(\psi = 0) \ge 1 - \mathrm{TV}(P_0, P_1)$, with equality for $\psi = \mathbf 1\{p_1 > p_0\}$.

*Proof.* With $A = \{\psi = 1\}$, the sum is $$1 - (P_1(A) - P_0(A)) \ge 1 - \sup_A (P_1(A) - P_0(A))$$, and the supremum is attained at $A = \{p_1 > p_0\}$. $\square$

**Theorem (Pinsker).** $\mathrm{TV}(P, Q) \le \sqrt{\mathrm{KL}(P\|Q)/2}$, with KL in nats.

*Proof.* Let $A = \{p > q\}$, $a = P(A)$, $b = Q(A)$, so $\mathrm{TV} = a - b$. The map $x \mapsto \mathbf 1_A(x)$ is a channel, so by data processing
$\mathrm{KL}(P\|Q) \ge \mathrm{kl}(a, b) = a\log\frac ab + (1 - a)\log\frac{1 - a}{1 - b}$. It remains to show $\mathrm{kl}(a, b) \ge 2(a - b)^2$ for two Bernoullis. Fix $a$ and set
$g(b) = \mathrm{kl}(a, b) - 2(a - b)^2$. Then $g(a) = 0$ and
$$g'(b) = \frac{b - a}{b(1 - b)} + 4(a - b) = (b - a)\Big(\frac{1}{b(1 - b)} - 4\Big),$$
and $b(1 - b) \le \frac14$, so $g' \le 0$ for $b < a$ and $g' \ge 0$ for $b > a$. Hence $g \ge 0$. $\square$

Pinsker is useless once $\mathrm{KL} > 2$, because TV never exceeds 1. The **Bretagnolle–Huber** inequality
$\mathrm{TV}(P, Q) \le \sqrt{1 - e^{-\mathrm{KL}(P\|Q)}}$ is always non-trivial, and with Le Cam gives
$P_0(\psi = 1) + P_1(\psi = 0) \ge \frac12 e^{-\mathrm{KL}(P_0\|P_1)}$, the form used for regret lower bounds in [bandits](/rl/foundations/bandits/).

Other divergences give other routes. Hellinger distance satisfies $H^2(P^n, Q^n) = 1 - (1 - H^2(P, Q))^n$ for $H^2 = 1 - \int\sqrt{pq}$
and controls TV from both sides, $H^2 \le \mathrm{TV} \le H\sqrt{2 - H^2}$; $\chi^2$ tensorises as $1 + \chi^2(P^n\|Q^n) = (1 + \chi^2(P\|Q))^n$.

### 7.4 Minimax lower bounds

All three methods follow one recipe: **reduce estimation to testing.** Suppose $\theta_1, \dots, \theta_M$ are $2s$-separated in a metric
$\rho$, meaning $\rho(\theta_j, \theta_k) \ge 2s$ for $j \ne k$. Given any $\hat\theta$, let $\psi$ be the index of the nearest $\theta_j$. If $\rho(\hat\theta, \theta_j) < s$
then $\psi = j$. So for any increasing loss $\Phi \circ \rho$,
$$\sup_\theta \mathbb E_\theta\,\Phi(\rho(\hat\theta, \theta)) \ge \Phi(s)\,\max_j P_j(\psi \ne j) \ge \Phi(s)\,\inf_\psi \frac1M\sum_j P_j(\psi \ne j).$$
The right-hand side is a pure testing problem, and the inequalities of this chapter bound it.

**Le Cam (two points).** $M = 2$: $$\mathfrak M \ge \frac{\Phi(s)}{2}(1 - \mathrm{TV}(P_1^n, P_2^n)) \ge \frac{\Phi(s)}{2}\big(1 - \sqrt{n\,\mathrm{KL}(P_1\|P_2)/2}\big)$$. Choose the separation so that
$n\,\mathrm{KL}$ is a constant; Example 4 is the template. Two points give the right rate for one-dimensional problems but cannot see
dimension.

**Fano's method.** With $V$ uniform on $\{1, \dots, M\}$ and data drawn from $P_V^n$, Fano's weak form gives
$$\mathfrak M \ge \Phi(s)\Big(1 - \frac{I(V; X^n) + \log 2}{\log M}\Big).$$
The mutual information is bounded by the largest pairwise divergence: $$I(V; X^n) = \frac1M\sum_j \mathrm{KL}(P_j^n \| \bar P) \le \frac1{M^2}\sum_{j,k}\mathrm{KL}(P_j^n\|P_k^n) \le n\max_{j,k}\mathrm{KL}(P_j\|P_k)$$, by convexity of KL in its
second argument, where $\bar P$ is the mixture. The art is in the packing: many hypotheses ($\log M$ large), far apart ($s$ large) and
yet hard to distinguish (KL small). In $d$ dimensions the Varshamov–Gilbert lemma supplies $\log M \asymp d$, which is how the factor $d$
in $\sigma^2 d/n$ appears in the faded example.

**Varshamov–Gilbert lemma.** For $d \ge 8$ there is $V \subset \{-1, 1\}^d$ with $|V| \ge e^{d/8}$ and pairwise Hamming distances at least $d/8$.
*Proof sketch.* Greedily add vectors at distance at least $d/8$ from all chosen ones. When it stops, the Hamming balls of
radius $d/8$ cover the cube, so $|V| \ge 2^d/|B(d/8)|$, and Hoeffding's inequality bounds $|B(d/8)| \le 2^d e^{-2d(3/8)^2}$, giving $|V| \ge e^{9d/32} \ge e^{d/8}$. This is the
same greedy argument as the Gilbert–Varshamov bound for [error-correcting codes](/math/information/error-correcting-codes/). $\square$

**Assouad's method** works with the hypercube itself: if the loss splits over coordinates, the risk is at least $\frac{d\,s}{2}\min (1 - \mathrm{TV})$ over
pairs differing in one coordinate. It is often the easiest route when the loss is additive, as for the squared error.

Fano's method gives the minimax rates of sparse regression ($\sigma^2 s\log(d/s)/n$), covariance estimation in operator norm and sparse PCA,
which are developed in <Ref to="math/statistics/high-dimensional-statistics">high-dimensional statistics</Ref>.

## 8. Pitfalls

- **Forgetting the Markov condition.** Data processing needs $X \to Y \to Z$. If $Z$ uses fresh information about $X$ (a second
  measurement), $I(X; Z)$ can exceed $I(X; Y)$.
- **Mixing nats and bits.** Pinsker's constant $\frac12$ is for KL in nats. In bits, $\mathrm{TV} \le \sqrt{(\ln 2/2)\,\mathrm{KL}}$. Fano's weak form
  needs $\log 2$ and $\log M$ in the same base as $I$.
- **Using Pinsker when KL is large.** Once $\mathrm{KL} > 2$ the bound says $\mathrm{TV} \le$ something above 1, which is empty.
  Use Bretagnolle–Huber.
- **Two points for a high-dimensional problem.** Le Cam's two-point method cannot produce a factor $d$; a lower bound of $\sigma^2/n$
  for a $d$-dimensional problem is true but far from tight.
- **Reading constants as sharp.** Fano's method gives the right rate, $\sigma^2 d/n$, with a constant like $1/1024$. The lower bound shows the
  sample mean cannot be beaten by more than a constant factor, not that it is exactly optimal (that takes a Bayesian argument).

## 9. Simulation

[`sims/inequalities.py`](../sims/inequalities.py) computes every number here: the BSC chain and its contraction ratios, the Fano
error bounds (exact and weak) and the twenty-questions numbers, Pinsker and Bretagnolle–Huber for Bernoulli pairs, the exact best
test between $\mathrm{Bern}(0.5)^n$ and $\mathrm{Bern}(0.6)^n$, the two-point bound for a coin, the Varshamov–Gilbert counts and Fano's method for the
Gaussian mean, and a Monte Carlo check that the sample mean has risk $\sigma^2 d/n$.

## 12. Connections

- ← The quantities being bounded: <Ref to="math/information/mutual-information">mutual information</Ref> and KL divergence.
- → Minimax optimality of estimators: <Ref to="math/statistics/decision-theory">decision theory</Ref>.
- → Minimax rates for sparse and high-dimensional problems: <Ref to="math/statistics/high-dimensional-statistics">high-dimensional statistics</Ref>.
- ↔ Fano is the converse of the coding theorem in [channel capacity](/math/information/channel-capacity/).
- ↔ Packings of the hypercube are codes: [error-correcting codes](/math/information/error-correcting-codes/).
- ↔ The same KL-to-testing step gives regret lower bounds for [bandits](/rl/foundations/bandits/).

## Further reading

Cover and Thomas, §2.8–2.10, prove data processing and Fano in a few lines. Tsybakov's *Introduction to Nonparametric
Estimation*, ch. 2, is the clearest account of minimax lower bounds, with all three methods and careful constants. Wainwright's
*High-Dimensional Statistics*, ch. 15, applies them to modern problems. Polyanskiy and Wu's *Information Theory* (free draft) covers
f-divergences and strong data processing in depth. Bin Yu's short "Assouad, Fano, and Le Cam" compares the methods.
