# Mutual information

Entropy measures how uncertain one variable is. **Mutual information** measures how much of that
uncertainty another variable removes. It answers "how much does $X$ tell me about $Y$?" in bits, for
any kind of dependence, not just a linear trend.

This chapter covers:
- the definition, in three equivalent forms, and why it is never negative;
- conditional mutual information and the chain rules;
- the data-processing inequality: processing can't create information;
- Fano's inequality: little information forces errors;
- channel capacity, and mutual information for Gaussians;
- estimating mutual information, and why the contrastive InfoNCE bound saturates at $\log K$.

## 1. Hook: a parabola fools correlation

Let $X$ be uniform on $\{-2, -1, 0, 1, 2\}$ and $Y = X^2$. Then $\operatorname{Cov}(X, Y) = \mathbb E[X^3] - \mathbb E[X]\,\mathbb E[X^2] = 0$.
A correlation-based screen for useful features would throw $X$ away.

But $Y$ is a function of $X$. Once you know $X$, you know $Y$. Mutual information gets this right:
$$I(X; Y) = H(Y) - H(Y \mid X) = H(0.2, 0.4, 0.4) - 0 = 1.52 \text{ bits}.$$
That's all of $Y$'s uncertainty. $X$ has 2.32 bits of its own, and the remaining 0.80 bits (its sign,
given $|X|$) say nothing about $Y$.

## 2. Intuition: the bits two variables share

Picture $H(X)$ and $H(Y)$ as two overlapping intervals of length measured in bits. Together they
cover $H(X, Y)$, the uncertainty of the pair. Where they overlap is what they share: $I(X; Y)$.
What's left of $H(Y)$ outside the overlap is $H(Y \mid X)$, the uncertainty about $Y$ that remains
once $X$ is known.

Two consequences follow from the picture:
- **Symmetry.** The overlap is the same seen from either side. $X$ tells you exactly as much about
  $Y$ as $Y$ tells you about $X$, even when one is a function of the other.
- **Labels don't matter.** Entropy depends only on probabilities, not on what the values are called.
  Relabel $X$'s values by any bijection and nothing in the picture moves. Correlation, by contrast,
  depends on the numbers.

The picture is honest for two variables. For three it breaks: the "triple overlap" can be negative
(section 4(d)).

## 3. Definition

For discrete random variables with joint pmf $p(x, y)$:

- **Joint entropy** $H(X, Y) = -\sum_{x,y}p(x, y)\log p(x, y)$.
- **Conditional entropy** $H(Y \mid X) = \sum_xp(x)H(Y \mid X = x) = -\sum_{x,y}p(x, y)\log p(y \mid x)$,
  the average uncertainty left in $Y$ after seeing $X$.
- **Mutual information**
  $$I(X; Y) = \sum_{x,y}p(x, y)\log\frac{p(x, y)}{p(x)p(y)} = \mathrm{KL}\big(p_{XY}\,\Vert\,p_Xp_Y\big).$$
  Expanding the logarithm gives the other forms:
  $I(X; Y) = H(X) - H(X \mid Y) = H(Y) - H(Y \mid X) = H(X) + H(Y) - H(X, Y)$.
- **Conditional mutual information**
  $I(X; Y \mid Z) = \sum_zp(z)\,I(X; Y \mid Z = z) = H(X \mid Z) - H(X \mid Y, Z)$.

For continuous variables, use densities in the KL form. It is well defined whenever the joint has a
density with respect to the product of the marginals, and it is invariant under any smooth
invertible change of either variable, unlike differential entropy (see
<Ref to="math/information/entropy-and-kl">entropy and KL</Ref>).

The **capacity** of a channel $p(y \mid x)$ is $C = \max_{p(x)}I(X; Y)$, maximised over input
distributions.

## 4. Worked examples

### (a) A medical test

Disease $D$ with prevalence 1%, test $T$ with sensitivity 0.9 and specificity 0.95. The joint table is
$P(D{=}1, T{=}1) = 0.009$, $P(D{=}1, T{=}0) = 0.001$, $P(D{=}0, T{=}1) = 0.0495$ and
$P(D{=}0, T{=}0) = 0.9405$. Then $H(D) = 0.081$ bits and $I(D; T) = 0.033$ bits: the test removes 41% of
the uncertainty. At 50% prevalence the same test gives $I = 0.62$ of a possible 1 bit. The test's
accuracy is the same, but there is more uncertainty for it to remove.

### (b) The binary symmetric channel

A bit $X$ goes in and comes out flipped with probability $\varepsilon$. For any input distribution,
$H(Y \mid X) = H(\varepsilon)$, a binary entropy, so $I(X; Y) = H(Y) - H(\varepsilon)$. This is largest
when $Y$ is uniform, which happens when $X$ is uniform:
$$C = 1 - H(\varepsilon).$$
For $\varepsilon = 0.1$ the capacity is 0.531 bits per use, and for $\varepsilon = 0.5$ it is 0: the
output is independent of the input.

### (c) Gaussians

If $(X, Y)$ is jointly Gaussian with correlation $\rho$, the differential entropies are
$h(X) = \frac12\log(2\pi e\sigma_X^2)$ and $h(X, Y) = \frac12\log\big((2\pi e)^2\det\Sigma\big)$ with
$\det\Sigma = \sigma_X^2\sigma_Y^2(1 - \rho^2)$. So
$$I(X; Y) = h(X) + h(Y) - h(X, Y) = -\tfrac12\log(1 - \rho^2).$$
In bits: 0.21 at $\rho = 0.5$, 1.20 at $0.9$, 2.83 at $0.99$, and $\infty$ as $\rho \to 1$, since a
real number carries unboundedly many bits. For Gaussians, correlation determines mutual information.

### (d) XOR: conditioning can create dependence

Let $X$ and $Y$ be independent fair bits, and $Z = X \oplus Y$. Then $I(X; Y) = 0$ and $I(X; Z) = 0$:
$Z$ alone says nothing about $X$. But $I(X; Y \mid Z) = 1$ bit, because given $Z$, $Y$ determines $X$.
The "triple overlap" $I(X; Y) - I(X; Y \mid Z) = -1$ bit is negative, which is why there is no Venn
diagram for three variables. The XOR is pure **synergy**: the information about $X$ is only in $Y$
and $Z$ together.

## 5. Faded example

Find $I(X; Y)$ for the joint table $p = \begin{pmatrix}0.4 & 0.1\\ 0.1 & 0.4\end{pmatrix}$.

1. The marginals are $(0.5, 0.5)$ for both, so $H(X) = H(Y) = 1$ bit.
2. Given $X$, $Y$ equals $X$ with probability $0.4/0.5 = 0.8$, so $H(Y \mid X) = H(0.2)$.
3. $H(0.2) = -0.2\log_20.2 - 0.8\log_20.8 = \_\_\_$ bits.
4. Your turn: give $I(X; Y)$, and the capacity of the channel $Y \mid X$.

<details><summary>Answers</summary>

3: $0.722$.
4: $I = 1 - 0.722 = 0.278$ bits. The channel is binary symmetric with $\varepsilon = 0.2$, and the input
is already uniform, so this is also its capacity.

</details>

## 6. Quick checks

1. If $X$ and $Y$ are independent, what is $I(X; Y)$? Is the converse true?
2. What is $I(X; X)$?
3. If $Y = g(X)$ for a function $g$, what is $I(X; Y)$?
4. Two bits are passed through two noisy channels in a row. Can the second stage raise $I(X; Z)$ above $I(X; Y)$?
5. Can conditioning on $Z$ increase mutual information?
6. What is the largest value the InfoNCE bound can certify with $K$ candidates?

<details><summary>Answers</summary>

1. Zero. Yes: $I = 0$ forces $p(x, y) = p(x)p(y)$, by the equality case of Gibbs' inequality.
2. $H(X)$, since $H(X \mid X) = 0$. Entropy is self-information.
3. $H(Y)$.
4. No. That is the data-processing inequality.
5. Yes. In the XOR example, $I(X; Y) = 0$ but $I(X; Y \mid Z) = 1$.
6. $\log K$.

</details>

## 7. Theory

### Non-negativity and independence

$I(X; Y) = \mathrm{KL}(p_{XY}\Vert p_Xp_Y) \ge 0$ by Gibbs' inequality, with equality if and only if
$p_{XY} = p_Xp_Y$. Two corollaries: $H(Y \mid X) \le H(Y)$, so conditioning can't increase entropy
on average, and $H(X, Y) \le H(X) + H(Y)$, so entropy is subadditive. (A single observation $X = x$
can increase the uncertainty about $Y$. Only the average can't.)

### The chain rules

**Entropy.** $p(x, y) = p(x)p(y \mid x)$, so $-\log p(x, y) = -\log p(x) - \log p(y \mid x)$. Taking
expectations gives $H(X, Y) = H(X) + H(Y \mid X)$. By induction,
$H(X_1, \dots, X_n) = \sum_iH(X_i \mid X_1, \dots, X_{i-1})$.

**Mutual information.**
$$I(X; Y, Z) = H(X) - H(X \mid Y, Z) = \big[H(X) - H(X \mid Y)\big] + \big[H(X \mid Y) - H(X \mid Y, Z)\big] = I(X; Y) + I(X; Z \mid Y).$$
The information that a pair carries arrives in two pieces: what the first says, plus what the second
adds once the first is known.

### The data-processing inequality

**Theorem.** If $X \to Y \to Z$ is a Markov chain, that is, $X$ and $Z$ are conditionally independent
given $Y$, then $I(X; Z) \le I(X; Y)$.

*Proof.* Expand $I(X; Y, Z)$ by the chain rule in two orders:
$$I(X; Z) + I(X; Y \mid Z) = I(X; Y, Z) = I(X; Y) + I(X; Z \mid Y).$$
The Markov property makes $I(X; Z \mid Y) = 0$, and $I(X; Y \mid Z) \ge 0$. So $I(X; Z) \le I(X; Y)$. ∎

Equality holds when $I(X; Y \mid Z) = 0$: then $Z$ keeps everything $Y$ knew about $X$, and $Z$ is a
**sufficient statistic**. Two consequences:
- Any function $Z = g(Y)$ satisfies $I(X; g(Y)) \le I(X; Y)$. Bijections give equality, which is the
  relabelling invariance of section 2.
- Two binary symmetric channels with $\varepsilon = 0.1$ in series act like one with
  $\varepsilon = 2(0.1)(0.9) = 0.18$. The information falls from 0.531 to $1 - H(0.18) = 0.320$ bits.

### Fano's inequality

If $X$ takes values in a finite set $\mathcal X$ and $\hat X = g(Y)$ is any estimate of $X$ with error
probability $P_e = P(\hat X \ne X)$, then
$$H(X \mid Y) \le H(P_e) + P_e\log(|\mathcal X| - 1).$$

*Proof.* Let $E = \mathbb 1\{\hat X \ne X\}$. Expand $H(E, X \mid Y)$ in two ways. First,
$H(X \mid Y) + H(E \mid X, Y) = H(X \mid Y)$, because $E$ is a function of $X$ and $\hat X = g(Y)$.
Second, $H(E \mid Y) + H(X \mid E, Y)$. Here $H(E \mid Y) \le H(E) = H(P_e)$. If $E = 0$ then $X = \hat X$
is known. If $E = 1$ then $X$ is one of the other $|\mathcal X| - 1$ values, so
$H(X \mid E, Y) \le P_e\log(|\mathcal X| - 1)$. ∎

Since $H(P_e) \le 1$ bit, $P_e \ge (H(X \mid Y) - 1)/\log_2(|\mathcal X| - 1)$. For 26 letters with
$H(X \mid Y) = 2$ bits, every decoder errs at least 21.5% of the time. Fano's inequality is how lower
bounds are proved in information theory and in statistics: too little information forces mistakes.

### Mutual information as expected information gain

Write $I(\theta; Y) = \sum_yp(y)\,\mathrm{KL}\big(p(\theta \mid y)\,\Vert\,p(\theta)\big)$. That is
the KL form, with $p(\theta, y)/(p(\theta)p(y)) = p(\theta \mid y)/p(\theta)$, grouped by $y$. So mutual
information is the expected amount the posterior moves away from the prior. **Bayesian experimental
design** chooses the experiment with the largest expected information gain, and decision trees split
on the feature with the largest $I(\text{label}; \text{feature})$. For a coin whose bias is 0.3 or 0.7
with equal probability, one flip gives $I = 1 - H(0.3) = 0.119$ bits. See
<a href="/math/statistics/bayes-and-map/">Bayes and MAP</a>.

### Capacity and the channel coding theorem

**Theorem (Shannon, 1948).** For a memoryless channel with capacity $C$, every rate $R < C$ bits per
use is achievable with error probability tending to 0 as the block length grows, and no rate above
$C$ is.

The converse half is Fano plus the data-processing inequality: a message of $nR$ bits sent through
$n$ uses must pass through at most $nC$ bits of mutual information. For a Gaussian channel
$Y = X + N$ with power limit $\mathbb EX^2 \le P$ and noise $N \sim N(0, \sigma^2)$,
$I(X; Y) = h(Y) - h(N) \le \frac12\log(2\pi e(P + \sigma^2)) - \frac12\log(2\pi e\sigma^2)$, because the
Gaussian maximises entropy at fixed variance (<a href="/math/probability/the-gaussian/">the Gaussian</a>).
So $C = \frac12\log_2(1 + P/\sigma^2)$: 2 bits per use at a signal-to-noise ratio of 15.

### Estimating mutual information

**Plug-in estimates are biased upwards.** Replacing $p$ by empirical frequencies makes every pair look
somewhat dependent. For independent variables on $k_X$ and $k_Y$ values, the first-order bias is
$\frac{(k_X - 1)(k_Y - 1)}{2n\ln 2}$ bits (Miller–Madow). For two independent 10-valued variables and
$n = 200$ the plug-in estimate averages 0.343 bits, against 0.292 predicted to first order and a
truth of 0. At $n = 2{,}000$ it is 0.030, against 0.029.

**The InfoNCE bound.** Draw $(x, y_i)$ from the joint, and $K - 1$ further $y_j$ independently from the
marginal $p(y)$, in random positions. A critic $f$ scores each candidate, and
$\mathcal L = -\mathbb E\log\frac{e^{f(x, y_i)}}{\sum_je^{f(x, y_j)}}$ is the cross-entropy of guessing
which position $i$ holds the true partner.

**Theorem.** For every critic, $I(X; Y) \ge \log K - \mathcal L$.

*Proof (discrete variables).* Let $J$ be the uniformly random position of the true partner. Any
classifier's cross-entropy is at least the conditional entropy of what it predicts, so
$\mathcal L \ge H(J \mid x, y_{1:K}) = \log K - I(J; x, y_{1:K})$. Without $x$, the candidates are i.i.d.
from $p(y)$ whatever $J$ is, so $I(J; y_{1:K}) = 0$ and
$I(J; x, y_{1:K}) = I(J; x \mid y_{1:K})$. Given $y_{1:K}$, $J$ determines $y_J$, and $x$ depends on the
candidates only through $y_J$, so
$$I(J; x \mid y_{1:K}) \le H(x \mid y_{1:K}) - H(x \mid y_J) \le H(x) - H(x \mid y) = I(X; Y). \quad ∎$$

Since $\mathcal L \ge 0$, the bound can never exceed $\log K$. With the optimal critic
$f = \log p(y \mid x)/p(y)$ on Gaussians with $I = 3.11$ nats ($\rho = 0.999$), the bound gives 0.64,
2.30, 2.96 and 3.09 nats at $K = 2$, 16, 128 and 1,024. At $\rho = 0.9$ ($I = 0.83$) it is already
tight at $K = 128$. McAllester and Stratos (2020) showed that this is not a weakness of InfoNCE
alone: any distribution-free, high-confidence lower bound from $n$ samples is at most $O(\log n)$.

### Going deeper

- **The information bottleneck.** Find a representation $T$ of $X$ that keeps information about a label
  $Y$ while forgetting the rest: minimise $I(X; T) - \beta I(T; Y)$. Tishby and colleagues proposed it
  in 2000. The claim that deep networks go through a "compression phase" under this lens is disputed
  (Saxe et al., 2018). For deterministic networks on continuous inputs, $I(X; T)$ is infinite or
  depends on how it is binned.
- **Variational bounds.** The Donsker–Varadhan representation
  $\mathrm{KL}(P\Vert Q) = \sup_T\mathbb E_P[T] - \log\mathbb E_Q[e^T]$ gives MINE, and Poole et al. (2019)
  put InfoNCE, NWJ and others in one family with explicit bias–variance trade-offs.
- **Nearest-neighbour estimators.** The Kraskov–Stögbauer–Grassberger estimator uses distances to
  the $k$-th neighbour in the joint and marginal spaces. It works well in low dimensions and is
  biased low when the dependence is strong.
- **Rate–distortion.** Lossy compression asks for the fewest bits $I(X; \hat X)$ that achieve an average
  distortion $D$. See <a href="/math/information/rate-distortion/">rate–distortion</a>.
- **The VAE rate.** The KL term of a VAE's ELBO, averaged over data, upper-bounds $I(x; z)$, the
  "rate" of the code. β-VAEs trade it against reconstruction (<Ref to="ml/generative/vaes">VAEs</Ref>).

## 8. Pitfalls

- **Treating zero correlation as independence.** The parabola has correlation 0 and 1.52 bits of mutual
  information. Only for jointly Gaussian variables do the two agree.
- **Comparing plug-in estimates across sample sizes or alphabet sizes.** The upward bias grows with
  the number of cells and shrinks like $1/n$. Correct for it, or compare against a permutation null.
- **Reading a contrastive loss as a mutual-information estimate.** It is a lower bound capped at
  $\log K$, and a good representation can have a loose bound.
- **Mutual information of deterministic continuous maps.** If $T = g(X)$ for continuous $X$ and
  injective $g$, then $I(X; T) = \infty$. Finite values in papers come from binning or added noise,
  and depend on those choices.
- **Assuming information diagrams work for three variables.** The triple overlap can be negative.

## 9. Simulation

[`sims/mutual_information.py`](sims/mutual_information.py) recomputes every number above:
- the parabola and the medical test;
- binary symmetric channels, alone and in series;
- the Gaussian formula;
- the XOR's conditional mutual information;
- Fano's bound;
- the plug-in bias against Miller–Madow;
- the InfoNCE bound with the optimal critic for several $K$;
- the coin experiment and the Gaussian channel.

## 12. Connections

- ← Entropy, cross-entropy and Gibbs' inequality come from <Ref to="math/information/entropy-and-kl">entropy and KL</Ref>.
  Joint and conditional distributions are in <Ref to="math/probability/joint-and-conditional">joint and conditional distributions</Ref>.
- → <Ref to="ml/arch/vit-and-clip">CLIP</Ref> trains image and text encoders with the InfoNCE loss.
- → <Ref to="ml/generative/vaes">VAEs</Ref>: the KL term bounds the information the latent carries.
- → Lossy compression is <a href="/math/information/rate-distortion/">rate–distortion</a>, which
  minimises a mutual information.

## Further reading

- Cover and Thomas, *Elements of Information Theory*, ch. 2 and 7–9: the inequalities with proofs, and
  channel capacity.
- MacKay, *Information Theory, Inference, and Learning Algorithms*, ch. 8–10: the same ideas with
  pictures and exercises. Free online.
- Poole et al., "On variational bounds of mutual information" (2019): the modern estimators side by side.
- McAllester and Stratos, "Formal limitations on the measurement of mutual information" (2020).
- Shannon, "A mathematical theory of communication" (1948): still readable, and where it all began.
