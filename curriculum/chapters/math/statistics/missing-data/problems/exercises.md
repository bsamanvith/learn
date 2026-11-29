# Exercises — Missing data and imputation

🟢 warm-up · 🟡 core · 🔴 stretch · 🟣 proof · 🔁 callback · 💻 code. Solutions at the bottom.

---

### MD.1 🟢 Classify the mechanism
(a) A blood sample is lost in transit. (b) Older patients are less likely to complete an online questionnaire; age is recorded.
(c) Heavy drinkers under-report drinking. (d) A device records nothing when the temperature exceeds its range.

### MD.2 🟢 Rubin's rules
With $m = 5$, $\bar U = 0.04$ and $B = 0.01$, find $T$, the standard error, the fraction of missing information and the degrees of freedom.

### MD.3 🟢 How many imputations?
The efficiency of $m$ imputations relative to infinitely many is $(1 + \lambda/m)^{-1}$. Evaluate it for $\lambda = 0.3$ and $m = 5, 20$.

### MD.4 🟡 Mean imputation
A variable with variance $\sigma^2$ has a fraction $p$ of its values replaced by the observed mean under MCAR. Show that the sample variance
of the completed variable is about $(1 - p)\sigma^2$.

### MD.5 🟡 Complete cases in regression
Show that if $P(R = 1 \mid x, y) = P(R = 1 \mid x)$, the complete-case least-squares estimate of $\beta$ in $y = x^\top\beta + \varepsilon$ is unbiased. What if missingness
depends on $y$?

### MD.6 🟡 The bias of the complete-case mean
In the two-exam model ($x, y$ standard bivariate normal with correlation $\rho$), missingness of $y$ depends only on $x$. Show that
$\mathbb E[y \mid R = 1] = \rho\,\mathbb E[x \mid R = 1]$, and explain the bias of the complete-case mean.

### MD.7 🟡 Imputing without the outcome
You will regress $y$ on $x$, and $x$ has missing values. Explain why imputing $x$ from other covariates but not from $y$ biases the
coefficient of $x$ towards 0.

### MD.8 🟡 EM by hand
Five observations from $N(\mu, 1)$: 1, 2, 3 observed, and two more known only to exceed 4 (censored). Write the E- and M-steps for
$\mu$, and carry out one iteration from $\mu = 2$.

### MD.9 🟣 Ignorability
Prove that under MAR with distinct parameters the MLE of $\theta$ maximises $f(y_{\mathrm{obs}} \mid \theta)$.

### MD.10 🟣 EM is monotone
Prove that $\log f(y_{\mathrm{obs}} \mid \theta^{(t + 1)}) \ge \log f(y_{\mathrm{obs}} \mid \theta^{(t)})$, using Jensen's inequality.

### MD.11 🟣 Rubin's variance
Derive $\operatorname{Var}(Q \mid y_{\mathrm{obs}}) = \mathbb E[U \mid y_{\mathrm{obs}}] + \operatorname{Var}(\hat Q \mid y_{\mathrm{obs}})$ and explain the factor $1 + 1/m$.

### MD.12 🔴 Rate of EM
For $n$ iid $N(\mu, 1)$ observations of which a fraction $p$ are missing completely at random, show that EM for $\mu$ satisfies
$\mu^{(t + 1)} - \hat\mu = p(\mu^{(t)} - \hat\mu)$, so the rate is exactly the fraction missing.

### MD.13 🔁 Mixtures
Explain how fitting a two-component Gaussian mixture by EM is a missing-data problem ([clustering and EM](/ml/classical/clustering-and-em/)). What is missing,
and what is the E-step?

### MD.14 💻 Coverage
Simulate the two-exam data under MAR and compare the coverage of complete-case, single stochastic imputation and proper
multiple imputation intervals for the mean of $y$. Then try improper MI, imputing from the fitted parameters without drawing them.

---

## Solutions

<details><summary>MD.1</summary>

(a) MCAR. (b) MAR given age. (c) MNAR: the missing (true) value drives the error; strictly this is measurement error, but it acts like MNAR.
(d) MNAR (censoring at a threshold of the value itself).
</details>

<details><summary>MD.2</summary>

$T = 0.04 + 1.2 \times 0.01 = 0.052$, SE $0.228$; $\lambda = 0.012/0.052 = 0.23$; $\nu = 4(1 + 0.04/0.012)^2 = 75$.
</details>

<details><summary>MD.3</summary>

$m = 5$: $1/1.06 = 0.943$; $m = 20$: $1/1.015 = 0.985$.
</details>

<details><summary>MD.4</summary>

The $pn$ imputed values contribute 0 to the sum of squared deviations from the mean (which is unchanged), and the observed ones about
$(1 - p)n\sigma^2$. Dividing by $n - 1$ gives about $(1 - p)\sigma^2$.
</details>

<details><summary>MD.5</summary>

Conditional on the $x$'s of the complete cases, their $y$'s have the same distribution $y \mid x$ as in the population, because $R$ depends only on $x$; so
$\mathbb E[\varepsilon \mid x, R = 1] = 0$ and least squares on them is unbiased. If $R$ depends on $y$, then $\mathbb E[\varepsilon \mid x, R = 1] \ne 0$ in general and the estimate is biased.
</details>

<details><summary>MD.6</summary>

$\mathbb E[y \mid x, R = 1] = \mathbb E[y \mid x] = \rho x$ by MAR, so $\mathbb E[y \mid R = 1] = \rho\,\mathbb E[x \mid R = 1]$. If missingness rises with $x$, the complete cases have low $x$, so their mean of
$y$ is below 0 by $\rho$ times their $x$ shortfall.
</details>

<details><summary>MD.7</summary>

Imputed $x$ values are drawn independently of $y$ given the other covariates, so in the imputed rows $x$ and $y$ are unrelated beyond
what the covariates carry. The regression averages the true slope (observed rows) with a near-zero slope (imputed rows).
</details>

<details><summary>MD.8</summary>

E-step: replace each censored value by $\mathbb E[Y \mid Y > 4, \mu] = \mu + \varphi(4 - \mu)/(1 - \Phi(4 - \mu))$. M-step: $\mu$ = average of the five completed values. From
$\mu = 2$: $\varphi(2)/(1 - \Phi(2)) = 0.054/0.0228 = 2.37$, so each censored value becomes 4.37, and $\mu^{(1)} = (1 + 2 + 3 + 8.75)/5 = 2.95$.
</details>

<details><summary>MD.9</summary>

Under MAR, $L(\theta, \phi) = g(r \mid y_{\mathrm{obs}}, \phi)f(y_{\mathrm{obs}} \mid \theta)$. Over a product parameter space, $\max_{\theta, \phi}L = \max_\phi g \cdot \max_\theta f$, and the maximising $\theta$ is that of
$f(y_{\mathrm{obs}} \mid \theta)$.
</details>

<details><summary>MD.10</summary>

$\log f(y_{\mathrm{obs}} \mid \theta) = \log\int f(y_{\mathrm{obs}}, y_{\mathrm{mis}} \mid \theta)\,dy_{\mathrm{mis}} \ge \int q\log(f/q) = Q_q(\theta) + H(q)$ for any density $q$, with equality at $q = p(y_{\mathrm{mis}} \mid y_{\mathrm{obs}}, \theta)$.
Take $q$ at $\theta^{(t)}$: $\log f(\theta^{(t + 1)}) \ge Q(\theta^{(t + 1)} \mid \theta^{(t)}) + H \ge Q(\theta^{(t)} \mid \theta^{(t)}) + H = \log f(\theta^{(t)})$.
</details>

<details><summary>MD.11</summary>

Total variance, conditioning on $Y_{\mathrm{mis}}$: $\operatorname{Var}(Q \mid y_{\mathrm{obs}}) = \mathbb E[\operatorname{Var}(Q \mid Y) \mid y_{\mathrm{obs}}] + \operatorname{Var}(\mathbb E[Q \mid Y] \mid y_{\mathrm{obs}})$. With finite $m$, $\bar Q$ itself has Monte Carlo
variance $B/m$ around $\mathbb E[\hat Q \mid y_{\mathrm{obs}}]$, which adds $B/m$.
</details>

<details><summary>MD.12</summary>

With $n_o$ observed (mean $\bar y_o$) and $n_m = pn$ missing, the E-step imputes $\mu^{(t)}$ for each missing value; the M-step gives
$\mu^{(t + 1)} = (n_o\bar y_o + n_m\mu^{(t)})/n$. The fixed point is $\hat\mu = \bar y_o$, and $\mu^{(t + 1)} - \hat\mu = (n_m/n)(\mu^{(t)} - \hat\mu)$.
</details>

<details><summary>MD.13</summary>

The missing data are the component labels $z_i$. The E-step computes the responsibilities $P(z_i = k \mid x_i, \theta^{(t)})$; the M-step computes weighted means,
covariances and mixing proportions.
</details>

<details><summary>MD.14</summary>

`sims/missing_data.py`: complete cases 14%, single stochastic imputation 83%, proper MI 95%. Improper MI, which leaves out the
parameter draw, understates $B$, so its intervals are too short; how much depends on the sample size and the fraction missing.
</details>
