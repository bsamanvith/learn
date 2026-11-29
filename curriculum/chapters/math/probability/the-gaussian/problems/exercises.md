# Exercises — The Gaussian

🟢 warm-up · 🟡 core · 🔴 stretch · 🟣 proof · 🔁 callback · 💻 simulate. Solutions at the bottom.

---

### G.1 🟢 Table look-ups
Find $P(Z > 1.5)$ and $P(-1 < Z < 2)$.

### G.2 🟢 IQ scores
IQ is scaled to $N(100, 15^2)$. What fraction score above 130? What score marks the top 1%?

### G.3 🟢 A linear combination
$X \sim N(1, 4)$ and $Y \sim N(-2, 9)$ are independent. Find the distribution of $2X - Y$ and $P(2X - Y > 0)$.

### G.4 🟢 Standardising
Show that if $X \sim N(\mu, \sigma^2)$ then $(X - \mu)/\sigma \sim N(0, 1)$, using the change-of-variables formula for densities.

### G.5 🟡 Moments from the MGF
Differentiate $M(t) = e^{\mu t + \sigma^2t^2/2}$ to find $\mathbb E X$, $\mathbb E X^2$ and $\mathbb E X^3$.

### G.6 🟡 Mean absolute deviation
Show $\mathbb E|X - \mu| = \sigma\sqrt{2/\pi} \approx 0.798\sigma$ for $X \sim N(\mu, \sigma^2)$.

### G.7 🟡 The larger of two
$Z_1, Z_2$ are i.i.d. $N(0, 1)$. Show $\mathbb E\max(Z_1, Z_2) = 1/\sqrt\pi$. (Hint: $\max(a, b) = \frac{a + b}{2} + \frac{|a - b|}{2}$.)

### G.8 🟡 Posterior of a mean
The prior is $\mu \sim N(m_0, s_0^2)$, and there are $n$ observations $y_i \mid \mu \sim N(\mu, \sigma^2)$, independent. Show the posterior is normal with precision $1/s_0^2 + n/\sigma^2$, and write its mean as a weighted average of $m_0$ and $\bar y$.

### G.9 🟣 Mills ratio
Prove $(1/t - 1/t^3)\varphi(t) \le 1 - \Phi(t) \le \varphi(t)/t$ for $t > 0$, and deduce $1 - \Phi(t) \sim \varphi(t)/t$ as $t \to \infty$.

### G.10 🟣 Stein characterises the Gaussian (one direction)
Prove Stein's lemma $\mathbb E[Zg(Z)] = \mathbb E[g'(Z)]$, and use it to show $\mathbb E Z^{2k} = (2k-1)!!$.

### G.11 🟣 Tweedie
Prove $\mathbb E[x \mid y] = y + \sigma^2\nabla\log p(y)$ when $y = x + \sigma\varepsilon$, for any distribution of $x$. Then derive the second-order version $\operatorname{Cov}[x \mid y] = \sigma^2 I + \sigma^4\nabla^2\log p(y)$.

### G.12 🔴 Lognormal
Let $W = e^X$ with $X \sim N(0, 1)$. Find the mean, median and variance of $W$. Explain why the mean exceeds the median, using Jensen.

### G.13 🔴 The maximum of many Gaussians
Show that for i.i.d. $Z_1, \dots, Z_n \sim N(0, 1)$, $\mathbb E\max_i Z_i \le \sqrt{2\ln n}$. (Hint: Jensen on $e^{\lambda\max}$, then optimise $\lambda$.) Compare with simulation for $n = 10, 100, 1000, 10^4$.

### G.14 🔁 Least squares is Gaussian maximum likelihood
Show that if $y_i = \mathbf w^\top\mathbf x_i + \varepsilon_i$ with i.i.d. $\varepsilon_i \sim N(0, \sigma^2)$, maximising the likelihood in $\mathbf w$ is minimising $\sum_i(y_i - \mathbf w^\top\mathbf x_i)^2$, and find the MLE of $\sigma^2$. (See <a href="/math/statistics/likelihood/">likelihood</a>.)

### G.15 💻 The thin shell
Sample 10,000 standard Gaussian vectors in $d = 2, 10, 100, 1000$. Plot histograms of $\|\mathbf Z\|$ and of the angle between pairs. Check that $\|\mathbf Z\| \approx \sqrt d \pm 0.71$ and that the angles concentrate at 90°. Then linearly interpolate between two samples at $d = 1000$ and plot the norm along the path.

---

## Solutions

<details><summary>G.1</summary>

$P(Z > 1.5) = 0.0668$ and $P(-1 < Z < 2) = 0.9772 - 0.1587 = 0.8186$.

</details>

<details><summary>G.2</summary>

$P(Z > 2) = 0.0228$, about 2.3%. The top 1% starts at $100 + 15 \cdot 2.326 = 134.9$.

</details>

<details><summary>G.3</summary>

$2X - Y \sim N(2 + 2, 4 \cdot 4 + 9) = N(4, 25)$, and $P(2X - Y > 0) = P(Z > -0.8) = 0.788$.

</details>

<details><summary>G.4</summary>

With $Y = (X - \mu)/\sigma$, $f_Y(y) = f_X(\mu + \sigma y)\cdot\sigma = \frac{1}{\sqrt{2\pi}}e^{-y^2/2}$.

</details>

<details><summary>G.5</summary>

$M' = (\mu + \sigma^2t)M$, $M'' = [\sigma^2 + (\mu + \sigma^2t)^2]M$ and $M''' = [3\sigma^2(\mu + \sigma^2t) + (\mu + \sigma^2t)^3]M$. At $t = 0$: $\mathbb E X = \mu$, $\mathbb E X^2 = \mu^2 + \sigma^2$ and $\mathbb E X^3 = \mu^3 + 3\mu\sigma^2$.

</details>

<details><summary>G.6</summary>

See the faded example: $\mathbb E|Z| = 2\varphi(0) = \sqrt{2/\pi}$, then scale by $\sigma$. (Monte Carlo: 0.7976 against 0.7979.)

</details>

<details><summary>G.7</summary>

$\mathbb E\max = 0 + \frac12\mathbb E|Z_1 - Z_2|$. Since $Z_1 - Z_2 \sim N(0, 2)$, $\mathbb E|Z_1 - Z_2| = \sqrt2\sqrt{2/\pi} = 2/\sqrt\pi$, so $\mathbb E\max = 1/\sqrt\pi = 0.564$.

</details>

<details><summary>G.8</summary>

The log posterior is $-\frac{(\mu - m_0)^2}{2s_0^2} - \sum_i\frac{(y_i - \mu)^2}{2\sigma^2} + \text{const}$, a quadratic in $\mu$ with coefficient of $-\mu^2/2$ equal to $1/s_0^2 + n/\sigma^2$. Completing the square gives the mean $\frac{m_0/s_0^2 + n\bar y/\sigma^2}{1/s_0^2 + n/\sigma^2}$, the precision-weighted average. As $n$ grows the data dominate.

</details>

<details><summary>G.9</summary>

See section 7, "Tail bounds". The ratio of the bounds is $1 - 1/t^2 \to 1$, so both are asymptotic to $1 - \Phi(t)$.

</details>

<details><summary>G.10</summary>

Integrate by parts with $\varphi' = -z\varphi$. With $g(z) = z^{2k-1}$: $\mathbb E Z^{2k} = (2k-1)\mathbb E Z^{2k-2}$, and $\mathbb E Z^0 = 1$ gives $(2k-1)!!$.

</details>

<details><summary>G.11</summary>

The first part is in section 7. For the second, differentiate $\sigma^2\nabla p = \int(x - y)p_0\varphi_\sigma\,dx$ once more in $y$:

$$\sigma^2\nabla^2 p = -\int p_0\varphi_\sigma\,dx\cdot I + \frac{1}{\sigma^2}\int(x-y)(x-y)^\top p_0\varphi_\sigma\,dx.$$

Divide by $p$: $\sigma^2\nabla^2p/p = -I + \mathbb E[(x-y)(x-y)^\top \mid y]/\sigma^2$. Use $\nabla^2\log p = \nabla^2p/p - \nabla\log p\,\nabla\log p^\top$ and $\mathbb E[x - y \mid y] = \sigma^2\nabla\log p$. This gives $\operatorname{Cov}[x \mid y] = \sigma^2I + \sigma^4\nabla^2\log p(y)$.

</details>

<details><summary>G.12</summary>

$\mathbb E W = M_X(1) = e^{1/2} = 1.649$. The median is $e^0 = 1$, because $e^x$ is monotone. $\mathbb E W^2 = e^2$, so $\operatorname{Var}W = e^2 - e = 4.67$. Jensen: $\mathbb E e^X \ge e^{\mathbb E X} = 1$, because $\exp$ is convex. The right tail drags the mean up.

</details>

<details><summary>G.13</summary>

$e^{\lambda\mathbb E\max} \le \mathbb E e^{\lambda\max} \le \sum_i\mathbb E e^{\lambda Z_i} = ne^{\lambda^2/2}$, so $\mathbb E\max \le \frac{\ln n}{\lambda} + \frac\lambda2$. Minimise at $\lambda = \sqrt{2\ln n}$, giving $\sqrt{2\ln n}$. The simulated means are 1.53, 2.53, 3.24 and 3.84, against bounds of 2.15, 3.03, 3.72 and 4.29. The ratio tends to 1, but slowly.

</details>

<details><summary>G.14</summary>

The log-likelihood is $-\frac n2\log(2\pi\sigma^2) - \frac{1}{2\sigma^2}\sum_i(y_i - \mathbf w^\top\mathbf x_i)^2$. For any $\sigma$, it is maximised in $\mathbf w$ by minimising the sum of squares. Setting the $\sigma^2$-derivative to zero gives $\hat\sigma^2 = \frac1n\sum_i(y_i - \hat{\mathbf w}^\top\mathbf x_i)^2$. This is biased (the unbiased version divides by $n - d$).

</details>

<details><summary>G.15</summary>

```python
import numpy as np
rng = np.random.default_rng(0)
for d in [2, 10, 100, 1000]:
    Z = rng.normal(size=(10_000, d)); r = np.linalg.norm(Z, axis=1)
    cos = (Z[:5000] * Z[5000:]).sum(1) / (r[:5000] * r[5000:])
    print(d, r.mean().round(3), r.std().round(3), np.degrees(np.arccos(cos)).std().round(2))
a, b = rng.normal(size=(2, 1000))
print([round(np.linalg.norm((1 - t) * a + t * b), 1) for t in np.linspace(0, 1, 5)])
```

The norms are $\sqrt d$ minus a little, with sd near 0.71 for every $d \ge 10$. The angles concentrate around 90° with spread about $57°/\sqrt d$. Along the straight path the norm dips to about $31.6/\sqrt2 \approx 22$ at the midpoint, a vector far shorter than any typical sample.

</details>
