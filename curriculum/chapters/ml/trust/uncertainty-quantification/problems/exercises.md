# Exercises — Uncertainty quantification and calibration

🟢 warm-up · 🟡 core · 🔴 stretch · 🟣 proof · 🔁 callback · 💻 code. Solutions at the bottom.

---

### 1 🟢 Which kind?
Classify each uncertainty as mostly aleatoric or epistemic: **(a)** the next digit of a well-shuffled deck; **(b)** a self-driving car's first snowstorm; **(c)** a blurry photo of a 1 or a 7; **(d)** a drug's effect in a population never tested.

### 2 🟢 ECE by hand
A model makes 10 predictions: four with confidence 0.9 (three correct) and six with confidence 0.6 (three correct). Compute the two-bin ECE. Is the model over- or underconfident?

### 3 🟢 Conformal threshold
You have $n = 19$ calibration scores. Which order statistic is $\hat q$ for $\alpha = 0.1$? For $\alpha = 0.04$?

### 4 🟡 Ensemble decomposition
Three ensemble members predict for a binary label the probabilities $0.9$, $0.1$ and $0.5$. Compute the entropy of the average, the average entropy, and the mutual information (in bits). Then do the same for three members that all predict $0.5$. Interpret.

### 5 🟡 Bayesian linear regression far away
With Gaussian-bump features $\phi_j(x) = e^{-(x - c_j)^2/2\ell^2}$, show that the predictive variance tends to $\sigma^2 + 0$ as $x \to \infty$, not to a large number. What does that say about using such a model to detect inputs far from the data? How do linear features $\phi(x) = (1, x)$ behave instead?

### 6 🟡 Temperature, by derivative
For one example with logits $\mathbf z$ and label $y$, write $\frac{d}{d\beta}$ of the NLL of $\operatorname{softmax}(\beta\mathbf z)$. Show that at the optimum over a dataset, the average of $z_{y_i}$ equals the average of $\mathbb E_{k\sim\operatorname{softmax}(\beta\mathbf z_i)}z_{ik}$.

### 7 🟡 Calibrated but useless
Show that the classifier that ignores $\mathbf x$ and predicts the class frequencies is canonically calibrated. Compute its Brier score for a binary problem with base rate $\pi$.

### 8 🟣 Total variance
Prove the law of total variance, $\operatorname{Var}(Y) = \mathbb E[\operatorname{Var}(Y \mid \Theta)] + \operatorname{Var}(\mathbb E[Y \mid \Theta])$.

### 9 🟣 Conformal coverage
Prove that if $s_1, \dots, s_{n+1}$ are exchangeable and almost surely distinct, the rank of $s_{n+1}$ among them is uniform on $\{1, \dots, n + 1\}$, and deduce $P(s_{n+1} \le \hat q) = \lceil(n+1)(1-\alpha)\rceil/(n+1)$.

### 10 🟣 Convexity of temperature scaling
Prove that $\beta \mapsto \log\sum_k e^{\beta z_k}$ is convex, by computing its second derivative.

### 11 🔴 Conformal for classification
With score $s = 1 - \hat p_y(\mathbf x)$, show that the conformal set is $\{y : \hat p_y(\mathbf x) \ge 1 - \hat q\}$. Can it be empty? Can it contain every class? What does a large set tell you?

### 12 🔴 Coverage of a single calibration set
For continuous scores and a fixed calibration set, the test coverage $P(s_{n+1} \le \hat q \mid s_{1:n})$ has distribution $\mathrm{Beta}(k, n + 1 - k)$. Use this to find $n$ such that the coverage is at least 0.88 with probability 0.95 when $\alpha = 0.1$. (A normal approximation is fine.)

### 13 🔁 Proper scores
Recall from [evaluating classifiers](/ml/classical/evaluating-classifiers/) that the Brier score is proper. Show that if a forecaster's predictions are miscalibrated, replacing each prediction $p$ by $P(y = 1 \mid \hat p = p)$ never increases the expected Brier score.

### 14 💻 Reliability diagram
Using `code/uncertainty-quantification.py`, draw the reliability diagram (15 bins) of the raw and temperature-scaled model. Then replace temperature scaling with histogram binning (set each bin's confidence to its validation accuracy) and compare ECE and NLL on the test set.

---

## Solutions

<details><summary>1</summary>

**(a)** Aleatoric. **(b)** Epistemic: never seen. **(c)** Aleatoric: the image itself is ambiguous. **(d)** Epistemic: data would resolve it.
</details>

<details><summary>2</summary>

Bin 0.9: accuracy 0.75, gap 0.15, weight 0.4. Bin 0.6: accuracy 0.5, gap 0.1, weight 0.6. ECE $= 0.4 \times 0.15 + 0.6 \times 0.1 = 0.12$. Overconfident in both bins.
</details>

<details><summary>3</summary>

$\lceil 20 \times 0.9\rceil = 18$: the 18th smallest. For $\alpha = 0.04$: $\lceil 20 \times 0.96\rceil = \lceil 19.2\rceil = 20 > 19$, so $\hat q = \infty$: 19 points can't support 96% coverage.
</details>

<details><summary>4</summary>

Average $0.5$, entropy 1 bit. Member entropies: $H(0.9) = H(0.1) = 0.469$, $H(0.5) = 1$; average $0.646$. Mutual information $1 - 0.646 = 0.354$ bits. All at $0.5$: entropy of average 1, average entropy 1, MI 0. Same total uncertainty; in the first case the members disagree (epistemic), in the second they agree that the outcome is a coin flip (aleatoric).
</details>

<details><summary>5</summary>

All features tend to 0, so $\boldsymbol\phi(x)^\top\Sigma\boldsymbol\phi(x) \to 0$, and the model predicts mean 0 with variance $\sigma^2$: it is confidently wrong far away, because the prior says the function is 0 there and the features can't express anything else. With $\phi = (1, x)$ the epistemic term grows like $x^2\Sigma_{22}$, so uncertainty increases away from the data, as it should for a line. Uncertainty estimates are only as good as the model's ability to represent its own ignorance.
</details>

<details><summary>6</summary>

$\ell(\beta) = \log\sum_ke^{\beta z_k} - \beta z_y$, so $\ell'(\beta) = \sum_k\operatorname{softmax}(\beta\mathbf z)_kz_k - z_y$. Setting the average over the dataset to zero gives the claim: at the optimal temperature, the logit of the true class equals, on average, the logit the model expects.
</details>

<details><summary>7</summary>

The prediction $\hat{\mathbf p} = \boldsymbol\pi$ is constant, and $P(y = k \mid \hat{\mathbf p} = \boldsymbol\pi) = P(y = k) = \pi_k$. Brier score $\mathbb E(y - \pi)^2 = \pi(1 - \pi)$, the variance of the label: the worst score among calibrated forecasters that use no information.
</details>

<details><summary>8</summary>

Let $m(\Theta) = \mathbb E[Y \mid \Theta]$. $\operatorname{Var}(Y) = \mathbb E[(Y - m(\Theta) + m(\Theta) - \mathbb EY)^2] = \mathbb E[(Y - m)^2] + \mathbb E[(m - \mathbb EY)^2] + 2\mathbb E[(Y - m)(m - \mathbb EY)]$. The last term is $2\mathbb E\bigl[(m - \mathbb EY)\,\mathbb E[Y - m \mid \Theta]\bigr] = 0$. The first is $\mathbb E[\operatorname{Var}(Y \mid \Theta)]$ by the tower rule, and the second is $\operatorname{Var}(m(\Theta))$ since $\mathbb E[m] = \mathbb EY$.
</details>

<details><summary>9</summary>

Let $R_j$ be the rank of $s_j$. Swapping $s_j$ and $s_{n+1}$ leaves the joint law unchanged, so $P(R_{n+1} = r) = P(R_j = r)$ for all $j$. Since the scores are distinct, exactly one $j$ has $R_j = r$, so $\sum_jP(R_j = r) = 1$, giving $P(R_{n+1} = r) = 1/(n+1)$. With $k = \lceil(n+1)(1-\alpha)\rceil \le n$, $s_{n+1} \le \hat q$ iff $R_{n+1} \le k$, which has probability $k/(n+1)$.
</details>

<details><summary>10</summary>

Let $g(\beta) = \log\sum_ke^{\beta z_k}$ and $p_k = e^{\beta z_k}/\sum_je^{\beta z_j}$. Then $g' = \sum_kp_kz_k$ and $g'' = \sum_kp_kz_k^2 - (\sum_kp_kz_k)^2 = \operatorname{Var}_p(z) \ge 0$.
</details>

<details><summary>11</summary>

$s(\mathbf x, y) \le \hat q \iff 1 - \hat p_y \le \hat q \iff \hat p_y \ge 1 - \hat q$. It can be empty if every class has $\hat p_y < 1 - \hat q$ (possible when $\hat q < 1 - 1/K$ and the model is spread out), and it contains every class when $\hat q \ge 1 - \min_y\hat p_y$. A large set means the model can't narrow the answer down at the requested confidence: it is an honest statement of uncertainty, usable for deferral to a human.
</details>

<details><summary>12</summary>

$k = \lceil 0.9(n+1)\rceil \approx 0.9(n + 1)$; the Beta mean is $k/(n+1) \approx 0.9$ and variance $\approx 0.9 \times 0.1/(n + 2)$. We want $0.9 - 1.645\sqrt{0.09/n} \ge 0.88$, so $\sqrt{0.09/n} \le 0.01216$, $n \ge 0.09/0.000148 \approx 609$.
</details>

<details><summary>13</summary>

Let $c(p) = P(y = 1 \mid \hat p = p)$. Conditional on $\hat p = p$, the expected Brier score of predicting $r$ is $\mathbb E[(y - r)^2 \mid \hat p = p] = c(p)(1 - c(p)) + (c(p) - r)^2$, minimised at $r = c(p)$. Averaging over $p$, recalibration can only lower it. The gain is exactly the calibration term of the Brier decomposition.
</details>

<details><summary>14</summary>

Raw: bars well below the diagonal (overconfident). Temperature-scaled: on the diagonal within noise. Histogram binning gets ECE close to 0 on validation by construction and low on test, but its NLL is often worse than temperature scaling's, because every prediction in a bin gets the same confidence (and empty or tiny bins are noisy).
</details>
