# Exercises — Variational inference

🟢 warm-up · 🟡 core · 🔴 stretch · 🟣 proof · 🔁 callback · 💻 code. Solutions at the bottom.

---

### VI.1 🟢 The identity by numbers
For $z \sim N(0, 1)$, $x \mid z \sim N(z, 1)$, $x = 2$, compute the ELBO of $q = N(1.5, 0.25)$ and check that ELBO + KL $= \log p(x)$.

### VI.2 🟢 KL between Gaussians
Show $\mathrm{KL}(N(m_1, s_1^2) \,\|\, N(m_2, s_2^2)) = \log\frac{s_2}{s_1} + \frac{s_1^2 + (m_1 - m_2)^2}{2s_2^2} - \frac12$, and evaluate it for $N(0, 1)$ against
$N(1, \frac12)$.

### VI.3 🟡 Mean-field on a Gaussian
Derive the CAVI updates for $q_1(z_1)q_2(z_2)$ approximating $N(\mu, \Lambda^{-1})$ in two dimensions, and show the fixed point has
the exact means.

### VI.4 🟡 Forward KL matches moments
Show that $\arg\min_q\mathrm{KL}(p \,\|\, q)$ over Gaussians $q$ has the mean and variance of $p$. What does it give for $\frac12N(-3, 1) + \frac12N(3, 1)$?

### VI.5 🟡 Normal–Gamma CAVI
Derive the updates of worked example (c), and explain why $q(\mu)$'s variance is too small.

### VI.6 🟡 How bad?
For a bivariate Gaussian with unit variances and correlation $\rho$, find the mean-field VI variance and the true probability mass
inside VI's 95% interval for $z_1$, for $\rho = 0.5, 0.9, 0.99$.

### VI.7 🟡 Score-function baseline
Show that $\mathbb E_q[b\nabla_\phi\log q_\phi(z)] = 0$ for any constant $b$, so subtracting a baseline from $f$ leaves the estimator unbiased.
Which $b$ minimises the variance (for a scalar parameter)?

### VI.8 🟣 The lower bound
Prove $\mathcal L(q) \le \log p(x)$ in two ways: from the identity and Gibbs' inequality, and directly from Jensen.

### VI.9 🟣 CAVI increases the ELBO
Show that, as a function of $q_j$ with the other factors fixed, $\mathcal L = -\mathrm{KL}(q_j \,\|\, \tilde p_j) + \text{const}$, and conclude that each CAVI
update increases the ELBO.

### VI.10 🟣 Reparameterisation is unbiased
For $z = m + s\varepsilon$, $\varepsilon \sim N(0, 1)$, show $\frac{\partial}{\partial m}\mathbb E[f(z)] = \mathbb E[f'(z)]$ and $\frac{\partial}{\partial s}\mathbb E[f(z)] = \mathbb E[f'(z)\varepsilon]$ for smooth $f$
with suitable growth.

### VI.11 🟣 Exponential-family CAVI
If $p(z_j \mid z_{-j}, x) = h(z_j)\exp\{\eta_j(z_{-j}, x)^\top t(z_j) - A(\eta_j)\}$, show the CAVI update is in the same family with natural parameter
$\mathbb E_{-j}[\eta_j]$.

### VI.12 🔴 Zero-forcing
Let $p$ be uniform on $[0, 1] \cup [2, 3]$ (density $\frac12$ on each piece). Over uniform $q$ on an interval, which minimise $\mathrm{KL}(q \,\|\, p)$
and which minimise $\mathrm{KL}(p \,\|\, q)$?

### VI.13 🔁 The VAE objective
Write the VAE loss for one data point with a Gaussian encoder and a standard normal prior, giving the KL term in closed form.

### VI.14 💻 CAVI and the bimodal target
(a) Run CAVI on a bivariate Gaussian with $\rho = 0.9$ from a bad start and show the error shrinks by $\rho^2$ per sweep. (b) Fit a
Gaussian to $\frac12N(-d, 1) + \frac12N(d, 1)$ by numerically minimising reverse KL from the centre and from a mode, for $d = 1, 2, 2.5, 3, 4$.
When does the one-mode fit become the global optimum?

---

## Solutions

<details><summary>VI.1</summary>

$\mathbb E_q\log p(x \mid z) = -\frac12\log 2\pi - \frac12((2 - 1.5)^2 + 0.25) = -1.169$; $\mathrm{KL}(q \,\|\, N(0, 1)) = \frac12(2.25 + 0.25 - 1) - \log 0.5 = 1.443$;
ELBO $= -2.612$. KL to the posterior $N(1, \frac12)$: $\log\frac{0.707}{0.5} + \frac{0.25 + 0.25}{1} - \frac12 = 0.347$. Sum $-2.266 = \log N(2; 0, 2)$.
</details>

<details><summary>VI.2</summary>

$\mathbb E_{q}[\log q - \log p]$ with the Gaussian log-densities: $\log\frac{s_2}{s_1} - \frac12 + \frac{\mathbb E(z - m_2)^2}{2s_2^2}$ and $\mathbb E(z - m_2)^2 = s_1^2 + (m_1 - m_2)^2$.
For $N(0, 1)$ against $N(1, \frac12)$: $\log 0.707 + 2/1 - 0.5 = 1.153$.
</details>

<details><summary>VI.3</summary>

$\log q_1(z_1) = -\frac12\Lambda_{11}z_1^2 + z_1(\Lambda_{11}\mu_1 - \Lambda_{12}(\mathbb Ez_2 - \mu_2)) + c$: Gaussian with variance $1/\Lambda_{11}$ and mean
$\mu_1 - \frac{\Lambda_{12}}{\Lambda_{11}}(\mathbb Ez_2 - \mu_2)$; similarly for $q_2$. The fixed point solves $\Lambda(\mathbb Ez - \mu) = 0$, so $\mathbb Ez = \mu$.
</details>

<details><summary>VI.4</summary>

$\mathrm{KL}(p \,\|\, q) = -\mathbb E_p\log q + \text{const} = \log s + \mathbb E_p(z - m)^2/(2s^2) + \text{const}$, minimised by $m = \mathbb E_pz$ and
$s^2 = \operatorname{Var}_pz$. For the mixture: $N(0, 1 + 9) = N(0, 10)$.
</details>

<details><summary>VI.5</summary>

$\log p(x, \mu, \tau) = \frac N2\log\tau - \frac\tau2\sum(x_n - \mu)^2 + \frac12\log\tau - \frac\tau2\mu^2 - \tau + c$. Taking $\mathbb E_\tau$ gives a quadratic in $\mu$
with precision $(N + 1)\mathbb E\tau$; taking $\mathbb E_\mu$ gives a Gamma in $\tau$ with shape $1 + (N + 1)/2$ and the stated rate. The exact
marginal of $\mu$ averages normals of precision $(N + 1)\tau$ over the posterior of $\tau$, a Student $t$ with heavier tails; replacing $\tau$ by
its mean loses that spread.
</details>

<details><summary>VI.6</summary>

Variance $1 - \rho^2$: $0.75, 0.19, 0.0199$. Mass inside $\pm1.96\sqrt{1 - \rho^2}$ under $N(0, 1)$: $2\Phi(1.96\sqrt{1 - \rho^2}) - 1 = 0.91, 0.61, 0.22$.
</details>

<details><summary>VI.7</summary>

$\mathbb E_q\nabla_\phi\log q_\phi = \int\nabla_\phi q_\phi = \nabla_\phi\int q_\phi = 0$. The variance of $(f - b)g$ with $g = \nabla\log q$ is minimised at
$b = \mathbb E[fg^2]/\mathbb E[g^2]$.
</details>

<details><summary>VI.8</summary>

From the identity, $\log p(x) - \mathcal L = \mathrm{KL} \ge 0$. Directly: $\log p(x) = \log\mathbb E_q[p(x, z)/q(z)] \ge \mathbb E_q\log[p(x, z)/q(z)]$ by Jensen,
since $\log$ is concave.
</details>

<details><summary>VI.9</summary>

$\mathcal L = \mathbb E_{q_j}[\mathbb E_{-j}\log p(x, z)] - \mathbb E_{q_j}\log q_j - \sum_{k \ne j}\mathbb E\log q_k$, and $\mathbb E_{-j}\log p = \log\tilde p_j + \log Z_j$. So
$\mathcal L = -\mathrm{KL}(q_j \,\|\, \tilde p_j) + \text{const}$, maximised at $q_j = \tilde p_j$; the ELBO can't decrease.
</details>

<details><summary>VI.10</summary>

$\mathbb E f(m + s\varepsilon)$; differentiate under the integral (justified by dominated convergence for $f'$ of polynomial growth):
$\partial_m = \mathbb E f'(z)$, $\partial_s = \mathbb E[f'(z)\varepsilon]$.
</details>

<details><summary>VI.11</summary>

$\log p(x, z) = \log p(z_j \mid z_{-j}, x) + \text{terms without } z_j = \eta_j(z_{-j}, x)^\top t(z_j) + \log h(z_j) + \dots$. Taking $\mathbb E_{-j}$:
$\log q_j(z_j) = \mathbb E_{-j}[\eta_j]^\top t(z_j) + \log h(z_j) + c$.
</details>

<details><summary>VI.12</summary>

Reverse KL is infinite unless $q$'s support lies inside $p$'s, so $q$ sits inside one piece. A uniform on a sub-interval of length
$\ell \le 1$ has KL $\log(1/\ell) - \log\frac12 = \log(2/\ell)$, minimised at $\ell = 1$: $q$ is uniform on $[0, 1]$ or on $[2, 3]$, with KL $\log 2$. Forward KL is infinite unless $q$ covers both pieces, so
$q$ is uniform on $[0, 3]$, with KL $\log(3/2)$.
</details>

<details><summary>VI.13</summary>

$-\mathbb E_{\varepsilon}\log p_\theta(x \mid \mu_\phi(x) + \sigma_\phi(x)\odot\varepsilon) + \frac12\sum_k(\mu_k^2 + \sigma_k^2 - 1 - \log\sigma_k^2)$.
</details>

<details><summary>VI.14</summary>

From `sims/variational_inference.py`: (a) errors $2.70, 2.19, 1.77, 1.43, 1.16$, ratio 0.81. (b) For $d \le 2$ both starts reach the centre fit; at
$d = 2.5$ a one-mode fit exists (KL 0.67) but the centre fit (0.48) is better; from $d = 3$ the one-mode fit wins (0.69 against 0.84), and for
large $d$ its KL tends to $\log 2$.
</details>
