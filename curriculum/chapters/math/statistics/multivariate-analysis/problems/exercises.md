# Exercises — Multivariate analysis

🟢 warm-up · 🟡 core · 🔴 stretch · 🟣 proof · 🔁 callback · 💻 code. Solutions at the bottom.

---

### MV.1 🟢 Mahalanobis by hand
With $\Sigma = \begin{pmatrix}4 & 0\\ 0 & 1\end{pmatrix}$, compute the Mahalanobis distances of $(2, 0)$ and $(0, 2)$ from 0. Which is more unusual?

### MV.2 🟢 Correlated case
With unit variances and correlation $\rho$, show $d^2((t, -t), 0) = 2t^2/(1 - \rho)$ and $d^2((t, t), 0) = 2t^2/(1 + \rho)$. Evaluate at $\rho = 0.9$, $t = 1$.

### MV.3 🟢 The F conversion
$p = 4$, $n = 40$, $T^2 = 14$. Compute the $F$ statistic and its degrees of freedom.

### MV.4 🟡 Wishart mean
If $W \sim W_p(\Sigma, m)$, show $\mathbb EW = m\Sigma$, and that $a^\top Wa/a^\top\Sigma a \sim \chi^2_m$ for fixed $a \ne 0$.

### MV.5 🟡 Union–intersection
Prove $\max_{a \ne 0}t(a)^2 = n(\bar x - \mu_0)^\top S^{-1}(\bar x - \mu_0)$, and find the maximising $a$.

### MV.6 🟡 Invariance
Show that $T^2$ is unchanged when every observation is replaced by $Ax_i + b$ (and $\mu_0$ by $A\mu_0 + b$) for invertible $A$.

### MV.7 🟡 Simultaneous intervals
Using MV.5, give intervals for $a^\top\mu$ that hold for all $a$ simultaneously with probability $1 - \alpha$.

### MV.8 🟡 Two groups in MANOVA
With $g = 2$ groups, show that $W^{-1}B$ has one nonzero eigenvalue and that Wilks' lambda is a monotone function of the two-sample $T^2$.

### MV.9 🟡 CCA by hand
$x, y$ scalars with correlation $r$. What are the canonical correlations? Now $x \in \mathbb R^2$ with $\Sigma_{xx} = I$, $y$ scalar with variance 1 and $\Sigma_{xy} = (0.3, 0.4)^\top$. Find $\rho_1$ and the weight vector $a$.

### MV.10 🔁 Multiple correlation
Show that when $q = 1$, $\rho_1^2 = \Sigma_{yx}\Sigma_{xx}^{-1}\Sigma_{xy}/\Sigma_{yy}$, the population $R^2$ of regressing $y$ on $x$.

### MV.11 🔴 Noise CCA
With $x$ and $y$ independent, $p = q$, and $n = p + q$, show the sample first canonical correlation is 1. (Hint: there is a nonzero pair $(a, b)$ with $\boldsymbol Xa = \boldsymbol Yb$ when the $n \times (p + q)$ matrix $[\boldsymbol X, -\boldsymbol Y]$ has a null space after centring.)

### MV.12 🔴 Marchenko–Pastur edges
Using $\mathbb E\operatorname{tr}S = p$ and $\mathbb E\operatorname{tr}S^2 \approx p(1 + p/n)$ for $\Sigma = I$, show the eigenvalues of $S$ have average 1 and variance about $p/n$. Compare with the MP law's variance $\gamma$.

### MV.13 🟡 Outliers
For 3-dimensional Gaussian data, what Mahalanobis distance corresponds to a 1-in-1000 tail? Why is it a bad idea to compute $\Sigma$ from the same data when outliers are present?

### MV.14 💻 Simulate
Run `sims/multivariate_analysis.py`. Change $\rho$ to $-0.9$ in the hook. What happens to Hotelling's power, and why?

---

## Solutions

<details><summary>MV.1</summary>

$d((2, 0)) = \sqrt{4/4} = 1$; $d((0, 2)) = \sqrt{4/1} = 2$. The second is more unusual: the second variable has a quarter of the variance.
</details>

<details><summary>MV.2</summary>

$\Sigma^{-1} = \frac{1}{1 - \rho^2}\begin{pmatrix}1 & -\rho\\ -\rho & 1\end{pmatrix}$. For $(t, -t)$: $\frac{2t^2 + 2\rho t^2}{1 - \rho^2} = \frac{2t^2}{1 - \rho}$; for $(t, t)$: $\frac{2t^2}{1 + \rho}$. At $\rho = 0.9$, $t = 1$: 20 and 1.05.
</details>

<details><summary>MV.3</summary>

$F = \frac{36}{4 \times 39} \times 14 = 3.23$ on $(4, 36)$ degrees of freedom ($p \approx 0.023$).
</details>

<details><summary>MV.4</summary>

$\mathbb E\sum z_iz_i^\top = m\Sigma$. $a^\top Wa = \sum(a^\top z_i)^2$ with $a^\top z_i \sim N(0, a^\top\Sigma a)$ iid, so dividing by $a^\top\Sigma a$ gives $\chi^2_m$.
</details>

<details><summary>MV.5</summary>

$t(a)^2 = n(a^\top v)^2/(a^\top Sa)$ with $v = \bar x - \mu_0$. Put $c = S^{1/2}a$: $(a^\top v)^2 = (c^\top S^{-1/2}v)^2 \le \lVert c\rVert^2\,v^\top S^{-1}v$ by Cauchy–Schwarz, with equality at $c \propto S^{-1/2}v$, i.e. $a \propto S^{-1}v$.
</details>

<details><summary>MV.6</summary>

$\bar x \mapsto A\bar x + b$, $S \mapsto ASA^\top$, so $v \mapsto Av$ and $v^\top A^\top(ASA^\top)^{-1}Av = v^\top S^{-1}v$.
</details>

<details><summary>MV.7</summary>

$P(\max_at(a)^2 \le c) = 1 - \alpha$ with $c = \frac{p(n - 1)}{n - p}F_{p, n - p; 1 - \alpha}$. So $a^\top\bar x \pm \sqrt{c\,a^\top Sa/n}$ for all $a$ at once.
</details>

<details><summary>MV.8</summary>

$B = \frac{n_1n_2}{n_1 + n_2}dd^\top$ with $d = \bar x_1 - \bar x_2$ has rank 1, so $W^{-1}B$ has one nonzero eigenvalue $\lambda = \frac{n_1n_2}{n_1 + n_2}d^\top W^{-1}d = T^2/(n_1 + n_2 - 2)$. Then $\Lambda = 1/(1 + \lambda)$, decreasing in $T^2$.
</details>

<details><summary>MV.9</summary>

Scalars: $\lvert r\rvert$. Second case: $K = \Sigma_{xy} = (0.3, 0.4)^\top$, a column with singular value $0.5$; $\rho_1 = 0.5$ and $a \propto (0.3, 0.4)$, i.e. $(0.6, 0.8)$.
</details>

<details><summary>MV.10</summary>

With $q = 1$, $K = \Sigma_{xx}^{-1/2}\Sigma_{xy}/\sqrt{\Sigma_{yy}}$ is a vector; its only singular value is its norm, whose square is $\Sigma_{yx}\Sigma_{xx}^{-1}\Sigma_{xy}/\Sigma_{yy}$, the explained fraction of the variance of $y$.
</details>

<details><summary>MV.11</summary>

After centring, the columns of $\boldsymbol X$ and $\boldsymbol Y$ lie in the $(n - 1)$-dimensional space orthogonal to $\boldsymbol 1$, and there are $p + q = n > n - 1$ of them, so they are linearly dependent: $\boldsymbol Xa = \boldsymbol Yb$ for some $(a, b) \ne 0$, and generically both sides are nonzero. Those two combinations are identical, with sample correlation 1.
</details>

<details><summary>MV.12</summary>

Mean eigenvalue $= \operatorname{tr}S/p \approx 1$; mean squared eigenvalue $\approx 1 + p/n$; variance $\approx p/n = \gamma$, which is the variance of the Marchenko–Pastur law.
</details>

<details><summary>MV.13</summary>

$d^2 = \chi^2_{3; 0.999} = 16.27$, so $d = 4.03$. Outliers inflate $S$ in their own direction, which shrinks their own Mahalanobis distance (masking). Use a robust covariance such as the minimum covariance determinant.
</details>

<details><summary>MV.14</summary>

With $\rho = -0.9$, the difference $(0.3, -0.3)$ lies along the long axis: $\delta^\top\Sigma^{-1}\delta = 2 \times 0.09/1.9 = 0.095$, so Hotelling's power drops to about 0.16, worse than one t-test (0.21). Multivariate tests gain only when the difference points where the data vary little.
</details>
