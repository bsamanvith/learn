# Exercises — Likelihood and maximum likelihood

🟢 warm-up · 🟡 core · 🔴 stretch · 🟣 proof · 🔁 callback · 💻 simulate. Solutions at the bottom.

---

### L.1 🟢 Exponential
Waiting times $x_1, \dots, x_n$ are Exponential($\lambda$). Find the MLE of $\lambda$ and of the mean $1/\lambda$.

### L.2 🟢 Geometric
Ten waits until first success are 3, 1, 4, 2, 6, 1, 1, 3, 2, 7. Find the MLE of $p$.

### L.3 🟢 Underflow
A model gives each of 1,000 independent tokens probability 0.05. Compute the log-likelihood. Why can't you compute the likelihood in double precision?

### L.4 🟢 Invariance
The MLE of a Bernoulli $p$ is 0.2. What are the MLEs of the odds $p/(1-p)$ and the log-odds?

### L.5 🟡 Fisher information of a Gaussian
Compute the Fisher information matrix of $N(\mu, \sigma^2)$ in the parameters $(\mu, \sigma)$. What does its diagonal form say?

### L.6 🟡 A Poisson interval
Counts 3, 5, 2, 4, 6, 1, 4, 3, 5, 7 are Poisson($\lambda$). Give the MLE, its standard error from the observed information, and a 95% interval.

### L.7 🟡 Laplace noise
Show that if $x_i = \mu + \varepsilon_i$ with Laplace noise (density $\frac{1}{2b}e^{-|\varepsilon|/b}$), the MLE of $\mu$ is the sample median. Compute it for 1.1, 2.0, 2.3, 2.9, 9.5 and compare with the mean.

### L.8 🟡 Logistic regression's gradient
For $q_i = \sigma(\mathbf w^\top\mathbf x_i)$ and labels $y_i \in \{0, 1\}$, show that the gradient of the NLL is $\sum_i(q_i - y_i)\mathbf x_i$ and the Hessian is $\sum_iq_i(1-q_i)\mathbf x_i\mathbf x_i^\top$. Conclude that the NLL is convex.

### L.9 🟣 Score identities
Prove $\mathbb E[s_\theta] = 0$ and $\operatorname{Var}s_\theta = -\mathbb E[\partial_\theta^2\log f_\theta]$ for a regular one-parameter model.

### L.10 🟣 Cramér–Rao
Prove the Cramér–Rao bound for unbiased estimators. Show that $\bar X$ attains it for the Poisson mean.

### L.11 🟣 Consistency on a finite set
Prove that the MLE over a finite, identifiable parameter set is consistent, using the strong law and Gibbs' inequality.

### L.12 🔴 Misspecification
Data come from Gamma(2, 1) (mean 2, variance 2), but you fit Exponential($\lambda$). Find the limit of $\hat\lambda$, and show it minimises $\mathrm{KL}(p^\ast\Vert f_\lambda)$.

### L.13 🔴 The sandwich
In L.12, use the delta method to show that $\operatorname{Var}\hat\lambda \approx \lambda^{\dagger4}\operatorname{Var}X/n$, and compare it with the model-based $\lambda^{\dagger2}/n$ at $n = 50$. Which is right?

### L.14 🔁 German tanks
For $k$ serial numbers drawn without replacement from $1, \dots, N$ with maximum $m$, show that the MLE is $m$. Show also that $\mathbb E[m] = \frac{k(N+1)}{k+1}$, so $m(1 + 1/k) - 1$ is unbiased. (This uses the <a href="/math/probability/counting/">counting</a> identity $\sum_{j=k}^{N}\binom{j}{k} = \binom{N+1}{k+1}$.)

### L.15 💻 Language-model loss
A language model reports 2.1 nats per token on held-out text. Convert to bits per token and to perplexity. Then fit a unigram model to a text of your choice by MLE (counts over total). Report its held-out NLL with and without add-one smoothing, and explain the difference using the zero-probability problem.

---

## Solutions

<details><summary>L.1</summary>

$\ell = n\log\lambda - \lambda\sum x_i$, so $\hat\lambda = 1/\bar x$. By invariance the MLE of the mean is $\bar x$.

</details>

<details><summary>L.2</summary>

$\hat p = 1/\bar x = 10/30 = 1/3$.

</details>

<details><summary>L.3</summary>

$1000\ln 0.05 = -2995.7$. The likelihood $e^{-2995.7} \approx 10^{-1301}$ is far below the smallest double ($\approx 10^{-308}$), so it underflows to 0.

</details>

<details><summary>L.4</summary>

The odds are $0.2/0.8 = 0.25$ and the log-odds are $\ln 0.25 = -1.386$, because the MLE commutes with reparametrisation.

</details>

<details><summary>L.5</summary>

$\log f = -\log\sigma - (x-\mu)^2/(2\sigma^2) + c$. The second derivatives are $-1/\sigma^2$ in $\mu$, $1/\sigma^2 - 3(x-\mu)^2/\sigma^4$ in $\sigma$, and $-2(x-\mu)/\sigma^3$ for the cross term. Taking minus the expectation gives $I = \operatorname{diag}(1/\sigma^2, 2/\sigma^2)$. Being diagonal, it says the estimates of $\mu$ and $\sigma$ are asymptotically uncorrelated: learning one tells you nothing about the other.

</details>

<details><summary>L.6</summary>

$\hat\lambda = 4.0$ and $J = \sum x_i/\hat\lambda^2 = 40/16 = 2.5$, so $\operatorname{se} = 1/\sqrt{2.5} = 0.632$. The interval is $(2.76, 5.24)$.

</details>

<details><summary>L.7</summary>

The NLL is $n\log 2b + \frac1b\sum|x_i - \mu|$, minimised by any median: the subgradient $\sum\operatorname{sign}(\mu - x_i)$ changes sign there. For the data the median is 2.3, while the mean is 3.56, pulled up by the 9.5.

</details>

<details><summary>L.8</summary>

The per-example NLL is $-y\log q - (1-y)\log(1-q)$ with $\partial q/\partial\mathbf w = q(1-q)\mathbf x$, and its gradient simplifies to $(q - y)\mathbf x$. Differentiating again gives $q(1-q)\mathbf x\mathbf x^\top \succeq 0$. A sum of positive-semidefinite matrices is positive semidefinite, so the NLL is convex. (On separable data it has no minimiser, only an infimum of 0.)

</details>

<details><summary>L.9</summary>

See section 7, "The score identities".

</details>

<details><summary>L.10</summary>

See section 7. For Poisson, $I(\lambda) = 1/\lambda$, so the bound is $\lambda/n = \operatorname{Var}\bar X$. Equality holds, because $\bar X$ is an affine function of the score: $S = n\bar X/\lambda - n$.

</details>

<details><summary>L.11</summary>

See section 7, "Consistency". Gibbs' inequality makes $\mathrm{KL}(f_{\theta^\ast}\Vert f_\theta) > 0$ for $\theta \ne \theta^\ast$, by identifiability. The strong law makes each normalised log-likelihood ratio converge to $-\mathrm{KL} < 0$. A finite intersection of almost-sure events is almost sure.

</details>

<details><summary>L.12</summary>

$\hat\lambda = 1/\bar X \to 1/\mathbb E X = 0.5$ (simulated 0.4997). Also $\mathrm{KL}(p^\ast\Vert f_\lambda) = -H(p^\ast) - \log\lambda + \lambda\,\mathbb E X$, minimised at $\lambda = 1/\mathbb E X$. The exponential model matches the mean, but it can't match the variance (it would need variance 4).

</details>

<details><summary>L.13</summary>

$\hat\lambda = g(\bar X)$ with $g(x) = 1/x$ and $g'(2) = -1/4$. So $\operatorname{Var}\hat\lambda \approx \frac{1}{16}\cdot\frac{2}{n} = 0.5^4\cdot 2/n$, which gives sd 0.0500 at $n = 50$. The model-based formula gives $0.5/\sqrt{50} = 0.0707$. The simulated sd is 0.0509, so the sandwich is right. The model-based formula assumes the variance is $1/\lambda^2 = 4$, but it is really 2.

</details>

<details><summary>L.14</summary>

$\mathcal L(N) = 1/\binom Nk$ for $N \ge m$, which decreases in $N$, so $\hat N = m$. $P(\max = j) = \binom{j-1}{k-1}/\binom Nk$. So

$$\mathbb E m = \sum_{j=k}^N j\binom{j-1}{k-1}\Big/\binom Nk = k\sum_j\binom jk\Big/\binom Nk = k\binom{N+1}{k+1}\Big/\binom Nk = \frac{k(N+1)}{k+1}.$$

Solving for $N$ gives the unbiased $m(1 + 1/k) - 1$.

</details>

<details><summary>L.15</summary>

$2.1/\ln 2 = 3.03$ bits per token, and the perplexity is $e^{2.1} = 8.17$. Without smoothing, any held-out token that never appeared in training gets probability 0, so the NLL is $+\infty$: the MLE has overfitted. Add-one smoothing (MAP with a Dirichlet prior) gives every token a little mass, and the held-out NLL becomes finite, typically a little above the training entropy.

</details>
