# Exercises: Vector calculus

🟢 warm-up · 🟡 core · 🔴 stretch · 🟣 proof · 🔁 callback · 💻 code. Solutions at the bottom.

---

### VC.1 🟢 Div and curl
Compute the divergence and curl of $(x^2y, -xy^2, z)$ and of $(yz, xz, xy)$.

### VC.2 🟢 A line integral
Compute $\int_C(x^2 + y)\,dx + xy\,dy$ along $y = x^2$ from $(0, 0)$ to $(1, 1)$.

### VC.3 🟢 Find the potential
Show $\mathbf F = (2xy + z, x^2, x)$ is a gradient, find the potential, and compute $\int\mathbf F\cdot d\mathbf r$ from $(0, 0, 0)$ to $(1, 2, 3)$.

### VC.4 🟡 Green
Use Green's theorem to compute $\oint_C(y^2\,dx + 3xy\,dy)$ round the boundary of the upper half of the unit disc.

### VC.5 🟡 Circulation
Compute the circulation of $(-y^3, x^3)$ round the unit circle directly and by Green's theorem.

### VC.6 🟡 Flux through a sphere
Compute the flux of $(x, y, z)$ out of the sphere of radius $2$ directly and by the divergence theorem.

### VC.7 🟡 Area by Green
Find the area enclosed by the astroid $x = \cos^3t$, $y = \sin^3t$.

### VC.8 🟡 Inverse square
Show that $\mathbf r/\lVert\mathbf r\rVert^3$ has zero divergence on $\mathbb R^3\setminus\{0\}$, yet flux $4\pi$ through every sphere centred at $0$. Why is there no contradiction?

### VC.9 🟡 Incompressible
For which $a$ is $(ax + y, x - 3y)$ divergence-free? Is it then also curl-free? Find a stream function or potential.

### VC.10 🔴 The angle
On the plane with the ray $\{(x, 0) : x \le 0\}$ removed, show that the vortex $(-y, x)/r^2$ is $\nabla\theta$ for the polar angle $\theta \in (-\pi, \pi)$. Why can't $\theta$ be extended to the punctured plane?

### VC.11 🔴 Green with a hole
Let $D$ be the annulus $1 \le r \le 2$ and $\mathbf F$ the vortex. Verify Green's theorem on $D$ (with the inner circle traversed clockwise).

### VC.12 🟣 Product rule
Prove $\nabla\cdot(f\mathbf F) = \nabla f\cdot\mathbf F + f\nabla\cdot\mathbf F$ and deduce Green's first identity $\int_V(f\Delta g + \nabla f\cdot\nabla g) = \oint_{\partial V}f\,\partial_ng$.

### VC.13 🟣 Divergence as a trace
Show $\nabla\cdot\mathbf F = \operatorname{tr}D\mathbf F$ and that for the flow $\Phi_t$ of $\dot{\mathbf x} = \mathbf F(\mathbf x)$, $\frac d{dt}\det D\Phi_t\big|_{t=0} = \nabla\cdot\mathbf F$. (See [multiple integrals](/math/calculus/multiple-integrals/).)

### VC.14 🔁 Stationary Fokker–Planck
For $dX = -U'(X)dt + \sqrt2\,dW$ in one dimension, show that $p \propto e^{-U}$ makes the probability flux $-U'p - p'$ vanish, so it is stationary. What does this say about Langevin sampling? (See [the Fokker–Planck equation](/math/ode/fokker-planck/).)

### VC.15 💻 Check the theorems numerically
For three fields of your choice and random circles, compute flux and circulation by quadrature and the integrals of div and curl over the disc. Then do it for the vortex with circles that do and do not enclose the origin, and plot circulation against the distance of the centre from the origin.

---

## Solutions

<details><summary>VC.1</summary>

$\nabla\cdot = 2xy - 2xy + 1 = 1$, $\nabla\times = (0, 0, -y^2 - x^2)$. For $(yz, xz, xy) = \nabla(xyz)$: divergence $0$, curl $\mathbf 0$.
</details>

<details><summary>VC.2</summary>

With $x = t$, $y = t^2$: $\int_0^1[(t^2 + t^2) + t\cdot t^2\cdot2t]dt = \tfrac23 + \tfrac25 = \tfrac{16}{15}$.
</details>

<details><summary>VC.3</summary>

$\nabla\times\mathbf F = (0 - 0, 1 - 1, 2x - 2x) = \mathbf 0$ on $\mathbb R^3$. $f = x^2y + xz$; the integral is $f(1, 2, 3) = 5$.
</details>

<details><summary>VC.4</summary>

$\partial_x(3xy) - \partial_y(y^2) = 3y - 2y = y$; $\iint y\,dA$ over the half disc $= \int_0^\pi\int_0^1r^2\sin\theta\,dr\,d\theta = \tfrac23$.
</details>

<details><summary>VC.5</summary>

Directly: $\int_0^{2\pi}(\sin^4t + \cos^4t)dt = 2\pi\cdot\tfrac34 = \tfrac{3\pi}2$. Green: $\iint3(x^2 + y^2) = \tfrac{3\pi}2 = 4.71239$.
</details>

<details><summary>VC.6</summary>

On the sphere $\mathbf F\cdot\mathbf n = r = 2$, area $16\pi$: $32\pi$. Divergence $3$ times volume $\tfrac{32\pi}3$: $32\pi = 100.53$.
</details>

<details><summary>VC.7</summary>

$\tfrac12\int_0^{2\pi}(x\dot y - y\dot x)dt = \tfrac12\int_0^{2\pi}3\cos^2t\sin^2t\,dt = \tfrac32\cdot\tfrac\pi4 = \tfrac{3\pi}8$.
</details>

<details><summary>VC.8</summary>

$\partial_x(x/r^3) = 1/r^3 - 3x^2/r^5$; summing over coordinates gives $3/r^3 - 3/r^3 = 0$. The divergence theorem needs $\mathbf F$ to be $C^1$ inside the sphere, and it is singular at $0$. Between two spheres the flux in equals the flux out, consistent with zero divergence.
</details>

<details><summary>VC.9</summary>

$\nabla\cdot = a - 3 = 0$ iff $a = 3$. The curl is $1 - 1 = 0$, so it is also a gradient: $\phi = \tfrac32x^2 + xy - \tfrac32y^2$. (A field that is both is the gradient of a harmonic function.)
</details>

<details><summary>VC.10</summary>

$\theta = \operatorname{atan2}(y, x)$ has $\partial_x\theta = -y/r^2$, $\partial_y\theta = x/r^2$. Going round the origin once increases $\theta$ continuously by $2\pi$, so no continuous single-valued $\theta$ exists on the punctured plane; if it did, the circulation would be $0$ by Theorem 1.
</details>

<details><summary>VC.11</summary>

The curl is $0$ on $D$, so the right side is $0$. The boundary is the outer circle anticlockwise ($+2\pi$) and the inner one clockwise ($-2\pi$): total $0$. ✓
</details>

<details><summary>VC.12</summary>

$\partial_i(fF_i) = (\partial_if)F_i + f\partial_iF_i$; sum over $i$. Apply the divergence theorem to $f\nabla g$: $\int_V\nabla\cdot(f\nabla g) = \oint f\nabla g\cdot\mathbf n$, and $\nabla\cdot(f\nabla g) = \nabla f\cdot\nabla g + f\Delta g$.
</details>

<details><summary>VC.13</summary>

$\operatorname{tr}D\mathbf F = \sum\partial_iF_i$. $D\Phi_t = I + tD\mathbf F + O(t^2)$, and $\det(I + tA) = 1 + t\operatorname{tr}A + O(t^2)$. So volume grows at the rate $\nabla\cdot\mathbf F$, consistent with Theorem 8: $\frac d{dt}\log\rho = -\nabla\cdot\mathbf v$ along trajectories.
</details>

<details><summary>VC.14</summary>

$p = e^{-U}/Z$ gives $p' = -U'p$, so $-U'p - p' = 0$: zero flux, so $\partial_tp = -\partial_x(\text{flux}) = 0$. Langevin dynamics with drift $-\nabla U = \nabla\log p$ (the score) has $p$ as its stationary density, so long runs sample from $p$; the Ornstein–Uhlenbeck example in (e) is $U = x^2/2$.
</details>

<details><summary>VC.15</summary>

For smooth fields boundary and interior agree to quadrature accuracy. For the vortex, circulation is $2\pi$ when the distance from the centre to $0$ is less than the radius and $0$ when it is greater: a step function of the distance.
</details>
