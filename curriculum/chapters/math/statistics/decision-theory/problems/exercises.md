# Exercises — Statistical decision theory

🟢 warm-up · 🟡 core · 🔴 stretch · 🟣 proof · 🔁 callback · 💻 code. Solutions at the bottom.

---

### DT.1 🟢 A risk function
$X \sim \mathrm{Bin}(n, p)$. Compute the risk of $\delta(X) = X/n$ and of the constant $\delta(X) = 1/2$ under squared error. Where does each win?

### DT.2 🟢 Posterior expected loss
The posterior of $\theta$ is $\mathrm{Gamma}(3, 2)$ (shape 3, rate 2). Find the Bayes estimates under squared error and under absolute error (numerically for the median).

### DT.3 🟢 A Bayes test
With $X \sim N(\theta, 1)$, $H_0: \theta = 0$, $H_1: \theta = 1$, a false rejection costs 5 and a false acceptance costs 1, and $P(H_0) = 1/2$. Find the Bayes rule.

### DT.4 🟡 The binomial risk
Derive $R(p, \delta_a) = (np(1 - p) + a^2(1 - 2p)^2)/(n + 2a)^2$ for $\delta_a = (X + a)/(n + 2a)$, and find the $a$ that makes it constant.

### DT.5 🟡 The minimax binomial estimator is Bayes
Show that $(X + \sqrt n/2)/(n + \sqrt n)$ is the posterior mean under $\mathrm{Beta}(\sqrt n/2, \sqrt n/2)$, and conclude it is minimax.

### DT.6 🟡 Bayes rules are admissible
Prove that a unique Bayes rule for a proper prior is admissible. Where does uniqueness enter?

### DT.7 🟡 The normal mean is minimax
Show that $X$ is minimax for $X \sim N(\theta, 1)$ under squared error, using Bayes risks under $N(0, \tau^2)$ priors.

### DT.8 🟣 Stein's lemma
Prove $\mathbb E[(Z - \mu)g(Z)] = \mathbb E g'(Z)$ for $Z \sim N(\mu, 1)$ and $g$ absolutely continuous with $\mathbb E\lvert g'(Z)\rvert < \infty$.

### DT.9 🟣 The James–Stein risk
Using Stein's lemma coordinatewise, derive $R(\theta, \delta^{\mathrm{JS}}) = d - (d - 2)^2\mathbb E\lVert X\rVert^{-2}$ and show the risk at $\theta = 0$ is 2.

### DT.10 🟡 Unknown variance
If $X \sim N_d(\theta, \sigma^2I)$ with $\sigma^2$ known, what is the James–Stein estimator? Show its risk is $\sigma^2(d - (d - 2)^2\mathbb E[\sigma^2/\lVert X\rVert^2])$.

### DT.11 🔁 Inadmissible unbiased estimator
For one Poisson observation, show $(-1)^X$ is the only unbiased estimator of $e^{-2\lambda}$, and that $\max(0, (-1)^X)$ dominates it.

### DT.12 🔴 Two-point lower bound
Show $\inf_\delta\max_{j = 0, 1}\mathbb E_{\theta_j}(\delta - \theta_j)^2 \ge \frac{(\theta_1 - \theta_0)^2}{8}(1 - \mathrm{TV}(P_{\theta_0}, P_{\theta_1}))$. Apply it to $n$ observations from $N(\theta, 1)$ with $\theta_1 - \theta_0 = 1/\sqrt n$.

### DT.13 🔴 Shrinking to the mean
Show that shrinking towards the grand mean, $\bar X\boldsymbol 1 + (1 - (d - 3)/\lVert X - \bar X\boldsymbol 1\rVert^2)(X - \bar X\boldsymbol 1)$, dominates $X$ for $d \ge 4$.

### DT.14 💻 Simulate
Run `sims/decision_theory.py`. Add $d = 50$ to the James–Stein table, and check the risk at $\theta = 0$ is still 2.

---

## Solutions

<details><summary>DT.1</summary>

$R(p, X/n) = p(1 - p)/n$; $R(p, 1/2) = (p - 1/2)^2$. The constant wins when $(p - 1/2)^2 < p(1 - p)/n$, a band around $1/2$ of half-width about $1/(2\sqrt{n + 1})$; elsewhere $X/n$ wins.
</details>

<details><summary>DT.2</summary>

Mean $3/2 = 1.5$. Median: the solution of $P(\mathrm{Gamma}(3, 2) \le m) = 1/2$, $m \approx 1.337$.
</details>

<details><summary>DT.3</summary>

Reject $H_0$ when $5P(H_0 \mid x) < P(H_1 \mid x)$, i.e. when the likelihood ratio $e^{x - 1/2} > 5$, i.e. $x > 0.5 + \log 5 = 2.109$.
</details>

<details><summary>DT.4</summary>

$\mathbb E\delta_a = (np + a)/(n + 2a)$, so bias $= (np + a - np - 2ap)/(n + 2a) = a(1 - 2p)/(n + 2a)$; variance $np(1 - p)/(n + 2a)^2$. The numerator is $np - np^2 + a^2(1 - 4p + 4p^2)$; it is constant when the $p$ and $p^2$ coefficients vanish: $n - 4a^2 = 0$, so $a = \sqrt n/2$.
</details>

<details><summary>DT.5</summary>

Under $\mathrm{Beta}(\alpha, \alpha)$ the posterior is $\mathrm{Beta}(X + \alpha, n - X + \alpha)$ with mean $(X + \alpha)/(n + 2\alpha)$; take $\alpha = \sqrt n/2$. A Bayes rule with constant risk is minimax.
</details>

<details><summary>DT.6</summary>

If $\delta'$ dominates $\delta_\pi$, then $r(\pi, \delta') \le r(\pi, \delta_\pi)$, so $\delta'$ is Bayes too; uniqueness forces $\delta' = \delta_\pi$ almost surely, which contradicts $R(\theta, \delta') < R(\theta, \delta_\pi)$ at some $\theta$. Without uniqueness a different Bayes rule might dominate on a $\pi$-null set of $\theta$.
</details>

<details><summary>DT.7</summary>

For any $\delta$, $\sup_\theta R(\theta, \delta) \ge r(\pi_\tau, \delta) \ge r(\pi_\tau, \delta_{\pi_\tau}) = \tau^2/(1 + \tau^2)$. Letting $\tau \to \infty$, $\sup_\theta R(\theta, \delta) \ge 1 = \sup_\theta R(\theta, X)$.
</details>

<details><summary>DT.8</summary>

$\mathbb E[(Z - \mu)g(Z)] = \int g(z)(z - \mu)\varphi(z - \mu)\,dz = \int g(z)\big(-\varphi(z - \mu)\big)'dz = \int g'(z)\varphi(z - \mu)\,dz$, integrating by parts; the boundary terms vanish under the integrability assumption.
</details>

<details><summary>DT.9</summary>

See the Theory section: the cross term becomes $-2\mathbb E\nabla\cdot g = -2(d - 2)^2\mathbb E\lVert X\rVert^{-2}$ and $\mathbb E\lVert g\rVert^2 = (d - 2)^2\mathbb E\lVert X\rVert^{-2}$. At $\theta = 0$, $\lVert X\rVert^2 \sim \chi^2_d$ and $\mathbb E[1/\chi^2_d] = 1/(d - 2)$, so the risk is $d - (d - 2) = 2$.
</details>

<details><summary>DT.10</summary>

$(1 - (d - 2)\sigma^2/\lVert X\rVert^2)X$. Apply DT.9 to $X/\sigma$: the risk of the scaled problem is $d - (d - 2)^2\mathbb E[\sigma^2/\lVert X\rVert^2]$; multiply by $\sigma^2$.
</details>

<details><summary>DT.11</summary>

$\mathbb E\delta(X) = e^{-\lambda}\sum\delta(k)\lambda^k/k! = e^{-2\lambda}$ for all $\lambda$ requires $\sum\delta(k)\lambda^k/k! = e^{-\lambda}$, so $\delta(k) = (-1)^k$ by uniqueness of power series. Since the target lies in $(0, 1]$, replacing $-1$ by 0 moves the estimate closer to it whenever $X$ is odd, so the loss is strictly smaller then and equal otherwise.
</details>

<details><summary>DT.12</summary>

For any $\delta$, define the test "choose $\theta_1$ if $\delta$ is closer to $\theta_1$". If it chooses wrongly, the loss is at least $s^2$, $s = \lvert\theta_1 - \theta_0\rvert/2$. So $\max_jR \ge \frac12\sum_jR(\theta_j) \ge \frac{s^2}{2}(P_0(\text{err}) + P_1(\text{err})) \ge \frac{s^2}{2}(1 - \mathrm{TV})$. For $n$ normal observations with separation $1/\sqrt n$, $\mathrm{TV} = 2\Phi(1/2) - 1 = 0.383$, giving a bound $0.077/n$: the $1/n$ rate is unavoidable.
</details>

<details><summary>DT.13</summary>

Rotate so that one coordinate is $\sqrt d\bar X$ and the others span the $d - 1$ dimensional complement. $\bar X\boldsymbol 1$ is unbiased with risk 1 in its coordinate; in the complement, the estimator is James–Stein in dimension $d - 1$ (shrinking with $(d - 1) - 2 = d - 3$), which dominates when $d - 1 \ge 3$.
</details>

<details><summary>DT.14</summary>

With $d = 50$, the simulated risk at $\theta = 0$ is about 2.0 against 50 for $X$; at $\lVert\theta\rVert = 8$ it is about 29 (roughly $50 - 48^2/(64 + 48)$), still far below 50 because shrinkage pays more in high dimension.
</details>
