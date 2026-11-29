# Exercises: ordinary differential equations and flows

🟢 warm-up · 🟡 core · 🔴 stretch · 🟣 proof · 🔁 callback · 💻 code. Solutions at the bottom.

---

### ODE.1 🟢 Separate and solve
Solve $\dot x = -2tx$, $x(0) = 3$, and $\dot x = x(1 - x)$, $x(0) = 0.1$. For the logistic equation, what does every solution with $x(0) > 0$ tend to?

### ODE.2 🟢 Phase plane of a spring
Write $\ddot x + \omega^2x = 0$ as a first-order system and solve it with the matrix exponential. Show that $\omega^2x^2 + \dot x^2$ is constant, and sketch the trajectories.

### ODE.3 🟢 Classify by eigenvalues
Classify the origin for $A = \begin{pmatrix}0&1\\-2&-3\end{pmatrix}$, $\begin{pmatrix}1&1\\-1&1\end{pmatrix}$ and $\begin{pmatrix}2&0\\0&-1\end{pmatrix}$.

### ODE.4 🟡 A Jordan block
Compute $e^{At}$ for $A = \begin{pmatrix}-1&1\\0&-1\end{pmatrix}$ directly from the series (write $A = -I + N$ with $N^2 = 0$). Does every solution decay? Is $\lVert\mathbf x(t)\rVert$ monotone?

### ODE.5 🟡 Picard by hand
Compute three Picard iterates for $\dot x = t + x$, $x(0) = 0$, and compare with the exact solution $e^t - 1 - t$.

### ODE.6 🟡 The family of non-unique solutions
Show that for every $c \ge 0$, $x_c(t) = 0$ for $t \le c$ and $x_c(t) = \frac14(t - c)^2$ for $t > c$ is a $C^1$ solution of $\dot x = \sqrt{\lvert x\rvert}$, $x(0) = 0$. Which hypothesis of Picard–Lindelöf fails, and where?

### ODE.7 🟡 Blow-up time
Solve $\dot x = x^3$, $x(0) = x_0 > 0$. When does it blow up? Why doesn't this contradict Picard–Lindelöf?

### ODE.8 🔁 Gradient flow
Gradient descent with infinitesimal steps is the ODE $\dot{\mathbf x} = -\nabla f(\mathbf x)$. Show $f$ decreases along every solution, at rate $\lVert\nabla f\rVert^2$. For $f = \frac12\mathbf x^\top H\mathbf x$ with $H \succ 0$, solve it, and compare its convergence with [gradient descent's rate](/math/optimisation/gd-rates/). What does the step-size limit $2/L$ correspond to?

### ODE.9 🟡 Divergence-free means area-preserving
For the pendulum $\dot\theta = \omega$, $\dot\omega = -\sin\theta$, compute the divergence. What does Liouville's formula say about a blob of initial conditions? Show $E = \frac12\omega^2 - \cos\theta$ is conserved.

### ODE.10 🔴 A density through a nonlinear flow
For the 1-D flow $\dot x = -x^3$, find $\varphi_t(x_0)$ and verify the transport formula: if $X_0 \sim \mathcal N(0, 1)$, write the density of $X_t$ two ways, by change of variables and by integrating $\frac{d}{dt}\log p = -f'(x)$ along paths.

### ODE.11 🔴 Euler is not symplectic
On $\dot{\mathbf x} = J\mathbf x$ with $J = \begin{pmatrix}0&1\\-1&0\end{pmatrix}$, show Euler multiplies $\lVert\mathbf x\rVert$ by exactly $\sqrt{1 + h^2}$ per step, and the semi-implicit (symplectic) Euler $x_{n+1} = x_n + hy_n$, $y_{n+1} = y_n - hx_{n+1}$ preserves area exactly. Does symplectic Euler preserve $\lVert\mathbf x\rVert$?

### ODE.12 🟣 Uniqueness from Grönwall
Prove the integral form of Grönwall's lemma in the text, and use it to show that two solutions of a Lipschitz IVP that agree at $t = 0$ agree for all $t$ in their common interval.

### ODE.13 🟣 Jacobi's formula
Prove $\frac{d}{dt}\det Y(t) = \det Y(t)\operatorname{tr}(Y(t)^{-1}\dot Y(t))$ for differentiable invertible $Y(t)$. (Hint: $\det(Y + \epsilon\dot Y) = \det Y\det(I + \epsilon Y^{-1}\dot Y)$ and $\det(I + \epsilon M) = 1 + \epsilon\operatorname{tr}M + O(\epsilon^2)$.)

### ODE.14 💻 Measure the order
Implement Euler, Heun (the explicit trapezoid rule) and RK4. For $\dot x = \cos(t)x$, $x(0) = 1$ (exact $e^{\sin t}$), plot the error at $t = 5$ against $h$ on log–log axes for $h = 2^{-2}, \dots, 2^{-10}$, and read off the slopes. Where does RK4's line stop falling, and why?

---

## Solutions

<details><summary>ODE.1</summary>

$x = 3e^{-t^2}$. Logistic: $\frac{dx}{x(1-x)} = dt$ gives $\log\frac{x}{1-x} = t + \log\frac19$, so $x = \frac{1}{1 + 9e^{-t}}$. Every solution with $x(0) > 0$ tends to the stable fixed point $1$.
</details>

<details><summary>ODE.2</summary>

$\dot x = v$, $\dot v = -\omega^2x$: $A = \begin{pmatrix}0&1\\-\omega^2&0\end{pmatrix}$ with $A^2 = -\omega^2I$, so $e^{At} = \cos(\omega t)I + \frac{\sin\omega t}{\omega}A$, giving $x = x_0\cos\omega t + \frac{v_0}{\omega}\sin\omega t$. $\frac{d}{dt}(\omega^2x^2 + v^2) = 2\omega^2xv - 2v\omega^2x = 0$. Trajectories are ellipses.
</details>

<details><summary>ODE.3</summary>

First: eigenvalues $-1, -2$: stable node. Second: $1 \pm i$: unstable spiral. Third: $2, -1$: saddle.
</details>

<details><summary>ODE.4</summary>

$-I$ and $N$ commute, so $e^{At} = e^{-t}e^{Nt} = e^{-t}(I + Nt) = e^{-t}\begin{pmatrix}1&t\\0&1\end{pmatrix}$, since $N^2 = 0$ cuts the series. Every solution decays, as $te^{-t} \to 0$. Monotone: $\frac{d}{dt}\lVert\mathbf x\rVert^2 = 2\mathbf x^\top\frac{A + A^\top}{2}\mathbf x$, and $\frac{A + A^\top}{2} = \begin{pmatrix}-1&\frac12\\\frac12&-1\end{pmatrix}$ has eigenvalues $-\frac12, -\frac32$, so the norm always falls. Change the 1 to a 4 and the symmetric part has eigenvalue $+1$: from $(0, 3)$, $\mathbf x = e^{-t}(12t, 3)$ has norm $3e^{-t}\sqrt{1 + 16t^2}$, which first *grows* (to $3.15$ at $t = 0.2$) before decaying. Stable eigenvalues don't rule out transient growth when $A$ is not normal.
</details>

<details><summary>ODE.5</summary>

$x_0 = 0$; $x_1 = \int_0^t s\,ds = t^2/2$; $x_2 = \int_0^t(s + s^2/2)ds = t^2/2 + t^3/6$; $x_3 = t^2/2 + t^3/6 + t^4/24$. These are the Taylor polynomials of $e^t - 1 - t$.
</details>

<details><summary>ODE.6</summary>

For $t > c$, $\dot x_c = \frac12(t - c) = \sqrt{\frac14(t - c)^2}$ ✓, and both one-sided derivatives at $t = c$ are 0, so $x_c$ is $C^1$. The Lipschitz condition fails at $x = 0$: $\sqrt{\lvert x\rvert}/\lvert x\rvert \to \infty$.
</details>

<details><summary>ODE.7</summary>

$x^{-3}dx = dt$ gives $\frac{1}{2x_0^2} - \frac{1}{2x^2} = t$, so $x = x_0/\sqrt{1 - 2x_0^2t}$, which blows up at $t^* = 1/(2x_0^2)$. Picard–Lindelöf only promises a short interval, and $x^3$ is Lipschitz only on bounded sets; the blow-up alternative is exactly what happens.
</details>

<details><summary>ODE.8</summary>

$\frac{d}{dt}f(\mathbf x(t)) = \nabla f\cdot\dot{\mathbf x} = -\lVert\nabla f\rVert^2 \le 0$. For the quadratic, $\mathbf x(t) = e^{-Ht}\mathbf x_0$: each eigen-coordinate decays like $e^{-\lambda_it}$, slowest at $\mu$, so the gap shrinks like $e^{-2\mu t}$. There is no step-size limit: the flow is stable for every $t$. Gradient descent is Euler's method on this ODE, and its limit $\eta < 2/L$ is Euler's stability condition $\lvert 1 - \eta\lambda\rvert < 1$ applied to the stiffest mode, $\lambda = L$. Ill-conditioning ($L \gg \mu$) is stiffness.
</details>

<details><summary>ODE.9</summary>

$\nabla\cdot\mathbf f = \partial_\theta\omega + \partial_\omega(-\sin\theta) = 0$, so every blob keeps its area exactly, however much it is sheared. $\dot E = \omega\dot\omega + \sin\theta\,\dot\theta = -\omega\sin\theta + \omega\sin\theta = 0$.
</details>

<details><summary>ODE.10</summary>

$x^{-3}dx = -dt$: $\varphi_t(x_0) = x_0/\sqrt{1 + 2x_0^2t}$, with $\varphi_t'(x_0) = (1 + 2x_0^2t)^{-3/2}$. Change of variables: $p_t(\varphi_t(x_0)) = p_0(x_0)(1 + 2x_0^2t)^{3/2}$. Along the path, $-f'(x) = 3x^2$ and $\int_0^t3\varphi_s(x_0)^2ds = \int_0^t\frac{3x_0^2}{1 + 2x_0^2s}ds = \frac32\log(1 + 2x_0^2t)$, so $\log p_t = \log p_0 + \frac32\log(1 + 2x_0^2t)$ ✓. Mass piles up near 0, where the flow squeezes.
</details>

<details><summary>ODE.11</summary>

Euler: $\mathbf x_{n+1} = (I + hJ)\mathbf x_n$, and $(I + hJ)^\top(I + hJ) = (1 + h^2)I$ since $J^\top = -J$ and $J^\top J = I$. Symplectic Euler: $\begin{pmatrix}x\\y\end{pmatrix} \mapsto \begin{pmatrix}1 & h\\ -h & 1 - h^2\end{pmatrix}\begin{pmatrix}x\\y\end{pmatrix}$ (substitute $x_{n+1}$), with determinant $1 - h^2 + h^2 = 1$: area preserved. It doesn't preserve $\lVert\mathbf x\rVert$ exactly, but it preserves a nearby quadratic, $x^2 + y^2 - hxy$, so the orbit stays a closed ellipse instead of spiralling out.
</details>

<details><summary>ODE.12</summary>

The proof of Lemma 2 is in the text. For two solutions with the same start, $u(t) = \lVert\mathbf x(t) - \mathbf y(t)\rVert \le 0 + L\int_0^tu$, so $u \le 0\cdot e^{Lt} = 0$.
</details>

<details><summary>ODE.13</summary>

$\det(Y + \epsilon\dot Y + o(\epsilon)) = \det Y\cdot\det(I + \epsilon Y^{-1}\dot Y + o(\epsilon))$. Expanding the determinant, the terms linear in $\epsilon$ come only from the diagonal: $\det(I + \epsilon M) = \prod(1 + \epsilon M_{ii}) + O(\epsilon^2) = 1 + \epsilon\operatorname{tr}M + O(\epsilon^2)$. Divide by $\epsilon$ and let it go to 0.
</details>

<details><summary>ODE.14</summary>

Slopes about 1, 2 and 4. RK4's error stops falling around $10^{-13}$ to $10^{-14}$, at $h \approx 2^{-8}$ to $2^{-10}$: there the truncation error is below the rounding error of double precision accumulated over $5/h$ steps, which grows as $h$ shrinks.
</details>
