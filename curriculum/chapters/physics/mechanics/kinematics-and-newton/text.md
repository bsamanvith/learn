# Kinematics and Newton's laws

The tour treated velocity and acceleration as slopes, stated the three laws, drew a free-body
diagram for a block on a slope, added air drag to a projectile and watched a ball curve on a
carousel. This text makes each step precise. It derives the constant-acceleration formulas, solves
linear and quadratic drag exactly, and shows that Newton's second law is invariant under Galilean
boosts. It proves that the third law conserves total momentum. It derives the fictitious forces of a
rotating frame from the derivative of a rotating vector, and it says when $F = ma$ has a unique solution.
It ends with the simplest numerical integrator and its error.

Notation: position $\vec x(t) \in \mathbb R^3$, velocity $\vec v = \dot{\vec x}$, acceleration $\vec a = \ddot{\vec x}$,
mass $m$, momentum $\vec p = m\vec v$, $g = 9.81$ m/s². Dots are time derivatives.

## 1. Hook: why a feather and a hammer fall together, but not here

On the Moon in 1971, David Scott dropped a hammer and a falcon feather. They landed together, as
Galileo had argued: in free fall every body has the same acceleration, because gravity's pull $mg$ is
proportional to the mass it has to accelerate. On Earth the feather drifts down, because air drag
does not scale with mass. Both facts come out of one equation, $m\ddot x = -mg + F_{\rm drag}$, once we
know how to solve it.

## 2. Intuition: state, rate, step

The **state** of a particle is its position and velocity. Newton's second law tells you the **rate** at
which the state changes: $\dot{\vec x} = \vec v$, $\dot{\vec v} = \vec F/m$. Knowing the state now and the forces,
you can **step** forward. Kinematics is the bookkeeping (slopes and areas); dynamics is the rule that
supplies the acceleration. The first law is the special case $\vec F = 0$: the rate of change of
velocity is zero, so velocity is constant.

Forces come from interactions: gravity, contact (normal force and friction), tension, springs, drag.
The third law says each interaction produces a pair, one on each body. A free-body diagram is the
discipline of drawing only the half of each pair that acts on the body you're studying.

## 3. Definition

**Kinematics.** For a trajectory $\vec x(t)$, the velocity is $\vec v(t) = \dot{\vec x}(t)$ and the acceleration
$\vec a(t) = \ddot{\vec x}(t)$ (<Ref to="math/calculus/derivatives">derivatives</Ref>, taken
componentwise on <Ref to="math/linalg/vectors-and-dot-product">vectors</Ref>). Conversely,
$\vec v(t) = \vec v(0) + \int_0^t\vec a$ and $\vec x(t) = \vec x(0) + \int_0^t\vec v$.

**Newton's laws.** There exist **inertial frames**, in which:

1. a body with zero net force has constant velocity;
2. the net force on a body equals the rate of change of its momentum, $\vec F_{\rm net} = \dot{\vec p}$;
3. the forces two bodies exert on each other are equal in size, opposite in direction, and (in the
   strong form) directed along the line joining them: $\vec F_{AB} = -\vec F_{BA}$.

**Contact forces.** The **normal force** $N$ is perpendicular to a surface and as large as needed to
stop penetration. **Static friction** has size at most $\mu_sN$, as large as needed to prevent
sliding. **Kinetic friction** has size $\mu_kN$, opposite the sliding velocity, with $\mu_k \le \mu_s$
(Coulomb's empirical laws, independent of contact area and speed to a first approximation).

**Drag.** A body moving at speed $v$ through a fluid feels a force opposite $\vec v$. At low Reynolds
number it is linear, $\vec F = -b\vec v$ (Stokes: $b = 6\pi\eta a$ for a sphere); at the high Reynolds numbers of
everyday objects in air it is quadratic, $\vec F = -k|\vec v|\vec v$ with $k = \frac12\rho C_dA$.

## 4. Worked examples

**(a) Stopping distance.** A car at 100 km/h ($27.8$ m/s) brakes at $7.0$ m/s². From
$v^2 = v_0^2 + 2a\Delta x$ with $v = 0$: $\Delta x = v_0^2/2|a| = 55.2$ m, taking $t = v_0/|a| = 3.97$ s. A 1.5 s reaction
time adds $1.5 \times 27.8 = 41.7$ m at full speed, for 96.9 m in all. Stopping distance grows with the
*square* of speed: at twice the speed, braking takes four times as far.

**(b) Atwood machine.** Masses $m_1 = 3$ kg and $m_2 = 2$ kg hang over a light, frictionless pulley.
Free-body diagrams, with $a$ positive when $m_1$ goes down: $m_1a = m_1g - T$ and $m_2a = T - m_2g$. Adding,
$a = \frac{m_1 - m_2}{m_1 + m_2}g = 1.962$ m/s²; then $T = \frac{2m_1m_2}{m_1 + m_2}g = 23.54$ N, between the two
weights (29.4 N and 19.6 N), as it must be.

**(c) The incline.** With $\mu_s = 0.5$ and $\mu_k = 0.4$: at $20°$, $\tan 20° = 0.364 < 0.5$, so static friction
holds the block. The critical angle is $\arctan 0.5 = 26.6°$. At $30°$, $a = g(\sin 30° - 0.4\cos 30°) = 1.51$ m/s²;
at $40°$, $3.30$ m/s².

**(d) A baseball's terminal speed.** $m = 0.145$ kg, diameter $7.4$ cm, $C_d \approx 0.35$, $\rho = 1.2$ kg/m³:
$k = \frac12\rho C_dA = 9.03\times10^{-4}$ kg/m and $v_t = \sqrt{mg/k} = 39.7$ m/s. For a ping-pong ball
($2.7$ g, $4.0$ cm) it is $8.6$ m/s; for a 2 mm raindrop, $6.6$ m/s.

## 5. Faded example

A 2 kg box is pulled across a floor ($\mu_k = 0.3$) by a rope at $30°$ above horizontal with tension 15 N.
Find its acceleration.

1. Forces on the box: weight $mg = 19.62$ N down, tension 15 N at $30°$, normal $N$ up, friction $\mu_kN$ backwards.
2. Vertical: no acceleration, so $N + 15\sin 30° - 19.62 = 0$, giving $N = $ ____.
3. Horizontal: $2a = 15\cos 30° - 0.3N$, so $a = $ ____.

*(Answers: $N = 12.12$ N, since pulling upward unloads the floor; $a = (12.99 - 3.64)/2 = 4.68$ m/s².)*

## 6. Quick checks

1. Position $x(t) = t^3 - 6t^2 + 9t$. When is the particle at rest, and what is its acceleration then?
   *(At $t = 1$ and $t = 3$; $a = 6t - 12 = -6$ and $+6$.)*
2. Why does the mass cancel in the incline's critical angle? *(Both the driving force $mg\sin\theta$ and the
   maximum friction $\mu_smg\cos\theta$ are proportional to $m$.)*
3. A lift accelerates upward at $2$ m/s². What does a scale read under a 70 kg person?
   *($N = m(g + a) = 827$ N, as if they weighed 84 kg.)*
4. Name the reaction to the Earth's pull on the Moon. *(The Moon's pull on the Earth, equal and opposite.)*

## 7. Theory

### Constant acceleration

**Theorem 1.** If $\vec a$ is constant, then $\vec v(t) = \vec v_0 + \vec at$, $\vec x(t) = \vec x_0 + \vec v_0t + \frac12\vec at^2$, and along any
single axis $v^2 - v_0^2 = 2a(x - x_0)$.

*Proof.* Integrate $\dot{\vec v} = \vec a$ once and $\dot{\vec x} = \vec v$ once more, using the fundamental theorem of
calculus. For the third, $\frac{d}{dt}(v^2) = 2v\dot v = 2a\dot x$; integrate from $0$ to $t$. ∎

The third identity is energy conservation in disguise: multiply by $\frac12m$ and it reads "change in
kinetic energy equals force times distance" (the work–energy theorem of
<a href="/physics/mechanics/energy-and-momentum/">the next chapter</a>).

### Galilean relativity

**Theorem 2.** Let $\vec x' = \vec x - \vec Vt - \vec c$ for a constant velocity $\vec V$. If the forces depend only on
relative positions and relative velocities of the bodies, then $m\ddot{\vec x} = \vec F$ holds in the primed
frame exactly when it holds in the unprimed one.

*Proof.* $\ddot{\vec x}' = \ddot{\vec x}$, and relative positions $\vec x_i' - \vec x_j' = \vec x_i - \vec x_j$ and relative velocities are
unchanged by the boost. ∎

So no experiment inside a smoothly moving train can tell you its speed. Velocities are relative;
accelerations are not. (Einstein kept the principle and changed the transformation:
<a href="/physics/relativity/special-relativity/">special relativity</a>.)

### Momentum and the third law

**Theorem 3.** For $n$ particles with internal forces $\vec F_{ij}$ (on $i$ from $j$) obeying the third law and
external forces $\vec F_i^{\rm ext}$, the total momentum $\vec P = \sum_i\vec p_i$ satisfies $\dot{\vec P} = \sum_i\vec F_i^{\rm ext}$.

*Proof.* $\dot{\vec P} = \sum_i\big(\vec F_i^{\rm ext} + \sum_{j\ne i}\vec F_{ij}\big)$. The double sum pairs $\vec F_{ij}$ with $\vec F_{ji} = -\vec F_{ij}$, so it
vanishes. ∎

With the strong form (forces along the joining line), the internal torques also cancel in pairs and
angular momentum is conserved too. An isolated system's momentum is constant, which is why a gun
recoils and a rocket works.

### Drag

**Theorem 4 (linear drag).** $m\dot v = mg - bv$ with $v(0) = 0$ has $v(t) = v_t(1 - e^{-t/\tau})$ with $v_t = mg/b$, $\tau = m/b$.

*Proof.* The equation is linear: $\frac{d}{dt}(v - v_t) = -(v - v_t)/\tau$, so $v - v_t = -v_te^{-t/\tau}$. ∎

After one $\tau$ the speed is $63.2\%$ of terminal; after $3\tau$, $95.0\%$. The same equation describes a
Brownian grain's velocity relaxing in $\tau = m/\gamma$ (<a href="/physics/stochastic/brownian-motion/">Brownian motion</a>), an RC circuit charging
and an exponential moving average.

**Theorem 5 (quadratic drag, falling from rest).** $m\dot v = mg - kv^2$ with $v(0) = 0$ has
$$v(t) = v_t\tanh(gt/v_t), \qquad x(t) = \frac{v_t^2}{g}\ln\cosh(gt/v_t), \qquad v_t = \sqrt{mg/k}.$$

*Proof.* Separate: $\frac{dv}{1 - v^2/v_t^2} = g\,dt$. The left side integrates to $v_t\,\mathrm{artanh}(v/v_t)$, giving $v$.
Integrate $\tanh$ for $x$. ∎

A dropped baseball has $v = 30.0$ m/s after 4 s (free fall would give 39.2) and reaches $95\%$ of $v_t$ after
$\frac{v_t}{g}\mathrm{artanh}(0.95) = 7.41$ s. For large $t$, $x \approx v_tt - \frac{v_t^2}{g}\ln 2$: a constant-speed fall that started
late.

With horizontal motion the components couple through $|\vec v|$:
$\ddot x = -\frac km\sqrt{\dot x^2 + \dot y^2}\,\dot x$, $\ddot y = -g - \frac km\sqrt{\dot x^2 + \dot y^2}\,\dot y$. There is no closed form; the tour's
figure integrates it with fourth-order Runge–Kutta. For a baseball at 30 m/s the range at $45°$ is $64.8$ m
against 91.7 m in vacuum, and the best angle is about $42°$; at 45 m/s, about $40°$.

### Rotating frames

Let a frame rotate with constant angular velocity $\vec\omega$. A vector $\vec A$ fixed in the rotating frame
changes in the inertial frame at the rate $\dot{\vec A} = \vec\omega\times\vec A$ (it is carried around a circle).

**Lemma.** For any vector $\vec A(t)$, $\big(\frac{d\vec A}{dt}\big)_{\rm in} = \big(\frac{d\vec A}{dt}\big)_{\rm rot} + \vec\omega\times\vec A$.

*Proof.* Write $\vec A = \sum_iA_i\hat e_i$ in the rotating basis. Then $\frac{d}{dt}\vec A = \sum_i\dot A_i\hat e_i + \sum_iA_i\dot{\hat e}_i$; the first sum
is the rotating-frame derivative and $\dot{\hat e}_i = \vec\omega\times\hat e_i$. ∎

**Theorem 6.** In the rotating frame,
$$m\vec a_{\rm rot} = \vec F - 2m\,\vec\omega\times\vec v_{\rm rot} - m\,\vec\omega\times(\vec\omega\times\vec r).$$

*Proof.* Apply the lemma to $\vec r$: $\vec v_{\rm in} = \vec v_{\rm rot} + \vec\omega\times\vec r$. Apply it again to $\vec v_{\rm in}$:
$\vec a_{\rm in} = \frac{d}{dt}\big|_{\rm rot}(\vec v_{\rm rot} + \vec\omega\times\vec r) + \vec\omega\times(\vec v_{\rm rot} + \vec\omega\times\vec r) = \vec a_{\rm rot} + 2\vec\omega\times\vec v_{\rm rot} + \vec\omega\times(\vec\omega\times\vec r)$. Set
$m\vec a_{\rm in} = \vec F$ and rearrange. ∎

(If $\vec\omega$ varies there is a third, **Euler** term $-m\dot{\vec\omega}\times\vec r$.) The centrifugal term points away
from the axis with size $m\omega^2r_\perp$; at the equator it is $\Omega^2R_\oplus = 0.034$ m/s², $0.35\%$ of $g$. The
Coriolis term is perpendicular to the velocity, so it does no work: it bends paths without changing
speeds. A stone dropped 100 m at the equator lands $\frac13\Omega gt^3 = 22$ mm east of the plumb line.

### Existence and uniqueness

**Theorem 7 (stated).** Write Newton's law as the first-order system $\dot{\vec x} = \vec v$, $\dot{\vec v} = \vec F(\vec x, \vec v, t)/m$.
If $\vec F$ is continuous in $t$ and Lipschitz in $(\vec x, \vec v)$, then for every initial state there is exactly one
solution on some interval around $t = 0$ (Picard–Lindelöf). If $\vec F$ is globally Lipschitz, the solution
exists for all time.

Newtonian determinism is this theorem. It can fail when forces are not Lipschitz. In *Norton's dome*,
a surface whose height is $h(r) \propto -r^{3/2}$, the tangential force is $\propto\sqrt r$. A ball resting at the top can stay
there forever or start sliding at any moment, and both obey $F = ma$. Physical forces are smooth enough
that this doesn't happen in practice. See <a href="/math/ode/odes-and-flows/">ODEs and flows</a>.

### Euler's method

The simplest integrator steps $\vec x \leftarrow \vec x + h\vec v$, $\vec v \leftarrow \vec v + h\vec F/m$. For free fall it gives, after
$n = T/h$ steps, $x_n = -\frac12gT^2 + \frac12gTh$, an error of $\frac12gTh$: first order in $h$ (0.981 m after 2 s
with $h = 0.1$, 0.098 m with $h = 0.01$). Higher-order methods such as RK4 do better per step. For long
runs of conservative motion, *symplectic* methods do better still, because they don't let the
energy drift (<a href="/physics/analytical/hamiltonian/">Hamiltonian mechanics</a>). In optimisation,
gradient descent is Euler's method on $\dot x = -\nabla f$.

## 8. Pitfalls

- **Forces the body exerts.** A free-body diagram shows only forces *on* the body. Third-law partners act on other bodies and never cancel each other in one diagram.
- **"Normal force equals weight."** Only on a level surface with no other vertical forces or acceleration. On a slope it's $mg\cos\theta$; in an accelerating lift it's $m(g + a)$.
- **Static friction is not $\mu_sN$.** That is its *maximum*. A block resting on a gentle slope feels exactly $mg\sin\theta$ of friction.
- **Zero velocity is not zero acceleration**, as the top of a throw shows.
- **Centrifugal force in an inertial frame.** In the ground frame a car turning a corner has no outward force; the friction on the tyres points *inward* and provides the centripetal acceleration.
- **Assuming 45° is optimal.** That needs no drag and launch and landing at the same height.

## 9. Simulation

[`sims/newton.py`](/physics/mechanics/kinematics-and-newton/sims/newton/) recomputes every number in this chapter. It covers stopping
distances, vacuum ranges, three terminal velocities and the tanh solution, the RK4 drag ranges and best
angles, the incline and the Atwood machine. It also computes the Coriolis deflection at the equator, the
carousel's geometry, and Euler's first-order error for free fall.

## 12. Connections

- **← <Ref to="math/calculus/derivatives">Derivatives</Ref>:** velocity and acceleration are first and second derivatives; displacement is an integral.
- **← <Ref to="math/linalg/vectors-and-dot-product">Vectors</Ref>:** forces add as vectors and are resolved into components with dot products.
- **→ <a href="/physics/mechanics/energy-and-momentum/">Energy and momentum</a>:** integrating $F = ma$ along a path or over time gives the conservation laws.
- **→ <a href="/physics/mechanics/oscillators/">Oscillators</a>:** a linear restoring force makes $F = ma$ solvable in closed form, and universal near equilibria.
- **→ <a href="/physics/mechanics/orbits/">Orbits</a>:** the inverse-square law in $F = ma$ gives Kepler's ellipses.
- **→ <a href="/physics/analytical/least-action/">Least action</a>:** the same equations from a variational principle, in any coordinates.
- **→ <a href="/math/ode/odes-and-flows/">ODEs and flows</a>:** existence, uniqueness and numerical integration, in general.

## Further reading

- Morin, *Introduction to Classical Mechanics*, ch. 2–3: $F = ma$ with dozens of hard, instructive problems.
- Kleppner and Kolenkow, *An Introduction to Mechanics*, ch. 1–3: careful vector kinematics and Newton's laws.
- MIT 8.01, units 1–2: lecture videos and problem sets.
- Feynman, *Lectures on Physics* Vol. I, ch. 9: Newton's laws and the first numerical integration, done by hand.
