# Lagrange multipliers and the KKT conditions

The tour balanced forces: at a constrained optimum, the objective's pull is cancelled by pushes from
the constraints in contact. This text makes that precise. It proves Lagrange's theorem for equality
constraints, derives the Karush–Kuhn–Tucker conditions for inequalities and shows exactly when they can
fail, proves that for convex problems they are sufficient, and works four examples machine learning
depends on: maximum entropy, the support vector machine, water-filling and the trust region. The numbers
are checked by [`sims/lagrange_kkt.py`](/math/optimisation/lagrange-and-kkt/sims/lagrange_kkt/).

Notation: the problem is

$$
\text{(P)}\qquad \min_{\mathbf x\in\mathbb R^d} f(\mathbf x) \quad\text{subject to}\quad g_j(\mathbf x) = 0\ (j = 1..p), \qquad h_i(\mathbf x) \le 0\ (i = 1..m),
$$

with all functions continuously differentiable. The **feasible set** is the set of points satisfying every
constraint, $p^*$ is the optimal value, and at a feasible $\mathbf x$ the **active set** is $A(\mathbf x) = \{i : h_i(\mathbf x) = 0\}$.
A maximisation problem is $\min(-f)$, and a constraint $h \ge 0$ is $-h \le 0$; getting these signs right is half the battle.

## 1. Hook: where does the marble stop?

A marble rolls in the bowl $f(x, y) = (x - 2)^2 + 2(y - 1.5)^2$, whose bottom is at $(2, 1.5)$. A circular fence
$x^2 + y^2 \le 1$ keeps it near the origin. Where does it come to rest, and how hard does it press on the fence?
Searching the circle numerically gives $(0.664, 0.748)$. The multiplier, $\lambda = 2.01$, answers the second question,
and also a third that seems unrelated: if the fence were let out so that $x^2 + y^2 \le 1 + c$, the best value of $f$
would drop at rate $2.01$ per unit of $c$. Force and price are the same number.

## 2. Intuition: forces that balance

At an unconstrained minimum, $\nabla f = \mathbf 0$: no direction is downhill. At a constrained one, downhill directions
exist, but each is blocked by some constraint. Think of $-\nabla f$ as a force pulling the point downhill.

- An **equality constraint** $g = 0$ is a rail: it can push either way, perpendicular to itself, along $\pm\nabla g$.
- An **inequality** $h \le 0$ is a wall. $\nabla h$ points out of the feasible region, so the wall's push is $-\lambda\nabla h$ with
  $\lambda \ge 0$: back into the region, never out of it. And it pushes only if you touch it.

Equilibrium is $-\nabla f = \sum_j\nu_j\nabla g_j + \sum_i\lambda_i\nabla h_i$ with $\lambda_i \ge 0$, and $\lambda_i = 0$ for walls you don't touch.
The limits of the picture: forces are linear approximations. The argument needs the constraints to look like their
tangent planes near $\mathbf x^*$, and a constraint whose gradient vanishes has no tangent plane worth the name. Section 7
handles both.

## 3. Definition: the Lagrangian and the KKT conditions

**Lagrangian.** With multipliers $\boldsymbol\nu \in \mathbb R^p$ for the equalities and $\boldsymbol\lambda \in \mathbb R^m$ for the inequalities,

$$
\mathcal L(\mathbf x, \boldsymbol\lambda, \boldsymbol\nu) = f(\mathbf x) + \sum_{i=1}^m\lambda_ih_i(\mathbf x) + \sum_{j=1}^p\nu_jg_j(\mathbf x).
$$

**KKT conditions.** A point $\mathbf x^*$ with multipliers $(\boldsymbol\lambda^*, \boldsymbol\nu^*)$ satisfies the KKT conditions if

$$
\begin{aligned}
&\nabla f(\mathbf x^*) + \textstyle\sum_i\lambda_i^*\nabla h_i(\mathbf x^*) + \sum_j\nu_j^*\nabla g_j(\mathbf x^*) = \mathbf 0 && \text{(stationarity: } \nabla_{\mathbf x}\mathcal L = \mathbf 0)\\
&g_j(\mathbf x^*) = 0,\quad h_i(\mathbf x^*) \le 0 && \text{(primal feasibility)}\\
&\lambda_i^* \ge 0 && \text{(dual feasibility)}\\
&\lambda_i^*\,h_i(\mathbf x^*) = 0 \text{ for every } i && \text{(complementary slackness).}
\end{aligned}
$$

**Constraint qualifications.** *LICQ* holds at a feasible $\mathbf x$ if the gradients $\{\nabla g_j(\mathbf x)\}_j \cup \{\nabla h_i(\mathbf x)\}_{i\in A(\mathbf x)}$
are linearly independent. *Slater's condition* holds for a convex problem (each $h_i$ convex, each $g_j$ affine) if some
$\mathbf x$ satisfies every equality and every inequality strictly, $h_i(\mathbf x) < 0$.

## 4. Worked examples

### (a) The marble and the fence

Minimise $f = (x-2)^2 + 2(y-1.5)^2$ subject to $h = x^2 + y^2 - 1 \le 0$. The unconstrained minimum $(2, 1.5)$ is infeasible, so
the constraint must be active. Stationarity: $2(x - 2) + 2\lambda x = 0$ and $4(y - 1.5) + 2\lambda y = 0$, so
$x = \frac{2}{1 + \lambda}$ and $y = \frac{3}{2 + \lambda}$. The active constraint $x^2 + y^2 = 1$ is one equation in $\lambda$; its positive root
is $\lambda = 2.012$, giving $\mathbf x^* = (0.664, 0.748)$ and $f^* = 2.917$. Check: $\nabla f = (-2.672, -3.008)$ and $\nabla h = (1.328, 1.496)$,
and $-2.672 + 2.012 \times 1.328 \approx 0$, $-3.008 + 2.012\times1.496 \approx 0$. The sim confirms by brute force on the circle that
$df^*/dc = -2.012$ when the radius-squared is $1 + c$.

### (b) Maximum entropy gives softmax

Maximise $H(\mathbf p) = -\sum_kp_k\log p_k$ over distributions on $\{1, \dots, 6\}$ with $\sum_kkp_k = 4.5$. As a minimisation of $-H$,
$\mathcal L = \sum_kp_k\log p_k + \alpha(1 - \sum_kp_k) + \beta(4.5 - \sum_kkp_k)$. Stationarity in $p_k$: $\log p_k + 1 - \alpha - \beta k = 0$, so
$p_k \propto e^{\beta k}$. The constraints $p_k \ge 0$ are inactive (the solution is positive), so their multipliers vanish. The mean
condition fixes $\beta = 0.371$, giving $\mathbf p = (0.054, 0.079, 0.114, 0.165, 0.240, 0.348)$. The objective is concave and the constraints
affine, so this KKT point is the global maximum. Replace $k$ by any feature $\phi(k)$ and the answer is the Gibbs distribution
$p_k \propto e^{\beta\phi(k)}$, the same calculation that gives <a href="/physics/thermal/boltzmann-distribution/">the Boltzmann distribution</a>.

### (c) The support vector machine

Six points in the plane, three labelled $+1$: $(2, 2), (3, 0.5), (4, 3)$, and three $-1$: $(0, 0), (1, -1), (-1, 0.5)$.
The hard-margin SVM is

$$
\min_{\mathbf w, b}\ \tfrac12\lVert\mathbf w\rVert^2 \quad\text{subject to}\quad 1 - y_i(\mathbf w^\top\mathbf x_i + b) \le 0 .
$$

$\mathcal L = \frac12\lVert\mathbf w\rVert^2 + \sum_i\alpha_i(1 - y_i(\mathbf w^\top\mathbf x_i + b))$. Stationarity in $\mathbf w$ and $b$:

$$
\mathbf w = \sum_i\alpha_iy_i\mathbf x_i, \qquad \sum_i\alpha_iy_i = 0 .
$$

Complementary slackness says $\alpha_i > 0$ only for points with margin exactly 1: the **support vectors**. Here they are
$(3, 0.5)$ and $(1, -1)$, both with $\alpha = 0.32$, so $\mathbf w = 0.32\big((3, 0.5) - (1, -1)\big) = (0.64, 0.48)$, and $b = -1.16$ from either
support vector's margin equation. The margin width is $2/\lVert\mathbf w\rVert = 2.5$, exactly the distance between the two support vectors.
The other four points have margins $1.08, 2.84, 1.16, 1.56$, all above 1, with zero multipliers: delete them and the answer
doesn't change. The problem is convex and Slater holds (the data are separable), so this is the optimum.

### (d) Water-filling

Share a unit budget among four channels with noise levels $\boldsymbol\alpha = (0.8, 1.0, 1.5, 2.5)$ to maximise the capacity
$\sum_i\log(\alpha_i + x_i)$, with $x_i \ge 0$, $\sum_ix_i = 1$. With multipliers $\mu_i$ for $-x_i \le 0$ and $\nu$ for the budget, stationarity of
the minimisation of $-\sum\log(\alpha_i + x_i)$ reads $-\frac1{\alpha_i + x_i} - \mu_i + \nu = 0$. If $x_i > 0$ then $\mu_i = 0$ and $\alpha_i + x_i = 1/\nu$;
if $x_i = 0$ then $\mu_i = \nu - 1/\alpha_i \ge 0$, i.e. $\alpha_i \ge 1/\nu$. Both cases are $x_i = \max(0, \frac1\nu - \alpha_i)$: fill to a common
**water level** $1/\nu$. Here the level is $1.4$, so $\mathbf x = (0.6, 0.4, 0, 0)$, and the dry channels have multipliers $0.048$ and $0.314$.

### (e) The trust region

Maximise a linear improvement $\mathbf g^\top\mathbf d$ subject to a quadratic budget $\frac12\mathbf d^\top F\mathbf d \le \delta$, with $F \succ 0$. (In policy
optimisation, $\mathbf g$ is the policy gradient and $F$ the Fisher matrix, so the budget is a second-order approximation of a KL
divergence.) Stationarity of $-\mathbf g^\top\mathbf d + \lambda(\frac12\mathbf d^\top F\mathbf d - \delta)$: $\mathbf d = \frac1\lambda F^{-1}\mathbf g$. The constraint must be active
(otherwise $\lambda = 0$ and stationarity says $\mathbf g = \mathbf 0$), which fixes $\lambda$:

$$
\mathbf d^* = \sqrt{\frac{2\delta}{\mathbf g^\top F^{-1}\mathbf g}}\;F^{-1}\mathbf g .
$$

The best direction is the **natural gradient** $F^{-1}\mathbf g$, not $\mathbf g$. With $F = \begin{pmatrix}4&1\\1&2\end{pmatrix}$, $\mathbf g = (1, 1)$, $\delta = 0.01$:
$\mathbf d^* = (0.0267, 0.0802)$, matching a brute-force search of the ellipse. This is the step TRPO takes
(Schulman et al., 2015), and PPO's clipping is a cheap stand-in for the same constraint.

## 5. Faded example

Minimise $x^2 + y^2$ subject to $x + 2y \ge 2$.

1. In standard form the constraint is $h(x, y) = $ ___ $\le 0$.
2. Stationarity: $(2x, 2y) + \lambda\nabla h = \mathbf 0$ gives $x = $ ___ , $y = $ ___ .
3. The unconstrained minimum $(0, 0)$ is infeasible, so the constraint is ___ ; substituting gives $\lambda = $ ___ .
4. $\mathbf x^* = $ ___ , $f^* = $ ___ . If the constraint were $x + 2y \ge b$, $f^*(b) = $ ___ , and $df^*/db$ at $b = 2$ is ___ .

<details><summary>Answers</summary>

1. $h = 2 - x - 2y$. 2. $\nabla h = (-1, -2)$, so $x = \lambda/2$, $y = \lambda$. 3. Active: $\lambda/2 + 2\lambda = 2$, $\lambda = 0.8$.
4. $\mathbf x^* = (0.4, 0.8)$, $f^* = 0.8$. In general $\mathbf x^* = \frac b5(1, 2)$ and $f^*(b) = b^2/5$, so $df^*/db = 2b/5 = 0.8 = \lambda$: tightening the
constraint costs exactly $\lambda$ per unit.
</details>

## 6. Quick checks

<details><summary>What does complementary slackness say in words?</summary>

For each inequality, either it's active ($h_i = 0$) or its multiplier is zero. Inactive walls exert no force.
</details>

<details><summary>Why must inequality multipliers be non-negative but equality ones can have either sign?</summary>

A wall $h \le 0$ can only push you back into the feasible side; a rail $g = 0$ can push either way.
</details>

<details><summary>A KKT point of a non-convex problem: is it a minimum?</summary>

Not necessarily. It could be a local maximum or a saddle of $f$ on the feasible set. Second-order conditions or convexity are needed.
</details>

## 7. Theory

### Equality constraints: Lagrange's theorem

**Theorem 1 (Lagrange).** Let $\mathbf x^*$ be a local minimiser of $f$ subject to $g_j(\mathbf x) = 0$, $j = 1..p$, with $f, g_j \in C^1$ and the
gradients $\nabla g_1(\mathbf x^*), \dots, \nabla g_p(\mathbf x^*)$ linearly independent. Then there are unique $\nu_1, \dots, \nu_p$ with
$\nabla f(\mathbf x^*) + \sum_j\nu_j\nabla g_j(\mathbf x^*) = \mathbf 0$.

*Proof.* Let $J$ be the $p\times d$ Jacobian of $\mathbf g = (g_1, \dots, g_p)$ at $\mathbf x^*$, of rank $p$, and $T = \ker J$, the tangent space. Two steps.

*Step 1: every tangent direction is the velocity of a feasible curve.* Fix $\mathbf u \in T$. Because $J$ has full row rank, $JJ^\top$ is
invertible. Look for a curve $\boldsymbol\gamma(t) = \mathbf x^* + t\mathbf u + J^\top\mathbf s(t)$ with $\mathbf g(\boldsymbol\gamma(t)) = \mathbf 0$. The map $\Phi(t, \mathbf s) = \mathbf g(\mathbf x^* + t\mathbf u + J^\top\mathbf s)$
has $\Phi(0, \mathbf 0) = \mathbf 0$ and $\partial\Phi/\partial\mathbf s(0, \mathbf 0) = JJ^\top$, invertible, so by the implicit function theorem there is a $C^1$ function
$\mathbf s(t)$ near $t = 0$ with $\mathbf s(0) = \mathbf 0$ and $\Phi(t, \mathbf s(t)) = \mathbf 0$. Differentiating at $t = 0$: $J\mathbf u + JJ^\top\mathbf s'(0) = \mathbf 0$, and $J\mathbf u = \mathbf 0$, so $\mathbf s'(0) = \mathbf 0$
and $\boldsymbol\gamma'(0) = \mathbf u$.

*Step 2: the gradient is orthogonal to every tangent direction.* $t \mapsto f(\boldsymbol\gamma(t))$ has a local minimum at $t = 0$, so its derivative
$\nabla f(\mathbf x^*)^\top\mathbf u$ is zero. So $\nabla f(\mathbf x^*) \in T^\perp = (\ker J)^\perp = \operatorname{row}(J) = \operatorname{span}\{\nabla g_j(\mathbf x^*)\}$. Write it as $-\sum_j\nu_j\nabla g_j$;
the $\nu_j$ are unique because the $\nabla g_j$ are independent. $\square$

**Theorem 2 (the multiplier is a price).** Let $p^*(\mathbf c)$ be the optimal value with constraints $g_j(\mathbf x) = c_j$. If the minimiser
$\mathbf x^*(\mathbf c)$ and multipliers $\boldsymbol\nu(\mathbf c)$ are differentiable in $\mathbf c$ near $\mathbf 0$, then $\nabla p^*(\mathbf 0) = -\boldsymbol\nu$.

*Proof.* $p^*(\mathbf c) = f(\mathbf x^*(\mathbf c))$. By the chain rule and stationarity, $\partial p^*/\partial c_k = \nabla f^\top\partial_k\mathbf x^* = -\sum_j\nu_j\nabla g_j^\top\partial_k\mathbf x^*$.
Differentiating $g_j(\mathbf x^*(\mathbf c)) = c_j$ gives $\nabla g_j^\top\partial_k\mathbf x^* = \delta_{jk}$, so $\partial p^*/\partial c_k = -\nu_k$. $\square$

The hypothesis is guaranteed by the second-order sufficient condition below together with LICQ (by the implicit function theorem
applied to the KKT system), which is the usual setting of the "envelope theorem" in economics.

### Inequality constraints: the KKT theorem

**Lemma 3 (Farkas).** For a matrix $B$ and vector $\mathbf a$, exactly one holds: (i) $\mathbf a = B^\top\mathbf y$ for some $\mathbf y \ge \mathbf 0$; (ii) there is
$\mathbf d$ with $B\mathbf d \le \mathbf 0$ and $\mathbf a^\top\mathbf d > 0$.

*Proof sketch.* Both can't hold: $\mathbf a^\top\mathbf d = \mathbf y^\top B\mathbf d \le 0$. If (i) fails, $\mathbf a$ is outside the closed convex cone $\{B^\top\mathbf y : \mathbf y \ge \mathbf 0\}$, and
the separating hyperplane theorem gives a $\mathbf d$ with $\mathbf a^\top\mathbf d > 0 \ge (B^\top\mathbf y)^\top\mathbf d$ for all $\mathbf y \ge \mathbf 0$, which is (ii). (Closedness of a
finitely generated cone is the one technical point; see Boyd and Vandenberghe §2.5 or Rockafellar §22.) $\square$

**Theorem 4 (KKT, necessary conditions).** Let $\mathbf x^*$ be a local minimiser of (P) at which LICQ holds. Then there are multipliers
$\boldsymbol\lambda^* \ge \mathbf 0$ and $\boldsymbol\nu^*$, unique, such that $(\mathbf x^*, \boldsymbol\lambda^*, \boldsymbol\nu^*)$ satisfies the KKT conditions.

*Proof.* Set $\lambda_i^* = 0$ for inactive $i$; by continuity those constraints hold strictly near $\mathbf x^*$ and can be ignored. Let
$A = A(\mathbf x^*)$. Call $\mathbf u$ a *linearised feasible direction* if $\nabla g_j^\top\mathbf u = 0$ for all $j$ and $\nabla h_i^\top\mathbf u \le 0$ for $i\in A$.

*Claim: $\nabla f^\top\mathbf u \ge 0$ for every linearised feasible direction.* First take $\mathbf u$ with $\nabla h_i^\top\mathbf u < 0$ for all $i\in A$. Repeat Step 1 of
Theorem 1 with the Jacobian of the equalities only: there is a $C^1$ curve $\boldsymbol\gamma$ with $\boldsymbol\gamma(0) = \mathbf x^*$, $\boldsymbol\gamma'(0) = \mathbf u$, and every $g_j = 0$ along it.
For active $i$, $h_i(\boldsymbol\gamma(t)) = t\nabla h_i^\top\mathbf u + o(t) < 0$ for small $t > 0$, and the inactive ones stay negative, so $\boldsymbol\gamma(t)$ is
feasible. Local minimality gives $\nabla f^\top\mathbf u = \frac{d}{dt}f(\boldsymbol\gamma(t))|_{0^+} \ge 0$. For a general linearised feasible $\mathbf u$: LICQ lets us
pick $\mathbf v$ with $\nabla g_j^\top\mathbf v = 0$ and $\nabla h_i^\top\mathbf v = -1$ for $i \in A$ (the active gradients are independent, so this linear system is
solvable). Then $\mathbf u + \epsilon\mathbf v$ is of the first kind for every $\epsilon > 0$, and letting $\epsilon\to0$ gives $\nabla f^\top\mathbf u \ge 0$.

*Farkas.* Writing each equality as two inequalities, the claim says there is no $\mathbf d$ with $\nabla h_i^\top\mathbf d \le 0$ ($i \in A$),
$\pm\nabla g_j^\top\mathbf d \le 0$ and $(-\nabla f)^\top\mathbf d > 0$. So alternative (i) of Lemma 3 holds:
$-\nabla f = \sum_{i\in A}\lambda_i\nabla h_i + \sum_j(\nu_j^+ - \nu_j^-)\nabla g_j$ with all coefficients $\ge 0$. Set $\nu_j = \nu_j^+ - \nu_j^-$. Complementary
slackness holds because $\lambda_i = 0$ off $A$. Uniqueness is LICQ. $\square$

**Without a constraint qualification it can fail.** Minimise $x$ subject to $x^2 \le 0$: the feasible set is $\{0\}$, so $x^* = 0$, but
$\nabla f = 1$ and $\nabla h(0) = 0$, and $1 + \lambda\cdot0 = 0$ has no solution. The claim in the proof breaks because the linearised feasible
directions (all of $\mathbb R$) are far more than the true feasible directions (none). What always survives is the **Fritz John** form,
$\lambda_0\nabla f + \sum\lambda_i\nabla h_i + \sum\nu_j\nabla g_j = \mathbf 0$ with $(\lambda_0, \boldsymbol\lambda) \ge \mathbf 0$ not all zero, here satisfied with $\lambda_0 = 0$, $\lambda = 1$.
A constraint qualification is exactly what forces $\lambda_0 > 0$.

### Sufficiency for convex problems

**Theorem 5.** Suppose $f$ and each $h_i$ are convex and each $g_j$ is affine (<Ref to="math/optimisation/convexity-and-constraints">convexity</Ref>).
If $(\mathbf x^*, \boldsymbol\lambda^*, \boldsymbol\nu^*)$ satisfies the KKT conditions, then $\mathbf x^*$ is a global minimiser of (P).

*Proof.* For fixed multipliers with $\boldsymbol\lambda^* \ge \mathbf 0$, $\mathbf x \mapsto \mathcal L(\mathbf x, \boldsymbol\lambda^*, \boldsymbol\nu^*)$ is a non-negative combination of convex functions plus
affine ones, hence convex, and stationarity says its gradient vanishes at $\mathbf x^*$, so $\mathbf x^*$ minimises it (local is global). For any
feasible $\mathbf x$,

$$
f(\mathbf x) \ge f(\mathbf x) + \sum_i\lambda_i^*h_i(\mathbf x) + \sum_j\nu_j^*g_j(\mathbf x) = \mathcal L(\mathbf x, \boldsymbol\lambda^*, \boldsymbol\nu^*) \ge \mathcal L(\mathbf x^*, \boldsymbol\lambda^*, \boldsymbol\nu^*) = f(\mathbf x^*),
$$

using $\lambda_i^* \ge 0$, $h_i(\mathbf x) \le 0$, $g_j(\mathbf x) = 0$, then minimality, then complementary slackness and feasibility of $\mathbf x^*$. $\square$

**Theorem 6 (Slater).** For a convex problem satisfying Slater's condition, if $\mathbf x^*$ is optimal then KKT multipliers exist. Hence
for such problems the KKT conditions are necessary *and* sufficient.

*Proof sketch.* Consider the set $\mathcal A = \{(\mathbf u, \mathbf v, t) : \exists\mathbf x,\ h_i(\mathbf x) \le u_i,\ g_j(\mathbf x) = v_j,\ f(\mathbf x) \le t\}$, convex because the problem is.
The point $(\mathbf 0, \mathbf 0, p^*)$ is on its boundary, so a supporting hyperplane exists; its normal, normalised, supplies $(\boldsymbol\lambda^*, \boldsymbol\nu^*)$, and Slater's
strictly feasible point is what rules out a "vertical" hyperplane (the Fritz John case $\lambda_0 = 0$). The full argument is strong
duality, Boyd and Vandenberghe §5.3.2, and the subject of <a href="/math/optimisation/duality/">duality</a>. $\square$

Slater replaces LICQ for convex problems and is much easier to check: the SVM satisfies it whenever the data are separable,
water-filling and maximum entropy have obvious strictly feasible points.

### Going deeper: second-order conditions

For non-convex problems a KKT point might be a maximum. The second-order test looks at the Hessian of the Lagrangian on the
directions the constraints allow. Let $\mathbf x^*$ satisfy KKT with LICQ and **strict complementarity** ($\lambda_i^* > 0$ for every active $i$), and let
$T = \{\mathbf u : \nabla g_j^\top\mathbf u = 0\ \forall j,\ \nabla h_i^\top\mathbf u = 0\ \forall i\in A\}$.

- *Necessary:* if $\mathbf x^*$ is a local minimiser, $\mathbf u^\top\nabla^2_{\mathbf x}\mathcal L(\mathbf x^*, \boldsymbol\lambda^*, \boldsymbol\nu^*)\mathbf u \ge 0$ for all $\mathbf u \in T$.
- *Sufficient:* if $\mathbf u^\top\nabla^2_{\mathbf x}\mathcal L\,\mathbf u > 0$ for all nonzero $\mathbf u \in T$, then $\mathbf x^*$ is a strict local minimiser.

Note it is the Hessian of $\mathcal L$, not of $f$: the curvature of the constraints counts. In example (a), $\nabla^2f = \operatorname{diag}(2, 4)$ and
$\lambda\nabla^2h = 2.01\cdot 2I$, so $\nabla^2\mathcal L = \operatorname{diag}(6.02, 8.02) \succ 0$. Proofs: Nocedal and Wright, Theorems 12.5 and 12.6.

## 8. Pitfalls

- **Sign conventions.** For $\min f$ with $h \le 0$, the multiplier is $\ge 0$ and enters as $+\lambda h$. A maximisation, or a constraint written $h \ge 0$,
  flips signs. Convert to standard form first, every time.
- **Forgetting the constraint qualification.** A degenerate constraint (gradient zero, or two active constraints tangent to each other)
  can make an optimum fail KKT. If no KKT point exists, check the CQ before concluding there's no solution.
- **Assuming every KKT point is a minimum.** Without convexity, check second-order conditions or compare values.
- **Dropping inactive constraints before solving.** You don't know which are active until you've solved. Either guess an active set and
  verify every condition (as the sim does for the SVM), or use an algorithm that manages the active set.
- **Reading the multiplier as zero cost when it's zero.** $\lambda = 0$ means relaxing the constraint doesn't help *to first order*. A constraint
  can be active with $\lambda = 0$ (degenerate), and then it may matter at second order.

## 9. Simulation

[`sims/lagrange_kkt.py`](/math/optimisation/lagrange-and-kkt/sims/lagrange_kkt/) finds the marble's resting point by brute force on the
circle and checks $\lambda = -df^*/dc$ by finite differences, checks the faded example against 200,000 random feasible points, solves the
maximum-entropy die, solves the six-point SVM by enumerating support sets and checking every KKT condition, fills the four
channels with water, checks the trust-region formula against a search of the ellipse, and prints the constraint-qualification failure.

## 12. Connections

- **← <Ref to="math/optimisation/convexity-and-constraints">convexity and constraints</Ref>:** the first look at multipliers, and the convexity used in Theorem 5.
- **← <Ref to="math/calculus/gradients">gradients</Ref>:** gradients are perpendicular to level sets, which is the whole geometric content of Theorem 1.
- **→ <Ref to="ml/classical/svms">support vector machines</Ref>:** the dual problem, support vectors and the kernel trick all come from example (c).
- **→ <a href="/math/optimisation/duality/">duality</a>:** maximise over the multipliers instead; weak and strong duality.
- **→ <a href="/physics/thermal/boltzmann-distribution/">the Boltzmann distribution</a>:** example (b) with energy in place of the face value.
- **→ <a href="/rl/policy/trust-regions-and-ppo/">trust regions and PPO</a>:** example (e) at the scale of a neural policy.

## Further reading

- Boyd and Vandenberghe, *Convex Optimization*, §5.5 (KKT) and §5.6 (perturbation and sensitivity): the convex theory, with water-filling as an example. Free online.
- Nocedal and Wright, *Numerical Optimization*, ch. 12: the general theory with complete proofs, including constraint qualifications and second-order conditions.
- Bertsekas, *Nonlinear Programming*, ch. 3: Lagrange multipliers from several angles, including the penalty-function proof.
- Schulman et al., "Trust Region Policy Optimization" (2015), §6: example (e) inside a reinforcement learning algorithm.
