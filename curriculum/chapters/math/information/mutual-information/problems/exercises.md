# Exercises — Mutual information

🟢 warm-up · 🟡 core · 🔴 stretch · 🟣 proof · 🔁 callback · 💻 simulate. Solutions at the bottom.

---

### MI.1 🟢 A two-by-two table
Compute $I(X; Y)$ for the joint table $\begin{pmatrix}0.4 & 0.1\\ 0.1 & 0.4\end{pmatrix}$.

### MI.2 🟢 The parabola
For $X$ uniform on $\{-2, -1, 0, 1, 2\}$ and $Y = X^2$, compute $\operatorname{Cov}(X, Y)$, $H(X)$,
$H(Y)$, $H(X \mid Y)$ and $I(X; Y)$.

### MI.3 🟢 What a test is worth
Prevalence 1%, sensitivity 0.9, specificity 0.95. Compute $H(D)$ and $I(D; T)$ in bits. Repeat at 50%
prevalence.

### MI.4 🟡 Capacity of a noisy bit
For the binary symmetric channel with flip probability $\varepsilon$ and input $P(X = 1) = q$, show
that $I(X; Y) = H(q(1-\varepsilon) + (1-q)\varepsilon) - H(\varepsilon)$, and that it is maximised at
$q = \frac12$.

### MI.5 🟡 Gaussian mutual information
Derive $I(X; Y) = -\frac12\log(1 - \rho^2)$ for jointly Gaussian $X, Y$. How large must $|\rho|$ be for
one bit?

### MI.6 🟡 XOR
Let $X, Y$ be independent fair bits and $Z = X \oplus Y$. Compute $I(X; Y)$, $I(X; Z)$, $I(X; Y \mid Z)$
and $I(X; Y, Z)$. Check the chain rule.

### MI.7 🟡 Relabelling and coarsening
Show that $I(f(X); Y) = I(X; Y)$ if $f$ is a bijection, and $I(f(X); Y) \le I(X; Y)$ for any $f$. Give
a coarsening that loses nothing about $Y$.

### MI.8 🟣 The chain rule
Prove $I(X; Y_1, \dots, Y_n) = \sum_iI(X; Y_i \mid Y_1, \dots, Y_{i-1})$.

### MI.9 🟣 Data processing
Prove the data-processing inequality, and show that equality holds if and only if
$I(X; Y \mid Z) = 0$.

### MI.10 🟣 Fano
Prove Fano's inequality. A decoder recovers one of 26 letters from a signal with $H(X \mid Y) = 2$ bits.
Give a lower bound on its error rate.

### MI.11 🔴 The InfoNCE bound
Prove that for any critic $f$, $I(X; Y) \ge \log K - \mathcal L_{\mathrm{InfoNCE}}$, and that the bound
never exceeds $\log K$. Why does this push contrastive learning towards large batches?

### MI.12 🔴 Plug-in bias
For independent $X, Y$ uniform on 10 values each, estimate the expected plug-in mutual information
from $n = 200$ and $n = 2{,}000$ samples, and compare with $(k_X - 1)(k_Y - 1)/(2n\ln 2)$ bits. Suggest
a way to test for dependence that doesn't depend on getting the bias right.

### MI.13 🔴 Expected information gain
Show that $I(\theta; Y) = \mathbb E_Y\,\mathrm{KL}(p(\theta \mid Y)\Vert p(\theta))$. For a coin whose bias
is 0.3 or 0.7 with equal prior probability, compute the information in one flip both ways.

### MI.14 🔁 The Gaussian channel
For $Y = X + N$ with $\mathbb EX^2 \le P$ and $N \sim N(0, \sigma^2)$ independent of $X$, show
$I(X; Y) \le \frac12\log_2(1 + P/\sigma^2)$ using the fact that the Gaussian maximises entropy at fixed
variance (from <a href="/math/probability/the-gaussian/">the Gaussian</a>). What is the capacity at a
signal-to-noise ratio of 15?

### MI.15 💻 InfoNCE in practice
For $\rho = 0.9$ and $\rho = 0.999$, sample correlated Gaussian pairs and evaluate the InfoNCE bound
with the optimal critic $f(x, y) = \log p(y\mid x) - \log p(y)$ for $K = 2, 16, 128, 1024$. Compare with
the true $I$ and with $\log K$.

---

## Solutions

<details><summary>MI.1</summary>

Both marginals are $(0.5, 0.5)$ and $Y \ne X$ with probability 0.2, so
$I = 1 - H(0.2) = 1 - 0.722 = 0.278$ bits.

</details>

<details><summary>MI.2</summary>

$\operatorname{Cov} = \mathbb EX^3 - 0 = 0$. $H(X) = \log_25 = 2.322$, $H(Y) = H(0.2, 0.4, 0.4) = 1.522$,
$H(Y \mid X) = 0$, so $I = 1.522$ bits and $H(X \mid Y) = 2.322 - 1.522 = 0.800$ bits: given $|X| \ne 0$,
one bit for the sign, which happens with probability 0.8.

</details>

<details><summary>MI.3</summary>

$H(D) = H(0.01) = 0.0808$ bits. The joint is $(0.009, 0.001, 0.0495, 0.9405)$, and
$I(D; T) = H(T) - H(T \mid D) = 0.3215 - [0.01H(0.1) + 0.99H(0.05)] = 0.0332$ bits, 41% of $H(D)$. At 50%
prevalence, $I = 0.62$ bits.

</details>

<details><summary>MI.4</summary>

$P(Y = 1) = q(1 - \varepsilon) + (1 - q)\varepsilon$ and $H(Y \mid X = x) = H(\varepsilon)$ for both
inputs. $H(Y) \le 1$ with equality iff $P(Y = 1) = \frac12$, which for $\varepsilon \ne \frac12$ happens
iff $q = \frac12$. So $C = 1 - H(\varepsilon)$: 0.531 bits at $\varepsilon = 0.1$.

</details>

<details><summary>MI.5</summary>

See section 4(c). For one bit, $1 - \rho^2 = \frac14$, so $|\rho| = \sqrt3/2 = 0.866$.

</details>

<details><summary>MI.6</summary>

$I(X; Y) = 0$ and $I(X; Z) = 0$, since $Z$ is a fair bit independent of $X$. Given $Z$, $Y$ determines
$X$, so $I(X; Y \mid Z) = H(X \mid Z) = 1$. And $I(X; Y, Z) = H(X) = 1$. The chain rule:
$I(X; Y, Z) = I(X; Z) + I(X; Y \mid Z) = 0 + 1$.

</details>

<details><summary>MI.7</summary>

For a bijection, $p(f(x), y) = p(x, y)$ term by term, so every entropy is unchanged. For any $f$,
$Y \to X \to f(X)$ is a Markov chain, so the data-processing inequality applies. Coarsening loses
nothing exactly when $f(X)$ is sufficient for $Y$, for example merging $x$-values that have the same
conditional distribution $p(y \mid x)$. Grouping $X = \pm1$ in the parabola is such a merge.

</details>

<details><summary>MI.8</summary>

Apply the two-variable chain rule repeatedly, or write $H(X) - H(X \mid Y_{1:n})$ as the telescoping
sum $\sum_i[H(X \mid Y_{1:i-1}) - H(X \mid Y_{1:i})]$. Each term is $I(X; Y_i \mid Y_{1:i-1})$.

</details>

<details><summary>MI.9</summary>

See section 7. From $I(X; Z) + I(X; Y \mid Z) = I(X; Y) + 0$, equality $I(X; Z) = I(X; Y)$ holds iff
$I(X; Y \mid Z) = 0$, that is, $X \to Z \to Y$ is also a Markov chain: $Z$ is sufficient.

</details>

<details><summary>MI.10</summary>

See section 7. With $H(P_e) \le 1$, $P_e \ge (2 - 1)/\log_225 = 0.215$.

</details>

<details><summary>MI.11</summary>

See section 7, "Estimating mutual information". Since $\mathcal L$ is a cross-entropy it is
non-negative, so $\log K - \mathcal L \le \log K$. A representation can carry far more than $\log K$
nats of shared information, but a batch of $K$ can certify at most $\log K$ of it. CLIP used batches of
32,768 ($\log K = 10.4$ nats).

</details>

<details><summary>MI.12</summary>

Simulation gives 0.343 bits at $n = 200$ and 0.030 at $n = 2{,}000$, against first-order predictions of
0.292 and 0.029. The first-order formula is accurate only when the counts per cell are large (here
2 per cell at $n = 200$). A permutation test is robust to this: shuffle $Y$ relative to $X$ many times,
recompute the plug-in estimate each time, and compare the observed value with that null distribution.

</details>

<details><summary>MI.13</summary>

$\frac{p(\theta, y)}{p(\theta)p(y)} = \frac{p(\theta \mid y)}{p(\theta)}$, so grouping the sum by $y$ gives
$\sum_yp(y)\sum_\theta p(\theta \mid y)\log\frac{p(\theta \mid y)}{p(\theta)}$. For the coin,
$P(Y = 1) = \frac12$ and $H(Y \mid \theta) = H(0.3)$, so $I = 1 - H(0.3) = 0.119$ bits. After either outcome
the posterior is $(0.7, 0.3)$, and $\mathrm{KL}((0.7, 0.3)\Vert(0.5, 0.5)) = 0.119$ bits. They agree.

</details>

<details><summary>MI.14</summary>

$I(X; Y) = h(Y) - h(Y \mid X) = h(Y) - h(N)$. $\operatorname{Var}Y \le P + \sigma^2$, so
$h(Y) \le \frac12\log(2\pi e(P + \sigma^2))$, and $h(N) = \frac12\log(2\pi e\sigma^2)$. The difference is
$\frac12\log(1 + P/\sigma^2)$, achieved by Gaussian input. At SNR 15 the capacity is
$\frac12\log_216 = 2$ bits per use.

</details>

<details><summary>MI.15</summary>

| $\rho$ | true $I$ (nats) | $K = 2$ | 16 | 128 | 1,024 |
|---|---|---|---|---|---|
| 0.9 | 0.830 | 0.297 | 0.761 | 0.827 | 0.829 |
| 0.999 | 3.108 | 0.641 | 2.297 | 2.961 | 3.086 |
| $\log K$ | | 0.693 | 2.773 | 4.852 | 6.931 |

With weak dependence a moderate $K$ suffices. With strong dependence the bound is capped near
$\log K$ until $K$ is in the thousands.

</details>
