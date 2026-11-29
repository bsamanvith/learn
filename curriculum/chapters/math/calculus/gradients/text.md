# Gradients and the loss bowl

The tour walked the landscape: partial derivatives as slopes along the axes, the gradient as the
arrow pointing straight uphill, and gradient descent zigzagging down a stretched bowl. This text
makes each step precise. It says what it means for a function of many variables to be
differentiable, proves the steepest-ascent and perpendicular-to-contours facts, computes the
gradient and Hessian of squared error exactly, classifies critical points, and proves when gradient
descent on a bowl converges and how fast.

Notation: $f : \mathbb R^d \to \mathbb R$, points $\mathbf p \in \mathbb R^d$, steps $\boldsymbol\Delta \in \mathbb R^d$,
and $\lVert\cdot\rVert$ the Euclidean norm. For the loss of a linear model, $J(\mathbf w) = \frac1n\lVert X\mathbf w - \mathbf y\rVert^2$.

## 1. Hook: a landscape you can't see

A language model has billions of weights, and its loss is a function of all of them. Nobody can
draw that landscape or search it point by point: even ten values per weight for a thousand weights is
$10^{1000}$ points. Yet training works, because at any point you can measure **one number per
direction**: how fast the loss changes if you nudge each weight. Those numbers, stacked, are the
gradient. This chapter is about what that vector tells you, and what it doesn't.

## 2. Intuition: zoom in until the surface is flat

In one variable, a smooth curve looks like a straight line under a strong enough zoom, and the
derivative is that line's slope (<Ref to="math/calculus/derivatives">derivatives</Ref>). In two
variables a smooth surface looks like a **tilted plane** under zoom. A plane through $(\mathbf p, f(\mathbf p))$
is fixed by two slopes, one along each axis, and those are the partial derivatives.

So near $\mathbf p$, $f(\mathbf p + \boldsymbol\Delta) \approx f(\mathbf p) + \mathbf g\cdot\boldsymbol\Delta$ for one fixed vector $\mathbf g$, the
gradient. Everything else follows from this, together with the cosine form of the dot product
(<Ref to="math/linalg/vectors-and-dot-product">vectors and the dot product</Ref>):

- the rate of change in a unit direction $\mathbf u$ is $\mathbf g\cdot\mathbf u = \lVert\mathbf g\rVert\cos\theta$;
- that is largest along $\mathbf g$, most negative along $-\mathbf g$, and zero across it;
- zero rate of change is what "moving along a contour" means, so $\mathbf g$ is perpendicular to the contour.

## 3. Definition: the gradient, properly

**Partial derivative.** $\dfrac{\partial f}{\partial p_j}(\mathbf p) = \lim_{h\to 0}\dfrac{f(\mathbf p + h\mathbf e_j) - f(\mathbf p)}{h}$, where $\mathbf e_j$ is the $j$-th axis direction.

**Differentiable.** $f$ is differentiable at $\mathbf p$ if there is a vector $\mathbf g$ with

$$
f(\mathbf p + \boldsymbol\Delta) = f(\mathbf p) + \mathbf g\cdot\boldsymbol\Delta + o(\lVert\boldsymbol\Delta\rVert) \quad\text{as } \boldsymbol\Delta \to \mathbf 0,
$$

meaning the error divided by $\lVert\boldsymbol\Delta\rVert$ tends to 0 from *every* direction at once. Then
$\mathbf g$ is the **gradient** $\nabla f(\mathbf p)$. Taking $\boldsymbol\Delta = h\mathbf e_j$ shows $g_j = \partial f/\partial p_j$, so

$$
\nabla f(\mathbf p) = \Big(\frac{\partial f}{\partial p_1}, \dots, \frac{\partial f}{\partial p_d}\Big)^{\!\top} .
$$

**Directional derivative.** $D_{\mathbf u}f(\mathbf p) = \lim_{h\to0}\frac{f(\mathbf p + h\mathbf u) - f(\mathbf p)}{h}$ for a unit vector $\mathbf u$.
For differentiable $f$ it equals $\nabla f(\mathbf p)\cdot\mathbf u$ (put $\boldsymbol\Delta = h\mathbf u$ in the definition).

> **Partials are not enough.** $f(x, y) = \dfrac{xy}{x^2 + y^2}$ (with $f(0,0) = 0$) has both partial
> derivatives at the origin equal to 0, because $f$ is zero on both axes. But along the diagonal
> $f(t, t) = \tfrac12$, so $f$ isn't even continuous there. Differentiability asks for one tilted
> plane that works in all directions, not just along the axes. The standard sufficient condition:
> if all partials exist near $\mathbf p$ and are continuous at $\mathbf p$, then $f$ is differentiable at $\mathbf p$.
> Every loss in this course satisfies it wherever it's smooth.

**Hessian.** If the partials are themselves differentiable, the **Hessian** is the $d \times d$ matrix
$\nabla^2 f(\mathbf p)_{jk} = \dfrac{\partial^2 f}{\partial p_j\,\partial p_k}(\mathbf p)$. When the second partials are continuous it is
symmetric (Schwarz's theorem), and the second-order Taylor expansion holds:

$$
f(\mathbf p + \boldsymbol\Delta) = f(\mathbf p) + \nabla f(\mathbf p)\cdot\boldsymbol\Delta + \tfrac12\,\boldsymbol\Delta^\top\nabla^2 f(\mathbf p)\,\boldsymbol\Delta + o(\lVert\boldsymbol\Delta\rVert^2) .
$$

The number $\mathbf u^\top\nabla^2 f(\mathbf p)\,\mathbf u$ is the **curvature** of $f$ along the unit direction $\mathbf u$.

## 4. Worked examples

### (a) Squared error, exactly, with no limits

For $J(\mathbf w) = \frac1n\lVert X\mathbf w - \mathbf y\rVert^2$, expand $J(\mathbf w + \boldsymbol\Delta)$ directly. With $\mathbf e = X\mathbf w - \mathbf y$,

$$
J(\mathbf w + \boldsymbol\Delta) = \tfrac1n\lVert\mathbf e + X\boldsymbol\Delta\rVert^2 = J(\mathbf w) + \tfrac2n\,\mathbf e^\top X\boldsymbol\Delta + \tfrac1n\lVert X\boldsymbol\Delta\rVert^2 .
$$

This is exact, not an approximation. The linear term is $\big(\frac2n X^\top\mathbf e\big)\cdot\boldsymbol\Delta$, and the quadratic term is
$\frac12\boldsymbol\Delta^\top\big(\frac2n X^\top X\big)\boldsymbol\Delta$. Reading them off:

$$
\nabla J(\mathbf w) = \frac2n X^\top(X\mathbf w - \mathbf y), \qquad \nabla^2 J = \frac2n X^\top X \quad(\text{constant}).
$$

The same trick gives the three gradients you'll use constantly: $\nabla(\mathbf a^\top\mathbf w) = \mathbf a$,
$\nabla(\mathbf w^\top A\mathbf w) = (A + A^\top)\mathbf w$, and $\nabla\lVert\mathbf w\rVert^2 = 2\mathbf w$.

### (b) The three-point line

Data $x = (1, 2, 3)$, $y = (2, 4, 5)$, model $\hat y = wx + b$, so $J(w, b) = \frac13\sum_i (wx_i + b - y_i)^2$.
At $(w, b) = (0, 0)$ the errors are $e_i = -y_i = (-2, -4, -5)$, and

$$
\frac{\partial J}{\partial w} = \tfrac23\textstyle\sum_i e_i x_i = \tfrac23(-25) \approx -16.67, \qquad \frac{\partial J}{\partial b} = \tfrac23\sum_i e_i = \tfrac23(-11) \approx -7.33 .
$$

Both negative: increasing either parameter lowers the loss. The Hessian, in the order $(w, b)$, is

$$
\nabla^2 J = \tfrac23\begin{pmatrix} \sum x_i^2 & \sum x_i \\ \sum x_i & n \end{pmatrix} = \begin{pmatrix} 28/3 & 4 \\ 4 & 2 \end{pmatrix},
$$

with trace $34/3$ and determinant $8/3$, so eigenvalues $\lambda \approx 11.09$ and $0.240$. The bowl is
stretched by $\kappa \approx 46$, and gradient descent is stable only for $\eta < 2/\lambda_{\max} \approx 0.18$ (§7, Theorem 5).

## 5. Faded example

$f(x, y) = x^2 + 3xy + y^2$. Fill in the blanks.

1. $\partial f/\partial x = 2x + \underline{\quad}$ and $\partial f/\partial y = \underline{\quad}$.
2. At $(1, 0)$: $\nabla f = \underline{\quad}$. The steepest slope there is $\lVert\nabla f\rVert = \underline{\quad}$.
3. The slope at $(1, 0)$ in direction $\mathbf u = (0, -1)$ is $\nabla f\cdot\mathbf u = \underline{\quad}$.
4. $\nabla^2 f = \begin{pmatrix} 2 & \underline{\quad} \\ \underline{\quad} & 2 \end{pmatrix}$, with eigenvalues $\underline{\quad}$ and $\underline{\quad}$.
5. So the only critical point, $(0, 0)$, is a $\underline{\quad}$.

<details><summary>Check</summary>

1. $3y$; $3x + 2y$. 2. $(2, 3)$; $\sqrt{13} \approx 3.61$. 3. $-3$: walking in $-y$ goes downhill at slope 3.
4. $3$, $3$; eigenvalues $5$ (along $(1,1)$) and $-1$ (along $(1,-1)$). 5. Saddle: it curves up along the diagonal and down across it.
</details>

## 6. Quick checks

1. What does $\nabla f(\mathbf p) = \mathbf 0$ say about the tilted plane at $\mathbf p$?
2. At a point with $\nabla f = (3, 4)$, what are the steepest uphill slope and the slope along the contour?
3. Does "both partial derivatives exist" imply "differentiable"?
4. Why does squared error for a linear model have no local minima other than the global one?

<details><summary>Answers</summary>

1. The plane is horizontal: to first order, no direction goes up or down.
2. $\lVert(3,4)\rVert = 5$ uphill along $(3,4)/5$, and $0$ along the contour, the direction $\pm(4,-3)/5$.
3. No. $xy/(x^2+y^2)$ has both partials at the origin and isn't even continuous there.
4. Its Hessian $\frac2n X^\top X$ is positive semidefinite everywhere, so $J$ is convex, and every critical point of a convex function is a global minimum (Theorem 4).
</details>

## 7. Theory: what the gradient guarantees

**Theorem 1 (steepest ascent).** If $f$ is differentiable at $\mathbf p$ and $\nabla f(\mathbf p) \ne \mathbf 0$, then over unit vectors $\mathbf u$,
$D_{\mathbf u}f(\mathbf p)$ is maximised exactly at $\mathbf u = \nabla f(\mathbf p)/\lVert\nabla f(\mathbf p)\rVert$, with maximum $\lVert\nabla f(\mathbf p)\rVert$, and minimised exactly at the opposite direction.

*Proof.* $D_{\mathbf u}f = \nabla f\cdot\mathbf u$. By Cauchy–Schwarz, $|\nabla f\cdot\mathbf u| \le \lVert\nabla f\rVert\,\lVert\mathbf u\rVert = \lVert\nabla f\rVert$, with
equality iff $\mathbf u$ is parallel to $\nabla f$. Equality with a plus sign needs $\mathbf u$ to point the same way, and with a minus sign the opposite way. ∎

**Theorem 2 (perpendicular to level sets).** Let $\boldsymbol\gamma(t)$ be a differentiable curve with $f(\boldsymbol\gamma(t)) = c$ for all $t$ (it stays on one contour). Then $\nabla f(\boldsymbol\gamma(t))\cdot\boldsymbol\gamma'(t) = 0$.

*Proof.* The chain rule for a path, $\frac{d}{dt}f(\boldsymbol\gamma(t)) = \nabla f(\boldsymbol\gamma(t))\cdot\boldsymbol\gamma'(t)$, follows from the
definition with $\boldsymbol\Delta = \boldsymbol\gamma(t+h) - \boldsymbol\gamma(t)$. The left side is the derivative of a constant, which is zero. ∎

**Theorem 3 (critical points).** Let $f$ have continuous second partials and $\nabla f(\mathbf p) = \mathbf 0$, with $H = \nabla^2 f(\mathbf p)$.

- If $H$ is positive definite (all eigenvalues $> 0$), $\mathbf p$ is a strict local minimum.
- If $H$ is negative definite, $\mathbf p$ is a strict local maximum.
- If $H$ has eigenvalues of both signs, $\mathbf p$ is a saddle: there are directions going down and directions going up.
- If $H$ is singular and semidefinite, the second-order test is silent.

*Proof of the first.* Let $\lambda_{\min} > 0$ be the smallest eigenvalue, so $\boldsymbol\Delta^\top H\boldsymbol\Delta \ge \lambda_{\min}\lVert\boldsymbol\Delta\rVert^2$. Taylor gives
$f(\mathbf p + \boldsymbol\Delta) - f(\mathbf p) = \tfrac12\boldsymbol\Delta^\top H\boldsymbol\Delta + o(\lVert\boldsymbol\Delta\rVert^2) \ge \big(\tfrac12\lambda_{\min} - \varepsilon\big)\lVert\boldsymbol\Delta\rVert^2$
for small enough $\boldsymbol\Delta$, which is positive once $\varepsilon < \lambda_{\min}/2$. For a saddle, move along an eigenvector of each sign. ∎

> In high dimensions saddles vastly outnumber minima: a random symmetric matrix is very unlikely to
> have all its eigenvalues of one sign. That's one reason training large networks rarely gets
> "stuck" at a bad local minimum. Plateaus and saddles slow it instead.

**Theorem 4 (the bowl has one bottom).** For $J(\mathbf w) = \frac1n\lVert X\mathbf w - \mathbf y\rVert^2$, every $\mathbf w^*$ with $\nabla J(\mathbf w^*) = \mathbf 0$ satisfies

$$
J(\mathbf w) = J(\mathbf w^*) + \tfrac1n\lVert X(\mathbf w - \mathbf w^*)\rVert^2 \quad\text{for all } \mathbf w ,
$$

so every critical point is a global minimum, and it is unique iff $X$ has independent columns.

*Proof.* Use the exact expansion of §4(a) at $\mathbf w^*$ with $\boldsymbol\Delta = \mathbf w - \mathbf w^*$: the linear term is $\nabla J(\mathbf w^*)\cdot\boldsymbol\Delta = 0$.
The remaining term is zero iff $X\boldsymbol\Delta = \mathbf 0$, which forces $\boldsymbol\Delta = \mathbf 0$ iff the columns are independent. ∎

This is the calculus face of <a href="/math/linalg/least-squares-projection/#closest-proof">perpendicular is closest</a>: the same Pythagoras identity, found by expanding a square.
More generally, a twice-differentiable $f$ with $\nabla^2 f \succeq 0$ everywhere is **convex**, and convex
functions satisfy $f(\mathbf q) \ge f(\mathbf p) + \nabla f(\mathbf p)\cdot(\mathbf q - \mathbf p)$. So a zero gradient certifies a global minimum.

### Going deeper: gradient descent on the bowl

Gradient descent is $\mathbf w_{k+1} = \mathbf w_k - \eta\nabla J(\mathbf w_k)$. On the bowl, write $H = \nabla^2 J$ and $\mathbf w^*$ for a minimiser.

**Theorem 5 (convergence on a quadratic).** If $H$ is positive definite with eigenvalues $0 < \lambda_{\min} \le \dots \le \lambda_{\max}$, then

$$
\mathbf w_{k+1} - \mathbf w^* = (I - \eta H)(\mathbf w_k - \mathbf w^*) ,
$$

and $\mathbf w_k \to \mathbf w^*$ from every start iff $0 < \eta < 2/\lambda_{\max}$. The error shrinks by at least a factor
$\rho(\eta) = \max_j|1 - \eta\lambda_j|$ per step, and the best choice $\eta = 2/(\lambda_{\max} + \lambda_{\min})$ gives
$\rho = \frac{\kappa - 1}{\kappa + 1}$ with $\kappa = \lambda_{\max}/\lambda_{\min}$.

*Proof.* $\nabla J(\mathbf w) = H(\mathbf w - \mathbf w^*)$ because the gradient is linear and vanishes at $\mathbf w^*$. Substituting gives the recursion.
In the orthonormal eigenbasis of $H$ the matrix $I - \eta H$ is diagonal with entries $1 - \eta\lambda_j$, so each coordinate of the error
is multiplied by $(1 - \eta\lambda_j)^k$. This tends to 0 for every start iff $|1 - \eta\lambda_j| < 1$ for all $j$, that is $0 < \eta\lambda_j < 2$.
$|1 - \eta\lambda_{\min}|$ falls and $|1 - \eta\lambda_{\max}|$ rises in $\eta$ (in the relevant range), so their max is least where they're equal. ∎

So the number of steps to shrink the error by a fixed factor grows roughly in proportion to $\kappa$. That's the
zigzag in the tour: the step size is capped by the steepest direction, and progress along the shallowest direction crawls.
<Ref to="ml/classical/gradient-descent">Gradient descent</Ref> applies this to training and shows how centring and scaling the features shrink $\kappa$.

**Theorem 6 (descent lemma).** If $\nabla f$ is $L$-Lipschitz ($\lVert\nabla f(\mathbf p) - \nabla f(\mathbf q)\rVert \le L\lVert\mathbf p - \mathbf q\rVert$), then for any $\eta > 0$

$$
f\big(\mathbf p - \eta\nabla f(\mathbf p)\big) \le f(\mathbf p) - \eta\big(1 - \tfrac{L\eta}{2}\big)\lVert\nabla f(\mathbf p)\rVert^2 ,
$$

so every step with $0 < \eta < 2/L$ strictly lowers $f$ unless $\nabla f(\mathbf p) = \mathbf 0$, and $\eta = 1/L$ guarantees a drop of $\lVert\nabla f\rVert^2/(2L)$.

*Proof sketch.* The Lipschitz condition gives $f(\mathbf q) \le f(\mathbf p) + \nabla f(\mathbf p)\cdot(\mathbf q - \mathbf p) + \frac L2\lVert\mathbf q - \mathbf p\rVert^2$
(integrate $\nabla f$ along the segment from $\mathbf p$ to $\mathbf q$). Put $\mathbf q = \mathbf p - \eta\nabla f(\mathbf p)$. ∎

This needs no convexity, so it applies to neural networks too. For a quadratic, $L = \lambda_{\max}$, and $2/L$ is Theorem 5's limit again.

## 8. Pitfalls

- **"The gradient points at the minimum."** It points along the steepest local ascent, which on a stretched bowl is nearly *across* the valley. Only for a perfectly round bowl ($\kappa = 1$) does $-\nabla f$ point at the bottom.
- **Drawing the gradient on the surface.** $\nabla f$ lives in the input space $\mathbb R^d$ (the map), not in the graph of $f$. It's an arrow on the contour map.
- **Partials existing means smooth.** See the $xy/(x^2+y^2)$ example: differentiability is a condition about all directions at once.
- **Zero gradient means minimum.** It means critical point. Check the Hessian, or know the function is convex.
- **Ignoring units.** Rescale a feature by 10 and its partial derivative scales by 10 while the curvature in that direction scales by 100. The geometry of the bowl, and the safe step size, depends on how you measure the inputs.
- **Getting the Hessian order wrong.** For $J(w, b)$, write down which variable is row 1. The eigenvalues don't care, but the eigenvectors do.

## 9. Simulation

[`sims/gradients.py`](/math/calculus/gradients/sims/gradients/) checks the formula $\nabla J = \frac2n X^\top(X\mathbf w - \mathbf y)$ against
central finite differences, confirms by sampling directions that the steepest slope is $\lVert\nabla J\rVert$ along $\nabla J$,
computes the Hessian's eigenvalues for the three-point line, and runs gradient descent at step sizes just below and just above
$2/\lambda_{\max}$. It ends with the saddle $x^2 + 3xy + y^2$.

## 12. Connections

- **← <Ref to="math/calculus/derivatives">derivatives</Ref>:** local linearity in one variable, which the gradient generalises.
- **← <Ref to="math/linalg/vectors-and-dot-product">vectors and the dot product</Ref>:** the cosine formula behind steepest ascent.
- **→ <a href="/math/linalg/least-squares-projection/">least squares is a projection</a>:** the normal equations $\nabla J = \mathbf 0$, solved by geometry.
- **→ <Ref to="ml/classical/gradient-descent">gradient descent and the delta rule</Ref>:** the algorithm, its learning rate, and feature scaling.
- **→ <a href="/math/calculus/matrix-calculus/">matrix calculus</a>:** gradients with respect to matrices, and the chain rule that becomes backpropagation.
- **→ <a href="/ml/nn/stochastic-optimisation/">stochastic optimisation</a>:** momentum and Adam, built to fight a large $\kappa$.

## Further reading

- Deisenroth, Faisal and Ong, *Mathematics for Machine Learning*, ch. 5: gradients, Jacobians, Hessians and Taylor series, aimed at ML. Free online.
- Boyd and Vandenberghe, *Convex Optimization*, §9.1–9.3: convexity, the descent lemma and the condition number in full.
- Gabriel Goh, "Why Momentum Really Works" (Distill, 2017): Theorem 5 in pictures, then momentum.
- Spivak, *Calculus on Manifolds*, ch. 2: the derivative as a linear map, with every proof.
