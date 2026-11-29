# Exercises — Sequential tests and anytime-valid inference

🟢 warm-up · 🟡 core · 🔴 stretch · 🟣 proof · 🔁 callback · 💻 code. Solutions at the bottom.

---

### SQ.1 🟢 Two looks
Under $H_0$, $z_1$ and $z_2$ are the z-statistics after $n$ and $2n$ observations. Find their correlation, and estimate $\mathbb P(\lvert z_1\rvert > 1.96 \text{ or } \lvert z_2\rvert > 1.96)$.

### SQ.2 🟢 SPRT boundaries
Compute $\log A$ and $\log B$ for $\alpha = 0.05$, $\beta = 0.2$.

### SQ.3 🟢 E to p
An anytime-valid test reports $M_t = 40$. What anytime-valid p-value does that give? Would it reject at $\alpha = 0.05$?

### SQ.4 🟡 The SPRT for coins
Write the SPRT for $p = 0.5$ against $p = 0.6$ in terms of the number of heads $h_t$ after $t$ tosses, and show that the boundaries are two parallel lines in the
$(t, h_t)$ plane.

### SQ.5 🟡 Wald's identity
For iid $X_i$ with finite mean and a stopping time $N$ with $\mathbb EN < \infty$, prove $\mathbb E\sum_{i \le N}X_i = \mathbb EN\cdot\mathbb EX_1$.

### SQ.6 🟡 Error bounds
Prove $\alpha' \le (1 - \beta')/A$ and $\beta' \le B(1 - \alpha')$ for the SPRT, and deduce $\alpha' + \beta' \le \alpha + \beta$.

### SQ.7 🟡 The normal mixture
Derive the closed form of $M_t = \int e^{\mu S_t - t\mu^2/2}\phi_\tau(\mu)d\mu$, and the confidence sequence it gives.

### SQ.8 🟡 Products of e-values
If $E_1$ is an e-value and, conditionally on the first experiment, $E_2$ is an e-value, show that $E_1E_2$ is an e-value. Give an example where $\max(E_1, E_2)$ is not.

### SQ.9 🟡 Calibrating a p-value
Show that $E = \kappa p^{\kappa - 1}$ is an e-value for $\kappa \in (0, 1)$ when $p$ is uniform under $H_0$, and find the $\kappa$ that maximises it for $p = 0.01$.

### SQ.10 🔁 Bayes factors as e-values
Show that a Bayes factor $p(x \mid H_1)/p(x \mid H_0)$ with simple $H_0$ is an e-value for $H_0$ and a test martingale as data accumulate. Connect to Lindley's paradox.

### SQ.11 🟣 Ville's inequality
Prove Ville's inequality for nonnegative supermartingales from the optional stopping theorem.

### SQ.12 🔴 The optimal growth
Show that for the plug-in martingale $\prod_i f_{\hat\theta_{i-1}}(x_i)/f_0(x_i)$ with a consistent $\hat\theta$, $\frac1t\log M_t \to \operatorname{KL}(f_\theta\Vert f_0)$ under $f_\theta$, and
explain why no test martingale can grow faster.

### SQ.13 💻 Peeking
Reproduce the table in §1, and plot the false-positive rate against the number of looks for equally spaced and for every-observation looking.

### SQ.14 💻 A sequential A/B test
Simulate an A/B test with conversion rates 10% and 10.5%, and compare the number of visitors needed by a fixed-horizon test with 80% power, an O'Brien–Fleming
design with 5 looks, and a mixture-martingale test on the difference.

---

## Solutions

<details><summary>SQ.1</summary>

$\operatorname{corr}(z_1, z_2) = \operatorname{cov}(S_n, S_{2n})/\sqrt{n \cdot 2n} = n/(\sqrt2n) = 1/\sqrt2 = 0.71$. The probability is about 0.083: well above 0.05, though less
than the $0.0975$ of two independent tests.
</details>

<details><summary>SQ.2</summary>

$\log A = \log(0.8/0.05) = \log 16 = 2.77$; $\log B = \log(0.2/0.95) = -1.56$.
</details>

<details><summary>SQ.3</summary>

$p = 1/40 = 0.025$, which rejects at 0.05. Because it is anytime-valid, this holds even though the experimenter chose when to look.
</details>

<details><summary>SQ.4</summary>

$\ell_t = h_t\log\frac{0.6}{0.5} + (t - h_t)\log\frac{0.4}{0.5} = h_t\log 1.5 + t\log 0.8$. Rejecting when $\ell_t \ge \log A$ means
$h_t \ge \frac{\log A - t\log 0.8}{\log 1.5}$, a line of slope $-\log 0.8/\log 1.5 = 0.55$ in $t$; accepting gives a parallel line through $\log B/\log 1.5$.
</details>

<details><summary>SQ.5</summary>

$\sum_{i \le N}X_i = \sum_i X_i\mathbb 1\{N \ge i\}$, and $\{N \ge i\}$ depends only on $X_1, \dots, X_{i-1}$, so it is independent of $X_i$. Taking expectations
(justified by applying the same argument to $\lvert X_i\rvert$ and Fubini) gives $\sum_i\mathbb EX_1\,\mathbb P(N \ge i) = \mathbb EX_1\,\mathbb EN$.
</details>

<details><summary>SQ.6</summary>

On the rejection event $R$, $\Lambda_N \ge A$. So $\mathbb P_0(R) = \mathbb E_1[\Lambda_N^{-1}\mathbb 1_R] \le A^{-1}\mathbb P_1(R) = (1 - \beta')/A$. Symmetrically, on
acceptance $\Lambda_N \le B$, so $\beta' = \mathbb P_1(R^c) = \mathbb E_0[\Lambda_N\mathbb 1_{R^c}] \le B(1 - \alpha')$. With $A = (1 - \beta)/\alpha$ and
$B = \beta/(1 - \alpha)$: $\alpha'(1 - \beta) \le \alpha(1 - \beta')$ and $\beta'(1 - \alpha) \le \beta(1 - \alpha')$; adding gives $\alpha' + \beta' \le \alpha + \beta$.
</details>

<details><summary>SQ.7</summary>

Complete the square: $\mu S_t - t\mu^2/2 - \mu^2/(2\tau^2) = -\frac{1 + t\tau^2}{2\tau^2}\big(\mu - \frac{\tau^2S_t}{1 + t\tau^2}\big)^2 + \frac{\tau^2S_t^2}{2(1 + t\tau^2)}$, and the
Gaussian integral gives the factor $(1 + t\tau^2)^{-1/2}$. For the confidence sequence replace $S_t$ by $S_t - t\mu$ and solve $M_t(\mu) < 1/\alpha$ for $\mu$.
</details>

<details><summary>SQ.8</summary>

$\mathbb E[E_1E_2] = \mathbb E[E_1\,\mathbb E[E_2 \mid \text{first}]] \le \mathbb EE_1 \le 1$. For the maximum, take $E_1, E_2$ independent, each 2 with probability ½
and 0 otherwise: each has mean 1, but $\max$ is 2 with probability ¾, mean 1.5.
</details>

<details><summary>SQ.9</summary>

$\mathbb E[\kappa U^{\kappa - 1}] = \kappa\int_0^1u^{\kappa - 1}du = 1$. For $p = 0.01$, maximise $\log\kappa + (\kappa - 1)\log 0.01$: $\kappa = -1/\log 0.01 = 0.217$, giving $E = 0.217 \times 0.01^{-0.783} = 8.0$.
A p-value of 0.01 is worth an e-value of about 8 at best.
</details>

<details><summary>SQ.10</summary>

$\mathbb E_0\frac{p(x \mid H_1)}{p_0(x)} = \int p(x \mid H_1)dx = 1$. Sequentially, $p(x_{1:t} \mid H_1)/p_0(x_{1:t})$ is a mixture of likelihood ratios, a martingale under
$H_0$. Lindley's paradox reflects the same fact as the growing boundary: with a fixed z-statistic the evidence against $H_0$ that a mixture martingale accumulates
falls like $1/\sqrt t$.
</details>

<details><summary>SQ.11</summary>

See §7: optional stopping at the bounded time $\sigma \wedge T$ gives $\mathbb EM_{\sigma \wedge T} \le 1$, and $M_{\sigma \wedge T} \ge \frac1\alpha\mathbb 1\{\sigma \le T\}$
by nonnegativity. Let $T \to \infty$.
</details>

<details><summary>SQ.12</summary>

$\frac1t\log M_t = \frac1t\sum_i\log\frac{f_{\hat\theta_{i-1}}(x_i)}{f_0(x_i)}$. As $\hat\theta_i \to \theta$, the terms behave like $\log\frac{f_\theta(x_i)}{f_0(x_i)}$, whose mean is
$\operatorname{KL}(f_\theta\Vert f_0)$, plus a vanishing regret term. For any test martingale $M$, $\mathbb E_{f_\theta}\log M_t \le t\operatorname{KL}$ because $M_t$ is the
likelihood ratio of some sub-probability distribution against $f_0$, and $\mathbb E_{f_\theta}\log\frac q{f_0} \le \mathbb E_{f_\theta}\log\frac{f_\theta}{f_0}$ by Gibbs' inequality.
</details>

<details><summary>SQ.13</summary>

See `sims/sequential.py`, §1. Equally spaced looks grow slowly (0.14 for 5, 0.19 for 10); every-observation looking grows like the law of the iterated logarithm.
</details>

<details><summary>SQ.14</summary>

The fixed test needs about 57,800 visitors per arm. O'Brien–Fleming has nearly the same maximum and stops early mainly for large effects; the mixture test needs
more on average at this small effect but can stop at any time and never needs a planned horizon.
</details>
