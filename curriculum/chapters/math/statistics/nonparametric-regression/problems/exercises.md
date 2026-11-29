# Exercises — Nonparametric regression

🟢 warm-up · 🟡 core · 🔴 stretch · 🟣 proof · 🔁 callback · 💻 code. Solutions at the bottom.

---

### NR.1 🟢 A kernel average by hand
Data $(x, y)$: $(0, 1), (1, 3), (2, 2), (3, 5)$. With the uniform kernel $K(u) = \frac12\mathbf 1\{\lvert u\rvert \le 1\}$ and $h = 1$, compute $\hat m_{\mathrm{NW}}(1.5)$ and $\hat m_{\mathrm{NW}}(0)$.

### NR.2 🟢 Local linear by hand
Same data and kernel. Compute $\hat m_{\mathrm{LL}}(0)$ by fitting a line to the points with $\lvert x_i\rvert \le 1$. Compare with NR.1.

### NR.3 🟢 Degrees of freedom of least squares
Show that for least squares on $p$ basis functions, $\operatorname{tr}S = p$. What are the degrees of freedom of the sample mean, viewed as a smoother?

### NR.4 🟡 Local linear weights
Derive $\hat m_{\mathrm{LL}}(x) = \sum_iw_iy_i$ with $w_i \propto K_h(x - x_i)(s_2 - (x_i - x)s_1)$. Show that $\sum_iw_i = 1$ and $\sum_iw_i(x_i - x) = 0$, and deduce that local linear regression is exact for linear $m$.

### NR.5 🟡 Design bias
For Nadaraya–Watson with random design density $p$, show that the leading bias is $\frac{h^2}{2}\sigma_K^2\big(m'' + 2m'p'/p\big)$.

### NR.6 🟡 Leave-one-out identity
Prove $y_i - \hat m_{-i}(x_i) = (y_i - \hat y_i)/(1 - S_{ii})$ for any smoother defined by (weighted, penalised) least squares.

### NR.7 🟣 Natural cubic splines minimise curvature
Let $\tilde g$ be the natural cubic spline interpolating $g$ at $a < x_1 < \dots < x_n < b$. With $h = g - \tilde g$, show $\int_a^b\tilde g''h'' = 0$ by integrating by parts on each interval, and deduce $\int g''^2 \ge \int\tilde g''^2$.

### NR.8 🟡 Shrinkage and df
In the Reinsch form $S_\lambda = (I + \lambda\mathcal K)^{-1}$ with eigenvalues $d_k$ of $\mathcal K$, show $\operatorname{df}(\lambda) = \sum_k1/(1 + \lambda d_k)$, that it decreases in $\lambda$, and that it tends to 2 as $\lambda \to \infty$.

### NR.9 🟡 Optimal bandwidth
Minimise $\frac{h^4}{4}\sigma_K^4A + \frac{\sigma^2R(K)B}{nh}$ in $h$, where $A = \int m''^2p$ and $B$ is the length of the interval. Give $h^*$ and the error rate.

### NR.10 🔁 Variance where data are sparse
In the hook's setting with $x$ uniform, what is the variance of a local linear fit at an interior point with $n = 200$, $h = 0.05$, $\sigma = 0.5$, Gaussian kernel? How would it change if the design density at that point were $0.25$ instead of 1?

### NR.11 🟡 Backfitting is Gauss–Seidel
Show that the fixed points of backfitting with smoothers $S_1, \dots, S_d$ solve the block system with rows $g_j + S_j\sum_{k \ne j}g_k = S_j(\boldsymbol y - \hat\alpha)$. For two linear least-squares smoothers (single features, centred), show that backfitting converges to the multiple regression fit, and that the error contracts by $\rho^2$ per sweep, where $\rho$ is the correlation of the features.

### NR.12 🔴 Equivalent kernel
For equally spaced data on the whole line and the continuous analogue of the smoothing spline, the fit is $\hat g = (1 + \lambda' \partial^4)^{-1}y$ in Fourier terms. Show the transfer function is $1/(1 + \lambda'\omega^4)$, and that its inverse Fourier transform has scale $\lambda'^{1/4}$. (The full calculation gives Silverman's kernel.)

### NR.13 🔴 The curse, for regression
Using $\mathrm{error} \propto n^{-4/(4 + d)}$, how many times more data does a full $d$-dimensional smoother need than a one-dimensional one to halve its error, for $d = 1, 4, 10$?

### NR.14 💻 Simulate
Run `sims/nonparametric_regression.py`. Check the fitted rate against $-0.8$, and change the noise level $\sigma$ to see how the CV-chosen $h$ moves.

---

## Solutions

<details><summary>NR.1</summary>

At 1.5 the window $[0.5, 2.5]$ holds $x = 1, 2$: $\hat m = (3 + 2)/2 = 2.5$. At 0 the window $[-1, 1]$ holds $x = 0, 1$: $\hat m = (1 + 3)/2 = 2$.
</details>

<details><summary>NR.2</summary>

The line through $(0, 1)$ and $(1, 3)$ is $1 + 2x$, so $\hat m_{\mathrm{LL}}(0) = 1$. Nadaraya–Watson gave 2: it averages the rising values on the right only, the boundary bias.
</details>

<details><summary>NR.3</summary>

$S = \boldsymbol X(\boldsymbol X^\top\boldsymbol X)^{-1}\boldsymbol X^\top$ and $\operatorname{tr}S = \operatorname{tr}((\boldsymbol X^\top\boldsymbol X)^{-1}\boldsymbol X^\top\boldsymbol X) = p$. The sample mean is $S = \frac1n\boldsymbol 1\boldsymbol 1^\top$, with trace 1.
</details>

<details><summary>NR.4</summary>

The normal equations at $x$ are $\begin{pmatrix}s_0 & s_1\\ s_1 & s_2\end{pmatrix}\binom ab = \binom{\sum K_iy_i}{\sum K_i(x_i - x)y_i}$, so $\hat a = \sum_iK_i(s_2 - (x_i - x)s_1)y_i/(s_0s_2 - s_1^2)$.
Then $\sum w_i = (s_0s_2 - s_1^2)/(s_0s_2 - s_1^2) = 1$ and $\sum w_i(x_i - x) = (s_1s_2 - s_2s_1)/(\cdot) = 0$. If $m(t) = c + d(t - x)$, $\mathbb E\hat m = c\sum w_i + d\sum w_i(x_i - x) = c = m(x)$.
</details>

<details><summary>NR.5</summary>

Numerator over $n$: $\mathbb E[K_h(x - X)m(X)] = \int K(u)(mp)(x - hu)\,du = mp + \frac{h^2}{2}\sigma_K^2(mp)'' + o(h^2)$; denominator: $p + \frac{h^2}{2}\sigma_K^2p''$. The ratio is
$m + \frac{h^2}{2}\sigma_K^2\frac{(mp)'' - mp''}{p} = m + \frac{h^2}{2}\sigma_K^2\big(m'' + 2m'p'/p\big)$.
</details>

<details><summary>NR.6</summary>

Let $\tilde y$ equal $y$ except $\tilde y_i = \hat m_{-i}(x_i)$. The fit to $\tilde y$ is still $\hat m_{-i}$, because the extra point lies on it and adds zero loss while every other fit has loss at least as large. So $\hat m_{-i}(x_i) = \sum_jS_{ij}\tilde y_j = \hat y_i - S_{ii}y_i + S_{ii}\hat m_{-i}(x_i)$. Rearranging: $y_i - \hat m_{-i}(x_i) = (y_i - \hat y_i)/(1 - S_{ii})$.
</details>

<details><summary>NR.7</summary>

$h(x_i) = 0$ for all $i$. On $[x_i, x_{i + 1}]$, $\int\tilde g''h'' = [\tilde g''h'] - \int\tilde g'''h' = [\tilde g''h'] - \tilde g'''_i[h]_{x_i}^{x_{i + 1}}$, since $\tilde g'''$ is constant there, and $[h] = 0$. The boundary terms telescope (as $\tilde g''$ is continuous) to $\tilde g''(b)h'(b) - \tilde g''(a)h'(a)$, which vanish because $\tilde g'' = 0$ outside $[x_1, x_n]$. So $\int g''^2 = \int\tilde g''^2 + \int h''^2 \ge \int\tilde g''^2$, with equality iff $h'' = 0$, i.e. $h$ linear and zero at two points, so $h = 0$.
</details>

<details><summary>NR.8</summary>

$S_\lambda$ has eigenvalues $1/(1 + \lambda d_k)$, and the trace is their sum. Each term decreases in $\lambda$. As $\lambda \to \infty$ the terms with $d_k > 0$ vanish and the two with $d_k = 0$ (constants and lines) remain.
</details>

<details><summary>NR.9</summary>

Setting the derivative to zero: $h^3\sigma_K^4A = \sigma^2R(K)B/(nh^2)$, so $h^* = \big(\sigma^2R(K)B/(\sigma_K^4An)\big)^{1/5} \propto n^{-1/5}$, and the error is $\frac54$ times the variance term, of order $n^{-4/5}$.
</details>

<details><summary>NR.10</summary>

$\sigma^2R(K)/(nhp) = 0.25 \times 0.282/(200 \times 0.05 \times 1) = 0.0071$ (sd 0.084). With $p = 0.25$ it is four times larger, 0.028 (sd 0.17): a quarter as many points in the window.
</details>

<details><summary>NR.11</summary>

At a fixed point, $g_j = S_j(\boldsymbol y - \hat\alpha - \sum_{k \ne j}g_k)$, which rearranges to the stated row. With $S_j = \boldsymbol x_j\boldsymbol x_j^\top/\lVert \boldsymbol x_j\rVert^2$ (centred), the fixed point satisfies the normal equations of the two-variable regression. Each sweep regresses the current residual on $x_1$ then $x_2$; the remaining error in the coefficient of $x_1$ is multiplied by $\rho$ (projecting onto $x_2$) and again by $\rho$ (projecting back), so by $\rho^2$ per sweep.
</details>

<details><summary>NR.12</summary>

The continuous criterion $\int(y - g)^2 + \lambda'\int g''^2$ has Euler–Lagrange equation $g + \lambda'g'''' = y$; in Fourier terms $(1 + \lambda'\omega^4)\hat g = \hat y$. The transfer function depends on $\omega$ only through $\lambda'^{1/4}\omega$, so its inverse transform is $\lambda'^{-1/4}\kappa(t/\lambda'^{1/4})$: a kernel with bandwidth $\lambda'^{1/4}$.
</details>

<details><summary>NR.13</summary>

Halving error multiplies $n$ by $2^{(4 + d)/4}$: $2^{1.25} = 2.4$ for $d = 1$, $2^2 = 4$ for $d = 4$, $2^{3.5} = 11.3$ for $d = 10$. The base sample size needed is also far larger in high dimension.
</details>

<details><summary>NR.14</summary>

The script reports best errors 0.044, 0.012, 0.0039, 0.0013 for $n = 100, 400, 1600, 6400$, a fitted rate of $n^{-0.85}$ (theory $-0.8$) and $h \propto n^{-0.22}$ (theory $-0.2$). Larger $\sigma$ moves the CV choice of $h$ up: more noise needs more averaging.
</details>
