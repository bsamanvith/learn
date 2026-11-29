# Exercises — PAC-Bayes bounds

🟢 warm-up · 🟡 core · 🔴 stretch · 🟣 proof · 🔁 callback · 💻 code. Solutions at the bottom.

---

### 1 🟢 Occam
A classifier is one of $2^{20}$ programs, chosen with a uniform prior, and has zero training error on $n = 10{,}000$ points. Use the square-root bound with $\delta = 0.05$ to bound its error. Then use the kl form, using $\mathrm{kl}(0 \,\|\, p) = -\ln(1 - p)$.

### 2 🟢 Gaussian KL
Compute $\mathrm{KL}(\mathcal N(\mu, \sigma^2I_d) \,\|\, \mathcal N(0, \sigma_P^2I_d))$.

### 3 🟢 A union bound over priors
You try $k = 10$ prior scales. How many extra nats does that add to the complexity term?

### 4 🟡 Width versus error
For a linear classifier, $\mathcal N(\mu, \sigma^2I)$ has Gibbs error $\frac1n\sum_i\Phi(-y_i\mu^\top x_i/(\sigma\|x_i\|))$. Show that scaling $\mu$ by $c > 1$ at fixed $\sigma$ lowers the Gibbs error and raises the KL. Which quantity does the bound really reward?

### 5 🟡 Catoni's bound
Starting from the change of measure with $f(h) = \lambda(r(h) - \hat r(h))$ and Hoeffding's lemma, prove that with probability at least $1 - \delta$, for all $Q$, $r(Q) \le \hat r(Q) + \frac{\lambda}{8n} + \frac{\mathrm{KL}(Q \| P) + \ln(1/\delta)}{\lambda}$.

### 6 🟡 Optimising $\lambda$
In Catoni's bound, the optimal $\lambda$ depends on $\mathrm{KL}(Q \| P)$, which depends on the data. Explain why you can't just plug in the optimal $\lambda$, and fix it with a grid and a union bound.

### 7 🟡 Gibbs and Bayes
Show that with $\hat r(h) = -\frac1n\sum_i\ln p(y_i \mid x_i, h)$ and $\lambda = n$, the Gibbs posterior is the Bayesian posterior and $-\ln\mathbb E_Pe^{-\lambda\hat r}$ is the negative log marginal likelihood.

### 8 🟣 Donsker–Varadhan
Prove the change of measure inequality and its equality case.

### 9 🟣 Convexity of kl
Prove that $(q, p) \mapsto \mathrm{kl}(q \,\|\, p)$ is jointly convex. (Hint: the log-sum inequality.)

### 10 🟣 Pinsker for coins
Prove $\mathrm{kl}(q \,\|\, p) \ge 2(p - q)^2$.

### 11 🔴 A cruder moment bound
Show $\mathbb E_S[e^{n\,\mathrm{kl}(\hat r \| r)}] \le n + 1$ for a fixed hypothesis, using $\Pr(\hat r = k/n) \le e^{-n\,\mathrm{kl}(k/n \| r)}$ (the method of types).

### 12 🔴 Deterministic from stochastic
For a linear classifier, relate the Gibbs error of $\mathcal N(\mu, \sigma^2I)$ to the error of the deterministic classifier $\mu$ via the margin: show that if $\Pr_{w \sim Q}(\operatorname{sign}(w^\top x) \ne \operatorname{sign}(\mu^\top x)) \le \frac12$ for all $x$, then the error of $\mu$ is at most twice the Gibbs error.

### 13 🔁 Rademacher versus PAC-Bayes
Using the [Rademacher margin bound](/ml/theory/rademacher/), bound the error of a linear classifier with $\|w\| \le B$ and margin $\gamma$. Compare its dependence on $B/\gamma$ with the KL term of a Gaussian posterior centred at $w$ with $\sigma \approx \gamma/\|x\|$.

### 14 💻 Optimise a network's posterior
Train the loss-landscapes chapter's spiral network, then optimise a diagonal Gaussian posterior around it to minimise the square-root bound (using the reparameterisation trick and a sigmoid surrogate of the 0-1 loss). Report the kl bound and compare it to test error.

---

## Solutions

<details><summary>1</summary>

$\mathrm{KL} = 20\ln2 = 13.86$, $\ln(2\sqrt n/\delta) = \ln(4000) = 8.29$, total 22.15. Square root: $\sqrt{22.15/20000} = 0.033$. kl form: $-\ln(1 - p) \le 22.15/10000$, so $p \le 1 - e^{-0.002215} \approx 0.0022$, fifteen times smaller.
</details>

<details><summary>2</summary>

$\frac12\Bigl(\frac{d\sigma^2}{\sigma_P^2} + \frac{\|\mu\|^2}{\sigma_P^2} - d + d\ln\frac{\sigma_P^2}{\sigma^2}\Bigr)$.
</details>

<details><summary>3</summary>

Use $\delta/10$ for each, which adds $\ln 10 \approx 2.3$ nats.
</details>

<details><summary>4</summary>

The argument of $\Phi$ is multiplied by $c$, so correctly classified points (positive margin) have smaller $\Phi$ and misclassified ones larger; when most points are correct, the Gibbs error falls. The KL gains $(c^2 - 1)\|\mu\|^2/2\sigma_P^2$. Only the ratio $\|\mu\|/\sigma$ affects the Gibbs error, so the bound rewards a large normalised margin $\mu^\top x/(\sigma\|x\|)$ achievable with small $\|\mu\|/\sigma_P$ and $\sigma$ not too small relative to $\sigma_P$.
</details>

<details><summary>5</summary>

By the change of measure, $\lambda(r(Q) - \hat r(Q)) \le \mathrm{KL}(Q \| P) + \ln\mathbb E_Pe^{\lambda(r - \hat r)}$. For fixed $h$, $\hat r$ is an average of $n$ independent $[0, 1]$ variables, so Hoeffding's lemma gives $\mathbb E_Se^{\lambda(r - \hat r)} \le e^{\lambda^2/8n}$. By Fubini and Markov, with probability $1 - \delta$, $\mathbb E_Pe^{\lambda(r - \hat r)} \le e^{\lambda^2/8n}/\delta$. Divide by $\lambda$.
</details>

<details><summary>6</summary>

The bound holds for a $\lambda$ fixed before the data. Choosing $\lambda$ after seeing the data makes the probability-$1 - \delta$ event depend on the data. Instead fix a grid $\lambda_1, \dots, \lambda_k$ (say geometric), apply the bound to each with $\delta/k$, and use the best: the cost is $\ln k$ extra nats.
</details>

<details><summary>7</summary>

$P(h)e^{-n\hat r(h)} = P(h)\prod_ip(y_i \mid x_i, h)$, which normalised is the posterior. $\mathbb E_Pe^{-n\hat r} = \int P(h)\prod_ip(y_i \mid x_i, h)\,dh = p(y_{1:n} \mid x_{1:n})$, the marginal likelihood.
</details>

<details><summary>8</summary>

See the rigour section: with $dG/dP = e^f/\mathbb E_Pe^f$, $0 \le \mathrm{KL}(Q \| G) = \mathrm{KL}(Q \| P) - \mathbb E_Qf + \ln\mathbb E_Pe^f$, with equality iff $Q = G$.
</details>

<details><summary>9</summary>

The log-sum inequality says $\sum_ja_j\ln\frac{a_j}{b_j} \ge (\sum a_j)\ln\frac{\sum a_j}{\sum b_j}$. Apply it with $a = (tq_1, (1 - t)q_2)$, $b = (tp_1, (1 - t)p_2)$, once for the "1" outcome and once for "0", and add: $\mathrm{kl}(tq_1 + (1 - t)q_2 \,\|\, tp_1 + (1 - t)p_2) \le t\,\mathrm{kl}(q_1 \| p_1) + (1 - t)\mathrm{kl}(q_2 \| p_2)$.
</details>

<details><summary>10</summary>

Fix $q$ and let $g(p) = \mathrm{kl}(q \| p) - 2(p - q)^2$. Then $g(q) = 0$ and $g'(p) = \frac{p - q}{p(1 - p)} - 4(p - q) = (p - q)\bigl(\frac{1}{p(1 - p)} - 4\bigr)$, which has the sign of $p - q$ since $p(1 - p) \le \frac14$. So $g$ is minimised at $p = q$.
</details>

<details><summary>11</summary>

$\mathbb E[e^{n\,\mathrm{kl}(\hat r \| r)}] = \sum_{k=0}^n\Pr(\hat r = k/n)e^{n\,\mathrm{kl}(k/n \| r)} \le \sum_{k=0}^n1 = n + 1$.
</details>

<details><summary>12</summary>

If $\mu$ errs on $(x, y)$, then $\operatorname{sign}(w^\top x)$ disagrees with $y$ whenever it agrees with $\operatorname{sign}(\mu^\top x)$, which happens with probability at least $\frac12$; so the Gibbs error on that point is at least $\frac12$. Averaging, $\mathrm{err}(\mu) \le 2\,\mathrm{err}(Q)$. The condition holds automatically for Gaussians centred at $\mu$, since $w^\top x$ is symmetric about $\mu^\top x$.
</details>

<details><summary>13</summary>

The margin bound has a term of order $\frac{BR}{\gamma\sqrt n}$ with $R = \max\|x\|$. With $\sigma = \gamma/R$ and the prior $\mathcal N(0, \sigma^2I)$, the KL is $\|w\|^2/2\sigma^2 = B^2R^2/2\gamma^2$, so the square-root bound has $\sqrt{B^2R^2/(4\gamma^2n)} = \frac{BR}{2\gamma\sqrt n}$: the same dependence. PAC-Bayes recovers margin bounds (Langford and Shawe-Taylor).
</details>

<details><summary>14</summary>

Expect a bound well below 1 (roughly 0.1 to 0.3 for 400 points, depending on the prior scale grid), against near-zero test error. Most posterior variances grow large for first-layer weights that barely matter, illustrating that flat directions are cheap.
</details>
