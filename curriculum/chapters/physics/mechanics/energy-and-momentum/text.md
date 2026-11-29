# Energy, work and momentum

The tour derived the work–energy theorem, compared work along two paths, read motion off a potential
curve and crashed carts together. This text proves the theorems behind those pictures. For a force
field, four conditions are equivalent: the work is path-independent, every loop integral vanishes,
the force is a gradient, and (on a simply connected region) the force is curl-free. It derives energy
conservation and the period of any one-dimensional oscillation from the energy alone, and the
small-oscillation frequency at a minimum. It splits momentum and kinetic energy into centre-of-mass
and internal parts, and solves every two-body collision in one dimension. It ends with the
energy-based view of optimisation and sampling.

Notation: mass $m$, position $\vec r$, velocity $\vec v$, kinetic energy $K = \frac12m|\vec v|^2$, potential energy $U$,
total energy $E = K + U$. For a system of particles $M = \sum m_i$, centre of mass $\vec R$, total momentum $\vec P$.

## 1. Hook: the speed of a falling stone, and of a rocket leaving Earth

How fast must a stone be thrown upward to never come back? Following its motion under the
inverse-square law means solving a nonlinear ODE. With energy it is one line:
$\frac12mv^2 - GMm/R = 0$ gives $v_{\rm esc} = \sqrt{2GM/R} = 11.2$ km/s for Earth. The speed of a circular orbit
skimming the surface, $\sqrt{GM/R} = 7.9$ km/s, needs one more line. Conservation laws turn hard dynamics
into algebra, and in one dimension they solve the problem completely.

## 2. Intuition: bookkeeping that balances

Think of energy as a currency. Kinetic energy is cash in motion, potential energy is cash stored in
the configuration, and conservative forces move cash between the two accounts without fees. Friction
charges a fee: it moves energy out of the mechanical accounts into heat. Momentum is a second
currency, and the third law is a strict rule that every internal transaction is between two parties
and balances exactly. So only outside forces can change the total, and no collision, however messy,
can.

The pictures to keep are the energy landscape and the phase portrait. In one dimension, a particle of
energy $E$ in a potential $U$ is confined to $\{U \le E\}$, slows near the edges and turns at $U = E$.

## 3. Definition

**Work.** The work done by a force field $\vec F$ along a path $\gamma$ from $A$ to $B$ is the line integral
$W_\gamma = \int_\gamma\vec F\cdot d\vec r = \int_{t_A}^{t_B}\vec F(\vec r(t))\cdot\dot{\vec r}(t)\,dt$. **Power** is $P = \vec F\cdot\vec v$.

**Conservative force.** $\vec F$ is conservative on a region $\Omega$ if there is a function $U : \Omega \to \mathbb R$, the
**potential energy**, with $\vec F = -\nabla U$ (<Ref to="math/calculus/gradients">gradients</Ref>). $U$ is defined up to an additive constant.

**Momentum and centre of mass.** $\vec p = m\vec v$; for a system, $\vec P = \sum_i m_i\vec v_i$ and $\vec R = \frac1M\sum_i m_i\vec r_i$.

**Collisions in one dimension.** Bodies with velocities $u_1, u_2$ before and $v_1, v_2$ after. The
**coefficient of restitution** $e \in [0, 1]$ is defined by $v_2 - v_1 = -e(u_2 - u_1)$: $e = 1$ is elastic, $e = 0$
perfectly inelastic.

## 4. Worked examples

**(a) A skateboard drop.** From rest at height 3 m, $mgh = \frac12mv^2$ gives $v = \sqrt{2gh} = 7.67$ m/s at the
bottom, for any frictionless track shape.

**(b) A cart crash.** A 1 kg cart at 4 m/s hits a 3 kg cart at rest. The centre of mass moves at
$V = 4/4 = 1$ m/s.
- Elastic: $v_1 = -2$ m/s, $v_2 = 2$ m/s. Momentum $-2 + 6 = 4$ ✓, energy $2 + 6 = 8$ J ✓.
- $e = 0.5$: $v_1 = -0.5$, $v_2 = 1.5$; energy $3.5$ J, so $4.5$ J lost.
- Stuck together ($e = 0$): both at 1 m/s, energy $2$ J, so 6 J lost.

In every case at least $\frac12MV^2 = 2$ J survives.

**(c) The ballistic pendulum.** A 10 g bullet embeds in a 2 kg block hanging on strings, which swings up
10 cm. Energy conservation *after* the impact gives the block's speed: $V = \sqrt{2gh} = 1.40$ m/s. Momentum
conservation *during* the impact gives the bullet's: $v = \frac{m + M}{m}V = 282$ m/s. Using energy across the
impact would be wrong: only $m/(m + M) = 0.50\%$ of the bullet's kinetic energy survives it.

**(d) Walking on a boat.** A 60 kg person walks 4 m along a 120 kg boat on still water. No horizontal
external force acts, so the centre of mass stays put: the boat slides back $\frac{60}{180}\times 4 = 1.33$ m and
the person moves $2.67$ m relative to the shore.

## 5. Faded example

A 1200 kg car climbs a 5% grade (5 m up per 100 m along the road) at a steady 25 m/s. Ignoring drag and
rolling resistance, what power does the engine deliver?

1. At steady speed $K$ is constant, so the engine's power equals the rate of gain of potential energy: $P = mg\,\frac{dh}{dt}$.
2. The road's angle has $\tan\theta = 0.05$, so $\frac{dh}{dt} = v\sin\theta = $ ____ m/s.
3. $P = $ ____ kW.

*(Answers: $\sin\theta = 0.05/\sqrt{1.0025} = 0.0499$, so $dh/dt = 1.248$ m/s and $P = 14.7$ kW.)*

## 6. Quick checks

1. A force does $+30$ J of work on the way out along one path and $-20$ J on the way back along another.
   Is it conservative? *(No: the loop integral is 10 J $\ne 0$.)*
2. Where on the curve $U(x) = x^4 - 2x^2$ are the equilibria, and which are stable? *($U' = 4x^3 - 4x = 0$ at
   $0, \pm1$; $U'' = 12x^2 - 4$ is $-4$ at $0$ (unstable) and $8$ at $\pm1$ (stable).)*
3. Why can a perfectly inelastic collision never lose all the kinetic energy unless $\vec P = 0$?
   *($\frac12MV_{\rm cm}^2 = P^2/2M$ is untouched by internal forces.)*
4. A ball hits a wall elastically. Is its momentum conserved? *(No: the wall exerts an external force. The
   ball-plus-Earth system's momentum is, and Earth's recoil is too small to see.)*

## 7. Theory

### The work–energy theorem

**Theorem 1.** If a particle moves under net force $\vec F$, then $K(B) - K(A) = \int_A^B\vec F\cdot d\vec r$ along its actual path.

*Proof.* $\frac{dK}{dt} = m\vec v\cdot\dot{\vec v} = \vec v\cdot\vec F$ by Newton's second law
(<Ref to="physics/mechanics/kinematics-and-newton">Newton's laws</Ref>). Integrate in $t$ and use $d\vec r = \vec v\,dt$. ∎

### When does a potential exist?

**Theorem 2.** Let $\vec F$ be continuous on an open connected set $\Omega \subseteq \mathbb R^n$. The following are equivalent:
(i) $\int_\gamma\vec F\cdot d\vec r$ depends only on the endpoints of $\gamma$; (ii) $\oint_\gamma\vec F\cdot d\vec r = 0$ for every closed path;
(iii) $\vec F = -\nabla U$ for some $C^1$ function $U$.
If $\vec F$ is $C^1$, (iii) implies (iv): $\partial_iF_j = \partial_jF_i$ for all $i, j$ (in $\mathbb R^3$, $\nabla\times\vec F = 0$). If also $\Omega$ is
simply connected, (iv) implies (iii).

*Proof.* (i)⇔(ii): a closed loop is two paths from $A$ to $B$, one reversed. (iii)⇒(i): along $\gamma$,
$\vec F\cdot\dot{\vec r} = -\frac{d}{dt}U(\vec r(t))$, so the integral is $U(A) - U(B)$. (i)⇒(iii): fix $O$ and define
$U(\vec x) = -\int_O^{\vec x}\vec F\cdot d\vec r$, well defined by (i). To differentiate it, extend the path by a straight
segment from $\vec x$ to $\vec x + h\hat e_i$: $U(\vec x + h\hat e_i) - U(\vec x) = -\int_0^hF_i(\vec x + s\hat e_i)\,ds$, so $\partial_iU = -F_i$ by
continuity. (iii)⇒(iv): mixed partials of a $C^2$ function commute. (iv)⇒(iii) on simply connected
sets is the Poincaré lemma; for a star-shaped region, $U(\vec x) = -\int_0^1\vec F(t\vec x)\cdot\vec x\,dt$ works by direct differentiation. ∎

The tour's swirl $\vec F = (-y, x)$ has $\partial_xF_y - \partial_yF_x = 2$, so by Green's theorem its loop integral is twice
the enclosed area. Along the straight path from $(0, 0)$ to $(1, 1)$ the work is $0$; via $(1, 0)$ it is $1$; the
difference is the loop around the triangle, $2 \times \frac12$. For the conservative field $\vec F = -\nabla(x^2 + y^2 + y)$
both give $-3$. The hypothesis "simply connected" matters. On the plane with the origin removed,
$\vec F = (-y, x)/(x^2 + y^2)$ is curl-free but has loop integral $2\pi$ around the origin, so it has no global potential.

**Theorem 3 (conservation of energy).** If every force on a particle is conservative, $\vec F = -\nabla U$, then
$E = \frac12m|\vec v|^2 + U(\vec r)$ is constant in time. More generally, $\frac{dE}{dt} = \vec F_{\rm nc}\cdot\vec v$, the power of the
non-conservative forces.

*Proof.* $\frac{d}{dt}U(\vec r) = \nabla U\cdot\vec v$; add Theorem 1's $\frac{dK}{dt} = (\vec F_{\rm nc} - \nabla U)\cdot\vec v$. ∎

Friction and drag have $\vec F_{\rm nc}\cdot\vec v < 0$, so $E$ decreases: they make $E$ a **Lyapunov function**.
A ball rolling in a bowl with friction must come to rest at a local minimum of $U$. This is the
physical picture behind <a href="/math/optimisation/momentum-and-adam/">gradient descent with momentum</a>: the "heavy ball"
loses energy to friction and settles in a minimum, while its momentum carries it along shallow valleys
and over small bumps faster than plain gradient descent.

### One-dimensional motion is solved by quadrature

**Theorem 4.** For $m\ddot x = -U'(x)$, energy conservation gives $\dot x = \pm\sqrt{2(E - U(x))/m}$, so the time to go from
$x_0$ to $x$ is $t = \int_{x_0}^x\frac{dx'}{\sqrt{2(E - U(x'))/m}}$. If the motion is confined between simple turning
points $a < b$ (where $U(a) = U(b) = E$ and $U' \ne 0$), it is periodic with period
$$T(E) = 2\int_a^b\frac{dx}{\sqrt{2(E - U(x))/m}}.$$

*Proof.* Separate variables in $\dot x = \sqrt{2(E - U)/m}$ on a stretch where $\dot x > 0$. Near a simple turning point,
$E - U(x) \approx |U'(a)|(x - a)$, so the integrand is $O(|x - a|^{-1/2})$ and integrable: the particle reaches the
turning point in finite time, where $\dot x = 0$ and $\ddot x \ne 0$, and turns back. By time-reversal symmetry the
return trip takes as long. ∎

For the pendulum ($m = 1$, $U = \frac gL(1 - \cos\theta)$) this gives $T = 4\sqrt{L/g}\,K(\sin^2\frac{\theta_0}2)$, with $K$ the complete
elliptic integral. For $L = 1$ m the small-angle period is 2.006 s. Exact periods: 2.010 s at 10°, 2.086 s at
45°, 2.368 s at 90° and 4.894 s at 170°. As $\theta_0 \to 180°$ the period diverges: a pendulum balanced upside
down takes forever to fall. In the double well $(x^2 - 1)^2$ with $m = 1$, the period at $E = 0.5$ (turning
points 0.541 and 1.307) is 2.519; just above the barrier, at $E = 1.2$, it is 5.685.

**Theorem 5 (small oscillations).** If $U'(x^*) = 0$ and $U''(x^*) = k > 0$, motion near $x^*$ is approximately simple
harmonic with $\omega = \sqrt{k/m}$, and $T(E) \to 2\pi\sqrt{m/k}$ as $E \to U(x^*)$.

*Proof.* Taylor: $U(x) = U(x^*) + \frac12k(x - x^*)^2 + O((x - x^*)^3)$. With the quadratic part alone,
$\int_a^b\frac{dx}{\sqrt{2(E - U)/m}} = \pi\sqrt{m/k}$ exactly (the substitution $x - x^* = A\sin\phi$); the cubic correction
changes the integral by $O(A)$ as the amplitude $A \to 0$. ∎

This is why oscillators are everywhere: every smooth well looks quadratic at the bottom
(<a href="/physics/mechanics/oscillators/">oscillators</a>). For the double well $U'' = 8$ at $x = \pm1$, giving period
$2\pi/\sqrt8 = 2.221$.

### Momentum, centre of mass and the split of kinetic energy

**Theorem 6.** For a system of particles with internal forces obeying the third law,
$M\ddot{\vec R} = \vec F_{\rm ext}$. In particular $\vec P = M\dot{\vec R}$ is constant if $\vec F_{\rm ext} = 0$.

*Proof.* $M\vec R = \sum m_i\vec r_i$; differentiate twice and sum Newton's laws; internal forces cancel in pairs. ∎

**Theorem 7 (König).** Write $\vec v_i = \vec V + \vec v_i'$ with $\vec V = \dot{\vec R}$. Then $K = \frac12MV^2 + \sum\frac12m_i|\vec v_i'|^2$.

*Proof.* Expand $|\vec V + \vec v_i'|^2$; the cross term is $\vec V\cdot\sum m_i\vec v_i' = 0$, since velocities relative to the centre of
mass have zero total momentum. ∎

### Every 1-D two-body collision

**Theorem 8.** For masses $m_1, m_2$ with velocities $u_1, u_2$, momentum conservation and restitution $e$ give
$$v_i = V - e(u_i - V), \qquad V = \frac{m_1u_1 + m_2u_2}{m_1 + m_2},$$
and the kinetic energy lost is $\Delta K = (1 - e^2)\cdot\frac12\mu(u_1 - u_2)^2$, with reduced mass $\mu = \frac{m_1m_2}{m_1 + m_2}$.

*Proof.* In the centre-of-mass frame the velocities are $u_i - V$, with $m_1(u_1 - V) + m_2(u_2 - V) = 0$. Restitution
scales the relative velocity by $-e$; with zero total momentum, this forces each CM-frame velocity to
scale by $-e$. By König, the internal kinetic energy is $\frac12\mu(u_1 - u_2)^2$, and it is multiplied by $e^2$. ∎

Two consequences. Equal masses in an elastic collision swap velocities, which is Newton's cradle. And a
light ball bouncing elastically off a very heavy one at rest rebounds with almost its full speed, since
$v_1 = -u_1\frac{m_2 - m_1}{m_1 + m_2} \to -u_1$. In 2-D and 3-D, momentum and energy give four equations for six unknowns in
an elastic collision; the missing two depend on the geometry of impact. That's why billiards is a game of skill.

### Energy, sampling and optimisation

A particle with friction loses energy until it rests at a minimum of $U$; with friction *and* thermal
noise it never settles, and its position samples $e^{-U/kT}$
(<a href="/physics/stochastic/langevin/">Langevin dynamics</a>). Without friction, energy is exactly conserved. That is the
property <Ref to="math/statistics/mcmc">Markov chain Monte Carlo</Ref> exploits in
<a href="/physics/analytical/hamiltonian-monte-carlo/">Hamiltonian Monte Carlo</a>: treat $-\log p(x)$ as a potential, give the
point a random momentum, and let it roll. Energy conservation keeps the proposal on a level set of
$U + K$, so a move to a distant point is accepted almost surely.

## 8. Pitfalls

- **Energy across an impact.** Collisions conserve momentum, not kinetic energy (unless elastic). Use momentum across the impact, energy before and after it (ballistic pendulum).
- **Forgetting the sign of work.** Gravity does negative work on a rising ball. $W = -\Delta U$, not $+\Delta U$.
- **"Curl-free means conservative."** Only on a simply connected region. $(-y, x)/(x^2 + y^2)$ is the classic counterexample.
- **Momentum conservation with an external force.** A ball bouncing off the floor doesn't conserve its own momentum. Choose the system so that the forces you can't compute are internal.
- **The zero of potential energy.** Only differences of $U$ matter. Don't compare potential energies computed with different reference points.

## 9. Simulation

[`sims/energy.py`](/physics/mechanics/energy-and-momentum/sims/energy/) recomputes the line integrals on both fields and the cart collisions
at three restitutions. It also does the ballistic pendulum, escape and orbital speeds, and pendulum
periods two ways (elliptic integral by AGM, and direct quadrature). The rest are the double-well periods
from the energy integral, the boat problem, and the climbing car.

## 12. Connections

- **← <Ref to="physics/mechanics/kinematics-and-newton">Newton's laws</Ref>:** the work–energy theorem and momentum conservation are integrals of $F = ma$ and the third law.
- **← <Ref to="math/calculus/gradients">Gradients</Ref>:** a conservative force is minus the gradient of the potential; level sets of $U$ are perpendicular to $\vec F$.
- **→ <Ref to="math/statistics/mcmc">MCMC</Ref>:** Hamiltonian Monte Carlo moves a particle on the energy landscape $-\log p$.
- **→ <a href="/physics/mechanics/oscillators/">Oscillators</a>:** the motion near any minimum of $U$.
- **→ <a href="/physics/mechanics/orbits/">Orbits</a>:** energy and angular momentum reduce Kepler's problem to one dimension.
- **→ <a href="/physics/analytical/least-action/">Least action</a>:** energy reappears as the conserved quantity of time-independent Lagrangians.
- **→ <a href="/physics/analytical/noether/">Noether's theorem</a>:** energy from time-translation symmetry, momentum from space-translation symmetry.

## Further reading

- Kleppner and Kolenkow, *An Introduction to Mechanics*, ch. 4–5: momentum, work, energy and the conditions for a potential.
- Morin, *Introduction to Classical Mechanics*, ch. 5: conservation of energy and momentum, with excellent problems.
- Feynman, *Lectures on Physics* Vol. I, ch. 4 and 13–14: what energy is, and work and potential energy.
