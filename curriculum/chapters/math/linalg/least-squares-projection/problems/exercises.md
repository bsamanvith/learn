# Exercises C05: Least squares is a projection

🟢 warm-up · 🟡 core · 🔴 stretch · 🟣 proof · 🔁 callback · 💻 code. Solutions at the bottom.

---

### C05.1 🟢 By hand
Fit $\hat y = b + wx$ to $(0, 1), (1, 3), (2, 2)$ by solving the normal equations. Then check $\sum_i r_i = 0$ and $\sum_i x_i r_i = 0$.

### C05.2 🟢 Through the origin
Fit $\hat y = wx$ (no intercept) to the same three points. Is $\sum_i r_i$ still zero? Which condition still holds?

### C05.3 🟢 Project onto a line
Project $\mathbf y = (3, 1, 2)$ onto the line spanned by $\mathbf a = (1, 1, 0)$. Give $\hat{\mathbf y}$, the residual, and the projection matrix $P = \mathbf a\mathbf a^\top / \mathbf a^\top\mathbf a$.

### C05.4 🟡 Orthogonal columns decouple
The columns of $X$ are orthogonal ($\mathbf x_{:j}\cdot\mathbf x_{:k} = 0$ for $j \ne k$). Show that $X^\top X$ is diagonal and that $w_j^* = \mathbf x_{:j}\cdot\mathbf y / \lVert\mathbf x_{:j}\rVert^2$. What happens to $w_1^*$ when you delete column 2?

### C05.5 🟡 Centring doesn't change the fit
Show that replacing the column $\mathbf x$ by $\mathbf x - \bar x\mathbf 1$ leaves $C(X)$, and so $\hat{\mathbf y}$, unchanged when $X$ also has a column of ones. What does change?

### C05.6 🟡 Leverages
For $\hat y = b + wx$, show $h_{ii} = \frac1n + \frac{(x_i - \bar x)^2}{\sum_k (x_k - \bar x)^2}$. Which example has the most leverage, and what is the smallest possible leverage?

### C05.7 🟡 The residual is a projection too
Show that $I - P$ is symmetric and idempotent, that $(I - P)X = 0$, and that $\text{SSE} = \mathbf y^\top(I - P)\mathbf y$.

### C05.8 🟡 Negative $R^2$
Find data and a model without an intercept for which $1 - \text{SSE}/\text{SST} < 0$. Explain geometrically why this can't happen with an intercept.

### C05.9 🔴 Add one feature
$X_2 = (X_1 \mid \mathbf z)$. Let $\mathbf r_1$ be the residual of $\mathbf y$ on $X_1$ and $\tilde{\mathbf z}$ the residual of $\mathbf z$ on $X_1$. Show that $\text{SSE}_1 - \text{SSE}_2 = (\tilde{\mathbf z}\cdot\mathbf r_1)^2 / \lVert\tilde{\mathbf z}\rVert^2$. When is the drop zero? (This is the Frisch–Waugh–Lovell idea.)

### C05.10 🔴 Minimum norm
$X$ has dependent columns. Show that among all minimisers $\mathbf w^* + N(X)$, exactly one lies in the row space $C(X^\top)$, and that it has the smallest norm.

### C05.11 🟣 Symmetric and idempotent is enough
Prove: if $P^\top = P$ and $P^2 = P$, then for every $\mathbf y$, $P\mathbf y$ is the nearest point of $C(P)$ to $\mathbf y$.

### C05.12 🟣 Projections shrink
Prove $\lVert P\mathbf y\rVert \le \lVert\mathbf y\rVert$ for an orthogonal projection, with equality iff $\mathbf y \in C(P)$. Show the eigenvalues of $P$ are all 0 or 1.

### C05.13 🔁 Back to the gradient *(callback to C04)*
Starting from $\nabla J = \frac2n X^\top(X\mathbf w - \mathbf y)$, show that the gradient at any $\mathbf w$ is $-\frac2n X^\top\mathbf r$, which is zero exactly when the residual is perpendicular to the column space.

### C05.14 💻 Three solvers
Write a function fitting least squares by (a) the normal equations, (b) QR, (c) `numpy.linalg.lstsq`. On polynomial features $1, t, \dots, t^{11}$ for 50 points in $[0, 1]$, compare how well each recovers known weights. Relate the gap to $\kappa(X)$ and $\kappa(X^\top X)$.

## Solutions

<details><summary>C05.1</summary>

$X^\top X = \begin{pmatrix} 3 & 3 \\ 3 & 5 \end{pmatrix}$, $X^\top\mathbf y = (6, 7)$. So $3b + 3w = 6$ and $3b + 5w = 7$, giving $w = 0.5$ and $b = 1.5$.
Fitted values $(1.5, 2, 2.5)$, residuals $(-0.5, 1, -0.5)$. Sum $0$; $\sum x_i r_i = 0 + 1 - 1 = 0$ ✓.
</details>

<details><summary>C05.2</summary>

$w = \mathbf x\cdot\mathbf y / \mathbf x\cdot\mathbf x = (0 + 3 + 4)/5 = 1.4$. Residuals $(1, 1.6, -0.8)$, which sum to $1.8 \ne 0$:
$\mathbf 1$ is no longer a column, so nothing forces it. Only $\mathbf x\cdot\mathbf r = 0 + 1.6 - 1.6 = 0$ still holds.
</details>

<details><summary>C05.3</summary>

$\mathbf a\cdot\mathbf y = 4$, $\mathbf a\cdot\mathbf a = 2$, so $\hat{\mathbf y} = 2\mathbf a = (2, 2, 0)$ and $\mathbf r = (1, -1, 2)$, with $\mathbf a\cdot\mathbf r = 0$ ✓.
$P = \frac12\begin{pmatrix} 1 & 1 & 0 \\ 1 & 1 & 0 \\ 0 & 0 & 0 \end{pmatrix}$, which has trace 1 = rank.
</details>

<details><summary>C05.4</summary>

$(X^\top X)_{jk} = \mathbf x_{:j}\cdot\mathbf x_{:k}$, which is zero off the diagonal. The normal equations become $\lVert\mathbf x_{:j}\rVert^2 w_j = \mathbf x_{:j}\cdot\mathbf y$ separately for each $j$.
Deleting column 2 leaves every other equation unchanged, so $w_1^*$ doesn't move. With correlated columns it would.
</details>

<details><summary>C05.5</summary>

$\mathbf x - \bar x\mathbf 1$ is a combination of $\mathbf 1$ and $\mathbf x$, and $\mathbf x = (\mathbf x - \bar x\mathbf 1) + \bar x\mathbf 1$, so both sets of columns span the same space.
The projection depends only on the space. What changes is the *names*: the intercept becomes $\bar y$ instead of $\bar y - \hat w\bar x$, while the slope is unchanged.
</details>

<details><summary>C05.6</summary>

Use the orthogonal columns $\mathbf 1$ and $\tilde{\mathbf x} = \mathbf x - \bar x\mathbf 1$ (same column space, C05.5). By C05.4, $P = \frac{\mathbf 1\mathbf 1^\top}{n} + \frac{\tilde{\mathbf x}\tilde{\mathbf x}^\top}{\lVert\tilde{\mathbf x}\rVert^2}$, whose diagonal is the formula.
The example farthest from $\bar x$ has the most leverage. The minimum is $1/n$, at $x_i = \bar x$.
</details>

<details><summary>C05.7</summary>

$(I-P)^\top = I - P^\top = I - P$, and $(I-P)^2 = I - 2P + P^2 = I - P$. $(I-P)X = X - X(X^\top X)^{-1}X^\top X = 0$.
$\text{SSE} = \lVert(I-P)\mathbf y\rVert^2 = \mathbf y^\top(I-P)^\top(I-P)\mathbf y = \mathbf y^\top(I-P)\mathbf y$.
</details>

<details><summary>C05.8</summary>

$x = (1, 2)$, $y = (2, 1)$, model $\hat y = wx$: $w = 4/5$, $\hat{\mathbf y} = (0.8, 1.6)$, $\text{SSE} = 1.44 + 0.36 = 1.8$, while $\text{SST} = 0.5$. So $1 - \text{SSE}/\text{SST} = -2.6$.
With an intercept, the constant fit $\bar y\mathbf 1$ is in the column space, so the nearest point is at least as close as it: $\text{SSE} \le \text{SST}$.
</details>

<details><summary>C05.9</summary>

$C(X_2) = C(X_1) \oplus \operatorname{span}(\tilde{\mathbf z})$, an orthogonal sum because $\tilde{\mathbf z} \perp C(X_1)$. So $P_2 = P_1 + \tilde{\mathbf z}\tilde{\mathbf z}^\top / \lVert\tilde{\mathbf z}\rVert^2$ and
$\text{SSE}_1 - \text{SSE}_2 = \mathbf y^\top(P_2 - P_1)\mathbf y = (\tilde{\mathbf z}\cdot\mathbf y)^2/\lVert\tilde{\mathbf z}\rVert^2$. Since $\tilde{\mathbf z} \perp C(X_1)$, $\tilde{\mathbf z}\cdot\mathbf y = \tilde{\mathbf z}\cdot\mathbf r_1$.
The drop is zero when the new feature's unexplained part is uncorrelated with the old residual.
</details>

<details><summary>C05.10</summary>

$\mathbb R^d = C(X^\top) \oplus N(X)$, so any minimiser splits as $\mathbf w = \mathbf w_{\text{row}} + \mathbf w_{\text{null}}$, and $\mathbf w_{\text{row}}$ is the same for all of them (they differ by null vectors).
By Pythagoras $\lVert\mathbf w\rVert^2 = \lVert\mathbf w_{\text{row}}\rVert^2 + \lVert\mathbf w_{\text{null}}\rVert^2$, which is smallest when $\mathbf w_{\text{null}} = \mathbf 0$. Two row-space minimisers would differ by a vector in $C(X^\top) \cap N(X) = \{\mathbf 0\}$.
</details>

<details><summary>C05.11</summary>

$P\mathbf y \in C(P)$, and for any $P\mathbf v \in C(P)$: $(\mathbf y - P\mathbf y)\cdot P\mathbf v = \mathbf y^\top(I - P)^\top P\mathbf v = \mathbf y^\top(P - P^2)\mathbf v = 0$.
So the residual is perpendicular to $C(P)$, and Theorem 1 of the text says $P\mathbf y$ is the nearest point.
</details>

<details><summary>C05.12</summary>

$\lVert\mathbf y\rVert^2 = \lVert P\mathbf y\rVert^2 + \lVert(I-P)\mathbf y\rVert^2 \ge \lVert P\mathbf y\rVert^2$, with equality iff $(I-P)\mathbf y = \mathbf 0$, that is $\mathbf y = P\mathbf y \in C(P)$.
If $P\mathbf v = \lambda\mathbf v$ with $\mathbf v \ne \mathbf 0$, then $\lambda\mathbf v = P^2\mathbf v = \lambda^2\mathbf v$, so $\lambda \in \{0, 1\}$.
</details>

<details><summary>C05.13</summary>

$X\mathbf w - \mathbf y = -\mathbf r$, so $\nabla J = -\frac2n X^\top\mathbf r$. Its entries are $-\frac2n\,\mathbf x_{:j}\cdot\mathbf r$, which all vanish iff $\mathbf r \perp$ every column, iff $\mathbf r \perp C(X)$.
</details>

<details><summary>C05.14</summary>

See `sims/least_squares.py`. With $\kappa(X) \approx 10^8$, $\kappa(X^\top X) \approx 10^{16}$ is at the limit of double precision, so the normal equations recover the weights to only one or two digits, while QR and `lstsq` get about nine.
The error of a stable solver grows like $\kappa(X)\,\varepsilon$, and the normal equations like $\kappa(X)^2\varepsilon$, with $\varepsilon \approx 10^{-16}$.
</details>
