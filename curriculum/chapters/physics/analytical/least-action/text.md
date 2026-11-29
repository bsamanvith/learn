# The principle of least action and the Lagrangian

The tour defined the action of a path and found it stationary at the true motion. It derived the
Euler–Lagrange equations, used them in a pendulum's own coordinate, and raced beads to find the
brachistochrone. This text makes it rigorous. It proves the fundamental lemma of the calculus of
variations and derives the Euler–Lagrange equations for many coordinates. It shows that they keep
their form under any change of coordinates, and it obtains two conservation laws (energy, and the
momenta of ignorable coordinates). It handles constraints with Lagrange multipliers and solves the
brachistochrone exactly. It then uses the second variation to show precisely when "least" action is
really least, and ends with the variational problems of machine learning.

Notation: generalised coordinates $q = (q_1, \dots, q_n)$, velocities $\dot q$, Lagrangian $L(q, \dot q, t)$, action
$S[q] = \int_{t_0}^{t_1}L\,dt$. Variations $\eta(t)$ vanish at $t_0$ and $t_1$. Generalised momentum $p_i = \partial L/\partial\dot q_i$.

## 1. Hook: two descriptions of the same world

Newton's description is local in time. The state now and the force law determine the next instant.
Lagrange's is global: among all paths between two configurations, nature picks the stationary point
of one number. That the two agree is a theorem, not a coincidence. The global view earns its keep in
three ways. It works in any coordinates. It makes symmetries and conservation laws visible
(<a href="/physics/analytical/noether/">Noether</a>). And it is the form in which every modern theory is
written down, from electromagnetism to the Standard Model, where one writes a Lagrangian and the
equations follow.

## 2. Intuition: the action as a cost

Think of $S$ as a cost that nature totals along a path. Moving fast costs kinetic energy; sitting
where the potential is high earns a credit (since $L = T - V$). The true path balances the two. A thrown
ball rises because spending time high up, where $-V$ is most negative, lowers the action. It can't
linger there, because getting up and back down in the fixed time forces high speeds. A wiggle on top
of the true path raises the action by an amount quadratic in the wiggle, with no linear term: that's
what "stationary" means.

## 3. Definition

**Configuration space.** The set of possible configurations, with coordinates $q \in \mathbb R^n$ (locally).

**Lagrangian and action.** A function $L(q, \dot q, t)$, for mechanics $L = T - V$, and the functional
$S[q] = \int_{t_0}^{t_1}L(q(t), \dot q(t), t)\,dt$ on $C^2$ paths with fixed endpoints $q(t_0) = a$, $q(t_1) = b$.

**First variation.** $\delta S[q; \eta] = \frac{d}{d\epsilon}S[q + \epsilon\eta]\big|_{\epsilon=0}$. A path is **stationary** if $\delta S[q; \eta] = 0$ for every
$C^2$ variation $\eta$ with $\eta(t_0) = \eta(t_1) = 0$.

**Hamilton's principle.** The physical motion between $(t_0, a)$ and $(t_1, b)$ is a stationary path of $S$.

## 4. Worked examples

**(a) The action of a throw.** $m = 1$, a ball thrown up and caught at the same height after $T = 2$ s follows
$y = \frac12gt(T - t)$. Its action is $S_0 = -g^2T^3/24 = -32.08$. Adding $a\sin(\pi t/T)$ raises it by exactly
$a^2\pi^2/4T = 1.234a^2$; adding $\sin(2\pi t/T)$ raises it by $\pi^2/T = 4.935$. A "tent" path, rising and falling at
constant speed to the same peak, costs $8.02$ more.

**(b) Polar coordinates.** A particle in a plane with a central potential: $L = \frac12m(\dot r^2 + r^2\dot\phi^2) - V(r)$.
For $\phi$: $\frac{d}{dt}(mr^2\dot\phi) = 0$, conservation of angular momentum. For $r$: $m\ddot r = mr\dot\phi^2 - V'(r)$. The centrifugal term
appears automatically. This is the start of <a href="/physics/mechanics/orbits/">Kepler's problem</a>.

**(c) A bead on a rotating hoop.** A bead slides on a hoop of radius $R$ spinning at $\Omega$ about its vertical
diameter. With $\theta$ measured from the bottom, $L = \frac12mR^2(\dot\theta^2 + \Omega^2\sin^2\theta) + mgR\cos\theta$. Euler–Lagrange:
$\ddot\theta = \sin\theta(\Omega^2\cos\theta - g/R)$. For $\Omega^2 < g/R$ the bottom is the only stable point. Above, the bead
settles at $\cos\theta = g/R\Omega^2$, off to the side: a symmetry-breaking bifurcation, found without any forces.

**(d) Fermat and Snell.** Light from $(0, 1)$ in a medium with speed $1$ to $(2, -1)$ in a medium with speed $1/1.5$.
Minimising the travel time over the crossing point gives $x = 1.3627$, and $\sin i/\sin r = 1.5000$.

## 5. Faded example

Atwood's machine by Lagrange: masses $m_1, m_2$ on a light string over a pulley. Let $x$ be the drop of $m_1$.

1. $T = \frac12(m_1 + m_2)\dot x^2$ and $V = -m_1gx + m_2gx$, so $L = $ ____.
2. Euler–Lagrange: $(m_1 + m_2)\ddot x = $ ____.
3. So $\ddot x = $ ____, and the tension never appeared.

*(Answers: $L = \frac12(m_1 + m_2)\dot x^2 + (m_1 - m_2)gx$; $(m_1 - m_2)g$; $\frac{m_1 - m_2}{m_1 + m_2}g$.)*

## 6. Quick checks

1. $L = \frac12m\dot x^2 - \frac12kx^2$. Write the Euler–Lagrange equation. *($m\ddot x = -kx$.)*
2. Which coordinate is ignorable in $L = \frac12(\dot r^2 + r^2\dot\phi^2) - V(r)$, and what's conserved? *($\phi$; $r^2\dot\phi$.)*
3. Adding $\frac{d}{dt}f(q, t)$ to $L$: does it change the equations of motion? *(No: it adds $f(q_1, t_1) - f(q_0, t_0)$ to $S$, a constant for fixed endpoints.)*
4. What does $\partial L/\partial\dot q$ equal for $L = \frac12m\dot x^2 - V$? *(The momentum $m\dot x$.)*

## 7. Theory

### The fundamental lemma

**Lemma 1.** If $g$ is continuous on $[t_0, t_1]$ and $\int_{t_0}^{t_1}g\,\eta\,dt = 0$ for every $C^2$ function $\eta$ vanishing at the
endpoints, then $g \equiv 0$.

*Proof.* Suppose $g(s) > 0$ at some interior $s$. By continuity $g > 0$ on some $(s - \delta, s + \delta)$. Take
$\eta = (\delta^2 - (t - s)^2)^3$ there and $0$ elsewhere: it is $C^2$, nonnegative and positive inside, so $\int g\eta > 0$.
That's a contradiction. Endpoints follow by continuity. ∎

### The Euler–Lagrange equations

**Theorem 2.** If $L$ is $C^2$, a $C^2$ path $q$ is stationary for $S$ if and only if, for each $i$,
$$\frac{d}{dt}\frac{\partial L}{\partial\dot q_i} = \frac{\partial L}{\partial q_i}.$$

*Proof.* By the <Ref to="math/calculus/multivariable-chain-rule">chain rule</Ref>, differentiating under the integral,
$\delta S = \int\sum_i\big(\frac{\partial L}{\partial q_i}\eta_i + \frac{\partial L}{\partial\dot q_i}\dot\eta_i\big)dt$. Integrate the second term by parts; the boundary term
$\big[\frac{\partial L}{\partial\dot q_i}\eta_i\big]_{t_0}^{t_1}$ vanishes. So $\delta S = \int\sum_i\big(\frac{\partial L}{\partial q_i} - \frac{d}{dt}\frac{\partial L}{\partial\dot q_i}\big)\eta_i\,dt$. Choosing $\eta$ nonzero in one
component at a time and applying Lemma 1 gives each equation. Conversely, if they hold then $\delta S = 0$. ∎

**Corollary (Newton).** For $N$ particles in Cartesian coordinates with
$L = \sum\frac12m_a|\dot{\vec r}_a|^2 - V(\vec r_1, \dots, \vec r_N)$, the equations are $m_a\ddot{\vec r}_a = -\nabla_aV$.
This is the conservative case of <Ref to="physics/mechanics/energy-and-momentum">energy and momentum</Ref>.

**Theorem 3 (coordinate invariance).** Let $q = \phi(Q, t)$ be a smooth change of coordinates, invertible in $Q$ at
each $t$. Define $\tilde L(Q, \dot Q, t) = L(\phi(Q, t), \frac{d}{dt}\phi(Q, t), t)$. Then $q(t)$ solves the Euler–Lagrange equations of $L$ if
and only if $Q(t)$ solves those of $\tilde L$.

*Proof.* The two actions agree path by path: $\tilde S[Q] = S[\phi(Q, \cdot)]$. A variation of $Q$ with fixed endpoints maps
to a variation of $q$ with fixed endpoints and back, so the stationary paths correspond. Apply Theorem 2
on each side. ∎

This is why Lagrangian mechanics is so convenient. Write the energy in whatever coordinates suit
the problem (angles, polar, rotating) and the right equations come out, fictitious forces included.

### Conservation laws

**Theorem 4.** (a) If $q_k$ does not appear in $L$ (it is **cyclic** or **ignorable**), then $p_k = \partial L/\partial\dot q_k$ is constant.
(b) If $L$ does not depend explicitly on $t$, then the **energy function** $h = \sum_i\dot q_i\frac{\partial L}{\partial\dot q_i} - L$ is constant.
For $L = T - V$ with $T$ quadratic in the velocities, $h = T + V$.

*Proof.* (a) is the $k$-th Euler–Lagrange equation. (b) $\frac{dh}{dt} = \sum_i\big(\ddot q_i\frac{\partial L}{\partial\dot q_i} + \dot q_i\frac{d}{dt}\frac{\partial L}{\partial\dot q_i}\big) - \sum_i\big(\frac{\partial L}{\partial q_i}\dot q_i + \frac{\partial L}{\partial\dot q_i}\ddot q_i\big) - \frac{\partial L}{\partial t}$.
The Euler–Lagrange equations cancel the second and third terms, leaving $-\partial L/\partial t = 0$. If $T$ is homogeneous of
degree 2 in $\dot q$, Euler's theorem gives $\sum\dot q_i\partial T/\partial\dot q_i = 2T$, so $h = 2T - (T - V) = T + V$. ∎

Both are cases of <a href="/physics/analytical/noether/">Noether's theorem</a>: every continuous symmetry of the
action gives a conserved quantity. In the rotating hoop, $h = \frac12mR^2(\dot\theta^2 - \Omega^2\sin^2\theta) - mgR\cos\theta$ is conserved
but it is *not* the energy $T + V$: the motor driving the hoop does work.

### The brachistochrone

**Theorem 5.** Among $C^1$ curves $y(x) > 0$ from $(0, 0)$ to $(x_1, y_1)$ (with $y$ measured downward), the descent time
$\int_0^{x_1}\sqrt{\frac{1 + y'^2}{2gy}}\,dx$ is stationary on the cycloid $x = r(\theta - \sin\theta)$, $y = r(1 - \cos\theta)$ through the endpoint.

*Proof.* The integrand $F(y, y') = \sqrt{(1 + y'^2)/y}$ has no explicit $x$, so the analogue of Theorem 4(b), the
**Beltrami identity**, gives $y'\frac{\partial F}{\partial y'} - F = $ const. Computing, $\frac{y'^2}{\sqrt{y(1 + y'^2)}} - \sqrt{\frac{1 + y'^2}{y}} = -\frac{1}{\sqrt{y(1 + y'^2)}}$. So
$y(1 + y'^2) = 2r$ for some constant $r$. Substitute $y = r(1 - \cos\theta)$: then $y'^2 = \frac{2r - y}{y} = \frac{1 + \cos\theta}{1 - \cos\theta} = \cot^2\frac\theta2$, so
$\frac{dx}{d\theta} = \frac{dy/d\theta}{y'} = r\sin\theta\tan\frac\theta2 = r(1 - \cos\theta)$, and $x = r(\theta - \sin\theta)$. ∎

To $(\pi, 2)$ the cycloid has $r = 1$ and the time is $\pi\sqrt{r/g} = 1.003$ s. A straight line takes $1.189$ s, the
circular arc with a vertical start $1.029$ s, and $y = 2(x/\pi)^{1/2}$ takes $1.013$ s. The cycloid is also the
**tautochrone**: released from rest anywhere on it, a bead reaches the bottom in the same time. Huygens
used this to make a pendulum whose period doesn't depend on amplitude.

### Constraints and multipliers

**Theorem 6 (stated).** If the coordinates must satisfy $f(q, t) = 0$, the constrained stationary paths satisfy
$\frac{d}{dt}\frac{\partial L}{\partial\dot q_i} - \frac{\partial L}{\partial q_i} = \lambda(t)\frac{\partial f}{\partial q_i}$ for some multiplier function $\lambda(t)$, together with $f = 0$.

This is <a href="/math/optimisation/lagrange-and-kkt/">Lagrange multipliers</a> in infinite dimensions. For a pendulum in
Cartesian coordinates with $f = x^2 + y^2 - l^2$, the multiplier term $\lambda\nabla f = 2\lambda\vec r$ is the string's tension. Choosing
coordinates that satisfy the constraint automatically ($\theta$) removes it.

### When is the action least?

**Theorem 7.** For the oscillator $L = \frac12\dot q^2 - \frac12\omega^2q^2$, the second variation
$\delta^2S[\eta] = \int_0^T(\dot\eta^2 - \omega^2\eta^2)\,dt$ is positive for every nonzero $\eta$ with $\eta(0) = \eta(T) = 0$ if and only if $T < \pi/\omega$.

*Proof.* Expand $\eta$ in the sine series $\eta = \sum_kc_k\sin(k\pi t/T)$, which is complete for such functions. By orthogonality,
$\delta^2S = \frac T2\sum_kc_k^2\big((k\pi/T)^2 - \omega^2\big)$. Every coefficient is positive iff $(\pi/T)^2 > \omega^2$. ∎

The general statement is Jacobi's theory of **conjugate points**. The action is a true local minimum
until the path reaches the first point where a neighbouring solution from the same start meets it again.
For the oscillator every solution from $q(0) = 0$ returns to $0$ at $t = \pi/\omega$. With $\omega = 1$, the
coefficient of $\sin(\pi t/T)$ is $\frac T4((\pi/T)^2 - 1) = 0.734$ at $T = 2$, $0.073$ at $T = 3$ and $-0.383$ at $T = 4$. For
free fall ($\omega = 0$) there are no conjugate points, so the true path is always the minimum. In general,
"least" is a slogan; "stationary" is the theorem.

### Variational problems in machine learning

**Mean-field variational inference.** Maximise $\mathcal L[q] = \mathbb E_q[\log p(x, z)] - \mathbb E_q[\log q]$ over $q(z) = \prod_iq_i(z_i)$.
Varying one factor $q_j$ under the constraint $\int q_j = 1$ (a multiplier, as in Theorem 6) gives
$\log q_j^*(z_j) = \mathbb E_{q_{-j}}[\log p(x, z)] + \text{const}$. For a correlated Gaussian target with covariance $\begin{pmatrix}1 & 0.9\\ 0.9 & 1\end{pmatrix}$,
the optimum has variances $1/\Lambda_{ii} = 0.19$, far below the true marginal variance 1. Mean field is
overconfident, a known feature of minimising $\mathrm{KL}(q\|p)$. See
<a href="/ml/generative/vaes/">variational autoencoders</a>, where the ELBO is the same functional.

**Adjoints.** Minimising a loss $\ell(x(T))$ subject to $\dot x = f(x, \theta)$ is a constrained variational problem.
Attaching a multiplier $a(t)$ to the dynamics and setting the first variation to zero gives the costate
equation $\dot a = -a^\top\partial_xf$, $a(T) = \nabla\ell$, and $\nabla_\theta\ell = \int_0^Ta^\top\partial_\theta f\,dt$. That is the continuous-time adjoint
method of neural ODEs, and backpropagation is its discrete version.

## 8. Pitfalls

- **Varying the endpoints.** Hamilton's principle fixes $q(t_0)$ and $q(t_1)$. With free endpoints you get extra boundary conditions ($\partial L/\partial\dot q = 0$ there).
- **$L = T + V$.** It's $T - V$. ($T + V$ is the energy; $T - V$ is not conserved and not meant to be.)
- **Velocity-dependent forces.** Friction has no Lagrangian of this simple form; add it as a generalised force on the right, or use Rayleigh's dissipation function.
- **Expecting a minimum.** Stationary paths can be saddles (Theorem 7). Numerical methods that minimise $S$ can fail past a conjugate point.
- **Partial versus total derivatives.** $\partial L/\partial q$ treats $\dot q$ as independent; $\frac{d}{dt}$ follows the path.

## 9. Simulation

[`sims/action.py`](/physics/analytical/least-action/sims/action/) computes the action of the throw and of perturbed paths and
checks the quadratic formulas, and does the oscillator's second variation at three durations. It
times the brachistochrone race on five curves and solves Fermat's problem for Snell's law. It checks
that the true pendulum path makes the discrete action stationary, to $10^{-9}$, and computes the
mean-field variances.

## 12. Connections

- **← <Ref to="physics/mechanics/energy-and-momentum">Energy and momentum</Ref>:** $T$ and $V$ build the Lagrangian; energy conservation is Theorem 4(b).
- **← <Ref to="math/calculus/multivariable-chain-rule">The chain rule</Ref>:** the first variation is a directional derivative in path space.
- **→ <a href="/physics/analytical/hamiltonian/">Hamiltonian mechanics</a>:** the Legendre transform of $L$ in the velocities.
- **→ <a href="/physics/analytical/noether/">Noether's theorem</a>:** symmetries of the action give conservation laws.
- **→ <a href="/math/optimisation/lagrange-and-kkt/">Lagrange multipliers</a>:** constraints in finite and infinite dimensions.
- **→ <a href="/ml/generative/vaes/">Variational autoencoders</a>:** optimising the ELBO, a functional over distributions.
- **→ <a href="/ml/generative/flow-matching/">Flow matching</a>:** learning flows that transport one density to another, the dynamic form of optimal transport.
- **→ <a href="/physics/quantum/schrodinger/">Quantum mechanics</a>:** Feynman's path integral weights every path by $e^{iS/\hbar}$; the classical path is where the phases stop cancelling.

## Further reading

- Landau and Lifshitz, *Mechanics*, §1–7: mechanics from the action principle in a few dense pages.
- Susskind and Hrabovsky, *The Theoretical Minimum*, lectures 6–7: the least-action principle for beginners.
- Feynman, *Lectures on Physics* Vol. II, ch. 19: "The Principle of Least Action", a famous lecture transcribed nearly verbatim.
