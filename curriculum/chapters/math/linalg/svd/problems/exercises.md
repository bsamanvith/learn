# Exercises C12: The singular value decomposition

🟢 warm-up · 🟡 core · 🔴 stretch · 🟣 proof · 🔁 callback · 💻 code. Solutions at the bottom.

---

### C12.1 🟢 By hand
Find the SVD of $\begin{pmatrix} 1 & 1 \\ 0 & 0 \end{pmatrix}$ and of $\begin{pmatrix} 0 & 2 \\ 0 & 0 \\ 0 & 0\end{pmatrix}$.

### C12.2 🟢 Read it off
$A = U\Sigma V^\top$ with $\Sigma = \operatorname{diag}(4, 1, 0)$ ($3\times3$). Give $\operatorname{rank}A$, $\lVert A\rVert_2$, $\lVert A\rVert_F$, $\det A$, and a basis of $N(A)$ in terms of the columns of $V$.

### C12.3 🟢 Eigenvalues versus singular values
For $\begin{pmatrix} 1 & 10 \\ 0 & 1\end{pmatrix}$, compute the eigenvalues and the singular values. Which ones describe how much the matrix can stretch a vector?

### C12.4 🟡 $AA^\top$ too
Show that $AA^\top\mathbf u_i = \sigma_i^2\mathbf u_i$, so the left singular vectors are eigenvectors of $AA^\top$. Why do $A^\top A$ and $AA^\top$ have the same nonzero eigenvalues even when they are different sizes?

### C12.5 🟡 Best rank one
Find the best rank-one approximation of $\begin{pmatrix} 3 & 1 \\ 1 & 3 \\ 0 & 0\end{pmatrix}$ and the error in both norms.

### C12.6 🟡 Pseudo-inverse properties
Prove from the SVD that $AA^+A = A$, $A^+AA^+ = A^+$, and that $AA^+$ and $A^+A$ are symmetric. (These four Penrose conditions characterise $A^+$.)

### C12.7 🟡 Condition number of $A^\top A$
Show $\kappa(A^\top A) = \kappa(A)^2$ for square invertible $A$, where $\kappa = \sigma_{\max}/\sigma_{\min}$. Why does that make the normal equations a bad algorithm?

### C12.8 🟡 Rank one plus noise
$A = 10\,\mathbf u\mathbf v^\top + E$ with unit $\mathbf u, \mathbf v$ and $\lVert E\rVert_2 = 0.3$. Use Weyl's inequality to bound $\sigma_1(A)$ and $\sigma_2(A)$.

### C12.9 🔴 Procrustes
Show that the orthogonal $Q$ minimising $\lVert QA - B\rVert_F$ is $Q = UV^\top$, where $BA^\top = U\Sigma V^\top$. (Expand the square and maximise $\operatorname{tr}(Q^\top BA^\top)$.)

### C12.10 🔴 Nuclear norm
The nuclear norm is $\lVert A\rVert_* = \sum_i\sigma_i$. Show $\lVert A\rVert_2 \le \lVert A\rVert_F \le \lVert A\rVert_* \le \sqrt r\,\lVert A\rVert_F$.

### C12.11 🟣 Eckart–Young by hand in 2-D
Prove directly that the closest rank-one matrix to $\operatorname{diag}(\sigma_1, \sigma_2)$ with $\sigma_1 \ge \sigma_2 \ge 0$ in Frobenius norm is $\operatorname{diag}(\sigma_1, 0)$, by parametrising rank-one matrices as $\mathbf a\mathbf b^\top$.

### C12.12 🟣 Minimum norm
Prove that the minimum-norm least-squares solution is the unique least-squares solution in the row space $C(A^\top)$.

### C12.13 🟣 Singular values of a product
Prove $\sigma_i(AB) \le \lVert A\rVert_2\,\sigma_i(B)$. (Use $\sigma_i(M) = \min_{\operatorname{rank}C < i}\lVert M - C\rVert_2$.)

### C12.14 🔁 Least squares, revisited *(callback to C05)*
For $X$ with independent columns, show that $X^+ = (X^\top X)^{-1}X^\top$ and that the hat matrix is $P = XX^+ = U_rU_r^\top$. What are the leverages in terms of $U$?

### C12.15 💻 Compress a photo
Load a grayscale image as a matrix, compute its SVD, and plot $\sigma_i$ on a log scale. Reconstruct with $k = 5, 20, 50, 100$, and compare storage $k(m + n + 1)$ to $mn$. At what $k$ can you no longer see the difference?

## Solutions

<details><summary>C12.1</summary>

$A^\top A = \begin{pmatrix}1&1\\1&1\end{pmatrix}$: $\sigma_1 = \sqrt2$, $\mathbf v_1 = (1, 1)/\sqrt2$, $\mathbf u_1 = A\mathbf v_1/\sqrt2 = (1, 0)$; $\sigma_2 = 0$, $\mathbf v_2 = (1, -1)/\sqrt2$, $\mathbf u_2 = (0, 1)$. So $A = \sqrt2\,\mathbf e_1\,\frac{(1,1)}{\sqrt2}$.
Second: $\sigma_1 = 2$, $\mathbf v_1 = \mathbf e_2$, $\mathbf u_1 = \mathbf e_1 \in \mathbb R^3$; everything else is zero, so $V = \begin{pmatrix} 0 & 1 \\ 1 & 0\end{pmatrix}$ and $U = I_3$.
</details>

<details><summary>C12.2</summary>

Rank 2, $\lVert A\rVert_2 = 4$, $\lVert A\rVert_F = \sqrt{17}$, $\det A = 0$ (a zero singular value), and $N(A) = \operatorname{span}(\mathbf v_3)$.
</details>

<details><summary>C12.3</summary>

Eigenvalues $1, 1$ (triangular). $A^\top A = \begin{pmatrix} 1 & 10 \\ 10 & 101\end{pmatrix}$, trace $102$, det $1$: $\sigma^2 = 51 \pm\sqrt{2600}$, so $\sigma \approx 10.099$ and $0.099$ (product $1 = |\det A|$).
The singular values: $A$ stretches $\mathbf v_1$ by about 10. The eigenvalues only describe vectors that stay on their line.
</details>

<details><summary>C12.4</summary>

$AA^\top\mathbf u_i = AA^\top A\mathbf v_i/\sigma_i = A(\sigma_i^2\mathbf v_i)/\sigma_i = \sigma_i^2\mathbf u_i$. Both are $V\Sigma^\top\Sigma V^\top$ and $U\Sigma\Sigma^\top U^\top$, whose diagonal middles share the nonzero entries $\sigma_i^2$ and differ only in the number of zeros. (Also exercise C11.8: $AB$ and $BA$.)
</details>

<details><summary>C12.5</summary>

$A^\top A = \begin{pmatrix} 10 & 6 \\ 6 & 10\end{pmatrix}$: $\sigma_1 = 4$ with $\mathbf v_1 = (1, 1)/\sqrt2$, $\sigma_2 = 2$. $\mathbf u_1 = A\mathbf v_1/4 = (1, 1, 0)/\sqrt2$.
$A_1 = 4\mathbf u_1\mathbf v_1^\top = \begin{pmatrix} 2 & 2 \\ 2 & 2 \\ 0 & 0\end{pmatrix}$. Error $2$ in both norms.
</details>

<details><summary>C12.6</summary>

With the reduced SVD, $AA^+A = U_r\Sigma_rV_r^\top V_r\Sigma_r^{-1}U_r^\top U_r\Sigma_rV_r^\top = U_r\Sigma_r\Sigma_r^{-1}\Sigma_rV_r^\top = A$, using $V_r^\top V_r = U_r^\top U_r = I_r$. Similarly for $A^+AA^+$. $AA^+ = U_rU_r^\top$ and $A^+A = V_rV_r^\top$ are symmetric.
</details>

<details><summary>C12.7</summary>

$A^\top A = V\Sigma^2V^\top$ has singular values $\sigma_i^2$, so $\kappa(A^\top A) = \sigma_1^2/\sigma_n^2 = \kappa(A)^2$. A solve loses about $\log_{10}\kappa$ digits, so forming $A^\top A$ doubles the loss; QR or the SVD works with $A$ itself.
</details>

<details><summary>C12.8</summary>

$10\mathbf u\mathbf v^\top$ has singular values $10, 0, \dots$. Weyl: $|\sigma_i(A) - \sigma_i(10\mathbf u\mathbf v^\top)| \le 0.3$. So $9.7 \le \sigma_1(A) \le 10.3$ and $\sigma_2(A) \le 0.3$. A clear gap: the rank-one signal is detectable, which is the idea behind spectral methods for denoising and community detection.
</details>

<details><summary>C12.9</summary>

$\lVert QA - B\rVert_F^2 = \lVert A\rVert_F^2 + \lVert B\rVert_F^2 - 2\operatorname{tr}(A^\top Q^\top B)$, and $\operatorname{tr}(A^\top Q^\top B) = \operatorname{tr}(Q^\top BA^\top) = \operatorname{tr}(Q^\top U\Sigma V^\top) = \operatorname{tr}(\Sigma\,V^\top Q^\top U)$.
$Z = V^\top Q^\top U$ is orthogonal, so $|z_{ii}| \le 1$ and the trace is $\sum\sigma_iz_{ii} \le \sum\sigma_i$, with equality at $Z = I$, i.e. $Q = UV^\top$.
</details>

<details><summary>C12.10</summary>

$\sigma_1^2 \le \sum\sigma_i^2 \le (\sum\sigma_i)^2$ since all terms are nonnegative, and $\sum_{i\le r}\sigma_i \le \sqrt r\sqrt{\sum\sigma_i^2}$ by Cauchy–Schwarz.
</details>

<details><summary>C12.11</summary>

$\lVert D - \mathbf a\mathbf b^\top\rVert_F^2 = \lVert D\rVert_F^2 - 2\mathbf a^\top D\mathbf b + \lVert\mathbf a\rVert^2\lVert\mathbf b\rVert^2$. Fix unit directions $\hat{\mathbf a}, \hat{\mathbf b}$ and optimise the scale $t = \lVert\mathbf a\rVert\lVert\mathbf b\rVert$: the minimum over $t$ is $\lVert D\rVert_F^2 - (\hat{\mathbf a}^\top D\hat{\mathbf b})^2$.
And $|\hat{\mathbf a}^\top D\hat{\mathbf b}| \le \lVert D\hat{\mathbf b}\rVert \le \sigma_1$, with equality at $\hat{\mathbf a} = \hat{\mathbf b} = \mathbf e_1$. So the minimum is $\sigma_1^2 + \sigma_2^2 - \sigma_1^2 = \sigma_2^2$ at $\operatorname{diag}(\sigma_1, 0)$.
</details>

<details><summary>C12.12</summary>

All least-squares solutions are $\mathbf x_0 + N(A)$ (they share the fit $A\mathbf x = P\mathbf b$). Split $\mathbf x_0 = \mathbf p + \mathbf n$ with $\mathbf p \in C(A^\top)$, $\mathbf n \in N(A)$, orthogonal complements. Then every solution is $\mathbf p + \mathbf n'$ with $\lVert\mathbf p + \mathbf n'\rVert^2 = \lVert\mathbf p\rVert^2 + \lVert\mathbf n'\rVert^2$, minimised uniquely at $\mathbf n' = \mathbf 0$. So the minimiser is the one solution in the row space, and Theorem 7 shows it is $A^+\mathbf b$.
</details>

<details><summary>C12.13</summary>

Let $C = B_{i-1}$, the best rank-$(i-1)$ approximation of $B$. Then $AC$ has rank $< i$, so $\sigma_i(AB) \le \lVert AB - AC\rVert_2 \le \lVert A\rVert_2\lVert B - C\rVert_2 = \lVert A\rVert_2\,\sigma_i(B)$.
</details>

<details><summary>C12.14</summary>

$X = U_r\Sigma_rV_r^\top$ with $r = d$ and $V_r$ square orthogonal. $(X^\top X)^{-1}X^\top = V\Sigma_r^{-2}V^\top V\Sigma_rU_r^\top = V\Sigma_r^{-1}U_r^\top = X^+$.
$P = XX^+ = U_rU_r^\top$, so the leverage $h_{ii} = \sum_j u_{ij}^2$ is the squared length of row $i$ of $U_r$. That makes $0 \le h_{ii} \le 1$ and $\sum h_{ii} = d$ immediate. Compare <a href="/math/linalg/least-squares-projection/">C05</a>, Theorem 5.
</details>

<details><summary>C12.15</summary>

```python
import numpy as np
from PIL import Image
A = np.asarray(Image.open("photo.jpg").convert("L"), dtype=float) / 255
U, s, Vt = np.linalg.svd(A, full_matrices=False)
Ak = lambda k: (U[:, :k] * s[:k]) @ Vt[:k]
```

Natural photos have singular values that decay roughly like a power law, so $k \approx 50$ of a $512\times512$ image usually looks right, at about a fifth of the storage. Sharp edges at angles cost many terms; smooth regions and rectangles cost few.
</details>
