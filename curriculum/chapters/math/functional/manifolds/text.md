# Manifolds and tangent spaces

The tour averaged angles, ran gradient descent on a sphere in two charts, and estimated the dimension of a cloud of images. This text sets up the definitions behind those experiments: charts and atlases, the regular value theorem that produces most manifolds met in practice, tangent spaces and differentials, Riemannian metrics with their geodesics and gradients, and Fréchet means. It ends with Riemannian optimisation and the manifold hypothesis in machine learning.

- **Charts.** A manifold is covered by coordinate patches with smooth changes of coordinates.
- **Submanifolds.** Level sets $F^{-1}(c)$ with full-rank Jacobian are manifolds of dimension $N - k$.
- **Tangent spaces.** Velocities of curves; for level sets, $T_pM = \ker DF(p)$.
- **Metrics.** Lengths, geodesics, and the gradient $G^{-1}\nabla f$.
- **Computing on manifolds.** Fréchet means, Riemannian gradient descent and intrinsic dimension.

Every number is checked by [`sims/manifolds.py`](/math/functional/manifolds/sims/manifolds/).

Notation: $M$ is a manifold of dimension $n$, $p \in M$ a point, $T_pM$ its tangent space, $\varphi$ a chart with coordinates $x = (x^1, \dots, x^n)$, and $G(x)$ the matrix of a Riemannian metric in those coordinates. For a submanifold of $\mathbb R^N$, $DF$ is the Jacobian of the defining map (<Ref to="math/calculus/jacobians-and-hessians#jacobian">Jacobians</Ref>).

## 1. Hook: spaces without addition

Many objects in science and machine learning are constrained. A direction is a unit vector, a rotation is an orthogonal matrix with determinant 1, a covariance is a positive definite matrix, a probability vector has nonnegative entries summing to 1, and an orthonormal set of $k$ vectors is a point on a Stiefel manifold. None of these sets is a vector space: the sum of two rotations is not a rotation, and the average of two unit vectors is not a unit vector. Yet each looks like $\mathbb R^n$ near any of its points, so calculus still works locally. Manifolds are the framework for doing calculus, and then geometry, on such sets. Riemann proposed the idea in his 1854 habilitation lecture, and it became the mathematics of general relativity sixty years later.

## 2. Intuition: an atlas of flat maps

The Earth is a sphere, yet every page of an atlas is a flat map. Each page covers part of the surface, neighbouring pages overlap, and on the overlap you can convert between their coordinates. No single page covers the whole globe without tearing or squashing something: every map distorts distances somewhere. This is exactly the definition of a manifold, and the distortion is the reason for the metric. A chart tells you where you are, but not how far apart things are. For that, each point needs its own ruler, an inner product on the directions at that point, and in coordinates the ruler is a matrix $G(x)$ that changes from place to place.

The tour's lab is the consequence. "Steepest descent" means "the direction that decreases $f$ fastest per unit length". If length is measured with the wrong ruler, the "steepest" direction is wrong. In latitude–longitude coordinates near the pole, one degree of longitude is a tiny distance, so the partial derivative with respect to longitude underestimates how fast $f$ changes per unit length. Multiplying by $G^{-1}$ corrects it.

## 3. Definition

**Smooth manifold.** A topological space $M$ (Hausdorff, with a countable base) together with a collection of charts $\varphi_\alpha : U_\alpha \to \mathbb R^n$, homeomorphisms from open sets $U_\alpha$ covering $M$ onto open subsets of $\mathbb R^n$, such that every transition map $\varphi_\beta\circ\varphi_\alpha^{-1} : \varphi_\alpha(U_\alpha\cap U_\beta) \to \varphi_\beta(U_\alpha\cap U_\beta)$ is $C^\infty$. The collection is an **atlas**; $n$ is the dimension.

**Embedded submanifold.** $M \subset \mathbb R^N$ is an $n$-dimensional submanifold if near each of its points it is the graph of a smooth function of $n$ of the coordinates, or equivalently (Theorem 1) locally a regular level set.

**Smooth map.** $f : M \to N$ is smooth if it is $C^\infty$ in charts: $\psi\circ f\circ\varphi^{-1}$ is smooth wherever defined.

**Tangent space.** $T_pM$ is the set of equivalence classes of smooth curves $\gamma : (-\varepsilon, \varepsilon) \to M$ with $\gamma(0) = p$, two curves being equivalent when $(\varphi\circ\gamma)'(0)$ agree in a chart. For a submanifold of $\mathbb R^N$, $T_pM = \{\gamma'(0)\} \subset \mathbb R^N$.

**Differential.** For smooth $f : M \to N$, $df_p : T_pM \to T_{f(p)}N$, $df_p(\gamma'(0)) = (f\circ\gamma)'(0)$.

**Riemannian metric.** A choice of inner product $g_p$ on each $T_pM$, smooth in $p$. In a chart, $g_p(u, v) = u^\top G(x)v$ with $G$ symmetric positive definite.

**Length, distance, geodesic.** $L(\gamma) = \int_a^b\sqrt{g(\dot\gamma, \dot\gamma)}\,dt$; $d(p, q) = \inf L(\gamma)$ over curves from $p$ to $q$; a geodesic is a curve that locally minimises length and has constant speed.

**Riemannian gradient.** The unique $\operatorname{grad}f(p) \in T_pM$ with $g_p(\operatorname{grad}f(p), v) = df_p(v)$ for all $v \in T_pM$.

## 4. Worked examples

### (a) Averaging on a circle

For angles $\theta_i$, compare three averages: the naive mean of the numbers, the **extrinsic mean** (average the points $(\cos\theta_i, \sin\theta_i)$ in $\mathbb R^2$ and normalise), and the **Fréchet mean** $\arg\min_\theta\sum_id(\theta, \theta_i)^2$ with $d$ the arc length:

| angles | naive | extrinsic | Fréchet |
|---|---|---|---|
| 350°, 10° | 180° | 0° | 0° (cost 0.0609) |
| 350°, 10°, 40° | 133.33° | 13.22° | 13.33° |
| 0°, 120°, 240° | 120° | undefined | 0°, 120°, 240° (tie) |

The naive mean depends on where you cut the circle; the other two don't. For the second set the Fréchet mean, $13.33°$, is the naive mean of $-10°, 10°, 40°$: once the data lie in a half-circle, cutting opposite them makes the naive mean correct. For three equally spaced angles the extrinsic mean vector has length 0, and the Fréchet cost $8.7730$ is the same at all three data points: on a compact manifold, means need not be unique.

### (b) Dimension counting with the regular value theorem

$O(n) = \{Q : Q^\top Q = I\}$ is the level set of $F(Q) = Q^\top Q$, which maps $\mathbb R^{n\times n}$ into the symmetric matrices, a space of dimension $n(n + 1)/2$. Its differential is $dF_Q(E) = E^\top Q + Q^\top E$. At random orthogonal $Q$, the rank of $dF_Q$ is $3$, $6$ and $15$ for $n = 2, 3, 5$, which equals $n(n + 1)/2$. So $O(n)$ is a manifold of dimension $n^2 - n(n + 1)/2 = n(n - 1)/2$: 1, 3 and 10. Surjectivity holds everywhere on $O(n)$: given a symmetric $S$, take $E = \frac12QS$; then $dF_Q(E) = \frac12SQ^\top Q + \frac12Q^\top QS = S$.

### (c) Two charts on the sphere

Stereographic projection from the north pole $N = (0, 0, 1)$ sends $p \ne N$ to the point where the line from $N$ through $p$ meets the plane $p_3 = 0$: $(u, v) = (p_1, p_2)/(1 - p_3)$, with inverse $p = (2u, 2v, u^2 + v^2 - 1)/(1 + u^2 + v^2)$. Projection from the south pole is $(p_1, p_2)/(1 + p_3)$. On the overlap (everything except the poles), the transition is $(u, v) \mapsto (u, v)/(u^2 + v^2)$: at $(0.7, -1.3)$ both routes give $(0.321101, -0.596330)$. This map is smooth away from the origin, so the two charts form a smooth atlas.

### (d) Tangent vectors

On the sphere at $p = \frac13(1, 2, 2)$, the curve $\gamma(t) = (p + tv)/\lVert p + tv\rVert$ with $v = (2, -1, 0)$ stays on the sphere, and its velocity at $0$ is $(2, -1, 0) = v$: since $v\cdot p = 0$, $v$ is already tangent. On $O(3)$, the curve $Q\exp(t\Omega)$ with $\Omega$ skew stays orthogonal to rounding ($5.6\times10^{-16}$), and $Q^\top\gamma'(0) = \Omega$ is skew. Both match $T_pM = \ker DF(p)$.

### (e) The chart gradient needs the metric

In latitude–longitude coordinates $(\lambda, \phi)$, $p = (\cos\phi\cos\lambda, \cos\phi\sin\lambda, \sin\phi)$, the coordinate vectors have $\lvert\partial_\lambda p\rvert = \cos\phi$ and $\lvert\partial_\phi p\rvert = 1$ and are orthogonal, so $G = \operatorname{diag}(\cos^2\phi, 1)$. For $f(p) = p^\top Ap$ with $A = \operatorname{diag}(1, 3, 2)$ at $\lambda = 0.8$, $\phi = 1.2$ (about 46° and 69°): $G^{-1}\nabla_{(\lambda, \phi)}f$, pushed to $\mathbb R^3$, is $(-0.50685, 0.517886, -0.007147)$, exactly the Euclidean gradient $2Ap$ projected onto $T_pS^2$. The naive $\nabla_{(\lambda, \phi)}f$, pushed to $\mathbb R^3$, is $(-0.0554, 0.0795, -0.0071)$: 7.5 times shorter and 10° off.

### (f) Gradient descent in three ways

Minimise $f(p) = p^\top Ap$ on $S^2$, step $0.1$, from longitude 30°. Count steps until $f - f^* < 10^{-8}$:

| start latitude | Riemannian GD | naive lat–long GD | naive stereographic GD | stereographic metric factor |
|---|---|---|---|---|
| 0° | 18 | 18 | 28 | 1.00 |
| 45° | 43 | 44 | 75 | $8.6\times10^{-2}$ |
| 80° | 52 | 57 | 7547 | $2.3\times10^{-4}$ |
| 89° | 65 | 80 | over 200,000 | $2.3\times10^{-8}$ |

Riemannian GD is $p \leftarrow \operatorname{normalise}\big(p - \eta(I - pp^\top)\nabla f(p)\big)$; it never uses a chart. Naive GD in a chart is $x \leftarrow x - \eta\nabla_xf$. In the stereographic chart the metric is $G = \frac4{(1 + r^2)^2}I$ (§7); near the north pole $r$ is large, $G$ is tiny, and the naive gradient $\nabla_xf = G\,\operatorname{grad}_xf$ is tiny with it. In latitude–longitude the damage is milder because only one coordinate is distorted.

### (g) The smallest eigenvector, on a big sphere

The minimum of the Rayleigh quotient $q^\top Sq$ on $S^{n-1}$ is $\lambda_{\min}(S)$, attained at the corresponding eigenvector. For a random symmetric $200\times200$ matrix, Riemannian GD with step $1/(\lambda_{\max} - \lambda_{\min})$ reaches the Rayleigh quotient $-1.988034$ after 100 steps and $-1.988109 = \lambda_{\min}$ after 1000, with $\lvert\langle q, v_{\min}\rangle\rvert = 1.0000$. The rate is governed by the eigen-gap $\lambda_2 - \lambda_1 = 0.095$ relative to the spread $3.95$, just as the rate of gradient descent is governed by a condition number.

### (h) Geodesics on the sphere

Between latitude 45°, longitude −90° and latitude 45°, longitude 90°, the chord in $\mathbb R^3$ has length $1.4142$, the great circle (through the pole) $1.5708 = \pi/2$, and the path along the 45° parallel $\pi\cos45° = 2.2214$. Constant-latitude paths look straight on a latitude–longitude map, which is why flight routes look curved on flat maps.

## 5. Faded example

Find the metric of the sphere in stereographic coordinates.

1. The inverse chart is $p(u, v) = \frac{1}{1 + r^2}(2u, 2v, r^2 - 1)$ with $r^2 = u^2 + v^2$.
2. The induced metric is $G = J^\top J$, where $J = [\partial_up\ \ \partial_vp]$ is the $3\times2$ Jacobian: lengths of tangent vectors are measured in $\mathbb R^3$.
3. Compute $\partial_up$: with $s = 1 + r^2$, $\partial_up = \frac1{s^2}\big(2s - 4u^2,\ -4uv,\ 4u\big)$.
4. *Your turn:* show that $\lvert\partial_up\rvert^2 = \frac4{s^2}$.
5. *Your turn:* by symmetry $\lvert\partial_vp\rvert^2 = 4/s^2$. Show $\partial_up\cdot\partial_vp = 0$, and conclude $G = \frac4{(1 + r^2)^2}I$.

*Answers:* (4) $s^4\lvert\partial_up\rvert^2 = (2s - 4u^2)^2 + 16u^2v^2 + 16u^2 = 4s^2 - 16su^2 + 16u^4 + 16u^2v^2 + 16u^2 = 4s^2 - 16su^2 + 16u^2(u^2 + v^2 + 1) = 4s^2$. (5) $\partial_vp = \frac1{s^2}(-4uv, 2s - 4v^2, 4v)$, so $s^4\,\partial_up\cdot\partial_vp = -4uv(2s - 4u^2) - 4uv(2s - 4v^2) + 16uv = -16uvs + 16uv(u^2 + v^2) + 16uv = 0$. The chart is **conformal**: it preserves angles and scales lengths by $2/(1 + r^2)$.

## 6. Quick checks

1. What is the dimension of the unit sphere in $\mathbb R^{100}$? *99.*
2. Is the figure-eight curve in the plane a manifold? *No: at the crossing no neighbourhood looks like an interval.*
3. What is the tangent space of $SO(n)$ at the identity? *The skew-symmetric matrices.*
4. In a chart with metric $G$, what is the length of a tangent vector $v$? *$\sqrt{v^\top Gv}$.*
5. What is the extrinsic mean of points on a circle when their planar average is 0? *Undefined.*
6. Why is the stereographic chart called conformal? *Its metric is a scalar multiple of the identity, so it preserves angles.*

## 7. Theory

### Submanifolds from equations

**Theorem 1 (regular value theorem).** Let $F : \mathbb R^N \to \mathbb R^k$ be smooth, $c \in \mathbb R^k$, and suppose $DF(x)$ has rank $k$ for every $x \in M = F^{-1}(c)$. Then $M$ is an embedded submanifold of dimension $N - k$, and $T_xM = \ker DF(x)$.

*Proof.* Fix $x_0 \in M$. Since $DF(x_0)$ has rank $k$, some $k$ columns are independent; reorder coordinates so that $x = (y, z)$ with $y \in \mathbb R^{N - k}$, $z \in \mathbb R^k$ and $D_zF(x_0)$ invertible. By the implicit function theorem (<a href="/math/calculus/inverse-and-implicit-functions/">inverse and implicit functions</a>), there are neighbourhoods $V \ni y_0$, $W \ni z_0$ and a smooth $h : V \to W$ such that, inside $V\times W$, $F(y, z) = c$ exactly when $z = h(y)$. So near $x_0$, $M$ is the graph of $h$, and $y$ is a chart. Two such charts are related by smooth maps (compositions of $h$'s and coordinate projections), so the charts form a smooth atlas.

For the tangent space: if $\gamma$ is a curve in $M$ through $x$, differentiating $F(\gamma(t)) = c$ gives $DF(x)\gamma'(0) = 0$, so $T_xM \subset \ker DF(x)$. Both have dimension $N - k$ (the tangent space because $M$ is locally the graph of a function of $N - k$ variables, the kernel by rank–nullity (<Ref to="math/linalg/subspaces-and-rank#rank-nullity">rank and nullity</Ref>)), so they are equal. $\square$

Examples: the sphere $S^{N-1}$ ($F = \lVert x\rVert^2$, $DF = 2x^\top \ne 0$); $O(n)$ and $SO(n)$ (example b); the Stiefel manifold $\{X \in \mathbb R^{n\times k} : X^\top X = I_k\}$ of dimension $nk - k(k + 1)/2$; the hyperboloid $x_0^2 - x_1^2 - \dots - x_n^2 = 1$, $x_0 > 0$, which carries hyperbolic geometry. Not every manifold is presented this way, but every manifold can be embedded in some $\mathbb R^N$ (Whitney: $N = 2n$ suffices).

**Why the rank condition matters.** $F(x, y) = x^2 - y^2$ has $F^{-1}(0)$ equal to two crossing lines: at the origin $DF = 0$ and the level set is not a manifold. The cone $x^2 + y^2 = z^2$ fails at its tip for the same reason.

### Tangent spaces and differentials

**Chain rule.** For smooth $f : M \to N$ and $g : N \to P$, $d(g\circ f)_p = dg_{f(p)}\circ df_p$, because $(g\circ f\circ\gamma)'(0) = dg\big((f\circ\gamma)'(0)\big)$. In charts this is the product of Jacobian matrices. In particular, the coordinate expression of a tangent vector changes by the Jacobian of the transition map: if $\tilde x = \tau(x)$, then $\tilde v = D\tau(x)v$. Quantities built from tangent vectors must transform compatibly, and this is where the metric comes in.

**The tangent bundle.** $TM = \bigcup_pT_pM$ is itself a manifold of dimension $2n$, with charts $(x, v)$. A **vector field** assigns a tangent vector to each point, and the ODE $\dot p = X(p)$ on a manifold is solved chart by chart. Gradient flows, Hamiltonian flows and the flows of <a href="/math/ode/odes-and-flows/">ODEs</a> are all vector fields on manifolds.

### Riemannian metrics

**Induced metric.** If $M \subset \mathbb R^N$ and $p(x)$ is a parametrisation, the tangent vector with coordinates $v$ is $Jv$ with $J = Dp(x)$, so its length is $\lvert Jv\rvert$ and
$$
G(x) = J(x)^\top J(x).
$$
Latitude–longitude: $G = \operatorname{diag}(\cos^2\phi, 1)$. Stereographic: $G = \frac4{(1 + r^2)^2}I$ (§5).

**Transformation law.** Under a change of coordinates $\tilde x = \tau(x)$ with Jacobian $T = D\tau$, the metric transforms as $G = T^\top\tilde GT$, so that $v^\top Gv = \tilde v^\top\tilde G\tilde v$. Partial derivatives transform as $\nabla_xf = T^\top\nabla_{\tilde x}f$.

**Theorem 2 (Riemannian gradient).** In a chart, $\operatorname{grad}f = G^{-1}\nabla_xf$, and this vector does not depend on the chart. On a submanifold of $\mathbb R^N$ with the induced metric, $\operatorname{grad}f(p) = P_p\nabla\bar f(p)$, the orthogonal projection onto $T_pM$ of the Euclidean gradient of any smooth extension $\bar f$.

*Proof.* The defining condition is $g(\operatorname{grad}f, v) = df(v)$ for all $v$, which in coordinates is $(\operatorname{grad}f)^\top Gv = (\nabla_xf)^\top v$ for all $v$, so $G\operatorname{grad}f = \nabla_xf$. Chart independence: in new coordinates the candidate is $\tilde G^{-1}\nabla_{\tilde x}f = \tilde G^{-1}T^{-\top}\nabla_xf = T(T^{-1}\tilde G^{-1}T^{-\top})\nabla_xf = TG^{-1}\nabla_xf$, which is the same tangent vector expressed in the new coordinates. For a submanifold, $df_p(v) = \nabla\bar f(p)\cdot v$ for $v \in T_pM$, and $\nabla\bar f\cdot v = (P_p\nabla\bar f)\cdot v$ since $v$ is tangent; $P_p\nabla\bar f$ is tangent, so it is the gradient. $\square$

Among all unit tangent vectors, $-\operatorname{grad}f/\lVert\operatorname{grad}f\rVert$ decreases $f$ fastest, by Cauchy–Schwarz in the inner product $g$. Naive descent along $-\nabla_xf$ is steepest descent for the Euclidean metric of the chart, which has nothing to do with the manifold. The same principle in a different setting gives the natural gradient: on a family of probability distributions, use the Fisher information as $G$ (<Ref to="math/functional/information-geometry">information geometry</Ref>).

**Geodesics.** Minimising the energy $\frac12\int\dot x^\top G(x)\dot x\,dt$ gives the Euler–Lagrange equations
$$
\ddot x^k + \sum_{i,j}\Gamma^k_{ij}(x)\dot x^i\dot x^j = 0,\qquad \Gamma^k_{ij} = \tfrac12\sum_lG^{kl}\big(\partial_iG_{jl} + \partial_jG_{il} - \partial_lG_{ij}\big),
$$
the **geodesic equation**, with $\Gamma$ the Christoffel symbols. For a submanifold of $\mathbb R^N$ it says that a geodesic's acceleration is normal to $M$: it curves only as much as $M$ forces it to. On the sphere the geodesics are great circles, $\gamma(t) = \cos(t)p + \sin(t)v$ for a unit tangent $v$, and $d(p, q) = \arccos(p\cdot q)$. The **exponential map** $\exp_p(v)$ follows the geodesic from $p$ with initial velocity $v$ for unit time; its inverse near $p$ is the **logarithm** $\log_p$. On the sphere, $\log_p(q) = \theta\frac{q - (p\cdot q)p}{\lVert q - (p\cdot q)p\rVert}$ with $\theta = \arccos(p\cdot q)$.

**Curvature in one paragraph.** The metric determines whether the manifold is intrinsically curved: Gauss's Theorema Egregium says the curvature of a surface can be computed from $G$ alone, without looking at how it sits in space. A cylinder has zero curvature (it unrolls flat), a sphere of radius $R$ has curvature $1/R^2$, and that is why no map of the Earth is free of distortion. In general relativity, the curvature of spacetime's metric is gravity (<Ref to="physics/relativity/gravity">gravity</Ref>).

### Means and optimisation on manifolds

**Fréchet mean.** For points $q_1, \dots, q_m$ on $M$, minimise $C(p) = \frac12\sum_id(p, q_i)^2$. Where $d(\cdot, q)^2$ is smooth (away from the cut locus of $q$, the antipode on a sphere), $\operatorname{grad}\frac12d(\cdot, q)^2(p) = -\log_p(q)$. So the mean satisfies $\sum_i\log_p(q_i) = 0$: the data, viewed from $p$ along geodesics, balance out. This suggests the fixed-point iteration $p \leftarrow \exp_p\big(\frac1m\sum_i\log_p(q_i)\big)$, which is Riemannian gradient descent on $C$ with unit step. On the circle, $\log_p(q)$ is the signed arc from $p$ to $q$, so the mean is the naive mean in the coordinates centred at $p$, consistent with example (a). On a manifold of nonpositive curvature (such as positive definite matrices with their affine-invariant metric) the Fréchet mean is unique; on a sphere it is unique if the data lie inside a geodesic ball of radius less than $\pi/2$, that is, in an open hemisphere.

**Riemannian gradient descent.** $p_{k+1} = R_{p_k}\big(-\eta\operatorname{grad}f(p_k)\big)$, where $R_p : T_pM \to M$ is a **retraction**: any smooth map with $R_p(0) = p$ and $dR_p(0) = I$. The exponential map is one; cheaper choices are normalisation on the sphere and the QR or polar factor on $O(n)$ and Stiefel manifolds. Under geodesic convexity and smoothness assumptions the rates match those of Euclidean gradient descent. Example (g) is the power method's slower cousin: Riemannian GD on the Rayleigh quotient converges linearly at a rate set by the eigen-gap.

### The manifold hypothesis

The hypothesis is that high-dimensional data, such as images, audio and molecular conformations, lie near a manifold of much lower dimension $d$. Two consequences make it useful. First, statistical rates depend on $d$ rather than the ambient dimension: nearest-neighbour and kernel methods on data near a $d$-dimensional manifold behave as if the data lived in $\mathbb R^d$. Second, a generative model only needs to learn a map from a $d$-dimensional latent space onto the manifold.

**Estimating $d$.** If data are locally uniform on a $d$-dimensional manifold, the number of points within distance $r$ of a point grows like $r^d$. Levina and Bickel turned this into a maximum likelihood estimate: with $T_j(x)$ the distance to the $j$-th nearest neighbour,
$$
\hat d(x) = \Big(\frac1{k - 1}\sum_{j=1}^{k-1}\log\frac{T_k(x)}{T_j(x)}\Big)^{-1},
$$
averaged over $x$ (MacKay and Ghahramani suggested averaging the inverses, as the simulation does). For 3000 images of a blurred dot at random positions in a $32\times32$ frame, a 2-dimensional manifold in $\mathbb R^{1024}$, the estimate with $k = 10$ is $1.98$. PCA, which looks for a flat subspace, needs 16 components for 90% of the variance and 34 for 99%: the manifold is curved, so it spreads into many linear dimensions.

## 8. Pitfalls

- **Averaging in coordinates.** The mean of angles, rotations (as matrices or as Euler angles) or quaternions computed coordinate-wise is generally wrong. Use an extrinsic mean with projection, or the Fréchet mean.
- **Gradient steps in a chart.** Partial derivatives in coordinates are not a direction of steepest descent unless the chart is isometric. Multiply by $G^{-1}$, or work in an embedding and project.
- **Forgetting to stay on the manifold.** A Euclidean step leaves the sphere or $O(n)$. Retract after every step; for $O(n)$, the QR or polar decomposition restores orthogonality.
- **Using one chart globally.** Latitude–longitude is singular at the poles and stereographic coordinates blow up at one pole. Gimbal lock in Euler angles is the same problem for rotations.
- **Assuming means and geodesics are unique.** On compact manifolds such as spheres they need not be: antipodal points have infinitely many geodesics between them, and symmetric data have several Fréchet means.
- **Reading PCA's dimension as the intrinsic dimension.** A curved low-dimensional manifold can need many principal components (§7). Use local estimates.

## 9. Simulation

[`sims/manifolds.py`](/math/functional/manifolds/sims/manifolds/) checks the following:

- naive, extrinsic and Fréchet means of three sets of angles;
- the rank of the differential of $Q^\top Q$ and the dimension of $O(n)$;
- the transition map between the two stereographic charts;
- tangent vectors of the sphere and of $O(3)$;
- the chart gradient $G^{-1}\nabla f$ against the projected Euclidean gradient;
- Riemannian against naive chart gradient descent from several starting latitudes;
- Riemannian GD for the smallest eigenvector of a $200\times200$ matrix;
- chord, great-circle and parallel distances;
- PCA and nearest-neighbour dimension estimates for images of a moving dot.

## 12. Connections

- **← <Ref to="math/calculus/jacobians-and-hessians#jacobian">Jacobians</Ref>:** differentials, transition maps and induced metrics are Jacobians.
- **← <Ref to="math/linalg/subspaces-and-rank#rank-nullity">rank and nullity</Ref>:** tangent spaces of level sets are kernels, and the regular value theorem counts dimensions with rank–nullity.
- **→ <Ref to="math/functional/information-geometry">information geometry</Ref>:** statistical models as manifolds with the Fisher metric, and the natural gradient.
- **→ <a href="/math/geometry/riemannian-geometry/">Riemannian geometry</a>:** connections, curvature and geodesics in full.
- **→ <Ref to="physics/relativity/gravity">gravity</Ref>:** spacetime as a curved Lorentzian manifold.

## Further reading

- Lee, *Introduction to Smooth Manifolds*, ch. 1–3 and 13: manifolds, tangent spaces and Riemannian metrics with full proofs.
- Tu, *An Introduction to Manifolds*, ch. 1–8: a gentler route to the same material.
- Absil, Mahony and Sepulchre, *Optimization Algorithms on Matrix Manifolds* (2008): retractions and Riemannian optimisation, freely available.
- Levina and Bickel, "Maximum Likelihood Estimation of Intrinsic Dimension" (2004).
