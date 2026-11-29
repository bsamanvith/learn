# Exercises: The principle of least action and the Lagrangian

🟢 warm-up · 🟡 core · 🔴 stretch · 🟣 proof · 🔁 callback · 💻 code. Solutions at the bottom.

---

### LA.1 🟢 The shortest path
Show that the curve $y(x)$ minimising the length $\int_0^1\sqrt{1 + y'^2}\,dx$ between two points is a straight line.

### LA.2 🟢 A projectile by Lagrange
Write $L$ for a particle in uniform gravity in the $(x, y)$ plane, derive the equations of motion, and name the conserved quantity that comes from the cyclic coordinate.

### LA.3 🟢 A hanging spring
A mass hangs from a spring: $L = \frac12m\dot x^2 - \frac12kx^2 + mgx$ ($x$ downward). Derive the equation of motion and show that the shift $x = u + mg/k$ turns it into a plain oscillator.

### LA.4 🟡 The spherical pendulum
A mass $m$ on a rod of length $l$ moves on a sphere, with polar angle $\theta$ from the downward vertical and azimuth $\phi$. Write $L$, find two conserved quantities, and reduce the motion to a one-dimensional problem in $\theta$ with an effective potential.

### LA.5 🟡 The bead on a spinning hoop
From $\ddot\theta = \sin\theta(\Omega^2\cos\theta - g/R)$ (worked example (c)), find all equilibria and their stability for $\Omega^2 > g/R$, and the small-oscillation frequency about the off-axis equilibrium.

### LA.6 🟡 A pendulum on a sliding cart
A cart of mass $M$ slides freely on a horizontal rail; a pendulum (mass $m$, length $l$) hangs from it. Using the cart position $X$ and the angle $\theta$, write $L$. Which momentum is conserved, and why?

### LA.7 🟡 The hanging chain
A chain of fixed length hangs between two points. Its potential energy is $\int y\sqrt{1 + y'^2}\,dx$ (per unit weight). With a multiplier for the length constraint, show that the shape is a catenary $y = a\cosh((x - b)/a) + c$.

### LA.8 🔁 The first variation by hand
(From [the multivariable chain rule](/math/calculus/multivariable-chain-rule/).) For $L = \frac12\dot q^2 - V(q)$, compute $\frac{d}{d\epsilon}S[q + \epsilon\eta]$ at $\epsilon = 0$ explicitly, and check it gives $\int(-\ddot q - V'(q))\eta\,dt$ after integrating by parts.

### LA.9 🔁 Energy from the energy function
(From [energy and momentum](/physics/mechanics/energy-and-momentum/).) For $L = \frac12m(\dot r^2 + r^2\dot\phi^2) - V(r)$, compute $h = \dot r\,\partial L/\partial\dot r + \dot\phi\,\partial L/\partial\dot\phi - L$ and show it equals $T + V$.

### LA.10 🔴 Geodesics on a sphere
On the unit sphere, length is $\int\sqrt{\dot\theta^2 + \sin^2\theta\,\dot\phi^2}\,dt$. Show that great circles are geodesics. (Hint: rotate coordinates so that the two endpoints lie on the equator.)

### LA.11 🔴 A charge in a magnetic field
Show that $L = \frac12m|\dot{\vec r}|^2 + q\dot{\vec r}\cdot\vec A(\vec r, t) - q\varphi(\vec r, t)$ gives the Lorentz force $m\ddot{\vec r} = q(\vec E + \dot{\vec r}\times\vec B)$, with $\vec E = -\nabla\varphi - \partial_t\vec A$ and $\vec B = \nabla\times\vec A$. Note that the canonical momentum is $m\dot{\vec r} + q\vec A$, not $m\dot{\vec r}$.

### LA.12 🟣 Total derivatives
Prove directly, without the action, that $L$ and $L' = L + \frac{d}{dt}f(q, t)$ give the same Euler–Lagrange equations.

### LA.13 🟣 Wirtinger's inequality
Prove that for $C^1$ functions with $\eta(0) = \eta(T) = 0$, $\int_0^T\dot\eta^2 \ge (\pi/T)^2\int_0^T\eta^2$, with equality only for multiples of $\sin(\pi t/T)$. Deduce Theorem 7 directly.

### LA.14 💻 Find the path by minimising the action
Discretise $[0, T]$ into $N = 100$ steps with $q_0, q_N$ fixed. Minimise the discrete action $S_d = \sum_k h\big[\frac12\big(\frac{q_{k+1} - q_k}h\big)^2 - V(q_k)\big]$ over the interior $q_k$ by gradient descent. (a) Free fall with $T = 2$ s, $q_0 = q_N = 0$: compare with $\frac12gt(T - t)$. (b) The oscillator ($V = \frac12q^2$) from $0$ to $1$ with $T = 4$. What happens, and why?

---

## Solutions

<details><summary>LA.1</summary>

$F = \sqrt{1 + y'^2}$ has no $y$, so $\partial F/\partial y' = y'/\sqrt{1 + y'^2}$ is constant. Then $y'$ is constant and the curve is a line. (It is a true minimum: $F$ is convex in $y'$.)

</details>

<details><summary>LA.2</summary>

$L = \frac12m(\dot x^2 + \dot y^2) - mgy$. Then $m\ddot x = 0$ and $m\ddot y = -mg$. $x$ is cyclic, so $p_x = m\dot x$ is conserved: horizontal momentum. The energy $h = \frac12m(\dot x^2 + \dot y^2) + mgy$ is conserved too.

</details>

<details><summary>LA.3</summary>

$m\ddot x = -kx + mg$. With $x = u + mg/k$, $m\ddot u = -ku$. Gravity just moves the equilibrium. In Lagrangian terms, $L = \frac12m\dot u^2 - \frac12ku^2 + \text{const}$, and the constant doesn't matter.

</details>

<details><summary>LA.4</summary>

$T = \frac12ml^2(\dot\theta^2 + \sin^2\theta\,\dot\phi^2)$, $V = -mgl\cos\theta$. $\phi$ is cyclic: $p_\phi = ml^2\sin^2\theta\,\dot\phi$ is conserved (angular momentum about the vertical). No explicit $t$: $E = T + V$ is conserved. Substituting $\dot\phi = p_\phi/(ml^2\sin^2\theta)$ into $E$ gives $E = \frac12ml^2\dot\theta^2 + V_{\rm eff}(\theta)$ with $V_{\rm eff} = \frac{p_\phi^2}{2ml^2\sin^2\theta} - mgl\cos\theta$, a one-dimensional problem. (Don't substitute into $L$ before varying: that gives the wrong sign for the centrifugal term.)

</details>

<details><summary>LA.5</summary>

Equilibria: $\sin\theta = 0$ ($\theta = 0$, bottom; $\theta = \pi$, top) or $\cos\theta^* = g/R\Omega^2$, two symmetric off-axis points. Linearising $f(\theta) = \sin\theta(\Omega^2\cos\theta - g/R)$: $f'(0) = \Omega^2 - g/R > 0$, so the bottom is unstable. $f'(\pi) = \Omega^2 + g/R > 0$, so the top is unstable. $f'(\theta^*) = -\Omega^2\sin^2\theta^* < 0$, so the off-axis points are stable, with $\omega^2 = \Omega^2\sin^2\theta^* = \Omega^2 - g^2/R^2\Omega^2$.

</details>

<details><summary>LA.6</summary>

The bob is at $(X + l\sin\theta, -l\cos\theta)$. So $L = \frac12(M + m)\dot X^2 + ml\dot X\dot\theta\cos\theta + \frac12ml^2\dot\theta^2 + mgl\cos\theta$. $X$ is cyclic: $p_X = (M + m)\dot X + ml\dot\theta\cos\theta$, the total horizontal momentum of cart plus bob, is conserved because no external horizontal force acts. Energy is conserved as well.

</details>

<details><summary>LA.7</summary>

Minimise $\int(y - \lambda)\sqrt{1 + y'^2}\,dx$, where $\lambda$ is the multiplier for $\int\sqrt{1 + y'^2} = \ell$. With $u = y - \lambda$ the integrand has no explicit $x$, so Beltrami gives $u'\frac{uu'}{\sqrt{1 + u'^2}} - u\sqrt{1 + u'^2} = -\frac{u}{\sqrt{1 + u'^2}} = -a$. So $u'^2 = u^2/a^2 - 1$, solved by $u = a\cosh((x - b)/a)$. Hence $y = a\cosh((x - b)/a) + \lambda$.

</details>

<details><summary>LA.8</summary>

$S[q + \epsilon\eta] = \int\frac12(\dot q + \epsilon\dot\eta)^2 - V(q + \epsilon\eta)\,dt$. Differentiating under the integral at $\epsilon = 0$ gives $\int(\dot q\dot\eta - V'(q)\eta)\,dt$. Integrating $\dot q\dot\eta$ by parts, the boundary term vanishes, leaving $-\int\ddot q\eta$. Total: $\int(-\ddot q - V'(q))\eta\,dt$, zero for all $\eta$ iff $\ddot q = -V'(q)$.

</details>

<details><summary>LA.9</summary>

$\partial L/\partial\dot r = m\dot r$ and $\partial L/\partial\dot\phi = mr^2\dot\phi$, so $h = m\dot r^2 + mr^2\dot\phi^2 - \frac12m(\dot r^2 + r^2\dot\phi^2) + V = \frac12m(\dot r^2 + r^2\dot\phi^2) + V = T + V$.

</details>

<details><summary>LA.10</summary>

Rotate so that both endpoints are on the equator $\theta = \pi/2$. Parametrise by $\phi$, so the length is $\int\sqrt{\theta'^2 + \sin^2\theta}\,d\phi$. Its Euler–Lagrange equation, $\frac{d}{d\phi}\frac{\theta'}{\sqrt{\cdot}} = \frac{\sin\theta\cos\theta}{\sqrt\cdot}$, is solved by $\theta \equiv \pi/2$, since then both sides are zero. The equator is a great circle, and rotations preserve length, so every great circle is a geodesic. (Past antipodal points, the great-circle arc is no longer the shortest: a conjugate point again.)

</details>

<details><summary>LA.11</summary>

$\partial L/\partial\dot r_i = m\dot r_i + qA_i$, so $\frac{d}{dt}(\cdot) = m\ddot r_i + q(\partial_tA_i + \dot r_j\partial_jA_i)$. Next, $\partial L/\partial r_i = q\dot r_j\partial_iA_j - q\partial_i\varphi$. Equating: $m\ddot r_i = q(-\partial_i\varphi - \partial_tA_i) + q\dot r_j(\partial_iA_j - \partial_jA_i)$. The last bracket is $(\dot{\vec r}\times(\nabla\times\vec A))_i$, giving $q(\vec E + \dot{\vec r}\times\vec B)_i$.

</details>

<details><summary>LA.12</summary>

$\frac{df}{dt} = \partial_tf + \sum_j\dot q_j\partial_jf$. Then $\frac{\partial}{\partial\dot q_i}\frac{df}{dt} = \partial_if$, so $\frac{d}{dt}\frac{\partial}{\partial\dot q_i}\frac{df}{dt} = \partial_i\partial_tf + \sum_j\dot q_j\partial_j\partial_if$. Also $\frac{\partial}{\partial q_i}\frac{df}{dt} = \partial_i\partial_tf + \sum_j\dot q_j\partial_i\partial_jf$. These are equal by symmetry of second derivatives, so the extra term contributes zero to the Euler–Lagrange equations.

</details>

<details><summary>LA.13</summary>

Expand $\eta = \sum_{k\ge1}c_k\sin(k\pi t/T)$. Parseval gives $\int\eta^2 = \frac T2\sum c_k^2$ and $\int\dot\eta^2 = \frac T2\sum(k\pi/T)^2c_k^2$ (term-by-term differentiation is justified for $C^1$ functions vanishing at the ends). Since $(k\pi/T)^2 \ge (\pi/T)^2$, the inequality holds, with equality iff $c_k = 0$ for $k \ge 2$. For the oscillator, $\delta^2S = \int(\dot\eta^2 - \omega^2\eta^2) \ge ((\pi/T)^2 - \omega^2)\int\eta^2$, positive for $T < \pi/\omega$. For $T > \pi/\omega$, $\eta = \sin(\pi t/T)$ makes it negative.

</details>

<details><summary>LA.14</summary>

```python
import numpy as np
def solve(T, q0, q1, dV, N=100, iters=200000, lr=None):
    h = T / N; q = np.linspace(q0, q1, N + 1)
    lr = lr or 0.4 * h                  # stable for the kinetic part: its Hessian has norm ~ 4/h
    for _ in range(iters):
        g = (2 * q[1:-1] - q[:-2] - q[2:]) / h - h * dV(q[1:-1])
        q[1:-1] -= lr * g
    return q
g_ = 9.81; T = 2.0; t = np.linspace(0, T, 101)
q = solve(T, 0, 0, lambda q: g_ * np.ones_like(q))   # V = g q, so dV/dq = g
print(np.max(np.abs(q - 0.5 * g_ * t * (T - t))))     # small: the minimiser is the parabola
q = solve(4.0, 0, 1, lambda q: q, iters=20000)
print(np.max(np.abs(q)))                               # grows without bound
```
(a) Gradient descent converges to the parabola, up to discretisation and iteration error. (b) It doesn't converge: the iterate runs away along $\sin(\pi t/T)$. With $T = 4 > \pi$, that direction has negative second variation (Theorem 7), so the action has no minimum, and descent slides down the saddle. The true path $\sin t/\sin 4$ is still a stationary point. Finding it needs a root-finder for $\nabla S_d = 0$, such as Newton's method, not a minimiser.

</details>
