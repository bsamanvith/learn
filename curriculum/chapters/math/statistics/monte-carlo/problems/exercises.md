# Exercises — Sampling and Monte Carlo

🟢 warm-up · 🟡 core · 🔴 stretch · 🟣 proof · 🔁 callback · 💻 simulate. Solutions at the bottom.

---

### MO.1 🟢 How many samples?
Show that $\operatorname{Var}(\hat\mu_n) = \sigma_f^2/n$, and use Chebyshev's inequality to show
$P(|\hat\mu_n - \mu| \ge \epsilon) \le \sigma_f^2/(n\epsilon^2)$. How many samples guarantee an error
below 0.01 with probability 0.95 if $\sigma_f = 1$? How many does the central limit theorem suggest?

### MO.2 🟢 Sampling the Cauchy
Derive the inverse-transform sampler for the Cauchy distribution, $p(x) = 1/(\pi(1 + x^2))$. Why would
plain Monte Carlo estimation of its mean fail?

### MO.3 🟡 Rejection in high dimension
Rejection sampling from $N(0, I_d)$ uses the proposal $N(0, \sigma^2I_d)$, $\sigma > 1$. Find the
smallest $M$ and show that the acceptance rate is $\sigma^{-d}$. What is it for $\sigma = 1.1$ and
$d = 100$?

### MO.4 🟣 The best proposal
Show that the importance-sampling variance is minimised by $q^\ast \propto |f|p$. (Hint: by
Cauchy–Schwarz, $\mathbb E_q[f^2w^2] \ge (\mathbb E_q[|f|w])^2$.)

### MO.5 🟡 A proposal that is too narrow
With $p = N(0, 1)$ and $q = N(0, \sigma^2)$, compute $\mathbb E_q[w^2]$ and show it is infinite for
$\sigma^2 \le \frac12$. What does this say about choosing a proposal narrower than the target?

### MO.6 🟡 Control variates
Derive the optimal control-variate coefficient and the variance $\frac{\sigma_f^2}{n}(1 - \rho^2)$.
Check the code's 1.7% for $f = e^U$, $g = U$.

### MO.7 🟡 Two gradient estimators
Show that the score-function and reparameterisation estimators have the same mean for $f(x) = x^2$,
$x \sim N(\mu, \sigma^2)$, and compute both variances exactly. Which grows as $\sigma \to 0$?

### MO.8 🟢 Darts
One dart's estimate of $\pi$ is $4\cdot\mathbb 1\{U_1^2 + U_2^2 < 1\}$. Find its standard deviation,
and the number of darts needed for an error below 0.005 with probability 95%.

### MO.9 🟣 Stratification
Prove that proportional stratified sampling has variance $\frac1n\sum_jp_j\sigma_j^2 \le \sigma_f^2/n$,
and say exactly what it removes.

### MO.10 🟡 Self-normalised importance sampling
Show that $\hat\mu = \sum_i\tilde w_if(x_i)/\sum_i\tilde w_i$ doesn't need the normalising constant of
$p$. Use the delta method to show that its variance is about $\frac1n\mathbb E_q[w^2(f - \mu)^2]$.

### MO.11 🟣 Rejection sampling is exact
Prove that the accepted samples of rejection sampling have density $p = \tilde p/Z$, that the
acceptance probability is $Z/M$, and that the number of proposals until acceptance is geometric.

### MO.12 🔴 Importance weights in high dimension
For $p = N(0, I_d)$ and $q = N(0, \sigma^2I_d)$, show that
$\mathbb E_q[w^2] = (\sigma^2/\sqrt{2\sigma^2 - 1})^d$. For $\sigma = 1.2$, what fraction of samples are
effective at $d = 10$ and $d = 100$? What does this say about off-policy RL over long horizons?

### MO.13 🔴 The optimal baseline
For the score-function estimator $(f - b)s$, $s = \nabla_\theta\log p_\theta$, show that the variance is
minimised at $b^\ast = \mathbb E[fs^2]/\mathbb E[s^2]$. Compute $b^\ast$ for $f = x^2$,
$x \sim N(1, 0.5^2)$, with $\theta = \mu$.

### MO.14 🔁 The Gumbel-max trick
Show that if $G_1, \dots, G_K$ are independent standard Gumbel (cdf $e^{-e^{-g}}$), then
$P(\arg\max_k(\log p_k + G_k) = j) = p_j$. Which earlier sampling method does it resemble? (The
softmax it relaxes to is the one in <a href="/ml/classical/softmax-regression/">softmax regression</a>.)

### MO.15 💻 Quasi-Monte Carlo
Implement the Halton sequence and compare its error with plain Monte Carlo on
$\int_{[0, 1]^d}\prod_i\frac\pi2\sin(\pi x_i)\,dx = 1$ for $d = 2$ and $d = 10$, at $n = 10^3$ and $10^5$.

---

## Solutions

<details><summary>MO.1</summary>

$\operatorname{Var}(\frac1n\sum f(x_i)) = \frac{1}{n^2}\sum\operatorname{Var}f(x_i) = \sigma_f^2/n$ by
independence. Chebyshev gives $P(|\hat\mu - \mu| \ge \epsilon) \le \operatorname{Var}/\epsilon^2$.
Setting $1/(n\cdot10^{-4}) = 0.05$ gives $n = 200{,}000$. The CLT gives $1.96/\sqrt n = 0.01$, so
$n \approx 38{,}400$. Chebyshev is valid for every distribution and therefore pessimistic.

</details>

<details><summary>MO.2</summary>

$F(x) = \frac12 + \frac1\pi\arctan x$, so $X = \tan(\pi(U - \frac12))$. The Cauchy distribution has no
mean ($\int|x|p(x)\,dx = \infty$), and the average of $n$ Cauchy samples is again Cauchy with the same
spread: it never settles down.

</details>

<details><summary>MO.3</summary>

$p/q = \sigma^de^{-\lVert x\rVert^2(1 - \sigma^{-2})/2} \le \sigma^d$, with equality at $x = 0$, so
$M = \sigma^d$. Both densities are normalised, so the acceptance rate is $1/M = \sigma^{-d}$. For
$\sigma = 1.1$ and $d = 100$ it is $1.1^{-100} \approx 7.3\times10^{-5}$.

</details>

<details><summary>MO.4</summary>

$\mathbb E_q[f^2w^2] \ge (\mathbb E_q[|f|w])^2 = (\int|f|p)^2$, which does not depend on $q$. Equality
holds when $|f|w$ is constant $q$-almost everywhere, that is, $q \propto |f|p$. When $f \ge 0$ the
bound is $\mu^2$ and the variance is zero.

</details>

<details><summary>MO.5</summary>

$\mathbb E_q[w^2] = \int p^2/q = \int\frac{\sigma}{\sqrt{2\pi}}e^{-x^2(1 - 1/(2\sigma^2))}dx$, which is
finite only if $\sigma^2 > \frac12$, and then equals $\sigma^2/\sqrt{2\sigma^2 - 1}$. A proposal with
lighter tails than the target gives weights that explode in the tails: the estimator is unbiased but
its variance is infinite, and it converges erratically. Prefer proposals with heavier tails.

</details>

<details><summary>MO.6</summary>

Differentiate $\sigma_f^2 + 2c\operatorname{Cov} + c^2\sigma_g^2$ in $c$: $c^\ast = -\operatorname{Cov}/\sigma_g^2$,
and substituting gives $\sigma_f^2 - \operatorname{Cov}^2/\sigma_g^2 = \sigma_f^2(1 - \rho^2)$. For
$f = e^U$: $\operatorname{Var}(e^U) = \frac{e^2 - 1}{2} - (e - 1)^2 = 0.2420$,
$\operatorname{Cov}(e^U, U) = 1 - \frac{e - 1}{2} = 0.1409$ and $\operatorname{Var}(U) = \frac1{12}$. So
$\rho^2 = 0.1409^2\cdot 12/0.2420 = 0.984$ and $1 - \rho^2 = 0.016$.

</details>

<details><summary>MO.7</summary>

Score: $f\cdot(x - \mu)/\sigma^2$ with $x = \mu + \sigma z$ is $(\mu + \sigma z)^2z/\sigma$, with mean
$2\mu$ (the odd moments of $z$ vanish). Reparameterisation: $2x = 2\mu + 2\sigma z$, with mean $2\mu$ and
variance $4\sigma^2$. The score's variance is
$\mathbb E[(\mu + \sigma z)^4z^2]/\sigma^2 - 4\mu^2 = \mu^4/\sigma^2 + 14\mu^2 + 15\sigma^2$. At $\mu = 1$,
$\sigma = 0.5$ that is $4 + 14 + 3.75 = 21.75$, standard deviation 4.66 (the code's 4.70), against 1
for reparameterisation. As $\sigma \to 0$ the score function's variance blows up like $\mu^4/\sigma^2$,
while the reparameterised one goes to 0.

</details>

<details><summary>MO.8</summary>

The indicator is Bernoulli($\pi/4$), so $\sigma = 4\sqrt{\frac\pi4(1 - \frac\pi4)} = 1.642$. We need
$1.96\cdot1.642/\sqrt n \le 0.005$, so $n \ge 414{,}000$. In 2,000 simulated runs of 10,000 darts the
standard deviation was 0.0166 (predicted 0.0164).

</details>

<details><summary>MO.9</summary>

Within stratum $j$ the average of $n_j$ points has variance $\sigma_j^2/n_j$. The estimator is
$\sum_jp_j\hat\mu_j$, with variance $\sum_jp_j^2\sigma_j^2/(np_j) = \frac1n\sum_jp_j\sigma_j^2$. The law
of total variance gives $\sigma_f^2 = \sum_jp_j\sigma_j^2 + \sum_jp_j(\mu_j - \mu)^2$. So stratification
removes the between-strata variance, which plain sampling pays because the number of points falling
in each stratum is random.

</details>

<details><summary>MO.10</summary>

Scaling $\tilde p$ by a constant scales numerator and denominator alike. Write $\hat\mu = \bar A/\bar B$
with $A = wf$ and $B = w$ ($w$ normalised, so $\mathbb E_qB = 1$ and $\mathbb E_qA = \mu$). The delta
method for $g(a, b) = a/b$ at $(\mu, 1)$ gives $\hat\mu - \mu \approx (\bar A - \mu) - \mu(\bar B - 1) = \frac1n\sum_iw_i(f_i - \mu)$,
whose variance is $\frac1n\mathbb E_q[w^2(f - \mu)^2]$. In the example of the text this is 0.0321, and
simulation gives 0.0322.

</details>

<details><summary>MO.11</summary>

$P(x \in dx, \text{accept}) = q(x)\frac{\tilde p(x)}{Mq(x)}dx = \frac{\tilde p(x)}{M}dx$. Integrating,
$P(\text{accept}) = Z/M$. Dividing, $P(x \in dx \mid \text{accept}) = \tilde p(x)/Z\,dx = p(x)\,dx$.
Proposals are independent, each accepted with probability $Z/M$, so the number until acceptance is
geometric with mean $M/Z$.

</details>

<details><summary>MO.12</summary>

The weight factorises over coordinates, $w = \prod_jw_j$, so $\mathbb E_q[w^2] = \prod_j\mathbb E_q[w_j^2]$,
and each factor is the one-dimensional value from MO.5. For $\sigma = 1.2$ the factor is 1.050. The
effective fraction $1/\mathbb E_q[w^2]$ is 0.61 at $d = 10$ and 0.0074 at $d = 100$. A trajectory of
length $T$ has an importance ratio that is a product of $T$ per-step ratios, so the same exponential
blow-up happens over the horizon. That is why off-policy methods truncate or clip the ratios.

</details>

<details><summary>MO.13</summary>

$\mathbb E[(f - b)s] = \nabla\mu$ for every $b$ because $\mathbb E[s] = 0$. The second moment
$\mathbb E[(f - b)^2s^2]$ is a quadratic in $b$ with minimum at $b^\ast = \mathbb E[fs^2]/\mathbb E[s^2]$.
Here $s = (x - \mu)/\sigma^2 = z/\sigma$ and $\mathbb E[s^2] = 1/\sigma^2$. Then
$\mathbb E[fs^2] = \mathbb E[(\mu + \sigma z)^2z^2]/\sigma^2 = (\mu^2 + 3\sigma^2)/\sigma^2$, so
$b^\ast = \mu^2 + 3\sigma^2 = 1.75$. Simulation gives 1.758, and standard deviation 3.10 against 3.26
with $b = \mathbb E f = 1.25$.

</details>

<details><summary>MO.14</summary>

$\log p_k + G_k$ is Gumbel with location $\log p_k$, with cdf $\exp(-p_ke^{-g})$. So
$P(\text{all } k \ne j \text{ below } g) = \exp(-(1 - p_j)e^{-g})$. Integrating against the density of
$\log p_j + G_j$,
$$P(j \text{ wins}) = \int p_je^{-g}e^{-p_je^{-g}}e^{-(1 - p_j)e^{-g}}dg = p_j\int e^{-g}e^{-e^{-g}}dg = p_j .$$
It is an inverse-transform method in disguise: the Gumbel is $-\log(-\log U)$. Simulation with
$p = (0.5, 0.3, 0.2)$ gives frequencies 0.499, 0.301 and 0.200.

</details>

<details><summary>MO.15</summary>

| | $n = 10^3$ | $n = 10^5$ |
|---|---|---|
| $d = 2$: Halton | $3.1\times10^{-4}$ | $7.1\times10^{-6}$ |
| $d = 2$: Monte Carlo (RMS) | $2.3\times10^{-2}$ | $1.9\times10^{-3}$ |
| $d = 10$: Halton | $5.5\times10^{-2}$ | $1.0\times10^{-3}$ |
| $d = 10$: Monte Carlo (RMS) | $8.7\times10^{-2}$ | $1.0\times10^{-2}$ |

In two dimensions Halton's error falls nearly like $1/n$. In ten it still wins, but by less, because
the $(\log n)^d$ factor in its bound is large until $n$ is huge.

</details>
