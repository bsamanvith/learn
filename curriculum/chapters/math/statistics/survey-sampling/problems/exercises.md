# Exercises — Survey sampling

🟢 warm-up · 🟡 core · 🔴 stretch · 🟣 proof · 🔁 callback · 💻 code. Solutions at the bottom.

---

### SV.1 🟢 Margins of error
What is the 95% margin of error for a proportion near 0.5 with $n = 400$? How large must $n$ be to halve it?

### SV.2 🟢 The finite-population correction
An SRS of 500 from a population of 2,000 has $s = 12$. Estimate the standard error of the mean, with and without the FPC.

### SV.3 🟢 Horvitz–Thompson by hand
Four units have inclusion probabilities $\pi = (0.2, 0.5, 0.5, 0.8)$. The sample is units 1 and 4 with $y_1 = 10$, $y_4 = 40$. Compute $\hat Y_{\mathrm{HT}}$, and say how many population units each sampled unit represents.

### SV.4 🟡 Variance of the SRS mean
Derive $\operatorname{Var}\bar y = (1 - n/N)S^2/n$ from the moments of the inclusion indicators.

### SV.5 🟡 Neyman allocation with costs
Minimise $\sum_hW_h^2S_h^2/n_h$ subject to a budget $\sum_hc_hn_h = B$ and show $n_h \propto W_hS_h/\sqrt{c_h}$. If rural interviews cost four times as much as urban ones and the strata are otherwise equal, how should the sample split?

### SV.6 🟡 Design effect of clusters
Derive $\text{deff} = 1 + (m - 1)\rho$ for equal clusters. A survey samples 40 classes of 30 pupils with $\rho = 0.1$: what is its effective sample size?

### SV.7 🟡 Unbiasedness of Horvitz–Thompson
Show that $\hat Y_{\mathrm{HT}}$ is unbiased for every design with all $\pi_i > 0$, and derive its variance $\sum_{i,j}\Delta_{ij}(y_i/\pi_i)(y_j/\pi_j)$.

### SV.8 🟡 The cost of unequal weights
Kish's approximation says that unequal weights unrelated to $y$ multiply the variance by $1 + \mathrm{CV}^2(w)$. Half the respondents have weight 1 and half weight 3: what is the design effect and the effective sample size of 1,000 respondents? Derive the approximation for a mean with i.i.d. $y$.

### SV.9 🟡 Non-response bias
Show that the respondent mean has expectation $\sum\phi_iy_i/\sum\phi_i$ and bias $\operatorname{Cov}_U(\phi, y)/\bar\phi$. Evaluate it when 54% support a policy, supporters respond with probability 0.18 and opponents with 0.10.

### SV.10 🟣 Sen–Yates–Grundy
For a fixed-size design ($\sum_iZ_i = n$ always), show that $\operatorname{Var}\hat Y_{\mathrm{HT}} = -\frac12\sum_{i \ne j}\Delta_{ij}(y_i/\pi_i - y_j/\pi_j)^2$. Conclude that the variance is zero when $y_i \propto \pi_i$.

### SV.11 🟣 Poststratification
Response is ignorable within cells $c$ with known population counts $N_c$: given the cell, respondents are an SRS of the cell. Show that the poststratified estimator $\sum_cN_c\bar y_c/N$ (with $\bar y_c$ the respondent mean in cell $c$) is unbiased conditionally on every cell having at least one respondent.

### SV.12 🔁 From surveys to causal effects
In <Ref to="math/causal/observational-methods">observational studies</Ref>, the inverse-propensity estimator of $E[Y(1)]$ is $\frac1N\sum_iT_iY_i/e(X_i)$ with $e(x) = P(T = 1 \mid X = x)$. Show it is a Horvitz–Thompson estimator, state the analogue of "ignorable non-response", and explain why propensities near 0 are a problem.

### SV.13 💻 The big-data paradox
Simulate a population of $10^6$ with $Y \sim$ Bernoulli(0.5) and response probabilities 0.0105 for $Y = 1$ and 0.0095 for $Y = 0$ (about 10,000 respondents). Measure the error of the respondent mean and the correlation $\rho_{R,Y}$, and compare with Meng's effective sample size $f/((1 - f)\rho^2)$.

---

## Solutions

**SV.1.** $1.96\sqrt{0.25/400} = 0.049$, about ±4.9 points. The margin scales as $1/\sqrt n$, so halving it needs $4n = 1{,}600$.

**SV.2.** With the FPC, $\sqrt{(1 - 0.25)144/500} = 0.465$; without, $\sqrt{144/500} = 0.537$.

**SV.3.** $10/0.2 + 40/0.8 = 50 + 50 = 100$. Unit 1 stands for $1/0.2 = 5$ units and unit 4 for $1/0.8 = 1.25$.

**SV.4.** See section 7: with $\operatorname{Var}Z_i = f(1 - f)$ and $\operatorname{Cov}(Z_i, Z_j) = -f(1 - f)/(N - 1)$, $n^2\operatorname{Var}\bar y = f(1 - f)[\sum y_i^2 - \frac1{N - 1}((\sum y_i)^2 - \sum y_i^2)] = f(1 - f)\frac N{N - 1}\sum(y_i - \bar Y)^2 = f(1 - f)NS^2$, so $\operatorname{Var}\bar y = (1 - f)S^2/n$.

**SV.5.** The Lagrangian gives $-W_h^2S_h^2/n_h^2 + \lambda c_h = 0$, so $n_h = W_hS_h/\sqrt{\lambda c_h}$. With equal $W_hS_h$ and $c_{\text{rural}} = 4c_{\text{urban}}$, $n_{\text{rural}} = n_{\text{urban}}/2$: one third of the interviews rural, two thirds urban.

**SV.6.** A cluster total has variance $m\sigma^2 + m(m - 1)\rho\sigma^2$, so a cluster mean has variance $\frac{\sigma^2}m(1 + (m - 1)\rho)$, and the mean of $k$ independent cluster means $\frac{\sigma^2}{km}(1 + (m - 1)\rho)$. Dividing by the SRS variance $\sigma^2/(km)$ gives the result. Here deff $= 1 + 29 \times 0.1 = 3.9$ and the 1,200 pupils are worth about 308 random ones.

**SV.7.** $E\hat Y_{\mathrm{HT}} = \sum_iy_iEZ_i/\pi_i = \sum_iy_i$. $\operatorname{Var}\hat Y_{\mathrm{HT}} = \sum_{i,j}\frac{y_iy_j}{\pi_i\pi_j}\operatorname{Cov}(Z_i, Z_j)$ and $\operatorname{Cov}(Z_i, Z_j) = \pi_{ij} - \pi_i\pi_j = \Delta_{ij}$, with $\Delta_{ii} = \pi_i(1 - \pi_i)$.

**SV.8.** Weights have mean 2 and variance 1, so $\mathrm{CV}^2 = 1/4$ and deff $= 1.25$: 1,000 respondents are worth 800. For $\bar y_w = \sum w_iy_i/\sum w_i$ with i.i.d. $y$ of variance $\sigma^2$, $\operatorname{Var}\bar y_w = \sigma^2\sum w_i^2/(\sum w_i)^2 = \frac{\sigma^2}n\cdot\frac{\overline{w^2}}{\bar w^2} = \frac{\sigma^2}n(1 + \mathrm{CV}^2)$.

**SV.9.** Given the sample, unit $i$ contributes with probability $\phi_i$; to first order the respondent mean estimates $\sum\phi_iy_i/\sum\phi_i$, and subtracting $\bar Y$ gives $\frac1{N\bar\phi}\sum(\phi_i - \bar\phi)y_i = \operatorname{Cov}_U(\phi, y)/\bar\phi$. Here $\bar\phi = 0.10 + 0.08 \times 0.54 = 0.1432$ and $\operatorname{Cov} = 0.08 \times 0.54 \times 0.46 = 0.0199$, so the bias is 0.139 and respondents show 67.9% support.

**SV.10.** For a fixed-size design, $\sum_j\Delta_{ij} = \operatorname{Cov}(Z_i, \sum_jZ_j) = 0$. Expand $-\frac12\sum_{i \ne j}\Delta_{ij}(a_i - a_j)^2$ with $a_i = y_i/\pi_i$: it equals $-\sum_{i \ne j}\Delta_{ij}a_i^2 + \sum_{i \ne j}\Delta_{ij}a_ia_j = \sum_i\Delta_{ii}a_i^2 + \sum_{i \ne j}\Delta_{ij}a_ia_j$, using $\sum_{j \ne i}\Delta_{ij} = -\Delta_{ii}$. That is the variance of SV.7. If $y_i = c\pi_i$ then all $a_i = c$ and the variance is 0.

**SV.11.** Given the respondent counts $r_c \ge 1$, the respondents in cell $c$ are an SRS of size $r_c$ from the cell, so $E[\bar y_c \mid r] = \bar Y_c$. Hence $E[\sum_cN_c\bar y_c/N \mid r] = \sum_cN_c\bar Y_c/N = \bar Y$.

**SV.12.** Unit $i$ "is sampled" for the treated mean when $T_i = 1$, which happens with probability $\pi_i = e(X_i)$; the estimator is $\frac1N\sum_{i:T_i = 1}Y_i(1)/\pi_i$, the HT estimator of the mean of $Y(1)$. The analogue of ignorability is unconfoundedness, $T \perp Y(1) \mid X$, which makes $e(X_i)$ the true inclusion probability. Small $e(X_i)$ give huge weights: the variance blows up (SV.8), and if $e = 0$ for some units they can never be represented (the overlap or positivity condition).

**SV.13.** With seed 1 over 50 replications: error 0.0245 (root mean square 0.0250), $\rho_{R,Y} = 0.0049$, about 9,900 respondents, and $f/((1 - f)\rho^2) \approx 415$. A random sample of 400 has standard error $\sqrt{0.25/400} = 0.025$: the 10,000 self-selected respondents are worth about 400 random ones.

```python
import numpy as np
r = np.random.default_rng(1); N = 10**6
y = r.random(N) < 0.5; p = np.where(y, 0.0105, 0.0095)
errs, rhos = [], []
for _ in range(50):
    R = r.random(N) < p
    errs.append(y[R].mean() - y.mean()); rhos.append(np.corrcoef(R, y)[0, 1])
rho = np.mean(rhos); print(np.mean(errs), rho, 0.01 / (0.99 * rho**2))
```
