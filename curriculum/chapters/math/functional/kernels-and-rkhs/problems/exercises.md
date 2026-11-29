# Exercises: kernels and RKHS

🟢 warm-up · 🟡 core · 🔴 stretch · 🟣 proof · 🔁 callback · 💻 code. Solutions at the bottom.

---

### KR.1 🟢 Kernel or not?
Decide which are kernels on $\mathbb R$ (or $\mathbb R^d$), with a reason: (a) $k(x, y) = xy$; (b) $k(x, y) = x + y$; (c) $k(x, y) = e^{x + y}$; (d) $k(x, y) = \lVert x - y\rVert$; (e) $k(x, y) = (x^\top y)^2 - 1$; (f) $k(x, y) = \min(x, y)$ on $[0, \infty)$.

### KR.2 🟢 Explicit features
Find a feature map for $(x^\top y)^2$ on $\mathbb R^3$. How many features are there, and how many if you collapse equal monomials?

### KR.3 🟢 The kernel matrix of three points
For the Gaussian kernel with $\ell = 1$ and points $0, 1, 3$ on the line, write $K$, check that it is positive definite, and compute the kernel ridge regression weights $\alpha$ for $y = (1, 0, 1)$ and $\lambda = 0.1$.

### KR.4 🟡 Distances in feature space
Show that $\lVert\varphi(x) - \varphi(y)\rVert^2 = k(x, x) - 2k(x, y) + k(y, y)$. For the Gaussian kernel, what is the largest possible feature-space distance between two points, and what does that say about the geometry of $\varphi(\mathcal X)$?

### KR.5 🟡 The mean embedding
For a probability distribution $P$ on $\mathcal X$, let $\mu_P = \mathbb E_{X\sim P}k_X \in \mathcal H_k$. Show that $\langle f, \mu_P\rangle = \mathbb E_Pf(X)$ for $f \in \mathcal H_k$, and that $\lVert\mu_P - \mu_Q\rVert^2 = \mathbb Ek(X, X') - 2\mathbb Ek(X, Y) + \mathbb Ek(Y, Y')$ with $X, X' \sim P$ and $Y, Y' \sim Q$ independent. This is the maximum mean discrepancy (MMD).

### KR.6 🟡 Kernel PCA
PCA in feature space needs the covariance $\frac1n\sum\varphi(x_i)\varphi(x_i)^\top$, which may be infinite-dimensional. Show that its nonzero eigenvalues are those of $K/n$ (assuming centred features), that each eigenvector is $\sum_i a_i\varphi(x_i)$ with $a$ an eigenvector of $K$, and give the projection of a new point onto it.

### KR.7 🟣 Bochner, the easy direction, and Gaussian mixtures
Prove that if $\kappa(t) = \int\cos(\omega^\top t)\,d\mu(\omega)$ for a finite nonnegative symmetric measure $\mu$, then $\kappa(x - y)$ is a kernel. Use it to show that $e^{-\lvert t\rvert}$ is a kernel on $\mathbb R$, by writing $e^{-\lvert t\rvert} = \frac1\pi\int\frac{\cos\omega t}{1 + \omega^2}\,d\omega$.

### KR.8 🟣 RKHS functions are as smooth as the kernel
Let $k$ be a kernel on an open set in $\mathbb R$ such that $\partial_x\partial_yk(x, y)$ exists and is continuous. Show that every $f$ in $\mathcal H_k$ is differentiable, with $f'(x) = \langle f, \partial_xk_x\rangle$ and $\lvert f'(x)\rvert \le \sqrt{\partial_x\partial_yk(x, x)}\lVert f\rVert_{\mathcal H}$. (Show the difference quotients $(k_{x+h} - k_x)/h$ form a Cauchy family in $\mathcal H_k$.)

### KR.9 🟣 Uniqueness of the representer solution
For kernel ridge regression with $\lambda > 0$, prove that the minimiser over all of $\mathcal H_k$ is unique even when $K$ is singular, and that the minimising function $\sum\alpha_ik_{x_i}$ does not depend on which $\alpha$ you pick among those solving $(K + \lambda I)\alpha = y$ (there is only one) or, at $\lambda = 0$, among the solutions of $K\alpha = y$.

### KR.10 🟡 Kernel ridge regression is ridge regression
Let $\Phi$ be the $n\times D$ matrix of features $\varphi(x_i)^\top$, so $K = \Phi\Phi^\top$. Show that the ridge solution $w = (\Phi^\top\Phi + \lambda I)^{-1}\Phi^\top y$ equals $\Phi^\top(K + \lambda I)^{-1}y$, and so predictions agree. Which form is cheaper when $D \gg n$, and when $n \gg D$?

### KR.11 🔴 The Gaussian kernel's RKHS on the line
Using $\lVert f\rVert^2 = \frac1{2\pi}\int\lvert\hat f\rvert^2/\hat\kappa$ with $\hat\kappa(\omega) = \ell\sqrt{2\pi}e^{-\ell^2\omega^2/2}$, show that $f(x) = e^{-x^2/2s^2}$ is in the RKHS if and only if $s^2 > \ell^2/2$. Interpret: why can't a bump narrower than the kernel be in the RKHS?

### KR.12 🔴 The representer theorem fails without the norm
Show by example that for $\min_{f\in\mathcal H}L(f(x_1), \dots, f(x_n)) + \Omega(\lVert f\rVert)$ with $\Omega$ not monotone (say $\Omega(r) = (r - 1)^2$), the minimiser need not lie in the span of the $k_{x_i}$.

### KR.13 🔁 SVM duals
For the soft-margin SVM $\min\frac12\lVert f\rVert_{\mathcal H}^2 + C\sum_i\max(0, 1 - y_if(x_i))$ without offset, derive the dual: maximise $\sum_i\alpha_i - \frac12\sum_{i,j}\alpha_i\alpha_jy_iy_jk(x_i, x_j)$ subject to $0 \le \alpha_i \le C$, with $f = \sum_i\alpha_iy_ik_{x_i}$ (<a href="/math/optimisation/duality/">duality</a>). Which points have $\alpha_i = 0$?

### KR.14 💻 Kernels in practice
(a) Implement kernel ridge regression with the Gaussian kernel and choose $\ell$ and $\lambda$ by 5-fold cross-validation on the tour's data; compare with maximising the Gaussian-process marginal likelihood $-\frac12y^\top(K + \lambda I)^{-1}y - \frac12\log\det(K + \lambda I)$.
(b) Approximate the same fit with $D = 20, 50, 200$ random Fourier features, and with the Nyström method using $m$ landmark points. Plot test error against $D$ or $m$.
(c) Compute the MMD of KR.5 between samples from $\mathcal N(0, 1)$ and $\mathcal N(\delta, 1)$ for $\delta \in [0, 1]$, and run a permutation test. How large must $n$ be to detect $\delta = 0.2$ at the 5% level half the time?

---

## Solutions

**KR.1** (a) Yes, features $x$. (b) No: at $x = y = -1$ the diagonal entry is $-2$. (c) Yes: $f(x)f(y)$ with $f = e^x$, a rank-one kernel. (d) No: the diagonal is zero and off-diagonals positive, so $c = (1, -1)$ gives $-2\lVert x - y\rVert < 0$. (e) No: at $x = y = 0$ it is $-1$. (f) Yes: $\min(x, y) = \int_0^\infty\mathbf 1\{t < x\}\mathbf 1\{t < y\}\,dt$ (§5).

**KR.2** $(x^\top y)^2 = \sum_{i,j}x_ix_jy_iy_j$, so $\varphi(x) = (x_ix_j)_{i,j=1}^3$, nine features. Collapsing $x_ix_j = x_jx_i$: $(x_1^2, x_2^2, x_3^2, \sqrt2x_1x_2, \sqrt2x_1x_3, \sqrt2x_2x_3)$, six features.

**KR.3** $K = \begin{pmatrix}1 & e^{-1/2} & e^{-9/2}\\ e^{-1/2} & 1 & e^{-2}\\ e^{-9/2} & e^{-2} & 1\end{pmatrix} = \begin{pmatrix}1 & 0.6065 & 0.0111\\ 0.6065 & 1 & 0.1353\\ 0.0111 & 0.1353 & 1\end{pmatrix}$. Leading principal minors $1$, $1 - 0.3679 = 0.632$ and $\det K = 0.616 > 0$, so it is positive definite. Solving $(K + 0.1I)\alpha = (1, 0, 1)$ gives $\alpha \approx (1.390, -0.890, 1.005)$. (Check the first row: $1.1(1.390) + 0.6065(-0.890) + 0.0111(1.005) = 1.000$.)

**KR.4** Expand $\langle\varphi(x) - \varphi(y), \varphi(x) - \varphi(y)\rangle$. For the Gaussian kernel $k(x, x) = 1$, so $\lVert\varphi(x) - \varphi(y)\rVert^2 = 2 - 2k(x, y) < 2$: every feature vector lies on the unit sphere, and all are within distance $\sqrt2$ of one another, in the same open orthant (all inner products are positive). Far-apart points are nearly orthogonal.

**KR.5** $\langle f, \mu_P\rangle = \mathbb E\langle f, k_X\rangle = \mathbb Ef(X)$ (exchanging expectation and inner product is justified when $\mathbb E\sqrt{k(X, X)} < \infty$, since then $\mu_P$ is a Bochner integral). Then $\lVert\mu_P - \mu_Q\rVert^2 = \langle\mu_P, \mu_P\rangle - 2\langle\mu_P, \mu_Q\rangle + \langle\mu_Q, \mu_Q\rangle$, and $\langle\mu_P, \mu_Q\rangle = \mathbb E\langle k_X, k_Y\rangle = \mathbb Ek(X, Y)$. Also $\lVert\mu_P - \mu_Q\rVert = \sup_{\lVert f\rVert\le1}(\mathbb E_Pf - \mathbb E_Qf)$.

**KR.6** If $Cv = \lambda v$ with $C = \frac1n\Phi^\top\Phi$ and $\lambda \ne 0$, then $v = \frac1{n\lambda}\Phi^\top\Phi v = \Phi^\top a$ with $a = \Phi v/(n\lambda)$. Substituting, $\frac1n\Phi^\top\Phi\Phi^\top a = \lambda\Phi^\top a$; multiplying by $\Phi$ gives $\frac1nK^2a = \lambda Ka$, satisfied when $\frac1nKa = \lambda a$. Normalise $\lVert v\rVert^2 = a^\top Ka = n\lambda\lVert a\rVert^2 = 1$. The projection of a new point is $\langle\varphi(x), v\rangle = \sum_ia_ik(x_i, x)$.

**KR.7** $\sum_{i,j}c_ic_j\int\cos(\omega^\top(x_i - x_j))\,d\mu = \int\big[(\sum_ic_i\cos\omega^\top x_i)^2 + (\sum_ic_i\sin\omega^\top x_i)^2\big]\,d\mu \ge 0$, using $\cos(a - b) = \cos a\cos b + \sin a\sin b$. For the Laplace kernel, $\int_{-\infty}^\infty\frac{\cos\omega t}{1 + \omega^2}\,d\omega = \pi e^{-\lvert t\rvert}$ (a standard contour integral, or invert the transform $\int e^{-\lvert t\rvert}e^{-i\omega t}\,dt = \frac2{1 + \omega^2}$). The measure $\frac{d\omega}{\pi(1 + \omega^2)}$ is a Cauchy distribution, nonnegative, so the Laplace kernel is a kernel, and its random features use Cauchy-distributed frequencies.

**KR.8** Let $g_h = (k_{x+h} - k_x)/h$. Then $\langle g_h, g_{h'}\rangle = \frac{k(x + h, x + h') - k(x + h, x) - k(x, x + h') + k(x, x)}{hh'}$, a second difference quotient of $k$, which tends to $\partial_x\partial_yk(x, x)$ as $h, h' \to 0$ by continuity of the mixed partial. So $\lVert g_h - g_{h'}\rVert^2 = \langle g_h, g_h\rangle - 2\langle g_h, g_{h'}\rangle + \langle g_{h'}, g_{h'}\rangle \to 0$: the family is Cauchy and converges to some $g \in \mathcal H_k$. Then $\frac{f(x + h) - f(x)}h = \langle f, g_h\rangle \to \langle f, g\rangle$, so $f'(x)$ exists and equals $\langle f, g\rangle$, and Cauchy–Schwarz gives the bound with $\lVert g\rVert^2 = \partial_x\partial_yk(x, x)$.

**KR.9** The objective $J(f) = \sum(f(x_i) - y_i)^2 + \lambda\lVert f\rVert^2$ is strictly convex in $f$ for $\lambda > 0$ (the norm squared is strictly convex, the loss convex), so its minimiser is unique. $K + \lambda I$ is positive definite, so $\alpha$ is unique too. At $\lambda = 0$, two solutions $\alpha, \alpha'$ of $K\alpha = y$ give $f - f' = \sum(\alpha_i - \alpha'_i)k_{x_i}$ with $\lVert f - f'\rVert^2 = (\alpha - \alpha')^\top K(\alpha - \alpha') = 0$, since $K(\alpha - \alpha') = 0$. So the function is the same.

**KR.10** The identity $(\Phi^\top\Phi + \lambda I)\Phi^\top = \Phi^\top(\Phi\Phi^\top + \lambda I)$ gives $(\Phi^\top\Phi + \lambda I)^{-1}\Phi^\top = \Phi^\top(K + \lambda I)^{-1}$. So $w = \Phi^\top(K + \lambda I)^{-1}y = \sum_i\alpha_i\varphi(x_i)$ and $\langle w, \varphi(x)\rangle = k_x^\top\alpha$. The primal form costs $O(nD^2 + D^3)$, the dual $O(n^2D + n^3)$: use the dual when $D \gg n$ (or $D = \infty$) and the primal when $n \gg D$.

**KR.11** $\hat f(\omega) = s\sqrt{2\pi}e^{-s^2\omega^2/2}$, so $\lvert\hat f\rvert^2/\hat\kappa \propto e^{-s^2\omega^2}e^{\ell^2\omega^2/2} = e^{-(s^2 - \ell^2/2)\omega^2}$, integrable iff $s^2 > \ell^2/2$. A function in the RKHS must have a Fourier transform decaying faster than $\sqrt{\hat\kappa}$, roughly; a bump narrower than $\ell/\sqrt2$ has too much high-frequency content. Every RKHS function is "at least as smooth" as a blurred version of the kernel.

**KR.12** Take one data point $x_1$, loss $L \equiv 0$ and $\Omega(r) = (r - 1)^2$. Every $f$ with $\lVert f\rVert = 1$ minimises, including functions orthogonal to $k_{x_1}$ (when $\dim\mathcal H \ge 2$), which are not in the span. Monotonicity is what lets you discard the orthogonal part.

**KR.13** Introduce slacks $\xi_i \ge 0$ with $y_if(x_i) \ge 1 - \xi_i$. The Lagrangian $\frac12\lVert f\rVert^2 + C\sum\xi_i - \sum\alpha_i(y_if(x_i) - 1 + \xi_i) - \sum\beta_i\xi_i$ is stationary in $f$ when $f = \sum\alpha_iy_ik_{x_i}$ (using $f(x_i) = \langle f, k_{x_i}\rangle$) and in $\xi_i$ when $\alpha_i + \beta_i = C$, so $0 \le \alpha_i \le C$. Substituting gives the dual. By complementary slackness, $\alpha_i = 0$ whenever $y_if(x_i) > 1$: points strictly outside the margin do not appear in $f$.

**KR.14** (a) Cross-validation and the marginal likelihood usually pick similar $\ell \approx 0.1$–$0.2$ and $\lambda$ near the noise variance $0.04$ (in the unnormalised loss). (b) Random features need $D$ in the hundreds to match exact KRR to within a few percent; Nyström with $m \approx 20$–$30$ landmarks is already close, because the Gram matrix has low effective rank. (c) The population MMD² grows like $\delta^2$ for small $\delta$. For comparison, a $t$-test reaches power 0.5 at $\delta = 0.2$ with about $2(1.96/0.2)^2 \approx 190$ samples per group; the MMD test with $\ell \approx 1$ needs somewhat more, a few hundred.
