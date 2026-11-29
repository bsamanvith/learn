# Exercises — Density estimation

🟢 warm-up · 🟡 core · 🔴 stretch · 🟣 proof · 🔁 callback · 💻 code. Solutions at the bottom.

---

### DE.1 🟢 A histogram by hand
Data: 0.2, 0.5, 0.9, 1.1, 1.3, 1.4, 2.7. With bins of width 1 starting at 0, compute $\hat f$ on each bin and check that it integrates to 1.

### DE.2 🟢 Kernel constants
Compute $\sigma_K^2$ and $R(K)$ for the Gaussian, uniform on $[-1, 1]$ ($K = \frac12$) and Epanechnikov kernels.

### DE.3 🟢 A kernel estimate is a density
Show that $\hat f_h \ge 0$ and $\int\hat f_h = 1$ whenever $K$ is a density.

### DE.4 🟢 Rule of thumb
Compute the normal-reference bandwidth for $n = 1000$ observations with sample sd 1, and for $n = 32{,}000$.

### DE.5 🟡 Bias
Derive $\mathbb E\hat f_h(x) = f(x) + \frac{h^2}{2}\sigma_K^2f''(x) + o(h^2)$, stating the assumptions on $f$ and $K$.

### DE.6 🟡 Variance
Derive $\operatorname{Var}\hat f_h(x) = f(x)R(K)/(nh) + o(1/(nh))$.

### DE.7 🟡 Optimal bandwidth
Minimise the AMISE to find $h^*$ and $\mathrm{AMISE}(h^*)$. Show that at the optimum the integrated variance is four times the integrated squared bias.

### DE.8 🟡 Normal reference
Show that $R(f'') = 3/(8\sqrt\pi\sigma^5)$ for $f = N(\mu, \sigma^2)$, and deduce $h^* = (4/3)^{1/5}\sigma n^{-1/5} \approx 1.06\sigma n^{-1/5}$ for a Gaussian kernel.

### DE.9 🟡 Histogram AMISE
Show that the histogram's integrated variance is about $1/(nb)$ and its integrated squared bias about $b^2R(f')/12$, and find the optimal $b$.

### DE.10 🟣 LSCV is unbiased
Show that $\mathbb E\,\mathrm{LSCV}(h) = \mathrm{MISE}(h) - \int f^2$, using $\mathbb E\hat f_{h, -i}(X_i) = \mathbb E\int\hat f_{h}^{(n - 1)}f$.

### DE.11 🟣 Dimension
For a $d$-dimensional product kernel with a common bandwidth, find the orders of bias and variance, and derive the rate $n^{-4/(d + 4)}$.

### DE.12 🔴 Boundary bias
For $f$ the $\mathrm{Exp}(1)$ density and a symmetric kernel, show that $\mathbb E\hat f_h(0) \to f(0)/2$ as $h \to 0$. How does reflection about 0 fix this?

### DE.13 🔁 Tweedie
[Empirical Bayes](/math/statistics/empirical-bayes/) uses $x + \sigma^2(\log\hat f)'(x)$. Why does that need a smoother estimate of $f$ than plotting does?

### DE.14 💻 Rates
Simulate MISE for the kernel estimate and the histogram at their best smoothing for $n = 100, 400, 1600, 6400$ from a mixture, and fit the
rates on a log–log scale.

---

## Solutions

<details><summary>DE.1</summary>

Counts 3, 3, 1 in $[0, 1)$, $[1, 2)$, $[2, 3)$; $\hat f = 3/7, 3/7, 1/7$, and $(3 + 3 + 1)/7 = 1$.
</details>

<details><summary>DE.2</summary>

Gaussian: $\sigma_K^2 = 1$, $R(K) = 1/(2\sqrt\pi) = 0.282$. Uniform: $1/3$, $1/2$. Epanechnikov: $1/5$, $3/5$.
</details>

<details><summary>DE.3</summary>

Each term is non-negative, and $\int\frac1hK((x - X_i)/h)\,dx = \int K(u)\,du = 1$; averaging over $i$ keeps both properties.
</details>

<details><summary>DE.4</summary>

$1.06 \times 1000^{-1/5} = 0.266$; with 32 times more data it halves, to 0.133.
</details>

<details><summary>DE.5</summary>

Assume $f''$ continuous at $x$, $K$ symmetric with finite $\sigma_K^2$. $\mathbb E\hat f_h(x) = \int K(u)f(x - hu)\,du = \int K(u)\big(f(x) - huf'(x) + \frac{h^2u^2}{2}f''(x) + o(h^2)\big)\,du$, and
$\int uK = 0$, $\int u^2K = \sigma_K^2$.
</details>

<details><summary>DE.6</summary>

$\operatorname{Var}\hat f_h(x) = \frac1n\big(\mathbb E[h^{-2}K^2((x - X)/h)] - (\mathbb E\hat f_h(x))^2\big)$. The first term is $\frac{1}{h}\int K^2(u)f(x - hu)\,du = \frac{f(x)R(K)}{h} + o(1/h)$; the second is $O(1)$.
</details>

<details><summary>DE.7</summary>

Setting the derivative of $R(K)/(nh) + h^4\sigma_K^4R(f'')/4$ to zero gives $h^{*5} = R(K)/(\sigma_K^4R(f'')n)$. Then $h^{*4}\sigma_K^4R(f'')/4 = R(K)/(4nh^*)$: the variance term $R(K)/(nh^*)$ is
four times the bias term, and the sum is $\frac54R(K)/(nh^*) = \frac54(\sigma_KR(K))^{4/5}R(f'')^{1/5}n^{-4/5}$.
</details>

<details><summary>DE.8</summary>

For the standard normal, $\varphi''(x) = (x^2 - 1)\varphi(x)$ and $\int(x^2 - 1)^2\varphi^2 = \frac{3}{8\sqrt\pi}$ (use $\varphi^2 = \varphi_{1/\sqrt2}/(2\sqrt\pi)$ and moments of $N(0, \frac12)$). Scaling by $\sigma$ multiplies by $\sigma^{-5}$.
Then $h^{*5} = \frac{1}{2\sqrt\pi}\cdot\frac{8\sqrt\pi\sigma^5}{3n} = \frac43\sigma^5/n$.
</details>

<details><summary>DE.9</summary>

In a bin with probability $p_j \approx bf(x)$, $\operatorname{Var}\hat f = p_j(1 - p_j)/(nb^2) \approx f(x)/(nb)$; integrating gives $1/(nb)$. The bias at $x$ is about $f'(x)(c_j - x)$ with $c_j$ the
bin centre, and averaging $(c_j - x)^2$ over a bin gives $b^2/12$. Minimising $1/(nb) + b^2R(f')/12$: $b^* = (6/(R(f')n))^{1/3}$.
</details>

<details><summary>DE.10</summary>

$\mathbb E\,\hat f_{h, -i}(X_i) = \mathbb E\int\hat f_{h}^{(n - 1)}(x)f(x)\,dx$, the cross term for a sample of $n - 1$. So $\mathbb E\,\mathrm{LSCV} = \mathbb E\int\hat f_h^2 - 2\mathbb E\int\hat f_hf$ up to the
difference between $n$ and $n - 1$, which is $\mathrm{MISE} - \int f^2$.
</details>

<details><summary>DE.11</summary>

Bias: $\frac{h^2}{2}\sigma_K^2\nabla^2f(x)$, still $O(h^2)$. Variance: $f(x)R(K)^d/(nh^d)$. AMISE $\asymp h^4 + 1/(nh^d)$ is minimised at $h \asymp n^{-1/(d + 4)}$, giving $n^{-4/(d + 4)}$.
</details>

<details><summary>DE.12</summary>

$\mathbb E\hat f_h(0) = \int K(u)f(-hu)\,du = \int_{-\infty}^0K(u)f(-hu)\,du \to f(0)\int_{-\infty}^0K = f(0)/2$, since $f = 0$ on negatives. Reflection adds the bumps at $-X_i$:
$\hat f(x) + \hat f(-x)$ for $x \ge 0$, which restores the lost mass; the bias at 0 becomes $O(h)$ from the slope $f'(0)$ (better boundary kernels reach $O(h^2)$).
</details>

<details><summary>DE.13</summary>

The formula uses the derivative of $\log\hat f$, and derivatives amplify noise: the variance of $\hat f'_h$ is of order $1/(nh^3)$, so the optimal $h$ for the
derivative is larger than for $f$ itself.
</details>

<details><summary>DE.14</summary>

`sims/density_estimation.py`: best MISE 0.0088, 0.0032, 0.0011, 0.00038 for the kernel estimate (rate $n^{-0.76}$) and 0.020, 0.0084, 0.0034, 0.0014 for the histogram
($n^{-0.65}$); theory $-0.8$ and $-2/3$.
</details>
