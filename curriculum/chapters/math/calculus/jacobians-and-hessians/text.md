# Jacobians and Hessians

The tour met two matrices: the Jacobian, which is what a map looks like up close and whose determinant
scales volume, and the Hessian, which is how a scalar function curves and whose eigenvalues classify
critical points and limit step sizes. This text proves that the Hessian is symmetric, derives the
second-order expansion and the second-derivative test, connects the Hessian to convexity and to the
stability of gradient descent, states the change-of-variables formula behind normalising flows, and shows
how to multiply by a Jacobian or Hessian without ever forming it.

Notation: $f: U \to \mathbb R$ with $U \subseteq \mathbb R^n$ open. $f$ is $C^k$ if all its partial derivatives up to order $k$ exist and are
continuous. $\nabla f$ is the gradient (a column), $H = \nabla^2f$ the Hessian, $Df$ or $J$ the Jacobian of a vector function.
$A \succ 0$ means positive definite ($\mathbf v^\top A\mathbf v > 0$ for $\mathbf v \ne \mathbf 0$) and $A \succeq 0$ positive semidefinite.

## 1. Hook: a flat spot that isn't the bottom

You train a network and the loss stops moving: the gradient is essentially zero. Are you at a minimum? In
two dimensions you could look. With a billion weights you can't, but you can ask what the loss does
in every direction at once. The answer is the Hessian. If all its eigenvalues are positive, every direction
curves up and you're in a bowl. If some are negative, you're on a saddle, and there is a direction downhill.

Research on the loss landscapes of large networks found that most flat spots in high dimensions are
saddles, not bad minima: for a random symmetric matrix, having *every* eigenvalue positive becomes very
unlikely as the dimension grows. Gradient descent with a little noise slides off saddles. The tool that makes
these statements precise is the Hessian, and the tool that makes it computable is the Hessian–vector product.

## 2. Intuition: tilt and curvature

The gradient says which way the ground tilts. The Hessian says how the tilt changes as you move. Pick a unit
direction $\mathbf u$ and walk along it: the height is $g(t) = f(\mathbf x + t\mathbf u)$, a function of one variable, with

$$
g'(0) = \nabla f\cdot\mathbf u, \qquad g''(0) = \mathbf u^\top H\mathbf u .
$$

So $\mathbf u^\top H\mathbf u$ is the curvature in direction $\mathbf u$. As $\mathbf u$ turns, it varies between the smallest and largest eigenvalues of
$H$, reached along the eigenvectors (that is the [spectral theorem](/math/linalg/spectral-theorem/)'s Rayleigh quotient). A bowl curves up in
every direction; a saddle up in some and down in others; a trough is flat in one.

For a vector function, the Jacobian plays the role of the derivative: a tiny square of side $h$ at $\mathbf x$ is mapped
to (nearly) the parallelogram spanned by $hJ\mathbf e_1$ and $hJ\mathbf e_2$, whose area is $|\det J|h^2$. That is the whole content of
the change-of-variables formula.

Limits of the picture: the quadratic model is only local. It says nothing about what happens a long
way off, and at a degenerate critical point (a zero eigenvalue) the cubic and quartic terms decide.

## 3. Definition

**Jacobian.** For $f: U \to \mathbb R^m$ differentiable at $\mathbf x$, $J_f(\mathbf x) = Df(\mathbf x) \in \mathbb R^{m\times n}$ with $J_{ij} = \partial f_i/\partial x_j$. When $m = n$,
$\det J_f(\mathbf x)$ is the **Jacobian determinant**.

**Hessian.** For $f: U \to \mathbb R$ twice differentiable at $\mathbf x$, the **Hessian** is $H(\mathbf x) = D(\nabla f)(\mathbf x)$, the Jacobian of the gradient:

$$
H_{ij}(\mathbf x) = \frac{\partial}{\partial x_j}\frac{\partial f}{\partial x_i}(\mathbf x).
$$

**Critical point.** $\mathbf x^*$ with $\nabla f(\mathbf x^*) = \mathbf 0$. It is **nondegenerate** if $H(\mathbf x^*)$ is invertible. A nondegenerate critical point is a
**local minimum**, **local maximum** or **saddle** according as $H$ is positive definite, negative definite, or indefinite
(Theorem 3 justifies the names). The number of negative eigenvalues is its **index**.

**Products.** For $\mathbf v \in \mathbb R^n$: the **JVP** $J\mathbf v$, the **VJP** $\mathbf v^\top J$ (for $\mathbf v \in \mathbb R^m$), and the **HVP** $H\mathbf v$.

## 4. Worked examples

### (a) Two Jacobians

The complex square $f(x, y) = (x^2 - y^2, 2xy)$ has $J = \begin{pmatrix}2x & -2y\\ 2y & 2x\end{pmatrix}$, $\det J = 4(x^2 + y^2)$. At $(1, 0.5)$,
$J = \begin{pmatrix}2 & -1\\1 & 2\end{pmatrix}$ with determinant $5$: a small square near $(1, 0.5)$ comes out rotated, $\sqrt5 \approx 2.24$ times
longer on each side, and $5$ times larger in area. Polar coordinates have $\det J = r$ (the chain rule chapter).

### (b) A change of variables

$X \sim \mathcal N(0, 1)$ and $Y = e^X$. The map $x \mapsto e^x$ has $J = e^x$, so $p_Y(y) = p_X(\log y)/y$. At $y = 2$:
$p_Y(2) = \varphi(\log 2)/2 = 0.15687$, the log-normal density. A normalising flow does exactly this in $\mathbb R^n$,
adding $-\log|\det J|$ to the log-density at each layer.

### (c) Classifying critical points

- $f = x^3 - 3x + y^2$: $\nabla f = (3x^2 - 3, 2y) = \mathbf 0$ at $(\pm1, 0)$. $H = \operatorname{diag}(6x, 2)$. At $(1, 0)$: $\operatorname{diag}(6, 2) \succ 0$, a minimum with
  $f = -2$. At $(-1, 0)$: $\operatorname{diag}(-6, 2)$, a saddle with $f = 2$.
- $f = (x^2 - 1)^2 + (y - x/2)^2$: $\nabla f = \big(4x(x^2 - 1) - (y - \tfrac x2),\ 2(y - \tfrac x2)\big)$. The second component forces $y = x/2$, then
  $4x(x^2 - 1) = 0$: critical points $(0, 0)$ and $(\pm1, \pm\tfrac12)$. $H = \begin{pmatrix}12x^2 - 3.5 & -1\\ -1 & 2\end{pmatrix}$. At the origin the eigenvalues are
  $-3.68$ and $2.18$: a saddle between two wells. At $(\pm1, \pm\tfrac12)$ they are $8.65$ and $1.85$: minima.
- $f = x^3 - 3xy^2$ (monkey saddle): $\nabla f = \mathbf 0$ only at the origin, where $H = 0$. Along the three lines at angles
  $0, 2\pi/3, 4\pi/3$, $f$ goes up on one side and down on the other: neither a minimum, maximum nor ordinary saddle.

### (d) Two Hessians from machine learning

- **Logistic regression.** The mean log-loss has $H = \frac1n X^\top\operatorname{diag}\big(s_i(1 - s_i)\big)X$ with $s_i = \sigma(\mathbf x_i^\top\mathbf w)$ ([matrix calculus](/math/calculus/matrix-calculus/), MC.5).
  It is positive semidefinite everywhere, so the loss is convex. For rows $(1, 2), (1, -1), (1, 0.5)$ and
  $\mathbf w = (0.2, -0.4)$: $\mathbf s = (0.354, 0.646, 0.5)$ and the sum (without $\frac1n$) is $\begin{pmatrix}0.708 & 0.354\\ 0.354 & 1.206\end{pmatrix}$, eigenvalues $0.52$ and $1.39$.
- **Softmax cross-entropy** in the logits: $H = \operatorname{diag}(\mathbf p) - \mathbf p\mathbf p^\top$. For $\mathbf p = (0.7, 0.2, 0.1)$ the eigenvalues are $0$, $0.126$ and
  $0.334$. The zero eigenvalue has eigenvector $\mathbf 1$: shifting all logits equally doesn't change the loss.

### (e) The banana's curvature, by power iteration

$f = (1 - x)^2 + 5(y - x^2)^2$ has its minimum at $(1, 1)$ with $H = \begin{pmatrix}42 & -20\\ -20 & 10\end{pmatrix}$, eigenvalues $51.6125$ and $0.3875$,
condition number $133$. Power iteration with Hessian–vector products computed as finite differences of
the gradient, $H\mathbf v \approx (\nabla f(\mathbf x + \epsilon\mathbf v) - \nabla f(\mathbf x - \epsilon\mathbf v))/2\epsilon$, gives $42.0$, $51.6118$, $51.61250$ in three steps, without ever forming $H$.

## 5. Faded example

Classify the critical points of $f(x, y) = x^2 + xy + y^2 - 3x$.

1. $\nabla f = (\underline{\quad},\ \underline{\quad})$; it vanishes at $\underline{\quad}$.
2. $H = \underline{\quad}$, with trace $\underline{\quad}$ and determinant $\underline{\quad}$.
3. So the eigenvalues are $\underline{\quad}$ and the point is a $\underline{\quad}$, with $f = \underline{\quad}$.
4. Is it the global minimum? $\underline{\quad}$

<details><summary>Check</summary>

1. $(2x + y - 3,\ x + 2y)$; solving, $x = 2$, $y = -1$.
2. $\begin{pmatrix}2 & 1\\1 & 2\end{pmatrix}$, trace $4$, determinant $3$.
3. $3$ and $1$, both positive: a minimum, $f(2, -1) = 4 - 2 + 1 - 6 = -3$.
4. Yes: $H$ is constant and positive definite, so $f$ is strictly convex (Theorem 4) and a local minimum is the global one.
</details>

## 6. Quick checks

1. What is the Hessian of $\tfrac12\mathbf x^\top A\mathbf x + \mathbf b^\top\mathbf x$ for symmetric $A$?
2. Why is the Hessian of a $C^2$ function symmetric?
3. At a critical point $H$ has eigenvalues $3, 0, 2$. What can you conclude?
4. How much does one Hessian–vector product cost, compared with a gradient?

<details><summary>Answers</summary>

1. $A$.
2. Schwarz's theorem: continuous mixed partials are equal, $\partial_i\partial_jf = \partial_j\partial_if$.
3. Not a maximum and not a strict saddle along those axes, but the test is inconclusive: higher-order terms along the zero eigenvector decide.
4. A small constant multiple (a few gradients), by differentiating $\nabla f\cdot\mathbf v$ in reverse mode.
</details>

## 7. Theory

**Theorem 1 (Schwarz–Clairaut).** If $\partial_i\partial_jf$ and $\partial_j\partial_if$ exist near $\mathbf x$ and are continuous at $\mathbf x$, they are equal there.
So the Hessian of a $C^2$ function is symmetric.

*Proof.* Work in the plane of coordinates $i, j$ and write $f(x, y)$. Consider the mixed difference

$$
\Delta(h) = f(x + h, y + h) - f(x + h, y) - f(x, y + h) + f(x, y).
$$

With $\phi(s) = f(s, y + h) - f(s, y)$, $\Delta = \phi(x + h) - \phi(x) = h\phi'(\xi) = h\big(\partial_xf(\xi, y + h) - \partial_xf(\xi, y)\big)$ for some $\xi$ between $x$ and $x + h$,
by the mean value theorem; applying it again in the second variable, $\Delta = h^2\,\partial_y\partial_xf(\xi, \eta)$. Grouping the four terms the
other way gives $\Delta = h^2\,\partial_x\partial_yf(\xi', \eta')$. Divide by $h^2$ and let $h \to 0$: both points tend to $(x, y)$, and continuity gives
$\partial_y\partial_xf = \partial_x\partial_yf$. ∎

Continuity matters. $f = xy(x^2 - y^2)/(x^2 + y^2)$, $f(\mathbf 0) = 0$, is $C^1$ with all second partials existing, yet
$\partial_y\partial_xf(\mathbf 0) = -1$ while $\partial_x\partial_yf(\mathbf 0) = +1$ (§9 checks it numerically).

**Theorem 2 (second-order expansion).** If $f$ is $C^2$ near $\mathbf x$, then

$$
f(\mathbf x + \mathbf h) = f(\mathbf x) + \nabla f(\mathbf x)^\top\mathbf h + \tfrac12\mathbf h^\top H(\mathbf x)\,\mathbf h + o(\lVert\mathbf h\rVert^2),
$$

and more precisely $f(\mathbf x + \mathbf h) = f(\mathbf x) + \nabla f(\mathbf x)^\top\mathbf h + \tfrac12\mathbf h^\top H(\mathbf x + \theta\mathbf h)\mathbf h$ for some $\theta \in (0, 1)$.

*Proof.* Let $g(t) = f(\mathbf x + t\mathbf h)$. By the chain rule $g'(t) = \nabla f(\mathbf x + t\mathbf h)^\top\mathbf h$ and $g''(t) = \mathbf h^\top H(\mathbf x + t\mathbf h)\mathbf h$. Taylor's theorem in one
variable with Lagrange remainder ([Taylor series](/math/calculus/taylor-series/)) gives $g(1) = g(0) + g'(0) + \tfrac12g''(\theta)$, the second form. For the
first, $|\mathbf h^\top(H(\mathbf x + \theta\mathbf h) - H(\mathbf x))\mathbf h| \le \lVert H(\mathbf x + \theta\mathbf h) - H(\mathbf x)\rVert\,\lVert\mathbf h\rVert^2 = o(\lVert\mathbf h\rVert^2)$ by continuity of $H$. ∎

**Theorem 3 (second-derivative test).** Let $f$ be $C^2$ near a critical point $\mathbf x^*$ and $H = H(\mathbf x^*)$ with eigenvalues
$\lambda_1 \ge \dots \ge \lambda_n$.

1. If $H \succ 0$, $\mathbf x^*$ is a strict local minimum; more precisely $f(\mathbf x^* + \mathbf h) \ge f(\mathbf x^*) + \tfrac14\lambda_n\lVert\mathbf h\rVert^2$ for small $\mathbf h$.
2. If $H$ has a negative eigenvalue, $\mathbf x^*$ is not a local minimum; if it has eigenvalues of both signs, it is a saddle.
3. If $\mathbf x^*$ is a local minimum, then $H \succeq 0$ (second-order necessary condition).

*Proof.* (1) By Theorem 2, $f(\mathbf x^* + \mathbf h) - f(\mathbf x^*) = \tfrac12\mathbf h^\top H\mathbf h + r(\mathbf h)$ with $r = o(\lVert\mathbf h\rVert^2)$. By the Rayleigh bound $\mathbf h^\top H\mathbf h \ge \lambda_n\lVert\mathbf h\rVert^2$,
and for small $\mathbf h$, $|r(\mathbf h)| \le \tfrac14\lambda_n\lVert\mathbf h\rVert^2$. (2) Along a unit eigenvector $\mathbf q$ with eigenvalue $\lambda < 0$,
$f(\mathbf x^* + t\mathbf q) - f(\mathbf x^*) = \tfrac12\lambda t^2 + o(t^2) < 0$ for small $t \ne 0$: there are lower points arbitrarily close. With a positive eigenvalue
too, there are higher points as well. (3) is the contrapositive of the first half of (2). ∎

The test is silent when $H \succeq 0$ is singular: $x^2 + y^4$, $x^2$ and $x^2 - y^4$ all have $H(\mathbf 0) = \operatorname{diag}(2, 0)$ and are a strict
minimum, a non-strict minimum, and a saddle.

**Theorem 4 (convexity).** A $C^2$ function on an open convex set is convex if and only if $H(\mathbf x) \succeq 0$ everywhere. If
$H(\mathbf x) \succ 0$ everywhere it is strictly convex, and any critical point is the unique global minimum.

*Proof.* $f$ is convex iff its restriction $g(t) = f(\mathbf x + t\mathbf h)$ to every line is convex, iff $g'' \ge 0$ for every line (the
one-variable fact), iff $\mathbf h^\top H(\mathbf x + t\mathbf h)\mathbf h \ge 0$ for all $\mathbf x$, $\mathbf h$, $t$. For the last claim: a critical point of a convex
$f$ satisfies $f(\mathbf y) \ge f(\mathbf x^*) + \nabla f(\mathbf x^*)^\top(\mathbf y - \mathbf x^*) = f(\mathbf x^*)$, and strict convexity makes the inequality strict for $\mathbf y \ne \mathbf x^*$. ∎

**Theorem 5 (stability of gradient descent).** Let $\mathbf x^*$ be a critical point with $H = H(\mathbf x^*) \succ 0$ and eigenvalues
$\lambda_1 \ge \dots \ge \lambda_n > 0$. The linearised iteration $\mathbf e_{k+1} = (I - \eta H)\mathbf e_k$ of gradient descent converges for every $\mathbf e_0$ if and
only if $0 < \eta < 2/\lambda_1$. Its rate is $\max_i|1 - \eta\lambda_i|$, minimised at $\eta = 2/(\lambda_1 + \lambda_n)$ with value $(\kappa - 1)/(\kappa + 1)$, $\kappa = \lambda_1/\lambda_n$.

*Proof.* $\nabla f(\mathbf x^* + \mathbf e) = H\mathbf e + o(\lVert\mathbf e\rVert)$, so $\mathbf x_{k+1} - \mathbf x^* = (I - \eta H)\mathbf e_k + o(\lVert\mathbf e_k\rVert)$. In the eigenbasis of $H$, $I - \eta H$ is
$\operatorname{diag}(1 - \eta\lambda_i)$, and powers of it tend to zero iff every $|1 - \eta\lambda_i| < 1$, iff $\eta\lambda_i \in (0, 2)$ for all $i$. The largest
factor is $\max(|1 - \eta\lambda_1|, |1 - \eta\lambda_n|)$, smallest when the two are equal: $\eta\lambda_1 - 1 = 1 - \eta\lambda_n$. ∎
(For a quadratic the linearisation is exact; otherwise the statement is local, by a standard perturbation argument.)

**Theorem 6 (change of variables).** Let $f: U \to V$ be a $C^1$ bijection between open sets of $\mathbb R^n$ with $\det J_f \ne 0$
everywhere. If $X$ has density $p_X$ on $U$, then $Y = f(X)$ has density

$$
p_Y(\mathbf y) = p_X\big(f^{-1}(\mathbf y)\big)\,\big|\det J_f(f^{-1}(\mathbf y))\big|^{-1}, \qquad \log p_Y(\mathbf y) = \log p_X(\mathbf x) - \log|\det J_f(\mathbf x)| .
$$

*Proof sketch.* For a small box $B$ around $\mathbf x$ of volume $\operatorname{vol}(B)$, $f(B)$ is nearly the parallelepiped $f(\mathbf x) + J_f(\mathbf x - \cdot)$ of
volume $|\det J_f(\mathbf x)|\operatorname{vol}(B)$ (the determinant is the volume scale of a linear map), and $P(Y \in f(B)) = P(X \in B) \approx p_X(\mathbf x)\operatorname{vol}(B)$.
Dividing gives the formula; the rigorous version is the change-of-variables theorem for integrals (Hubbard §4.10). ∎

**Theorem 7 (cost of products).** If $f: \mathbb R^n \to \mathbb R$ and its gradient can be evaluated by a program, then $H\mathbf v$ can be
computed exactly at a constant multiple of the cost of one gradient.

*Proof.* $H\mathbf v = \nabla_\mathbf x\phi$ for the scalar function $\phi(\mathbf x) = \nabla f(\mathbf x)^\top\mathbf v$, because $\partial_j\phi = \sum_i\partial_j\partial_if\,v_i = (H\mathbf v)_j$ by symmetry. $\phi$ costs about
one gradient to evaluate, and reverse mode gives its gradient at a constant multiple of that cost (the
cheap-gradient principle of the [chain rule chapter](/math/calculus/multivariable-chain-rule/)). Equivalently, run forward mode through the gradient
computation in direction $\mathbf v$ ("forward-over-reverse"). ∎

### Going deeper

- **The Morse lemma.** Near a nondegenerate critical point there are coordinates in which
  $f = f(\mathbf x^*) - y_1^2 - \dots - y_k^2 + y_{k+1}^2 + \dots + y_n^2$: the quadratic model isn't just an approximation, it is the function, up to a change of
  variables. $k$ is the index.
- **Gauss–Newton and Fisher.** For a loss $\ell(F(\mathbf w))$ with network output $F$, the chain rule gives
  $H = J^\top\nabla^2\ell\,J + \sum_k\partial_k\ell\,\nabla^2F_k$. Dropping the second term gives the Gauss–Newton matrix $J^\top\nabla^2\ell\,J \succeq 0$, and for
  log-likelihoods its expectation is the Fisher information. Natural gradient and K-FAC are built on it.
- **Spectra of network Hessians.** Measured with Lanczos iterations on HVPs, the Hessians of trained networks
  typically show a bulk of eigenvalues near zero and a few large outliers, roughly one per class. Flat
  directions are the norm, which is why "the" minimum is really a connected valley.
- **Sharpness.** Whether flatter minima generalise better is debated: sharpness changes under
  reparametrisations that leave the function unchanged, so it has to be measured carefully.

## 8. Pitfalls

- **Index order.** $H_{ij} = \partial_j\partial_if$ versus $\partial_i\partial_jf$ only matters when $f$ isn't $C^2$, which for networks happens at ReLU kinks.
  Frameworks then return one convention.
- **The test on a singular Hessian.** Zero eigenvalues mean "look at higher order", not "minimum". Many
  network minima are degenerate in thousands of directions.
- **Jacobian determinant sign.** Densities use $|\det J|$. A flow layer with $\det J < 0$ (a reflection) is fine, but the
  log-density uses $\log|\det J|$.
- **Forming the Hessian.** $n^2$ entries are fine for $n = 100$, hopeless for $n = 10^6$. Use HVPs, and solve Newton systems
  with conjugate gradients.
- **Finite-difference HVPs.** $(\nabla f(\mathbf x + \epsilon\mathbf v) - \nabla f(\mathbf x - \epsilon\mathbf v))/2\epsilon$ is convenient but loses digits (see the gradient check in
  [matrix calculus](/math/calculus/matrix-calculus/)); exact HVPs by autodiff are as cheap and exact.

## 9. Simulation

[`sims/jacobians_hessians.py`](/math/calculus/jacobians-and-hessians/sims/jacobians_hessians/) computes the Jacobians and the area
scaling of example (a) by mapping a small square, checks the log-normal density by Monte Carlo, classifies
every critical point of (c), checks the asymmetric mixed partials of the counterexample to Theorem 1,
builds both ML Hessians of (d), runs power iteration with finite-difference HVPs on the banana, and shows
gradient descent on $\tfrac12(x^2 + 10y^2)$ converging at $\eta = 0.19$ and diverging at $\eta = 0.21$.

## 12. Connections

- **← <Ref to="math/calculus/multivariable-chain-rule">the chain rule</Ref>:** the Jacobian is its matrix, and the HVP is the chain rule applied to $\nabla f\cdot\mathbf v$.
- **← <Ref to="math/linalg/eigenvectors">eigenvectors</Ref> and the <Ref to="math/linalg/spectral-theorem">spectral theorem</Ref>:** the Hessian is symmetric, so its eigen-directions are perpendicular principal curvatures.
- **→ <Ref to="math/optimisation/second-order-methods">second-order methods</Ref>:** Newton's method solves $H\mathbf s = -\nabla f$; Gauss–Newton replaces $H$ by $J^\top J$.
- **→ <Ref to="ml/nn/training-deep-networks">training deep networks</Ref>:** learning-rate limits, warm-up and the edge of stability are Theorem 5 in practice.
- **→ <Ref to="ml/generative/normalising-flows">normalising flows</Ref>:** Theorem 6, with layers designed so that $\log|\det J|$ is cheap.
- **→ [Taylor series](/math/calculus/taylor-series/):** the one-variable theorem behind Theorem 2, and the series beyond second order.

## Further reading

- Hubbard and Hubbard, *Vector Calculus, Linear Algebra, and Differential Forms*, §3.3–3.6.
- Nocedal and Wright, *Numerical Optimization*, ch. 2 (optimality conditions) and §7.1 (Hessian-free Newton).
- Pearlmutter, "Fast exact multiplication by the Hessian" (Neural Computation 1994).
- Cohen, Kaur, Li, Kolter and Talwalkar, "Gradient descent on neural networks typically occurs at the edge of stability" (2021).
- Deisenroth, Faisal and Ong, *Mathematics for Machine Learning*, §5.3–5.8.
