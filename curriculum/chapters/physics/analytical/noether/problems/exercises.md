# Exercises: Noether's theorem

🟢 warm-up · 🟡 core · 🔴 stretch · 🟣 proof · 🔁 callback · 💻 code. Solutions at the bottom.

---

### NO.1 🟢 Cyclic coordinates
Write the Lagrangian of (a) a particle in a central potential, in polar coordinates, and (b) a spherical pendulum of length $l$, in the angles $\theta$ (from the downward vertical) and $\phi$. Find a cyclic coordinate in each and its conserved momentum.

### NO.2 🟢 Read off the charges
Find a symmetry and its Noether charge for each: (a) $V = k(x^2 + y^2) + \lambda z$ in three dimensions; (b) two particles on a line with $V = \tfrac12\kappa(x_1 - x_2)^2$; (c) a particle in the plane with $V = f(2x - y)$.

### NO.3 🟢 A projectile's charges
List the conserved quantities of a projectile in uniform gravity $-g\hat{\mathbf z}$ with no air resistance, and say which symmetry gives each. Include at least one that involves $t$ explicitly.

### NO.4 🟡 Checking the sim's boost charge
In the sim, masses $m_1 = 1$ and $m_2 = 3$ start at $x_1 = 0$, $x_2 = 1.5$ with velocities $1$ and $-0.2$. Compute $P$ and $G = MX - Pt$ at $t = 0$, and predict how far the centre of mass moves by $t = 20$.

### NO.5 🟣 The algebra of the charges
Using $L_z = xp_y - yp_x$ and its cyclic relatives, show that $\{L_x, L_y\} = L_z$ and $\{L_z, p_x\} = p_y$. Deduce: (a) a system that conserves $L_x$ and $L_y$ conserves $L_z$; (b) a system that conserves $L_z$ and $p_x$ conserves $p_y$. Interpret (b) geometrically.

### NO.6 🟡 Charge in a magnetic field
A charge $e$ of mass $m$ moves in the plane in a uniform field $B\hat{\mathbf z}$, with $L = \tfrac12m|\dot{\mathbf r}|^2 + e\,\dot{\mathbf r}\cdot\mathbf A$ and $\mathbf A = \tfrac B2(-y, x)$. Show that translation in $x$ changes $L$ by a total derivative, find the Noether charge, and check that it is conserved using the Lorentz force. What does it say about the orbit?

### NO.7 🔁 The bead on the spinning hoop
A bead slides on a hoop of radius $R$ spinning at constant rate $\Omega$ about a vertical diameter: $L = \tfrac12mR^2(\dot\theta^2 + \Omega^2\sin^2\theta) + mgR\cos\theta$. Which symmetry does it have, and what is the charge? Is it the bead's energy? (Compare HM.5 in <a href="/physics/analytical/hamiltonian/">Hamiltonian mechanics</a>.)

### NO.8 🟡 Three-layer scalar network
For a loss $f(abc)$ of three scalar weights, find all rescaling symmetries and the quantities gradient flow conserves. If training starts at $(a, b, c) = (2, 1, 0.25)$ and ends at $abc = 1$ under gradient flow, find the final weights.

### NO.9 🟡 Softmax logits
Let $\theta \in \mathbb R^K$ be free logits and $f(\theta) = -\log\mathrm{softmax}(\theta)_y$. Show that $\nabla f\cdot\mathbf 1 = 0$, and deduce that gradient flow conserves $\sum_k\theta_k$. Does gradient descent with a finite step conserve it too?

### NO.10 🟣 Gradient symmetries and rotations
Prove Theorem 4. Then take a loss on $\mathbb R^2$ invariant under rotations, with generator $\xi = (-\theta_2, \theta_1)$. Show that $\xi$ is not a gradient, but that $\xi/|\theta|^2$ is, away from the origin, and deduce what gradient flow conserves. Check with $f = \tfrac12(|\theta|^2 - 1)^2$.

### NO.11 🔴 A conserved quantity for a damped oscillator
The Lagrangian $L = e^{\gamma t}\big(\tfrac12m\dot q^2 - \tfrac12kq^2\big)$ gives $m\ddot q + \gamma m\dot q + kq = 0$. Show that the combined transformation "shift time by $\epsilon$ and scale $q$ by $e^{\gamma\epsilon/2}$" is a symmetry with $F = L$, and find its Noether charge. Check directly that it is conserved.

### NO.12 🔴 How gradient descent breaks balance
For $f(W_2W_1)$ with $G = \nabla f$ at $M = W_2W_1$, so that $\nabla_{W_1}f = W_2^\top G$ and $\nabla_{W_2}f = GW_1^\top$, compute exactly how one gradient step of size $\eta$ changes $W_1W_1^\top - W_2^\top W_2$. Check that the scalar case reproduces the factor $1 - \eta^2g^2$.

### NO.13 🟣 Weight decay
Add weight decay: $f(ab) + \tfrac\lambda2(a^2 + b^2)$. Show that under gradient flow $a^2 - b^2$ decays as $e^{-2\lambda t}$. What happens to the imbalance of a ReLU unit trained with weight decay?

### NO.14 💻 Exact and broken charges
Integrate a particle in $V = (x^2 + y^2)^2/4$ with leapfrog and with RK4 at the same step, and plot the change in $L_z$ over $10^5$ steps. Then train a two-layer ReLU network with plain gradient descent, with momentum, and with weight decay, and plot each unit's $|w_{\rm in}|^2 - a^2$ against time. Which optimisers keep it constant, which make it drift, and which make it decay?

---

## Solutions

<details><summary>NO.1</summary>

(a) $L = \tfrac12m(\dot r^2 + r^2\dot\phi^2) - V(r)$. $\phi$ is cyclic, and $p_\phi = mr^2\dot\phi$, the angular momentum, is conserved. (b) $L = \tfrac12ml^2(\dot\theta^2 + \sin^2\theta\,\dot\phi^2) + mgl\cos\theta$. $\phi$ is cyclic, and $p_\phi = ml^2\sin^2\theta\,\dot\phi$, the angular momentum about the vertical, is conserved. Energy is conserved in both, since neither $L$ depends on $t$.

</details>

<details><summary>NO.2</summary>

(a) Rotation about $z$: $L_z = xp_y - yp_x$. Translations in $x$ or $y$ are not symmetries, nor is translation in $z$ (it changes $L$ by $-\lambda\epsilon$, a total derivative, so $p_z + \lambda t$ is conserved after all). (b) A common shift $x_1, x_2 \to x_1 + \epsilon, x_2 + \epsilon$: $P = p_1 + p_2$. (c) $K = (1, 2)$ keeps $2x - y$ fixed: $Q = p_x + 2p_y$.

</details>

<details><summary>NO.3</summary>

Translations in $x$ and $y$: $p_x$, $p_y$. Rotation about $z$: $L_z$. Time translation: $E = \tfrac12m|\mathbf v|^2 + mgz$. Translation in $z$, with $F = -mgt$: $p_z + mgt$. Boosts in $x$ and $y$: $mx - p_xt$ and $my - p_yt$. A boost in $z$ changes $L$ by $\epsilon(m\dot z - mgt)$, which is $\frac{d}{dt}(mz - \tfrac12mgt^2)$, so $mz - p_zt - \tfrac12mgt^2$ is conserved too; it says $z = z_0 + v_{z0}t - \tfrac12gt^2$.

</details>

<details><summary>NO.4</summary>

$P = 1\cdot1 + 3\cdot(-0.2) = 0.4$, and $MX = 1\cdot0 + 3\cdot1.5 = 4.5$, so $G = 4.5$. The centre of mass moves at $P/M = 0.1$, so by $2.00$ in 20 time units. The sim prints $P = 0.400000$, $G = 4.5000$ and $2.00$.

</details>

<details><summary>NO.5</summary>

$\{L_x, L_y\} = \sum_i\big(\frac{\partial L_x}{\partial q_i}\frac{\partial L_y}{\partial p_i} - \frac{\partial L_x}{\partial p_i}\frac{\partial L_y}{\partial q_i}\big)$ with $L_x = yp_z - zp_y$ and $L_y = zp_x - xp_z$. The only nonzero terms come from $z$ and $p_z$: $\frac{\partial L_x}{\partial z}\frac{\partial L_y}{\partial p_z} - \frac{\partial L_x}{\partial p_z}\frac{\partial L_y}{\partial z} = (-p_y)(-x) - (y)(p_x) = xp_y - yp_x = L_z$. And $\{L_z, p_x\} = \partial L_z/\partial x = p_y$. By Poisson's theorem the bracket of two conserved quantities is conserved, which gives (a) and (b). Geometrically: rotating an $x$-translation gives a $y$-translation, so a system symmetric under rotations about $z$ and under $x$-shifts must be symmetric under $y$-shifts too.

</details>

<details><summary>NO.6</summary>

Under $x \to x + \epsilon$, $A_y = Bx/2$ changes by $B\epsilon/2$, so $\delta L = e\dot y\,B\epsilon/2 = \epsilon\frac{d}{dt}(eBy/2)$, and $F = eBy/2$. The canonical momentum is $p_x = m\dot x + eA_x = m\dot x - eBy/2$, so $Q = p_x - F = m\dot x - eBy$. The Lorentz force gives $m\ddot x = e(\dot{\mathbf r}\times\mathbf B)_x = eB\dot y$, so $\dot Q = eB\dot y - eB\dot y = 0$. Similarly $m\dot y + eBx$ is conserved. Together they fix the centre of the circular orbit, $(x_c, y_c) = \big((m\dot y + eBx)/eB,\ -(m\dot x - eBy)/eB\big)$: it is $\mathbf r$ plus the radius vector $\tfrac{m}{eB}(\dot y, -\dot x)$, along the Lorentz force. Translation symmetry of the field means the centre of the orbit doesn't move.

</details>

<details><summary>NO.7</summary>

$L$ has no explicit $t$, so time translation is a symmetry and $h = p_\theta\dot\theta - L = \tfrac12mR^2(\dot\theta^2 - \Omega^2\sin^2\theta) - mgR\cos\theta$ is conserved. The bead's energy is $T + V = \tfrac12mR^2(\dot\theta^2 + \Omega^2\sin^2\theta) - mgR\cos\theta$, which differs by $mR^2\Omega^2\sin^2\theta$ and is not conserved: the motor that keeps $\Omega$ fixed does work on the bead. $h$ is the energy in the rotating frame, with the centrifugal potential $-\tfrac12mR^2\Omega^2\sin^2\theta$.

</details>

<details><summary>NO.8</summary>

$(a, b, c) \to (sa, b/s, c)$, $(a, sb, c/s)$ and $(sa, b, c/s)$ all leave $abc$ fixed. Their generators $(a, -b, 0)$, $(0, b, -c)$ and $(a, 0, -c)$ are gradients of $\tfrac12(a^2 - b^2)$, $\tfrac12(b^2 - c^2)$ and $\tfrac12(a^2 - c^2)$, so these are conserved; two are independent. At the start $a^2 - b^2 = 3$ and $b^2 - c^2 = 0.9375$. At the end, with $u = a^2$, $b^2 = u - 3$ and $c^2 = u - 3.9375$, and $abc = 1$ gives $u(u - 3)(u - 3.9375) = 1$. Its root above $3.9375$ is $u = 4.1476$, so $a = 2.0366$, $b = 1.0713$, $c = 0.4584$. (Gradient descent with step $10^{-4}$ ends at $(2.03656, 1.07125, 0.45837)$.)

</details>

<details><summary>NO.9</summary>

$\partial f/\partial\theta_k = \mathrm{softmax}(\theta)_k - [k = y]$, and the softmax sums to 1, so $\sum_k\partial f/\partial\theta_k = 0$. The generator $\mathbf 1$ is the gradient of $\sum_k\theta_k$, so gradient flow conserves it. Gradient descent conserves it too, exactly: each step subtracts $\eta\nabla f$, whose components sum to zero. Linear charges survive finite steps; quadratic ones like $a^2 - b^2$ do not.

</details>

<details><summary>NO.10</summary>

Theorem 4: $\frac{dQ}{dt} = \nabla Q\cdot\dot\theta = -h\,\xi\cdot\nabla f = 0$. The Jacobian of a gradient field is symmetric; the Jacobian of $\xi = (-\theta_2, \theta_1)$ is $\begin{pmatrix}0 & -1\\ 1 & 0\end{pmatrix}$, which is not, so $\xi$ is not a gradient. But $\xi/|\theta|^2 = \nabla\varphi$ for the polar angle $\varphi$, locally (it is multivalued around the origin, but its gradient is not). Invariance gives $\nabla f\cdot\xi = 0$, hence $\nabla f\cdot\nabla\varphi = 0$, so $\dot\varphi = 0$: gradient flow conserves the angle. For $f = \tfrac12(|\theta|^2 - 1)^2$, $\nabla f = 2(|\theta|^2 - 1)\theta$ is radial, and every path runs along a ray to the unit circle, keeping its angle. Unlike Lagrangian mechanics, where rotations conserve angular momentum, a first-order gradient flow conserves a function of position alone.

</details>

<details><summary>NO.11</summary>

The transformed path is $\tilde q(t) = e^{\gamma\epsilon/2}q(t + \epsilon)$. Then $L(\tilde q, \dot{\tilde q}, t) = e^{\gamma t}e^{\gamma\epsilon}\ell(t + \epsilon) = e^{\gamma(t + \epsilon)}\ell(t + \epsilon)$ with $\ell = \tfrac12m\dot q^2 - \tfrac12kq^2$. That is $L$ along the original path evaluated at $t + \epsilon$, so $\delta L = \epsilon\,dL/dt$: a symmetry with $F = L$ and generator $K = \dot q + \tfrac\gamma2q$. With $p = me^{\gamma t}\dot q$,
$$Q = pK - L = e^{\gamma t}\Big(\tfrac12m\dot q^2 + \tfrac12kq^2 + \tfrac{\gamma m}{2}q\dot q\Big).$$
Direct check: differentiate and use $m\ddot q = -\gamma m\dot q - kq$. The derivative of the bracket is $-\tfrac{\gamma m}2\dot q^2 - \tfrac{\gamma^2m}2q\dot q - \tfrac{\gamma k}2q^2$, which cancels $\gamma$ times the bracket exactly. So $Q$ is conserved, even though the energy $\tfrac12m\dot q^2 + \tfrac12kq^2$ decays.

</details>

<details><summary>NO.12</summary>

$W_1' = W_1 - \eta W_2^\top G$ and $W_2' = W_2 - \eta GW_1^\top$. Expanding,
$W_1'W_1'^\top = W_1W_1^\top - \eta(W_2^\top GW_1^\top + W_1G^\top W_2) + \eta^2W_2^\top GG^\top W_2$ and
$W_2'^\top W_2' = W_2^\top W_2 - \eta(W_1G^\top W_2 + W_2^\top GW_1^\top) + \eta^2W_1G^\top GW_1^\top$.
The first-order terms are identical, so
$$\Delta\big(W_1W_1^\top - W_2^\top W_2\big) = \eta^2\big(W_2^\top GG^\top W_2 - W_1G^\top GW_1^\top\big).$$
For scalars with $f = (ab - 1)^2$: $G = g = 2(ab - 1)$, $W_1 = a$, $W_2 = b$, and the change is $\eta^2g^2(b^2 - a^2)$, so $a^2 - b^2$ is multiplied by $1 - \eta^2g^2$.

</details>

<details><summary>NO.13</summary>

$\dot a = -bf'(ab) - \lambda a$ and $\dot b = -af'(ab) - \lambda b$. Then $\frac{d}{dt}(a^2 - b^2) = 2a\dot a - 2b\dot b = -2\lambda(a^2 - b^2)$, so $a^2 - b^2 = (a_0^2 - b_0^2)e^{-2\lambda t}$. The same computation applies to each ReLU unit: $|w_{\rm in}|^2 - a^2$ decays as $e^{-2\lambda t}$, so weight decay drives every unit towards balance, whatever the data.

</details>

<details><summary>NO.14</summary>

Leapfrog's $L_z$ stays at round-off, of order $10^{-14}$, because each kick is radial and each drift preserves $q\times p$. RK4's drifts slowly, by an amount growing roughly linearly in time. For the network: plain GD keeps $|w_{\rm in}|^2 - a^2$ nearly constant, with an $O(\eta^2)$ change per step (NO.12). With momentum the update is no longer the current gradient, so Theorem 4 doesn't apply directly; measure the drift for a few momentum values. Weight decay makes it decay exponentially (NO.13). Kunin et al. derive the corrections for finite steps and for momentum.

</details>
