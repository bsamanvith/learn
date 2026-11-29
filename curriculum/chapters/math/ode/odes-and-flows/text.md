# Ordinary differential equations and flows

The tour followed arrows. This text proves that following them is well defined (Picard–Lindelöf, by a
contraction mapping), that nearby paths separate at most exponentially (Grönwall), solves linear systems
with the matrix exponential, and then studies the flow map: its group property, how it changes volume
(Liouville's formula), and how it transports a density (the continuity equation). It ends with the error
analysis of Euler's method and a look at stiffness. Every number is recomputed by
[`sims/odes_flows.py`](/math/ode/odes-and-flows/sims/odes_flows/).

Notation: $\mathbf x \in \mathbb R^d$, $\mathbf f : \mathbb R^d\times\mathbb R \to \mathbb R^d$, $\dot{\mathbf x} = d\mathbf x/dt$. $D\mathbf f$ is the Jacobian of $\mathbf f$ in $\mathbf x$,
and $\nabla\cdot\mathbf f = \operatorname{tr}D\mathbf f = \sum_i\partial f_i/\partial x_i$ its divergence.

## 1. Hook: a map from noise to data

A modern image generator can be built like this: start with a point drawn from a standard Gaussian in a
million dimensions, then follow a learned velocity field for one unit of time. Where you end up is an image.
Run it backwards from an image and you get back the noise that produced it, exactly. This only works if
"follow the field" defines a map that is single-valued, invertible and smooth, and computing likelihoods
needs to know how that map stretches volume. Those are precisely the questions an ODE course answers, and
none of them needs anything about images.

## 2. Intuition: local rules, global paths

An ODE gives a *local* rule: wherever you are, here is your velocity. A solution is a *global* object, a whole
path. Euler's method bridges the two in the most naive way: take a small step along the arrow, look again,
repeat. If the arrows change smoothly, shrinking the step makes the polygon converge to one curve.

Two things can go wrong. If the arrows change abruptly near some point, as $\sqrt{\lvert x\rvert}$ does at 0, the
polygon's limit may depend on tiny choices, and several paths can leave the same point. And if the arrows grow
faster than the distance travelled, as $x^2$ does, the path can reach infinity in finite time. A Lipschitz
condition rules out the first everywhere and the second locally.

The flow map adds one more idea: move all points at once. A small blob of starting points becomes a small
blob of end points, stretched in some directions and squeezed in others. The divergence of $\mathbf f$ is the
rate at which volume grows. Conservation of probability then says density must fall where volume grows.

## 3. Definition

**Initial value problem.** Given $\mathbf f$ and $\mathbf x_0$, a *solution* on an interval $I \ni 0$ is a differentiable
$\mathbf x : I \to \mathbb R^d$ with $\mathbf x(0) = \mathbf x_0$ and $\dot{\mathbf x}(t) = \mathbf f(\mathbf x(t), t)$ for all $t \in I$. Integrating, this is equivalent (for continuous $\mathbf f$) to
the **integral equation** $\mathbf x(t) = \mathbf x_0 + \int_0^t\mathbf f(\mathbf x(s), s)\,ds$.

**Lipschitz.** $\mathbf f$ is $L$-Lipschitz in $\mathbf x$ on a set $U$ if $\lVert\mathbf f(\mathbf x, t) - \mathbf f(\mathbf y, t)\rVert \le L\lVert\mathbf x - \mathbf y\rVert$ for $\mathbf x, \mathbf y \in U$. Any $C^1$ function
is Lipschitz on every bounded convex set, with $L = \sup\lVert D\mathbf f\rVert$ there (by the mean value inequality).

**Flow.** For an autonomous field ($\mathbf f$ independent of $t$) whose solutions exist for all time, the *flow* is
$\varphi_t(\mathbf x_0) = \mathbf x(t)$, the solution from $\mathbf x_0$ evaluated at $t$.

**Matrix exponential.** $e^{M} = \sum_{k\ge0}M^k/k!$, which converges absolutely for every square matrix since $\lVert M^k\rVert \le \lVert M\rVert^k$.

## 4. Worked examples

### (a) The stable spiral

$A = \begin{pmatrix}-0.25 & 1\\ -1 & -0.25\end{pmatrix}$ has eigenvalues $-0.25 \pm i$. Writing $A = -0.25I + J$ with $J = \begin{pmatrix}0&1\\-1&0\end{pmatrix}$, and since
$I$ commutes with $J$ and $e^{Jt}$ is the rotation by $-t$,

$$
e^{At} = e^{-0.25t}\begin{pmatrix}\cos t & \sin t\\ -\sin t & \cos t\end{pmatrix}.
$$

From $\mathbf x_0 = (2.2, 0.4)$ at $t = 6$: $\mathbf x(6) = (0.4464, 0.2229)$, matching RK4, and $\lVert\mathbf x(6)\rVert/\lVert\mathbf x_0\rVert = e^{-1.5} = 0.2231$.

### (b) Euler's error, and RK4's

On $\dot x = x$, $x(0) = 1$, Euler gives $x_n = (1 + h)^n$, so at $T = 1$ it returns $(1 + h)^{1/h}$ instead of $e$. With $h = 0.1, 0.05, 0.025$ the
errors are $0.1245, 0.0650, 0.0332$: halving $h$ halves the error. The leading term is $eh/2 = 0.136$ at $h = 0.1$, since
$\log(1 + h)^{1/h} = 1 - h/2 + O(h^2)$. RK4's errors are $2.08\times10^{-6}, 1.36\times10^{-7}, 8.67\times10^{-9}$: each halving divides by about 16, as order 4 predicts.

### (c) Volume change on a nonlinear flow

The Van der Pol field $\dot x = y$, $\dot y = (1 - x^2)y - x$ has divergence $1 - x^2$. Starting at $(0.5, 0)$ and flowing to $t = 3$, the
finite-difference Jacobian of $\varphi_3$ has determinant $2.787$, and integrating $1 - x(t)^2$ along the path gives $\exp\int_0^3(1 - x^2)\,dt = 2.787$.
Liouville's formula (Theorem 5) predicts exactly this.

### (d) A Gaussian carried by a linear flow

Push $\mathcal N(\boldsymbol\mu_0, \Sigma_0)$ through $\varphi_T = e^{AT}$: the result is $\mathcal N(e^{AT}\boldsymbol\mu_0, e^{AT}\Sigma_0e^{A^\top T})$. For the spiral with
$\boldsymbol\mu_0 = (1, 0)$, $\Sigma_0 = \operatorname{diag}(0.3, 0.1)$, $T = 2$, follow the point $\mathbf x_0 = (1.3, -0.2)$. Its log-density at time $T$ is $0.565402$ by the
Gaussian formula, and $\log p_0(\mathbf x_0) - \int_0^T\nabla\cdot\mathbf f\,dt = \log p_0(\mathbf x_0) + 0.5\cdot2$ gives the same $0.565402$. This is the
"instantaneous change of variables" of continuous normalising flows, checked on a case with a closed form.

## 5. Faded example

Solve $\dot{\mathbf x} = A\mathbf x$ with $A = \begin{pmatrix}1 & 2\\ 2 & 1\end{pmatrix}$ from $\mathbf x_0 = (1, 0)$.

1. Eigenvalues ___ and ___ , with eigenvectors ___ and ___ .
2. $\mathbf x_0 = c_1\mathbf v_1 + c_2\mathbf v_2$ with $c_1 = $ ___ , $c_2 = $ ___ .
3. $\mathbf x(t) = $ ___ . The origin is a ___ . Area grows at rate $\operatorname{tr}A = $ ___ .

<details><summary>Answers</summary>

1. $3$ with $(1, 1)$, and $-1$ with $(1, -1)$. 2. $c_1 = c_2 = \frac12$. 3. $\mathbf x(t) = \frac12e^{3t}(1, 1) + \frac12e^{-t}(1, -1)$. A saddle.
$\operatorname{tr}A = 2$, so areas are multiplied by $e^{2t}$, which is also $e^{3t}e^{-t}$, the product of the eigen-stretches.
</details>

## 6. Quick checks

<details><summary>Rewrite $\ddot\theta + \sin\theta = 0$ as a first-order system.</summary>

$\dot\theta = \omega$, $\dot\omega = -\sin\theta$.
</details>

<details><summary>Why does $\dot x = \sqrt{\lvert x\rvert}$ fail uniqueness but $\dot x = \lvert x\rvert$ doesn't?</summary>

$\lvert x\rvert$ is Lipschitz (constant 1); $\sqrt{\lvert x\rvert}$ has unbounded slope at 0, so no Lipschitz constant exists there.
</details>

<details><summary>What is $\frac{d}{dt}\log\det D\varphi_t(\mathbf x_0)$?</summary>

$\nabla\cdot\mathbf f(\varphi_t(\mathbf x_0))$, the divergence along the path.
</details>

## 7. Theory

### Existence and uniqueness

**Banach fixed-point theorem.** If $(X, \rho)$ is a complete metric space and $T : X \to X$ satisfies $\rho(T\mathbf u, T\mathbf v) \le q\,\rho(\mathbf u, \mathbf v)$ with $q < 1$,
then $T$ has exactly one fixed point, and the iterates $T^n\mathbf u_0$ converge to it from any start. (Proof: the iterates form a Cauchy sequence,
since $\rho(T^{n+1}\mathbf u_0, T^n\mathbf u_0) \le q^n\rho(T\mathbf u_0, \mathbf u_0)$ is summable; the limit is fixed by continuity; two fixed points would satisfy
$\rho \le q\rho$, so coincide.)

**Theorem 1 (Picard–Lindelöf).** Let $\mathbf f$ be continuous on $Q = \{\lVert\mathbf x - \mathbf x_0\rVert \le r\}\times[0, a]$, bounded there by $M$, and $L$-Lipschitz in $\mathbf x$.
Then for $\tau = \min(a, r/M, 1/2L)$ the initial value problem has exactly one solution on $[0, \tau]$.

*Proof.* Let $X$ be the continuous functions $\mathbf u : [0, \tau] \to \mathbb R^d$ with $\lVert\mathbf u(t) - \mathbf x_0\rVert \le r$, with the sup metric; it is complete (a uniform
limit of continuous functions is continuous). Define the **Picard map** $(T\mathbf u)(t) = \mathbf x_0 + \int_0^t\mathbf f(\mathbf u(s), s)\,ds$.

*$T$ maps $X$ to $X$:* $T\mathbf u$ is continuous, and $\lVert(T\mathbf u)(t) - \mathbf x_0\rVert \le Mt \le M\tau \le r$.

*$T$ is a contraction:* $\lVert(T\mathbf u)(t) - (T\mathbf v)(t)\rVert \le \int_0^t L\lVert\mathbf u(s) - \mathbf v(s)\rVert\,ds \le L\tau\sup\lVert\mathbf u - \mathbf v\rVert \le \frac12\sup\lVert\mathbf u - \mathbf v\rVert$.

So $T$ has a unique fixed point in $X$, which is a solution of the integral equation, hence of the ODE (the integrand is continuous,
so the fundamental theorem of calculus applies). Any solution on $[0, \tau]$ stays in the ball (it moves at speed $\le M$), so lies in $X$, so is that
fixed point. $\square$

The iterates are constructive. For $\dot x = x$, $x_0 = 1$: $T^k1 = \sum_{j\le k}t^j/j!$, the Taylor polynomials of $e^t$. At $t = 1$ they are
$1, 2, 2.5, 2.667, 2.708, 2.717, \dots \to e$.

**Lemma 2 (Grönwall).** If $u$ is continuous, non-negative and $u(t) \le c + L\int_0^tu(s)\,ds$ on $[0, T]$, then $u(t) \le ce^{Lt}$.

*Proof.* Let $U(t) = c + L\int_0^tu$. Then $U' = Lu \le LU$, so $(e^{-Lt}U)' \le 0$, so $e^{-Lt}U(t) \le U(0) = c$, and $u \le U \le ce^{Lt}$. $\square$

**Theorem 3 (continuous dependence).** If $\mathbf f$ is $L$-Lipschitz in $\mathbf x$ and $\mathbf x, \mathbf y$ are solutions with starts $\mathbf x_0, \mathbf y_0$, then
$\lVert\mathbf x(t) - \mathbf y(t)\rVert \le e^{Lt}\lVert\mathbf x_0 - \mathbf y_0\rVert$. In particular, equal starts give equal solutions: global uniqueness.

*Proof.* Subtract the integral equations: $\lVert\mathbf x(t) - \mathbf y(t)\rVert \le \lVert\mathbf x_0 - \mathbf y_0\rVert + L\int_0^t\lVert\mathbf x - \mathbf y\rVert$. Apply Grönwall. $\square$

For the spiral ($L = \lVert A\rVert_2 = 1.03$) the bound at $t = 4$ for a start perturbed by $10^{-3}$ is $6.2\times10^{-2}$; the true separation is
$3.7\times10^{-4}$, because the spiral contracts. Grönwall is a worst case: it can't see that the field is pulling paths together.

**How long do solutions live?** If $\mathbf f$ is globally Lipschitz, solutions exist for all $t$: the step $\tau$ in Theorem 1 can be chosen
independent of the starting point, so the solution can be continued step by step forever. If $\mathbf f$ is only locally Lipschitz, the
**blow-up alternative** holds: the maximal solution either exists for all $t \ge 0$ or $\lVert\mathbf x(t)\rVert \to \infty$ in finite time. $\dot x = x^2$ is
the second case.

**Without Lipschitz, uniqueness fails.** For $\dot x = \sqrt{\lvert x\rvert}$, $x(0) = 0$, every function $x(t) = 0$ for $t \le c$ and $\frac14(t - c)^2$ for $t > c$
solves it, for every $c \ge 0$. (Peano's theorem still gives existence for merely continuous $\mathbf f$.)

### Linear systems

**Theorem 4.** For any $d\times d$ matrix $A$, $\mathbf x(t) = e^{At}\mathbf x_0$ is the unique solution of $\dot{\mathbf x} = A\mathbf x$, $\mathbf x(0) = \mathbf x_0$.

*Proof.* The series for $e^{At}$ converges uniformly on bounded $t$-intervals together with its termwise derivative $\sum_{k\ge1}A^kt^{k-1}/(k-1)! = Ae^{At}$,
so $\frac{d}{dt}e^{At}\mathbf x_0 = Ae^{At}\mathbf x_0$. Uniqueness: $A\mathbf x$ is globally Lipschitz with $L = \lVert A\rVert$. $\square$

If $A = V\Lambda V^{-1}$ is diagonalisable, $e^{At} = Ve^{\Lambda t}V^{-1}$, which is the mode sum on the tour. A non-diagonalisable $A$ has Jordan blocks, and
those give terms $t^je^{\lambda t}$: for $A = \begin{pmatrix}\lambda&1\\0&\lambda\end{pmatrix}$, $e^{At} = e^{\lambda t}\begin{pmatrix}1&t\\0&1\end{pmatrix}$. Either way, every solution decays to 0 iff every
eigenvalue has negative real part. Classifying the fixed points of nonlinear fields by linearising them is the subject of
<a href="/math/ode/stability-and-phase-portraits/">stability and phase portraits</a>.

### The flow map, volume and density

From now on $\mathbf f$ is autonomous and $C^1$, and solutions exist for all time.

**Group property.** $\varphi_0 = \mathrm{id}$ and $\varphi_{s+t} = \varphi_s\circ\varphi_t$. *Proof:* $u \mapsto \varphi_{u+t}(\mathbf x_0)$ and $u \mapsto \varphi_u(\varphi_t(\mathbf x_0))$ both solve the
ODE from $\varphi_t(\mathbf x_0)$, so they agree by uniqueness. Hence $\varphi_t$ is invertible with inverse $\varphi_{-t}$. It is also $C^1$ in $\mathbf x_0$ (a theorem on
differentiable dependence, Hirsch–Smale–Devaney ch. 17), and its Jacobian $Y(t) = D\varphi_t(\mathbf x_0)$ solves the **variational equation**
$\dot Y = D\mathbf f(\varphi_t(\mathbf x_0))\,Y$, $Y(0) = I$, obtained by differentiating the ODE with respect to $\mathbf x_0$.

**Theorem 5 (Liouville's formula).** $\det D\varphi_t(\mathbf x_0) = \exp\int_0^t(\nabla\cdot\mathbf f)(\varphi_s(\mathbf x_0))\,ds$.

*Proof.* Jacobi's formula says $\frac{d}{dt}\det Y = \det Y\cdot\operatorname{tr}(Y^{-1}\dot Y)$ for invertible $Y$. With $\dot Y = D\mathbf f\,Y$ this is $\det Y\cdot\operatorname{tr}(D\mathbf f) = \det Y\cdot\nabla\cdot\mathbf f$.
A scalar linear ODE with $\det Y(0) = 1$, so $\det Y(t) = \exp\int_0^t\nabla\cdot\mathbf f$. ($Y(t)$ stays invertible because $\varphi_t$ is.) $\square$

For a linear field $\nabla\cdot\mathbf f = \operatorname{tr}A$, so $\det e^{At} = e^{t\operatorname{tr}A}$: the spiral shrinks area to $e^{-1} = 0.368$ by $t = 2$. A field with zero
divergence preserves volume: Hamiltonian mechanics is the great example, and the reason Hamiltonian Monte Carlo needs no Jacobian correction.

**Theorem 6 (transport of densities).** Let $X_0$ have density $p_0$ and $X_t = \varphi_t(X_0)$. Then $X_t$ has density $p_t$ with

$$
\text{(Lagrangian form)}\quad \log p_t(\varphi_t(\mathbf x_0)) = \log p_0(\mathbf x_0) - \int_0^t(\nabla\cdot\mathbf f)(\varphi_s(\mathbf x_0))\,ds,
\qquad
\text{(Eulerian form)}\quad \partial_tp_t + \nabla\cdot(p_t\mathbf f) = 0 .
$$

*Proof.* Change of variables for the invertible $C^1$ map $\varphi_t$: $p_t(\varphi_t(\mathbf x_0))\,\lvert\det D\varphi_t(\mathbf x_0)\rvert = p_0(\mathbf x_0)$. Take logs and use Theorem 5 (the
determinant is positive, being an exponential) for the Lagrangian form. For the Eulerian form, take a smooth compactly supported test function
$\psi$. Then $\mathbb E\psi(X_t) = \int\psi(\varphi_t(\mathbf x_0))p_0(\mathbf x_0)\,d\mathbf x_0$, so $\frac{d}{dt}\mathbb E\psi(X_t) = \mathbb E[\nabla\psi(X_t)\cdot\mathbf f(X_t)] = \int\nabla\psi\cdot\mathbf f\,p_t$. Integrating by parts,
this is $-\int\psi\,\nabla\cdot(p_t\mathbf f)$. Since also $\frac{d}{dt}\int\psi p_t = \int\psi\,\partial_tp_t$ and $\psi$ is arbitrary, $\partial_tp_t = -\nabla\cdot(p_t\mathbf f)$. (This takes
$p_t$ smooth; the test-function identity is the general, "weak", form.) $\square$

The Eulerian form is a conservation law: $p\,\mathbf f$ is the probability flux, and probability in a region changes only by flowing across its
boundary. The <a href="/math/ode/fokker-planck/">Fokker–Planck equation</a> adds a diffusion term to it. The Lagrangian form is what a
continuous normalising flow integrates alongside the path (Chen et al., 2018); estimating the divergence with a random projection,
$\nabla\cdot\mathbf f = \mathbb E[\boldsymbol\epsilon^\top D\mathbf f\,\boldsymbol\epsilon]$ for $\boldsymbol\epsilon$ with identity covariance, is FFJORD (Grathwohl et al., 2019).

### Going deeper: numerical error

**Theorem 7 (Euler converges with order 1).** Let $\mathbf f$ be $L$-Lipschitz and the exact solution $C^2$ on $[0, T]$ with $\lVert\ddot{\mathbf x}\rVert \le M_2$. Euler with step
$h$ satisfies $\lVert\mathbf x_n - \mathbf x(t_n)\rVert \le \frac{M_2h}{2L}(e^{Lt_n} - 1)$.

*Proof.* Taylor: $\mathbf x(t_{n+1}) = \mathbf x(t_n) + h\mathbf f(\mathbf x(t_n)) + \boldsymbol\tau_n$ with local error $\lVert\boldsymbol\tau_n\rVert \le M_2h^2/2$. Subtract the Euler step:
$e_{n+1} \le e_n + hLe_n + M_2h^2/2$ for $e_n = \lVert\mathbf x_n - \mathbf x(t_n)\rVert$, $e_0 = 0$. Unrolling the recursion,
$e_n \le \frac{M_2h^2}{2}\sum_{k<n}(1 + hL)^k = \frac{M_2h}{2L}((1 + hL)^n - 1) \le \frac{M_2h}{2L}(e^{Lt_n} - 1)$. $\square$

The pattern is general: a method whose local error is $O(h^{p+1})$ has global error $O(h^p)$, because $T/h$ local errors accumulate with at most
$e^{LT}$ amplification. Runge–Kutta 4's local error is $O(h^5)$ (its four stages match the Taylor series of the solution through $h^4$), so its
global error is $O(h^4)$; the proof is bookkeeping, done in Hairer, Nørsett and Wanner, §II.1–II.3.

**Stability and stiffness.** On the test equation $\dot x = \lambda x$ with $\operatorname{Re}\lambda < 0$, Euler gives $x_n = (1 + h\lambda)^nx_0$, which decays only if
$\lvert 1 + h\lambda\rvert < 1$. For $\lambda = -50$ that needs $h < 0.04$, however smooth the solution you care about. Backward Euler gives
$x_n = (1 - h\lambda)^{-n}x_0$, which decays for every $h > 0$. On $\dot x = -50(x - \cos t)$ with $h = 0.05$, forward Euler reaches $-1.1\times10^7$ at $t = 2$ while
backward Euler gives $-0.3976$ against the true $-0.3978$. Diffusion models' samplers face the same issue: the noise-to-data ODE is stiff near
$t = 0$, which is one reason for their careful step schedules.

## 8. Pitfalls

- **"Smooth enough" is not automatic.** A ReLU network is Lipschitz, so a neural ODE with ReLU is fine; but a field with a $\sqrt{\cdot}$ or a $1/x$ can
  lose uniqueness or existence. Check Lipschitz near where your paths go.
- **Reading Grönwall as a prediction.** $e^{Lt}$ is a worst case. Contracting flows separate paths far less; chaotic ones separate them at a
  rate (the Lyapunov exponent) that can be much smaller than $L$.
- **Confusing the two forms of transport.** The Eulerian $\partial_tp + \nabla\cdot(p\mathbf f) = 0$ describes density at a fixed place; the Lagrangian
  $\frac{d}{dt}\log p = -\nabla\cdot\mathbf f$ describes it along a moving particle. They differ by the term $\mathbf f\cdot\nabla p$.
- **Trusting a small step size.** Euler's error is $O(h)$, but so is its drift on conserved quantities: on the centre it spirals out at every $h$.
  For long runs, use a higher-order or structure-preserving (symplectic) method.
- **Forgetting that a time-dependent field has no group property in $t$ alone.** $\varphi_{s,t}$ maps time $s$ to time $t$, and
  $\varphi_{t,u}\circ\varphi_{s,t} = \varphi_{s,u}$. Flow matching uses time-dependent fields.

## 9. Simulation

[`sims/odes_flows.py`](/math/ode/odes-and-flows/sims/odes_flows/) measures Euler's and RK4's orders on $\dot x = x$, prints the Picard iterates, checks
the two non-uniqueness solutions and the blow-up of $\dot x = x^2$, solves the spiral with the matrix exponential and with RK4, verifies Liouville's
formula for the spiral and for Van der Pol, checks the change-of-variables identity on a Gaussian, compares Grönwall's bound with the true
separation, and runs forward and backward Euler on the stiff equation.

## 12. Connections

- **← <Ref to="math/calculus/derivatives">derivatives</Ref>:** an ODE prescribes a derivative; Taylor's theorem gives Euler's local error.
- **← <Ref to="math/linalg/eigenvectors">eigenvectors</Ref>:** linear systems decompose into eigen-modes $e^{\lambda t}\mathbf v$.
- **→ <Ref to="ml/generative/flow-matching">flow matching</Ref>:** learn the time-dependent field whose flow carries noise to data.
- **→ <Ref to="physics/mechanics/kinematics-and-newton">Newton's laws</Ref>:** second-order ODEs, solved in the phase plane.
- **→ <a href="/math/ode/stability-and-phase-portraits/">stability and phase portraits</a>:** linearisation, Lyapunov functions, limit cycles.
- **→ <a href="/math/ode/sdes-and-ito/">SDEs and Itô calculus</a>:** add a random kick to every step.
- **→ <a href="/ml/arch/state-space-models/">state-space models</a>:** a linear ODE, discretised, as a sequence layer.

## Further reading

- Strogatz, *Nonlinear Dynamics and Chaos*, ch. 2, 5–6: flows on the line and the plane, pictures first. The best first read.
- Hirsch, Smale and Devaney, *Differential Equations, Dynamical Systems, and an Introduction to Chaos*, ch. 3–6 and 17: linear systems and the existence, uniqueness and differentiability theorems, proved.
- Hairer, Nørsett and Wanner, *Solving Ordinary Differential Equations I*, ch. II: Runge–Kutta methods and their order conditions.
- Chen, Rubanova, Bettencourt and Duvenaud, "Neural Ordinary Differential Equations" (2018): the flow map with a neural network as $\mathbf f$, and the adjoint method for gradients.
