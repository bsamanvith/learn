# Exercises: Hilbert spaces

🟢 warm-up · 🟡 core · 🔴 stretch · 🟣 proof · 🔁 callback · 💻 code. Solutions at the bottom.

---

### HS.1 🟢 Orthogonal or not
In $L^2(-\pi, \pi)$, compute $\langle\sin x, \cos x\rangle$, $\langle\sin x, \sin3x\rangle$ and $\lVert\sin x\rVert$. In $L^2(0, 1)$, compute the angle between $1$ and $x$.

### HS.2 🟢 The parallelogram law decides
Verify the parallelogram law for $\langle u, v\rangle_A = u^\top Av$ with $A$ symmetric positive definite. Show that the $\ell^1$ norm on $\mathbb R^2$ fails it, and find the inner product that polarisation would produce from the $\ell^2$ norm.

### HS.3 🟢 Gram–Schmidt on $[-1, 1]$
Apply Gram–Schmidt to $1, x, x^2, x^3$ in $L^2(-1, 1)$ and check that you get multiples of the Legendre polynomials $1$, $x$, $\frac12(3x^2 - 1)$, $\frac12(5x^3 - 3x)$.

### HS.4 🟡 Best cubic for $\sin\pi x$
Find the best approximation of $\sin\pi x$ on $[-1, 1]$ by polynomials of degree 3 in $L^2$, and its error. Compare with the Taylor polynomial $\pi x - \frac{\pi^3x^3}6$.

### HS.5 🟡 Projection onto a hyperplane in function space
Let $M = \{f \in L^2(0, 1) : \int_0^1f = 0\}$. Show that $M$ is closed, find $M^\perp$, and write the projection $Pf$. What is the distance from $f(x) = x$ to $M$?

### HS.6 🟡 Conditional expectation by projection
Let $X, Y$ be jointly Gaussian with zero means, variances $\sigma_X^2, \sigma_Y^2$ and covariance $\rho\sigma_X\sigma_Y$. Find the projection of $Y$ onto the span of $X$ in $L^2(P)$. Show that the residual is independent of $X$, and conclude that this projection is $\mathbb E[Y\mid X]$.

### HS.7 🟣 Projections are self-adjoint contractions
Let $P$ be the orthogonal projection onto a closed subspace $M$. Prove that $P$ is linear, $P^2 = P$, $\langle Pf, g\rangle = \langle f, Pg\rangle$, and $\lVert Pf\rVert \le \lVert f\rVert$. Conversely, show that a linear map with $P^2 = P$ and $\langle Pf, g\rangle = \langle f, Pg\rangle$ is the orthogonal projection onto its range.

### HS.8 🟣 $(M^\perp)^\perp$
Prove that $M^\perp$ is a closed subspace for any set $M$, and that $(M^\perp)^\perp = \overline{\operatorname{span}M}$. Deduce that a subspace $M$ is dense if and only if $M^\perp = \{0\}$.

### HS.9 🟣 Weak convergence
Say $f_n \rightharpoonup f$ (weakly) if $\langle f_n, g\rangle \to \langle f, g\rangle$ for every $g$. Prove: (a) every orthonormal sequence converges weakly to 0; (b) if $f_n \rightharpoonup f$ and $\lVert f_n\rVert \to \lVert f\rVert$, then $f_n \to f$ in norm; (c) $\lVert f\rVert \le \liminf\lVert f_n\rVert$ when $f_n \rightharpoonup f$.

### HS.10 🟡 Parseval sums a series
Use Parseval for $f(x) = x$ on $(-\pi, \pi)$, with the orthonormal basis $\frac1{\sqrt{2\pi}}$, $\frac{\cos kx}{\sqrt\pi}$, $\frac{\sin kx}{\sqrt\pi}$, to prove $\sum_{k\ge1}\frac1{k^2} = \frac{\pi^2}6$.

### HS.11 🔴 A closed convex set with no closest point
In the incomplete space $C[-1, 1]$ with the $L^2$ norm, let $K = \{g : \int_0^1g - \int_{-1}^0g = 2\}$. Show that $K$ is closed and convex, that $\inf_{g\in K}\lVert g\rVert = \sqrt2$, and that no $g \in K$ attains it. Which hypothesis of the projection theorem fails?

### HS.12 🔴 Gradients in two inner products
Let $F(u) = \frac12\int_0^1(u - y)^2\,dx$ on functions with $u(0) = u(1) = 0$. Find the gradient of $F$ in the $L^2$ inner product and in the $H^1_0$ inner product $\langle u, v\rangle = \int_0^1u'v'$. Starting from $u = 0$ with $y$ a noisy step, describe what one gradient step looks like in each case.

### HS.13 🔁 Least squares, revisited
For $A \in \mathbb R^{m\times n}$ with independent columns, show that $P = A(A^\top A)^{-1}A^\top$ is the orthogonal projection onto the column space (<a href="/math/linalg/least-squares-projection/">least squares as projection</a>), using HS.7's characterisation. What changes if the inner product on $\mathbb R^m$ is $\langle u, v\rangle_W = u^\top Wv$?

### HS.14 💻 Orthogonal polynomials, stably
(a) Reproduce the tour's puzzle: fit $e^x$ on $[0, 1]$ by degree-$n$ polynomials with the normal equations and with orthonormal shifted Legendre polynomials, for $n = 1, \dots, 20$, and plot both errors.
(b) Generate orthonormal polynomials for the weight $w(x) = e^{-x}$ on $[0, \infty)$ by the three-term recurrence (Stieltjes procedure), and check that you get the Laguerre polynomials.
(c) Compare classical and modified Gram–Schmidt on the monomials sampled at 1000 points: plot $\lVert Q^\top Q - I\rVert$ against $n$.

---

## Solutions

**HS.1** $\int_{-\pi}^\pi\sin x\cos x = 0$ (odd integrand); $\int\sin x\sin3x = 0$ (orthogonality of sines); $\lVert\sin x\rVert^2 = \pi$, so $\lVert\sin x\rVert = \sqrt\pi$. In $L^2(0, 1)$: $\langle1, x\rangle = \frac12$, $\lVert1\rVert = 1$, $\lVert x\rVert = 1/\sqrt3$, so $\cos\theta = \frac{\sqrt3}2$ and $\theta = 30°$.

**HS.2** Expanding, $\lVert u \pm v\rVert_A^2 = \lVert u\rVert_A^2 \pm 2u^\top Av + \lVert v\rVert_A^2$, and adding cancels the cross terms. For $\ell^1$, $u = e_1$, $v = e_2$: $4 + 4 = 8 \ne 4$. Polarisation of the $\ell^2$ norm: $\frac14(\lVert u + v\rVert^2 - \lVert u - v\rVert^2) = u\cdot v$.

**HS.3** $e_0 = 1$. $x$ is already orthogonal to $1$. $x^2 - \frac{\langle x^2, 1\rangle}{\langle1, 1\rangle} = x^2 - \frac13$, which is $\frac23\cdot\frac12(3x^2 - 1)$ (and orthogonal to $x$ by parity). $x^3 - \frac{\langle x^3, x\rangle}{\langle x, x\rangle}x = x^3 - \frac{2/5}{2/3}x = x^3 - \frac35x = \frac25\cdot\frac12(5x^3 - 3x)$.

**HS.4** By parity only $P_1$ and $P_3$ contribute. $\langle\sin\pi x, x\rangle = 2\int_0^1x\sin\pi x = \frac2\pi$; with $\lVert x\rVert^2 = \frac23$ the coefficient of $x$ is $\frac3\pi$. For $q = x^3 - \frac35x$: $\langle\sin\pi x, x^3\rangle = 2\int_0^1x^3\sin\pi x = 2\big(\frac1\pi - \frac6{\pi^3}\big)$, so $\langle\sin\pi x, q\rangle = \frac2\pi - \frac{12}{\pi^3} - \frac35\cdot\frac2\pi = \frac{4}{5\pi} - \frac{12}{\pi^3} = -0.1324$, and $\lVert q\rVert^2 = \frac27 - \frac65\cdot\frac25 + \frac9{25}\cdot\frac23 = \frac8{175}$. The projection is $\frac3\pi x - \frac{175}8(0.1324)\,q = 0.9549x - 2.896(x^3 - 0.6x) = 2.692x - 2.896x^3$. By Pythagoras the squared error is $1 - \frac{(2/\pi)^2}{2/3} - \frac{0.1324^2}{8/175} = 1 - 0.6079 - 0.3833 = 0.0088$, an error of $0.094$. The Taylor cubic $3.142x - 5.168x^3$ is excellent near 0 but is off by $2.03$ at $x = 1$, with $L^2$ error $0.90$: Taylor is local, projection is global.

**HS.5** $M$ is the kernel of the continuous functional $f \mapsto \langle f, 1\rangle$, hence closed. $M^\perp = (\ker\langle\cdot, 1\rangle)^\perp = \operatorname{span}\{1\}$ (HS.8). So $Pf = f - \int_0^1f$, subtracting the mean. The distance from $x$ to $M$ is $\lVert\langle x, 1\rangle1\rVert = \frac12$.

**HS.6** The projection is $\frac{\langle Y, X\rangle}{\lVert X\rVert^2}X = \frac{\rho\sigma_Y}{\sigma_X}X$. The residual $R = Y - \frac{\rho\sigma_Y}{\sigma_X}X$ is jointly Gaussian with $X$ and uncorrelated with it, hence independent. So $\mathbb E[R\,g(X)] = \mathbb ER\,\mathbb Eg(X) = 0$ for every $g$: $R$ is orthogonal to all functions of $X$, not just to $X$. By the projection characterisation, $\frac{\rho\sigma_Y}{\sigma_X}X$ is the projection onto all functions of $X$, which is $\mathbb E[Y\mid X]$.

**HS.7** Write $f = Pf + f^\perp$ uniquely with $Pf \in M$, $f^\perp \in M^\perp$. Linearity: $af + bg = (aPf + bPg) + (af^\perp + bg^\perp)$ is such a splitting, so by uniqueness $P(af + bg) = aPf + bPg$. $P^2 = P$ since $Pf \in M$ splits as $Pf + 0$. $\langle Pf, g\rangle = \langle Pf, Pg + g^\perp\rangle = \langle Pf, Pg\rangle$, which is symmetric in $f, g$. $\lVert f\rVert^2 = \lVert Pf\rVert^2 + \lVert f^\perp\rVert^2 \ge \lVert Pf\rVert^2$. Conversely, let $M = \operatorname{range}P$. It is closed: if $Pf_n \to h$, then $h = \lim P(Pf_n) = Ph$, using continuity of $P$, which follows from $\lVert Pf\rVert^2 = \langle Pf, Pf\rangle = \langle P^2f, f\rangle = \langle Pf, f\rangle \le \lVert Pf\rVert\lVert f\rVert$. For any $g$, $\langle f - Pf, Pg\rangle = \langle Pf - P^2f, g\rangle = 0$, so $f - Pf \perp M$ and $Pf \in M$: $P$ is the orthogonal projection onto $M$.

**HS.8** $M^\perp = \bigcap_{m\in M}\{v : \langle v, m\rangle = 0\}$ is an intersection of kernels of continuous linear functionals, hence a closed subspace. Clearly $M \subset (M^\perp)^\perp$, and the latter is a closed subspace, so $\overline{\operatorname{span}M} =: N \subset (M^\perp)^\perp$. Conversely, $N^\perp = M^\perp$ (orthogonality to $M$ passes to spans and limits by continuity). If $f \in (M^\perp)^\perp$, split $f = Pf + f^\perp$ with $Pf \in N$ and $f^\perp \in N^\perp = M^\perp$. Then $\langle f, f^\perp\rangle = 0$, and $\langle Pf, f^\perp\rangle = 0$, so $\lVert f^\perp\rVert^2 = 0$ and $f \in N$. If $M$ is a subspace, it is dense iff $\overline M = H$ iff $(M^\perp)^\perp = H$ iff $M^\perp = \{0\}$.

**HS.9** (a) By Bessel, $\sum_n\langle e_n, g\rangle^2 \le \lVert g\rVert^2 < \infty$, so $\langle e_n, g\rangle \to 0$. (b) $\lVert f_n - f\rVert^2 = \lVert f_n\rVert^2 - 2\langle f_n, f\rangle + \lVert f\rVert^2 \to \lVert f\rVert^2 - 2\lVert f\rVert^2 + \lVert f\rVert^2 = 0$. (c) $\lVert f\rVert^2 = \lim\langle f_n, f\rangle \le \liminf\lVert f_n\rVert\lVert f\rVert$; divide by $\lVert f\rVert$ (if nonzero).

**HS.10** $\langle x, \frac{\sin kx}{\sqrt\pi}\rangle = \frac1{\sqrt\pi}\int_{-\pi}^\pi x\sin kx\,dx = \frac{2\pi(-1)^{k+1}}{k\sqrt\pi}$; the constant and cosine coefficients vanish by parity. Parseval: $\int_{-\pi}^\pi x^2 = \frac{2\pi^3}3 = \sum_k\frac{4\pi}{k^2}$, so $\sum\frac1{k^2} = \frac{\pi^2}6$.

**HS.11** $\ell(g) = \int_0^1g - \int_{-1}^0g = \langle g, s\rangle$ with $s = \operatorname{sign}$, a continuous functional ($\lvert\ell(g)\rvert \le \sqrt2\lVert g\rVert$), so $K = \ell^{-1}(2)$ is closed and convex (an affine hyperplane). By Cauchy–Schwarz, $2 = \langle g, s\rangle \le \lVert g\rVert\sqrt2$, so $\lVert g\rVert \ge \sqrt2$, with equality only for $g$ a multiple of $s$, which is not continuous. Continuous $g_n$ close to $s$ in $L^2$, rescaled so $\langle g_n, s\rangle = 2$, have norms tending to $\sqrt2$. Completeness fails; the minimiser exists in $L^2$, the completion.

**HS.12** $DF(u)[h] = \int_0^1(u - y)h$. In $L^2$ the gradient is $u - y$, so a step $u \leftarrow u - \eta(u - y)$ copies a fraction of the noisy target, noise and all. In $H^1_0$ the gradient $g$ satisfies $\int g'h' = \int(u - y)h$ for all $h$, that is $-g'' = u - y$ with $g(0) = g(1) = 0$: $g$ is $u - y$ integrated twice, which is smooth. A step towards a noisy step with this gradient moves $u$ towards a smooth bump: the noise is filtered by the factor $1/(k\pi)^2$ on mode $k$. This is Sobolev gradient descent, a form of preconditioning.

**HS.13** $P^2 = A(A^\top A)^{-1}A^\top A(A^\top A)^{-1}A^\top = P$ and $P^\top = P$, so by HS.7 it is the orthogonal projection onto its range, which is the column space ($PA = A$ and $\operatorname{range}P \subset \operatorname{range}A$). With $\langle u, v\rangle_W$, the self-adjointness condition becomes $WP = P^\top W$, and the projection is $P_W = A(A^\top WA)^{-1}A^\top W$: weighted least squares.

**HS.14** (a) The two errors agree to about degree 8; then the normal-equation error stalls near $10^{-10}$ and rises, while the orthonormal one reaches about $10^{-13}$ at degree 10 and stays there. (b) The recurrence $\pi_{k+1} = (x - a_k)\pi_k - b_k\pi_{k-1}$ with $a_k = \langle x\pi_k, \pi_k\rangle/\langle\pi_k, \pi_k\rangle$ and $b_k = \langle\pi_k, \pi_k\rangle/\langle\pi_{k-1}, \pi_{k-1}\rangle$ gives $a_k = 2k + 1$, $b_k = k^2$: the monic Laguerre polynomials. (c) Classical Gram–Schmidt loses orthogonality roughly like $\kappa^2\varepsilon$, so it fails completely by about $n = 10$; modified Gram–Schmidt loses it like $\kappa\varepsilon$, and running it twice restores orthogonality to machine precision.
