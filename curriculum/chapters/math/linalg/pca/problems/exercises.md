# Exercises C12: Principal component analysis

🟢 warm-up · 🟡 core · 🔴 stretch · 🟣 proof · 🔁 callback · 💻 code. Solutions at the bottom.

---

### PCA.1 🟢 By hand
Points $(2, 0), (-2, 0), (0, 1), (0, -1)$. Find the covariance, both principal directions, and the fraction of variance PC1 keeps.

### PCA.2 🟢 Uncentred
Add $(10, 10)$ to every point of PCA.1 and compute the top eigenvector of $\frac1nX^\top X$ without centring. What does it point at?

### PCA.3 🟢 Read the scree
A dataset in $\mathbb R^6$ has covariance eigenvalues $40, 25, 5, 1, 0.5, 0.5$. How many components keep at least 90% of the variance? What is the mean squared error with that many?

### PCA.4 🟡 Variance of a projection
Prove $\operatorname{Var}(\mathbf w^\top\mathbf x) = \mathbf w^\top\Sigma\mathbf w$ for a random vector $\mathbf x$ with covariance $\Sigma$, and conclude that $\Sigma \succeq 0$.

### PCA.5 🟡 Lagrange multipliers
Derive Theorem 1 by maximising $\mathbf w^\top S\mathbf w$ subject to $\mathbf w^\top\mathbf w = 1$ with a Lagrange multiplier. Which stationary point is the maximum, and what are the others?

### PCA.6 🟡 Whitening
Show that $\mathbf y = \Lambda^{-1/2}Q^\top(\mathbf x - \bar{\mathbf x})$ has sample covariance $I$. Is the whitening transform unique?

### PCA.7 🟡 Scores from the Gram matrix
With $n \ll d$ (say 100 images of a million pixels), show that the scores can be found from the $n\times n$ matrix $XX^\top$, and explain why this is cheaper.

### PCA.8 🟡 Standardise or not?
Give a dataset where PCA on the covariance and PCA on the correlation matrix give different first components, and say which you'd use and why.

### PCA.9 🔴 One more point
A new point equal to the mean is added to the data. What happens to $S$, the eigenvalues and the directions? What if a point far from the mean along $\mathbf q_d$ is added?

### PCA.10 🔴 PPCA posterior
In the PPCA model, show that $\mathbb E[\mathbf z \mid \mathbf x] = (W^\top W + \sigma^2I)^{-1}W^\top(\mathbf x - \boldsymbol\mu)$, and that as $\sigma^2 \to 0$ with $W = W_k\Lambda_k^{1/2}$ this gives the PCA scores divided by $\sqrt{\lambda_j}$.

### PCA.11 🟣 Ky Fan
Prove Theorem 3's key step: if $c_1, \dots, c_d \in [0, 1]$ with $\sum c_j = k$ and $\lambda_1 \ge \dots \ge \lambda_d$, then $\sum\lambda_jc_j \le \lambda_1 + \dots + \lambda_k$.

### PCA.12 🟣 Uncorrelated scores
Prove that for any orthogonal $Q$, the scores $XQ$ are uncorrelated iff the columns of $Q$ are eigenvectors of $S$.

### PCA.13 🟣 Linear autoencoder
Show that minimising $\sum_i\lVert\mathbf x_i - DE\mathbf x_i\rVert^2$ over $D \in \mathbb R^{d\times k}$, $E \in \mathbb R^{k\times d}$ gives $DE = W_kW_k^\top$ (when $\lambda_k > \lambda_{k+1}$). (Hint: $DEX^\top$ has rank $\le k$; use Eckart–Young.)

### PCA.14 🔁 Least squares versus PCA *(callback to C05)*
For 2-D data, regression of $y$ on $x$ minimises vertical squared distances, and PC1 minimises perpendicular squared distances. Find exactly when they give the same line, and draw both for a round cloud.

### PCA.15 💻 Eigenfaces or digits
Run PCA on the scikit-learn digits dataset ($8\times8$ images). Plot the scree, the first eight principal directions as images, and the 2-D scores coloured by digit. How many components keep 90% of the variance?

## Solutions

<details><summary>PCA.1</summary>

Mean $\mathbf 0$. $S = \frac14\operatorname{diag}(8, 2) = \operatorname{diag}(2, 0.5)$. PC1 $= \mathbf e_1$ with $\lambda_1 = 2$, PC2 $= \mathbf e_2$ with $\lambda_2 = 0.5$. PC1 keeps $2/2.5 = 80\%$.
</details>

<details><summary>PCA.2</summary>

$\frac1nX^\top X = S + \bar{\mathbf x}\bar{\mathbf x}^\top = \begin{pmatrix} 102 & 100 \\ 100 & 100.5\end{pmatrix}$. The top eigenvector is about $(0.710, 0.704)$: almost exactly the mean's direction $(1, 1)/\sqrt2$. Not centring finds the mean, not the spread.
</details>

<details><summary>PCA.3</summary>

Total $72$. Cumulative: $40/72 = 55.6\%$, $65/72 = 90.3\%$. So $k = 2$, with mean squared error $5 + 1 + 0.5 + 0.5 = 7$.
</details>

<details><summary>PCA.4</summary>

$\operatorname{Var}(\mathbf w^\top\mathbf x) = \mathbb E[(\mathbf w^\top(\mathbf x - \boldsymbol\mu))^2] = \mathbb E[\mathbf w^\top(\mathbf x - \boldsymbol\mu)(\mathbf x - \boldsymbol\mu)^\top\mathbf w] = \mathbf w^\top\Sigma\mathbf w$ by linearity of expectation. A variance is $\ge 0$, so $\mathbf w^\top\Sigma\mathbf w \ge 0$ for all $\mathbf w$.
</details>

<details><summary>PCA.5</summary>

$\mathcal L = \mathbf w^\top S\mathbf w - \mu(\mathbf w^\top\mathbf w - 1)$, $\nabla_{\mathbf w}\mathcal L = 2S\mathbf w - 2\mu\mathbf w = \mathbf 0$: stationary points are unit eigenvectors, with objective value $\mathbf w^\top S\mathbf w = \mu$, the eigenvalue. The maximum is at $\mathbf q_1$; $\mathbf q_d$ is the minimum and the others are saddles on the sphere (when the eigenvalues are distinct).
</details>

<details><summary>PCA.6</summary>

$\operatorname{Cov}(\mathbf y) = \Lambda^{-1/2}Q^\top SQ\Lambda^{-1/2} = \Lambda^{-1/2}\Lambda\Lambda^{-1/2} = I$ (needs all $\lambda_j > 0$). Not unique: $R\mathbf y$ for any orthogonal $R$ is also white. $R = Q$ gives the symmetric ("ZCA") whitening $S^{-1/2}$, which stays closest to the original coordinates.
</details>

<details><summary>PCA.7</summary>

$XX^\top = U\Sigma\Sigma^\top U^\top$, so its eigenvectors give $U$ and its eigenvalues $\sigma_i^2$; the scores are $U\Sigma$ and the directions $V = X^\top U\Sigma^{-1}$ (for $\sigma_i > 0$). It costs $O(n^2d)$ to form and $O(n^3)$ to diagonalise, instead of $O(nd^2 + d^3)$: for $n = 100$, $d = 10^6$ that's the difference between instant and impossible. This is how "eigenfaces" were computed.
</details>

<details><summary>PCA.8</summary>

Income in dollars (variance $\sim10^8$) and age in years (variance $\sim10^2$): covariance PCA gives PC1 ≈ income alone. The correlation matrix gives both equal weight, so PC1 reflects their correlation. Use correlation when units are arbitrary relative to each other; covariance when the features share a unit and their raw variances are meaningful (pixel intensities, the same quantity at many sensors).
</details>

<details><summary>PCA.9</summary>

A point at the mean leaves the mean unchanged and scales $S$ by $n/(n+1)$: all eigenvalues shrink by that factor, the directions don't change. A far point $\bar{\mathbf x} + c\,\mathbf q_d$ adds about $c^2/(n+1)$ to the variance along $\mathbf q_d$ (and shifts the mean slightly); if $c^2/(n+1)$ exceeds $\lambda_1 - \lambda_d$, that direction becomes PC1. One outlier can capture a component: PCA is not robust.
</details>

<details><summary>PCA.10</summary>

$(\mathbf z, \mathbf x)$ is jointly Gaussian with $\operatorname{Cov}(\mathbf z, \mathbf x) = W^\top$ and $\operatorname{Cov}(\mathbf x) = C = WW^\top + \sigma^2I$, so $\mathbb E[\mathbf z \mid \mathbf x] = W^\top C^{-1}(\mathbf x - \boldsymbol\mu)$. The push-through identity $W^\top(WW^\top + \sigma^2I)^{-1} = (W^\top W + \sigma^2I)^{-1}W^\top$ gives the stated form.
At $\sigma^2 = 0$ with $W = W_k\Lambda_k^{1/2}$: $(\Lambda_k)^{-1}\Lambda_k^{1/2}W_k^\top(\mathbf x - \boldsymbol\mu) = \Lambda_k^{-1/2}W_k^\top(\mathbf x - \boldsymbol\mu)$, the scores over $\sqrt{\lambda_j}$.
</details>

<details><summary>PCA.11</summary>

$\sum_j\lambda_jc_j - \sum_{j\le k}\lambda_j = \sum_{j>k}\lambda_jc_j - \sum_{j\le k}\lambda_j(1 - c_j) \le \lambda_k\sum_{j>k}c_j - \lambda_k\sum_{j\le k}(1 - c_j) = \lambda_k\Big(\sum_jc_j - k\Big) = 0$,
using $\lambda_j \le \lambda_k$ for $j > k$, $\lambda_j \ge \lambda_k$ for $j \le k$, and $c_j \in [0, 1]$.
</details>

<details><summary>PCA.12</summary>

The scores' covariance is $Q^\top SQ$. It is diagonal, $= D$, iff $SQ = QD$, iff each column of $Q$ is an eigenvector of $S$.
</details>

<details><summary>PCA.13</summary>

The objective is $\lVert X^\top - DEX^\top\rVert_F^2$ (columns are data points), and $DEX^\top$ has rank $\le k$. By Eckart–Young the minimum over all rank-$\le k$ matrices is attained at $W_kW_k^\top X^\top$, and $D = W_k$, $E = W_k^\top$ achieve it. If $\lambda_k > \lambda_{k+1}$ the best rank-$k$ approximation is unique, so $DEX^\top = W_kW_k^\top X^\top$; with $X$ of full column rank this forces $DE = W_kW_k^\top$, though $D$ and $E$ individually are only fixed up to $D \to DG$, $E \to G^{-1}E$.
</details>

<details><summary>PCA.14</summary>

Regression slope $= s_{xy}/s_{xx}$; PC1 slope $= (s_{yy} - s_{xx} + \sqrt{(s_{yy} - s_{xx})^2 + 4s_{xy}^2})/(2s_{xy})$. They agree iff $s_{xy} = 0$ and $s_{xx} > s_{yy}$ (both horizontal), or the data are exactly collinear ($s_{xy}^2 = s_{xx}s_{yy}$). Otherwise the regression line is flatter than PC1 (regression to the mean). For a round cloud the regression slope is $\approx 0$ while PC1 is undetermined.
</details>

<details><summary>PCA.15</summary>

```python
from sklearn.datasets import load_digits
import numpy as np
X = load_digits().data; Xc = X - X.mean(0)
U, s, Vt = np.linalg.svd(Xc, full_matrices=False)
frac = np.cumsum(s**2) / (s**2).sum(); k90 = np.searchsorted(frac, 0.9) + 1
```

Roughly 20 of the 64 components keep 90% (the simulation-style check is the `k90` line). The 2-D scores already separate 0, 4, 6 and 7 from the rest; the first directions look like blurry strokes.
</details>
