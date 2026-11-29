# Exercises: stability and phase portraits

🟢 warm-up · 🟡 core · 🔴 stretch · 🟣 proof · 🔁 callback · 💻 code. Solutions at the bottom.

---

### STAB.1 🟢 Five Jacobians
Classify the origin for $J = \begin{pmatrix}-1&0\\0&-3\end{pmatrix}$, $\begin{pmatrix}2&1\\1&2\end{pmatrix}$, $\begin{pmatrix}0&2\\-2&0\end{pmatrix}$, $\begin{pmatrix}1&-4\\4&1\end{pmatrix}$ and $\begin{pmatrix}1&3\\2&-1\end{pmatrix}$.

### STAB.2 🟢 A double well without friction
Find and classify the fixed points of $\dot x = y$, $\dot y = x - x^3$. Find a conserved quantity, and use it to decide what the linear centres really are.

### STAB.3 🟢 A saddle-node in one dimension
For $\dot x = r + x^2$, find the fixed points and their stability for $r < 0$, $r = 0$ and $r > 0$. Sketch the bifurcation diagram (fixed points against $r$).

### STAB.4 🟡 Solving a Lyapunov equation
For $J = \begin{pmatrix}-1&1\\0&-1\end{pmatrix}$, solve $J^\top P + PJ = -I$ for a symmetric $P$, check that $P$ is positive definite, and write the resulting Lyapunov function. Then solve $\dot{\mathbf u} = J'\mathbf u$ for $J' = \begin{pmatrix}-1&4\\0&-1\end{pmatrix}$ from $(0, 1)$: does $\lVert\mathbf u\rVert$ decrease monotonically?

### STAB.5 🟡 Spiral or node
For the damped pendulum $\ddot\theta + \gamma\dot\theta + \sin\theta = 0$, for which $\gamma > 0$ is the bottom a stable spiral, and for which a stable node? What is the slowest decay rate as a function of $\gamma$, and which $\gamma$ maximises it? Compare with momentum tuning in <a href="/math/optimisation/momentum-and-adam/">momentum and Adam</a>.

### STAB.6 🟡 Ruling cycles out, and in
Show that $\dot x = y$, $\dot y = -x - (1 + x^2)y$ has no periodic orbits. Then take $\dot x = y$, $\dot y = -x + y(1 - x^2 - y^2)$. Show that its divergence takes both signs, compute $\dot E$ for $E = \frac12(x^2 + y^2)$, and use the annulus $\frac12 \le r \le 2$ with Poincaré–Bendixson to show there is a cycle. Can you find it exactly?

### STAB.7 🟣 The subcritical Hopf
For $\dot r = \mu r + r^3$, $\dot\theta = 1$, prove that for $\mu < 0$ the origin is stable and is surrounded by an *unstable* cycle at $r = \sqrt{-\mu}$, and that for $\mu > 0$ every trajectory with $r_0 > 0$ reaches $r = \infty$ in finite time. Why is this bifurcation more dangerous in practice than the supercritical one?

### STAB.8 🟣 Lotka–Volterra is stable but not asymptotically stable
For $\dot x = x(1 - y)$, $\dot y = y(x - 1)$ on $x, y > 0$, show that $V = H - H(1, 1)$ with $H = x - \log x + y - \log y$ is a Lyapunov function at $(1, 1)$, but not a strict one. Conclude that $(1, 1)$ is stable, and prove it is not asymptotically stable.

### STAB.9 🔁 Iterations as dynamical systems
Gradient descent on $f = \frac12\lambda x^2$ is the map $x \mapsto (1 - \eta\lambda)x$. Show that it is stable iff $0 < \eta\lambda < 2$, that it oscillates in sign iff $\eta\lambda > 1$, and that $\eta = 1/\lambda$ converges in one step. How does this match the "$\eta < 2/L$" rule from <a href="/math/optimisation/gd-rates/">GD rates</a>?

### STAB.10 🔁 Alternating updates on a bilinear game
Alternating gradient descent–ascent on $xy$ is $x' = x - \eta y$, $y' = y + \eta x'$. Write it as a linear map, compute its determinant and trace, and show its eigenvalues lie on the unit circle iff $\eta < 2$. What does that mean for the orbits? (The simulation finds radius $1.0234$ after 100 steps at $\eta = 0.1$.)

### STAB.11 🟡 Lorenz below and above $\rho = 1$
For the Lorenz system with $\sigma = 10$, $b = 8/3$, show that the origin is stable for $\rho < 1$ by computing its eigenvalues at $\rho = 0.5$. Show that $C_\pm = (\pm\sqrt{b(\rho - 1)}, \pm\sqrt{b(\rho - 1)}, \rho - 1)$ are fixed points for $\rho > 1$, and compute the divergence of the field.

### STAB.12 🔴 Van der Pol's amplitude by averaging
For small $\mu$, write $x = r\cos(t + \phi)$, $\dot x \approx -r\sin(t + \phi)$, with $r$ and $\phi$ slowly varying. Compute the energy $E = \frac12(x^2 + \dot x^2)$, show $\dot E = \mu(1 - x^2)\dot x^2$, average over one period, and find the amplitude at which the average vanishes. Is that cycle stable?

### STAB.13 🔴 A chaotic map with an exact exponent
For the logistic map $x_{k+1} = 4x_k(1 - x_k)$, the substitution $x = \sin^2(\pi\theta/2)$ turns it into the tent map $\theta \mapsto 1 - \lvert 1 - 2\theta\rvert$ on $[0, 1]$. Verify the substitution. Use it to show that the Lyapunov exponent, $\lim\frac1n\sum\log\lvert f'(x_k)\rvert$, equals $\log2$ for almost every start.

### STAB.14 💻 Measure a Lyapunov exponent
Estimate the largest Lyapunov exponent of the Lorenz system at $\rho = 28$ and at $\rho = 20$ by integrating two nearby trajectories with RK4 ($h = 0.005$). Renormalise their separation back to $10^{-9}$ every $0.1$ time units, and average the log growth over $t = 500$. Compare the $\rho = 20$ answer with the eigenvalues of the Jacobian at $C_+$.

---

## Solutions

**STAB.1** (i) Stable node ($\tau = -4$, $\Delta = 3$, eigenvalues $-1$ and $-3$). (ii) Unstable node ($\tau = 4$, $\Delta = 3$, eigenvalues $3$ and $1$). (iii) Centre (eigenvalues $\pm2i$). (iv) Unstable spiral (eigenvalues $1 \pm 4i$). (v) Saddle ($\Delta = -7$).

**STAB.2** The fixed points are $(0, 0)$ and $(\pm1, 0)$. $J = \begin{pmatrix}0&1\\1 - 3x^2&0\end{pmatrix}$. At $(0, 0)$, $\Delta = -1$: a saddle. At $(\pm1, 0)$, $J = \begin{pmatrix}0&1\\-2&0\end{pmatrix}$, a linear centre. The quantity $H = \frac12y^2 - \frac12x^2 + \frac14x^4$ has $\dot H = y\dot y + (x^3 - x)\dot x = y(x - x^3) + (x^3 - x)y = 0$. $H$ has strict local minima at $(\pm1, 0)$, so nearby level sets are closed curves: true centres. The saddle's stable and unstable manifolds form the figure-eight level set $H = 0$, which separates orbits circling one well from those circling both.

**STAB.3** For $r < 0$: $x = \pm\sqrt{-r}$. Since $f'(x) = 2x$, $-\sqrt{-r}$ is stable and $+\sqrt{-r}$ is unstable. For $r = 0$: one semi-stable point at 0. For $r > 0$: no fixed points, and every trajectory goes to $+\infty$. Two fixed points collide and annihilate. In the diagram, a parabola $x^2 = -r$ opens to the left, with a solid lower branch and a dashed upper one.

**STAB.4** With $P = \begin{pmatrix}p&q\\q&s\end{pmatrix}$, $J^\top P + PJ = \begin{pmatrix}-2p & p - 2q\\ p - 2q & 2q - 2s\end{pmatrix} = -I$, so $p = \frac12$, $q = \frac14$, $s = \frac34$. Then $\det P = \frac38 - \frac1{16} = \frac5{16} > 0$ and $p > 0$, so $P$ is positive definite and $V = \frac12u_1^2 + \frac12u_1u_2 + \frac34u_2^2$ is a strict Lyapunov function. For $J'$ from $(0, 1)$: $u_2 = e^{-t}$ and $u_1 = 4te^{-t}$, so $\lVert\mathbf u\rVert^2 = (1 + 16t^2)e^{-2t}$, with derivative $2e^{-2t}(16t - 1 - 16t^2)$. That is positive for $0.07 < t < 0.93$: the norm grows by about 50% before decaying. Stable non-normal systems can amplify transiently. A Lyapunov function built from $P$ still decreases, because it measures distance in a skewed norm.

**STAB.5** $\tau = -\gamma$ and $\Delta = 1$. A spiral iff $\gamma^2 < 4$, i.e. $\gamma < 2$; a node iff $\gamma > 2$. The slowest rate is $\gamma/2$ for $\gamma \le 2$ and $\frac{\gamma - \sqrt{\gamma^2 - 4}}2$ for $\gamma > 2$, which falls back towards 0 as $\gamma$ grows. It is maximised at critical damping, $\gamma = 2$, with rate 1. This is the same choice as tuning the heavy ball's friction to $2\sqrt\mu$.

**STAB.6** First system: $\nabla\cdot\mathbf f = -(1 + x^2) < 0$ everywhere, so by Bendixson there is no periodic orbit. Second system: $\nabla\cdot\mathbf f = 1 - x^2 - 3y^2$, positive near the origin and negative far out. $\dot E = xy + y(-x + y(1 - r^2)) = y^2(1 - r^2)$. On $r = \frac12$, $\dot E \ge 0$, and on $r = 2$, $\dot E \le 0$. Where $\dot E = 0$ on those circles ($y = 0$), $\dot y = -x \ne 0$, so trajectories immediately move into the annulus. The annulus is therefore forward-invariant. It contains no fixed point (the only one is the origin), so Poincaré–Bendixson gives a periodic orbit inside it. Exactly: on $r = 1$, $\dot E = 0$, so the unit circle is invariant. It is the orbit $x = \cos t$, $y = -\sin t$, and it attracts from both sides because $\dot E$ has sign $1 - r^2$.

**STAB.7** In 1D, $\dot r = r(\mu + r^2)$. For $\mu < 0$ the fixed points are $0$ (with $f'(0) = \mu < 0$, stable) and $\sqrt{-\mu}$ (with $f' = \mu + 3r^2 = -2\mu > 0$, unstable). Inside the cycle trajectories fall to 0, and outside they grow. For $\mu > 0$, $\dot r \ge r^3$, so $r^{-2}$ decreases at least at rate 2. It reaches 0 by time $r_0^{-2}/2$, and $r$ blows up by then. In practice the danger is that as $\mu$ creeps up to 0, the basin of the stable state, $r < \sqrt{-\mu}$, shrinks to nothing, and then the system jumps to a far-away state with no small oscillation beforehand as warning.

**STAB.8** $\dot H = 0$ (worked example (b)), so $\dot V = 0 \le 0$: $V$ is a Lyapunov function but not strict. $H$ is a sum of $u - \log u$ terms, each with a strict minimum at $u = 1$, so $V > 0$ except at $(1, 1)$. Theorem 3 gives stability. It is not asymptotically stable: a trajectory from any $\mathbf x_0 \ne (1, 1)$ keeps $V = V(\mathbf x_0) > 0$ forever, so it cannot approach $(1, 1)$, where $V = 0$.

**STAB.9** $\lvert1 - \eta\lambda\rvert < 1$ iff $0 < \eta\lambda < 2$. The factor is negative iff $\eta\lambda > 1$, so the iterate alternates in sign, which is the zigzag. With $\eta = 1/\lambda$ the factor is 0. For a quadratic with curvatures in $[\mu, L]$, every direction needs $\eta\lambda < 2$, and the binding constraint is $\lambda = L$: $\eta < 2/L$.

**STAB.10** $\begin{pmatrix}x'\\y'\end{pmatrix} = \begin{pmatrix}1&-\eta\\ \eta&1 - \eta^2\end{pmatrix}\begin{pmatrix}x\\y\end{pmatrix}$, with $\det = 1 - \eta^2 + \eta^2 = 1$ and $\operatorname{tr} = 2 - \eta^2$. The eigenvalues satisfy $\lambda^2 - (2 - \eta^2)\lambda + 1 = 0$. They are complex, with product 1 and hence modulus 1, iff $\lvert2 - \eta^2\rvert < 2$, that is $\eta < 2$. The map is then conjugate to a rotation. Orbits lie on ellipses, the level sets of a conserved quadratic form, so they stay bounded but never converge. The radius wobbles by $O(\eta)$ around 1, which is the simulation's $1.0234$.

**STAB.11** At the origin the $z$-equation decouples, with eigenvalue $-b$, and the $(x, y)$ block is $\begin{pmatrix}-10&10\\ \rho&-1\end{pmatrix}$. At $\rho = 0.5$: $\tau = -11$, $\Delta = 10 - 5 = 5$, eigenvalues $-0.475$ and $-10.525$, so the origin is stable. In general $\Delta = 10(1 - \rho)$, which changes sign at $\rho = 1$, and the origin becomes a saddle there (a pitchfork bifurcation). For $C_\pm$: $y = x$ from the first equation, then $xy = bz$ gives $x^2 = bz$, and the second gives $x(\rho - z) = x$, so $z = \rho - 1$ and $x = \pm\sqrt{b(\rho - 1)}$. The divergence is $-\sigma - 1 - b = -13.67$, constant.

**STAB.12** $\dot E = x\dot x + \dot x\ddot x = \dot x(x + \ddot x) = \dot x\cdot\mu(1 - x^2)\dot x$. With $x = r\cos\psi$ and $\dot x = -r\sin\psi$, the average of $\mu(1 - r^2\cos^2\psi)r^2\sin^2\psi$ over $\psi$ is $\mu r^2\big(\frac12 - \frac{r^2}8\big)$, using $\langle\sin^2\rangle = \frac12$ and $\langle\cos^2\sin^2\rangle = \frac18$. Since $E = r^2/2$, $\frac{d}{dt}\frac{r^2}{2} \approx \mu r^2(\frac12 - \frac{r^2}8)$. That is positive for $r < 2$ and negative for $r > 2$, so $r = 2$ is a stable cycle. The simulation's amplitude at $\mu = 0.1$ is $2.0001$.

**STAB.13** With $x = \sin^2(\pi\theta/2)$: $4x(1 - x) = 4\sin^2\cos^2 = \sin^2(\pi\theta)$. If $\theta \le \frac12$, this is $\sin^2(\pi\cdot2\theta/2)$, so $\theta' = 2\theta$. If $\theta > \frac12$, $\sin^2(\pi\theta) = \sin^2(\pi(1 - \theta))$, so $\theta' = 2 - 2\theta$. The tent map has slope $\pm2$ everywhere, so its exponent is $\log2$ for every orbit. A smooth change of variables changes the sum $\sum\log\lvert f'\rvert$ only by a telescoping boundary term, which vanishes after dividing by $n$ when the orbit does not spend too long near the endpoints. That holds for almost every start, since the tent map preserves Lebesgue measure and is ergodic. A direct average over $10^6$ iterates gives $0.69315$.

**STAB.14** With $h = 0.005$, renormalising every 20 steps over $t = 500$:

```
rho = 28: largest exponent 0.897      (0.902 over t = 1000; literature 0.906)
rho = 20: largest exponent -0.156     eigenvalues at C+: -13.36, -0.155 ± 8.71i
```

At $\rho = 20$, $C_\pm$ are stable spirals, since $\rho < \rho_H = 24.74$. The trajectory converges to one of them, and the exponent is the real part of the slowest eigenvalue pair. At $\rho = 28$ it is positive: chaos.
