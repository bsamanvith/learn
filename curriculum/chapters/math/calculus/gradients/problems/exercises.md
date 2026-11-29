# Exercises C04: Gradients and the loss bowl

🟢 warm-up · 🟡 core · 🔴 stretch · 🟣 proof · 🔁 callback · 💻 code. Solutions at the bottom.

---

### C04.1 🟢 Partials by hand
For $f(x, y) = x^3 y + e^{xy}$, find $\partial f/\partial x$, $\partial f/\partial y$ and $\nabla f(1, 0)$.

### C04.2 🟢 Slope in a direction
For $f(x, y) = x^2 + 4y^2$ at $(1, 1)$, find the slope in the direction of $(3, 4)$ and the steepest slope. In which unit direction is the slope zero?

### C04.3 🟢 A contour and its gradient
Sketch the contour $x^2 + 4y^2 = 5$ and draw $\nabla f$ at $(1, 1)$ and at $(\sqrt5, 0)$. Check that each is perpendicular to the curve.

### C04.4 🟡 Three gradients you'll reuse
Using the exact-expansion method from the text, prove $\nabla(\mathbf a^\top\mathbf w) = \mathbf a$, $\nabla(\mathbf w^\top A\mathbf w) = (A + A^\top)\mathbf w$ and $\nabla^2(\mathbf w^\top A\mathbf w) = A + A^\top$.

### C04.5 🟡 Classify the critical points
Find and classify every critical point of $f(x, y) = x^3 - 3x + y^2$.

### C04.6 🟡 Ridge
For $J_\lambda(\mathbf w) = \frac1n\lVert X\mathbf w - \mathbf y\rVert^2 + \lambda\lVert\mathbf w\rVert^2$ with $\lambda > 0$, find $\nabla J_\lambda$ and $\nabla^2 J_\lambda$. Show the minimiser is always unique, even when $X$ has dependent columns.

### C04.7 🟡 Rescaling a feature
For $J(w, b) = \frac1n\sum_i (wx_i + b - y_i)^2$, replace every $x_i$ by $10x_i$. How do $\partial J/\partial w$ and the Hessian entry $\partial^2 J/\partial w^2$ change at the corresponding point? What happens to the largest stable step size?

### C04.8 🟡 One step, exactly
For $f(\mathbf w) = \frac12\mathbf w^\top A\mathbf w$ with $A = \operatorname{diag}(1, 10)$ and $\mathbf w_0 = (1, 1)$, do two steps of gradient descent with $\eta = 0.15$ and with $\eta = 0.21$. Which converges? Compare with $2/\lambda_{\max}$.

### C04.9 🔴 Not differentiable, but every directional derivative exists
Let $f(x, y) = \dfrac{x^2 y}{x^4 + y^2}$ with $f(0, 0) = 0$. Show that every directional derivative at the origin exists, but $f$ is not continuous there. (Try the curve $y = x^2$.)

### C04.10 🔴 The optimal fixed step
Show that $\eta^* = 2/(\lambda_{\min} + \lambda_{\max})$ minimises $\max_j|1 - \eta\lambda_j|$ and that the minimum is $(\kappa - 1)/(\kappa + 1)$.

### C04.11 🟣 Gradient perpendicular to level sets, in any dimension
Let $f$ be differentiable and $S = \{\mathbf p : f(\mathbf p) = c\}$. Prove that $\nabla f(\mathbf p)\cdot\boldsymbol\gamma'(0) = 0$ for every differentiable curve $\boldsymbol\gamma$ in $S$ with $\boldsymbol\gamma(0) = \mathbf p$. Start by proving the chain rule $\frac{d}{dt}f(\boldsymbol\gamma(t)) = \nabla f(\boldsymbol\gamma(t))\cdot\boldsymbol\gamma'(t)$ from the definition of differentiability.

### C04.12 🟣 First-order condition for convexity
Let $f$ be differentiable and convex: $f(t\mathbf q + (1-t)\mathbf p) \le tf(\mathbf q) + (1-t)f(\mathbf p)$ for $t \in [0, 1]$. Prove $f(\mathbf q) \ge f(\mathbf p) + \nabla f(\mathbf p)\cdot(\mathbf q - \mathbf p)$, and deduce that $\nabla f(\mathbf p) = \mathbf 0$ implies $\mathbf p$ is a global minimum.

### C04.13 🔁 The normal equations again *(callback to C05)*
Set $\nabla J = \mathbf 0$ for $J(\mathbf w) = \frac1n\lVert X\mathbf w - \mathbf y\rVert^2$ and show you get $X^\top X\mathbf w = X^\top\mathbf y$. In one sentence, say what the projection picture adds that this calculation doesn't.

### C04.14 💻 Gradient check
Write `numerical_grad(f, w, h)` using central differences. Use it to check your answers to C04.4 and C04.6 on random $A$, $X$, $\mathbf y$, $\mathbf w$. How does the error depend on $h$ between $10^{-1}$ and $10^{-12}$, and why does it get worse again for very small $h$?

## Solutions

<details><summary>C04.1</summary>

$\partial f/\partial x = 3x^2y + ye^{xy}$ and $\partial f/\partial y = x^3 + xe^{xy}$. At $(1, 0)$: $\nabla f = (0, 1 + 1) = (0, 2)$.
</details>

<details><summary>C04.2</summary>

$\nabla f = (2x, 8y) = (2, 8)$. Unit direction $(3, 4)/5$, slope $(6 + 32)/5 = 7.6$. Steepest slope $\lVert(2, 8)\rVert = \sqrt{68} \approx 8.25$.
Zero slope along $\pm(8, -2)/\sqrt{68} = \pm(4, -1)/\sqrt{17}$, the tangent to the contour.
</details>

<details><summary>C04.3</summary>

$\nabla f(1, 1) = (2, 8)$. Parametrise the ellipse as $(\sqrt5\cos t, \frac{\sqrt5}{2}\sin t)$, with tangent $(-\sqrt5\sin t, \frac{\sqrt5}{2}\cos t)$. At $(1, 1)$ the tangent is proportional to $(-4, 1)$ and $(2, 8)\cdot(-4, 1) = 0$ ✓.
At $(\sqrt5, 0)$, $\nabla f = (2\sqrt5, 0)$ points straight out along the major axis, and the tangent there is vertical ✓.
</details>

<details><summary>C04.4</summary>

$\mathbf a^\top(\mathbf w + \boldsymbol\Delta) = \mathbf a^\top\mathbf w + \mathbf a\cdot\boldsymbol\Delta$, exactly, so the gradient is $\mathbf a$.
$(\mathbf w + \boldsymbol\Delta)^\top A(\mathbf w + \boldsymbol\Delta) = \mathbf w^\top A\mathbf w + \boldsymbol\Delta^\top A\mathbf w + \mathbf w^\top A\boldsymbol\Delta + \boldsymbol\Delta^\top A\boldsymbol\Delta$. The middle terms are $\big((A + A^\top)\mathbf w\big)\cdot\boldsymbol\Delta$,
and the last is $\frac12\boldsymbol\Delta^\top(A + A^\top)\boldsymbol\Delta$, because only the symmetric part of $A$ survives in a quadratic form.
</details>

<details><summary>C04.5</summary>

$\nabla f = (3x^2 - 3, 2y) = \mathbf 0$ at $(\pm1, 0)$. $\nabla^2 f = \operatorname{diag}(6x, 2)$.
At $(1, 0)$ it is $\operatorname{diag}(6, 2)$, positive definite: a local minimum (not global, since $f \to -\infty$ as $x \to -\infty$). At $(-1, 0)$ it is $\operatorname{diag}(-6, 2)$: a saddle.
</details>

<details><summary>C04.6</summary>

$\nabla J_\lambda = \frac2n X^\top(X\mathbf w - \mathbf y) + 2\lambda\mathbf w$ and $\nabla^2 J_\lambda = \frac2n X^\top X + 2\lambda I$.
For $\mathbf u \ne \mathbf 0$, $\mathbf u^\top\nabla^2 J_\lambda\mathbf u = \frac2n\lVert X\mathbf u\rVert^2 + 2\lambda\lVert\mathbf u\rVert^2 > 0$, so the Hessian is positive definite and the exact expansion shows the critical point $(X^\top X + n\lambda I)^{-1}X^\top\mathbf y$ is the unique minimiser.
</details>

<details><summary>C04.7</summary>

At the corresponding point ($w' = w/10$, same $b$, same predictions), $\partial J/\partial w' = \frac2n\sum_i e_i (10x_i)$ is 10 times larger and $\partial^2 J/\partial w'^2 = \frac2n\sum_i 100x_i^2$ is 100 times larger.
If the $w$-direction was the steepest, $\lambda_{\max}$ grows about 100-fold and the stable step size $2/\lambda_{\max}$ shrinks about 100-fold. Meanwhile the $b$-direction curvature is unchanged, so $\kappa$ explodes.
</details>

<details><summary>C04.8</summary>

$\nabla f = (w_1, 10w_2)$, so each step multiplies $w_1$ by $1 - \eta$ and $w_2$ by $1 - 10\eta$.
$\eta = 0.15$: factors $0.85$ and $-0.5$; $\mathbf w_1 = (0.85, -0.5)$, $\mathbf w_2 = (0.7225, 0.25)$. Converges.
$\eta = 0.21$: factors $0.79$ and $-1.1$; $\mathbf w_1 = (0.79, -1.1)$, $\mathbf w_2 = (0.6241, 1.21)$. Diverges in $w_2$, because $0.21 > 2/\lambda_{\max} = 0.2$.
</details>

<details><summary>C04.9</summary>

Along $\mathbf u = (a, b)$ with $b \ne 0$: $f(ta, tb)/t = \dfrac{a^2 b}{t^2a^4 + b^2} \to a^2/b$. With $b = 0$, $f = 0$ on the axis and the derivative is $0$. So every directional derivative exists.
On $y = x^2$: $f(x, x^2) = x^4/(2x^4) = 1/2$ for all $x \ne 0$, which doesn't tend to $f(0,0) = 0$. Not continuous, so not differentiable.
(Also, $a^2/b$ isn't linear in $\mathbf u$, which a differentiable function would require.)
</details>

<details><summary>C04.10</summary>

On $0 < \eta < 2/\lambda_{\max}$, $\max_j|1 - \eta\lambda_j| = \max(1 - \eta\lambda_{\min}, \eta\lambda_{\max} - 1)$ once $\eta\lambda_{\max} \ge 1$. The first decreases and the second increases in $\eta$, so the max is least where they're equal:
$1 - \eta\lambda_{\min} = \eta\lambda_{\max} - 1$, giving $\eta^* = 2/(\lambda_{\min} + \lambda_{\max})$, and the value $1 - \frac{2\lambda_{\min}}{\lambda_{\min} + \lambda_{\max}} = \frac{\kappa - 1}{\kappa + 1}$.
</details>

<details><summary>C04.11</summary>

Differentiability at $\mathbf q = \boldsymbol\gamma(t)$ gives $f(\boldsymbol\gamma(t+h)) - f(\boldsymbol\gamma(t)) = \nabla f(\mathbf q)\cdot\boldsymbol\delta + o(\lVert\boldsymbol\delta\rVert)$ with $\boldsymbol\delta = \boldsymbol\gamma(t + h) - \boldsymbol\gamma(t)$.
Divide by $h$: $\boldsymbol\delta/h \to \boldsymbol\gamma'(t)$, and $o(\lVert\boldsymbol\delta\rVert)/h \to 0$ because $\lVert\boldsymbol\delta\rVert/h$ stays bounded. That's the chain rule.
On $S$, $f(\boldsymbol\gamma(t)) = c$ is constant, so its derivative $\nabla f(\boldsymbol\gamma(0))\cdot\boldsymbol\gamma'(0)$ is $0$.
</details>

<details><summary>C04.12</summary>

Rearrange convexity: $\dfrac{f(\mathbf p + t(\mathbf q - \mathbf p)) - f(\mathbf p)}{t} \le f(\mathbf q) - f(\mathbf p)$ for $t \in (0, 1]$. As $t \to 0^+$ the left side tends to the directional derivative $\nabla f(\mathbf p)\cdot(\mathbf q - \mathbf p)$.
If $\nabla f(\mathbf p) = \mathbf 0$, this says $f(\mathbf q) \ge f(\mathbf p)$ for every $\mathbf q$.
</details>

<details><summary>C04.13</summary>

$\frac2n X^\top(X\mathbf w - \mathbf y) = \mathbf 0 \iff X^\top X\mathbf w = X^\top\mathbf y$.
The projection picture says *why* this stationary point is the minimum and what it means (the residual is perpendicular to the column space), and it shows that the fit is unique even when the weights aren't.
</details>

<details><summary>C04.14</summary>

Central differences have truncation error of order $h^2$ and rounding error of order $\varepsilon/h$ with $\varepsilon \approx 10^{-16}$. The total is smallest near $h \approx \varepsilon^{1/3} \approx 10^{-5}$, giving about 10 correct digits.
Below that, subtracting two nearly equal function values cancels most of the digits, and the error grows like $1/h$.
</details>
