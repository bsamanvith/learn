# Exercises — High-dimensional statistics

🟢 warm-up · 🟡 core · 🔴 stretch · 🟣 proof · 🔁 callback · 💻 code. Solutions at the bottom.

---

### HD.1 🟢 Least squares fails
Show that if $d > n$, the least-squares problem $\min_b\lVert y - Xb\rVert^2$ has infinitely many solutions, and that $\beta + \Delta$ fits as well as $\beta$ for every
$\Delta$ in the null space of $X$.

### HD.2 🟢 The size of the noise
If $Z_1, \dots, Z_d$ are $N(0, 1)$ (not necessarily independent), show $\mathbb E\max_j Z_j \le \sqrt{2\log d}$.

### HD.3 🟢 Marchenko–Pastur edges
For $\gamma = p/n = 0.25$, $1$ and $4$, give the edges of the Marchenko–Pastur law and the fraction of zero eigenvalues of $S$.

### HD.4 🟡 The basic inequality
Derive the basic inequality of §7 from the optimality of $\hat\beta$.

### HD.5 🟡 The cone
Show that on the event $\lVert X^\top\varepsilon\rVert_\infty/n \le \lambda/2$ the lasso error satisfies $\lVert\Delta_{S^c}\rVert_1 \le 3\lVert\Delta_S\rVert_1$, and that
then $\lVert\Delta\rVert_1 \le 4\sqrt s\lVert\Delta\rVert_2$.

### HD.6 🟡 Orthogonal design
If $X^\top X/n = I$ (so $d \le n$), show that the lasso is soft thresholding of $X^\top y/n$ at $\lambda$, and compute its squared error exactly in terms of $\beta$,
$\lambda$ and the noise.

### HD.7 🟡 Prediction error without RE
Show that, on the same event, $\frac1n\lVert X\Delta\rVert_2^2 \le 3\lambda\lVert\beta\rVert_1$ without any condition on $X$ (the "slow rate").

### HD.8 🟡 BBP numbers
With $p = 300$ and $n = 1000$, find the threshold, and the predicted top eigenvalue and overlap for $\theta = 1$ and $\theta = 3$.

### HD.9 🟣 A net argument
Show that a $\frac14$-net $\mathcal N$ of the unit sphere in $\mathbb R^p$ with $\lvert\mathcal N\rvert \le 9^p$ exists, and that for symmetric $A$,
$\lVert A\rVert_{\text{op}} \le 2\max_{u \in \mathcal N}\lvert u^\top Au\rvert$.

### HD.10 🟣 Fano for the Gaussian mean
Use Fano's method to show that estimating $\theta \in \mathbb R^d$ from $X \sim N(\theta, \frac{\sigma^2}nI_d)$ has minimax squared-error risk at least $c\sigma^2d/n$.

### HD.11 🔁 Why not ridge?
Compute the risk of ridge regression for an $s$-sparse $\beta$ with orthogonal design and $d = n$, and compare its best value with the lasso's $s\log d/n$.

### HD.12 🔴 Support recovery needs more
Construct a design with $d = 3$, $s = 2$ satisfying RE in which the lasso with any $\lambda$ selects the wrong variable for large $n$ (an irrepresentability failure).

### HD.13 💻 Lasso rate
Reproduce the table in §4(a), and plot the error against $s\log d/n$ for several $s$ and $d$ on one set of axes.

### HD.14 💻 The spike
Simulate the spiked model with $p = 200$ and $\gamma = 0.5$, and plot the top eigenvalue and the overlap against $\theta$ with the BBP predictions.

---

## Solutions

<details><summary>HD.1</summary>

$X$ is $n \times d$ with $d > n$, so its null space has dimension at least $d - n > 0$. $X(\beta + \Delta) = X\beta$ for $\Delta$ in it, so both residuals agree; the
set of minimisers is an affine space of that dimension.
</details>

<details><summary>HD.2</summary>

For $t > 0$, $e^{t\mathbb E\max Z_j} \le \mathbb Ee^{t\max Z_j} \le \sum_j\mathbb Ee^{tZ_j} = de^{t^2/2}$ by Jensen. So $\mathbb E\max Z_j \le \frac{\log d}t + \frac t2$;
take $t = \sqrt{2\log d}$.
</details>

<details><summary>HD.3</summary>

$\gamma = 0.25$: $[0.25, 2.25]$, no zeros. $\gamma = 1$: $[0, 4]$, no exact zeros but a density blowing up at 0. $\gamma = 4$: the nonzero eigenvalues lie in
$[1, 9]$, and a fraction $1 - 1/\gamma = 0.75$ of the $p$ eigenvalues are 0, since $S$ has rank $n$.
</details>

<details><summary>HD.4</summary>

$\frac1{2n}\lVert y - X\hat\beta\rVert^2 + \lambda\lVert\hat\beta\rVert_1 \le \frac1{2n}\lVert y - X\beta\rVert^2 + \lambda\lVert\beta\rVert_1$. Substitute
$y - X\hat\beta = \varepsilon - X\Delta$ and expand: $\frac1{2n}\lVert X\Delta\rVert^2 - \frac1n\varepsilon^\top X\Delta \le \lambda(\lVert\beta\rVert_1 - \lVert\hat\beta\rVert_1)$.
</details>

<details><summary>HD.5</summary>

From the displayed inequality, $0 \le 3\lVert\Delta_S\rVert_1 - \lVert\Delta_{S^c}\rVert_1$. Then $\lVert\Delta\rVert_1 \le 4\lVert\Delta_S\rVert_1 \le 4\sqrt s\lVert\Delta_S\rVert_2 \le 4\sqrt s\lVert\Delta\rVert_2$
by Cauchy–Schwarz on $s$ coordinates.
</details>

<details><summary>HD.6</summary>

The objective separates: $\frac12\lVert b - z\rVert^2 + \lambda\lVert b\rVert_1$ plus a constant, with $z = X^\top y/n = \beta + w$, $w \sim N(0, \sigma^2I/n)$. So
$\hat\beta_j = \operatorname{sign}(z_j)(\lvert z_j\rvert - \lambda)_+$ and the error is $\sum_j(\eta_\lambda(\beta_j + w_j) - \beta_j)^2$, which for $\lambda$ above all
$\lvert w_j\rvert$ and $\lvert\beta_j\rvert > 2\lambda$ is $\sum_{j \in S}(w_j - \lambda\operatorname{sign}\beta_j)^2 \approx s\lambda^2$.
</details>

<details><summary>HD.7</summary>

From the basic inequality, $\frac1{2n}\lVert X\Delta\rVert^2 \le \frac\lambda2\lVert\Delta\rVert_1 + \lambda(\lVert\beta\rVert_1 - \lVert\hat\beta\rVert_1)$, and
$\lVert\Delta\rVert_1 \le \lVert\beta\rVert_1 + \lVert\hat\beta\rVert_1$. So the right side is at most $\frac{3\lambda}2\lVert\beta\rVert_1 - \frac\lambda2\lVert\hat\beta\rVert_1 \le \frac{3\lambda}2\lVert\beta\rVert_1$.
</details>

<details><summary>HD.8</summary>

$\gamma = 0.3$, threshold $\sqrt{0.3} = 0.548$, edge $(1 + 0.548)^2 = 2.40$. $\theta = 1$: eigenvalue $2 \times 1.3 = 2.6$, overlap $0.7/1.3 = 0.54$. $\theta = 3$:
eigenvalue $4 \times 1.1 = 4.4$, overlap $(1 - 0.0333)/1.1 = 0.88$.
</details>

<details><summary>HD.9</summary>

A maximal $\frac14$-separated set is a $\frac14$-net; balls of radius $\frac18$ around its points are disjoint and lie in the ball of radius $\frac98$, so
$\lvert\mathcal N\rvert \le 9^p$. For the top eigenvector $u$ of $\lvert A\rvert$ pick $u_0 \in \mathcal N$ with $\lVert u - u_0\rVert \le \frac14$; then
$\lvert u^\top Au - u_0^\top Au_0\rvert \le \lvert(u - u_0)^\top A(u + u_0)\rvert \le \frac14\cdot2\lVert A\rVert$, so $\max_{\mathcal N}\lvert u_0^\top Au_0\rvert \ge \frac12\lVert A\rVert$.
</details>

<details><summary>HD.10</summary>

Take $\theta_j = \delta w_j$ with $w_j \in \{\pm1\}^d$ pairwise at Hamming distance at least $d/4$ (Gilbert–Varshamov: $M \ge e^{d/8}$). Then
$\lVert\theta_j - \theta_k\rVert^2 \ge \delta^2d$ and $\operatorname{KL} = \frac n{2\sigma^2}\lVert\theta_j - \theta_k\rVert^2 \le \frac{2n\delta^2d}{\sigma^2}$. Choose
$\delta^2 = \sigma^2/(64n)$, so KL $\le d/32 \le \frac14\log M$; Fano gives risk at least $c\,\delta^2d = c'\sigma^2d/n$.
</details>

<details><summary>HD.11</summary>

With orthogonal design, ridge is $z/(1 + \mu)$ with $z = \beta + w$. Its risk is $\frac{\mu^2\lVert\beta\rVert^2 + d\sigma^2/n}{(1 + \mu)^2}$, minimised at
$\mu = d\sigma^2/(n\lVert\beta\rVert^2)$ with value $\frac{\lVert\beta\rVert^2d\sigma^2/n}{\lVert\beta\rVert^2 + d\sigma^2/n}$. With $\lVert\beta\rVert^2 = s$ and $d = n$, $\sigma = 1$,
this is $s/(s + 1)$, nearly the risk of guessing 0, against the lasso's $s\log d/n$, tiny for large $n$. Ridge shrinks every coordinate equally and can't exploit sparsity.
</details>

<details><summary>HD.12</summary>

Let $x_1, x_2$ be independent $N(0, 1)$, $x_3 = a(x_1 + x_2) + \sqrt{1 - 2a^2}\,e$ with $a = 0.6$, and $\beta = (1, 1, 0)$, $S = \{1, 2\}$. Then $\Sigma_{SS} = I$,
$\Sigma_{3S} = (0.6, 0.6)$, and the irrepresentability quantity $\lVert\Sigma_{3S}\Sigma_{SS}^{-1}\operatorname{sign}\beta_S\rVert_\infty = 1.2 > 1$. Irrepresentability is
necessary for the lasso to recover the signed support (Zhao and Yu; Wainwright), so for no $\lambda$ does it do so with probability tending to 1. Concretely,
$\operatorname{cov}(x_3, y) = 1.2$ exceeds $\operatorname{cov}(x_j, y) = 1$, so the lasso path enters $x_3$ first. RE still holds: $\Sigma$ is positive definite because
$1 - 2a^2 = 0.28 > 0$.
</details>

<details><summary>HD.13</summary>

See `sims/high_dimensional.py`; the points fall on a line through the origin with slope about 9.
</details>

<details><summary>HD.14</summary>

See `sims/high_dimensional.py`, §5; the agreement improves as $p$ grows, and near the threshold finite-size effects of order $p^{-1/3}$ blur the transition.
</details>
