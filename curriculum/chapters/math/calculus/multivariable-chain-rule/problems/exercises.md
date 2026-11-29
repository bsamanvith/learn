# Exercises: The multivariable chain rule

🟢 warm-up · 🟡 core · 🔴 stretch · 🟣 proof · 🔁 callback · 💻 code. Solutions at the bottom.

---

### MCR.1 🟢 A Jacobian
Find the Jacobian of $f(x, y, z) = (xyz,\ x^2 + z)$ at $(1, 2, 3)$.

### MCR.2 🟢 Along a curve
$f(x, y) = e^{x}\cos y$ and $\mathbf x(t) = (t^2, \pi t)$. Find $\frac{d}{dt}f(\mathbf x(t))$ at $t = 1$ by the chain rule, and check by substituting.

### MCR.3 🟢 Shapes
$f: \mathbb R^5 \to \mathbb R^3$, $g: \mathbb R^3 \to \mathbb R^4$, $h: \mathbb R^4 \to \mathbb R$. What are the shapes of $Df$, $Dg$, $Dh$ and $D(h\circ g\circ f)$?

### MCR.4 🟡 Spherical coordinates
Find the Jacobian determinant of $(r, \theta, \phi) \mapsto (r\sin\phi\cos\theta,\ r\sin\phi\sin\theta,\ r\cos\phi)$.

### MCR.5 🟡 Softmax
Show that the Jacobian of $\mathbf p = \operatorname{softmax}(\mathbf z)$, $p_i = e^{z_i}/\sum_je^{z_j}$, is $\operatorname{diag}(\mathbf p) - \mathbf p\mathbf p^\top$. Then show that for $L = -\log p_y$, $\nabla_\mathbf zL = \mathbf p - \mathbf e_y$.

### MCR.6 🟡 Paths in a diamond
$a = x^2$, $b = 3x$, $z = a + ab$. Draw the graph, list the paths from $x$ to $z$, and find $dz/dx$ at $x = 1$. Check by writing $z(x)$.

### MCR.7 🟡 A recurrent net
$h_t = \tanh(w\,h_{t-1} + x_t)$ for $t = 1, 2, 3$ with $h_0 = 0$, and $L = h_3$. The weight $w$ is used three times. Write $\partial L/\partial w$ as a sum of three terms and explain each.

### MCR.8 🟡 Homogeneous functions
$f$ is homogeneous of degree $k$: $f(t\mathbf x) = t^kf(\mathbf x)$ for $t > 0$. Differentiate in $t$ at $t = 1$ to prove Euler's identity $\mathbf x\cdot\nabla f(\mathbf x) = kf(\mathbf x)$. Check it on $f = x^2y + y^3$.

### MCR.9 🔴 Not differentiable
Show that $f(x, y) = \sqrt{|xy|}$ has both partial derivatives at $\mathbf 0$ but is not differentiable there.

### MCR.10 🔴 Cost of the Jacobian
A chain $\mathbb R^{n} \to \mathbb R^{w} \to \mathbb R^{w} \to \mathbb R^{m}$ has dense Jacobians. Count the multiplications to form $DF$ right to left and left to right, and find when each is cheaper. What does the middle-first order cost?

### MCR.11 🟣 Chain rule, carefully
Prove Theorem 4 in the case where $f$ and $g$ are both scalar functions of a scalar, without dividing by $f(x + h) - f(x)$ (which may be zero for small $h \ne 0$).

### MCR.12 🟣 Inverse functions
Suppose $f: \mathbb R^n \to \mathbb R^n$ has a differentiable inverse $g$. Prove $Df(\mathbf x)$ is invertible and $Dg(f(\mathbf x)) = Df(\mathbf x)^{-1}$.

### MCR.13 🔁 Back to gradients
Use the chain rule to prove that $\nabla f$ is perpendicular to the level set $\{f = c\}$: for any curve $\mathbf x(t)$ in the level set, $\nabla f\cdot\mathbf x'(t) = 0$.

### MCR.14 💻 A tape
Extend the sim's tiny reverse-mode autodiff with `exp`, `log` and division, and use it to differentiate $\log(1 + e^{xy})/x$ at $(1, 2)$. Check against central differences.

### MCR.15 💻 Dual numbers
Implement forward mode with a `Dual(a, b)` class overloading `+`, `*`, `sin` and `exp`. Use it to differentiate $x\sin(x^2)e^{x}$ at $x = 0.7$, and confirm that one forward pass gives one directional derivative.

---

## Solutions

<details><summary>MCR.1</summary>

$\begin{pmatrix} yz & xz & xy\\ 2x & 0 & 1\end{pmatrix} = \begin{pmatrix}6 & 3 & 2\\ 2 & 0 & 1\end{pmatrix}$.
</details>

<details><summary>MCR.2</summary>

$\nabla f = (e^x\cos y,\ -e^x\sin y)$ at $\mathbf x(1) = (1, \pi)$ is $(-e, 0)$; $\mathbf x'(1) = (2, \pi)$. So $-2e \approx -5.4366$. Directly: $f = e^{t^2}\cos\pi t$, derivative $2te^{t^2}\cos\pi t - \pi e^{t^2}\sin\pi t$, at $t = 1$: $-2e$. ✓
</details>

<details><summary>MCR.3</summary>

$3\times5$, $4\times3$, $1\times4$, and $1\times5$.
</details>

<details><summary>MCR.4</summary>

Expanding along the last row gives $r^2\sin\phi$, the volume element $r^2\sin\phi\,dr\,d\theta\,d\phi$.
</details>

<details><summary>MCR.5</summary>

$\partial p_i/\partial z_j = p_i\delta_{ij} - p_ip_j$ by the quotient rule. For $L = -\log p_y$: $\partial L/\partial z_j = -\frac1{p_y}\frac{\partial p_y}{\partial z_j} = -(\delta_{yj} - p_j) = p_j - \delta_{yj}$. Note how the chain rule through $\operatorname{diag}(\mathbf p) - \mathbf p\mathbf p^\top$ collapses to a subtraction.
</details>

<details><summary>MCR.6</summary>

Paths: $x \to a \to z$ (edges $2x$ and $1 + b$), and $x \to b \to z$ (edges $3$ and $a$). So $dz/dx = 2x(1 + 3x) + 3x^2$. At $x = 1$: $8 + 3 = 11$. Directly $z = x^2 + 3x^3$, $z' = 2x + 9x^2 = 11$. ✓ (The edge $a \to z$ carries $\partial z/\partial a = 1 + b$, holding $b$ fixed.)
</details>

<details><summary>MCR.7</summary>

Write $s_t = 1 - h_t^2$. $\frac{\partial L}{\partial w} = \sum_{t=1}^3\bar h_t\,s_t\,h_{t-1}$ with $\bar h_3 = 1$, $\bar h_2 = s_3w$, $\bar h_1 = s_3ws_2w$. Each term is the path through one use of $w$: at step $t$, $w$ multiplies $h_{t-1}$, and the effect travels through the later steps. ($h_0 = 0$, so the $t = 1$ term vanishes.) This is backpropagation through time.
</details>

<details><summary>MCR.8</summary>

$\frac{d}{dt}f(t\mathbf x) = \nabla f(t\mathbf x)\cdot\mathbf x$ by the chain rule, and $\frac{d}{dt}t^kf(\mathbf x) = kt^{k-1}f(\mathbf x)$. At $t = 1$: $\mathbf x\cdot\nabla f = kf$. For $x^2y + y^3$ ($k = 3$): $x\cdot2xy + y(x^2 + 3y^2) = 3x^2y + 3y^3$. ✓
</details>

<details><summary>MCR.9</summary>

$f(x, 0) = f(0, y) = 0$, so both partials are $0$. If $f$ were differentiable, $Df(\mathbf 0) = 0$ and $f(\mathbf h) = o(\lVert\mathbf h\rVert)$. But along $\mathbf h = (t, t)$, $f = |t|$ and $\lVert\mathbf h\rVert = \sqrt2|t|$, so $f/\lVert\mathbf h\rVert = 1/\sqrt2 \not\to 0$.
</details>

<details><summary>MCR.10</summary>

Right to left: $J_2J_1$ costs $w\cdot w\cdot n$, then $J_3(\cdot)$ costs $m\cdot w\cdot n$: total $nw(w + m)$. Left to right: $mw(w + n)$. Left to right is cheaper when $nw^2 + nmw > mw^2 + mnw$, that is when $n > m$. Middle first, $J_3(J_2)$ then times $J_1$: $mw^2 + mwn$, the same as left to right here; in longer chains other bracketings can beat both.
</details>

<details><summary>MCR.11</summary>

Define $\phi(k) = \frac{g(y + k) - g(y)}{k}$ for $k \ne 0$ and $\phi(0) = g'(y)$: continuous at $0$. Then $g(y + k) - g(y) = \phi(k)\,k$ for *all* $k$, including $k = 0$. With $k = f(x + h) - f(x)$: $\frac{g(f(x + h)) - g(f(x))}{h} = \phi(k)\frac{f(x + h) - f(x)}{h} \to g'(f(x))f'(x)$, since $k \to 0$ by continuity of $f$.
</details>

<details><summary>MCR.12</summary>

$g\circ f = \mathrm{id}$, so by the chain rule $Dg(f(\mathbf x))\,Df(\mathbf x) = I$. A square matrix with a left inverse is invertible, and the inverse is $Dg(f(\mathbf x))$.
</details>

<details><summary>MCR.13</summary>

$f(\mathbf x(t)) = c$ for all $t$, so $0 = \frac{d}{dt}f(\mathbf x(t)) = \nabla f\cdot\mathbf x'(t)$. Every tangent vector to the level set is perpendicular to $\nabla f$.
</details>

<details><summary>MCR.14</summary>

Add nodes with local partials $e^u$ for `exp`, $1/u$ for `log`, and $(1/v, -u/v^2)$ for `u / v`. At $(1, 2)$: $f = \log(1 + e^2) = 2.12693$, $\partial f/\partial x = \frac{y\,\sigma(xy)}{x} - \frac{\log(1 + e^{xy})}{x^2} = 2\cdot0.88080 - 2.12693 = -0.36533$, $\partial f/\partial y = \sigma(xy) = 0.88080$.
</details>

<details><summary>MCR.15</summary>

`Dual(a, b) * Dual(c, d) = Dual(ac, ad + bc)`, `sin(Dual(a, b)) = Dual(sin a, b cos a)`, `exp(Dual(a, b)) = Dual(e^a, b e^a)`. Seeding $x = $ `Dual(0.7, 1)` gives $f'(0.7) = e^{0.7}\big(\sin0.49 + 0.7\sin0.49 + 2\cdot0.49\cos0.49\big) \approx 3.3524$. With several inputs, one pass with seed $\mathbf v$ gives $Df\,\mathbf v$ only.
</details>
