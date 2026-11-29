# Exercises — Empirical Bayes and James–Stein shrinkage

🟢 warm-up · 🟡 core · 🔴 stretch · 🟣 proof · 🔁 callback · 💻 code. Solutions at the bottom.

---

### EB.1 🟢 Shrinking towards the mean
For $x = (3, -1, 2, 0.5, 1.5)$ with $\sigma = 1$, compute the James–Stein estimate towards the grand mean.

### EB.2 🟢 Bayes risk
In the normal–normal model with $\sigma = 1$ and prior mean known, what fraction of the MLE's risk does the Bayes rule have when
$\tau^2 = 1/4, 1, 4$?

### EB.3 🟢 Regression to the mean
A school's test average was the highest of 200 schools last year. Explain why you should expect it to be lower this
year even if nothing changed, and how much lower in terms of $\sigma^2$ and $\tau^2$.

### EB.4 🟡 Method of moments
Under the normal–normal model with unknown $\mu$ and $\tau^2$, show that $\mathbb E[S/(k - 1)] = \sigma^2 + \tau^2$ for $S = \sum(x_i - \bar x)^2$. Apply it to the
batters ($S = 0.0824$, $k = 18$, $\sigma^2 = 0.00433$) and compare the shrinkage with James–Stein's.

### EB.5 🟡 Unequal noise
Eight schools have estimated effects $y_j$ with standard errors $\sigma_j$ between 9 and 18. Write the empirical Bayes estimate of
each effect, and explain why the school with the largest standard error is shrunk the most.

### EB.6 🟡 Robbins on insurance claims
In one year, 7,840 policyholders made 0 claims, 1,317 made 1, 239 made 2, 42 made 3 and 14 made 4. Assume each
policyholder's claims are Poisson with their own rate $\theta$. Use Robbins' formula to estimate next year's expected claims for
someone with 0, 1, 2 and 3 claims this year.

### EB.7 🟡 Tweedie for a normal prior
Show that Tweedie's formula with $\theta \sim N(\mu, \tau^2)$ gives the linear shrinkage $\mu + B(x - \mu)$.

### EB.8 🟡 Local fdr
In a two-groups model with $\pi_0 = 0.9$, $f_0 = N(0, 1)$ and $f_1 = N(3, 2)$ (the marginal of $\theta \sim N(3, 1)$ plus noise), compute
$\mathrm{fdr}(3)$.

### EB.9 🟣 Stein's lemma
Prove Stein's lemma, and its multivariate version $\mathbb E[(X - \theta)^\top h(X)] = \sigma^2\mathbb E[\nabla\cdot h(X)]$.

### EB.10 🟣 The James–Stein risk
Using EB.9, derive the risk of $(1 - c/\lVert X\rVert^2)X$ (with $\sigma = 1$) as $k - (2c(k - 2) - c^2)\mathbb E\lVert X\rVert^{-2}$, and show it is minimised at $c = k - 2$ and
beats the MLE for $0 < c < 2(k - 2)$.

### EB.11 🟣 Tweedie's formula
Prove $\mathbb E[\theta \mid x] = x + \sigma^2(\log f)'(x)$ and $\operatorname{Var}[\theta \mid x] = \sigma^2(1 + \sigma^2(\log f)''(x))$.

### EB.12 🔴 Why not k = 2?
Show that for $k = 2$ the James–Stein constant $k - 2$ is 0, and explain using $\mathbb E[1/\chi^2_k]$ why no estimator of the form
$(1 - c/\lVert X\rVert^2)X$ with $c > 0$ can be analysed the same way for $k \le 2$. (The MLE is in fact admissible for $k = 1, 2$.)

### EB.13 🔁 Denoising
A diffusion model is trained so that $s_\phi(x, \sigma) \approx \nabla\log p_\sigma(x)$, where $p_\sigma$ is the data density convolved with $N(0, \sigma^2I)$. Show that
$x + \sigma^2s_\phi(x, \sigma)$ is the minimum mean-squared-error denoiser of $x = x_0 + \sigma\varepsilon$.

### EB.14 💻 Selection bias
Simulate the two-groups example (5,000 cases, 10% non-null with $\theta \sim N(3, 1)$). Estimate $f$ by Lindsey's method with polynomials
of degree 3 to 7, apply Tweedie's formula, and report the mean squared error over the top 20 cases for each degree.

---

## Solutions

<details><summary>EB.1</summary>

$\bar x = 1.2$, $S = 3.24 + 4.84 + 0.64 + 0.49 + 0.09 = 9.3$, factor $1 - (5 - 3)/9.3 = 0.785$. Estimates: $1.2 + 0.785(x_i - 1.2) = (2.613, -0.527, 1.828, 0.651, 1.435)$.
</details>

<details><summary>EB.2</summary>

The Bayes risk per coordinate is $\tau^2/(\tau^2 + 1)$ against 1: 0.2, 0.5 and 0.8. Shrinkage helps most when the true values are tightly
clustered relative to the noise.
</details>

<details><summary>EB.3</summary>

Being the top school selects for positive noise as well as for a high true mean. Under the normal–normal model the expected
true mean is $\mu + B(x - \mu)$ with $B = \tau^2/(\tau^2 + \sigma^2)$, so next year's expected score falls short of $x$ by $(1 - B)(x - \mu) = \frac{\sigma^2}{\sigma^2 + \tau^2}(x - \mu)$.
</details>

<details><summary>EB.4</summary>

Marginally the $x_i$ are iid $N(\mu, \sigma^2 + \tau^2)$, so $S/(k - 1)$ is the unbiased sample variance. Batters: $S/17 = 0.00485$, $\hat\tau^2 = 0.00052$,
$\hat B = \hat\tau^2/(\hat\tau^2 + \sigma^2) = 0.107$, so each average keeps 11% of its deviation. James–Stein keeps 21%: it estimates $1 - B$ by $(k - 3)\sigma^2/S$,
which is unbiased for $1/(1 + \tau^2/\sigma^2)$ rather than plugging in $\hat\tau^2$; the two differ noticeably when $\tau^2$ is small relative to its
uncertainty.
</details>

<details><summary>EB.5</summary>

$\hat\theta_j = \hat\mu + \hat B_j(y_j - \hat\mu)$ with $\hat B_j = \hat\tau^2/(\hat\tau^2 + \sigma_j^2)$, where $\hat\mu$ is the precision-weighted mean with weights $1/(\sigma_j^2 + \hat\tau^2)$ and $\hat\tau^2$ maximises
the marginal likelihood $\prod_jN(y_j; \mu, \sigma_j^2 + \tau^2)$. The largest $\sigma_j$ gives the smallest $\hat B_j$: its estimate carries the least information,
so the group mean gets more weight.
</details>

<details><summary>EB.6</summary>

$(x + 1)f(x + 1)/f(x)$: $1 \times 1317/7840 = 0.168$, $2 \times 239/1317 = 0.363$, $3 \times 42/239 = 0.527$, $4 \times 14/42 = 1.333$. A policyholder with one claim is
expected to make 0.36 next year, far below 1: most single claims are luck. (These are the data of Efron and Hastie, ch. 6.)
</details>

<details><summary>EB.7</summary>

Marginally $x \sim N(\mu, \sigma^2 + \tau^2)$, so $(\log f)'(x) = -(x - \mu)/(\sigma^2 + \tau^2)$, and $x - \sigma^2(x - \mu)/(\sigma^2 + \tau^2) = \mu + \frac{\tau^2}{\sigma^2 + \tau^2}(x - \mu)$.
</details>

<details><summary>EB.8</summary>

$\pi_0f_0(3) = 0.9 \times 0.00443 = 0.00399$; $\pi_1f_1(3) = 0.1 \times 0.2821 = 0.0282$; $\mathrm{fdr}(3) = 0.00399/0.0322 = 0.124$.
</details>

<details><summary>EB.9</summary>

$\mathbb E[(X - \theta)g(X)] = \int g(x)(x - \theta)\varphi_\sigma(x - \theta)\,dx = -\sigma^2\int g(x)\,d\varphi_\sigma(x - \theta) = \sigma^2\int g'(x)\varphi_\sigma(x - \theta)\,dx$, the boundary term vanishing
under the integrability condition. For the multivariate version, apply this in coordinate $i$ conditionally on the others,
and sum over $i$.
</details>

<details><summary>EB.10</summary>

$\lVert\hat\theta - \theta\rVert^2 = \lVert X - \theta\rVert^2 - 2c(X - \theta)^\top X/\lVert X\rVert^2 + c^2/\lVert X\rVert^2$. By EB.9 with $h(x) = x/\lVert x\rVert^2$, $\nabla\cdot h = (k - 2)/\lVert x\rVert^2$, so the risk is
$k - (2c(k - 2) - c^2)\mathbb E\lVert X\rVert^{-2}$. The bracket is a concave quadratic in $c$, maximised at $c = k - 2$ and positive for $0 < c < 2(k - 2)$.
</details>

<details><summary>EB.11</summary>

See section 7. For the variance, differentiate $f'(x) = f(x)(\mathbb E[\theta \mid x] - x)/\sigma^2$ again: $f'' = \int\big((x - \theta)^2/\sigma^4 - 1/\sigma^2\big)\varphi_\sigma g\,d\theta$, so
$f''/f = (\mathbb E[(\theta - x)^2 \mid x] - \sigma^2)/\sigma^4$, and $(\log f)'' = f''/f - (f'/f)^2 = (\operatorname{Var}[\theta \mid x] - \sigma^2)/\sigma^4$.
</details>

<details><summary>EB.12</summary>

The risk identity needs $\mathbb E\lVert X\rVert^{-2} < \infty$ and gives an improvement only through $2c(k - 2) - c^2 > 0$, which requires $k > 2$. For $k \le 2$, $\mathbb E[1/\chi^2_k] = \infty$
(the density of $\chi^2_2$ is positive at 0), and the divergence theorem argument breaks down at the origin. Stein showed the MLE
is admissible for $k = 1$ and 2 by a different argument.
</details>

<details><summary>EB.13</summary>

The MMSE denoiser is $\mathbb E[x_0 \mid x]$. Coordinatewise this is Tweedie's setting with prior equal to the data distribution and noise
$N(0, \sigma^2I)$, so $\mathbb E[x_0 \mid x] = x + \sigma^2\nabla\log p_\sigma(x)$. A network that matches the score at every $\sigma$ therefore gives the optimal denoiser at every
noise level, which is what denoising score matching trains (<a href="/ml/generative/score-and-guidance/">score-based models</a>).
</details>

<details><summary>EB.14</summary>

See `sims/empirical_bayes.py`. On that sample, raw $x$ has top-20 error 2.48 and Tweedie with the true $f$ 0.23; Lindsey with degree 4
gives 0.54 and degree 5 gives 7.1 (degrees 3, 6, 7 give about 2.1, 2.1 and 10). Over all cases every degree gives about 0.3, against
0.99 for raw $x$. The far tail is where the fit is extrapolating.
</details>
