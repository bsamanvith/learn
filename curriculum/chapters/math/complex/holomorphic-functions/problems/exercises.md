# Exercises HF: Holomorphic functions and Cauchy–Riemann

🟢 warm-up · 🟡 core · 🔴 stretch · 🟣 proof · 🔁 callback · 💻 code. Solutions at the bottom.

---

### HF.1 🟢 Test with Cauchy–Riemann
Which are holomorphic, and where? (a) $z^2 + 3z$; (b) $x^2 + iy^2$; (c) $e^{\bar z}$; (d) $e^x(\cos y - i\sin y)$; (e) $\cosh x \cos y + i\sinh x\sin y$.

### HF.2 🟢 Derivatives from Cauchy–Riemann
Use $f' = u_x + iv_x$ to compute the derivatives of $z^3$ and $\cos z$ from their real and imaginary parts.

### HF.3 🟢 Radii of convergence
Find the radius of convergence of (a) $\sum 2^n z^n$; (b) $\sum z^n/n!$; (c) $\sum n^3 z^n$; (d) $\sum z^{n!}$; (e) the Taylor series of $\frac{1}{z^2 - 3z + 2}$ at 0.

### HF.4 🟡 Harmonic conjugates
Find $v$ such that $u + iv$ is holomorphic, and write the result as a function of $z$: (a) $u = e^x\cos y$; (b) $u = x^2 - y^2 + 2x$; (c) $u = \dfrac{x}{x^2 + y^2}$.

### HF.5 🟡 Polar Cauchy–Riemann
Show that in polar coordinates the equations read $u_r = \tfrac1r v_\theta$, $v_r = -\tfrac1r u_\theta$. Use them to show that $\operatorname{Log} z = \ln r + i\theta$ is holomorphic on $\mathbb C \setminus (-\infty, 0]$ with derivative $1/z$.

### HF.6 🟡 Where is it differentiable?
Find where $f(x + iy) = x^3 + i(1 - y)^3$ is complex differentiable, and where it is holomorphic.

### HF.7 🟡 Images of grid lines
Find the images of the lines $x = c$ and $y = c$ under $e^z$ and under $z^2$, and verify that they meet at right angles.

### HF.8 🟣 Wirtinger
With $\partial_z = \tfrac12(\partial_x - i\partial_y)$ and $\partial_{\bar z} = \tfrac12(\partial_x + i\partial_y)$, show that Cauchy–Riemann is $\partial_{\bar z} f = 0$, that $\partial_z z = 1$, $\partial_z\bar z = 0$, and that $\Delta = 4\partial_z\partial_{\bar z}$.

### HF.9 🟣 Holomorphic with real image
Let $f$ be holomorphic on a connected open set and suppose $f(\Omega)$ lies on a line. Prove $f$ is constant.

### HF.10 🟣 Conformal implies Cauchy–Riemann
Let $A$ be an invertible real $2\times2$ matrix that preserves angles between all pairs of vectors and has $\det A > 0$. Show $A = \begin{pmatrix} a & -b \\ b & a\end{pmatrix}$.

### HF.11 🟣 Termwise derivative of the exponential
Using Theorem 6, prove $(e^z)' = e^z$ from the power series, and $e^{z+w} = e^ze^w$ by considering $g(z) = e^ze^{c - z}$.

### HF.12 🔴 Product with conjugate
Let $f$ be holomorphic. Where is $g(z) = f(z)\overline{f(z)} = |f(z)|^2$ complex differentiable? Show $\Delta |f|^2 = 4|f'|^2$.

### HF.13 🔴 The Joukowski map
Show that $J(z) = \tfrac12(z + 1/z)$ maps circles $|z| = r$ ($r \ne 1$) to ellipses and rays to hyperbolas, and that it is conformal except at $\pm 1$. What happens to angles there?

### HF.14 🔁 Gradient fields
(Callback to <a href="/math/calculus/jacobians-and-hessians/">Jacobians</a>.) For holomorphic $f = u + iv$ show $\nabla u \perp \nabla v$ and $|\nabla u| = |\nabla v| = |f'|$. Interpret the level curves of $u$ and $v$ for $f = z^2$ as equipotentials and streamlines.

### HF.15 💻 Coefficients from a circle
Using the FFT approach in `sims/holomorphic.py`, recover the first 10 Taylor coefficients of $\tan z$ at 0 from its values on $|z| = 1$, and explain what goes wrong on $|z| = 1.7$.

---

## Solutions

<details><summary>HF.1</summary>

(a) Holomorphic everywhere (a polynomial). (b) $u_x = 2x$, $v_y = 2y$, $u_y = 0 = -v_x$: only on the line $x = y$, holomorphic nowhere. (c) $e^{\bar z} = e^x(\cos y - i\sin y)$: $u_x = e^x\cos y$, $v_y = -e^x\cos y$; equal only where $\cos y = 0$, while $u_y = -e^x\sin y$ and $-v_x = e^x\sin y$ need $\sin y = 0$; never both: nowhere. (d) is the same function: nowhere. (e) This is $\cosh z$: $u_x = \sinh x\cos y = v_y$, $u_y = -\cosh x\sin y = -v_x$. Entire.

</details>

<details><summary>HF.2</summary>

$z^3$: $u = x^3 - 3xy^2$, $v = 3x^2y - y^3$; $u_x + iv_x = 3x^2 - 3y^2 + 6ixy = 3z^2$. $\cos z = \cos x\cosh y - i\sin x\sinh y$: $u_x + iv_x = -\sin x\cosh y - i\cos x\sinh y = -\sin z$.

</details>

<details><summary>HF.3</summary>

(a) $1/2$. (b) $\infty$. (c) 1. (d) 1 (coefficients are 0 or 1, and 1 infinitely often). (e) The poles are at 1 and 2, so $R = 1$.

</details>

<details><summary>HF.4</summary>

(a) $v = e^x\sin y$, $f = e^z$. (b) $v = 2xy + 2y$, $f = z^2 + 2z$. (c) $u = \operatorname{Re}(1/z)$, so $v = -y/(x^2 + y^2)$ and $f = 1/z$ (on $\mathbb C \setminus 0$).

</details>

<details><summary>HF.5</summary>

With $x = r\cos\theta$, $y = r\sin\theta$: $u_r = u_x\cos\theta + u_y\sin\theta$ and $u_\theta = -u_xr\sin\theta + u_yr\cos\theta$, and similarly for $v$. Substituting $u_x = v_y$, $u_y = -v_x$ gives $u_r = v_\theta/r$ and $v_r = -u_\theta/r$. For $\operatorname{Log}$: $u = \ln r$, $v = \theta$, $u_r = 1/r = v_\theta/r$, $v_r = 0 = -u_\theta/r$. The derivative is $e^{-i\theta}(u_r + iv_r) = e^{-i\theta}/r = 1/z$.

</details>

<details><summary>HF.6</summary>

$u_x = 3x^2$, $v_y = -3(1 - y)^2$: equal only when $x = 0$ and $y = 1$. $u_y = 0 = -v_x$. So only at $z = i$; holomorphic nowhere.

</details>

<details><summary>HF.7</summary>

$e^z$: $x = c$ goes to the circle $|w| = e^c$, $y = c$ to the ray $\arg w = c$; circles and rays from the origin cross at right angles. $z^2$: $x = c$ gives $u = c^2 - y^2$, $v = 2cy$, the parabola $u = c^2 - v^2/(4c^2)$ opening left; $y = c$ gives the parabola $u = v^2/(4c^2) - c^2$ opening right. These confocal parabolas (focus 0) cross at right angles.

</details>

<details><summary>HF.8</summary>

$2\partial_{\bar z}(u + iv) = (u_x - v_y) + i(v_x + u_y)$, zero iff Cauchy–Riemann. $\partial_z(x + iy) = \tfrac12(1 - i\cdot i) = 1$; $\partial_z(x - iy) = \tfrac12(1 + i\cdot i) = 0$. $4\partial_z\partial_{\bar z} = (\partial_x - i\partial_y)(\partial_x + i\partial_y) = \partial_x^2 + \partial_y^2$.

</details>

<details><summary>HF.9</summary>

Rotate and translate: $g = e^{i\alpha}(f - c)$ is holomorphic with real values, so $\operatorname{Im} g = 0$ and Theorem 3(b) makes $g$, hence $f$, constant.

</details>

<details><summary>HF.10</summary>

Preserving angles with $e_1 \perp e_2$ and $e_1 + e_2$ at $45°$ to both forces $Ae_1 \perp Ae_2$ and $|Ae_1| = |Ae_2|$ (otherwise $A(e_1 + e_2)$ would not bisect the angle). So $Ae_1 = (a, b)$ and $Ae_2 = \pm(-b, a)$, and $\det A > 0$ picks the plus sign.

</details>

<details><summary>HF.11</summary>

Termwise, $\big(\sum z^n/n!\big)' = \sum nz^{n-1}/n! = \sum z^{n-1}/(n-1)!$. Then $g' = e^ze^{c-z} - e^ze^{c-z} = 0$, so $g$ is constant on $\mathbb C$, equal to $g(0) = e^c$; put $c = z + w$.

</details>

<details><summary>HF.12</summary>

$\partial_{\bar z}(f\bar f) = f\,\overline{f'}$ (since $\partial_{\bar z} f = 0$ and $\partial_{\bar z}\bar f = \overline{\partial_z f}$). So $g$ is differentiable exactly where $f = 0$ or $f' = 0$. $\Delta |f|^2 = 4\partial_z\partial_{\bar z}(f\bar f) = 4\partial_z(f\,\overline{f'}) = 4f'\overline{f'} = 4|f'|^2$.

</details>

<details><summary>HF.13</summary>

For $z = re^{i\theta}$: $J = \tfrac12(r + 1/r)\cos\theta + \tfrac i2(r - 1/r)\sin\theta$, an ellipse with semi-axes $\tfrac12(r \pm 1/r)$ (foci $\pm1$) as $\theta$ varies, and a branch of the hyperbola $u^2/\cos^2\theta - v^2/\sin^2\theta = 1$ as $r$ varies. $J'(z) = \tfrac12(1 - 1/z^2)$ vanishes at $\pm 1$, where $J(\pm1 + h) = \pm 1 \pm h^2/2 + \ldots$: angles double. This is how a circle through $-1$ passing near $+1$ becomes an aerofoil with a sharp trailing edge.

</details>

<details><summary>HF.14</summary>

$\nabla u\cdot\nabla v = u_xv_x + u_yv_y = u_xv_x - v_xu_x = 0$ and $|\nabla v|^2 = v_x^2 + v_y^2 = v_x^2 + u_x^2 = |f'|^2 = |\nabla u|^2$. For $z^2$, $u = x^2 - y^2$ and $v = 2xy$ have hyperbolic level curves meeting at right angles: the potential and streamlines of ideal flow into a corner.

</details>

<details><summary>HF.15</summary>

On $|z| = 1$ the FFT gives $a_1 = 1$, $a_3 = 1/3$, $a_5 = 2/15$, $a_7 = 17/315$, $a_9 = 62/2835$ and zeros for even $n$, to machine precision. On $|z| = 1.7 > \pi/2$ the circle encloses the poles $\pm\pi/2$; the computed numbers are then Laurent coefficients of a different expansion (of $\tan$ on an annulus), not Taylor coefficients, and they disagree badly.

</details>
