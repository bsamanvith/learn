# Exercises — Distribution shift and out-of-distribution detection

🟢 warm-up · 🟡 core · 🔴 stretch · 🟣 proof · 🔁 callback · 💻 code. Solutions at the bottom.

---

### 1 🟢 Name the shift
Say which kind of shift each is, and which factor stays fixed: **(a)** a speech recogniser trained on adults, deployed on children; **(b)** a disease test used during an outbreak; **(c)** a fraud detector after fraudsters change tactics; **(d)** a spam filter after a law redefines unsolicited mail.

### 2 🟢 Effective sample size
Weights on five points are $(1, 1, 1, 1, 6)$. Compute Kish's effective sample size. What happens to it if the last weight becomes 60?

### 3 🟢 Posterior correction
A calibrated source model says $p(\text{flu} \mid \mathbf x) = 0.2$ with source prior $p(\text{flu}) = 0.05$. In an outbreak the prior is $0.25$. Assuming label shift, what is $q(\text{flu} \mid \mathbf x)$?

### 4 🟡 Weights are a divergence
Show that $\mathbb E_p[w] = 1$ and $\mathbb E_p[w^2] = 1 + \chi^2(q\,\|\,p)$, where $\chi^2(q\,\|\,p) = \int(q - p)^2/p$.

### 5 🟡 Infinite variance
Using the Gaussian formula for $\mathbb E_p[w^2]$, find the $n_{\text{eff}}$ of 1,000 points from $\mathcal N(0, 1)$ reweighted to **(a)** $\mathcal N(1, 1)$, **(b)** $\mathcal N(2, 1)$, **(c)** $\mathcal N(0, 1.5^2)$. Explain (c).

### 6 🟡 Ratios from a classifier
Pool $n_p$ source and $n_q$ target inputs, label them 0 and 1, and let $c(\mathbf x) = P(\text{label } 1 \mid \mathbf x)$ under the pooled distribution. Show that $q(\mathbf x)/p(\mathbf x) = \frac{n_p}{n_q}\frac{c(\mathbf x)}{1 - c(\mathbf x)}$.

### 7 🟡 BBSE by hand
A binary classifier on the source has $p(\hat y = 1, y = 1) = 0.4$, $p(\hat y = 1, y = 0) = 0.1$, $p(\hat y = 0, y = 1) = 0.1$, $p(\hat y = 0, y = 0) = 0.4$. On the target it predicts 1 for 30% of inputs. Estimate the target prior of class 1.

### 8 🟣 BBSE
Prove that under label shift $q(\hat y = i \mid y = j) = p(\hat y = i \mid y = j)$ for any classifier $\hat y = h(\mathbf x)$, and deduce $\mu = Cw$.

### 9 🟣 Well-specified models don't need weights
Let $f^\star(\mathbf x) = \mathbb E[y \mid \mathbf x]$ belong to a class $\mathcal F$. Prove that $f^\star$ minimises $\mathbb E_r[(y - f(\mathbf x))^2]$ over $\mathcal F$ for every input distribution $r$ that keeps $p(y \mid \mathbf x)$.

### 10 🟣 Confident far away
Prove that for a ReLU network $f : \mathbb R^d \to \mathbb R^K$ and almost every $\mathbf x$, there is a class $k$ with $\operatorname{softmax}(f(t\mathbf x))_k \to 1$ as $t \to \infty$, provided the network's final linear piece along the ray has distinct logit slopes. (Hint: along a ray a ReLU network is eventually affine.)

### 11 🔴 Label shift breaks covariate weighting
Give a two-class example where label shift holds and the importance-weighted classifier (weights $q(\mathbf x)/p(\mathbf x)$) is still the source classifier, not the target's Bayes classifier. What goes wrong?

### 12 🔴 Worst-group accuracy is not average accuracy
Construct a dataset with two groups where the classifier with the best average accuracy has worst-group accuracy below 50% while some other classifier has worst-group accuracy above 80%.

### 13 🔁 Importance sampling
In [Monte Carlo](/math/statistics/monte-carlo/) the variance-optimal proposal for estimating $\mathbb E_q[\ell]$ is $\propto q|\ell|$. Why can't we choose the proposal in covariate-shift learning, and what does that imply?

### 14 💻 Estimate the weights
In `code/distribution-shift.py`, replace the true densities by weights from a logistic-regression classifier between source and target inputs (with features $x$ and $x^2$). Compare the test MSE and the effective sample size with the true-weight version.

---

## Solutions

<details><summary>1</summary>

**(a)** Covariate shift: the voices change, the mapping from sound to words is the same. **(b)** Label shift: more flu, but $p(\text{symptoms} \mid \text{flu})$ is unchanged. **(c)** Concept shift: the same inputs now mean something different (or new fraud patterns appear: $p(\mathbf x \mid \text{fraud})$ changes). **(d)** Concept shift: the labelling rule $p(y \mid \mathbf x)$ itself changed.
</details>

<details><summary>2</summary>

$(\sum w)^2/\sum w^2 = 10^2/40 = 2.5$. With 60: $64^2/(4 + 3600) = 4096/3604 \approx 1.14$: essentially one point.
</details>

<details><summary>3</summary>

$w_{\text{flu}} = 0.25/0.05 = 5$, $w_{\text{not}} = 0.75/0.95 = 0.789$. Then $q = \frac{5 \times 0.2}{5 \times 0.2 + 0.789 \times 0.8} = \frac{1}{1 + 0.632} = 0.613$.
</details>

<details><summary>4</summary>

$\mathbb E_p[w] = \int p\,q/p = \int q = 1$. $\chi^2 = \int(q^2 - 2pq + p^2)/p = \int q^2/p - 2 + 1 = \mathbb E_p[w^2] - 1$.
</details>

<details><summary>5</summary>

With $s = 1$: $\mathbb E_p[w^2] = e^{\mu^2}$. **(a)** $e^1 = 2.72$, $n_{\text{eff}} \approx 368$. **(b)** $e^4 = 54.6$, $n_{\text{eff}} \approx 18$. **(c)** $s^2 = 2.25 \ge 2$, so $\mathbb E_p[w^2] = \infty$: the target's tails are heavier than the source's, the weights $\propto e^{x^2(1/2 - 1/4.5)}$ grow without bound, and the variance is infinite. The Kish estimate will look finite on any sample but is unstable.
</details>

<details><summary>6</summary>

The pooled density is $\frac{n_pp + n_qq}{n_p + n_q}$, and $c(\mathbf x) = \frac{n_qq(\mathbf x)}{n_pp(\mathbf x) + n_qq(\mathbf x)}$. So $\frac{c}{1 - c} = \frac{n_qq}{n_pp}$, and rearranging gives the claim.
</details>

<details><summary>7</summary>

$C = \begin{pmatrix}0.4 & 0.1 \\ 0.1 & 0.4\end{pmatrix}$ (rows: $\hat y = 0, 1$; columns: $y = 0, 1$), $\mu = (0.7, 0.3)$. Solving $Cw = \mu$: $0.4w_0 + 0.1w_1 = 0.7$, $0.1w_0 + 0.4w_1 = 0.3$ gives $w_0 = 5/3$, $w_1 = 1/3$. The source prior of class 1 is $0.5$, so $q(y = 1) = 0.5/3 \approx 0.167$.
</details>

<details><summary>8</summary>

$q(\hat y = i \mid y = j) = \int\mathbb 1[h(\mathbf x) = i]\,q(\mathbf x \mid j)\,d\mathbf x = \int\mathbb 1[h(\mathbf x) = i]\,p(\mathbf x \mid j)\,d\mathbf x = p(\hat y = i \mid y = j)$. Then $\mu_i = \sum_jq(\hat y = i \mid j)q(j) = \sum_jp(\hat y = i \mid j)p(j)\frac{q(j)}{p(j)} = \sum_jC_{ij}w_j$.
</details>

<details><summary>9</summary>

$\mathbb E_r[(y - f)^2] = \mathbb E_r[(y - f^\star)^2] + \mathbb E_r[(f^\star - f)^2]$, because the cross term $2\mathbb E_r[(y - f^\star)(f^\star - f)] = 2\mathbb E_r\bigl[(f^\star - f)\,\mathbb E[y - f^\star \mid \mathbf x]\bigr] = 0$, using that $p(y \mid \mathbf x)$ is unchanged under $r$. The second term is $\ge 0$ and zero at $f = f^\star$.
</details>

<details><summary>10</summary>

A ReLU network is piecewise affine with finitely many pieces, each a polyhedron. The ray $\{t\mathbf x : t > 0\}$ crosses each hyperplane boundary at most once, so for $t$ beyond some $t_0$ it stays in one piece, where $f(t\mathbf x) = tA\mathbf x + \mathbf b$. If the entries of $A\mathbf x$ are distinct, the largest one, say $k$, wins: $f_j - f_k = t(A\mathbf x)_j - t(A\mathbf x)_k + \text{const} \to -\infty$ for $j \ne k$, and softmax$_k \to 1$ as in the text's proposition. (Hein et al., 2019.)
</details>

<details><summary>11</summary>

Classes $y \in \{0, 1\}$ with $p(\mathbf x \mid y)$ fixed, $p(y = 1) = 0.5$ and $q(y = 1) = 0.9$. Covariate weighting with $w(\mathbf x) = q(\mathbf x)/p(\mathbf x)$ reweights inputs but, at each $\mathbf x$, keeps the source labels' conditional $p(y \mid \mathbf x)$, so a flexible model still learns $p(y \mid \mathbf x)$, not $q(y \mid \mathbf x)$. The Bayes classifier for $q$ shifts its threshold towards class 0's side, which weighting by $\mathbf x$ alone cannot do. The covariate-shift assumption $q(y \mid \mathbf x) = p(y \mid \mathbf x)$ is false here.
</details>

<details><summary>12</summary>

Group A (90% of data): feature $s$ equals the label. Group B (10%): $s$ is the opposite of the label, and a noisy core feature is right 85% of the time in both groups. Predicting with $s$ has average accuracy $0.9$ and accuracy 0 on B. Predicting with the core feature has accuracy 0.85 everywhere: lower average, worst-group 0.85. Any blend that leans on $s$ enough to beat 0.85 on average must be below 50% on B.
</details>

<details><summary>13</summary>

The proposal is the training distribution, fixed by how the data were collected, and the weights must serve every hypothesis at once, not one integrand $\ell$. So we pay the variance $\mathbb E_p[w^2]$ for whatever $p$ we were given. If we can collect data, choosing $p$ to cover $q$ (active learning, targeted collection) is far better than reweighting.
</details>

<details><summary>14</summary>

With features $(x, x^2)$ the logistic model can represent the true log-ratio of two Gaussians exactly (it is quadratic in $x$), so estimated weights are close to the true ones; expect test MSE near 0.16–0.17 and a Kish $n_{\text{eff}}$ near 90. With only the feature $x$ the log-ratio is misspecified (the variances differ) and the weights are worse in the tails.
</details>
