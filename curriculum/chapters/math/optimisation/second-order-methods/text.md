# Newton's method and second-order optimisation

The tour showed Newton's method doubling its correct digits, failing far from the solution, and being approximated in several cheaper ways. This text proves the convergence results and derives the approximations.

- **Newton's method.** Local quadratic convergence, affine invariance, and the Newton decrement.
- **Globalisation.** Damped Newton's two phases, trust regions, and what to do about negative curvature.
- **Quasi-Newton.** The secant condition, the BFGS update and why it stays positive definite, exactness on quadratics, and L-BFGS.
- **Gauss–Newton and Fisher.** Levenberg–Marquardt, the Fisher information as an expected Hessian, the natural gradient, and the empirical Fisher trap.
- **Scale.** Newton–CG with Hessian–vector products, K-FAC and Shampoo.

Every number is checked by [`sims/second_order.py`](/math/optimisation/second-order-methods/sims/second_order/).

Notation: $f : \mathbb R^n \to \mathbb R$ is twice differentiable, $\mathbf g_k = \nabla f(\mathbf x_k)$ and $H_k = \nabla^2f(\mathbf x_k)$. A minimiser is $\mathbf x^*$. Norms of matrices are operator norms. The Hessian is defined in <Ref to="math/calculus/jacobians-and-hessians">Jacobians and Hessians</Ref>, and the rates we compare against are in <Ref to="math/optimisation/gd-rates">GD convergence rates</Ref>.

## 1. Hook: the right step size in every direction

Gradient descent picks one step size for every direction. On a valley with curvature $10^4$ across and $1$ along, a step safe for the steep direction is $10^4$ times too small for the flat one. What we want is a different step size in each direction: small where the function curves sharply, large where it is flat. The Hessian says exactly how sharply the function curves in each direction. Multiplying the gradient by $H^{-1}$ divides each eigen-component by its own curvature, which is the right step size in every direction at once. That is Newton's method. The rest of the chapter is about what this costs, when it is safe, and how to get most of the benefit without ever forming $H$.

## 2. Intuition: fit a bowl, jump to its bottom

Stand at $\mathbf x_k$. The second-order Taylor expansion (<Ref to="math/calculus/taylor-series">Taylor's theorem</Ref>) says that nearby, $f$ looks like the quadratic

$$
m_k(\mathbf d) = f(\mathbf x_k) + \mathbf g_k^\top\mathbf d + \tfrac12\mathbf d^\top H_k\mathbf d .
$$

If $H_k$ is positive definite, $m_k$ is a bowl, and the bottom of the bowl is at $\mathbf d = -H_k^{-1}\mathbf g_k$. Newton's method jumps there, refits, and jumps again. Equivalently, it solves $\nabla f(\mathbf x) = 0$ by linearising $\nabla f$ at the current point. That second view explains both its strength and its weakness. Root-finding by linearisation is extremely fast near a simple root. And it does not care whether the root is a minimum, a maximum or a saddle.

## 3. Definition

**Newton's method.** $\mathbf x_{k+1} = \mathbf x_k - H_k^{-1}\mathbf g_k$.

**Damped Newton.** $\mathbf x_{k+1} = \mathbf x_k + t_k\mathbf d_k$ with $\mathbf d_k = -H_k^{-1}\mathbf g_k$ and $t_k$ from a backtracking line search: start at $t = 1$ and halve until $f(\mathbf x_k + t\mathbf d_k) \le f(\mathbf x_k) + c\,t\,\mathbf g_k^\top\mathbf d_k$, with $c = 10^{-4}$ (the Armijo condition).

**Newton decrement.** $\lambda(\mathbf x) = \big(\mathbf g^\top H^{-1}\mathbf g\big)^{1/2}$. It satisfies $f(\mathbf x) - \inf_{\mathbf d}m(\mathbf d) = \frac12\lambda(\mathbf x)^2$, so $\frac12\lambda^2$ estimates the suboptimality, and it is the natural stopping test.

**Quasi-Newton.** $\mathbf x_{k+1} = \mathbf x_k - t_kB_k^{-1}\mathbf g_k$, where $B_k$ is updated to satisfy the **secant condition** $B_{k+1}\mathbf s_k = \mathbf y_k$, with $\mathbf s_k = \mathbf x_{k+1} - \mathbf x_k$ and $\mathbf y_k = \mathbf g_{k+1} - \mathbf g_k$. The **BFGS** update is

$$
B_{k+1} = B_k - \frac{B_k\mathbf s_k\mathbf s_k^\top B_k}{\mathbf s_k^\top B_k\mathbf s_k} + \frac{\mathbf y_k\mathbf y_k^\top}{\mathbf y_k^\top\mathbf s_k},
\qquad
H^{\mathrm{inv}}_{k+1} = (I - \rho_k\mathbf s_k\mathbf y_k^\top)\,H^{\mathrm{inv}}_k\,(I - \rho_k\mathbf y_k\mathbf s_k^\top) + \rho_k\mathbf s_k\mathbf s_k^\top,
$$

with $\rho_k = 1/\mathbf y_k^\top\mathbf s_k$. The second form updates $H^{\mathrm{inv}} = B^{-1}$ directly, so no linear system is solved.

**Gauss–Newton.** For $f(\boldsymbol\theta) = \frac12\lVert\mathbf r(\boldsymbol\theta)\rVert^2$ with Jacobian $J$, the step is $-(J^\top J)^{-1}J^\top\mathbf r$. **Levenberg–Marquardt** uses $-(J^\top J + \lambda D)^{-1}J^\top\mathbf r$ with $D = \operatorname{diag}(J^\top J)$ or $I$, raising $\lambda$ after a failed step and lowering it after a successful one.

**Fisher information and natural gradient.** For a model $p(\mathbf y\mid\boldsymbol\theta)$, $F(\boldsymbol\theta) = \mathbb E_{\mathbf y\sim p(\cdot\mid\boldsymbol\theta)}\big[\nabla\log p\,\nabla\log p^\top\big]$, and the natural gradient step is $-\eta F^{-1}\nabla\mathcal L$.

## 4. Worked examples

### (a) Digits that double

$f(x) = e^x - 2x$ has $f' = e^x - 2$ and $f'' = e^x$, so Newton's update is $x \leftarrow x - 1 + 2e^{-x}$. From $x_0 = 1.5$:

| $k$ | 0 | 1 | 2 | 3 | 4 | 5 |
|---|---|---|---|---|---|---|
| $\lvert x_k - \ln2\rvert$ | 0.807 | 0.253 | 0.0295 | $4.31\times10^{-4}$ | $9.27\times10^{-8}$ | $4.33\times10^{-15}$ |
| $e_{k+1}/e_k^2$ | 0.389 | 0.460 | 0.495 | 0.500 | | |

The ratio settles at $\frac{f'''(x^*)}{2f''(x^*)} = \frac12$, the constant in Theorem 1's sharp form.

### (b) A convex function where pure Newton fails

$f(x) = \sqrt{1 + x^2}$ is convex with minimum at 0. Here $f' = x/\sqrt{1 + x^2}$ and $f'' = (1 + x^2)^{-3/2}$, so the Newton step is $x - x(1 + x^2) = -x^3$. From $0.9$: $-0.729$, $0.387$, $-0.058$, $0.0002$. From $1.1$: $-1.33$, $2.36$, $-13.1$, $2250$. The function is perfectly nice, but its curvature dies off like $\lvert x\rvert^{-3}$, so far out the quadratic model is far too flat and the step far too long. Damped Newton from $x_0 = 3$ converges in 5 steps: the line search cuts the first steps short, and once $\lvert x\rvert < 1$ the full step is accepted.

### (c) Rosenbrock's valley

$f = (1 - x)^2 + 100(y - x^2)^2$ from $(-1.2, 1)$, all three methods with the same Armijo backtracking, stopped at $\lVert\nabla f\rVert < 10^{-8}$:

| method | iterations | last errors $\lVert\mathbf x_k - \mathbf x^*\rVert$ |
|---|---|---|
| gradient descent | 19,435 | $1.8\times10^{-8}$, $1.8\times10^{-8}$, $1.7\times10^{-8}$ |
| damped Newton | 21 | $1.2\times10^{-3}$, $2.7\times10^{-6}$, $1.4\times10^{-10}$ |
| BFGS | 35 | $2.5\times10^{-5}$, $7.9\times10^{-7}$, $1.1\times10^{-8}$, $1.4\times10^{-10}$ |

Newton's last errors square. BFGS's gain one and a half to two digits per step, which is superlinear: faster than any fixed linear rate, slower than squaring. Gradient descent crawls along the valley at a fixed rate. Pure Newton, with no line search, happens to finish in 6 iterations from this start (the lab shows it). Its second step jumps to $(0.76, -3.18)$, where $f$ is about 1400, far higher than at the start, and then it lands near the minimiser. The line search refuses such steps, which is safer in general but slower here. Where the Hessian is not positive definite, the simulation's damped Newton adds $\lambda I$ until a Cholesky factorisation succeeds.

### (d) Logistic regression with ill-conditioned features

2000 examples, 200 features with scales spread over two decades, ridge $10^{-4}$. At the optimum the Hessian has condition number 516. From $\mathbf w = 0$, iterations to $\lVert\nabla f\rVert < 10^{-8}$:

| method | iterations | work per iteration |
|---|---|---|
| gradient descent, step $1/L$ | 12,693 | one gradient |
| L-BFGS, $m = 10$ | 171 | one gradient, $O(mn)$ extra |
| Newton | 6 | Hessian $O(Nn^2)$, solve $O(n^3)$ |
| Newton–CG | 7 | 175 Hessian–vector products in total |

Newton–CG gets Newton's iteration count from Hessian–vector products, each about the cost of a gradient: 175 products plus 7 gradients against GD's 12,693 gradients.

### (e) Fitting an exponential decay

Fit $a e^{-bt}$ to 40 noisy samples of $2e^{-1.3t}$ on $[0, 4]$:

| start $(a, b)$ | Gauss–Newton | Levenberg–Marquardt |
|---|---|---|
| $(1, 1)$ | 7 steps to $(2.0040, 1.3008)$ | 7 steps, same point |
| $(1, 5)$ | blows up after 6 steps | 10 steps, same point |
| $(5, -1)$ | 12 steps, same point | 13 steps, same point |

From $(1, 5)$ the model decays so fast that the residuals barely depend on $a$, $J^\top J$ is nearly singular, and the Gauss–Newton step is enormous. Levenberg–Marquardt's damping turns it into a short gradient step until the model fits well enough to trust.

## 5. Faded example

Minimise $f(x) = x - \log x$ on $x > 0$. The minimiser is $x^* = 1$.

1. $f'(x) = 1 - 1/x$ and $f''(x) = $ ______.
2. The Newton update simplifies to $x_{k+1} = $ ______.
3. With $e_k = 1 - x_k$, show $e_{k+1} = $ ______.
4. So Newton converges exactly when $x_0 \in$ ______, and diverges otherwise.

<details><summary>Answers</summary>

1. $1/x^2$.
2. $x - (1 - 1/x)x^2 = 2x - x^2$.
3. $1 - 2x + x^2 = (1 - x)^2 = e_k^2$: exactly quadratic, with constant 1.
4. $\lvert e_0\rvert < 1$, that is $0 < x_0 < 2$. At $x_0 = 2$ the step lands on $0$, the edge of the domain, and beyond it $x_1 < 0$. The update $x \mapsto x(2 - ax)$ is how computers divide without dividing: it converges to $1/a$, using only multiplication.
</details>

## 6. Quick checks

<details><summary>What is the Newton decrement for f = ½xᵀAx with A positive definite, at x?</summary>

$\lambda^2 = \mathbf x^\top A A^{-1}A\mathbf x = \mathbf x^\top A\mathbf x = 2f(\mathbf x)$. So $\frac12\lambda^2 = f - f^*$ exactly, as the model is exact.
</details>

<details><summary>Why must a line search for Newton try t = 1 first?</summary>

Near the solution the full step is what gives quadratic convergence. A line search that never accepts $t = 1$ would leave only a linear rate.
</details>

<details><summary>Does BFGS need second derivatives?</summary>

No. It uses only gradient differences $\mathbf y_k$ along the steps $\mathbf s_k$.
</details>

## 7. Theory

### Local convergence

**Theorem 1.** Let $\nabla^2f$ be $M$-Lipschitz, and let $\mathbf x^*$ satisfy $\nabla f(\mathbf x^*) = 0$ and $\nabla^2f(\mathbf x^*) \succeq \mu I$ with $\mu > 0$. If $\lVert\mathbf x_k - \mathbf x^*\rVert \le \frac{\mu}{2M}$, then

$$
\lVert\mathbf x_{k+1} - \mathbf x^*\rVert \le \frac M\mu\lVert\mathbf x_k - \mathbf x^*\rVert^2 \le \tfrac12\lVert\mathbf x_k - \mathbf x^*\rVert .
$$

So all later iterates stay in the ball, and the error squares at every step.

*Proof.* Write $\mathbf e = \mathbf x_k - \mathbf x^*$ and $r = \lVert\mathbf e\rVert$. By Weyl's inequality, $H_k \succeq \nabla^2f(\mathbf x^*) - MrI \succeq (\mu - Mr)I \succeq \frac\mu2I$, so $H_k$ is invertible with $\lVert H_k^{-1}\rVert \le 2/\mu$. Since $\nabla f(\mathbf x^*) = 0$, the fundamental theorem of calculus gives $\mathbf g_k = \int_0^1\nabla^2f(\mathbf x^* + t\mathbf e)\,\mathbf e\,dt$. Hence

$$
\mathbf x_{k+1} - \mathbf x^* = \mathbf e - H_k^{-1}\mathbf g_k = H_k^{-1}\int_0^1\big(H_k - \nabla^2f(\mathbf x^* + t\mathbf e)\big)\mathbf e\,dt .
$$

The integrand has norm at most $M(1 - t)r\cdot r$, which integrates to $\frac M2r^2$. Multiplying by $\lVert H_k^{-1}\rVert \le 2/\mu$ gives $\frac M\mu r^2$, and $r \le \frac\mu{2M}$ makes this at most $\frac r2$. $\square$

The same computation with $H_k \to \nabla^2f(\mathbf x^*)$ gives the sharp asymptotic constant: $\mathbf e_{k+1} \approx \frac12H^{-1}\nabla^3f[\mathbf e_k, \mathbf e_k]$, which in one dimension is $\frac{f'''}{2f''}e_k^2$, as in example (a).

**Affine invariance.** Let $\mathbf x = A\mathbf z + \mathbf b$ with $A$ invertible, and $\tilde f(\mathbf z) = f(A\mathbf z + \mathbf b)$. Then $\nabla\tilde f = A^\top\nabla f$ and $\nabla^2\tilde f = A^\top\nabla^2fA$, so the Newton step in $\mathbf z$ is $-A^{-1}(\nabla^2f)^{-1}A^{-\top}A^\top\nabla f = A^{-1}\mathbf d_{\mathbf x}$. The iterates correspond exactly. Gradient descent has no such property: its step in $\mathbf z$ is $-A^\top\nabla f$, which maps to $-AA^\top\nabla f$ in $\mathbf x$. The Newton decrement is invariant too, which is why it is a better stopping test than $\lVert\nabla f\rVert$. The constants in Theorem 1 are not, a flaw that self-concordance (below) repairs.

### Global convergence of damped Newton

**Theorem 2 (two phases).** Let $f$ be $m$-strongly convex with $\nabla^2f \preceq LI$ and $M$-Lipschitz Hessian. Damped Newton with backtracking (Armijo parameter $c < \frac12$, halving) satisfies the following, for constants $\eta, \gamma > 0$ depending on $m$, $L$, $M$ and $c$:
(i) if $\lVert\nabla f(\mathbf x_k)\rVert \ge \eta$, then $f(\mathbf x_{k+1}) \le f(\mathbf x_k) - \gamma$;
(ii) if $\lVert\nabla f(\mathbf x_k)\rVert < \eta$, the line search accepts $t = 1$, and the gradient norm then decreases quadratically from then on.
Hence the number of iterations to reach $f - f^* \le \epsilon$ is at most $\frac{f(\mathbf x_0) - f^*}{\gamma} + \log_2\log_2(\epsilon_0/\epsilon)$, with $\epsilon_0 = 2m^3/M^2$.

*Sketch.* For (i), the Newton direction satisfies $\mathbf g^\top\mathbf d = -\lambda^2 \le -\lVert\mathbf g\rVert^2/L$, and by $L$-smoothness the step $t = m/L$ always passes the Armijo test. So backtracking stops at some $t \ge m/(2L)$, and the decrease is at least $c\,\frac m{2L}\cdot\frac{\eta^2}L$. For (ii), Lipschitz continuity of the Hessian shows that $t = 1$ passes the test once $\lVert\mathbf g\rVert$ is small, and then the argument of Theorem 1, written for gradients instead of errors, gives $\lVert\mathbf g_{k+1}\rVert \le \frac M{2m^2}\lVert\mathbf g_k\rVert^2$. The full proof is Boyd and Vandenberghe §9.5.3. $\square$

The term $\log_2\log_2(\epsilon_0/\epsilon)$ is at most 6 for any $\epsilon$ above $10^{-19}\epsilon_0$: in practice, "five or six iterations" once the quadratic phase begins.

**Self-concordance.** The bound of Theorem 2 depends on $m$, $L$, $M$, which change when coordinates change, although Newton's iterates do not. Nesterov and Nemirovski fixed this. Call $f$ *self-concordant* if $\lvert f'''(x)\rvert \le 2f''(x)^{3/2}$ along every line. Then damped Newton needs at most $\frac{f(\mathbf x_0) - f^*}{\gamma} + \log_2\log_2(1/\epsilon)$ iterations with an absolute constant $\gamma$ (about $1/375$ for standard line-search parameters; the observed constant is far better). Logarithmic barriers such as $-\sum_i\log(b_i - \mathbf a_i^\top\mathbf x)$ are self-concordant, and this is the theorem behind polynomial-time interior-point methods for linear and semidefinite programs.

### Trust regions and negative curvature

A trust-region method solves

$$
\min_{\mathbf d}\ m_k(\mathbf d)\quad\text{subject to}\quad\lVert\mathbf d\rVert \le \Delta_k ,
$$

then compares the actual decrease with the predicted one, $\rho_k = \frac{f(\mathbf x_k) - f(\mathbf x_k + \mathbf d)}{m_k(\mathbf 0) - m_k(\mathbf d)}$. If $\rho_k < \frac14$ it shrinks $\Delta$; if $\rho_k > \frac34$ and the step hit the boundary, it grows $\Delta$; it accepts the step if $\rho_k$ is above a small threshold.

**Theorem 3 (Moré and Sorensen).** $\mathbf d^*$ solves the trust-region subproblem if and only if $\lVert\mathbf d^*\rVert \le \Delta$ and there is $\lambda \ge 0$ with $(H + \lambda I)\mathbf d^* = -\mathbf g$, $H + \lambda I \succeq 0$, and $\lambda(\Delta - \lVert\mathbf d^*\rVert) = 0$.

These are KKT conditions plus a second-order condition. The subproblem is non-convex when $H$ is indefinite, but it has zero duality gap anyway, an instance of the S-lemma (see <a href="/math/optimisation/duality/">duality</a>). The theorem says that a trust region automatically adds the right multiple of $I$. When $H$ has a negative eigenvalue, $\lambda$ exceeds it and the step follows negative curvature downhill to the boundary.

**Saddles.** Pure Newton is the linearisation of $\nabla f = 0$, so it converges quadratically to any non-degenerate critical point it starts near, including saddles. On $f = \frac12x^2 + \frac14y^4 - \frac12y^2$, whose minima are $(0, \pm1)$, the $y$-update is $y \mapsto \frac{2y^3}{3y^2 - 1}$. From $(1, 0.3)$ it converges to the saddle $(0, 0)$. Every start with $\lvert y\rvert < 1/\sqrt5$ does, because there $\lvert 2y^3\rvert < \lvert y\rvert\,\lvert 3y^2 - 1\rvert$ shrinks $\lvert y\rvert$ (exercise SOM.6). Replacing $H$ by $\lvert H\rvert$, the matrix with the same eigenvectors and absolute eigenvalues, makes every step a descent direction. That is the saddle-free Newton method of Dauphin et al. (2014), and from $(1, 0.3)$ it converges to the minimum $(0, 1)$. In high dimensions saddles vastly outnumber minima among the critical points of random losses, which is why this matters for neural networks.

### Quasi-Newton methods

**Where BFGS comes from.** Among symmetric matrices satisfying the secant condition $H\mathbf y_k = \mathbf s_k$, the inverse BFGS update is the one closest to $H^{\mathrm{inv}}_k$ in a weighted Frobenius norm $\lVert W^{1/2}(H - H^{\mathrm{inv}}_k)W^{1/2}\rVert_F$, with any $W$ satisfying $W\mathbf s_k = \mathbf y_k$ (Nocedal and Wright, §6.1). It is the least change consistent with the new information.

**Theorem 4.** If $B_k \succ 0$ and $\mathbf y_k^\top\mathbf s_k > 0$, then $B_{k+1} \succ 0$.

*Proof.* Use the inverse form. For any $\mathbf z \ne 0$, let $\mathbf w = (I - \rho\mathbf y\mathbf s^\top)\mathbf z = \mathbf z - \rho(\mathbf s^\top\mathbf z)\mathbf y$. Then

$$
\mathbf z^\top H^{\mathrm{inv}}_{k+1}\mathbf z = \mathbf w^\top H^{\mathrm{inv}}_k\mathbf w + \rho(\mathbf s^\top\mathbf z)^2 .
$$

Both terms are $\ge 0$, since $H^{\mathrm{inv}}_k \succ 0$ and $\rho > 0$. If both vanish, then $\mathbf s^\top\mathbf z = 0$, so $\mathbf w = \mathbf z \ne 0$, and $\mathbf w^\top H^{\mathrm{inv}}_k\mathbf w > 0$, a contradiction. So $H^{\mathrm{inv}}_{k+1} \succ 0$, and so is its inverse $B_{k+1}$. $\square$

The condition $\mathbf y^\top\mathbf s > 0$ holds automatically for strictly convex $f$, and for any $f$ when the line search enforces the Wolfe curvature condition $\nabla f(\mathbf x_{k+1})^\top\mathbf d_k \ge c_2\nabla f(\mathbf x_k)^\top\mathbf d_k$, with $c_2 < 1$. Implementations skip the update when $\mathbf y^\top\mathbf s$ is tiny, as the simulation does.

**Exact on quadratics.** For $f = \frac12\mathbf x^\top A\mathbf x - \mathbf b^\top\mathbf x$ with exact line searches, the BFGS directions are $A$-conjugate, the method terminates in at most $n$ steps, and $H^{\mathrm{inv}}_n = A^{-1}$. In the simulation, on a random $6\times6$ positive definite $A$, BFGS from $H^{\mathrm{inv}}_0 = I$ converges in 6 steps with $\max\lvert H^{\mathrm{inv}}_6 - A^{-1}\rvert = 7\times10^{-17}$.

**Superlinear convergence (stated).** Under the assumptions of Theorem 1, if BFGS with a Wolfe line search converges to $\mathbf x^*$, it does so superlinearly: $\lVert\mathbf x_{k+1} - \mathbf x^*\rVert/\lVert\mathbf x_k - \mathbf x^*\rVert \to 0$. The key is the **Dennis–Moré condition**: a method converges superlinearly if and only if $\lVert(B_k - \nabla^2f(\mathbf x^*))\mathbf d_k\rVert = o(\lVert\mathbf d_k\rVert)$. $B_k$ need not converge to the Hessian; it only has to be right along the directions actually taken.

**L-BFGS.** Storing $H^{\mathrm{inv}}$ costs $n^2$, impossible for large $n$. L-BFGS keeps the last $m$ pairs $(\mathbf s_i, \mathbf y_i)$ and applies the BFGS inverse, built from a scaled identity $\gamma_kI$ with $\gamma_k = \mathbf s_{k-1}^\top\mathbf y_{k-1}/\mathbf y_{k-1}^\top\mathbf y_{k-1}$, by the two-loop recursion:

1. $\mathbf q \leftarrow \mathbf g_k$. For $i = k-1$ down to $k-m$: $\alpha_i = \rho_i\mathbf s_i^\top\mathbf q$, $\mathbf q \leftarrow \mathbf q - \alpha_i\mathbf y_i$.
2. $\mathbf r \leftarrow \gamma_k\mathbf q$.
3. For $i = k-m$ up to $k-1$: $\beta = \rho_i\mathbf y_i^\top\mathbf r$, $\mathbf r \leftarrow \mathbf r + (\alpha_i - \beta)\mathbf s_i$.
4. The direction is $-\mathbf r$.

That is $4mn$ multiplications, with $m$ typically 5 to 20. L-BFGS is the default for smooth deterministic problems of moderate to large size, such as logistic regression or fitting the parameters of a physics model.

### Gauss–Newton, Fisher and the natural gradient

**Gauss–Newton.** For $f = \frac12\lVert\mathbf r(\boldsymbol\theta)\rVert^2$,

$$
\nabla f = J^\top\mathbf r, \qquad \nabla^2f = J^\top J + \sum_ir_i\nabla^2r_i .
$$

Gauss–Newton drops the second term. Equivalently, it linearises the residuals, $\mathbf r(\boldsymbol\theta + \mathbf d) \approx \mathbf r + J\mathbf d$, and solves the resulting linear least-squares problem exactly. $J^\top J$ is always positive semidefinite, so the step is a descent direction whenever $J$ has full column rank. Convergence is quadratic for zero-residual problems and linear, with a rate set by the size of the dropped term, otherwise. Levenberg–Marquardt's $J^\top J + \lambda D$ interpolates between Gauss–Newton ($\lambda \to 0$) and a short scaled gradient step ($\lambda \to \infty$). It is a trust-region method in disguise: by Theorem 3, each $\lambda$ corresponds to a radius $\Delta$.

**The Fisher is an expected Hessian.** Let $\ell(\boldsymbol\theta) = -\log p(\mathbf y\mid\boldsymbol\theta)$. Under regularity, $\int p(\mathbf y\mid\boldsymbol\theta)\,d\mathbf y = 1$ for all $\boldsymbol\theta$; differentiating twice gives

$$
\mathbb E_{\mathbf y\sim p_{\boldsymbol\theta}}\big[\nabla^2\ell\big] = \mathbb E_{\mathbf y\sim p_{\boldsymbol\theta}}\big[\nabla\ell\,\nabla\ell^\top\big] = F(\boldsymbol\theta)
$$

(exercise SOM.9). So $F$ is the Hessian of the loss averaged over labels drawn from the model. When $p$ is an exponential family in its natural parameter, and the natural parameter is linear in $\boldsymbol\theta$ (a canonical-link GLM), $\nabla^2\ell$ does not depend on $\mathbf y$ at all, so $F$ equals the Hessian exactly. For logistic regression both are $\frac1N\sum_ip_i(1 - p_i)\mathbf x_i\mathbf x_i^\top$, and Newton's method, Fisher scoring and iteratively reweighted least squares (IRLS) are the same algorithm.

**Natural gradient.** For a small step $\mathbf d$, $\mathrm{KL}(p_{\boldsymbol\theta}\,\|\,p_{\boldsymbol\theta + \mathbf d}) = \frac12\mathbf d^\top F\mathbf d + O(\lVert\mathbf d\rVert^3)$. Minimising the linearised loss $\nabla\mathcal L^\top\mathbf d$ subject to $\frac12\mathbf d^\top F\mathbf d \le \epsilon$ gives $\mathbf d \propto -F^{-1}\nabla\mathcal L$, by a Lagrange multiplier computation (<a href="/math/optimisation/lagrange-and-kkt/">Lagrange and KKT</a>). This is steepest descent when distances between parameters are measured by how much the distribution changes, so it is invariant to reparametrisation, the subject of <Ref to="math/functional/information-geometry">information geometry</Ref>. For a network with outputs $\mathbf z = \mathbf z(\boldsymbol\theta)$ and an exponential-family likelihood in $\mathbf z$, the Fisher equals the **generalised Gauss–Newton** matrix $J_{\mathbf z}^\top\nabla_{\mathbf z}^2\ell\,J_{\mathbf z}$ (Martens, 2020), which ties the two ideas together.

**The empirical Fisher is not the Fisher.** It is tempting to replace the expectation over model labels by the observed labels: $\hat F = \frac1N\sum_i\nabla\ell_i\nabla\ell_i^\top$. It is cheap, since the per-example gradients are already computed, and it is what Adam's second moment estimates on the diagonal. But it is the Fisher only if the model matches the data distribution. In the logistic regression of example (d), with relative Frobenius error against the Hessian of the negative log-likelihood:

| matrix | at $\mathbf w^*$ | at $0.3\,\mathbf w^*$ |
|---|---|---|
| Fisher, Monte Carlo with 400 sampled label sets | 0.013 | |
| empirical Fisher | 0.243 | 0.359 |

The Fisher's 1.3% is sampling error, and it shrinks with more samples. The empirical Fisher's 24% is bias. Kunstner, Balles and Hennig (2019) give examples where preconditioning with it makes steps arbitrarily bad.

### Going deeper: second order at scale

**Newton–CG (truncated Newton).** Solve $H_k\mathbf d = -\mathbf g_k$ approximately by conjugate gradients, stopping when $\lVert H_k\mathbf d + \mathbf g_k\rVert \le \eta_k\lVert\mathbf g_k\rVert$. CG needs only products $H_k\mathbf v$, which reverse-mode automatic differentiation gives at a small constant multiple of a gradient's cost, by differentiating $\nabla f(\mathbf x)^\top\mathbf v$ (Pearlmutter's trick). With forcing terms $\eta_k \to 0$ the convergence is superlinear, and with $\eta_k = O(\lVert\mathbf g_k\rVert)$ quadratic. The simulation uses $\eta_k = \min(\frac12, \lVert\mathbf g_k\rVert^{1/2})$. If CG meets a direction of negative curvature, $\mathbf p^\top H\mathbf p \le 0$, it stops and returns it, which a trust-region version (Steihaug's method) uses to escape saddles. Martens (2010) applied Newton–CG to deep autoencoders, using Gauss–Newton products, which are always positive semidefinite, and Levenberg–Marquardt damping. This is **Hessian-free optimisation**.

**K-FAC.** For a fully connected layer $\mathbf z = W\mathbf a$, the gradient with respect to $W$ is $\mathbf g\mathbf a^\top$, where $\mathbf g = \partial\ell/\partial\mathbf z$. The layer's Fisher block is $\mathbb E\big[(\mathbf a\mathbf a^\top)\otimes(\mathbf g\mathbf g^\top)\big]$. K-FAC (Martens and Grosse, 2015) approximates this by $\mathbb E[\mathbf a\mathbf a^\top]\otimes\mathbb E[\mathbf g\mathbf g^\top] = A\otimes G$. Since $(A\otimes G)^{-1} = A^{-1}\otimes G^{-1}$ and $(A\otimes G)^{-1}\operatorname{vec}(V) = \operatorname{vec}(G^{-1}VA^{-1})$, the preconditioned gradient is $G^{-1}\,\nabla_W\mathcal L\,A^{-1}$. That needs two inverses of the layer's width, not one of its parameter count. **Shampoo** uses the same two-sided form with accumulated $L = \sum GG^\top$ and $R = \sum G^\top G$ and the power $-\frac14$ on each side, and **Muon** goes all the way to orthogonalising the update (<a href="/math/optimisation/momentum-and-adam/">momentum and Adam</a>).

## 8. Pitfalls

- **An indefinite Hessian.** The pure Newton direction may point uphill, or towards a saddle. Check positive definiteness (a Cholesky factorisation fails otherwise) and modify, or use a trust region.
- **Cost.** Forming the Hessian costs $O(n^2)$ memory and solving costs $O(n^3)$. Beyond a few thousand variables, use L-BFGS or Newton–CG.
- **Don't invert.** Solve $H\mathbf d = -\mathbf g$ with a Cholesky factorisation; never form $H^{-1}$.
- **Line searches for BFGS** need the Wolfe curvature condition, or $\mathbf y^\top\mathbf s > 0$ can fail and the update destroys positive definiteness. Armijo alone is enough for Newton but not for quasi-Newton on non-convex functions.
- **Stochastic gradients break quasi-Newton.** Curvature pairs $(\mathbf s, \mathbf y)$ from different minibatches mix noise into $\mathbf y$, and L-BFGS on minibatches is unstable without care (overlapping batches, or large batches). This is one reason deep learning uses diagonal or Kronecker-factored preconditioners with running averages instead.
- **The empirical Fisher** is not the Fisher, and not a Hessian approximation away from a well-specified optimum.
- **Stopping on $\lVert\nabla f\rVert$** is not affine invariant. The Newton decrement $\frac12\lambda^2 \approx f - f^*$ is the better test.

## 9. Simulation

[`sims/second_order.py`](/math/optimisation/second-order-methods/sims/second_order/) checks the following:

- Newton's error sequence on $e^x - 2x$, and the ratio $e_{k+1}/e_k^2$;
- pure and damped Newton on $\sqrt{1 + x^2}$;
- GD against one Newton step on a quadratic with $\kappa = 10^4$ (67,345 steps against 1);
- GD, damped Newton and BFGS on Rosenbrock;
- GD, L-BFGS, Newton and Newton–CG on ill-conditioned logistic regression;
- the Fisher, by Monte Carlo, and the empirical Fisher against the Hessian;
- Gauss–Newton against Levenberg–Marquardt on an exponential fit from three starts;
- pure Newton against saddle-free Newton on the saddle function;
- BFGS with exact line searches on a quadratic, recovering $A^{-1}$.

## 12. Connections

- **← <Ref to="math/optimisation/gd-rates">GD convergence rates</Ref>:** the descent lemma, condition numbers, and the linear rates Newton beats.
- **← <Ref to="math/calculus/taylor-series">Taylor series</Ref>:** the quadratic model and its remainder.
- **← <Ref to="math/calculus/jacobians-and-hessians">Jacobians and Hessians</Ref>:** the objects every method here computes or approximates.
- **→ <Ref to="math/functional/information-geometry">information geometry</Ref>:** the natural gradient as steepest descent in the Fisher metric.
- **↔ <a href="/math/optimisation/duality/">duality</a>:** the trust-region subproblem has zero duality gap despite being non-convex, and interior-point methods for LPs are damped Newton on self-concordant barriers.
- **→ <a href="/ml/nn/stochastic-optimisation/">stochastic optimisation</a>:** what survives of curvature when the gradients are noisy.

## Further reading

- Nocedal and Wright, *Numerical Optimization*, ch. 3–4 (line searches and trust regions), 6–7 (BFGS and L-BFGS), 10 (Gauss–Newton and Levenberg–Marquardt).
- Boyd and Vandenberghe, *Convex Optimization*, §9.5–9.6: Newton's method and self-concordance.
- Martens, "New Insights and Perspectives on the Natural Gradient Method" (JMLR, 2020).
- Kunstner, Balles and Hennig, "Limitations of the Empirical Fisher Approximation" (NeurIPS, 2019).
- Martens and Grosse, "Optimizing Neural Networks with Kronecker-factored Approximate Curvature" (ICML, 2015).
- Dauphin et al., "Identifying and Attacking the Saddle Point Problem in High-Dimensional Non-Convex Optimization" (NeurIPS, 2014).
