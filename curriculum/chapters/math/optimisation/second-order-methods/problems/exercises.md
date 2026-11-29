# Exercises: Newton's method and second-order optimisation

🟢 warm-up · 🟡 core · 🔴 stretch · 🟣 proof · 🔁 callback · 💻 code. Solutions at the bottom.

---

### SOM.1 🟢 Newton by hand
Run Newton's method on $f(x) = \frac14x^4 - x$ from $x_0 = 2$ for four steps. Tabulate the errors $\lvert x_k - 1\rvert$ and the ratios $e_{k+1}/e_k^2$. What should the ratios approach?

### SOM.2 🟢 One step on a quadratic
For $f(x, y) = x^2 + xy + 5y^2 - 3x$, compute the gradient and Hessian at $(0, 0)$, take one Newton step, and verify that the gradient vanishes there.

### SOM.3 🟢 The Newton decrement
For $f(x) = x - \log x$, compute the Newton decrement $\lambda(x)$ and compare $\frac12\lambda(x)^2$ with $f(x) - f^*$ at $x = 0.5$, $0.9$ and $1.1$.

### SOM.4 🟡 Who notices a change of units?
Let $f(x, y) = \frac12(x^2 + y^2)$ and substitute $x = 10u$, $y = v$. From $(u, v) = (1, 1)$, take one gradient step with step size $\frac1L$ on $\tilde f(u, v)$, and one Newton step. Which method's step corresponds to its step on $f$ in the original coordinates? Prove in general that Newton's iterates transform with any invertible affine change of variables.

### SOM.5 🟡 A BFGS update by hand
With $B_0 = I$, $\mathbf s_0 = (1, 0)$ and $\mathbf y_0 = (2, 1)$, compute $B_1$ from the BFGS formula. Check the secant condition and that $B_1$ is positive definite. What would go wrong with $\mathbf y_0 = (-1, 1)$?

### SOM.6 🟣 Where Newton goes on the saddle function
For $f = \frac12x^2 + \frac14y^4 - \frac12y^2$, show the Newton $y$-update is $\phi(y) = \frac{2y^3}{3y^2 - 1}$. Prove that $\phi(y) \to 0$ for every $\lvert y_0\rvert < 1/\sqrt5$, at a cubic rate, and that $\phi^k(y_0) \to \operatorname{sign}(y_0)$ for every $\lvert y_0\rvert > 1/\sqrt3$. What happens at $\lvert y_0\rvert = 1/\sqrt5$?

### SOM.7 🟣 The secant condition and rank two
Show that the inverse BFGS update $H_{k+1} = (I - \rho\mathbf s\mathbf y^\top)H_k(I - \rho\mathbf y\mathbf s^\top) + \rho\mathbf s\mathbf s^\top$ satisfies $H_{k+1}\mathbf y = \mathbf s$, is symmetric, and differs from $H_k$ by a matrix of rank at most two. Show also that $H_{k+1}\mathbf z = H_k\mathbf z$ for every $\mathbf z$ with $\mathbf s^\top\mathbf z = 0$ and $\mathbf y^\top H_k\mathbf z = 0$.

### SOM.8 🟣 Three faces of the Newton decrement
With $\mathbf d = -H^{-1}\mathbf g$ and $\lambda^2 = \mathbf g^\top H^{-1}\mathbf g$, prove: (a) $\mathbf g^\top\mathbf d = -\lambda^2$; (b) $f(\mathbf x) - \min_{\mathbf d}m(\mathbf d) = \frac12\lambda^2$; (c) $\lambda$ is unchanged by invertible affine changes of variables; (d) $\lambda = \sup_{\mathbf v \ne 0}\frac{-\mathbf g^\top\mathbf v}{(\mathbf v^\top H\mathbf v)^{1/2}}$, the steepest descent rate measured in the Hessian norm.

### SOM.9 🟣 The Fisher is an expected Hessian
For a smooth family of densities $p(\mathbf y\mid\boldsymbol\theta)$ for which differentiation under the integral is allowed, prove $\mathbb E[\nabla\log p] = 0$ and $\mathbb E[\nabla^2(-\log p)] = \mathbb E[\nabla\log p\,\nabla\log p^\top]$, expectations under $p(\cdot\mid\boldsymbol\theta)$. Then show that for logistic regression the Hessian of the negative log-likelihood does not depend on the labels, so it equals the Fisher.

### SOM.10 🟡 Gauss–Newton and Levenberg–Marquardt limits
Show that if the residuals are affine, $\mathbf r(\boldsymbol\theta) = A\boldsymbol\theta - \mathbf b$, one Gauss–Newton step from anywhere lands on the least-squares solution. Show that the Levenberg–Marquardt step $-(J^\top J + \lambda D)^{-1}J^\top\mathbf r$ behaves like $-\frac1\lambda D^{-1}\nabla f$ as $\lambda \to \infty$.

### SOM.11 🔁 Newton for logistic regression is weighted least squares
For logistic regression with design matrix $X$, labels $\mathbf y$ and probabilities $\mathbf p$, write $W = \operatorname{diag}(p_i(1 - p_i))$. Show that the Newton step can be written $\mathbf w_{k+1} = (X^\top WX)^{-1}X^\top W\mathbf z$ with "working response" $\mathbf z = X\mathbf w_k + W^{-1}(\mathbf y - \mathbf p)$. This is iteratively reweighted least squares (compare the normal equations in <a href="/math/linalg/least-squares-projection/">least squares</a>).

### SOM.12 🔴 A trust-region step with negative curvature
Solve the trust-region subproblem $\min\mathbf g^\top\mathbf d + \frac12\mathbf d^\top H\mathbf d$ subject to $\lVert\mathbf d\rVert \le 1$ for $H = \operatorname{diag}(2, -1)$ and $\mathbf g = (2, 1)$, using Theorem 3 of the text. Find $\lambda$ to three decimals, the step, and the model value. Why must $\lambda \ge 1$?

### SOM.13 🔴 When the Hessian is singular at the minimum
Run Newton's method on $f(x) = x^4$ and on $f(x) = x^{2p}$ for an integer $p \ge 2$. Show that convergence is only linear, with ratio $\frac{2p - 2}{2p - 1}$. Which hypothesis of Theorem 1 fails? Show that the modified step $x_{k+1} = x_k - (2p - 1)f'/f''$ converges in one step, and explain why knowing the multiplicity helps.

### SOM.14 💻 L-BFGS and Newton–CG from scratch
(a) Implement L-BFGS with the two-loop recursion. Run it on Rosenbrock from $(-1.2, 1)$ with $m = 1, 3, 10$ and report the iterations to $\lVert\nabla f\rVert < 10^{-8}$, first with an Armijo backtracking line search, then with a line search that also enforces the Wolfe curvature condition (bisect between a lower bound that fails curvature and an upper bound that fails Armijo). Explain the difference.
(b) Implement Newton–CG for logistic regression using Hessian–vector products computed by the finite difference $\frac{\nabla f(\mathbf w + \epsilon\mathbf v) - \nabla f(\mathbf w)}{\epsilon}$, and compare with the exact product $X^\top\big(W(X\mathbf v)\big)/N + \lambda\mathbf v$. What $\epsilon$ minimises the error?

---

## Solutions

**SOM.1** $f' = x^3 - 1$, $f'' = 3x^2$, so $x_{k+1} = x - \frac{x^3 - 1}{3x^2}$. From 2: $x_1 = 1.416667$, $x_2 = 1.110534$, $x_3 = 1.010637$, $x_4 = 1.000112$, $x_5 = 1 + 1.2\times10^{-8}$. Errors $1$, $0.417$, $0.111$, $0.0106$, $1.12\times10^{-4}$, $1.24\times10^{-8}$. Ratios $e_{k+1}/e_k^2$: $0.417$, $0.637$, $0.871$, $0.986$, $1.000$. They approach $\frac{f'''(1)}{2f''(1)} = \frac{6}{2\cdot3} = 1$.

**SOM.2** $\nabla f = (2x + y - 3,\ x + 10y)$, which is $(-3, 0)$ at the origin, and $H = \begin{pmatrix}2 & 1\\ 1 & 10\end{pmatrix}$ with $\det = 19$. Then $H^{-1}\mathbf g = \frac1{19}\begin{pmatrix}10 & -1\\ -1 & 2\end{pmatrix}\begin{pmatrix}-3\\0\end{pmatrix} = \frac1{19}(-30, 3)$, so $\mathbf x_1 = (\frac{30}{19}, -\frac3{19})$. Check: $2\cdot\frac{30}{19} - \frac3{19} - 3 = \frac{57}{19} - 3 = 0$ and $\frac{30}{19} - \frac{30}{19} = 0$.

**SOM.3** $f' = 1 - 1/x$, $f'' = 1/x^2$, so $\lambda^2 = f'^2/f'' = (x - 1)^2$ and $\frac12\lambda^2 = \frac12(x - 1)^2$. With $f^* = 1$: at $0.5$, $f - f^* = 0.5 + \log2 - 1 = 0.193$ against $0.125$; at $0.9$, $0.00536$ against $0.005$; at $1.1$, $0.00469$ against $0.005$. The estimate is good near the minimiser and only rough far away.

**SOM.4** $\tilde f(u, v) = \frac12(100u^2 + v^2)$, so $L = 100$ and the gradient at $(1, 1)$ is $(100, 1)$. The gradient step gives $(u, v) = (0, 0.99)$, which is $(x, y) = (0, 0.99)$. The same step on $f$ from $(10, 1)$, with $L = 1$, gives $(0, 0)$. So the gradient step depends on the units. Newton on $\tilde f$ gives $(0, 0)$ in one step, as on $f$. In general, with $\mathbf x = A\mathbf z + \mathbf b$, $\nabla\tilde f = A^\top\nabla f$ and $\nabla^2\tilde f = A^\top\nabla^2fA$, so $\mathbf d_{\mathbf z} = -(A^\top\nabla^2fA)^{-1}A^\top\nabla f = -A^{-1}(\nabla^2f)^{-1}\nabla f = A^{-1}\mathbf d_{\mathbf x}$. By induction, $\mathbf x_k = A\mathbf z_k + \mathbf b$ for all $k$. $\square$

**SOM.5** $B_0\mathbf s = (1, 0)$ and $\mathbf s^\top B_0\mathbf s = 1$, and $\mathbf y^\top\mathbf s = 2$. So $B_1 = I - \begin{pmatrix}1&0\\0&0\end{pmatrix} + \frac12\begin{pmatrix}4&2\\2&1\end{pmatrix} = \begin{pmatrix}2 & 1\\ 1 & 1.5\end{pmatrix}$. Then $B_1\mathbf s = (2, 1) = \mathbf y$. Its eigenvalues are $0.719$ and $2.781$, so it is positive definite. With $\mathbf y = (-1, 1)$, $\mathbf y^\top\mathbf s = -1 < 0$: the gradient decreased along the step, which means negative curvature along $\mathbf s$, and no positive definite matrix can satisfy $B\mathbf s = \mathbf y$ since that would need $\mathbf s^\top B\mathbf s = -1$. The update must be skipped (or damped).

**SOM.6** $\partial_yf = y^3 - y$ and $\partial_y^2f = 3y^2 - 1$, so $\phi(y) = y - \frac{y^3 - y}{3y^2 - 1} = \frac{2y^3}{3y^2 - 1}$ (the $x$-update lands on 0 at once). For $\lvert y\rvert < 1/\sqrt5$: $\lvert\phi(y)\rvert/\lvert y\rvert = \frac{2y^2}{1 - 3y^2} < 1$, because $5y^2 < 1$. The ratio $r(y) = \frac{2y^2}{1 - 3y^2}$ is increasing in $\lvert y\rvert$, so $\lvert y_k\rvert$ decreases and $r(y_k) \le r(y_0) < 1$; hence $y_k \to 0$. Near 0, $\phi(y) = -2y^3 + O(y^5)$, so the error cubes each step. (The saddle is a non-degenerate critical point, so Theorem 1's argument applies, and here $f'''$ vanishes at 0, making it faster than quadratic.) For $y > 1/\sqrt3$: $\phi(y) - 1 = \frac{2y^3 - 3y^2 + 1}{3y^2 - 1} = \frac{(y - 1)^2(2y + 1)}{3y^2 - 1} > 0$, so after one step $y_1 \ge 1$. On $[1, \infty)$, $g(y) = y^3 - y$ is increasing and convex, so Newton's iterates decrease monotonically to the root 1. By symmetry, $y_0 < -1/\sqrt3$ converges to $-1$. At $\lvert y_0\rvert = 1/\sqrt5$: $\phi(y) = \frac{2y^3}{3/5 - 1} = -5y^3 = -y$, so the iterates alternate between $\pm1/\sqrt5$ forever, a 2-cycle that separates the saddle's basin from the rest.

**SOM.7** Write $\rho = 1/\mathbf y^\top\mathbf s$. Then $(I - \rho\mathbf y\mathbf s^\top)\mathbf y = \mathbf y - \rho(\mathbf s^\top\mathbf y)\mathbf y = 0$, so $H_{k+1}\mathbf y = 0 + \rho\mathbf s(\mathbf s^\top\mathbf y) = \mathbf s$. Symmetry: the first term is $V^\top H_kV$ with $V = I - \rho\mathbf y\mathbf s^\top$, and $\rho\mathbf s\mathbf s^\top$ is symmetric. Rank: expanding, $H_{k+1} - H_k = -\rho\mathbf s(\mathbf y^\top H_k) - \rho(H_k\mathbf y)\mathbf s^\top + \rho^2(\mathbf y^\top H_k\mathbf y)\mathbf s\mathbf s^\top + \rho\mathbf s\mathbf s^\top$. Every term has column space in $\operatorname{span}\{\mathbf s, H_k\mathbf y\}$, so the rank is at most two. Finally, if $\mathbf s^\top\mathbf z = 0$ then $V\mathbf z = \mathbf z$, so $H_{k+1}\mathbf z = V^\top H_k\mathbf z = H_k\mathbf z - \rho\mathbf s(\mathbf y^\top H_k\mathbf z) = H_k\mathbf z$ when also $\mathbf y^\top H_k\mathbf z = 0$. The update changes nothing in directions unrelated to the new information. $\square$

**SOM.8** (a) $\mathbf g^\top\mathbf d = -\mathbf g^\top H^{-1}\mathbf g = -\lambda^2$. (b) $m(\mathbf d) - f = \mathbf g^\top\mathbf d + \frac12\mathbf d^\top H\mathbf d = -\lambda^2 + \frac12\lambda^2 = -\frac12\lambda^2$ at the minimiser $\mathbf d = -H^{-1}\mathbf g$. (c) With $\tilde{\mathbf g} = A^\top\mathbf g$ and $\tilde H = A^\top HA$: $\tilde{\mathbf g}^\top\tilde H^{-1}\tilde{\mathbf g} = \mathbf g^\top AA^{-1}H^{-1}A^{-\top}A^\top\mathbf g = \lambda^2$. (d) Substitute $\mathbf u = H^{1/2}\mathbf v$: the ratio is $\frac{-(H^{-1/2}\mathbf g)^\top\mathbf u}{\lVert\mathbf u\rVert}$, maximised by Cauchy–Schwarz at $\mathbf u \propto -H^{-1/2}\mathbf g$ with value $\lVert H^{-1/2}\mathbf g\rVert = \lambda$. So the Newton direction is steepest descent in the norm $\lVert\mathbf v\rVert_H = (\mathbf v^\top H\mathbf v)^{1/2}$. $\square$

**SOM.9** Differentiate $\int p\,d\mathbf y = 1$: $\int\nabla p\,d\mathbf y = 0$, and $\nabla p = p\nabla\log p$, so $\mathbb E[\nabla\log p] = 0$. Differentiate again: $0 = \int\nabla(p\nabla\log p^\top)\,d\mathbf y = \int p\big(\nabla\log p\,\nabla\log p^\top + \nabla^2\log p\big)\,d\mathbf y$. So $\mathbb E[-\nabla^2\log p] = \mathbb E[\nabla\log p\,\nabla\log p^\top]$. $\square$ For logistic regression, $\ell_i = \log(1 + e^{z_i}) - y_iz_i$ with $z_i = \mathbf x_i^\top\mathbf w$. Then $\nabla\ell_i = (p_i - y_i)\mathbf x_i$ and $\nabla^2\ell_i = p_i(1 - p_i)\mathbf x_i\mathbf x_i^\top$, which has no $y_i$. Its expectation over $y_i \sim \mathrm{Bernoulli}(p_i)$ is itself, so the Fisher equals the Hessian. As a check, $\mathbb E[(p_i - y_i)^2] = \operatorname{Var}(y_i) = p_i(1 - p_i)$.

**SOM.10** With $\mathbf r = A\boldsymbol\theta - \mathbf b$, $J = A$ and the Gauss–Newton step from any $\boldsymbol\theta$ is $\boldsymbol\theta - (A^\top A)^{-1}A^\top(A\boldsymbol\theta - \mathbf b) = (A^\top A)^{-1}A^\top\mathbf b$, the least-squares solution. Here $\sum_ir_i\nabla^2r_i = 0$, so Gauss–Newton is Newton. For large $\lambda$, $(J^\top J + \lambda D)^{-1} = \frac1\lambda D^{-1}(I + \frac1\lambda J^\top JD^{-1})^{-1} = \frac1\lambda D^{-1} + O(\lambda^{-2})$, so the step is $-\frac1\lambda D^{-1}J^\top\mathbf r + O(\lambda^{-2}) = -\frac1\lambda D^{-1}\nabla f + O(\lambda^{-2})$: a short, diagonally scaled gradient step.

**SOM.11** The gradient of the summed loss is $X^\top(\mathbf p - \mathbf y)$ and the Hessian is $X^\top WX$. So $\mathbf w_{k+1} = \mathbf w_k - (X^\top WX)^{-1}X^\top(\mathbf p - \mathbf y) = (X^\top WX)^{-1}\big(X^\top WX\mathbf w_k + X^\top(\mathbf y - \mathbf p)\big) = (X^\top WX)^{-1}X^\top W\big(X\mathbf w_k + W^{-1}(\mathbf y - \mathbf p)\big)$. That is the weighted least-squares solution for regressing $\mathbf z$ on $X$ with weights $W$, re-solved each step with updated weights.

**SOM.12** Theorem 3 needs $H + \lambda I \succeq 0$, so $\lambda \ge 1$. At $\lambda = 1$ the system $(H + I)\mathbf d = -\mathbf g$ reads $0\cdot d_2 = -1$, impossible, so $\lambda > 1$ and the constraint is active ($\lambda > 0$ forces $\lVert\mathbf d\rVert = 1$). Then $\mathbf d = -\big(\frac2{2 + \lambda}, \frac1{\lambda - 1}\big)$, and $\frac4{(2 + \lambda)^2} + \frac1{(\lambda - 1)^2} = 1$. Bisection gives $\lambda = 2.142$, $\mathbf d = (-0.483, -0.876)$, model value $-1.992$. A brute-force search over the unit circle gives the same point. Note that the step goes mostly along $-\mathbf e_2$, the direction of negative curvature, which a pure Newton step ($d_2 = +1$, uphill in the model along $\mathbf e_2$) would have got wrong.

**SOM.13** For $f = x^{2p}$: $f' = 2px^{2p-1}$ and $f'' = 2p(2p - 1)x^{2p-2}$, so $x_{k+1} = x_k - \frac{x_k}{2p - 1} = \frac{2p - 2}{2p - 1}x_k$. For $p = 2$ the ratio is $\frac23$: linear convergence. Theorem 1 needs $\nabla^2f(\mathbf x^*) \succeq \mu I$ with $\mu > 0$, but here $f''(0) = 0$. The modified step gives $x - (2p - 1)\frac{x}{2p - 1} = 0$ at once. Newton for $f' = 0$ is Newton for a root of multiplicity $2p - 1$, and multiplying the step by the multiplicity restores quadratic (here, immediate) convergence.

**SOM.14** (a) One implementation (two-loop recursion, $\gamma_k = \mathbf s^\top\mathbf y/\mathbf y^\top\mathbf y$, pairs with $\mathbf s^\top\mathbf y \le 10^{-12}$ skipped) needs 1316, 669 and 673 iterations for $m = 1, 3, 10$ with Armijo backtracking alone, and 653, 43 and 37 with the Wolfe line search. Armijo backtracking only ever shortens the step, so on Rosenbrock's curved valley it keeps accepting steps that are too short. The curvature pairs then come from tiny steps and carry little information about the valley. The curvature condition forces steps long enough that $\mathbf y$ carries real curvature information. Full BFGS is more forgiving (35 iterations with Armijo in the text), but the lesson holds: quasi-Newton methods want a Wolfe line search. Your exact counts will depend on line-search details. (b) The finite-difference product has error about $\epsilon\lVert\nabla^3f\rVert\lVert\mathbf v\rVert^2/2$ from truncation plus $2\delta\lVert\nabla f\rVert/\epsilon$ from rounding ($\delta \approx 10^{-16}$), minimised near $\epsilon \approx \sqrt\delta \approx 10^{-8}$ (scaled by $\lVert\mathbf w\rVert/\lVert\mathbf v\rVert$), where the relative error is about $10^{-8}$. Newton–CG with these products takes the same number of outer iterations as with exact ones. Automatic differentiation avoids the trade-off entirely.
