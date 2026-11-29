# Exercises: manifolds and tangent spaces

🟢 warm-up · 🟡 core · 🔴 stretch · 🟣 proof · 🔁 callback · 💻 code. Solutions at the bottom.

---

### MF.1 🟢 Manifold or not?
Which of these subsets are manifolds, and of what dimension? (a) $\{(x, y) : y = \lvert x\rvert\}$ (as a subset, with charts allowed to be any homeomorphisms); (b) $\{(x, y) : y^2 = x^3\}$ as a smooth submanifold of $\mathbb R^2$; (c) $\{(x, y, z) : x^2 + y^2 - z^2 = 1\}$; (d) the unit-determinant matrices $SL(n)$; (e) the union of the coordinate axes in $\mathbb R^2$.

### MF.2 🟢 Tangent planes
Find the tangent space of the hyperboloid $x^2 + y^2 - z^2 = 1$ at $(1, 1, 1)$, and of $SL(2)$ at the identity.

### MF.3 🟢 Averaging directions
Compute the naive, extrinsic and Fréchet means of the bearings $340°, 350°, 30°$.

### MF.4 🟡 The torus
Show that $T = \{(x, y, z) : (\sqrt{x^2 + y^2} - 2)^2 + z^2 = 1\}$ is a 2-dimensional manifold. Parametrise it by two angles, compute the induced metric, and find the area $\int\sqrt{\det G}$.

### MF.5 🟡 Rank-one matrices
Show that the $m\times n$ matrices of rank exactly 1 form a manifold of dimension $m + n - 1$, and find its tangent space at $uv^\top$.

### MF.6 🟡 The gradient on the Stiefel manifold
For $f(X) = -\operatorname{tr}(X^\top AX)$ on $\{X \in \mathbb R^{n\times k} : X^\top X = I\}$, with $A$ symmetric, show that the tangent space at $X$ is $\{V : X^\top V + V^\top X = 0\}$, that the projection onto it is $V \mapsto V - X\operatorname{sym}(X^\top V)$, and find the Riemannian gradient. What are its critical points?

### MF.7 🟣 The tangent space has dimension n
Prove from the curve definition that $T_pM$ is a vector space of dimension $n$: show that a chart $\varphi$ gives a bijection $T_pM \to \mathbb R^n$, $[\gamma] \mapsto (\varphi\circ\gamma)'(0)$, and that the vector space structure it induces does not depend on the chart.

### MF.8 🟣 Steepest descent is the Riemannian gradient
Prove that among tangent vectors $v$ with $g_p(v, v) = 1$, the directional derivative $df_p(v)$ is smallest for $v = -\operatorname{grad}f/\lVert\operatorname{grad}f\rVert_g$. Then show that the Euclidean steepest direction in a chart, $-\nabla_xf/\lvert\nabla_xf\rvert$, agrees with it for every $f$ only if $G$ is a multiple of the identity at $p$.

### MF.9 🟣 Geodesics on the sphere
Show that $\gamma(t) = \cos(t)p + \sin(t)v$, with $\lvert p\rvert = \lvert v\rvert = 1$ and $p\cdot v = 0$, has acceleration normal to the sphere at every point, and so satisfies the geodesic equation for the induced metric. Show that any curve from $p$ to $q$ on the sphere has length at least $\arccos(p\cdot q)$. (Hint: write the curve in spherical coordinates centred at $p$.)

### MF.10 🟡 Fréchet mean on the circle
Show that for angles in an open half-circle, the Fréchet mean equals the naive mean computed after cutting the circle opposite the data. Then show that the extrinsic mean differs from it at third order: for angles $\pm\delta$ and $a$ near 0, expand both to third order in $\delta$ and $a$.

### MF.11 🔴 Sphere eigenvalue problem by Riemannian Newton
For $f(q) = q^\top Sq$ on $S^{n-1}$, compute the Riemannian Hessian: $\operatorname{Hess}f(q)[v] = P_q(2Sv) - (2q^\top Sq)v$ for tangent $v$. Show that Riemannian Newton's method with the normalisation retraction is Rayleigh quotient iteration, and explain its cubic convergence.

### MF.12 🔴 Positive definite matrices
On the positive definite $n\times n$ matrices, the affine-invariant metric at $P$ is $g_P(U, V) = \operatorname{tr}(P^{-1}UP^{-1}V)$. Show that the map $P \mapsto APA^\top$ preserves it for every invertible $A$, that the geodesic from $I$ with velocity $V$ is $\exp(tV)$, and that $d(I, P)^2 = \sum_i\log^2\lambda_i(P)$. Compute the Fréchet mean of $\operatorname{diag}(1, 4)$ and $\operatorname{diag}(4, 1)$ and compare with the arithmetic mean.

### MF.13 🔁 Natural gradient as Riemannian gradient
For the Gaussian family $\mathcal N(\mu, \sigma^2)$ with coordinates $(\mu, \sigma)$, the Fisher information is $G = \operatorname{diag}(1/\sigma^2, 2/\sigma^2)$ (<a href="/math/functional/information-geometry/">information geometry</a>). Write the natural-gradient update for minimising the negative log-likelihood of data with sample mean $\bar x$ and variance $s^2$, and show that with step 1 the $\mu$ update jumps straight to $\bar x$.

### MF.14 💻 Computing on manifolds
(a) Implement Riemannian gradient descent on the Stiefel manifold for MF.6 and compare with an eigendecomposition for $n = 100$, $k = 5$.
(b) Implement the Fréchet mean on $S^2$ by the iteration $p \leftarrow \exp_p(\frac1m\sum\log_p(q_i))$, for 50 points scattered around a random centre, and compare with the extrinsic mean as the scatter grows.
(c) Generate images of a dot moving along a circle (intrinsic dimension 1) and of a dot at a random position and size (dimension 3). Estimate their dimensions with Levina–Bickel for $k = 5, 10, 20$, and with PCA.

---

## Solutions

**MF.1** (a) Yes, a topological 1-manifold (project to $x$); it is not a smooth submanifold of $\mathbb R^2$ because of the corner. (b) No: at the origin the cusp is not the graph of a smooth function of either coordinate (and $DF = 0$ there for $F = y^2 - x^3$). (c) Yes, dimension 2: $DF = (2x, 2y, -2z) \ne 0$ on it. (d) Yes, dimension $n^2 - 1$: $D\det(A)[E] = \det(A)\operatorname{tr}(A^{-1}E)$, which is onto $\mathbb R$ since $\det A = 1$. (e) No: at the origin no neighbourhood is homeomorphic to an interval (removing the origin leaves four pieces).

**MF.2** Hyperboloid: $\ker(2, 2, -2) = \{v : v_1 + v_2 - v_3 = 0\}$. $SL(2)$ at $I$: $\ker\operatorname{tr} = $ the traceless $2\times2$ matrices, dimension 3.

**MF.3** Naive: $(340 + 350 + 30)/3 = 240°$. Extrinsic: the planar average has angle $\arctan$ of $\frac{\sum\sin}{\sum\cos} = \frac{-0.342 - 0.174 + 0.5}{0.940 + 0.985 + 0.866} = \frac{-0.0158}{2.791}$, about $-0.32°$, so $359.68°$. Fréchet: the data lie in a half-circle; cut opposite and use $-20, -10, 30$, mean $0°$.

**MF.4** $F = (\sqrt{x^2 + y^2} - 2)^2 + z^2$ has $DF = \big(2(\rho - 2)\frac x\rho, 2(\rho - 2)\frac y\rho, 2z\big)$ with $\rho = \sqrt{x^2 + y^2}$, which vanishes only if $\rho = 2$ and $z = 0$, not on $T$. With $p = ((2 + \cos\theta)\cos\phi, (2 + \cos\theta)\sin\phi, \sin\theta)$: $\lvert\partial_\theta p\rvert^2 = 1$, $\lvert\partial_\phi p\rvert^2 = (2 + \cos\theta)^2$, and they are orthogonal, so $G = \operatorname{diag}(1, (2 + \cos\theta)^2)$. Area $= \int_0^{2\pi}\int_0^{2\pi}(2 + \cos\theta)\,d\theta\,d\phi = 8\pi^2$.

**MF.5** Near a rank-1 matrix with $a_{11} \ne 0$, rank 1 means every $2\times2$ minor containing $a_{11}$ vanishes, so $a_{ij} = a_{i1}a_{1j}/a_{11}$ for $i, j \ge 2$: the matrix is determined by its first row and column, $m + n - 1$ free parameters, and the set is the graph of a smooth function of them. Tangent space at $uv^\top$: velocities of $u(t)v(t)^\top$, namely $\{\dot uv^\top + u\dot v^\top\}$, of dimension $m + n - 1$.

**MF.6** Differentiate $X^\top X = I$: $\dot X^\top X + X^\top\dot X = 0$. The normal space is $\{XS : S \text{ symmetric}\}$ (it is orthogonal to the tangent space in the trace inner product and has the complementary dimension), so the projection removes $X\operatorname{sym}(X^\top V)$ with $\operatorname{sym}(B) = \frac12(B + B^\top)$. The Euclidean gradient is $-2AX$, so $\operatorname{grad}f = -2AX + 2X\operatorname{sym}(X^\top AX) = -2(AX - XX^\top AX)$. It vanishes iff $AX = X(X^\top AX)$, iff the columns of $X$ span an invariant subspace of $A$. The minimum is at the span of the top $k$ eigenvectors.

**MF.7** Injective: curves are identified exactly when their chart velocities agree. Surjective: $t \mapsto \varphi^{-1}(\varphi(p) + tw)$ has chart velocity $w$. Chart independence: another chart $\psi$ gives $(\psi\circ\gamma)'(0) = D(\psi\circ\varphi^{-1})(\varphi(p))\,(\varphi\circ\gamma)'(0)$, a linear isomorphism, so the two induced linear structures agree.

**MF.8** $df_p(v) = g(\operatorname{grad}f, v) \ge -\lVert\operatorname{grad}f\rVert_g\lVert v\rVert_g$ by Cauchy–Schwarz, with equality iff $v$ is a negative multiple of $\operatorname{grad}f$. In a chart the steepest unit vector is therefore along $-G^{-1}\nabla_xf$, and this is parallel to $-\nabla_xf$ for every possible gradient vector exactly when every vector is an eigenvector of $G^{-1}$, that is, when $G = cI$.

**MF.9** $\ddot\gamma = -\gamma$, which is normal to the sphere at $\gamma$. For a submanifold the geodesic equation says the tangential part of the acceleration vanishes, so $\gamma$ is a geodesic. For the length bound, let $\theta(t) = \arccos(p\cdot c(t))$ be the angular distance from $p$. Writing $c = \cos\theta\,p + \sin\theta\,w$ with $w \perp p$ a unit vector, $\lvert\dot c\rvert^2 = \dot\theta^2 + \sin^2\theta\lvert\dot w\rvert^2 \ge \dot\theta^2$. So $L(c) \ge \int\lvert\dot\theta\rvert\,dt \ge \theta(1) - \theta(0) = \arccos(p\cdot q)$.

**MF.10** In the half-circle, $d(\theta, \theta_i) = \lvert\theta - \theta_i\rvert$ in the cut coordinates for every $\theta$ in the convex hull of the data, so the cost is the ordinary $\sum(\theta - \theta_i)^2$, minimised at the naive mean. For angles $-\delta, \delta, a$ the Fréchet mean is $a/3$. The extrinsic mean is $\arctan z$ with $z = \frac{\sin a}{2\cos\delta + \cos a} = \frac{a - a^3/6}{3(1 - \delta^2/3 - a^2/6)} + O(5) = \frac a3 + \frac{a\delta^2}9 + O(5)$, and $\arctan z = z - z^3/3 + \dots = \frac a3 + \frac{a\delta^2}9 - \frac{a^3}{81} + O(5)$, which differs from $a/3$ at third order. For $-10°, 10°, 40°$ this predicts a shift of $\frac{a\delta^2}{9} - \frac{a^3}{81}$ with $a = 0.698$, $\delta = 0.175$: $0.00237 - 0.00420 = -0.0018$ rad, $-0.10°$, close to the observed $13.22° - 13.33° = -0.11°$.

**MF.11** The Riemannian Hessian on a submanifold is the projected derivative of the gradient field: differentiating $\operatorname{grad}f(q) = 2Sq - 2(q^\top Sq)q$ along a tangent $v$ and projecting gives $P_q(2Sv) - 2(q^\top Sq)v$ (the term $-2(2q^\top Sv)q$ is normal and drops out). Newton solves $P_q(S - \rho I)v = -(S - \rho I)q$ in the tangent space, with $\rho = q^\top Sq$; the solution is $v = -q + c(S - \rho I)^{-1}q$ with $c$ chosen to make $v$ tangent. Normalising $q + v$ gives $(S - \rho I)^{-1}q/\lVert\cdot\rVert$: one step of Rayleigh quotient iteration. Convergence is cubic: an eigenvector error $\varepsilon$ gives $\rho - \lambda = O(\varepsilon^2)$, and inverse iteration with that shift shrinks the error by a factor $O(\lvert\rho - \lambda\rvert) = O(\varepsilon^2)$, so $\varepsilon \to O(\varepsilon^3)$.

**MF.12** $g_{APA^\top}(AUA^\top, AVA^\top) = \operatorname{tr}(A^{-\top}P^{-1}A^{-1}AUA^\top A^{-\top}P^{-1}A^{-1}AVA^\top) = \operatorname{tr}(P^{-1}UP^{-1}V)$. Along $P(t) = e^{tV}$ with $V$ symmetric, $P^{-1}\dot P = V$, so the speed $\sqrt{\operatorname{tr}(P^{-1}\dot PP^{-1}\dot P)} = \lVert V\rVert_F$ is constant. The isometry $P \mapsto P^{-1}$ fixes $I$ and reverses the curve, and a constant-speed curve through a fixed point of such a symmetry, with velocity reversed by it, is a geodesic; this is the standard symmetric-space argument. So $d(I, e^V) = \lVert V\rVert_F$, and with $V = \log P$, $d^2 = \sum\log^2\lambda_i$. The Fréchet mean of $\operatorname{diag}(1, 4)$ and $\operatorname{diag}(4, 1)$ is $\operatorname{diag}(2, 2)$ (the geometric mean, entrywise for diagonal matrices), with determinant 4, against the arithmetic mean $\operatorname{diag}(2.5, 2.5)$ with determinant 6.25: the arithmetic mean inflates volume.

**MF.13** The average negative log-likelihood is $\ell = \log\sigma + \frac{s^2 + (\mu - \bar x)^2}{2\sigma^2}$ (plus a constant), with $\partial_\mu\ell = (\mu - \bar x)/\sigma^2$ and $\partial_\sigma\ell = \frac1\sigma - \frac{s^2 + (\mu - \bar x)^2}{\sigma^3}$. Natural gradient: $G^{-1}\nabla\ell = \big(\mu - \bar x,\ \frac\sigma2 - \frac{s^2 + (\mu - \bar x)^2}{2\sigma}\big)$. With step 1, $\mu \leftarrow \mu - (\mu - \bar x) = \bar x$, whatever $\sigma$ is; plain gradient descent would step by $(\mu - \bar x)/\sigma^2$, too far when $\sigma$ is small and too little when it is large.

**MF.14** (a) Riemannian GD with the QR retraction converges to the top-5 eigenspace; measure the principal angles to the eigendecomposition's answer. (b) For small scatter the two means agree to third order (MF.10); as the scatter approaches a hemisphere they separate, and the Fréchet iteration may need a smaller step. (c) Expect estimates near 1 and 3 for moderate $k$, with a downward bias at large $k$ where curvature matters; PCA will need many more components than the intrinsic dimension.
