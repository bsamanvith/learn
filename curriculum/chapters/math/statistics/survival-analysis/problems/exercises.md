# Exercises — Survival analysis

🟢 warm-up · 🟡 core · 🔴 stretch · 🟣 proof · 🔁 callback · 💻 code. Solutions at the bottom.

---

### SV.1 🟢 Censored or not?
Which are right-censored? (a) A patient alive at the end of the study. (b) A patient who moved abroad in month 7. (c) A
patient who died of an unrelated cause, in a study of cancer death. (d) A machine still running when the test ended.

### SV.2 🟢 Constant hazard
If $h(t) = 0.1$ per week, find $S(5)$, the median and the mean.

### SV.3 🟢 Weibull
For $H(t) = (t/2)^{1.5}$, find $h(t)$, $h(1)$ and $S(1)$. Is the hazard increasing or decreasing?

### SV.4 🟢 Kaplan–Meier by hand
Compute $\hat S(t)$ for the placebo group up to week 4, and check it equals the proportion still in remission.

### SV.5 🟡 Exponential MLE
Derive $\hat\lambda = d/\sum t_i$ from the censored likelihood for a constant hazard, find its standard error from the observed
information, and compute both for the 6-MP group.

### SV.6 🟡 Greenwood
Compute the Greenwood standard error of $\hat S(7)$ for 6-MP and a 95% interval for $S(7)$.

### SV.7 🟡 Naive summaries
Explain the direction of the bias in (a) the mean of all observed times and (b) the mean of event times only, when some
subjects are censored.

### SV.8 🟡 Partial likelihood by hand
Three subjects with $x = 1, 0, 0$ have events at times 2, 3, 5, with no censoring. Write $L_P(\beta)$ and find $\hat\beta$.

### SV.9 🟡 Interpreting a Cox coefficient
A Cox model for heart failure gives a coefficient of 0.04 for age (years) and 0.7 for diabetes. Interpret both, and give the
hazard ratio for a diabetic 70-year-old against a non-diabetic 60-year-old.

### SV.10 🟣 Kaplan–Meier is the NPMLE
Show that with discrete hazards $h_j$ at the event times the censored likelihood is $\prod_jh_j^{d_j}(1 - h_j)^{n_j - d_j}$, and deduce Kaplan–Meier.

### SV.11 🟣 Log-rank is a score test
Show that, with one binary covariate and no ties, the score test of $\beta = 0$ in the Cox model is the log-rank test.

### SV.12 🔴 Frailty
Let $h(t \mid u) = u\lambda$ with $u \sim \mathrm{Gamma}$ of mean 1 and variance $\theta$. Show that the population hazard is $\lambda/(1 + \theta\lambda t)$, which
decreases although every individual's hazard is constant. What does this do to hazard ratios over time?

### SV.13 🔁 Poisson GLM
Show that a piecewise-constant hazard model gives the same likelihood, as a function of the rates, as a Poisson
regression of event counts with $\log(\text{exposure})$ as an offset ([GLMs in practice](/math/statistics/glms-in-practice/)).

### SV.14 💻 Simulate
Simulate two arms of 100 with Weibull(shape 1.5) event times and hazard ratio 0.5, and uniform censoring on $(0, 2.5)$.
Fit the Cox model by Newton's method, and over many trials check the mean of $\hat\beta$ and the coverage of its interval.

---

## Solutions

<details><summary>SV.1</summary>

(a), (b) and (d) are right-censored. (c) is a competing risk: treating it as censoring estimates the cancer-death
probability in a world without other causes, which is usually not the quantity wanted.
</details>

<details><summary>SV.2</summary>

$S(5) = e^{-0.5} = 0.607$; median $\log 2/0.1 = 6.93$ weeks; mean $1/0.1 = 10$ weeks.
</details>

<details><summary>SV.3</summary>

$h(t) = \frac{1.5}{2}(t/2)^{0.5}$, so $h(1) = 0.53$; $S(1) = \exp(-0.5^{1.5}) = 0.702$. The shape is above 1, so the hazard increases.
</details>

<details><summary>SV.4</summary>

$\frac{19}{21}\cdot\frac{17}{19}\cdot\frac{16}{17}\cdot\frac{14}{16} = \frac{14}{21} = 0.667$. Without censoring the product telescopes to the proportion surviving.
</details>

<details><summary>SV.5</summary>

$\ell = d\log\lambda - \lambda\sum t_i$, $\ell' = d/\lambda - \sum t_i = 0$, $-\ell'' = d/\lambda^2$, so $\mathrm{SE} = \hat\lambda/\sqrt d$. For 6-MP, $\hat\lambda = 9/359 = 0.0251$ and $\mathrm{SE} = 0.0084$.
</details>

<details><summary>SV.6</summary>

$\sum d_j/(n_j(n_j - d_j)) = 3/(21 \cdot 18) + 1/(17 \cdot 16) = 0.00794 + 0.00368 = 0.01162$; SE $= 0.807\sqrt{0.01162} = 0.087$. Interval $0.807 \pm 0.170$, or
better on the log–log scale to stay inside $[0, 1]$.
</details>

<details><summary>SV.7</summary>

(a) Censored times are smaller than the event times they stand for, so the mean is too low. (b) Long event times are
precisely those most likely to be censored, so the uncensored ones are a sample biased towards short times: too low again,
and usually worse.
</details>

<details><summary>SV.8</summary>

$L_P = \frac{e^\beta}{e^\beta + 2}\cdot\frac{1}{2}\cdot 1$. It increases in $\beta$ for ever, so $\hat\beta = +\infty$: the treated subject failed first in every
risk set it was in. Monotone partial likelihoods happen with small samples, just as separation does in logistic regression.
</details>

<details><summary>SV.9</summary>

Each extra year multiplies the hazard by $e^{0.04} = 1.041$; diabetes multiplies it by $e^{0.7} = 2.01$. The comparison asked for is
$e^{0.7 + 10 \times 0.04} = e^{1.1} = 3.0$.
</details>

<details><summary>SV.10</summary>

An event at $t_{(j)}$ contributes $h_j\prod_{k < j}(1 - h_k)$; a subject censored in $[t_{(j)}, t_{(j + 1)})$ contributes $\prod_{k \le j}(1 - h_k)$. Counting how
often each factor appears: $h_j$ appears $d_j$ times, and $(1 - h_j)$ once for each subject at risk at $t_{(j)}$ without an event there, $n_j - d_j$
times. Each factor is a binomial likelihood maximised at $d_j/n_j$; by invariance $\hat S(t) = \prod_{t_{(j)} \le t}(1 - d_j/n_j)$.
</details>

<details><summary>SV.11</summary>

$U(0) = \sum_{\text{events}}(x_i - \bar x(0, t_i))$ with $\bar x(0, t) = n_1(t)/n(t)$. Summing $x_i$ over events gives $O_1$; summing $n_1/n$ gives $E_1$. The
information at 0 is $\sum n_1(n - n_1)/n^2$, the hypergeometric variance with $d = 1$. So $U(0)^2/\mathcal I(0) = (O_1 - E_1)^2/V$.
</details>

<details><summary>SV.12</summary>

$S(t) = \mathbb Ee^{-u\lambda t} = (1 + \theta\lambda t)^{-1/\theta}$, so $H(t) = \theta^{-1}\log(1 + \theta\lambda t)$ and $h(t) = \lambda/(1 + \theta\lambda t)$. The frail die first, so the survivors are
increasingly robust. With two groups whose individual hazards differ by a constant ratio, the population hazard ratio
moves towards 1 over time, even though the treatment effect on each individual is constant.
</details>

<details><summary>SV.13</summary>

With rate $\lambda_k$ in interval $k$, subject $i$ contributes $\prod_k\lambda_k^{d_{ik}}e^{-\lambda_ke_{ik}}$, where $e_{ik}$ is their time at risk in interval $k$ and $d_{ik}$ their
events there. That is proportional to the Poisson likelihood for $d_{ik} \sim \mathrm{Poisson}(\lambda_ke_{ik})$, the factor $\prod e_{ik}^{d_{ik}}/d_{ik}!$ being free of the
parameters. With $\log\lambda_k = \alpha_k + \beta^\top x_i$, this is a log-linear Poisson GLM with offset $\log e_{ik}$.
</details>

<details><summary>SV.14</summary>

`sims/survival_analysis.py` does this: about 45% of times are censored, the mean of $\hat\beta$ is $-0.699$ against $\log 0.5 = -0.693$, and
the 95% interval covers 94.6% of the time.
</details>
