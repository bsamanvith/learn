# Hamiltonian mechanics and phase space

The tour turned the Lagrangian into a Hamiltonian with a Legendre transform, and wrote the equations of
motion as a flow on phase space. It watched that flow preserve the area of a cloud of pendulum states,
met the Poisson bracket, and saw leapfrog keep the energy bounded while Euler and RK4 drift. This text
proves all of it. It covers the Legendre transform as convex conjugation, the equivalence of Hamilton's
and Lagrange's equations, and the phase-space action principle. It proves Liouville's theorem and the
Liouville equation, and shows that the Poisson bracket satisfies the Jacobi identity. It defines
symplectic maps, proves that Hamiltonian flows and leapfrog are symplectic, and solves leapfrog's
modified energy exactly for the oscillator. It closes with what all this buys in sampling and learning.

Notation: coordinates $q = (q_1, \dots, q_n)$, momenta $p = (p_1, \dots, p_n)$, phase-space point
$z = (q, p) \in \mathbb R^{2n}$. Partial derivatives are written $H_q = \partial H/\partial q$ and so on.
$J = \begin{pmatrix}0 & I\\ -I & 0\end{pmatrix}$ is the standard symplectic matrix, so Hamilton's equations read $\dot z = J\nabla H(z)$.

## 1. Hook: why bother with a second formulation?

Lagrange's equations are already coordinate-free and already give Newton. Hamilton's add three things.
First, the equations are first order. The state is a point, and the motion is a flow, so the whole
theory of <Ref to="math/ode/odes-and-flows">ODEs and flows</Ref> applies directly. Second, $q$ and $p$ are equal partners, so you can change
coordinates in ways that mix them, which a Lagrangian can't. Third, the flow has geometry: it
preserves volume, and more than volume, a structure called the symplectic form. That geometry is why
statistical mechanics works, why quantum mechanics looks the way it does, and why some numerical
integrators stay right for millions of steps while others drift off within a few hundred.

## 2. Intuition: energy as a landscape, the flow as its contours

For one degree of freedom, draw $H(q, p)$ as a height over the phase plane. Hamilton's equations say the
state moves perpendicular to the gradient of $H$: $(\dot q, \dot p) = (H_p, -H_q)$, which is $\nabla H$ rotated by
90°. So the state moves along a contour of $H$ and never climbs or descends. That's energy conservation.
The speed along the contour is $|\nabla H|$, fast where contours are crowded and slow where they spread out.
At a saddle of $H$, like the pendulum's inverted position, the speed falls to zero, which is why the
separatrix takes forever.

Now take a small patch of states. Where contours crowd together the patch moves fast, so it gets
stretched along the contour. But the same crowding squeezes it across the contour by the same factor.
Area in, area out: that is Liouville's theorem in one picture.

## 3. Definition

**Legendre transform.** For a function $f$ on $\mathbb R^n$, its convex conjugate is
$f^*(p) = \sup_v\big(p\cdot v - f(v)\big)$. For $f$ strictly convex and smooth with $\nabla f$ a bijection,
the supremum is attained at the unique $v$ with $\nabla f(v) = p$.

**Momentum and Hamiltonian.** Given $L(q, \dot q, t)$, the canonical momentum is $p = \partial L/\partial\dot q$. If the
Hessian $\partial^2L/\partial\dot q^2$ is positive definite, the Legendre map $(q, \dot q) \mapsto (q, p)$ is invertible, and
$$H(q, p, t) = p\cdot\dot q - L(q, \dot q, t)\Big|_{\dot q = \dot q(q, p, t)}.$$

**Hamilton's equations.** $\dot q_i = \partial H/\partial p_i$, $\dot p_i = -\partial H/\partial q_i$, or $\dot z = J\nabla H$. The solution map
$\varphi_t: z(0) \mapsto z(t)$ is the **Hamiltonian flow**.

**Poisson bracket.** $\{F, G\} = \sum_i\big(F_{q_i}G_{p_i} - F_{p_i}G_{q_i}\big) = \nabla F^\top J\,\nabla G$.

**Symplectic map.** A smooth map $\psi$ of $\mathbb R^{2n}$ is symplectic if its Jacobian $M = D\psi$ satisfies $M^\top JM = J$
everywhere.

## 4. Worked examples

**(a) The oscillator.** $L = \frac12m\dot x^2 - \frac12m\omega^2x^2$. Then $p = m\dot x$ and $H = p^2/2m + \frac12m\omega^2x^2$.
Hamilton's equations, $\dot x = p/m$ and $\dot p = -m\omega^2x$, are the oscillator equation split in two. The
contours are ellipses with semi-axes $\sqrt{2E/m\omega^2}$ and $\sqrt{2mE}$, enclosing area $2\pi E/\omega$. That area,
divided by $2\pi$, is the **action variable** $I = E/\omega$, which barely changes when $\omega$ is varied slowly (an
adiabatic invariant). The old quantum theory of Bohr and Sommerfeld quantised exactly this, $I = n\hbar$, which for the oscillator is Planck's $E = n\hbar\omega$.

**(b) The pendulum.** With $ml^2 = 1$ and $g/l = 1$, $H = p^2/2 - \cos q$. A swing of amplitude $\theta_0$ has energy
$-\cos\theta_0$ and period $4K(\sin(\theta_0/2))$, where $K$ is the complete elliptic integral. That gives $6.2952$ at
$10°$, $7.4163$ at $90°$, $15.327$ at $170°$ and $24.511$ at $179°$, against the small-angle $2\pi = 6.2832$. As
$\theta_0 \to 180°$ the period diverges like $\log(1/(\pi - \theta_0))$. This is the slowing near the separatrix that
shears the cloud in the tour.

**(c) A charge in a magnetic field.** $L = \frac12m|\dot{\mathbf r}|^2 + e\dot{\mathbf r}\cdot\mathbf A(\mathbf r) - e\phi(\mathbf r)$. The canonical momentum is
$\mathbf p = m\dot{\mathbf r} + e\mathbf A$, not $m\dot{\mathbf r}$, and
$$H = \frac{|\mathbf p - e\mathbf A|^2}{2m} + e\phi.$$
The magnetic field does no work, and indeed $H$ is still kinetic plus electric energy. But "momentum"
now means something different. This is the minimal coupling $\mathbf p \to \mathbf p - e\mathbf A$ that quantum
mechanics inherits.

**(d) A central force.** In polar coordinates, $L = \frac12m(\dot r^2 + r^2\dot\phi^2) - V(r)$ gives $p_r = m\dot r$, $p_\phi = mr^2\dot\phi$ and
$$H = \frac{p_r^2}{2m} + \frac{p_\phi^2}{2mr^2} + V(r).$$
$\phi$ doesn't appear, so $\dot p_\phi = -H_\phi = 0$. In Hamiltonian form a cyclic coordinate simply removes one
degree of freedom: set $p_\phi = \ell$ and you have a one-dimensional problem with the effective potential
$V + \ell^2/2mr^2$. This is the starting point of <a href="/physics/mechanics/orbits/">orbits</a>.

**(e) Euler inflates phase space.** On $H = (p^2 + q^2)/2$, Euler's step $(q, p) \mapsto (q + hp, p - hq)$ has Jacobian
$\begin{pmatrix}1 & h\\ -h & 1\end{pmatrix}$, with determinant $1 + h^2$. Every step multiplies area, and energy, by exactly $1 + h^2$. With
$h = 0.1$, after 1000 steps (time 100) the energy has grown by $1.01^{1000} = 20{,}959$. The symplectic Euler
step, which updates $p$ first and then uses the new $p$ to move $q$, has determinant exactly 1. Its energy
stays within 5.3% for ever.

## 5. Faded example

The free relativistic particle: $L = -mc^2\sqrt{1 - v^2/c^2}$.

1. $p = \partial L/\partial v = $ ____.
2. Solve for $v$: $v = $ ____.
3. $H = pv - L = $ ____, which for small $p$ is $mc^2 + $ ____.

*(Answers: $p = \gamma mv$ with $\gamma = (1 - v^2/c^2)^{-1/2}$; $v = pc/\sqrt{p^2 + m^2c^2}$; $H = \sqrt{p^2c^2 + m^2c^4}$; $p^2/2m$.)* The sim checks
the transform numerically, by computing $\sup_v(pv - L)$ on a grid.

## 6. Quick checks

1. For $H = p^2/2m + V(q)$, what is $\dot q$? *($p/m$.)*
2. Is $H$ always the total energy? *(No. It equals $T + V$ when the coordinates are time-independent and $T$ is quadratic in the velocities.)*
3. What is $\{p, H\}$ for $H = p^2/2 + V(q)$? *($-V'(q)$, the force.)*
4. A flow has field $(p, -\sin q - \gamma p)$. What is its divergence? *($-\gamma$.)*
5. Does leapfrog conserve $H$ exactly? *(No. It conserves a nearby $\tilde H$, and preserves volume exactly.)*

## 7. Theory

### The Legendre transform

**Theorem 1 (conjugate pairs).** Let $f$ be smooth on $\mathbb R^n$ with positive-definite Hessian, and let $\nabla f$ be a
bijection onto its image. Then on that image:

(a) $f^*(p) = p\cdot v(p) - f(v(p))$, where $v(p) = (\nabla f)^{-1}(p)$;
(b) $\nabla f^*(p) = v(p)$, so $\nabla f$ and $\nabla f^*$ are inverse maps;
(c) $\nabla^2f^*(p) = \big(\nabla^2f(v(p))\big)^{-1}$;
(d) the **Fenchel–Young inequality** $f(v) + f^*(p) \ge p\cdot v$ holds for all $v$, $p$, with equality iff $p = \nabla f(v)$;
(e) $f^{**} = f$.

*Proof.* (a) The function $v \mapsto p\cdot v - f(v)$ is strictly concave, so its critical point $\nabla f(v) = p$ is the unique
maximum. (b) Differentiate (a): $\nabla f^* = v + (Dv)^\top p - (Dv)^\top\nabla f(v) = v$, since $\nabla f(v) = p$. The terms in $Dv$
cancel. This cancellation is the same one that makes Hamilton's equations work. (c) Differentiate
$\nabla f(\nabla f^*(p)) = p$. (d) is the definition of the supremum, and the equality case is (a). (e) By (d), $f^{**}(v) = \sup_p(p\cdot v - f^*(p))$ is
at most $f(v)$, with equality at $p = \nabla f(v)$. $\square$

For a function that isn't convex, $f^*$ is still defined and is always convex (a supremum of affine
functions of $p$). Transforming back gives $f^{**}$, the largest convex function below $f$. The sim computes this for the double well $f(v) = (v^2 - 1)^2$: $f^{**}$ is $0$ on $[-1, 1]$, where it bridges the two wells, and equals $f$
outside. This is the same convex hull that appears in <Ref to="math/optimisation/duality">duality</Ref>: the dual problem sees
only the convex envelope of the primal.

### Hamilton's equations

**Theorem 2 (Lagrange ⇔ Hamilton).** Suppose $\partial^2L/\partial\dot q^2$ is positive definite. A curve $q(t)$ solves the Euler–Lagrange
equations iff $(q(t), p(t))$, with $p = \partial L/\partial\dot q$, solves Hamilton's equations. Moreover $\partial H/\partial t = -\partial L/\partial t$.

*Proof.* Write $H(q, p, t) = p\cdot\dot q - L(q, \dot q, t)$ with $\dot q = \dot q(q, p, t)$. Take the differential, treating $\dot q$ as a function:
$$dH = \dot q\cdot dp + p\cdot d\dot q - L_q\cdot dq - L_{\dot q}\cdot d\dot q - L_t\,dt = \dot q\cdot dp - L_q\cdot dq - L_t\,dt,$$
since $p = L_{\dot q}$. So $H_p = \dot q$, $H_q = -L_q$ and $H_t = -L_t$. The first is the first Hamilton equation, and it holds
identically. The Euler–Lagrange equation $\frac{d}{dt}L_{\dot q} = L_q$ reads $\dot p = L_q = -H_q$, the second. The steps reverse. $\square$

**Corollary (conservation of $H$).** Along solutions, $\frac{dH}{dt} = H_q\dot q + H_p\dot p + H_t = H_t$. If $L$, and so $H$, has
no explicit time dependence, $H$ is conserved. For $L = T_2 + T_1 + T_0 - V$ (the parts of $T$ of degree 2, 1 and 0 in $\dot q$),
Euler's theorem on homogeneous functions gives $p\cdot\dot q = 2T_2 + T_1$, so $H = T_2 - T_0 + V$. That equals $T + V$ only
when $T_1 = T_0 = 0$, which holds when the coordinates don't depend on time.

**Theorem 3 (phase-space action principle).** Among curves $(q(t), p(t))$ with $q(t_0)$, $q(t_1)$ fixed and $p$ free,
the stationary points of
$$S[q, p] = \int_{t_0}^{t_1}\big(p\cdot\dot q - H(q, p, t)\big)\,dt$$
are exactly the solutions of Hamilton's equations.

*Proof.* Vary $q \to q + \epsilon\xi$ and $p \to p + \epsilon\pi$, with $\xi(t_0) = \xi(t_1) = 0$:
$$\delta S = \epsilon\int\big(\pi\cdot\dot q + p\cdot\dot\xi - H_q\cdot\xi - H_p\cdot\pi\big)dt = \epsilon\int\big(\pi\cdot(\dot q - H_p) - \xi\cdot(\dot p + H_q)\big)dt,$$
integrating $p\cdot\dot\xi$ by parts. This vanishes for all $\xi$, $\pi$ iff both brackets vanish, by the fundamental
lemma (<a href="/physics/analytical/least-action/">least action</a>, Theorem 1). $\square$

The momentum $p$ enters with no derivative, so it needs no boundary condition, and maximising over $p$
pointwise gives back $p\cdot\dot q - H = L$. Theorem 3 is <Ref to="physics/analytical/least-action">Hamilton's principle</Ref> with the Legendre transform
built in.

### Liouville's theorem

**Theorem 4 (Liouville).** The Hamiltonian flow preserves phase-space volume: $\det D\varphi_t(z) = 1$ for all $t$ and $z$.
Consequently a density $\rho(z, t)$ carried by the flow satisfies the **Liouville equation**
$$\frac{\partial\rho}{\partial t} = -\{\rho, H\} = \{H, \rho\},$$
and $\rho$ is constant along each trajectory. Any density of the form $\rho = g(H)$ is stationary.

*Proof.* The field $\mathbf f = J\nabla H = (H_p, -H_q)$ has divergence $\sum_i(\partial_{q_i}H_{p_i} - \partial_{p_i}H_{q_i}) = 0$, by equality of
mixed partials. By Liouville's formula from <Ref to="math/ode/odes-and-flows">ODEs and flows</Ref>, $\frac{d}{dt}\det D\varphi_t = (\nabla\cdot\mathbf f)\det D\varphi_t = 0$, and $\det D\varphi_0 = 1$. For the density, the continuity equation is $\rho_t + \nabla\cdot(\rho\mathbf f) = 0$. With $\nabla\cdot\mathbf f = 0$ this
is $\rho_t + \mathbf f\cdot\nabla\rho = 0$, and $\mathbf f\cdot\nabla\rho = \rho_qH_p - \rho_pH_q = \{\rho, H\}$. Finally $\{g(H), H\} = g'(H)\{H, H\} = 0$. $\square$

The sim measures this on the tour's cloud: a disc of radius $0.4$ centred at $(0, 1.6)$, of area $0.50265$, is
followed by its boundary, refined as it stretches. At $t = 5$, $10$ and $20$ its area is $0.50264$, $0.50263$ and $0.50265$,
even though by $t = 20$ it has smeared across $6.27$ of the $2\pi$ range of angles and needs 4615 boundary
points. With friction $\gamma = 0.2$ the divergence is $-\gamma$, and the area at $t = 5$ and $10$ is $0.18490$ and $0.06802$,
against $\pi r^2e^{-\gamma t} = 0.18492$ and $0.06803$.

Liouville's theorem is why the <a href="/physics/thermal/boltzmann-distribution/">Boltzmann distribution</a> $e^{-\beta H}/Z$ is an equilibrium of
mechanics, and why the uniform measure on an energy shell is the microcanonical ensemble. It does not
say a cloud stays compact. In a chaotic system it becomes a fractal-like filament spread over the whole
energy shell, of unchanged volume. Coarse-grained, that looks like spreading, which is where entropy
increase comes from.

### Poisson brackets

**Theorem 5 (the bracket is a Lie algebra).** For smooth $F$, $G$, $K$:

(a) $\{F, G\} = -\{G, F\}$ and the bracket is bilinear;
(b) $\{FG, K\} = F\{G, K\} + G\{F, K\}$ (Leibniz);
(c) $\{F, \{G, K\}\} + \{G, \{K, F\}\} + \{K, \{F, G\}\} = 0$ (Jacobi);
(d) $\frac{d}{dt}F(z(t), t) = \{F, H\} + F_t$ along the flow, and $\{q_i, q_j\} = \{p_i, p_j\} = 0$, $\{q_i, p_j\} = \delta_{ij}$.

*Proof.* (a), (b) and (d) are direct from $\{F, G\} = \nabla F^\top J\nabla G$, the antisymmetry of $J$ and the chain rule. For (c),
each term of the cyclic sum is a sum of products of a second derivative of one function with first derivatives of the other two.
Collect the terms containing second derivatives of $K$. Since $\nabla\{G, K\} = \nabla^2G\,J\nabla K + \nabla^2K\,J^\top\nabla G$, from $\{F, \{G, K\}\}$ they are
$-\nabla F^\top J\,\nabla^2K\,J\nabla G$; in the same way, from $\{G, \{K, F\}\}$ they are $+\nabla G^\top J\,\nabla^2K\,J\nabla F$. These cancel, because $N = J\nabla^2KJ$
is symmetric ($N^\top = J^\top\nabla^2KJ^\top = N$), so $\nabla G^\top N\nabla F = \nabla F^\top N\nabla G$. The third term has no second derivatives of $K$. The same holds for $F$ and $G$ by symmetry. $\square$

**Corollary (Poisson's theorem).** If $F$ and $G$ are conserved, so is $\{F, G\}$. *Proof:* by Jacobi,
$\{\{F, G\}, H\} = \{F, \{G, H\}\} - \{G, \{F, H\}\} = 0$.

For angular momentum $L_i = \epsilon_{ijk}q_jp_k$ the brackets are $\{L_x, L_y\} = L_z$ and cyclic. The sim checks
this at a random point by finite differences. So if a system conserves $L_x$ and $L_y$, it must conserve $L_z$ too.
For the Kepler Hamiltonian $H = |\mathbf p|^2/2 - 1/|\mathbf q|$, both $\mathbf L$ and the Laplace–Runge–Lenz vector
$\mathbf A = \mathbf p\times\mathbf L - \hat{\mathbf q}$ have zero bracket with $H$ (the sim finds $10^{-12}$). $\mathbf A$ points to the perihelion, so its conservation is
why Kepler orbits close.

The **quantum correspondence**: Dirac's rule replaces $\{F, G\}$ by $[\hat F, \hat G]/i\hbar$. The commutator also satisfies
(a)–(c), so the algebra carries over intact. $\{q, p\} = 1$ becomes $[\hat q, \hat p] = i\hbar$, and $dF/dt = \{F, H\}$ becomes
Heisenberg's equation $d\hat F/dt = [\hat F, \hat H]/i\hbar$.

### Symplectic maps and integrators

**Theorem 6 (Hamiltonian flows are symplectic).** $M(t) = D\varphi_t(z)$ satisfies $M^\top JM = J$ for every $t$. Symplectic
maps have $\det M = 1$, and in one degree of freedom ($n = 1$) the converse holds: every area-preserving map is
symplectic.

*Proof.* $M$ solves the variational equation $\dot M = J\nabla^2H\,M$, $M(0) = I$. Then
$$\frac{d}{dt}(M^\top JM) = M^\top\nabla^2H\,J^\top JM + M^\top JJ\nabla^2HM = M^\top\nabla^2HM - M^\top\nabla^2HM = 0,$$
using $J^\top J = I$ and $J^2 = -I$. So $M^\top JM = J$ for all $t$. Taking determinants, $(\det M)^2 = 1$, and $\det M = 1$ by
continuity from $t = 0$. For $n = 1$, $M^\top JM = (\det M)J$ for any $2\times2$ matrix $M$, so $\det M = 1$ is the whole
condition. $\square$

For $n > 1$ symplecticity is much stronger than volume preservation. It preserves the oriented area
$\sum_i dq_i\wedge dp_i$ of every 2-dimensional surface, not just $2n$-dimensional volume. (Gromov's
non-squeezing theorem is a striking consequence: no symplectic map can squeeze a ball of radius $r$
into a cylinder $q_1^2 + p_1^2 < R^2$ with $R < r$, even though a volume-preserving map easily can.)

**Theorem 7 (leapfrog is symplectic and reversible).** For $H = |p|^2/2 + V(q)$, the leapfrog step
$\Psi_h$ (a kick $p \mathrel{+}= -\frac h2\nabla V(q)$, a drift $q \mathrel{+}= hp$, a kick) is symplectic, and time-reversible:
$\Psi_{-h} = \Psi_h^{-1}$, and flipping $p \to -p$, applying $\Psi_h$ and flipping again also gives $\Psi_h^{-1}$.

*Proof.* The kick is the exact time-$\frac h2$ flow of the Hamiltonian $V(q)$ alone (under which $q$ is constant and
$\dot p = -\nabla V$). The drift is the exact time-$h$ flow of $|p|^2/2$ alone. Each is a Hamiltonian flow, so it is
symplectic by Theorem 6, and a composition of symplectic maps is symplectic:
$(M_1M_2)^\top J(M_1M_2) = M_2^\top(M_1^\top JM_1)M_2 = J$. The composition is palindromic (kick–drift–kick), so reversing the
order and the sign of $h$ gives the inverse. $\square$

Symplectic Euler (kick, then a full drift) is also a composition of two exact flows, so it is symplectic
too, but it isn't symmetric, so it is only first-order accurate. Explicit Euler is not a composition of
flows, and its Jacobian has determinant $1 + h^2$ on the oscillator.

**Theorem 8 (modified energy of leapfrog on the oscillator).** For $H = (p^2 + \omega^2q^2)/2$ and $h\omega < 2$, leapfrog exactly conserves
$$\tilde H = \frac{p^2}{2(1 - h^2\omega^2/4)} + \frac{\omega^2q^2}{2},$$
so its orbits are ellipses close to the true circle and its energy error stays $O(h^2)$ for ever. For $h\omega > 2$ it is unstable.

*Proof.* Take $\omega = 1$ by rescaling time. One step is linear: $M = \begin{pmatrix}1 - h^2/2 & h\\ -h(1 - h^2/4) & 1 - h^2/2\end{pmatrix}$, with $\det M = 1$ and
$\operatorname{tr}M = 2 - h^2$. A quadratic form $z^\top Qz$ is conserved iff $M^\top QM = Q$. Check it for
$Q = \operatorname{diag}(1, 1/(1 - h^2/4))$ (with $z = (q, p)$) by multiplying out. Equivalently, the eigenvalues of $M$ are $e^{\pm i\theta}$ with $\cos\theta = 1 - h^2/2$,
which is real only for $|1 - h^2/2| \le 1$, i.e. $h \le 2$. Beyond that one eigenvalue exceeds 1 in modulus. $\square$

The sim confirms the conserved form to $4\times10^{-15}$, and the stability edge: after 200 steps at
$h = 1.99$ the state is still of size $0.68$, at $h = 2.01$ it has reached $10^{17}$. The general version is
**backward error analysis**. A symplectic integrator of order $r$, applied to an analytic $H$, is the exact
time-$h$ flow of a modified Hamiltonian $\tilde H = H + h^rH_r + h^{r+1}H_{r+1} + \cdots$, up to an error exponentially small in $1/h$,
which keeps $|H - H_0| = O(h^r)$ for times exponentially long in $1/h$ (Hairer, Lubich and Wanner, ch. IX).
A non-symplectic method of order $r$ has no such $\tilde H$, and its energy error grows, typically like $th^r$.

### Going deeper: canonical transformations

A change of variables $(q, p) \mapsto (Q, P)$ is **canonical** if it is symplectic. Then Hamilton's equations keep their
form, with $K(Q, P) = H$. Canonical maps can mix positions and momenta freely. For the oscillator, the
**action–angle** variables $q = \sqrt{2I/\omega}\sin\theta$, $p = \sqrt{2I\omega}\cos\theta$ are canonical and give $K = \omega I$. Then $\dot I = 0$ and
$\dot\theta = \omega$: the motion is straight-line flow on a circle. An integrable system with $n$ degrees of freedom has $n$
conserved quantities in mutual involution (all brackets zero), and Arnold–Liouville says its motion is
straight-line flow on an $n$-torus. Chaos is what happens when tori break, as in the
<a href="/physics/analytical/least-action/">double pendulum</a>. The systematic way to find canonical maps that simplify $H$ is the
Hamilton–Jacobi equation $\partial S/\partial t + H(q, \partial S/\partial q, t) = 0$, whose solution is the action of the last
chapter viewed as a function of the endpoint. Its short-wavelength link to wave equations is how
Schrödinger guessed his equation.

### Machine learning

**Hamiltonian Monte Carlo.** To sample $\pi(x) \propto e^{-U(x)}$, sample the joint $e^{-H(x, p)}$ with $H = U(x) + |p|^2/2$, whose
$x$-marginal is $\pi$. One step draws a fresh $p \sim \mathcal N(0, I)$, runs $L$ leapfrog steps to $(x', p')$, and accepts with
probability $\min(1, e^{-(H(x', p') - H(x, p))})$. Theorem 7 is what makes this correct. Because leapfrog preserves volume, the
proposal needs no Jacobian correction, and because it is reversible under $p \to -p$, the proposal is symmetric.
Theorem 8 is what makes it efficient: $\Delta H$ stays small even for long trajectories. On a 100-dimensional
standard Gaussian with 10 leapfrog steps, the sim's mean acceptance is $0.99$, $0.96$, $0.87$ and $0.22$ at steps
$0.1$, $0.2$, $0.4$ and $1.0$. The details, including tuning and NUTS, are in
<a href="/physics/analytical/hamiltonian-monte-carlo/">Hamiltonian Monte Carlo</a>.

**Volume-preserving flows.** A <a href="/ml/generative/normalising-flows/">normalising flow</a> needs $\log|\det J|$ for every layer. An additive coupling layer
$y_1 = x_1$, $y_2 = x_2 + m(x_1)$ is a shear, the same structure as a leapfrog kick, so $\det J = 1$. NICE was built from
such layers, and RealNVP added a scale, $y_2 = x_2e^{s(x_1)} + m(x_1)$, so that its layers can change volume.

**Momentum methods.** Heavy-ball gradient descent, $v \leftarrow \mu v - \eta\nabla f(x)$, $x \leftarrow x + v$, is symplectic Euler for
$H = |p|^2/2 + f(x)$ with friction added through $\mu < 1$ (<a href="/math/optimisation/momentum-and-adam/">momentum and Adam</a>, and the heavy ball of
<a href="/physics/mechanics/oscillators/">oscillators</a>). Friction is exactly what breaks Liouville, which is what lets an optimiser
converge to a point rather than orbit for ever.

**Hamiltonian neural networks** (Greydanus et al. 2019) parametrise a scalar $H_\theta(q, p)$ and set the predicted
velocity to $J\nabla H_\theta$. The learned dynamics then conserve $H_\theta$ exactly, and they extrapolate far better than a
network that predicts $(\dot q, \dot p)$ directly and has no reason to conserve anything.

## 8. Pitfalls

- **Taking $H = T + V$ for granted.** It is $p\dot q - L$. With time-dependent coordinates (a bead on a spinning hoop) $H = T_2 - T_0 + V$. It is still conserved if $L$ has no explicit $t$, but it isn't the energy.
- **Using $m\dot q$ for $p$.** The canonical momentum is $\partial L/\partial\dot q$. With a magnetic field it is $m\dot{\mathbf r} + e\mathbf A$, and Liouville's theorem holds for $(\mathbf r, \mathbf p)$, not for $(\mathbf r, m\dot{\mathbf r})$.
- **A degenerate Legendre map.** If $L$ is linear in $\dot q$ (as for some field theories, or $L = p\dot q - H$ itself viewed in $(q, p)$), $\partial^2L/\partial\dot q^2$ is singular and $H$ can't be formed naively. That needs Dirac's theory of constraints.
- **Volume preserved means compact.** Liouville allows a cloud to stretch into a thin filament spread over the whole energy shell. Volume is preserved, not shape.
- **Symplectic means exact energy.** Leapfrog does not conserve $H$; it conserves $\tilde H$. Its energy error is bounded but not zero, and it is not small if $h$ approaches $2/\omega_{\max}$ for the fastest mode.
- **Adaptive steps.** Changing $h$ from step to step based on the state destroys the symplectic structure and the long-time guarantee. HMC fixes $h$ within a trajectory for this reason.

## 9. Simulation

[`sims/hamiltonian.py`](/physics/analytical/hamiltonian/sims/hamiltonian/) computes Legendre transforms on a grid and checks them against
the closed forms, including the convex hull of a double well. It checks four pendulum periods against
$4K(\sin(\theta_0/2))$, and measures the Liouville area of the tour's cloud with and without friction. It
verifies $\{L_x, L_y\} = L_z$ and the conservation of $\mathbf L$ and the Laplace–Runge–Lenz vector by finite
differences. It then runs Euler, symplectic Euler, leapfrog and RK4 on the oscillator, the pendulum and a
Kepler orbit. On the pendulum at $h = 0.2$ for 2400 periods, leapfrog's energy error stays below $1.1\times10^{-2}$
while RK4's grows to $6.4\times10^{-2}$. On a Kepler orbit of eccentricity $0.5$ at 200 steps per orbit, leapfrog's
relative energy error is $1.3\times10^{-3}$ in both the first 10 orbits and the last 10, and its angular momentum
is exact. RK4's error grows from $5\times10^{-6}$ to $9\times10^{-5}$, and Euler's orbit has escaped by orbit 200. It ends with HMC
acceptance rates on a 100-dimensional Gaussian.

## 12. Connections

- **← <Ref to="physics/analytical/least-action">The Lagrangian</Ref>:** $H$ is its Legendre transform in the velocities, and Theorem 3 is Hamilton's principle in phase space.
- **← <Ref to="math/ode/odes-and-flows">ODEs and flows</Ref>:** Hamilton's equations are a flow; Liouville's formula and the variational equation do the work in Theorems 4 and 6.
- **↔ <Ref to="math/optimisation/duality">Duality</Ref>:** the Legendre transform is the convex conjugate, and Fenchel–Young is weak duality.
- **→ <a href="/physics/analytical/hamiltonian-monte-carlo/">Hamiltonian Monte Carlo</a>:** leapfrog plus a Metropolis test.
- **→ <a href="/physics/analytical/noether/">Noether's theorem</a>:** a conserved $F$ with $\{F, H\} = 0$ generates a symmetry flow $\dot z = J\nabla F$ that leaves $H$ invariant.
- **→ <a href="/physics/thermal/boltzmann-distribution/">The Boltzmann distribution</a>:** stationary under the dynamics by Liouville's theorem.
- **→ <a href="/math/statistics/mcmc/">MCMC</a>:** detailed balance for deterministic, reversible, volume-preserving proposals.
- **→ <a href="/ml/generative/normalising-flows/">Normalising flows</a>:** volume-preserving couplings are shears.
- **→ <a href="/physics/quantum/schrodinger/">Quantum mechanics</a>:** Poisson brackets become commutators, and $H$ becomes the operator in Schrödinger's equation.

## Further reading

- Landau and Lifshitz, *Mechanics*, §40–46: Hamilton's equations, Poisson brackets, canonical transformations and Liouville, in twenty pages.
- Goldstein, Poole and Safko, *Classical Mechanics*, ch. 8–9: the standard graduate treatment, with many worked problems.
- Susskind and Hrabovsky, *The Theoretical Minimum*, lectures 8–10: Hamiltonians and phase space, gently.
- Hairer, Lubich and Wanner, *Geometric Numerical Integration*: symplectic integrators and backward error analysis; their 2003 *Acta Numerica* article on Störmer–Verlet is the short version.
- Neal, "MCMC using Hamiltonian dynamics" (2011): the classic introduction to HMC, written by a physicist-turned-statistician.
