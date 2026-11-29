# Exercises: Hamiltonian mechanics and phase space

🟢 warm-up · 🟡 core · 🔴 stretch · 🟣 proof · 🔁 callback · 💻 code. Solutions at the bottom.

---

### HM.1 🟢 Two Hamiltonians
Find $p$, $H$ and Hamilton's equations for (a) $L = \frac12m\dot x^2 - mgx$, and (b) a pendulum, $L = \frac12ml^2\dot\theta^2 + mgl\cos\theta$.

### HM.2 🟢 Reading a phase portrait
For $H = p^2/2 + q^4/4 - q^2/2$ (a double well), find the fixed points and classify them, and sketch the level sets. Which energy is the separatrix?

### HM.3 🟢 Brackets by hand
Compute $\{q, H\}$ and $\{p, H\}$ for $H = p^2/2m + V(q)$, and $\{q^2, p^2\}$.

### HM.4 🟡 Conjugates
Compute the Legendre transforms of (a) $f(v) = |v|^a/a$ for $a > 1$ (show the answer is $|p|^b/b$ with $1/a + 1/b = 1$), (b) $f(v) = e^v$, and (c) $f(v) = \frac12v^\top Av$ with $A$ positive definite. Deduce Young's inequality $xy \le x^a/a + y^b/b$.

### HM.5 🟡 The bead on the spinning hoop
The bead of the least-action chapter has $L = \frac12mR^2(\dot\theta^2 + \Omega^2\sin^2\theta) + mgR\cos\theta$. Find $H$. Show that it is conserved but is not the bead's energy $T + V$. Where does the difference come from?

### HM.6 🟡 A charge in a uniform magnetic field
Take $\mathbf B = B\hat z$ with $\mathbf A = \frac12\mathbf B\times\mathbf r = \frac B2(-y, x, 0)$, and $H = |\mathbf p - e\mathbf A|^2/2m$. Write Hamilton's equations for motion in the plane, and show that the particle circles at the cyclotron frequency $\omega_c = eB/m$. Is $p_x$ equal to $m\dot x$?

### HM.7 🟡 Area under friction
For the damped oscillator $\dot q = p$, $\dot p = -q - \gamma p$, compute the divergence and the area factor after time $t$, and explain why no $H(q, p)$ can generate this flow. Then set $P = e^{\gamma t}p$ and find a time-dependent $H(q, P, t)$ whose Hamilton's equations reproduce the motion.

### HM.8 🟡 Liouville needs the right momentum
For a particle on a line with position-dependent mass, $L = \frac12m(q)\dot q^2$, show that the flow preserves area in $(q, p)$ but not in $(q, \dot q)$. Compute the divergence of the $(q, \dot q)$ field.

### HM.9 🟡 Symplectic Euler's hidden energy
Symplectic Euler on $H = (p^2 + q^2)/2$ is $p' = p - hq$, $q' = q + hp'$. Show that it conserves $q^2 + p^2 - hqp$ exactly, and deduce that its energy error is at most of relative size about $h/2$ for ever. Compare with the sim's $5.3\%$ at $h = 0.1$.

### HM.10 🔁 The phase-space action, back to the Lagrangian
Starting from $S = \int(p\dot q - H)dt$ with $H = p^2/2m + V(q)$, eliminate $p$ by setting $\partial/\partial p$ of the integrand to zero, and show you recover $\int L\,dt$. Why may you vary $p$ freely without endpoint conditions?

### HM.11 🟣 Poisson's theorem in action
Using $\{L_x, L_y\} = L_z$ and cyclic permutations, show that a Hamiltonian that conserves two components of $\mathbf L$ conserves the third. Then show $\{L_z, L^2\} = 0$, where $L^2 = L_x^2 + L_y^2 + L_z^2$.

### HM.12 🟣 Symplectic in $2n$ dimensions
(a) Show that the set of $2n\times2n$ matrices with $M^\top JM = J$ is a group. (b) Show that if $M$ is symplectic, so is $M^\top$. (c) Show that the eigenvalues of a real symplectic matrix come in sets $\{\lambda, 1/\lambda, \bar\lambda, 1/\bar\lambda\}$. Why does this mean a Hamiltonian fixed point can't be asymptotically stable?

### HM.13 🔴 HMC is exact with exact dynamics
Let $\Phi$ be the time-$T$ Hamiltonian flow for $H = U(x) + |p|^2/2$, composed with the flip $p \to -p$. Show that $\Phi$ is an involution that preserves volume and $H$. Deduce that the HMC kernel (refresh $p$, apply $\Phi$, accept with $\min(1, e^{-\Delta H})$) leaves $e^{-H}$ invariant, and that with exact dynamics every proposal is accepted. Which properties survive when the exact flow is replaced by leapfrog?

### HM.14 💻 Measure leapfrog's order
Write leapfrog for the pendulum $H = p^2/2 - \cos q$ from $q = 2$, $p = 0$. For $h = 0.4, 0.2, 0.1, 0.05$ record the maximum energy error over $0 \le t \le 1000$ and the error in $q$ at $t = 10$. Show that both scale like $h^2$. Then do the same with RK4, and show that over $t \le 10^4$ RK4's maximum energy error grows with $t$ while leapfrog's doesn't.

---

## Solutions

<details><summary>HM.1</summary>

(a) $p = m\dot x$, $H = p^2/2m + mgx$; $\dot x = p/m$, $\dot p = -mg$. (b) $p_\theta = ml^2\dot\theta$, the angular momentum about the pivot; $H = p_\theta^2/2ml^2 - mgl\cos\theta$; $\dot\theta = p_\theta/ml^2$, $\dot p_\theta = -mgl\sin\theta$.

</details>

<details><summary>HM.2</summary>

Fixed points need $p = 0$ and $V'(q) = q^3 - q = 0$: $q = 0, \pm1$. At $q = \pm1$, $V'' = 2 > 0$: centres (closed orbits around them), with $H = -1/4$. At $q = 0$, $V'' = -1 < 0$: a saddle, with $H = 0$. The separatrix is $H = 0$, a figure eight through the origin. Inside each lobe ($-1/4 < H < 0$) the particle stays in one well; outside ($H > 0$) it swings over the hump through both.

</details>

<details><summary>HM.3</summary>

$\{q, H\} = H_p = p/m$ and $\{p, H\} = -H_q = -V'(q)$: Hamilton's equations. $\{q^2, p^2\} = (2q)(2p) - 0 = 4qp$.

</details>

<details><summary>HM.4</summary>

(a) $f'(v) = |v|^{a-1}\operatorname{sgn}v = p$, so $|v| = |p|^{1/(a-1)}$ and $f^* = |p||v| - |v|^a/a = |p|^{a/(a-1)}(1 - 1/a) = |p|^b/b$ with $b = a/(a - 1)$, i.e. $1/a + 1/b = 1$. (b) $e^v = p$ needs $p > 0$: $f^*(p) = p\log p - p$ for $p > 0$, $f^*(0) = 0$, and $+\infty$ for $p < 0$. This is the negative-entropy function, which is why log-sum-exp and entropy are conjugate. (c) $Av = p$, $f^* = \frac12p^\top A^{-1}p$: the Hessians invert, as Theorem 1(c) says. Young's inequality is Fenchel–Young, $f(x) + f^*(y) \ge xy$, applied to (a).

</details>

<details><summary>HM.5</summary>

$p = mR^2\dot\theta$ and $H = p\dot\theta - L = \frac12mR^2\dot\theta^2 - \frac12mR^2\Omega^2\sin^2\theta - mgR\cos\theta$. $L$ has no explicit $t$, so $H$ is conserved. But the bead's kinetic energy is $\frac12mR^2(\dot\theta^2 + \Omega^2\sin^2\theta)$, so $T + V = H + mR^2\Omega^2\sin^2\theta$. Here $T_0 = \frac12mR^2\Omega^2\sin^2\theta$, and $H = T_2 - T_0 + V$. The energy $T + V$ is not conserved because the motor keeping $\Omega$ fixed does work on the bead. $H$ is the energy in the rotating frame, where $-T_0$ is the centrifugal potential.

</details>

<details><summary>HM.6</summary>

$\dot x = (p_x + \frac{eB}2y)/m$, $\dot y = (p_y - \frac{eB}2x)/m$, $\dot p_x = \frac{eB}{2}\dot y$, $\dot p_y = -\frac{eB}{2}\dot x$ (from $-H_x$ and $-H_y$). Differentiating the first two: $m\ddot x = \dot p_x + \frac{eB}2\dot y = eB\dot y$ and $m\ddot y = -eB\dot x$, which is the Lorentz force $e\dot{\mathbf r}\times\mathbf B$. With $u = \dot x + i\dot y$, $\dot u = -i\omega_cu$, so the velocity rotates at $\omega_c = eB/m$. No: $p_x = m\dot x - \frac{eB}2y$. The canonical momentum depends on the gauge, and only $m\dot{\mathbf r}$ is physical.

</details>

<details><summary>HM.7</summary>

The divergence is $0 + (-\gamma) = -\gamma$, so areas shrink as $e^{-\gamma t}$, and by Liouville it can't be a Hamiltonian flow in $(q, p)$ with any $H(q, p)$. With $P = e^{\gamma t}p$, take $H(q, P, t) = e^{-\gamma t}P^2/2 + e^{\gamma t}q^2/2$ (the Caldirola–Kanai Hamiltonian). Then $\dot q = H_P = e^{-\gamma t}P = p$ and $\dot P = -H_q = -e^{\gamma t}q$, while $\dot P = e^{\gamma t}(\dot p + \gamma p)$, so $\dot p = -q - \gamma p$. The flow preserves area in $(q, P)$, and the shrinking in $(q, p)$ is just the rescaling $p = e^{-\gamma t}P$. This is a mathematical trick, not real energy conservation: $H$ depends on $t$.

</details>

<details><summary>HM.8</summary>

$p = m(q)\dot q$ and $H = p^2/2m(q)$: Hamiltonian, so area in $(q, p)$ is preserved. In $(q, v)$ with $v = \dot q$, the Euler–Lagrange equation gives $\dot v = -\frac{m'(q)}{2m(q)}v^2$. The field $(v, -\frac{m'}{2m}v^2)$ has divergence $\partial_v(-\frac{m'}{2m}v^2) = -\frac{m'(q)}{m(q)}v$, which isn't zero. The Jacobian of $(q, v) \mapsto (q, p)$ is $m(q)$, which changes along the motion, and that accounts for the difference.

</details>

<details><summary>HM.9</summary>

With $p' = p - hq$ and $q' = q + h(p - hq)$, expand $q'^2 + p'^2 - hq'p'$ and collect terms: everything cancels to $q^2 + p^2 - hqp$ (the sim confirms it to $3\times10^{-15}$). That quadratic form is an ellipse tilted at 45°, with eigenvalues $1 \pm h/2$. On it, $q^2 + p^2$ ranges between $C/(1 + h/2)$ and $C/(1 - h/2)$, so the energy oscillates with relative amplitude about $h$, peak to peak, which is up to about $h/2$ from the start. Starting on an axis at $(1, 0)$, $C = 1$ and the energy reaches $1/(1 - h/2) = 1.0526$ at $h = 0.1$: the sim's $5.3\%$.

</details>

<details><summary>HM.10</summary>

$\partial_p(p\dot q - p^2/2m - V) = \dot q - p/m = 0$ gives $p = m\dot q$, and substituting, $p\dot q - H = m\dot q^2 - \frac12m\dot q^2 - V = \frac12m\dot q^2 - V = L$. Since the integrand is concave in $p$, this is a pointwise maximum: $L = \max_p(p\dot q - H)$, the inverse Legendre transform. $p$ appears with no time derivative, so integrating by parts never produces a boundary term in $\pi$, the variation of $p$, and no condition on $p$ at the ends is needed.

</details>

<details><summary>HM.11</summary>

If $\{L_x, H\} = \{L_y, H\} = 0$, Poisson's theorem gives $\{\{L_x, L_y\}, H\} = 0$, i.e. $\{L_z, H\} = 0$. For the second, by Leibniz $\{L_z, L_x^2\} = 2L_x\{L_z, L_x\} = 2L_xL_y$ and $\{L_z, L_y^2\} = 2L_y\{L_z, L_y\} = -2L_yL_x$, while $\{L_z, L_z^2\} = 0$. The sum is zero. In quantum mechanics this becomes $[\hat L_z, \hat L^2] = 0$, which is why you can label states by both $\ell$ and $m$.

</details>

<details><summary>HM.12</summary>

(a) $I$ is symplectic; if $M$, $N$ are, $(MN)^\top J(MN) = N^\top(M^\top JM)N = J$; and taking determinants $\det M = \pm1 \ne 0$, with $M^{-1} = J^{-1}M^\top J$, which you can check is symplectic. (b) From $M^\top JM = J$, $M^{-1} = -JM^\top J$, so $MJM^\top = J$ after multiplying through, which says $M^\top$ is symplectic. (c) $M^\top = JM^{-1}J^{-1}$ is similar to $M^{-1}$, so $M$ and $M^{-1}$ have the same eigenvalues: $\lambda$ comes with $1/\lambda$. $M$ is real, so $\lambda$ comes with $\bar\lambda$. At a fixed point the linearised flow is symplectic, so if some eigenvalue has $|\lambda| < 1$ another has $|\lambda| > 1$. All directions can't contract at once: there are no attractors in Hamiltonian systems, only centres and saddles. That is Liouville again.

</details>

<details><summary>HM.13</summary>

The flow $\varphi_T$ preserves $H$ and volume (Theorem 4), and so does the flip $R: p \to -p$. Reversibility of $H = U + |p|^2/2$ gives $R\varphi_TR = \varphi_{-T} = \varphi_T^{-1}$, so $\Phi = R\varphi_T$ satisfies $\Phi^2 = R\varphi_TR\varphi_T = \varphi_T^{-1}\varphi_T = I$. A deterministic involution that preserves volume, used as a proposal with the acceptance $\min(1, \pi(\Phi z)/\pi(z))$, satisfies detailed balance with respect to $\pi$: the flow of probability from $z$ to $\Phi z$ is $\pi(z)\min(1, \pi(\Phi z)/\pi(z)) = \min(\pi(z), \pi(\Phi z))$, which is symmetric, and volume preservation means no Jacobian enters. The momentum refresh leaves $e^{-H}$ invariant because $p$ is drawn from its exact conditional. With exact dynamics $\Delta H = 0$, so every proposal is accepted. Leapfrog keeps reversibility and volume preservation exactly (Theorem 7) but not $H$, so detailed balance still holds and only the acceptance rate drops below 1, by $\min(1, e^{-\Delta H})$.

</details>

<details><summary>HM.14</summary>

A sketch:

```python
import numpy as np
def leap(q, p, h, n):
    E0, worst = 0.5 * p * p - np.cos(q), 0.0
    for _ in range(n):
        p -= h / 2 * np.sin(q); q += h * p; p -= h / 2 * np.sin(q)
        worst = max(worst, abs(0.5 * p * p - np.cos(q) - E0))
    return q, p, worst
for h in (0.4, 0.2, 0.1, 0.05):
    print(h, leap(2.0, 0.0, h, int(1000 / h))[2])
```

Each halving of $h$ divides the maximum energy error by about 4, and the same for the error in $q$ at a fixed time: second order. Leapfrog's maximum energy error is set by the first period and then stays flat. RK4's is far smaller at first, and fourth order, but it grows roughly linearly in $t$. The chapter's sim shows the crossover for $h = 0.2$: at $t = 20{,}000$ RK4's energy error is $6.4\times10^{-2}$ against leapfrog's bounded $1.1\times10^{-2}$.

</details>
