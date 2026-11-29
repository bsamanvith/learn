# Stability and phase portraits

The tour drew pictures. This text proves what the pictures claim:

- **Linear stability.** Negative eigenvalues of the Jacobian make a fixed point stable. The proof uses a quadratic Lyapunov function built from the Lyapunov matrix equation.
- **Lyapunov's method and LaSalle's principle.** These handle the cases linearisation misses, such as a pendulum with friction.
- **No cycles in gradient systems.** Gradient systems cannot oscillate, while games can.
- **Planar results.** Bendixson's criterion rules out cycles in a region, and Poincaré–Bendixson says what is left. The Hopf normal form is solved exactly.
- **Lorenz and games.** We measure the Lorenz system's chaos, and analyse the discrete gradient descent–ascent maps that spiral out of a game's equilibrium.

Every number is checked by [`sims/stability.py`](/math/ode/stability-and-phase-portraits/sims/stability/).

Notation: $\dot{\mathbf x} = \mathbf f(\mathbf x)$ is autonomous with $\mathbf f \in C^1$, and its flow is $\varphi_t$ (<Ref to="math/ode/odes-and-flows">ODEs and flows</Ref>). A fixed point has $\mathbf f(\mathbf x^*) = 0$, and $J = D\mathbf f(\mathbf x^*)$ is its Jacobian (<Ref to="math/calculus/jacobians-and-hessians">Jacobians and Hessians</Ref>). For a $2\times2$ matrix, $\tau = \operatorname{tr}J$ and $\Delta = \det J$.

## 1. Hook: reading the future from one matrix

Training dynamics, ecosystems, circuits and orbits are all ODEs that nobody can solve in closed form. Yet the important questions have answers. Does it settle? Where? Does it oscillate? How fast does a small error grow? Poincaré's insight was that these are questions about the *shape* of the flow, and that the shape is pinned down by a few special places: the fixed points, the closed orbits, and the trajectories that connect them. Near a fixed point everything is linear, so eigenvalues answer the local questions. A single function that decreases along the flow answers the global ones.

## 2. Intuition: sinks, saddles and whirlpools

Think of the flow as water on a landscape. At a sink, water from all around drains in. At a source, it all flows out. At a saddle, water comes in along one direction and leaves along another, like a mountain pass. A spiral is a whirlpool, either draining or flinging outward. A centre is a whirlpool in perfect balance, and so fragile that any friction or forcing tips it one way or the other.

Linearisation reads off which one you have from the Jacobian's eigenvalues. Real negative eigenvalues mean straight-in decay. A complex pair means rotation, with the real part deciding whether the spiral goes in or out. Mixed signs mean a pass. In two dimensions the trace and determinant are enough to tell these apart.

## 3. Definition

**Stability.** $\mathbf x^*$ is (Lyapunov) **stable** if for every $\varepsilon > 0$ there is $\delta > 0$ such that $\lVert\mathbf x_0 - \mathbf x^*\rVert < \delta$ implies $\lVert\varphi_t(\mathbf x_0) - \mathbf x^*\rVert < \varepsilon$ for all $t \ge 0$. It is **asymptotically stable** if, in addition, $\varphi_t(\mathbf x_0) \to \mathbf x^*$ for all $\mathbf x_0$ close enough. It is **unstable** if it is not stable.

**Hyperbolic fixed point.** No eigenvalue of $J$ has zero real part.

**Lyapunov function.** A $C^1$ function $V$ on a neighbourhood $U$ of $\mathbf x^*$ with $V(\mathbf x^*) = 0$, $V > 0$ elsewhere in $U$, and $\dot V := \nabla V\cdot\mathbf f \le 0$ on $U$. It is **strict** if $\dot V < 0$ on $U \setminus \{\mathbf x^*\}$.

**Limit cycle.** A periodic orbit with no other periodic orbits in some neighbourhood of it.

**Lyapunov exponent.** $\lambda_1 = \lim_{t\to\infty}\frac1t\log\frac{\lVert D\varphi_t(\mathbf x_0)\mathbf v\rVert}{\lVert\mathbf v\rVert}$ for a generic vector $\mathbf v$: the long-run exponential rate at which nearby trajectories separate.

## 4. Worked examples

### (a) The damped pendulum

$\dot\theta = \omega$, $\dot\omega = -\sin\theta - \gamma\omega$, with $\gamma = 0.5$. The fixed points are $(k\pi, 0)$, and $J = \begin{pmatrix}0 & 1\\ -\cos k\pi & -\gamma\end{pmatrix}$.

- **At $\theta = 0$:** $\tau = -0.5$, $\Delta = 1$, $\tau^2 < 4\Delta$. The eigenvalues are $-0.25 \pm 0.9682i$, a stable spiral.
- **At $\theta = \pi$:** $\Delta = -1$. The eigenvalues are $0.7808$ and $-1.2808$, a saddle.

From $\theta = \pi - 10^{-9}$ at rest, the linearisation predicts a deviation of $c_1e^{0.7808t}$ with $c_1 = 0.621\times10^{-9}$, which is the unstable eigenvector's share of the nudge. That deviation reaches 1 at $t = 27.15$; the simulation gives $27.19$.

### (b) A predator–prey centre

Lotka–Volterra: $\dot x = x(1 - y)$, $\dot y = y(x - 1)$ on $x, y > 0$. The fixed point $(1, 1)$ has $J = \begin{pmatrix}0 & -1\\ 1 & 0\end{pmatrix}$, a linear centre, so linearisation is inconclusive. A conserved quantity settles it. With $H = x - \log x + y - \log y$, we get $\dot H = (1 - \frac1x)x(1 - y) + (1 - \frac1y)y(x - 1) = (x - 1)(1 - y) + (y - 1)(x - 1) = 0$. So orbits are level sets of $H$, which are closed curves around $(1, 1)$, its strict minimum. The nonlinear system really is a centre, a family of closed orbits rather than a limit cycle.

### (c) A game: min over $x$, max over $y$ of $xy$

The equilibrium is $(0, 0)$. Gradient descent on $x$ and ascent on $y$ give the flow $\dot x = -y$, $\dot y = x$, a centre. With step $\eta$, **simultaneous** updates multiply by $\begin{pmatrix}1 & -\eta\\ \eta & 1\end{pmatrix}$, whose eigenvalues $1 \pm i\eta$ have modulus $\sqrt{1 + \eta^2} > 1$. Over 100 steps with $\eta = 0.1$ the radius grows by $1.01^{50} = 1.6446$. **Alternating** updates (update $x$, then use the new $x$ for $y$) give determinant 1 and stay bounded, at radius $1.0234$. **Extragradient** takes a trial step and then uses the gradient there. Its modulus is $\sqrt{1 - \eta^2 + \eta^4}$ per step, so it converges, to radius $0.6081$. This is the simplest model of why GAN training oscillates. The fix, as with Euler on a centre in <a href="/math/ode/odes-and-flows/">ODEs and flows</a>, is a better discretisation.

### (d) The Lorenz system

With $\sigma = 10$, $\rho = 28$, $b = 8/3$:

- **Origin:** eigenvalues $-22.83$, $11.83$ and $-2.67$, a saddle with one unstable direction.
- **$C_\pm = (\pm8.485, \pm8.485, 27)$:** eigenvalues $-13.85$ and $0.094 \pm 10.19i$. Each is a saddle-focus, spiralling out slowly in a plane while attracting along a line.

Both $C_\pm$ lost stability at $\rho_H = \sigma(\sigma + b + 3)/(\sigma - b - 1) = 24.74$. The divergence is $-(\sigma + 1 + b) = -13.67$ everywhere, so volumes shrink like $e^{-13.67t}$ (Liouville), and the attractor has zero volume. The largest Lyapunov exponent, estimated by renormalising a nearby trajectory every $0.1$ time units for $t = 1000$, is $0.902$ (literature value $0.906$). Two starts $10^{-9}$ apart differ by order 1 at $t = 32.6$. The estimate $\ln10^9/0.906 = 22.9$ is too early because the initial separation takes a while to line up with the most unstable direction.

## 5. Faded example

Classify the fixed points of $\dot x = x - x^3$, $\dot y = -y$, and sketch the portrait.

1. The fixed points are where $x - x^3 = 0$ and $y = 0$: ___ .
2. $J = \begin{pmatrix}1 - 3x^2 & 0\\ 0 & -1\end{pmatrix}$. At $(0, 0)$, $J = $ ___ , a ___ . At $(\pm1, 0)$, $J = $ ___ , a ___ .
3. A Lyapunov function for $(1, 0)$ on $x > 0$: try $V = $ ___ , with $\dot V = $ ___ .

<details><summary>Answers</summary>

1. $(0, 0)$, $(1, 0)$ and $(-1, 0)$.
2. $\operatorname{diag}(1, -1)$, a saddle. $\operatorname{diag}(-2, -1)$, a stable node, at both $(1, 0)$ and $(-1, 0)$. The $y$-axis is the stable manifold of the saddle, and it separates the two basins.
3. $\dot x$ is minus the derivative of $W(x) = \frac14x^4 - \frac12x^2$, so try $V = W(x) - W(1) + \frac12y^2 = \frac14(x^2 - 1)^2 + \frac12y^2$. Then $\dot V = W'(x)\dot x + y\dot y = -(x - x^3)^2 - y^2 \le 0$, with equality only at fixed points. The system is a gradient flow, so its potential is a Lyapunov function.
</details>

## 6. Quick checks

<details><summary>$J$ has eigenvalues $0.2 \pm 3i$. What does the portrait look like nearby?</summary>

An unstable spiral, turning at angular speed 3 with radius growing like $e^{0.2t}$.
</details>

<details><summary>Can a one-dimensional autonomous ODE $\dot x = f(x)$ oscillate?</summary>

No. Trajectories are monotone between fixed points, since $f$ can't change sign without crossing a zero. Oscillation needs at least two dimensions, and chaos at least three.
</details>

<details><summary>Why is a linear centre "not robust"?</summary>

$\tau = 0$ is a single line in the trace–determinant plane. Any perturbation of the Jacobian generically moves $\tau$ off zero, giving a spiral one way or the other.
</details>

## 7. Theory

### Linear stability

**Theorem 1 (linearised stability).** If every eigenvalue of $J$ has negative real part, $\mathbf x^*$ is asymptotically stable, and nearby trajectories converge exponentially. If some eigenvalue has positive real part, $\mathbf x^*$ is unstable.

*Proof of the first part.* Let $\mathbf u = \mathbf x - \mathbf x^*$, so $\dot{\mathbf u} = J\mathbf u + \mathbf r(\mathbf u)$ with $\lVert\mathbf r(\mathbf u)\rVert = o(\lVert\mathbf u\rVert)$. Because every eigenvalue of $J$ has negative real part, $\lVert e^{Jt}\rVert \le Ce^{-\alpha t}$ for some $\alpha > 0$. So the matrix $P = \int_0^\infty e^{J^\top t}e^{Jt}\,dt$ exists. It is symmetric and positive definite, and it solves the **Lyapunov equation** $J^\top P + PJ = -I$ (differentiate $e^{J^\top t}e^{Jt}$ and integrate from 0 to $\infty$). Take $V(\mathbf u) = \mathbf u^\top P\mathbf u$. Then

$$
\dot V = \mathbf u^\top(J^\top P + PJ)\mathbf u + 2\mathbf u^\top P\mathbf r(\mathbf u) = -\lVert\mathbf u\rVert^2 + o(\lVert\mathbf u\rVert^2).
$$

Choose $\delta$ so that the $o$ term is at most $\frac12\lVert\mathbf u\rVert^2$ when $\lVert\mathbf u\rVert < \delta$. There, $\dot V \le -\frac12\lVert\mathbf u\rVert^2 \le -\frac1{2\lambda_{\max}(P)}V$. Any sublevel set $\{V < c\}$ inside that ball is invariant, and on it $V$ decays like $e^{-t/(2\lambda_{\max}(P))}$. So $\lVert\mathbf u\rVert^2 \le V/\lambda_{\min}(P)$ decays exponentially. $\square$

The instability half uses a similar quadratic form built on the unstable eigenspace (Hirsch, Smale and Devaney, ch. 8).

**Theorem 2 (Hartman–Grobman; stated).** If $\mathbf x^*$ is hyperbolic, there are neighbourhoods $U \ni \mathbf x^*$ and $V \ni 0$ and a homeomorphism $h: U \to V$ such that $h(\varphi_t(\mathbf x)) = e^{Jt}h(\mathbf x)$ whenever both sides stay in the neighbourhoods. The map $h$ is generally only continuous, so it can bend a node's straight lines into curves, but it cannot turn a spiral into a centre.

The hyperbolicity assumption matters. $\dot x = \pm x^3$ has $J = 0$ at the origin, so linearisation sees nothing. Yet the origin is stable for the minus sign and unstable for the plus sign.

### Lyapunov's direct method and LaSalle

**Theorem 3 (Lyapunov).** If $V$ is a Lyapunov function at $\mathbf x^*$, then $\mathbf x^*$ is stable. If $V$ is strict, then $\mathbf x^*$ is asymptotically stable.

*Proof.* Stability: given $\varepsilon$ with the closed $\varepsilon$-ball inside $U$, let $m = \min_{\lVert\mathbf u\rVert = \varepsilon}V > 0$. By continuity there is $\delta < \varepsilon$ with $V < m$ on the $\delta$-ball. A trajectory starting there has $V(\varphi_t) \le V(\mathbf x_0) < m$ for all $t$, so it can never reach the sphere where $V \ge m$.

Asymptotic stability: $V(\varphi_t)$ decreases and is bounded below, so it tends to some $c \ge 0$. If $c > 0$, the trajectory stays in the compact set $\{c \le V \le V(\mathbf x_0)\}$ inside the $\varepsilon$-ball, which avoids $\mathbf x^*$. There $\dot V \le -\kappa < 0$, so $V$ would go to $-\infty$, a contradiction. So $V \to 0$, and $\varphi_t \to \mathbf x^*$. $\square$

**Theorem 4 (LaSalle's invariance principle; stated).** Let $K$ be compact and forward-invariant, and let $\dot V \le 0$ on $K$. Then every trajectory starting in $K$ approaches the largest invariant subset of $\{\mathbf x \in K: \dot V(\mathbf x) = 0\}$.

The pendulum's energy is not strict: $\dot E = -\gamma\omega^2$ vanishes on the whole axis $\omega = 0$. But a trajectory that stays on that axis must have $\dot\omega = -\sin\theta = 0$, so the only invariant subsets are the fixed points. LaSalle then gives convergence to a fixed point from every start. The simulation shows $E$ falling from $1.80$ to $7.4\times10^{-7}$ by $t = 30$, with no step at which it rises (the largest change is $-1.1\times10^{-12}$).

**Gradient systems.** For $\dot{\mathbf x} = -\nabla\mathcal L(\mathbf x)$:

- $\dot{\mathcal L} = -\lVert\nabla\mathcal L\rVert^2$, so $\mathcal L$ is a Lyapunov function at every strict local minimum.
- There are no periodic orbits, because $\mathcal L$ would have to return to its starting value while strictly decreasing.
- The Jacobian $-\nabla^2\mathcal L$ is symmetric, so its eigenvalues are real, and there are no spirals.

Saddles of $\mathcal L$ are saddles of the flow, and their stable manifolds have measure zero. This is the continuous version of the result in <a href="/math/optimisation/gd-rates/">GD rates</a> that gradient descent almost surely avoids strict saddles. Games, momentum and other non-gradient dynamics lose all three properties.

### Planar dynamics

**Theorem 5 (Bendixson–Dulac).** If $\mathbf f$ is $C^1$ on a simply connected region $R \subset \mathbb R^2$, and $\nabla\cdot(\rho\mathbf f)$ has one strict sign on $R$ for some $C^1$ function $\rho > 0$, then $R$ contains no periodic orbit.

*Proof.* Suppose a periodic orbit $\Gamma \subset R$ bounds a region $A$, which lies in $R$ because $R$ is simply connected. By the divergence theorem, $\iint_A\nabla\cdot(\rho\mathbf f) = \oint_\Gamma\rho\,\mathbf f\cdot\mathbf n\,ds$. The right side is zero, because $\mathbf f$ is tangent to $\Gamma$. The left side is nonzero by the sign assumption. $\square$

For Van der Pol, $\nabla\cdot\mathbf f = \mu(1 - x^2)$ changes sign at $\lvert x\rvert = 1$. So Bendixson cannot exclude a cycle, and any cycle must cross the strip $\lvert x\rvert < 1$, where energy is pumped in, and go outside it, where energy is drained.

**Theorem 6 (Poincaré–Bendixson; stated).** In the plane, if a forward trajectory stays in a compact set containing no fixed points, it approaches a periodic orbit.

For the Hopf normal form, polar coordinates make everything explicit. In $\dot r = \mu r - r^3$, $\dot\theta = 1$, the radius obeys a one-dimensional ODE with fixed points $r = 0$ and $r = \sqrt\mu$ (for $\mu > 0$). Since $\frac{d}{dr}(\mu r - r^3) = \mu - 3r^2$ is $-2\mu < 0$ at $\sqrt\mu$, the circle $r = \sqrt\mu$ is an attracting limit cycle. The simulation settles to radius $0.2000$, $0.5000$ and $1.0000$ for $\mu = 0.04$, $0.25$ and $1$. The general **Hopf theorem** says that whenever a complex pair crosses the imaginary axis with nonzero speed, and a certain cubic coefficient is nonzero, the system near the bifurcation is equivalent to this normal form (possibly with the sign of $r^3$ flipped, the subcritical case, where an unstable cycle shrinks onto the point instead).

Van der Pol shows a Hopf bifurcation at $\mu = 0$. Its cycle has amplitude $2.0001$ and period $6.287$ at $\mu = 0.1$ (averaging predicts $2$ and $2\pi$), and $2.0086$ and $6.663$ at $\mu = 1$. At $\mu = 5$ the period is $11.61$. The relaxation estimate $(3 - 2\ln2)\mu = 8.07$ is only the leading term; adding the next correction, $7.014\mu^{-1/3}$, gives $12.2$.

### Going deeper: maps, games and chaos

A discrete iteration $\mathbf x_{k+1} = \mathbf g(\mathbf x_k)$ has a stable fixed point when every eigenvalue of $D\mathbf g$ lies *inside the unit circle*. For a step method on an ODE, $\mathbf g = \mathbf x + \eta\mathbf f + O(\eta^2)$, so $D\mathbf g = I + \eta J + O(\eta^2)$. A stable continuous eigenvalue $\lambda$ with $\operatorname{Re}\lambda < 0$ maps to $1 + \eta\lambda$. That is inside the circle for small $\eta$, but only if $\operatorname{Re}\lambda < 0$ strictly. A purely imaginary $\lambda = \pm i$, a centre, maps to $1 \pm i\eta$, *outside* the circle for every $\eta > 0$. That is the whole story of simultaneous gradient descent–ascent on bilinear games. Extragradient uses $\mathbf g(\mathbf x) = \mathbf x + \eta\mathbf f(\mathbf x + \eta\mathbf f(\mathbf x))$, so $D\mathbf g = I + \eta J + \eta^2J^2$. That maps $\pm i$ to $1 - \eta^2 \pm i\eta$, with modulus squared $1 - \eta^2 + \eta^4 < 1$ for small $\eta$. Example (c) checks both.

**Chaos.** A bounded trajectory with a positive Lyapunov exponent is called chaotic. Lorenz's system is the standard example. The existence of its strange attractor, with the properties seen in simulation, was only proved in 2002, by a computer-assisted proof (Tucker). In practice, the exponent sets a **predictability horizon**: an initial error $\varepsilon$ reaches order 1 after about $\ln(1/\varepsilon)/\lambda_1$, so each extra digit of accuracy buys a constant $\ln10/\lambda_1 \approx 2.5$ time units.

## 8. Pitfalls

- **Trusting linearisation at a non-hyperbolic point.** If an eigenvalue has zero real part (a centre, or $J$ singular), the nonlinear terms decide. Use a Lyapunov function or a conserved quantity.
- **Stable is not the same as attracting.** A centre is stable but not asymptotically stable. Conversely, there are flows in which every trajectory returns to the fixed point but only after long excursions, so the point is attracting but not stable.
- **A Lyapunov function proves stability, but failing to find one proves nothing.** Lyapunov functions are found, not computed; energy, the loss, or a quadratic $\mathbf u^\top P\mathbf u$ are the usual first guesses.
- **The discretisation can change the verdict.** An ODE's stable spiral can become an unstable map if the step is too large, and its centre always does under explicit Euler. Analyse the iteration you actually run.
- **Local versus global.** Linearisation says what happens near $\mathbf x^*$, and nothing about the size of its basin of attraction. The pendulum's bottom attracts almost everything, but only because LaSalle and energy work globally.

## 9. Simulation

[`sims/stability.py`](/math/ode/stability-and-phase-portraits/sims/stability/) checks the following:

- the pendulum: its linearisations, the time to fall from near upright, and energy decay;
- Van der Pol's cycle amplitude and period at four values of $\mu$;
- the Hopf normal form's radius $\sqrt\mu$;
- the three discrete game dynamics;
- the Lorenz system: its fixed points, its Hopf threshold, its largest Lyapunov exponent, and the separation of two nearby starts.

## 12. Connections

- **← <Ref to="math/ode/odes-and-flows">ODEs and flows</Ref>:** linear systems and their eigenvalue classes, Liouville's formula for volume, and Euler's outward drift on a centre.
- **← <Ref to="math/calculus/jacobians-and-hessians">Jacobians and Hessians</Ref>:** linearisation, and the symmetric Jacobian of a gradient flow.
- **→ <Ref to="ml/generative/gans">GANs</Ref>:** the min–max game whose equilibrium simultaneous updates circle and miss.
- **→ <a href="/math/optimisation/momentum-and-adam/">momentum</a>:** the heavy ball is a damped oscillator, and its tuning is a choice of where the eigenvalues sit.
- **→ <a href="/math/ode/sdes-and-ito/">SDEs</a> and <a href="/math/ode/fokker-planck/">Fokker–Planck</a>:** add noise and fixed points become stationary distributions, while barriers set escape times.

## Further reading

- Strogatz, *Nonlinear Dynamics and Chaos*, ch. 5–9: phase planes, limit cycles, Hopf bifurcations and the Lorenz equations, with pictures on every page.
- Hirsch, Smale and Devaney, *Differential Equations, Dynamical Systems, and an Introduction to Chaos*, ch. 8–10 and 14: the theorems, proved.
- Mescheder, Geiger and Nowozin, "Which Training Methods for GANs do actually Converge?" (2018): eigenvalue analysis of GAN training dynamics.
