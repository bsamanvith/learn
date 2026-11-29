# Kernels and reproducing kernel Hilbert spaces

The tour asked which similarity functions are kernels, built the RKHS from them, and fitted data with kernel ridge regression. This text proves the main facts. Kernels are closed under sums and products, and Bochner's theorem characterises the translation-invariant ones. Every kernel has a unique RKHS (Moore–Aronszajn) and a feature map (Mercer). The representer theorem reduces learning to an $n\times n$ problem, and kernel ridge regression is the Gaussian-process posterior mean. Along the way it computes RKHS norms for the Brownian and Gaussian kernels, which is what "smoothness" means for a kernel method.

- **Kernels.** Positive semidefinite Gram matrices; closure rules; Bochner.
- **Feature maps.** $k(x, y) = \langle\varphi(x), \varphi(y)\rangle$, Mercer's expansion and random features.
- **The RKHS.** The reproducing property, continuity of evaluation, and the norm as a roughness penalty.
- **The representer theorem.** Minimisers are combinations of $k(x_i, \cdot)$.
- **Examples.** Linear, polynomial, Gaussian, Laplace, Brownian and the neural tangent kernel.

Every number is checked by [`sims/kernels.py`](/math/functional/kernels-and-rkhs/sims/kernels/).

Notation: $\mathcal X$ is the input set, $k : \mathcal X\times\mathcal X \to \mathbb R$ a symmetric function, $x_1, \dots, x_n$ data points with Gram matrix $K_{ij} = k(x_i, x_j)$, $k_x = k(x, \cdot)$ the kernel section at $x$, and $\mathcal H_k$ the RKHS with norm $\lVert\cdot\rVert_{\mathcal H}$. Background on Hilbert spaces is in <Ref to="math/functional/hilbert-spaces#riesz">Hilbert spaces</Ref>.

## 1. Hook: infinitely many features for the price of $n^2$

Linear models are easy to fit and to analyse, but most relationships are not linear. The classical fix is to map each input to features $\varphi(x)$ (powers, products, bumps) and fit a linear model in feature space. Two problems appear: the number of features explodes, and choosing them is guesswork. Kernel methods resolve both. Many algorithms (ridge regression, SVMs, PCA, Gaussian processes) touch the data only through inner products $\langle\varphi(x_i), \varphi(x_j)\rangle$. Replace those by a function $k(x_i, x_j)$, and you never need $\varphi$ at all. For the Gaussian kernel, $\varphi$ is infinite-dimensional, and the fit still costs one $n\times n$ solve. What makes this legitimate is a theory of Hilbert spaces of functions, developed by Aronszajn in 1950 and brought into machine learning by the support vector machine in the 1990s.

## 2. Intuition: similarity, smoothness and a prior

A kernel says how similar two inputs are, and the fitted function $f = \sum_i\alpha_ik(x_i, \cdot)$ is a weighted sum of bumps centred on the data. The shape of the bump fixes what functions you can build. Gaussian bumps are infinitely smooth, so every fit is. Laplace bumps $e^{-\lvert x - y\rvert/\ell}$ have a kink at the centre, so fits interpolate with corners. The length scale $\ell$ sets how far one data point's influence reaches.

The RKHS norm turns "smooth" into a number. A function built from a few wide bumps with small weights has small norm; a function that wiggles to pass through noisy points needs large, alternating weights and has large norm. Ridge regularisation $\lambda\lVert f\rVert_{\mathcal H}^2$ trades fit against this roughness.

There is a probabilistic reading too. A Gaussian process with covariance $k$ is a random function whose values at any points have covariance matrix $K$. That is why $K$ must be positive semidefinite: it is a covariance matrix. The kernel ridge regression fit is the posterior mean of that process given noisy observations. The RKHS is, roughly, the set of directions in which the process can be shifted, although its sample paths are rougher than RKHS functions: Brownian motion has covariance $\min(x, y)$, but its paths are nowhere differentiable, while the RKHS functions have a square-integrable derivative.

## 3. Definition

**Kernel.** A symmetric $k : \mathcal X\times\mathcal X \to \mathbb R$ is positive definite (a kernel) if $\sum_{i,j}c_ic_jk(x_i, x_j) \ge 0$ for all $n$, all $x_1, \dots, x_n \in \mathcal X$ and all $c \in \mathbb R^n$. Equivalently, every Gram matrix is positive semidefinite (<Ref to="math/linalg/spectral-theorem#positive-definite">positive definite matrices</Ref>).

**Feature map.** A map $\varphi : \mathcal X \to \mathcal F$ into a Hilbert space with $k(x, y) = \langle\varphi(x), \varphi(y)\rangle_{\mathcal F}$.

**Reproducing kernel Hilbert space.** A Hilbert space $\mathcal H$ of functions on $\mathcal X$ such that, for every $x$, $k_x \in \mathcal H$ and $f(x) = \langle f, k_x\rangle_{\mathcal H}$ for all $f \in \mathcal H$.

**Kernel ridge regression.** $\hat f = \arg\min_{f\in\mathcal H_k}\sum_{i=1}^n(f(x_i) - y_i)^2 + \lambda\lVert f\rVert_{\mathcal H}^2$.

**Common kernels.** Linear $x^\top y$; polynomial $(c + x^\top y)^p$; Gaussian (RBF) $e^{-\lVert x - y\rVert^2/2\ell^2}$; Laplace $e^{-\lVert x - y\rVert/\ell}$; Matérn; Brownian $\min(x, y)$ on $[0, \infty)$.

## 4. Worked examples

### (a) Which functions of $x - y$ are kernels?

On 40 equally spaced points in $[0, 4]$, the smallest Gram eigenvalue and the minimum of the Fourier transform $\hat k(\omega) = \int k(t)e^{-i\omega t}\,dt$:

| $k(t)$, $t = x - y$ | smallest Gram eigenvalue | Fourier transform | kernel? |
|---|---|---|---|
| $e^{-t^2}$ | $-2\times10^{-15}$ | $\sqrt\pi e^{-\omega^2/4} > 0$ | yes |
| $e^{-\lvert t\rvert}$ | $0.051$ | $2/(1 + \omega^2) > 0$ | yes |
| $1/(1 + t^2)$ | $5\times10^{-12}$ | $\pi e^{-\lvert\omega\rvert} > 0$ | yes |
| $\max(0, 1 - \lvert t\rvert)$ | $0.031$ | $\mathrm{sinc}^2 \ge 0$ | yes |
| $\cos t$ | $-7\times10^{-15}$ | two point masses | yes |
| $e^{-t^4}$ | $-1.45$ | min $-0.187$ at $\omega = 4.59$ | no |
| $\mathbf 1\{\lvert t\rvert < 1\}$ | $-3.42$ | $2\sin\omega/\omega$, min $-0.434$ | no |

The tiny negative eigenvalues for valid kernels are rounding: the Gaussian Gram matrix has eigenvalues down to $10^{-16}$ and below. The invalid ones have eigenvalues of order 1.

### (b) An explicit feature map

For $u, v \in \mathbb R^2$, $(u\cdot v + 1)^2 = \varphi(u)\cdot\varphi(v)$ with $\varphi(u) = (u_1^2, u_2^2, \sqrt2u_1u_2, \sqrt2u_1, \sqrt2u_2, 1)$; on random vectors both sides are $1.1377692426$. In general $(1 + u\cdot v)^p$ on $\mathbb R^d$ has $\binom{d + p}p$ monomial features, 176,851 for $d = 100$, $p = 3$, while the kernel costs $O(d)$.

### (c) Random Fourier features

The Gaussian kernel with $\ell = 1$ on $\mathbb R^5$ is $\mathbb E\,2\cos(\omega^\top x + b)\cos(\omega^\top y + b)$ with $\omega \sim \mathcal N(0, I)$, $b \sim U(0, 2\pi)$. Averaging over $D$ samples gives features $z(x) \in \mathbb R^D$ with $z(x)^\top z(y) \approx k(x, y)$. On 200 random points:

| $D$ | 10 | 100 | 1000 | 10,000 |
|---|---|---|---|---|
| mean $\lvert K - ZZ^\top\rvert$ | 0.240 | 0.075 | 0.025 | 0.008 |
| max $\lvert K - ZZ^\top\rvert$ | 1.33 | 0.37 | 0.15 | 0.04 |

The mean error falls like $1/\sqrt D$. With $D \ll n$, a linear model on $z(x)$ approximates kernel regression at cost $O(nD^2)$ instead of $O(n^3)$ (Rahimi and Recht, 2007).

### (d) Kernel ridge regression and its two knobs

Twenty-five points $x_i \sim U(0, 1)$, $y_i = \sin2\pi x_i + \frac12x_i + 0.2\varepsilon_i$. Gaussian kernel, RMS error of the fit against the true function on $[0, 1]$:

| $\ell$ \ $\lambda$ | $10^{-6}$ | $10^{-2}$ | $1$ |
|---|---|---|---|
| 0.02 | 1.195 | 0.497 | 0.413 |
| 0.1 | 13.801 | 0.215 | 0.180 |
| 0.5 | 0.122 | 0.153 | 0.395 |

At $\ell = 0.1$ and $\lambda = 10^{-6}$ the training error is small ($0.020$) but $\lVert f\rVert_{\mathcal H}^2 = 60{,}690$: the fit threads the noise with huge oscillations between data points. Raising $\lambda$ to $10^{-2}$ brings the norm to $4.2$ and the error to $0.215$. At $\ell = 0.02$ the bumps are narrower than the gaps between points, so the fit drops back towards 0 between them whatever $\lambda$ is. At $\ell = 0.5$ the kernel is so smooth that tiny $\lambda$ does no harm here: the Gram matrix's small eigenvalues are so small that even $\lambda = 10^{-6}$ suppresses them.

### (e) The representer theorem, numerically

With $\ell = 0.1$ and $\lambda = 10^{-2}$, minimise $\sum_i(f(x_i) - y_i)^2 + \lambda\lVert f\rVert^2$ over $f = \sum_j\beta_jk(z_j, \cdot)$, once with the 25 data points as centres and once with those plus 200 more on a grid. The minimum is $1.138806$ both times. Extra centres can't help, because the optimal $f$ already lies in the span of the data sections. The kernel ridge prediction at $\lambda = 0.04$ and the Gaussian-process posterior mean with noise variance $0.04$ agree exactly: they are the same formula.

### (f) The Brownian kernel interpolates linearly

With $k(x, y) = \min(x, y)$ on $[0, 1]$ and data $(0.2, 0.4)$, $(0.5, -0.2)$, $(0.7, 0.3)$, $(1, 0.1)$, the interpolant $f = \sum_i\alpha_ik_{x_i}$ with $K\alpha = y$ equals the piecewise linear interpolant through $(0, 0)$ and the data, to $10^{-15}$. Its RKHS norm is $\alpha^\top K\alpha = 3.3833$, and $\int_0^1f'^2\,dx = 3.3833$ too (§7 proves the identity).

### (g) Mercer spectra

The eigenvalues of $K/n$ approximate the Mercer eigenvalues of the integral operator. For 1000 uniform points on $[0, 1]$:

| kernel | $\lambda_1$ | $\lambda_5$ | $\lambda_{10}$ | $\lambda_{20}$ |
|---|---|---|---|---|
| Gaussian, $\ell = 0.1$ | 0.256 | 0.093 | $5.3\times10^{-3}$ | $2.3\times10^{-7}$ |
| Laplace, $\ell = 0.1$ | 0.197 | 0.069 | 0.021 | $5.4\times10^{-3}$ |
| $\min(x, y)$ | 0.412 | $5.1\times10^{-3}$ | $1.1\times10^{-3}$ | $2.7\times10^{-4}$ |

For $\min(x, y)$ the exact eigenvalues are $1/((k - \frac12)\pi)^2$: $0.405$, $5.0\times10^{-3}$, $1.12\times10^{-3}$, $2.66\times10^{-4}$. The Gaussian spectrum falls off a cliff once the eigenfunctions oscillate faster than $\ell$; the Laplace and Brownian spectra decay like $k^{-2}$. Fast decay means few effective features, smooth functions, and fast learning rates when the truth is smooth.

## 5. Faded example

Show that $k(x, y) = \min(x, y)$ is a kernel on $[0, 1]$ and find its feature map.

1. Write $\min(x, y) = \int_0^1\mathbf 1\{t < x\}\mathbf 1\{t < y\}\,dt$.
2. So $k(x, y) = \langle\varphi(x), \varphi(y)\rangle_{L^2(0, 1)}$ with $\varphi(x) = \mathbf 1_{[0, x)}$, a feature map into $L^2$.
3. Any function with a feature map is a kernel: $\sum c_ic_jk(x_i, x_j) = \lVert\sum c_i\varphi(x_i)\rVert^2 \ge 0$.
4. *Your turn:* for $f = \sum_i\alpha_ik_{x_i}$, write $f(x) = \langle w, \varphi(x)\rangle$ for some $w \in L^2$. What is $w$ in terms of $f$?
5. *Your turn:* conclude that $\lVert f\rVert_{\mathcal H}^2 = \int_0^1f'^2$ for such $f$.

*Answers:* (4) $f(x) = \sum_i\alpha_i\int_0^1\mathbf 1\{t < x_i\}\mathbf 1\{t < x\}\,dt = \int_0^x w(t)\,dt$ with $w = \sum_i\alpha_i\mathbf 1_{[0, x_i)}$. So $w = f'$. (5) $\lVert f\rVert_{\mathcal H}^2 = \sum\alpha_i\alpha_jk(x_i, x_j) = \lVert\sum\alpha_i\varphi(x_i)\rVert_{L^2}^2 = \lVert w\rVert^2 = \int_0^1f'^2$.

## 6. Quick checks

1. Is $k(x, y) = x^\top y + 1$ a kernel? *Yes: a sum of kernels, with features $(x, 1)$.*
2. Is $k(x, y) = -\lVert x - y\rVert^2$ a kernel? *No: the Gram matrix has zero diagonal and negative off-diagonal entries, so $c = (1, 1)$ gives a negative value.*
3. What bound does the reproducing property give on $\lvert f(x)\rvert$? *$\lvert f(x)\rvert \le \sqrt{k(x, x)}\lVert f\rVert_{\mathcal H}$, by Cauchy–Schwarz.*
4. What is $\lVert k_x\rVert_{\mathcal H}$? *$\sqrt{k(x, x)}$.*
5. In kernel ridge regression, what happens as $\lambda \to 0$ with $K$ invertible? *The fit interpolates the data: $\alpha = K^{-1}y$.*
6. What is the RKHS of the linear kernel on $\mathbb R^d$? *The linear functions $w^\top x$, with $\lVert f\rVert_{\mathcal H} = \lVert w\rVert$.*

## 7. Theory

### Building kernels

**Theorem 1.** If $k_1, k_2$ are kernels on $\mathcal X$, then so are: $ak_1$ for $a \ge 0$; $k_1 + k_2$; $k_1k_2$; $f(x)k_1(x, y)f(y)$ for any $f : \mathcal X \to \mathbb R$; $k_1(g(x), g(y))$ for any map $g$; and the pointwise limit of a sequence of kernels.

*Proof.* Nonnegative combinations and limits preserve $\sum c_ic_jk(x_i, x_j) \ge 0$. For $f(x)k(x, y)f(y)$, substitute $c_i \to c_if(x_i)$. For composition, apply the definition to the points $g(x_i)$. For the product, the Gram matrix is the elementwise (Schur) product $K_1\circ K_2$. Write $K_2 = \sum_r\lambda_rv_rv_r^\top$ with $\lambda_r \ge 0$ (<Ref to="math/linalg/spectral-theorem#positive-definite">spectral theorem</Ref>). Then $c^\top(K_1\circ K_2)c = \sum_r\lambda_r(c\circ v_r)^\top K_1(c\circ v_r) \ge 0$. $\square$

Consequences: $(1 + x^\top y)^p$ by products and sums; $e^{x^\top y/\ell^2} = \sum_m\frac{(x^\top y)^m}{\ell^{2m}m!}$ as a limit of sums; and the Gaussian kernel as $f(x)e^{x^\top y/\ell^2}f(y)$ with $f(x) = e^{-\lVert x\rVert^2/2\ell^2}$.

**Theorem 2 (Bochner).** A continuous function $k(x, y) = \kappa(x - y)$ on $\mathbb R^d$ is a kernel if and only if $\kappa$ is the Fourier transform of a finite nonnegative measure: $\kappa(t) = \int e^{i\omega^\top t}\,d\mu(\omega)$.

*Proof of "if".* $\sum_{i,j}c_ic_j\kappa(x_i - x_j) = \int\sum_{i,j}c_ic_je^{i\omega^\top x_i}e^{-i\omega^\top x_j}\,d\mu = \int\big\lvert\sum_ic_ie^{i\omega^\top x_i}\big\rvert^2\,d\mu(\omega) \ge 0$. The converse uses the Herglotz–Bochner theory of positive-definite functions. $\square$

When $\kappa$ is integrable, $\mu$ has density $\hat\kappa/(2\pi)^d$, so the test is $\hat\kappa \ge 0$. This is why $e^{-\lvert t\rvert^p}$ is a kernel for $0 < p \le 2$ and not for $p > 2$, and it is the source of random Fourier features: normalise $\mu$ to a probability measure $p$, so that $\kappa(x - y) = \kappa(0)\,\mathbb E_{\omega\sim p}\cos(\omega^\top(x - y))$, and estimate the expectation by sampling.

### Moore–Aronszajn: every kernel has an RKHS

**Theorem 3.** For every kernel $k$ on $\mathcal X$ there is a unique Hilbert space $\mathcal H_k$ of functions on $\mathcal X$ with $k_x \in \mathcal H_k$ and $f(x) = \langle f, k_x\rangle$ for all $f \in \mathcal H_k$, $x \in \mathcal X$. Conversely, if $\mathcal H$ is a Hilbert space of functions on which every evaluation $f \mapsto f(x)$ is continuous, there is a unique kernel whose RKHS is $\mathcal H$.

*Proof.* Converse first: by Riesz, continuity of evaluation at $x$ gives a unique $k_x \in \mathcal H$ with $f(x) = \langle f, k_x\rangle$. Define $k(x, y) = \langle k_x, k_y\rangle = k_y(x)$. It is symmetric, and $\sum c_ic_jk(x_i, x_j) = \lVert\sum c_ik_{x_i}\rVert^2 \ge 0$.

Now the main direction. Let $\mathcal H_0$ be the finite combinations $f = \sum_i\alpha_ik_{x_i}$, and for $g = \sum_j\beta_jk_{y_j}$ define $\langle f, g\rangle = \sum_{i,j}\alpha_i\beta_jk(x_i, y_j)$. This is well defined, because it equals $\sum_j\beta_jf(y_j)$, which depends on $f$ only as a function and not on its representation, and similarly in $g$. It is bilinear, symmetric and positive semidefinite by the kernel property, and it reproduces: $\langle f, k_x\rangle = f(x)$. Cauchy–Schwarz holds for any positive semidefinite form, so $\lvert f(x)\rvert = \lvert\langle f, k_x\rangle\rvert \le \lVert f\rVert\sqrt{k(x, x)}$. Hence $\lVert f\rVert = 0$ forces $f = 0$, and the form is an inner product.

Complete $\mathcal H_0$. If $(f_n)$ is Cauchy in $\mathcal H_0$, the bound shows $f_n(x)$ is Cauchy for every $x$, so $f_n$ converges pointwise to a function $f$. Let $\mathcal H_k$ be the set of such pointwise limits, with $\lVert f\rVert = \lim\lVert f_n\rVert$. One checks that this is well defined (two Cauchy sequences with the same pointwise limit are equivalent, which uses the reproducing property once more), that $\mathcal H_k$ is a Hilbert space, and that the reproducing property passes to the limit. Uniqueness: any RKHS for $k$ contains $\mathcal H_0$ with the same inner product, contains its closure, and has nothing orthogonal to it, since $f \perp k_x$ for all $x$ means $f(x) = 0$ everywhere. $\square$

Two useful facts follow. Norm convergence in $\mathcal H_k$ implies pointwise convergence, uniform on any set where $k(x, x)$ is bounded. And an RKHS is a space of genuine functions, not equivalence classes, so point values make sense: this is the property that $L^2$ lacks (<Ref to="math/functional/hilbert-spaces#riesz">Riesz and evaluation</Ref>).

### Feature maps and the RKHS norm

**Theorem 4.** Let $\varphi : \mathcal X \to \mathcal F$ be any feature map for $k$. Then $\mathcal H_k = \{f_w = \langle w, \varphi(\cdot)\rangle : w \in \mathcal F\}$, and $\lVert f\rVert_{\mathcal H} = \min\{\lVert w\rVert_{\mathcal F} : f = f_w\}$.

*Proof sketch.* The map $w \mapsto f_w$ is linear with kernel $N = \{w : w \perp \varphi(x)\ \forall x\}$, a closed subspace. On $N^\perp$ it is injective. Give its image the norm $\lVert f_w\rVert = \lVert w\rVert$ for $w \in N^\perp$, which is the smallest norm among all $w$ representing $f$, by Pythagoras. Then $k_x = f_{\varphi(x)}$, and for $w \in N^\perp$, $\langle f_w, k_x\rangle = \langle w, P_{N^\perp}\varphi(x)\rangle = \langle w, \varphi(x)\rangle = f_w(x)$. So this space is an RKHS with kernel $k$, and by uniqueness it is $\mathcal H_k$. $\square$

Examples:

- **Linear kernel.** $\varphi(x) = x$, so $\mathcal H_k = \{w^\top x\}$ with $\lVert f\rVert = \lVert w\rVert$. Ridge regression is kernel ridge regression with the linear kernel.
- **Brownian kernel.** $\varphi(x) = \mathbf 1_{[0, x)} \in L^2(0, 1)$, so $f_w(x) = \int_0^xw$: $\mathcal H_k = \{f : f(0) = 0,\ f \text{ absolutely continuous},\ f' \in L^2\}$ with $\lVert f\rVert^2 = \int_0^1f'^2$. This is a Sobolev space $H^1$, and the norm is the energy of §5 and example (f).
- **Translation-invariant kernels on $\mathbb R^d$.** With $\hat\kappa > 0$ integrable, $\lVert f\rVert_{\mathcal H}^2 = (2\pi)^{-d}\int\lvert\hat f(\omega)\rvert^2/\hat\kappa(\omega)\,d\omega$. High frequencies are penalised by $1/\hat\kappa$. For the Laplace kernel in one dimension, $1/\hat\kappa \propto 1 + \ell^2\omega^2$, so $\lVert f\rVert^2 \propto \frac1\ell\int f^2 + \ell\int f'^2$: again $H^1$. For the Gaussian kernel, $1/\hat\kappa \propto e^{\ell^2\omega^2/2}$, so $\lVert f\rVert^2 = \frac1{\ell\sqrt{2\pi}}\sum_m\frac{(\ell^2/2)^m}{m!}\lVert f^{(m)}\rVert_{L^2}^2$: every derivative is controlled, and RKHS functions are real-analytic.

**Theorem 5 (Mercer).** Let $\mathcal X$ be compact, $\mu$ a finite Borel measure with full support, and $k$ a continuous kernel. The integral operator $(T_kf)(x) = \int k(x, y)f(y)\,d\mu(y)$ on $L^2(\mu)$ is compact, self-adjoint and positive, with eigenvalues $\lambda_1 \ge \lambda_2 \ge \dots \ge 0$ and continuous orthonormal eigenfunctions $\phi_j$, and
$$
k(x, y) = \sum_j\lambda_j\phi_j(x)\phi_j(y),
$$
converging absolutely and uniformly. Moreover $\mathcal H_k = \{\sum_ja_j\phi_j : \sum_ja_j^2/\lambda_j < \infty\}$ with $\lVert f\rVert^2 = \sum_ja_j^2/\lambda_j$.

The last formula says the RKHS norm divides each $L^2$ coefficient by the eigenvalue. Directions with small $\lambda_j$ are expensive, which is how the eigenvalue decay in example (g) becomes a smoothness class. Eigenvalues of $K/n$ converge to the $\lambda_j$ as $n \to \infty$.

### The representer theorem

**Theorem 6.** Let $L : \mathbb R^n \to \mathbb R$ be arbitrary and $\Omega : [0, \infty) \to \mathbb R$ strictly increasing. Every minimiser over $\mathcal H_k$ of
$$
J(f) = L\big(f(x_1), \dots, f(x_n)\big) + \Omega\big(\lVert f\rVert_{\mathcal H}\big)
$$
lies in $V = \operatorname{span}\{k_{x_1}, \dots, k_{x_n}\}$. If $\Omega$ is only nondecreasing, some minimiser does.

*Proof.* $V$ is finite-dimensional, hence closed. Write $f = f_V + f_\perp$ with $f_V \in V$ and $f_\perp \perp V$. By the reproducing property, $f_\perp(x_i) = \langle f_\perp, k_{x_i}\rangle = 0$, so $f(x_i) = f_V(x_i)$ and the loss term of $J$ is the same for $f$ and $f_V$. By Pythagoras, $\lVert f\rVert^2 = \lVert f_V\rVert^2 + \lVert f_\perp\rVert^2 \ge \lVert f_V\rVert^2$, with equality only if $f_\perp = 0$. So $J(f_V) \le J(f)$, strictly unless $f_\perp = 0$ when $\Omega$ is strictly increasing. $\square$

**Kernel ridge regression.** With $f = \sum_j\alpha_jk_{x_j}$, the vector of fitted values is $K\alpha$ and $\lVert f\rVert^2 = \alpha^\top K\alpha$. The objective $\lVert K\alpha - y\rVert^2 + \lambda\alpha^\top K\alpha$ has gradient $2K\big((K + \lambda I)\alpha - y\big)$, which vanishes at $\alpha = (K + \lambda I)^{-1}y$. The prediction at a new point is
$$
\hat f(x) = k_x^\top(K + \lambda I)^{-1}y,\qquad (k_x)_i = k(x_i, x).
$$
This is exactly the posterior mean of a Gaussian process with prior covariance $k$ and Gaussian noise of variance $\lambda$ (<Ref to="ml/classical/gaussian-processes">Gaussian processes</Ref>). In the eigenbasis $K = \sum_j\mu_jv_jv_j^\top$, the fitted values are $\sum_j\frac{\mu_j}{\mu_j + \lambda}(v_j^\top y)v_j$: each eigendirection of the data is shrunk by $\mu_j/(\mu_j + \lambda)$, and their sum $\mathrm{df}(\lambda) = \sum_j\frac{\mu_j}{\mu_j + \lambda}$ is the effective number of parameters that the lab reports.

**Support vector machines.** With hinge loss $\sum_i\max(0, 1 - y_if(x_i))$ for labels $y_i = \pm1$, the representer theorem again gives $f = \sum\alpha_ik_{x_i}$ (plus an unpenalised offset). The dual problem shows that $\alpha_i = 0$ for every point classified correctly with margin greater than 1, so the solution depends only on the support vectors (<Ref to="ml/classical/svms">SVMs</Ref>).

### Generalisation in one inequality

For the ball $\mathcal F_B = \{f : \lVert f\rVert_{\mathcal H} \le B\}$, the empirical Rademacher complexity is at most $\frac Bn\sqrt{\operatorname{tr}K} \le B\sqrt{\sup_xk(x, x)/n}$.

*Proof.* $\mathbb E_\sigma\sup_{\lVert f\rVert\le B}\frac1n\sum_i\sigma_if(x_i) = \frac1n\mathbb E_\sigma\sup_f\langle f, \sum_i\sigma_ik_{x_i}\rangle = \frac Bn\mathbb E\lVert\sum_i\sigma_ik_{x_i}\rVert \le \frac Bn\sqrt{\mathbb E\lVert\sum\sigma_ik_{x_i}\rVert^2} = \frac Bn\sqrt{\sum_ik(x_i, x_i)}$, using Cauchy–Schwarz, Jensen and $\mathbb E\sigma_i\sigma_j = \delta_{ij}$. $\square$

The bound does not depend on the dimension of the feature space, which may be infinite. Capacity is controlled by the norm, not by the number of parameters.

### The neural tangent kernel

For a network $f_\theta(x)$, linearise around the initial parameters: $f_\theta(x) \approx f_{\theta_0}(x) + \nabla_\theta f_{\theta_0}(x)^\top(\theta - \theta_0)$. This is a linear model with features $\varphi(x) = \nabla_\theta f_{\theta_0}(x)$ and kernel $\Theta(x, y) = \varphi(x)^\top\varphi(y)$. Gradient flow on squared loss then gives $\dot f_t(x) = -\sum_i\Theta(x, x_i)(f_t(x_i) - y_i)$, kernel regression in continuous time. Jacot, Gabriel and Hongler (2018) showed that as the width goes to infinity, with the standard "NTK" scaling, $\Theta$ converges to a deterministic kernel and stays fixed during training. Real networks of practical width move away from this regime and learn their features, which is a large part of why they outperform kernel methods on images and text.

## 8. Pitfalls

- **Using a similarity that is not positive definite.** $e^{-d^4}$, truncated similarities and many distance-based scores fail. Solvers may still run, with nonsense results; check the smallest Gram eigenvalue or apply Bochner.
- **Interpolating noise.** As $\lambda \to 0$ the fit passes through every noisy point, and for smooth kernels $\lVert f\rVert_{\mathcal H}$ explodes (example d). Choose $\lambda$ by cross-validation or marginal likelihood.
- **A badly chosen length scale.** Too small and the fit decays to 0 between data points; too large and the Gram matrix is numerically singular. Standardise inputs first.
- **Forgetting the cost.** Exact kernel methods need $O(n^2)$ memory and $O(n^3)$ time. Beyond about $10^5$ points use random features, Nyström approximations or inducing points.
- **Confusing the RKHS with the sample paths.** A Gaussian process with kernel $k$ has paths that are almost surely not in $\mathcal H_k$ when it is infinite-dimensional: Brownian paths are not in $H^1$.
- **Expecting the Gaussian kernel to extrapolate.** Every Gaussian-kernel fit decays to 0 (or to the mean) far from the data. Extrapolation needs a kernel that encodes it, such as a linear or periodic component.

## 9. Simulation

[`sims/kernels.py`](/math/functional/kernels-and-rkhs/sims/kernels/) checks the following:

- smallest Gram eigenvalues and Fourier transforms for seven candidate kernels;
- the explicit feature map of $(u\cdot v + 1)^2$, and the feature count for higher degrees;
- random Fourier features at four sizes;
- kernel ridge regression over a grid of length scales and ridge parameters;
- the representer theorem with extra centres, and KRR against the GP posterior mean;
- interpolation with $\min(x, y)$ and its RKHS norm;
- Mercer spectra of the Gaussian, Laplace and Brownian kernels;
- the evaluation bound $\lvert f(x)\rvert \le \sqrt{k(x, x)}\lVert f\rVert_{\mathcal H}$.

## 12. Connections

- **← <Ref to="math/functional/hilbert-spaces#riesz">Hilbert spaces</Ref>:** the Riesz representation of evaluation is the reproducing kernel; projections give the representer theorem.
- **← <Ref to="math/linalg/spectral-theorem#positive-definite">spectral theorem</Ref>:** Gram matrices are positive semidefinite, and their eigendecomposition explains ridge shrinkage.
- **→ <Ref to="ml/classical/gaussian-processes">Gaussian processes</Ref>:** the kernel as a covariance, and KRR as the posterior mean.
- **→ <Ref to="ml/classical/svms">support vector machines</Ref>:** the kernel trick with hinge loss and sparse dual solutions.
- **→ <a href="/math/ode/pde-basics/">PDEs</a>:** the Brownian kernel is the Green's function of $-d^2/dx^2$ with $f(0) = f'(1) = 0$, and Sobolev RKHSs come from differential operators.

## Further reading

- Schölkopf and Smola, *Learning with Kernels*, ch. 2 and 4: kernels, feature spaces, RKHS and the representer theorem.
- Shalev-Shwartz and Ben-David, *Understanding Machine Learning*, ch. 16: kernel methods from a learning-theory viewpoint.
- Aronszajn, "Theory of Reproducing Kernels" (1950): the original construction.
- Rahimi and Recht, "Random Features for Large-Scale Kernel Machines" (2007).
- Jacot, Gabriel and Hongler, "Neural Tangent Kernel: Convergence and Generalization in Neural Networks" (2018).
