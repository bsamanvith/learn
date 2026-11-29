# Multiple integrals and change of variables

The tour computed the Gaussian integral by squaring it, swapped the order of an iterated integral, watched
a map stretch small cells by $|\det DT|$, transformed densities through a one-dimensional flow, and
measured where volume and Gaussian mass sit in high dimensions. This text defines the integral over
regions in $\mathbb R^d$, proves Fubini's theorem for continuous functions and states the general version, proves
the change-of-variables formula (linear case completely, nonlinear case by local linearisation), derives
the density transformation rule, and proves the high-dimensional volume formulas.

Notation: $\mathbf x \in \mathbb R^d$, $d\mathbf x$ or $dV$ is $d$-dimensional volume, $\operatorname{vol}(S) = \int\mathbf 1_S$. A *box* is $R = [a_1, b_1] \times \dots \times [a_d, b_d]$. For a $C^1$ map $T: U \to \mathbb R^d$,
$DT(\mathbf x)$ is its $d\times d$ Jacobian matrix and $J_T(\mathbf x) = |\det DT(\mathbf x)|$. A *diffeomorphism* is a $C^1$ bijection with $C^1$ inverse.

## 1. Hook: a factor that keeps showing up

Integrate a density over a ball, change to polar coordinates, and an $r$ appears. Transform a Gaussian
random vector by a matrix $A$, and its density picks up $1/|\det A|$. Train a normalising flow, and the loss
has a $\log|\det|$ term that dominates the engineering. Compute the volume of a $d$-dimensional ball, and a
factor $r^{d-1}$ pushes everything to the surface.

All four are the same fact: a smooth map is locally linear, a linear map scales volume by the absolute
value of its determinant ([determinants](/math/linalg/determinants/)), and integrals add up volumes.

## 2. Intuition: cells and their images

Chop the domain into tiny cells. An integral is $\sum f(\text{cell})\cdot\operatorname{vol}(\text{cell})$. Now apply a map $T$. Each cell goes
to a slightly curved parallelogram whose volume is $J_T$ times the original, because on such a small scale
$T$ is indistinguishable from its linear part $DT$. So integrating over the image is the same as
integrating over the original domain with each cell's volume weighted by $J_T$.

For probability, the cell carries mass. Mass does not change when you move it, but volume does: where $T$
spreads cells apart ($J_T > 1$), the same mass occupies more room and the density drops; where $T$ squeezes,
the density rises. That is the whole density formula.

Iterated integrals are the special case where you do not move anything: you just add the cells in a
convenient order, a row at a time. The only danger is a function whose positive and negative parts are
both infinite, where the order of adding matters, exactly as for conditionally convergent series.

## 3. Definition

**Integral over a box.** Partition each side of $R$; this partitions $R$ into sub-boxes $R_\alpha$. Upper and lower sums
$U = \sum\sup_{R_\alpha}f\cdot\operatorname{vol}(R_\alpha)$ and $L$ are defined as in one variable, and $f$ is integrable if $\inf U = \sup L$, the value being $\int_Rf$.

**Integral over a region.** For a bounded region $D \subset R$, $\int_Df = \int_Rf\mathbf 1_D$, provided this exists. It does when $f$ is
continuous and the boundary of $D$ has volume zero (for example, when it is a finite union of graphs of
continuous functions).

**Iterated integral.** For $R = [a, b] \times [c, d]$, $\int_a^b\left(\int_c^df(x, y)dy\right)dx$.

**Change of variables data.** A diffeomorphism $T: U \to V$ between open sets of $\mathbb R^d$ and its Jacobian factor $J_T = |\det DT|$.

**Density of a random vector.** $\mathbf X$ has density $p$ if $P(\mathbf X \in A) = \int_Ap$ for (nice) sets $A$.

**Improper integrals on $\mathbb R^d$.** For $f \ge 0$, $\int_{\mathbb R^d}f = \lim_{n\to\infty}\int_{D_n}f$ along any increasing sequence of bounded regions $D_n$ exhausting
$\mathbb R^d$; for $f \ge 0$ the limit does not depend on the choice. For general $f$ require $\int|f| < \infty$.

## 4. Worked examples

### (a) Iterated integrals and changing the order

- $\iint_{[0,1]^2}xy^2\,dA = \int_0^1x\,dx\int_0^1y^2dy = \tfrac12\cdot\tfrac13 = \tfrac16$.
- Over the triangle $0 \le y \le x \le 1$: $\int_0^1\int_0^xxy\,dy\,dx = \int_0^1\tfrac{x^3}2dx = \tfrac18$.
- $\int_0^1\int_x^1e^{y^2}dy\,dx$. The region is $\{0 \le x \le y \le 1\}$; for fixed $y$, $x$ runs over $[0, y]$:
  $\int_0^1\int_0^ye^{y^2}dx\,dy = \int_0^1ye^{y^2}dy = \tfrac{e - 1}2 = 0.859141$.
- The failure: for $f = \frac{x^2 - y^2}{(x^2 + y^2)^2}$, $\frac{\partial}{\partial y}\frac y{x^2 + y^2} = f$, so $\int_0^1f\,dy = \frac1{1 + x^2}$ and $\int_0^1\int_0^1f\,dy\,dx = \frac\pi4$. By the
  antisymmetry $f(x, y) = -f(y, x)$ the other order gives $-\frac\pi4$. Fubini does not apply: in polar coordinates near $0$,
  $|f| = |\cos2\theta|/r^2$, and $\int\int\frac{|\cos2\theta|}{r^2}r\,dr\,d\theta$ diverges logarithmically.

### (b) Linear maps

$A = \begin{pmatrix}2 & 1\\ 0.5 & 1.5\end{pmatrix}$ has $\det A = 2.5$, and maps the unit square to a parallelogram of area $2.5$. The ellipse
$x^2/a^2 + y^2/b^2 \le 1$ is the image of the unit disc under $\operatorname{diag}(a, b)$, so its area is $ab\cdot\pi$: $18.85$ for $a = 3$, $b = 2$.

### (c) Polar and spherical coordinates

$T(r, \theta) = (r\cos\theta, r\sin\theta)$ has $\det DT = r$. So $\iint_{x^2+y^2\le1}(x^2 + y^2)\,dA = \int_0^{2\pi}\int_0^1r^3\,dr\,d\theta = \frac\pi2$.

Spherical coordinates $(r, \varphi, \theta) \mapsto (r\sin\varphi\cos\theta, r\sin\varphi\sin\theta, r\cos\varphi)$ have $\det = r^2\sin\varphi$. The unit ball has volume
$\int_0^{2\pi}\int_0^\pi\int_0^1r^2\sin\varphi\,dr\,d\varphi\,d\theta = 2\pi\cdot2\cdot\tfrac13 = \tfrac43\pi$, and $\int_{\mathbb R^3}e^{-\lVert\mathbf x\rVert^2}d\mathbf x = 4\pi\int_0^\infty r^2e^{-r^2}dr = 4\pi\cdot\tfrac{\sqrt\pi}4 = \pi^{3/2}$.

### (d) Transforming densities

- **Lognormal.** $X \sim \mathcal N(0, 1)$, $Y = e^X$. $T^{-1}(y) = \log y$, $|(T^{-1})'(y)| = 1/y$: $p_Y(y) = \frac{\varphi(\log y)}y$ for $y > 0$. At $y = 2$, $0.15687$
  (a histogram of a million samples: $0.1576$). Its mean is $e^{1/2} = 1.6487$, not $e^0$.
- **Affine.** $\mathbf Y = A\mathbf X + \mathbf b$ with $\mathbf X \sim \mathcal N(\mathbf 0, I)$: $p_{\mathbf Y}(\mathbf y) = \frac{\varphi_d(A^{-1}(\mathbf y - \mathbf b))}{|\det A|}$, which is the density of $\mathcal N(\mathbf b, AA^\top)$.
- **An affine coupling layer.** $T(x_1, x_2) = (x_1,\ x_2e^{s(x_1)} + t(x_1))$ with $s(x_1) = 0.5x_1$, $t(x_1) = x_1^2$. At $\mathbf x = (0.8, -0.3)$,
  $DT = \begin{pmatrix}1 & 0\\ 1.3762 & 1.4918\end{pmatrix}$, $\det = e^{0.4} = 1.49182$. For $\mathbf x \sim \mathcal N(0, I)$, the point $\mathbf y = T(\mathbf x) = (0.8, 0.1925)$ has
  $\log p_{\mathbf Y}(\mathbf y) = \log p_{\mathbf X}(\mathbf x) - \log\det DT = -2.20288 - 0.4 = -2.60288$.

### (e) High dimensions

$V_d = \pi^{d/2}/\Gamma(\tfrac d2 + 1)$ (Theorem 5): $V_1 = 2$, $V_2 = \pi$, $V_3 = 4.1888$, $V_4 = 4.9348$, $V_5 = 5.2638$, $V_6 = 5.1677$, $V_{10} = 2.5502$, $V_{20} = 0.0258$,
$V_{100} = 2.4\times10^{-40}$. The ball inscribed in the cube $[-1, 1]^d$ fills $78.5\%$ of it at $d = 2$, $0.25\%$ at $d = 10$ and $10^{-70}$ at $d = 100$.
The fraction of the ball within $\varepsilon$ of the surface is $1 - (1 - \varepsilon)^d$: for $\varepsilon = 0.01$, $2\%$, $9.6\%$, $63\%$ and $99.996\%$ at $d = 2, 10, 100, 1000$.

For $\mathbf X \sim \mathcal N(\mathbf 0, I_d)$, $\lVert\mathbf X\rVert$ has mean close to $\sqrt d$ and standard deviation close to $1/\sqrt2$ (Theorem 6). Simulated:
$0.797 \pm 0.60$ ($d = 1$), $3.08 \pm 0.70$ ($d = 10$), $9.97 \pm 0.71$ ($d = 100$), $31.61 \pm 0.71$ ($d = 1000$).

## 5. Faded example

Integrate $f(x, y) = x$ over the quarter annulus $1 \le x^2 + y^2 \le 4$, $x, y \ge 0$.

1. In polar coordinates the region is $\ \_\_ \le r \le \ \_\_$, $\ \_\_ \le \theta \le \ \_\_$.
2. The integrand times the Jacobian is $\ \_\_$.
3. The integral factorises as $\int\ \_\_\,d\theta\cdot\int\ \_\_\,dr = \ \_\_$.

<details><summary>Check</summary>

1. $1 \le r \le 2$, $0 \le \theta \le \pi/2$.
2. $r\cos\theta\cdot r = r^2\cos\theta$.
3. $\int_0^{\pi/2}\cos\theta\,d\theta\cdot\int_1^2r^2dr = 1\cdot\tfrac73 = \tfrac73$ (Monte Carlo: $2.3335$).
</details>

## 6. Quick checks

1. When can you swap the order of integration?
2. What is $dA$ in polar coordinates, and why?
3. Write $\log p_{\mathbf Y}$ for $\mathbf Y = T(\mathbf X)$.
4. Where is most of the mass of $\mathcal N(\mathbf 0, I_d)$ for large $d$?

<details><summary>Answers</summary>

1. When $f$ is continuous on a box, or more generally when $\iint|f| < \infty$ (Fubini), or when $f \ge 0$ (Tonelli, possibly with value $\infty$).
2. $r\,dr\,d\theta$: the polar map's Jacobian determinant is $r$; a cell of size $dr\times d\theta$ at radius $r$ is $dr$ by $r\,d\theta$.
3. $\log p_{\mathbf Y}(T\mathbf x) = \log p_{\mathbf X}(\mathbf x) - \log|\det DT(\mathbf x)|$.
4. In a shell of radius about $\sqrt d$ and thickness $O(1)$, far from the mode at $\mathbf 0$.
</details>

## 7. Theory

**Theorem 1 (Fubini for continuous functions).** If $f$ is continuous on $R = [a, b] \times [c, d]$, then
$g(x) = \int_c^df(x, y)dy$ is continuous and $\iint_Rf = \int_a^bg(x)dx = \int_c^d\int_a^bf(x, y)dx\,dy$.

*Proof.* $f$ is uniformly continuous on the compact $R$. Given $\varepsilon$, take $\delta$ with $|f(\mathbf p) - f(\mathbf q)| < \varepsilon$ when $|\mathbf p - \mathbf q| < \delta$; then
$|g(x) - g(x')| \le \varepsilon(d - c)$ for $|x - x'| < \delta$, so $g$ is continuous. For a partition into sub-rectangles $[x_{i-1}, x_i] \times [y_{j-1}, y_j]$,
$m_{ij}\Delta y_j \le \int_{y_{j-1}}^{y_j}f(x, y)dy \le M_{ij}\Delta y_j$ for every $x \in [x_{i-1}, x_i]$; sum over $j$ and integrate over $x$: $L(f, P) \le \int_a^bg \le U(f, P)$.
Since $f$ is integrable (uniform continuity again), $\int_a^bg = \iint_Rf$. The other order is symmetric. ∎

**Theorem 2 (Fubini–Tonelli, statement).** Let $f$ be measurable on $\mathbb R^m \times \mathbb R^n$. If $f \ge 0$, then
$\int f = \int\left(\int f\,d\mathbf y\right)d\mathbf x = \int\left(\int f\,d\mathbf x\right)d\mathbf y$, all three possibly $+\infty$ (Tonelli). If $\int|f| < \infty$, the same holds with all
quantities finite (Fubini). The proof needs the Lebesgue integral; see the Going deeper notes. In practice:
check $\int|f| < \infty$ by Tonelli in a convenient order, then swap freely.

**Theorem 3 (linear change of variables).** For an invertible matrix $A$ and integrable $f$,
$\int f(\mathbf y)d\mathbf y = |\det A|\int f(A\mathbf x)d\mathbf x$; in particular $\operatorname{vol}(A S) = |\det A|\operatorname{vol}(S)$.

*Proof.* Both sides are linear in $f$ and respect limits of upper and lower sums, so it suffices to prove
$\operatorname{vol}(AR) = |\det A|\operatorname{vol}(R)$ for boxes $R$. Both sides are multiplicative under composition ($\det(AB) = \det A\det B$), so it is enough to
check elementary matrices, into which every invertible $A$ factors. A diagonal scaling multiplies one side of
the box by $|c|$. A swap of coordinates permutes the sides. A shear $x_1 \mapsto x_1 + cx_2$ maps each slice $x_2 = \text{const}$
of the box to a translate of itself, so by Theorem 1 the volume is unchanged, and $\det = 1$. ∎

**Theorem 4 (change of variables).** Let $T: U \to V$ be a diffeomorphism of open sets in $\mathbb R^d$ and $f$ integrable on $V$. Then

$$
\int_Vf(\mathbf y)\,d\mathbf y = \int_Uf(T(\mathbf x))\,|\det DT(\mathbf x)|\,d\mathbf x .
$$

*Proof sketch.* It suffices to show $\operatorname{vol}(T(Q)) = \int_QJ_T$ for small cubes $Q \subset U$ with closure in $U$, and then sum over cubes
(both sides are additive) and approximate $f$ by step functions. Let $Q$ have centre $\mathbf c$ and side $h$. Since $DT$ is
uniformly continuous on a compact neighbourhood, for any $\eta > 0$ and $h$ small enough,
$T(\mathbf c + \mathbf u) = T(\mathbf c) + DT(\mathbf c)\mathbf u + \mathbf r(\mathbf u)$ with $|\mathbf r(\mathbf u)| \le \eta|\mathbf u|$ for $\mathbf u \in Q - \mathbf c$. So $T(Q)$ lies between the images under the affine map
$\mathbf u \mapsto T(\mathbf c) + DT(\mathbf c)\mathbf u$ of the cubes of side $h(1 \mp C\eta)$, where $C$ depends on $\lVert DT(\mathbf c)^{-1}\rVert$. By Theorem 3 these have volumes
$J_T(\mathbf c)h^d(1 \mp C\eta)^d$. Hence $|\operatorname{vol}T(Q) - J_T(\mathbf c)\operatorname{vol}(Q)| \le \varepsilon(\eta)\operatorname{vol}(Q)$ with $\varepsilon(\eta) \to 0$, and the same bound holds with $J_T(\mathbf c)$
replaced by $\frac1{\operatorname{vol}Q}\int_QJ_T$, by continuity of $J_T$. Summing over a fine grid of cubes gives the result. ∎ (Hubbard and Hubbard
§4.10 has every detail.)

The formula still holds if $T$ fails to be injective or to have invertible derivative on a set of volume zero,
which is how polar coordinates are used (the origin and the ray $\theta = 0$ are such a set).

**Corollary (the Gaussian integral).** $\int_{-\infty}^\infty e^{-x^2}dx = \sqrt\pi$.

*Proof.* Let $I_R = \int_{-R}^Re^{-x^2}dx$. By Theorem 1, $I_R^2 = \iint_{[-R,R]^2}e^{-(x^2+y^2)}dA$. The square contains the disc of radius $R$ and is
contained in the disc of radius $R\sqrt2$, and the integrand is positive, so with Theorem 4 in polar coordinates,
$\pi(1 - e^{-R^2}) \le I_R^2 \le \pi(1 - e^{-2R^2})$. Let $R \to \infty$. ∎ (At $R = 2$: $3.0841 \le 3.1123 \le 3.1405$.)

**Theorem 5 (density transformation).** Let $\mathbf X$ have density $p_{\mathbf X}$ on an open $U$, and $T: U \to V$ a diffeomorphism. Then $\mathbf Y = T(\mathbf X)$ has
density $p_{\mathbf Y}(\mathbf y) = p_{\mathbf X}(T^{-1}(\mathbf y))\,|\det DT^{-1}(\mathbf y)|$ on $V$, equivalently $p_{\mathbf Y}(T(\mathbf x)) = p_{\mathbf X}(\mathbf x)/|\det DT(\mathbf x)|$.

*Proof.* For $B \subseteq V$, $P(\mathbf Y \in B) = P(\mathbf X \in T^{-1}B) = \int_{T^{-1}B}p_{\mathbf X}(\mathbf x)d\mathbf x$. Apply Theorem 4 to the map $T^{-1}: V \to U$:
$= \int_Bp_{\mathbf X}(T^{-1}\mathbf y)|\det DT^{-1}(\mathbf y)|d\mathbf y$. This holds for all $B$, so the integrand is the density. The second form uses
$DT^{-1}(T\mathbf x) = DT(\mathbf x)^{-1}$ (chain rule) and $\det(M^{-1}) = 1/\det M$. ∎

For a composition $T = T_K \circ \dots \circ T_1$ the log-determinants add: $\log p_{\mathbf Y}(\mathbf y) = \log p_{\mathbf X}(\mathbf x_0) - \sum_k\log|\det DT_k(\mathbf x_{k-1})|$. A
normalising flow is such a composition, trained by maximising this over data, and every architecture
(coupling layers, autoregressive flows, residual flows) is a way to make the determinant cheap.

**Theorem 6 (volume of the ball, and the Gaussian shell).** (i) $V_d = \operatorname{vol}\{\lVert\mathbf x\rVert \le 1\} = \frac{\pi^{d/2}}{\Gamma(d/2 + 1)}$, and the surface
area of the unit sphere is $S_{d-1} = dV_d$. (ii) If $\mathbf X \sim \mathcal N(\mathbf 0, I_d)$, then $\mathbb E\lVert\mathbf X\rVert^2 = d$, $\operatorname{Var}\lVert\mathbf X\rVert^2 = 2d$, and
$\sqrt{d - 1} \le \mathbb E\lVert\mathbf X\rVert \le \sqrt d$, $\operatorname{Var}\lVert\mathbf X\rVert \le 1$.

*Proof.* (i) By scaling, the ball of radius $r$ has volume $V_dr^d$, so the shell $[r, r + dr]$ has volume $dV_dr^{d-1}dr$, i.e. in polar
coordinates $d\mathbf x = S_{d-1}r^{d-1}dr\,d\sigma$ with $S_{d-1} = dV_d$. Compute the Gaussian integral two ways: $\pi^{d/2} = \int_{\mathbb R^d}e^{-\lVert\mathbf x\rVert^2}d\mathbf x = S_{d-1}\int_0^\infty r^{d-1}e^{-r^2}dr = S_{d-1}\tfrac12\Gamma(\tfrac d2)$.
So $V_d = \frac{2\pi^{d/2}}{d\,\Gamma(d/2)} = \frac{\pi^{d/2}}{\Gamma(d/2 + 1)}$. The recursion $V_d = \frac{2\pi}dV_{d-2}$ shows the volume shrinks once $d > 2\pi$, i.e. after $d = 6$; it peaks at $d = 5$.
(ii) $\lVert\mathbf X\rVert^2 = \sum X_i^2$ with $\mathbb EX_i^2 = 1$ and $\operatorname{Var}X_i^2 = 2$. Jensen gives $\mathbb E\lVert\mathbf X\rVert \le \sqrt{\mathbb E\lVert\mathbf X\rVert^2} = \sqrt d$. For the lower bound, $\mathbb E\lVert\mathbf X\rVert = \sqrt2\,\Gamma(\frac{d+1}2)/\Gamma(\frac d2)$
(from the radial density) and log-convexity of $\Gamma$ gives $\ge\sqrt{d - 1}$. Then $\operatorname{Var}\lVert\mathbf X\rVert = d - (\mathbb E\lVert\mathbf X\rVert)^2 \le 1$. ∎

So the norm concentrates: its mean is $\sqrt d - O(1/\sqrt d)$ and its spread stays $O(1)$, about $1/\sqrt2$, while the radius grows. Sharper,
$P(|\lVert\mathbf X\rVert - \sqrt d| \ge t) \le 2e^{-ct^2}$ for an absolute constant $c$ (Vershynin, Theorem 3.1.1).

### Going deeper

- **The Lebesgue integral and Fubini–Tonelli.** Product measures make Theorem 2 a theorem about all
  measurable functions, which is what probability needs (independence is a product measure).
- **Differential forms.** $f\,dx_1\wedge\dots\wedge dx_d$ transforms with $\det DT$, not $|\det DT|$: integrals of forms over *oriented*
  regions. This is the setting of the general Stokes theorem in [vector calculus](/math/calculus/vector-calculus/).
- **Coarea and the smooth case without bijectivity.** For $T: \mathbb R^d \to \mathbb R^k$ with $k < d$, the coarea formula integrates over
  level sets with the factor $\sqrt{\det(DT\,DT^\top)}$; for injective maps into higher dimensions, the area formula uses
  $\sqrt{\det(DT^\top DT)}$, the volume of a parallelepiped spanned by the columns.
- **Continuous-time flows.** If $\dot{\mathbf x} = \mathbf v(\mathbf x, t)$, then $\frac d{dt}\log|\det D\Phi_t| = \nabla\cdot\mathbf v$ (Liouville's formula), so
  $\log p$ changes by $-\int\nabla\cdot\mathbf v\,dt$ along trajectories. This is how continuous normalising flows and the
  probability-flow ODE of diffusion models compute likelihoods, and it is the continuity equation in disguise.
- **High-dimensional geometry.** Most of a cube's volume is in its corners, random vectors are nearly
  orthogonal, and Lipschitz functions of Gaussians concentrate (Ball, *An Elementary Introduction to Modern
  Convex Geometry*; Vershynin, ch. 3, 5).

## 8. Pitfalls

- **Forgetting the Jacobian.** $\iint_{\text{disc}}1\,dr\,d\theta = 2\pi$ is not the disc's area; $\iint r\,dr\,d\theta = \pi$ is.
- **Wrong limits when swapping order.** Sketch the region; for each value of the outer variable, read off the
  range of the inner one.
- **Swapping order without checking $\int|f| < \infty$.** The counterexample in (a) is not exotic: any function that
  behaves like $1/r^2$ near a corner in two dimensions can do it.
- **$\det DT$ versus $\det DT^{-1}$.** In $p_{\mathbf Y}(\mathbf y) = p_{\mathbf X}(T^{-1}\mathbf y)|\det DT^{-1}(\mathbf y)|$ the determinant is of the *inverse* map at $\mathbf y$; using $DT$
  at $\mathbf y$ is a common bug. In log-likelihood code: $\log p_{\mathbf X}(\mathbf x) - \log|\det DT(\mathbf x)|$ at the *same* $\mathbf x$.
- **Non-injective maps.** $Y = X^2$ is two-to-one on $\mathbb R$; sum the contributions of both preimages.
- **Mode intuition in high dimension.** The most likely point of a Gaussian is not where its samples are.

## 9. Simulation

[`sims/multiple_integrals.py`](/math/calculus/multiple-integrals/sims/multiple_integrals/) squeezes the Gaussian integral between discs and squares,
checks each iterated integral on a grid (including the order swap and the inner integral of the Fubini
counterexample), estimates the ellipse and disc integrals by Monte Carlo, checks the lognormal density
and the coupling layer's Jacobian and log-likelihood, tabulates $V_d$ and the shell fractions, simulates
Gaussian norms in four dimensions, and tests Box–Muller.

## 12. Connections

- **← <Ref to="math/calculus/integrals">integrals</Ref>:** each iterated integral is a one-dimensional one; the Gaussian integral was promised there.
- **← <Ref to="math/linalg/determinants">determinants</Ref>:** $|\det A|$ is the volume of the image of the unit cube, the whole content of Theorem 3.
- **→ <Ref to="ml/generative/normalising-flows">normalising flows</Ref>:** Theorem 5 is the training objective, and coupling layers make the determinant triangular.
- **→ [vector calculus](/math/calculus/vector-calculus/):** flux and volume integrals, and the divergence that governs how a flow changes volume.
- **→ [multivariable chain rule](/math/calculus/multivariable-chain-rule/):** the chain rule for Jacobians is why log-determinants of composed maps add.

## Further reading

- Hubbard and Hubbard, *Vector Calculus, Linear Algebra, and Differential Forms*, ch. 4: integration in $\mathbb R^n$ with full proofs.
- MIT 18.02, Unit 3: double and triple integrals, with many worked problems.
- Papamakarios et al., *Normalizing Flows for Probabilistic Modeling and Inference* (2021), §2.
- Dinh, Sohl-Dickstein and Bengio, *Density Estimation Using Real NVP* (2017): coupling layers.
- Vershynin, *High-Dimensional Probability*, ch. 3: concentration of the norm.
