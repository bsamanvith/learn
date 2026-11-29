# Exercises — Probability for ML

🟢 warm-up · 🟡 core · 🔴 stretch · 🟣 proof · 🔁 callback · 💻 simulate. Solutions at the bottom.

---

### PM.1 🟢 Uncorrelated but dependent
Find $X, Y$ with $\operatorname{Cov}(X, Y) = 0$ that are not independent.

### PM.2 🟢 Two positive tests
A disease has prevalence 1 in 1,000. A test has sensitivity 0.99 and false-positive rate 0.01. Given a
positive test, what is the probability of disease? Given two independent positive tests?

### PM.3 🟡 Expected quadratic form
For a random vector with mean $\boldsymbol\mu$ and covariance $\Sigma$, show that
$\mathbb E[(\mathbf x - \boldsymbol\mu)^\top A(\mathbf x - \boldsymbol\mu)] = \operatorname{tr}(A\Sigma)$.

### PM.4 🟡 The best predictor
Show that $c = \mathbb E[Y]$ minimises $\mathbb E[(Y - c)^2]$, and deduce that
$m(x) = \mathbb E[Y \mid X = x]$ minimises $\mathbb E[(Y - m(X))^2]$ over all functions $m$.

### PM.5 🟣 Bessel's correction
Prove $\mathbb E[\sum_i(X_i - \bar X)^2] = (n - 1)\sigma^2$ for independent $X_i$ with variance $\sigma^2$.

### PM.6 🟢 Bernoulli MLE and MAP
Derive the MLE of a Bernoulli parameter from $h$ heads in $n$ flips, and show that the MAP with a
Beta($a, b$) prior is $(h + a - 1)/(n + a + b - 2)$.

### PM.7 🟢 Minibatch noise
Per-example gradients over a dataset of $N$ examples have variance $\sigma^2$. Show that a batch of $B$
drawn without replacement has variance $\frac{\sigma^2}{B}\cdot\frac{N - B}{N - 1}$. How much does the
correction matter for $N = 10^6$, $B = 64$?

### PM.8 🟢 Jensen
For $X$ uniform on $[1, 3]$, compare $\mathbb E\log X$ with $\log\mathbb EX$. Which way does Jensen's
inequality go for $e^X$?

### PM.9 🟡 Variance of a mixture
With probability 0.3, $Y \sim N(4, 1)$; otherwise $Y \sim N(0, 1)$. Find $\mathbb EY$ and
$\operatorname{Var}Y$ with the tower laws.

### PM.10 🟡 Conditioning, with numbers
$(x_1, x_2)$ is Gaussian with mean 0 and $\Sigma = \begin{pmatrix}4 & 2\\ 2 & 3\end{pmatrix}$. Find
the distribution of $x_2$ given $x_1 = 2$, and check that the conditional variance is $1/\Lambda_{22}$
for $\Lambda = \Sigma^{-1}$.

### PM.11 🟣 Change of variables
Prove the change-of-variables formula $p_Y(y) = p_X(g^{-1}(y))\,|(g^{-1})'(y)|$ for an increasing
differentiable $g$, and derive the lognormal density and mean.

### PM.12 🟣 Uncorrelated Gaussians that aren't independent
Let $X \sim N(0, 1)$ and $S = \pm1$ with probability 1/2 each, independent of $X$. Show that $Y = SX$
is $N(0, 1)$ and uncorrelated with $X$, but not independent of it. Why doesn't this contradict
"uncorrelated Gaussians are independent"?

### PM.13 🔴 Zeros of the precision matrix
For a Gaussian $\mathbf x = (x_1, \dots, x_d)$ with precision $\Lambda = \Sigma^{-1}$, show that
$\Lambda_{ij} = 0$ if and only if $x_i$ and $x_j$ are independent given all other coordinates.

### PM.14 🔁 How fast does the bell appear?
Show that the skewness of the mean of $n$ i.i.d. variables is $\gamma/\sqrt n$, where $\gamma$ is the
skewness of one. Evaluate it for Exponential(1) at $n = 1, 5, 30$. (The full CLT is in
<a href="/math/probability/limit-theorems/">limit theorems</a>.)

### PM.15 💻 Minibatch gradients, simulated
For least squares with one weight on 100,000 synthetic points, compute the full gradient at $w = 0.5$
and the standard deviation of minibatch estimates for $B = 1, 16, 64, 1024$. Compare with
$\sigma/\sqrt B$.

---

## Solutions

<details><summary>PM.1</summary>

$X$ uniform on $\{-1, 0, 1\}$ and $Y = X^2$. $\mathbb E[XY] = \mathbb E[X^3] = 0 = \mathbb E[X]\,\mathbb E[Y]$,
so the covariance is 0, but $Y$ is a function of $X$.

</details>

<details><summary>PM.2</summary>

$\frac{0.99\times0.001}{0.99\times0.001 + 0.01\times0.999} = 0.090$. After a second positive, use 0.090
as the new prior: $\frac{0.99\times0.090}{0.99\times0.090 + 0.01\times0.910} = 0.907$.

</details>

<details><summary>PM.3</summary>

The quadratic form is a scalar, so it equals its trace:
$\mathbb E\operatorname{tr}(A(\mathbf x - \boldsymbol\mu)(\mathbf x - \boldsymbol\mu)^\top) = \operatorname{tr}(A\,\mathbb E[(\mathbf x - \boldsymbol\mu)(\mathbf x - \boldsymbol\mu)^\top]) = \operatorname{tr}(A\Sigma)$.
Nothing Gaussian was used.

</details>

<details><summary>PM.4</summary>

$\mathbb E[(Y - c)^2] = \operatorname{Var}(Y) + (\mathbb EY - c)^2$, minimised at $c = \mathbb EY$. Apply
this conditionally on each value $X = x$, then average over $X$.

</details>

<details><summary>PM.5</summary>

$\sum_i(X_i - \bar X)^2 = \sum_iX_i^2 - n\bar X^2$. With $\mathbb E[X_i^2] = \sigma^2 + \mu^2$ and
$\mathbb E[\bar X^2] = \sigma^2/n + \mu^2$, the expectation is
$n(\sigma^2 + \mu^2) - n(\sigma^2/n + \mu^2) = (n - 1)\sigma^2$.

</details>

<details><summary>PM.6</summary>

$\mathrm{NLL} = -h\log\theta - (n - h)\log(1 - \theta)$. Setting $-h/\theta + (n - h)/(1 - \theta) = 0$
gives $\hat\theta = h/n$. With the prior, the exponents become $h + a - 1$ and $n - h + b - 1$, and the
same calculation gives $(h + a - 1)/(n + a + b - 2)$.

</details>

<details><summary>PM.7</summary>

Let $I_k$ indicate that example $k$ is in the batch, so $\mathbb EI_k = B/N$ and, for $k \ne l$,
$\operatorname{Cov}(I_k, I_l) = \frac{B(B-1)}{N(N-1)} - \frac{B^2}{N^2}$. The batch mean is
$\frac1B\sum_kI_kg_k$. Expanding its variance with $\sum_k(g_k - \bar g) = 0$ gives
$\frac{\sigma^2}{B}\cdot\frac{N - B}{N - 1}$. For $N = 10^6$, $B = 64$ the factor is 0.99994:
negligible. It matters only when the batch is a sizeable fraction of the data, and it is 0 for the
full batch.

</details>

<details><summary>PM.8</summary>

$\mathbb E\log X = \frac12\int_1^3\log x\,dx = \frac12[x\log x - x]_1^3 = 0.648$, and
$\log\mathbb EX = \log 2 = 0.693$. Concave $\log$ gives $\mathbb E\log X \le \log\mathbb EX$. Convex
$e^x$ gives $\mathbb Ee^X \ge e^{\mathbb EX}$.

</details>

<details><summary>PM.9</summary>

$\mathbb EY = 0.3\times4 = 1.2$. $\mathbb E[\operatorname{Var}(Y\mid Z)] = 1$, and
$\operatorname{Var}(\mathbb E[Y \mid Z]) = 16\times0.3\times0.7 = 3.36$, so $\operatorname{Var}Y = 4.36$.
Simulation gives 4.363.

</details>

<details><summary>PM.10</summary>

Mean $\Sigma_{21}\Sigma_{11}^{-1}x_1 = \frac24\cdot2 = 1$ and variance $3 - \frac{2^2}{4} = 2$. The
precision is $\Lambda = \frac18\begin{pmatrix}3 & -2\\ -2 & 4\end{pmatrix}$, so $\Lambda_{22} = 0.5$
and $1/\Lambda_{22} = 2$. Simulating and keeping points with $x_1$ near 2 gives mean 0.997 and
variance 2.02.

</details>

<details><summary>PM.11</summary>

$F_Y(y) = P(g(X) \le y) = P(X \le g^{-1}(y)) = F_X(g^{-1}(y))$. Differentiate with the chain rule. For
$Y = e^X$, $g^{-1}(y) = \log y$ with derivative $1/y$, so $p_Y(y) = \frac{1}{y\sqrt{2\pi}}e^{-(\log y)^2/2}$.
Its mean is $\mathbb Ee^X = e^{1/2} = 1.649$, by completing the square in the Gaussian integral. Its
median is $e^0 = 1$.

</details>

<details><summary>PM.12</summary>

$P(Y \le y) = \frac12P(X \le y) + \frac12P(-X \le y) = \Phi(y)$, by symmetry.
$\mathbb E[XY] = \mathbb E[S]\,\mathbb E[X^2] = 0$. But $|Y| = |X|$, so they are dependent, and
$X + Y = 0$ with probability 1/2, so $X + Y$ is not Gaussian. That means $(X, Y)$ is not jointly
Gaussian, and the theorem needs joint Gaussianity.

</details>

<details><summary>PM.13</summary>

Condition on all coordinates except $i$ and $j$. By the block formula, the conditional covariance of
$(x_i, x_j)$ is the inverse of the $2\times2$ block $\begin{pmatrix}\Lambda_{ii} & \Lambda_{ij}\\ \Lambda_{ji} & \Lambda_{jj}\end{pmatrix}$
of the precision. That inverse is diagonal if and only if $\Lambda_{ij} = 0$. For a Gaussian, a
diagonal conditional covariance means conditional independence.

</details>

<details><summary>PM.14</summary>

The third central moment of a sum of independent variables adds, so
$\mathbb E(\sum_i(X_i - \mu))^3 = n\gamma\sigma^3$. Dividing by $(\sqrt n\sigma)^3$ gives skewness
$\gamma/\sqrt n$. For Exponential(1), $\gamma = 2$, so the values are 2, 0.894 and 0.365.

</details>

<details><summary>PM.15</summary>

With $y = 2x + \varepsilon$ and $w = 0.5$, the full gradient is about $-1.50$ and the per-example
standard deviation is 2.34. Over 4,000 batches each, the standard deviations were 2.37, 0.591, 0.291
and 0.0717, against predictions 2.34, 0.585, 0.293 and 0.0728. Every batch mean was within noise of
$-1.50$: unbiased.

</details>
