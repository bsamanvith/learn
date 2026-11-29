# Duality

The tour showed that every choice of prices gives a lower bound, and that for convex problems the best bound is usually exact. This text proves those claims and builds the conjugate machinery behind the ML examples.

- **Weak duality** holds for every problem, convex or not, and the dual is always a concave maximisation.
- **Strong duality** holds for convex problems under Slater's condition. We prove it with a separating hyperplane, then read the KKT conditions off it.
- **Conjugates.** Fenchel–Young and Fenchel–Moreau, the Lagrange dual written with conjugates, and Fenchel duality.
- **Applications.** LP duality and max-flow min-cut, the log-partition function and maximum entropy, the SVM dual, and the variational bound on f-divergences that f-GANs train.

Every number is checked by [`sims/duality.py`](/math/optimisation/duality/sims/duality/).

Notation follows <Ref to="math/optimisation/lagrange-and-kkt">Lagrange and KKT</Ref>. The **primal** problem is

$$
p^* = \inf\{f_0(\mathbf x) : f_i(\mathbf x) \le 0,\ i = 1, \dots, m;\ h_j(\mathbf x) = 0,\ j = 1, \dots, p\},
$$

with $p^* = +\infty$ if nothing is feasible. Inequalities between vectors hold coordinate by coordinate, and $A \succeq 0$ means a symmetric matrix is positive semidefinite.

## 1. Hook: a price for every constraint

Constraints are hard; penalties are easy. Replace "you must satisfy $f_i(\mathbf x) \le 0$" by "you may violate it, at a price of $\lambda_i$ per unit". The relaxed problem has no constraints, so it is often easy to solve. And whatever prices you pick, as long as they are non-negative, the relaxed optimum is never above the true one: a feasible point pays nothing for its constraints and may even collect a rebate. So each price vector gives a certificate, a number that provably lies below $p^*$. The dual problem is the search for the best certificate. The surprise is how often the best certificate is perfect.

## 2. Intuition: lines below a function

Look at the problem through the values it can reach. For one inequality constraint, plot every pair $(u, t) = (f_1(\mathbf x), f_0(\mathbf x))$ over all $\mathbf x$. Call this set $\mathcal G$. The primal optimum $p^*$ is the lowest $t$ in $\mathcal G$ with $u \le 0$.

For a price $\lambda \ge 0$, the Lagrangian $t + \lambda u$ is constant along lines of slope $-\lambda$. Minimising it over $\mathbf x$ slides such a line up from below until it touches $\mathcal G$, and $g(\lambda)$ is where that supporting line crosses $u = 0$. Since the line stays below $\mathcal G$, the crossing is below every feasible point, which is weak duality. The best $\lambda$ tilts the line to cross as high as possible. If $\mathcal G$ (more precisely the set above and to the right of it) is convex, a supporting line can reach the corner $(0, p^*)$ and the gap closes. If it has a dent there, no line can reach in, and a gap remains.

The convex conjugate is the same picture with one less layer: $-f^*(y)$ is the intercept of the highest line of slope $y$ below the graph of $f$.

## 3. Definition

**Lagrangian and dual function.** With $\boldsymbol\lambda \in \mathbb R^m$ and $\boldsymbol\nu \in \mathbb R^p$,

$$
L(\mathbf x, \boldsymbol\lambda, \boldsymbol\nu) = f_0(\mathbf x) + \sum_i\lambda_if_i(\mathbf x) + \sum_j\nu_jh_j(\mathbf x), \qquad g(\boldsymbol\lambda, \boldsymbol\nu) = \inf_{\mathbf x}L(\mathbf x, \boldsymbol\lambda, \boldsymbol\nu).
$$

The infimum is over the common domain of the functions, and $g$ can be $-\infty$.

**Dual problem.** $d^* = \sup\{g(\boldsymbol\lambda, \boldsymbol\nu) : \boldsymbol\lambda \ge 0\}$. A pair with $\boldsymbol\lambda \ge 0$ and $g > -\infty$ is **dual feasible**. The **duality gap** is $p^* - d^*$, and **strong duality** means $p^* = d^*$.

**Convex conjugate.** For $f : \mathbb R^n \to \mathbb R \cup \{+\infty\}$,

$$
f^*(\mathbf y) = \sup_{\mathbf x}\big(\mathbf y^\top\mathbf x - f(\mathbf x)\big).
$$

The **biconjugate** is $f^{**} = (f^*)^*$. The **indicator** of a set $C$ is $I_C(\mathbf x) = 0$ on $C$ and $+\infty$ off it; its conjugate $\sigma_C(\mathbf y) = \sup_{\mathbf x \in C}\mathbf y^\top\mathbf x$ is the **support function** of $C$.

**f-divergence.** For a convex $f$ on $(0, \infty)$ with $f(1) = 0$, and distributions with densities $p$ and $q > 0$, $D_f(P\,\|\,Q) = \int q(\mathbf x)f\big(p(\mathbf x)/q(\mathbf x)\big)\,d\mathbf x$. The choice $f(u) = u\log u$ gives the KL divergence.

## 4. Worked examples

### (a) A two-variable QP, by hand

$\min x_1^2 + 2x_2^2$ subject to $x_1 + x_2 \ge 1$, that is $f_1 = 1 - x_1 - x_2 \le 0$. The Lagrangian $x_1^2 + 2x_2^2 + \lambda(1 - x_1 - x_2)$ is minimised where $2x_1 = \lambda$ and $4x_2 = \lambda$, so

$$
g(\lambda) = \frac{\lambda^2}4 + \frac{\lambda^2}8 + \lambda - \frac\lambda2 - \frac\lambda4 = \lambda - \frac38\lambda^2 .
$$

Every $\lambda \ge 0$ gives a bound: $g(0.5) = 0.406$ and $g(2) = 0.5$. The best is at $g'(\lambda) = 0$, $\lambda^* = \frac43$, with $d^* = \frac23$. Plugging $\lambda^*$ back gives $\mathbf x(\lambda^*) = (\frac23, \frac13)$, which is feasible with $f_0 = \frac49 + \frac29 = \frac23$. So $p^* = d^* = \frac23$, and the dual has also handed us the primal solution. The multiplier has a meaning too: if the constraint becomes $x_1 + x_2 \ge b$, the optimum is $\frac23b^2$, whose derivative at $b = 1$ is $\frac43 = \lambda^*$.

### (b) A convex problem with a gap

Boyd and Vandenberghe's Example 5.21: minimise $e^{-x}$ over $\{(x, y) : y > 0\}$ subject to $x^2/y \le 0$. The constraint function is convex on its domain, but it forces $x = 0$, so $p^* = 1$. For any $\lambda \ge 0$, the Lagrangian along $(x, y) = (t, t^3)$ is $e^{-t} + \lambda/t$. The simulation gives, for $\lambda = 1$ and $t = 10, 100, 1000$, the values $0.100$, $0.010$, $0.001$. The infimum is 0, so $g \equiv 0$ and $d^* = 0$. The gap is 1. No point has $x^2/y < 0$, so Slater's condition fails, and nothing in the theory promised strong duality.

### (c) Binary quadratic optimisation

$\min\mathbf x^\top W\mathbf x$ over $\mathbf x \in \{-1, 1\}^n$ is NP-hard in general (max-cut is a special case). Write the constraint as $x_i^2 = 1$. With multipliers $\nu_i$,

$$
L(\mathbf x, \boldsymbol\nu) = \mathbf x^\top W\mathbf x - \sum_i\nu_i(x_i^2 - 1) = \mathbf x^\top\big(W - \operatorname{diag}(\boldsymbol\nu)\big)\mathbf x + \sum_i\nu_i .
$$

A quadratic form is bounded below only if its matrix is positive semidefinite, and then its minimum is 0. So

$$
g(\boldsymbol\nu) = \begin{cases}\sum_i\nu_i & W - \operatorname{diag}(\boldsymbol\nu) \succeq 0,\\ -\infty & \text{otherwise.}\end{cases}
$$

The dual, maximise $\sum_i\nu_i$ subject to $\operatorname{diag}(\boldsymbol\nu) \preceq W$, is a convex semidefinite program even though the primal is combinatorial. Taking every $\nu_i = \lambda_{\min}(W)$ gives the eigenvalue bound $n\lambda_{\min}$. For the simulation's random $12\times12$ matrix:

| | value |
|---|---|
| brute force over 4096 points, $p^*$ | $-29.86$ |
| eigenvalue bound $12\lambda_{\min}$ | $-48.15$ |
| shifts improved by supergradient ascent | $-34.45$ |

The improved shifts keep $\lambda_{\min}(W - \operatorname{diag}\boldsymbol\nu) = -1.6\times10^{-15}$, so the bound is valid to machine precision. The remaining gap of $4.6$ is real: this problem is not convex. The dual of this dual is the semidefinite relaxation that Goemans and Williamson rounded to get their 0.878 approximation for max-cut (exercise DUAL.13).

### (d) Conjugates you should know

| $f(x)$ | $f^*(y)$ | domain of $f^*$ |
|---|---|---|
| $\frac12x^2$ | $\frac12y^2$ | $\mathbb R$ |
| $\frac12\mathbf x^\top Q\mathbf x$, $Q \succ 0$ | $\frac12\mathbf y^\top Q^{-1}\mathbf y$ | $\mathbb R^n$ |
| $e^x$ | $y\log y - y$ | $y \ge 0$ |
| $\log(1 + e^x)$ | $y\log y + (1 - y)\log(1 - y)$ | $0 \le y \le 1$ |
| $\lVert\mathbf x\rVert$ (any norm) | $I\{\lVert\mathbf y\rVert_* \le 1\}$ | the dual-norm unit ball |
| $\log\sum_ie^{x_i}$ | $\sum_iy_i\log y_i$ | the probability simplex |
| $u\log u$ | $e^{t-1}$ | $\mathbb R$ |

Each comes from setting the derivative of $\mathbf y^\top\mathbf x - f(\mathbf x)$ to zero. For $e^x$: $y = e^x$, so $x = \log y$ and $f^* = y\log y - y$. For $y < 0$, let $x \to -\infty$ to get $+\infty$; at $y = 0$, the supremum is 0. The simulation checks the first, third and fourth rows against a grid supremum, for instance $(e^x)^*(3) = 0.29584$ both ways.

### (e) Max-flow min-cut on a small network

The tour's network has nodes $s, a, b, c, d, t$ and capacities $s{\to}a\ 16$, $s{\to}b\ 13$, $a{\to}c\ 12$, $b{\to}a\ 4$, $b{\to}d\ 14$, $c{\to}b\ 9$, $c{\to}t\ 20$, $d{\to}c\ 7$, $d{\to}t\ 4$. Augmenting paths (the Edmonds–Karp algorithm) find a maximum flow of 23, and enumerating all 16 cuts finds none smaller. The cut with source side $S = \{s, a, b, d\}$ crosses the pipes $a{\to}c$, $d{\to}c$ and $d{\to}t$, of total capacity $12 + 7 + 4 = 23$. Pipe $c{\to}b$ points back into $S$ and does not count. A flow of 23 and a cut of 23 certify each other: neither can be improved.

## 5. Faded example

The least-norm solution of an underdetermined system, $\min\frac12\lVert\mathbf x\rVert^2$ subject to $A\mathbf x = \mathbf b$, with $A$ of full row rank.

1. The Lagrangian is $\frac12\lVert\mathbf x\rVert^2 + \boldsymbol\nu^\top(\mathbf b - A\mathbf x)$. It is minimised at $\mathbf x = A^\top\boldsymbol\nu$.
2. Substitute to get $g(\boldsymbol\nu) = $ ______.
3. Maximise: $\boldsymbol\nu^* = $ ______, and so $\mathbf x^* = $ ______.
4. Slater holds because ______, so $p^* = d^*$.

<details><summary>Answers</summary>

2. $g(\boldsymbol\nu) = \frac12\lVert A^\top\boldsymbol\nu\rVert^2 + \boldsymbol\nu^\top\mathbf b - \lVert A^\top\boldsymbol\nu\rVert^2 = \mathbf b^\top\boldsymbol\nu - \frac12\boldsymbol\nu^\top AA^\top\boldsymbol\nu$.
3. $\boldsymbol\nu^* = (AA^\top)^{-1}\mathbf b$, so $\mathbf x^* = A^\top(AA^\top)^{-1}\mathbf b$: the pseudoinverse solution.
4. there are no inequality constraints, and the affine equalities are satisfiable since $A$ has full row rank. Then $d^* = \frac12\mathbf b^\top(AA^\top)^{-1}\mathbf b = \frac12\lVert\mathbf x^*\rVert^2 = p^*$.
</details>

## 6. Quick checks

<details><summary>Can the dual of a non-convex problem be a non-convex problem?</summary>

No. The dual maximises a concave function over the convex set $\boldsymbol\lambda \ge 0$ (intersected with the convex set where $g > -\infty$). That is a convex problem, whatever the primal looked like.
</details>

<details><summary>What is the conjugate of the indicator of the unit $\ell_\infty$ ball?</summary>

$\sup_{\lVert\mathbf x\rVert_\infty \le 1}\mathbf y^\top\mathbf x = \lVert\mathbf y\rVert_1$, attained at $\mathbf x = \operatorname{sign}(\mathbf y)$.
</details>

<details><summary>A constraint has multiplier $\lambda^* = 0$ at the optimum. What does that say?</summary>

Relaxing that constraint slightly does not change $p^*$ to first order. Typically the constraint is inactive. Complementary slackness forces $\lambda_i^* = 0$ whenever $f_i(\mathbf x^*) < 0$.
</details>

## 7. Theory

### Weak duality and concavity

**Theorem 1.** For any problem, $g$ is concave, and $g(\boldsymbol\lambda, \boldsymbol\nu) \le p^*$ for every $\boldsymbol\lambda \ge 0$ and every $\boldsymbol\nu$. Hence $d^* \le p^*$.

*Proof.* For each fixed $\mathbf x$, $(\boldsymbol\lambda, \boldsymbol\nu) \mapsto L(\mathbf x, \boldsymbol\lambda, \boldsymbol\nu)$ is affine. A pointwise infimum of affine functions is concave: its hypograph is an intersection of half-spaces. Now let $\tilde{\mathbf x}$ be feasible and $\boldsymbol\lambda \ge 0$. Then $\lambda_if_i(\tilde{\mathbf x}) \le 0$ and $h_j(\tilde{\mathbf x}) = 0$, so $g(\boldsymbol\lambda, \boldsymbol\nu) \le L(\tilde{\mathbf x}, \boldsymbol\lambda, \boldsymbol\nu) \le f_0(\tilde{\mathbf x})$. Take the infimum over feasible $\tilde{\mathbf x}$. $\square$

Weak duality is also a minimax inequality. Since $\sup_{\boldsymbol\lambda \ge 0, \boldsymbol\nu}L(\mathbf x, \boldsymbol\lambda, \boldsymbol\nu)$ equals $f_0(\mathbf x)$ when $\mathbf x$ is feasible and $+\infty$ otherwise,

$$
d^* = \sup_{\boldsymbol\lambda \ge 0, \boldsymbol\nu}\inf_{\mathbf x}L \;\le\; \inf_{\mathbf x}\sup_{\boldsymbol\lambda \ge 0, \boldsymbol\nu}L = p^* .
$$

Strong duality says the order of play doesn't matter: $(\mathbf x^*, \boldsymbol\lambda^*, \boldsymbol\nu^*)$ is a saddle point of $L$.

### Strong duality under Slater's condition

**Theorem 2 (Slater).** Suppose $f_0, \dots, f_m$ are convex, the $h_j$ are affine, and some $\tilde{\mathbf x}$ in the relative interior of the domain has $f_i(\tilde{\mathbf x}) < 0$ for all $i$ and $h_j(\tilde{\mathbf x}) = 0$ for all $j$. If $p^*$ is finite, then $d^* = p^*$, and some dual feasible $(\boldsymbol\lambda^*, \boldsymbol\nu^*)$ attains it.

*Proof (inequality constraints only).* Define

$$
\mathcal A = \{(\mathbf u, t) \in \mathbb R^m\times\mathbb R : \exists\,\mathbf x,\ f_i(\mathbf x) \le u_i\ \forall i,\ f_0(\mathbf x) \le t\}, \qquad \mathcal B = \{(\mathbf 0, s) : s < p^*\}.
$$

$\mathcal A$ is convex because the $f_i$ are, and $\mathcal B$ is convex. They are disjoint, since a point of both would be a feasible $\mathbf x$ with $f_0(\mathbf x) < p^*$. By the separating hyperplane theorem there is $(\boldsymbol\lambda, \mu) \ne 0$ and $\alpha$ with

$$
\boldsymbol\lambda^\top\mathbf u + \mu t \ge \alpha \ \text{ on } \mathcal A, \qquad \mu s \le \alpha \ \text{ on } \mathcal B .
$$

$\mathcal A$ is closed under increasing any coordinate, so $\boldsymbol\lambda \ge 0$ and $\mu \ge 0$, otherwise the left side could be sent to $-\infty$. Letting $s \uparrow p^*$ gives $\mu p^* \le \alpha$. Suppose $\mu = 0$. Then $\boldsymbol\lambda \ne 0$, $\boldsymbol\lambda \ge 0$, and $\boldsymbol\lambda^\top\mathbf f(\mathbf x) \ge 0$ for every $\mathbf x$. But at the Slater point $\boldsymbol\lambda^\top\mathbf f(\tilde{\mathbf x}) < 0$. So $\mu > 0$; divide by it and write $\boldsymbol\lambda^*$ for $\boldsymbol\lambda/\mu$. Taking $(\mathbf u, t) = (\mathbf f(\mathbf x), f_0(\mathbf x))$ gives $L(\mathbf x, \boldsymbol\lambda^*) \ge p^*$ for every $\mathbf x$, so $g(\boldsymbol\lambda^*) \ge p^*$. With weak duality, $g(\boldsymbol\lambda^*) = d^* = p^*$. $\square$

With affine equalities the same argument works after reducing to the affine subspace they define. Without equalities and without the relative-interior subtlety, this is Boyd and Vandenberghe §5.3.2. The role of Slater is exactly to rule out a vertical separating hyperplane ($\mu = 0$), which in example (b) is the line $u = 0$ touching the set at its edge.

**Other routes to strong duality.** Linear programs need no constraint qualification beyond feasibility (Theorem 5 below). If only some $f_i$ are affine, Slater's strict inequality is needed only for the non-affine ones. And some non-convex problems have zero gap anyway, notably any problem with a single quadratic constraint and a quadratic objective (the S-lemma), which is why the trust-region subproblem is tractable.

### KKT from strong duality

**Theorem 3.** Suppose strong duality holds, $\mathbf x^*$ is primal optimal and $(\boldsymbol\lambda^*, \boldsymbol\nu^*)$ is dual optimal. Then
(i) $\mathbf x^*$ minimises $L(\cdot, \boldsymbol\lambda^*, \boldsymbol\nu^*)$, and
(ii) $\lambda_i^*f_i(\mathbf x^*) = 0$ for every $i$ (complementary slackness).
If the functions are differentiable, these with feasibility are the KKT conditions. Conversely, for a convex problem, any $(\mathbf x, \boldsymbol\lambda, \boldsymbol\nu)$ satisfying KKT is primal-dual optimal with zero gap.

*Proof.*

$$
f_0(\mathbf x^*) = g(\boldsymbol\lambda^*, \boldsymbol\nu^*) \le L(\mathbf x^*, \boldsymbol\lambda^*, \boldsymbol\nu^*) = f_0(\mathbf x^*) + \sum_i\lambda_i^*f_i(\mathbf x^*) \le f_0(\mathbf x^*).
$$

Both inequalities are equalities. The first says $\mathbf x^*$ attains the infimum in $g$, which is (i). The second says $\sum_i\lambda_i^*f_i(\mathbf x^*) = 0$. Each term is $\le 0$, so each is 0, which is (ii). For the converse, KKT stationarity with $\boldsymbol\lambda \ge 0$ makes $\mathbf x$ a stationary point of the convex function $L(\cdot, \boldsymbol\lambda, \boldsymbol\nu)$, hence its minimiser. So $g(\boldsymbol\lambda, \boldsymbol\nu) = L(\mathbf x, \boldsymbol\lambda, \boldsymbol\nu) = f_0(\mathbf x)$ by complementary slackness and feasibility. $\square$

**Multipliers are sensitivities.** Perturb the constraints to $f_i(\mathbf x) \le u_i$ and let $p^*(\mathbf u)$ be the new optimum. Under strong duality, weak duality for the perturbed problem gives $p^*(\mathbf u) \ge p^*(\mathbf 0) - \boldsymbol\lambda^{*\top}\mathbf u$. Where $p^*$ is differentiable, $\lambda_i^* = -\partial p^*/\partial u_i$. In economics these are **shadow prices**: what one more unit of a scarce resource is worth.

### Conjugates

**Theorem 4.** For any $f$ (not necessarily convex):
(i) $f^*$ is convex and lower semicontinuous;
(ii) Fenchel–Young: $f(\mathbf x) + f^*(\mathbf y) \ge \mathbf y^\top\mathbf x$, with equality if and only if $\mathbf y \in \partial f(\mathbf x)$, in particular when $f$ is differentiable and convex and $\mathbf y = \nabla f(\mathbf x)$;
(iii) $f^{**} \le f$;
(iv) Fenchel–Moreau: if $f$ is proper, then $f^{**} = f$ if and only if $f$ is convex and lower semicontinuous. In general $f^{**}$ is the largest lower semicontinuous convex function below $f$.

*Proof.* (i) $f^*$ is a supremum of the affine functions $\mathbf y \mapsto \mathbf y^\top\mathbf x - f(\mathbf x)$, and such a supremum has a closed convex epigraph. (ii) The inequality is the definition of the supremum. Equality means $\mathbf x$ attains it, $\mathbf y^\top\mathbf x - f(\mathbf x) \ge \mathbf y^\top\mathbf z - f(\mathbf z)$ for all $\mathbf z$, which rearranges to $f(\mathbf z) \ge f(\mathbf x) + \mathbf y^\top(\mathbf z - \mathbf x)$: the definition of a subgradient. (iii) By (ii), $\mathbf x^\top\mathbf y - f^*(\mathbf y) \le f(\mathbf x)$ for every $\mathbf y$; take the supremum over $\mathbf y$.

(iv) *Sketch.* $f^{**}$ is convex and lower semicontinuous by (i), so equality forces these properties on $f$. Conversely, a closed convex set is the intersection of the closed half-spaces containing it. Applied to the epigraph of $f$, this says $f$ is the supremum of the affine functions below it. (Non-vertical half-spaces suffice when $f$ is proper.) An affine function $\mathbf x \mapsto \mathbf y^\top\mathbf x - c$ lies below $f$ exactly when $c \ge f^*(\mathbf y)$, so the best one with slope $\mathbf y$ is $\mathbf y^\top\mathbf x - f^*(\mathbf y)$, and the supremum of these over $\mathbf y$ is $f^{**}$. $\square$

The double well $f(x) = (x^2 - 1)^2$ shows (iv) at work. The simulation computes $f^{**}$ by two grid suprema and finds $f^{**}(0) = f^{**}(0.5) = 0$, while $f(0) = 1$ and $f(0.5) = 0.5625$. At $x = 1$ and $1.5$ they agree. The envelope bridges the bump with the line $y = 0$ from $-1$ to $1$.

**The Lagrange dual through conjugates.** For linear constraints $A\mathbf x \le \mathbf b$ and $C\mathbf x = \mathbf d$,

$$
g(\boldsymbol\lambda, \boldsymbol\nu) = \inf_{\mathbf x}\big(f_0(\mathbf x) + (A^\top\boldsymbol\lambda + C^\top\boldsymbol\nu)^\top\mathbf x\big) - \mathbf b^\top\boldsymbol\lambda - \mathbf d^\top\boldsymbol\nu = -f_0^*(-A^\top\boldsymbol\lambda - C^\top\boldsymbol\nu) - \mathbf b^\top\boldsymbol\lambda - \mathbf d^\top\boldsymbol\nu .
$$

Computing a dual is then a matter of looking up a conjugate. For example, $\min\lVert\mathbf x\rVert_1$ subject to $A\mathbf x = \mathbf b$ (basis pursuit) has dual $\max\mathbf b^\top\boldsymbol\nu$ subject to $\lVert A^\top\boldsymbol\nu\rVert_\infty \le 1$, because the conjugate of a norm is the indicator of the dual-norm ball.

**Fenchel duality.** Applying the same idea to $\min_{\mathbf x}f(\mathbf x) + h(A\mathbf x)$, rewritten as $\min f(\mathbf x) + h(\mathbf z)$ subject to $A\mathbf x = \mathbf z$, gives

$$
\inf_{\mathbf x}\big(f(\mathbf x) + h(A\mathbf x)\big) \;\ge\; \sup_{\mathbf y}\big(-f^*(-A^\top\mathbf y) - h^*(\mathbf y)\big),
$$

with equality when $f$ and $h$ are convex and some $\mathbf x$ in the relative interior of $\operatorname{dom}f$ has $A\mathbf x$ in the relative interior of $\operatorname{dom}h$. Splitting methods such as ADMM and primal-dual hybrid gradient work with exactly this pair.

### Linear programming and max-flow min-cut

**Theorem 5 (LP duality).** For the primal $\min\mathbf c^\top\mathbf x$ subject to $A\mathbf x = \mathbf b$, $\mathbf x \ge 0$, and the dual $\max\mathbf b^\top\boldsymbol\nu$ subject to $A^\top\boldsymbol\nu \le \mathbf c$:
(i) if either has a finite optimum, so does the other, and the optimal values are equal;
(ii) if the primal is unbounded the dual is infeasible, and vice versa.

*Derivation of the dual.* With multipliers $\boldsymbol\nu$ for $A\mathbf x = \mathbf b$ and $\boldsymbol\lambda \ge 0$ for $-\mathbf x \le 0$, $L = \mathbf c^\top\mathbf x + \boldsymbol\nu^\top(\mathbf b - A\mathbf x) - \boldsymbol\lambda^\top\mathbf x$. It is linear in $\mathbf x$, so its infimum is $\mathbf b^\top\boldsymbol\nu$ when $\mathbf c - A^\top\boldsymbol\nu - \boldsymbol\lambda = 0$ and $-\infty$ otherwise. Eliminating $\boldsymbol\lambda \ge 0$ gives the dual. Weak duality and (ii) follow from Theorem 1. The equality in (i) needs more than Slater, since a feasible LP need not have a strictly feasible point. It follows from Farkas' lemma, which in turn follows from separating a point from a polyhedral cone, using that a finitely generated cone is closed (Boyd and Vandenberghe, §5.2.4 and exercise 5.23, or any LP text). $\square$

**Max-flow min-cut (Ford and Fulkerson, 1956).** Let a directed graph have capacities $c_e \ge 0$. A flow assigns $0 \le x_e \le c_e$ to each edge with inflow equal to outflow at every node except $s$ and $t$; its value is the net flow out of $s$. An $s$–$t$ cut is a set $S \ni s$ with $t \notin S$, and its capacity is the sum of $c_e$ over edges from $S$ to its complement.

- *Weak duality.* For any flow and any cut, summing conservation over the nodes in $S$ shows that the value equals the flow on edges leaving $S$ minus the flow on edges entering $S$. That is at most the capacity of the edges leaving $S$.
- *Strong duality.* The maximum-flow LP has a dual with a potential $\pi_v$ on each node and a length $d_e \ge 0$ on each edge, minimising $\sum_ec_ed_e$ subject to $d_{uv} \ge \pi_u - \pi_v$ and $\pi_s - \pi_t \ge 1$. Every cut gives a feasible dual point ($\pi = 1$ on $S$, 0 off it, and $d_e = 1$ on the edges leaving $S$) whose objective is the cut's capacity. The constraint matrix is totally unimodular, so the dual LP has an optimal vertex that is a cut. By LP duality, the maximum flow equals the minimum cut.

The theorem has a combinatorial proof too: when no augmenting path exists, the nodes reachable from $s$ in the residual graph form a cut whose capacity equals the flow.

### Exponential families and maximum entropy

Take a finite set of outcomes, a statistic $\mathbf t(\mathbf x) \in \mathbb R^d$, and the log-partition function $A(\boldsymbol\theta) = \log\sum_{\mathbf x}e^{\boldsymbol\theta^\top\mathbf t(\mathbf x)}$. Its gradient is $\nabla A(\boldsymbol\theta) = \mathbb E_{p_{\boldsymbol\theta}}[\mathbf t]$ and its Hessian is the covariance of $\mathbf t$, so $A$ is convex.

**Theorem 6.** For $\boldsymbol\mu$ in the interior of the set of achievable means, $A^*(\boldsymbol\mu) = -H(p_{\boldsymbol\theta(\boldsymbol\mu)})$, the negative entropy of the exponential-family member whose mean is $\boldsymbol\mu$. In the simplest case $\mathbf t(\mathbf x) = \mathbf e_x$, $A$ is log-sum-exp and $A^*(\boldsymbol\mu) = \sum_x\mu_x\log\mu_x$ on the simplex.

*Proof.* The supremum of $\boldsymbol\theta^\top\boldsymbol\mu - A(\boldsymbol\theta)$ is attained where $\nabla A(\boldsymbol\theta) = \boldsymbol\mu$, which for interior $\boldsymbol\mu$ has a solution. There, $\log p_{\boldsymbol\theta}(\mathbf x) = \boldsymbol\theta^\top\mathbf t(\mathbf x) - A(\boldsymbol\theta)$, so $\mathbb E_{p_{\boldsymbol\theta}}\log p_{\boldsymbol\theta} = \boldsymbol\theta^\top\boldsymbol\mu - A(\boldsymbol\theta) = A^*(\boldsymbol\mu)$. $\square$

Two consequences:

- *Maximum likelihood is the dual of maximum entropy.* Maximising $H(p)$ subject to $\mathbb E_p[\mathbf t] = \hat{\boldsymbol\mu}$ and $\sum p = 1$ has Lagrangian stationarity condition $\log p(\mathbf x) = \boldsymbol\theta^\top\mathbf t(\mathbf x) - \text{const}$, so the solution is in the exponential family. The dual function is $A(\boldsymbol\theta) - \boldsymbol\theta^\top\hat{\boldsymbol\mu}$, which is the average negative log-likelihood of data with empirical moments $\hat{\boldsymbol\mu}$.
- *Variational inference.* By Fenchel–Moreau, $A(\boldsymbol\theta) = \sup_{\boldsymbol\mu}\big(\boldsymbol\theta^\top\boldsymbol\mu + H(\boldsymbol\mu)\big)$. Restricting $\boldsymbol\mu$ to a tractable family gives a lower bound on $\log Z$; this is the mean-field bound, the same bound as the ELBO (Wainwright and Jordan, §3.6 and ch. 5).

### The SVM dual

The hard-margin SVM is $\min\frac12\lVert\mathbf w\rVert^2$ subject to $y_i(\mathbf w^\top\mathbf x_i + b) \ge 1$. Stationarity of the Lagrangian with multipliers $\alpha_i \ge 0$ gives $\mathbf w = \sum_i\alpha_iy_i\mathbf x_i$ and $\sum_i\alpha_iy_i = 0$, and substituting gives

$$
\max_{\boldsymbol\alpha \ge 0,\ \sum_i\alpha_iy_i = 0}\ \sum_i\alpha_i - \frac12\sum_{i,j}\alpha_i\alpha_jy_iy_j\,\mathbf x_i^\top\mathbf x_j
$$

(exercise DUAL.11). The data enter only through inner products, so replacing $\mathbf x_i^\top\mathbf x_j$ by a kernel $k(\mathbf x_i, \mathbf x_j)$ fits a linear classifier in a feature space that is never constructed. Complementary slackness says $\alpha_i > 0$ only for points on the margin, the support vectors.

### Going deeper: variational bounds on divergences

**Theorem 7 (Nguyen, Wainwright and Jordan, 2010).** For convex $f$ with $f(1) = 0$ and distributions with densities $p$, $q > 0$,

$$
D_f(P\,\|\,Q) = \sup_T\Big(\mathbb E_P[T(\mathbf x)] - \mathbb E_Q\big[f^*(T(\mathbf x))\big]\Big),
$$

the supremum being over measurable $T$ with both expectations finite. It is attained at $T = f'(p/q)$ when $f$ is differentiable.

*Proof.* For each $\mathbf x$, Fenchel–Young with $u = p(\mathbf x)/q(\mathbf x)$ and $t = T(\mathbf x)$ gives $f(u) \ge tu - f^*(t)$. Multiply by $q(\mathbf x)$: $q\,f(p/q) \ge p\,T - q\,f^*(T)$. Integrate to get $D_f \ge \mathbb E_P[T] - \mathbb E_Q[f^*(T)]$ for every $T$. Equality holds pointwise when $t \in \partial f(u)$, so $T = f'(p/q)$ attains it, whenever $f$ is closed and convex. $\square$

For KL, $f(u) = u\log u$ has $f^*(t) = e^{t-1}$ and $f'(u) = 1 + \log u$. With $P = \mathcal N(1, 1)$ and $Q = \mathcal N(0, 1)$, $\log(p/q) = x - \frac12$, so the optimal critic is $T^* = \frac12 + x$ and the true KL is $\frac12$. Linear critics $T = a + bx$ give the bound $a + b - e^{a - 1 + b^2/2}$ in closed form. The simulation estimates three of them by Monte Carlo:

| critic $T$ | bound | exact |
|---|---|---|
| $\frac12 + x$ (optimal) | 0.5006 | 0.5 |
| $x$ | 0.3942 | $1 - e^{-1/2} = 0.3935$ |
| $1 + 0.5x$ | 0.3671 | $1.5 - e^{1/8} = 0.3669$ |

An **f-GAN** (Nowozin, Cseke and Tomioka, 2016) trains a generator $Q_\phi$ to minimise this bound while a critic network $T_\omega$ maximises it: $\min_\phi\max_\omega\ \mathbb E_P[T_\omega] - \mathbb E_{Q_\phi}[f^*(T_\omega)]$. Different $f$ give different GANs, and the original GAN objective corresponds, up to constants, to the Jensen–Shannon divergence. Two cautions follow from the proof. A restricted critic family only gives a lower bound, so the generator may be minimising something weaker than $D_f$. And the minimax problem is a game, whose dynamics are the subject of the GAN chapter.

## 8. Pitfalls

- **The dual depends on the formulation.** Equivalent primal problems can have very different duals. Adding a redundant constraint, or a variable with an equality linking it, can turn a useless dual ($g \equiv -\infty$) into a useful one.
- **$g$ hides constraints.** Wherever $\inf_{\mathbf x}L = -\infty$, the dual point is useless, and the set where $g$ is finite is an implicit constraint of the dual. Write it out, as in the LP and binary quadratic derivations.
- **Convexity is not enough.** Example (b) is convex and has a gap of 1. Check Slater, or use LP structure.
- **Strong duality does not mean the dual has a minimiser in $\mathbf x$.** Recovering $\mathbf x^*$ from $\boldsymbol\lambda^*$ by minimising $L(\cdot, \boldsymbol\lambda^*)$ works when that minimiser is unique (strictly convex $f_0$). For an LP, $L(\cdot, \boldsymbol\nu^*)$ is minimised by a whole face, and most of its points are infeasible.
- **Sign conventions.** Whether a multiplier is $\ge 0$ or $\le 0$ depends on whether the constraint is written $\le 0$ or $\ge 0$ and on whether you minimise or maximise. Re-derive rather than recall.
- **Conjugates of non-convex functions** lose information. $f^{**}$ is the convex envelope, so dual methods applied to a non-convex $f$ silently solve the problem for its envelope.

## 9. Simulation

[`sims/duality.py`](/math/optimisation/duality/sims/duality/) checks the following:

- the QP's dual function, the dual optimum $\lambda^* = \frac43$ and the recovered primal point;
- the gap example, by evaluating the Lagrangian along $(t, t^3)$;
- brute force, the eigenvalue bound and improved shifts for the $12\times12$ binary quadratic;
- grid conjugates of $\frac12x^2$, $e^x$ and softplus against their formulas;
- the biconjugate of the double well;
- maximum flow by augmenting paths and minimum cut by enumerating all 16 cuts of the six-node network;
- Monte Carlo f-GAN bounds for three critics.

## 12. Connections

- **← <Ref to="math/optimisation/lagrange-and-kkt">Lagrange and KKT</Ref>:** the Lagrangian, and the KKT conditions that strong duality explains.
- **← <a href="/math/optimisation/convexity-and-constraints/">convexity</a>:** separating hyperplanes and the convexity that Slater's theorem needs.
- **→ <Ref to="ml/generative/gans">GANs</Ref>:** the f-GAN family trains the variational bound of Theorem 7.
- **→ variational inference and the ELBO:** the conjugate of the log-partition function is negative entropy, and restricting it gives the mean-field bound.
- **→ optimal transport:** the Kantorovich dual, $\sup\{\mathbb E_P\phi + \mathbb E_Q\psi : \phi(x) + \psi(y) \le c(x, y)\}$, is LP duality in infinite dimension, and Wasserstein GANs train its $W_1$ case.

## Further reading

- Boyd and Vandenberghe, *Convex Optimization*, ch. 5: the standard account, with the geometric picture of §2 and many examples.
- Rockafellar, *Convex Analysis*, Part VI and §12: conjugates and Fenchel duality, rigorously.
- Wainwright and Jordan, *Graphical Models, Exponential Families, and Variational Inference*, ch. 3: the log-partition conjugate and variational inference.
- Nguyen, Wainwright and Jordan, "Estimating divergence functionals and the likelihood ratio by convex risk minimization" (2010), and Nowozin, Cseke and Tomioka, "f-GAN" (2016).
