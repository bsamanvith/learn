# Noether's theorem: symmetries and conservation laws

The tour defined a symmetry of the Lagrangian, proved Noether's theorem in one line, and read off momentum,
angular momentum and energy from translations, rotations and time shifts. It watched a particle keep exactly
the charges its potential allows, and watched gradient descent conserve the balance $a^2 - b^2$ of a
factorised loss. This text proves the theorem with boundary terms, derives the energy and centre-of-mass
laws from it, and gives the Hamiltonian version, where every conserved quantity generates a symmetry and
the charges form a Lie algebra. It covers hidden symmetries (the Laplace–Runge–Lenz vector), why discrete
symmetries give no conservation law, the discrete Noether theorem behind leapfrog's exact angular momentum,
the field-theory current, and the conservation laws of gradient flow in neural networks.

Notation: generalised coordinates $q = (q_1, \dots, q_n)$, Lagrangian $L(q, \dot q, t)$, momenta
$p_i = \partial L/\partial\dot q_i$, and sums over repeated indices are written out. A one-parameter family
of transformations $q \to q + \epsilon K(q, t) + O(\epsilon^2)$ has **generator** $K$. $\{\cdot,\cdot\}$ is the Poisson bracket.

## 1. Hook: three laws, one reason

A cold reading of mechanics lists conservation of energy, of momentum and of angular momentum as three
separate facts, each with its own proof and its own conditions. Each fails in a different way: energy when a
force depends on time, momentum when there is an external force, angular momentum when there is a torque.

Noether's theorem says these conditions are the same condition. Energy is conserved when the Lagrangian
doesn't depend on $t$, momentum when it doesn't change under a shift of position, angular momentum when it
doesn't change under a rotation. So every conservation law is a statement about symmetry, and conversely
every continuous symmetry hands you a conserved quantity, with an explicit formula. When you meet a new
system, the question "what is conserved?" becomes "what are its symmetries?", which is usually much easier
to answer by looking.

## 2. Intuition: momentum is what a symmetry direction costs

Suppose a coordinate $q_k$ doesn't appear in $L$ at all, only its velocity $\dot q_k$ does. Then the
Euler–Lagrange equation for $q_k$ reads $\dot p_k = \partial L/\partial q_k = 0$: its momentum is constant.
Such a coordinate is called **cyclic** or **ignorable**. The angle $\phi$ of a particle in a central
potential is cyclic, and its momentum $p_\phi = mr^2\dot\phi$ is the angular momentum.

Noether's theorem is this observation without the need to find the right coordinates. A symmetry is a
direction $K$ in configuration space along which you can slide the whole system without changing $L$. You
could always pick coordinates in which that slide is a shift of one coordinate, and then its momentum would
be conserved. The theorem writes that momentum directly in the original coordinates: it is $p\cdot K$, the
component of the momentum along the symmetry direction.

## 3. Definition

**Symmetry.** A family $q \to q + \epsilon K(q, t)$ is a **symmetry** of $L$ if, for every path $q(t)$,
$$\frac{d}{d\epsilon}\Big|_{\epsilon=0} L\big(q + \epsilon K,\ \dot q + \epsilon\dot K,\ t\big) = \frac{d}{dt}F(q, t)$$
for some function $F$, where $\dot K = \frac{d}{dt}K(q(t), t)$. If $F = 0$ the symmetry is **strict**.
A total derivative changes the action $\int L\,dt$ only by endpoint terms, so it leaves the Euler–Lagrange
equations unchanged: a symmetry with $F \ne 0$ is still a symmetry of the motion.

**Noether charge.** The conserved quantity attached to $(K, F)$ is
$$Q = \sum_i p_i K_i - F = \sum_i \frac{\partial L}{\partial\dot q_i}K_i - F.$$

## 4. Worked examples

**$N$ particles with pair forces.** Take $L = \sum_a \tfrac12m_a|\dot{\mathbf r}_a|^2 - \sum_{a<b}V_{ab}(|\mathbf r_a - \mathbf r_b|)$.
A common translation $\mathbf r_a \to \mathbf r_a + \epsilon\hat{\mathbf e}$ leaves every distance unchanged, so
$Q = \sum_a m_a\dot{\mathbf r}_a\cdot\hat{\mathbf e}$: the total momentum along $\hat{\mathbf e}$. A common rotation
$\mathbf r_a \to \mathbf r_a + \epsilon\,\hat{\mathbf n}\times\mathbf r_a$ leaves distances and speeds unchanged, so
$Q = \sum_a \mathbf p_a\cdot(\hat{\mathbf n}\times\mathbf r_a) = \hat{\mathbf n}\cdot\sum_a\mathbf r_a\times\mathbf p_a$: the total angular
momentum about $\hat{\mathbf n}$. Newton's third law is not assumed; it is a consequence of the symmetry.

**Energy.** Shift time: $q(t) \to q(t + \epsilon)$, so $K = \dot q$. To first order,
$\delta L = \epsilon\,(\partial_q L\cdot\dot q + \partial_{\dot q}L\cdot\ddot q) = \epsilon\,(dL/dt - \partial L/\partial t)$. If
$\partial L/\partial t = 0$, this is a total derivative with $F = L$, and $Q = p\cdot\dot q - L = H$. (Here $K$ depends on
$\dot q$, a slight generalisation that Theorem 1 covers, as its proof never uses the form of $K$.)

**Uniform gravity.** $L = \tfrac12m\dot z^2 - mgz$ under $z \to z + \epsilon$ changes by $-mg\epsilon = \epsilon\frac{d}{dt}(-mgt)$, so
$F = -mgt$ and $Q = m\dot z + mgt$ is conserved. The sim checks it for $m = 2$: $p_z$ falls from $8.0$ to $-50.8$ over
3 s while $p_z + mgt$ stays $8.000$.

**Galilean boosts.** Move every particle with a small uniform velocity, $\mathbf r_a \to \mathbf r_a + \epsilon t\,\hat{\mathbf e}$.
The potential depends on differences, so it doesn't change, and the kinetic energy changes by
$\epsilon\sum_a m_a\dot{\mathbf r}_a\cdot\hat{\mathbf e} = \epsilon\frac{d}{dt}(M\mathbf R\cdot\hat{\mathbf e})$, where $M$ is the total mass and $\mathbf R$ the centre of
mass. So $F = M\mathbf R\cdot\hat{\mathbf e}$, $K_a = t\hat{\mathbf e}$, and
$$Q = \sum_a\mathbf p_a\cdot\hat{\mathbf e}\,t - M\mathbf R\cdot\hat{\mathbf e} = -(M\mathbf R - \mathbf Pt)\cdot\hat{\mathbf e}.$$
Conservation of $\mathbf G = M\mathbf R - \mathbf Pt$ says the centre of mass moves uniformly, $\mathbf R(t) = \mathbf R(0) + \mathbf Pt/M$. For two masses
(1 and 3) on a spring, the sim keeps $P = 0.400000$ and $G = 4.5000$ while $\mathbf R$ moves by $2.00$.

## 5. Faded example: a screw symmetry

A particle moves in a potential with a helical shape, such as the field of a charged spring:
$V(x, y, z)$ is unchanged by a rotation through angle $\epsilon$ about the $z$-axis combined with a shift $c\,\epsilon$ along it.

- The generator is the rotation part plus the shift part: $K = (-y,\ x,\ \underline{\quad})$.
- The kinetic energy $\tfrac12m|\dot{\mathbf r}|^2$ is unchanged by any rigid motion, and $V$ by assumption, so $F = 0$.
- The charge is $Q = p_xK_x + p_yK_y + p_zK_z = \underline{\quad}$.

*Your turn:* fill in the blanks and interpret $Q$. Is $L_z$ conserved on its own? Is $p_z$? (Answer: $K_z = c$
and $Q = xp_y - yp_x + cp_z = L_z + cp_z$. Neither is conserved alone, since neither a pure rotation nor a pure
shift is a symmetry: only the combination is. A particle that winds around the helix trades angular momentum for linear momentum.)

## 6. Quick checks

1. Which charge does each potential conserve: $V = f(x^2 + y^2)$ in the plane; $V = f(y)$; $V = f(x - y)$?
2. Why does a total-derivative change in $L$ still count as a symmetry?
3. Two particles interact through $V(|\mathbf r_1 - \mathbf r_2|)$ and sit in a uniform field along $z$. Which components of $\mathbf P$ and $\mathbf L$ are conserved?
4. What is the Noether charge of time translation, and when does it fail to be the energy $T + V$?
5. A loss is unchanged when you add the same constant to every logit. What does gradient flow conserve?

(Answers: 1. $L_z$; $p_x$; $p_x + p_y$, since $K = (1, 1)$. 2. It changes the action only by endpoint terms, so it doesn't change the Euler–Lagrange equations. 3. $P_x$, $P_y$ and $L_z$. 4. $H = p\dot q - L$; it differs from $T + V$ when the coordinates depend on time, as for a bead on a spinning hoop. 5. The sum of the logit parameters along that direction: $K = \mathbf 1$ is the gradient of $\sum_i\theta_i$.)

## 7. Theory

### Noether's theorem

**Theorem 1 (Noether, 1918).** If $K$ generates a symmetry of $L$ with boundary function $F$, then
$Q = \sum_i p_iK_i - F$ is constant along every solution of the Euler–Lagrange equations.

*Proof.* Along a solution, $\dot p_i = \partial L/\partial q_i$. Then
$$\frac{dQ}{dt} = \sum_i\big(\dot p_iK_i + p_i\dot K_i\big) - \frac{dF}{dt} = \sum_i\Big(\frac{\partial L}{\partial q_i}K_i + \frac{\partial L}{\partial\dot q_i}\dot K_i\Big) - \frac{dF}{dt}.$$
The sum is $\frac{d}{d\epsilon}L(q + \epsilon K, \dot q + \epsilon\dot K, t)$ at $\epsilon = 0$, by the chain rule. By the symmetry
assumption it equals $dF/dt$, so $dQ/dt = 0$. ∎

The proof uses the equations of motion exactly once, to replace $\dot p$ by $\partial L/\partial q$. That is why
the charge is conserved "on shell" (along solutions) and not for arbitrary paths. It also shows the
proof never needed $K$ to be a function of $q$ alone, so velocity-dependent generators such as $K = \dot q$ are allowed.

**Corollary (cyclic coordinates).** If $\partial L/\partial q_k = 0$, then $p_k$ is conserved. *Proof.* $K = e_k$ is a strict symmetry, and $Q = p_k$. ∎

**Theorem 2 (energy).** Along any solution, $\dfrac{dH}{dt} = -\dfrac{\partial L}{\partial t}$, where $H = \sum_ip_i\dot q_i - L$.

*Proof.* $\frac{dH}{dt} = \sum_i(\dot p_i\dot q_i + p_i\ddot q_i) - \sum_i\big(\frac{\partial L}{\partial q_i}\dot q_i + \frac{\partial L}{\partial\dot q_i}\ddot q_i\big) - \frac{\partial L}{\partial t}$. The
$\ddot q$ terms cancel because $p_i = \partial L/\partial\dot q_i$, and the $\dot q$ terms cancel because $\dot p_i = \partial L/\partial q_i$. ∎

A Lagrangian with explicit time dependence describes a system driven from outside, and energy flows in or
out. The sim pumps the length of a pendulum at twice its natural frequency, $l(t) = 1 + 0.03\sin(2\omega_0t)$.
Starting from a 0.05 rad swing, the largest swing is $0.071$ rad in the first 5 s and $0.388$ rad between 25 and 30 s:
parametric resonance, the way a child pumps a swing. No time symmetry, no energy conservation.

### The Hamiltonian version, and the converse

In phase space a function $G(q, p)$ generates a flow $\dot q = \partial G/\partial p$, $\dot p = -\partial G/\partial q$, just as $H$ generates
time evolution. For $G = p\cdot K(q)$ the flow moves $q$ along $K$: $\dot q = K(q)$. So Noether charges of point
symmetries are exactly the generators of those symmetries.

**Theorem 3.** For $G(q, p)$ without explicit time dependence, the following are equivalent:
(a) $G$ is conserved by the motion generated by $H$; (b) $\{G, H\} = 0$; (c) $H$ is invariant under the flow generated by $G$.

*Proof.* Along any flow generated by $H$, $\dot G = \sum_i\big(\frac{\partial G}{\partial q_i}\dot q_i + \frac{\partial G}{\partial p_i}\dot p_i\big) = \{G, H\}$, which gives (a) ⇔ (b). Along the flow generated by $G$,
the same computation gives $\frac{dH}{ds} = \{H, G\} = -\{G, H\}$, which gives (b) ⇔ (c). ∎

This is a converse to Noether's theorem: in the Hamiltonian picture **every** conserved quantity generates
a symmetry of $H$. The symmetry may mix $q$ and $p$, so it need not come from any transformation of
configuration space. That is where hidden symmetries live.

**Poisson's theorem.** If $F$ and $G$ are conserved, so is $\{F, G\}$. *Proof.* By the Jacobi identity,
$\{\{F, G\}, H\} = \{F, \{G, H\}\} - \{G, \{F, H\}\} = 0$. ∎ So conserved quantities form a Lie algebra under the bracket.
For angular momentum, $\{L_x, L_y\} = L_z$: if a system conserves $L_x$ and $L_y$, it must conserve $L_z$ too. The
algebra of the charges is the algebra of the symmetry group, here the rotation group $SO(3)$.

### Hidden symmetry: the Kepler problem

For $H = |\mathbf p|^2/2m - k/r$, rotations give $\mathbf L$. But the Laplace–Runge–Lenz vector
$$\mathbf A = \mathbf p\times\mathbf L - mk\,\hat{\mathbf r}$$
is also conserved, a fact proved in the <a href="/physics/analytical/hamiltonian/">Hamiltonian chapter</a>. It points from the
Sun to the perihelion, and its conservation is why Kepler orbits close. $\mathbf A$ depends on $\mathbf p$
quadratically, so the symmetry it generates mixes positions and momenta. For bound orbits, $\mathbf L$ and
$\mathbf A/\sqrt{-2mE}$ together satisfy the bracket relations of $SO(4)$, the rotations of four-dimensional space.
Pauli used this algebra in 1926 to derive the hydrogen spectrum, $E_n \propto -1/n^2$, and the hidden symmetry
explains the extra degeneracy of hydrogen levels with the same $n$ but different $\ell$. Any perturbation of
$1/r$, such as general relativity's $1/r^3$ correction, breaks the hidden symmetry, $\mathbf A$ slowly rotates,
and the perihelion precesses.

### Discrete symmetries give no conservation law

Noether's theorem needs a continuous family, because the charge is a derivative at $\epsilon = 0$. A reflection
or a rotation by a fixed angle has no infinitesimal version, and classically it gives no conserved quantity:
the two-centre potential in the playground is symmetric under $x \to -x$, but only the energy stays constant.
What a discrete symmetry does do is map solutions to solutions, which constrains them (a trajectory that
starts on the symmetry line with velocity along it stays there). In quantum mechanics a discrete symmetry
does give a conserved quantum number, parity, because there symmetries act on states linearly.

### Discrete Noether: why leapfrog conserves angular momentum exactly

Leapfrog is the update you get by making the action stationary over a piecewise-linear path,
$S_h = \sum_k h\big[\tfrac12|(q_{k+1} - q_k)/h|^2 - \tfrac12(V(q_k) + V(q_{k+1}))\big]$. If $V$ is rotation-invariant, so is $S_h$,
and a discrete version of Theorem 1 gives an exactly conserved discrete angular momentum. You can also
see it directly for a central force: a drift $q \to q + hp$ leaves $q\times p$ unchanged because $p\times p = 0$, and a
kick $p \to p - \tfrac h2\nabla V(q)$ leaves it unchanged because $\nabla V \parallel q$. The sim confirms it: over 4000 steps of
$h = 0.05$ in $V = r^2/2 + r^4/4$, leapfrog's $L_z$ changes by $4\times10^{-15}$, while RK4's changes by $4\times10^{-6}$. Integrators
built this way are called **variational integrators**, and they inherit every symmetry of the discrete action.

### Fields: conserved currents

For a field $\phi(x)$ with Lagrangian density $\mathcal L(\phi, \partial_\mu\phi)$, a symmetry $\phi \to \phi + \epsilon\Delta\phi$ with
$\delta\mathcal L = \epsilon\,\partial_\mu F^\mu$ gives the current
$$j^\mu = \frac{\partial\mathcal L}{\partial(\partial_\mu\phi)}\Delta\phi - F^\mu, \qquad \partial_\mu j^\mu = 0,$$
by the same computation as Theorem 1 with $d/dt$ replaced by $\partial_\mu$. Integrating $\partial_tj^0 = -\nabla\cdot\mathbf j$ over
space, with fields vanishing at infinity, gives a conserved charge $Q = \int j^0\,d^3x$. A complex field invariant
under $\phi \to e^{i\alpha}\phi$ conserves a charge, which for the electron field is electric charge, and invariance under spacetime
translations gives the energy–momentum tensor. Noether's *second* theorem covers symmetries that may vary
from point to point (gauge symmetries). Those give identities among the field equations rather than new
conserved quantities, Gauss's law among them. The <a href="/physics/fields/classical-field-theory/">field theory chapter</a> develops this.

### Machine learning: conservation laws of gradient flow

Training by gradient flow, $\dot\theta = -\nabla f(\theta)$, is first-order dynamics, not Lagrangian. Yet symmetries of the
loss still give conserved quantities, by an argument of the same shape.

**Theorem 4.** Suppose the loss is invariant under the flow of a vector field $\xi$, so $\nabla f(\theta)\cdot\xi(\theta) = 0$ for
all $\theta$, and suppose some rescaling $h\xi$ of the generator, with $h$ a nonvanishing function, is a gradient $\nabla Q$. Then $Q$ is conserved by gradient flow on $f$.

*Proof.* $\dfrac{dQ}{dt} = \nabla Q\cdot\dot\theta = -h\,\xi\cdot\nabla f = 0$. ∎

Three symmetries are everywhere in deep networks:

- **Translation**, $\xi = \mathbf 1$ on a group of parameters, as for the logits fed to a softmax: $Q = \sum_i\theta_i$, the sum of those parameters.
- **Scale**, $\xi = \theta$, as for weights feeding into batch or layer normalisation: $Q = \tfrac12|\theta|^2$, so the weight norm is constant under gradient flow.
- **Rescaling**, $\xi = (a, -b)$, whenever $f$ depends on $a$ and $b$ only through $ab$, as for the incoming and outgoing weights of a ReLU unit, since $\mathrm{relu}(sz) = s\,\mathrm{relu}(z)$ for $s > 0$: $Q = \tfrac12(|a|^2 - |b|^2)$.

Rotations need the rescaling: $\xi = (-\theta_2, \theta_1)$ in a plane of parameter space is not a gradient (its Jacobian is
antisymmetric), but $\xi/r^2$ is the gradient of the polar angle $\varphi$ in that plane, so gradient flow conserves $\varphi$.
This is the main difference from mechanics: gradient flow is first order, so its charges are functions of the
parameters alone, never momenta.

For a deep linear network $f(W_2W_1)$, the symmetry $W_1 \to GW_1$, $W_2 \to W_2G^{-1}$ for invertible $G$ gives a
matrix of charges, $W_1W_1^\top - W_2^\top W_2$. Du, Hu and Lee showed that this keeps the layers balanced throughout
training, and that balance is what makes gradient descent on deep linear and homogeneous networks
well behaved. The sim trains a $5 \to 8 \to 3$ linear network with step $10^{-3}$ for 20,000 steps to a loss of $8\times10^{-28}$.
The weights move by $1.13$ (from a norm of $3.20$), while $W_1W_1^\top - W_2^\top W_2$ changes by $2\times10^{-3}$. A $4 \to 16 \to 1$ ReLU
network trained the same way changes each unit's $|w_{\rm in}|^2 - a^2$ by at most $8\times10^{-4}$, while $|w_{\rm in}|^2$ itself changes by up to $0.99$.

**Finite steps break the symmetry.** For $f = (ab - 1)^2$ and one gradient step of size $\eta$, with $g = 2(ab - 1)$,
$$a'^2 - b'^2 = (a - \eta gb)^2 - (b - \eta ga)^2 = (a^2 - b^2)(1 - \eta^2g^2)$$
exactly. So gradient descent shrinks the imbalance at every step, by an amount of order $\eta^2$. Over a fixed
training time $t = 20$ from $(2, 0.1)$, the sim measures relative changes of $-1.6\times10^{-5}$, $-1.6\times10^{-3}$ and $-9.8\times10^{-3}$ for
$\eta = 10^{-4}$, $10^{-2}$ and $0.05$: first order in $\eta$, since the number of steps is $t/\eta$. The minimum GD reaches
is then flatter: the curvature across the valley $ab = 1$ is $2(a^2 + b^2)$, smallest at the balanced point. Large
learning rates bias training towards flat, balanced minima, a simple instance of the
<a href="/ml/theory/implicit-bias/">implicit bias of gradient descent</a>. Kunin et al. work out these broken conservation laws for real networks.

## 8. Pitfalls

- **Symmetry of the forces versus symmetry of $L$.** Conservative forces don't imply conserved momentum. The lopsided potential in the tour has conservative forces and conserves neither $\mathbf p$ nor $L_z$.
- **Forgetting the boundary term.** Many important symmetries change $L$ by a total derivative: time translation, boosts, uniform fields. Leaving out $F$ gives a "charge" that isn't conserved.
- **Combining charges from incompatible symmetries.** A screw symmetry conserves $L_z + cp_z$, not $L_z$ and $p_z$ separately. Only the generator that actually leaves $L$ invariant counts.
- **Noether for dissipative systems.** Friction is not described by a time-independent $L$, so energy conservation fails, as it should. A time-dependent $L$ (as in HM.7 of the Hamiltonian chapter) can reproduce damping, but then $H$ is not the energy.
- **Conserved under gradient flow, so conserved in training.** Finite steps, momentum, weight decay and adaptive optimisers all break the conservation laws, some at order $\eta^2$ per step, some at order 1. Weight decay, for instance, shrinks $|a|^2 - |b|^2$ exponentially.

## 9. Simulation

[`sims/noether.py`](/physics/analytical/noether/sims/noether/) integrates a particle in three planar potentials with leapfrog and RK4
and tracks $L_z$ and $p_x$: each symmetric potential conserves its charge, leapfrog to round-off. It checks
the boundary-term charge $p_z + mgt$ in uniform gravity and the boost charge $M\mathbf R - \mathbf Pt$ for two masses on a
spring, and pumps a pendulum's length to show energy is not conserved without time symmetry. It then runs
gradient descent on $(ab - 1)^2$ at three step sizes, verifies the exact factor $1 - \eta^2g^2$, and trains a deep
linear network and a ReLU network to measure how well their balancedness invariants survive.

## 12. Connections

- **← <Ref to="physics/analytical/least-action">The Lagrangian</Ref>:** the theorem is about the action, and its proof is one use of the Euler–Lagrange equations.
- **↔ <a href="/physics/analytical/hamiltonian/">Hamiltonian mechanics</a>:** conserved quantities generate symmetries through the Poisson bracket, and they form a Lie algebra.
- **→ <a href="/physics/analytical/hamiltonian-monte-carlo/">Hamiltonian Monte Carlo</a>:** leapfrog's exact symmetries (volume, reversibility) are what make the sampler correct.
- **→ <a href="/physics/quantum/symmetry-in-quantum-mechanics/">Symmetry in quantum mechanics</a>:** symmetries become operators that commute with $H$, and discrete ones give quantum numbers too.
- **→ <a href="/physics/quantum/hydrogen-atom/">The hydrogen atom</a>:** the $SO(4)$ symmetry behind the Laplace–Runge–Lenz vector explains its degeneracies.
- **→ <a href="/physics/fields/gauge-theories/">Gauge theories</a>:** local symmetries, Noether's second theorem, and charge conservation.
- **→ <a href="/ml/theory/implicit-bias/">Implicit bias of gradient descent</a>:** balancedness and its breaking by finite steps.

## Further reading

- Landau and Lifshitz, *Mechanics*, §6–9: energy, momentum and angular momentum from the homogeneity and isotropy of space and time, in six pages.
- Neuenschwander, *Emmy Noether's Wonderful Theorem*: a whole book at student level, with the boundary-term version and field theory.
- Goldstein, Poole and Safko, *Classical Mechanics*, §2.7, §3.9 and §8.2: conservation theorems, the Laplace–Runge–Lenz vector, and cyclic coordinates.
- Noether, "Invariante Variationsprobleme" (1918), in Tavel's English translation: both theorems, in the original.
- Kunin et al., "Neural Mechanics" (2021), and Du, Hu and Lee (2018): the symmetries of network losses and the conservation laws of training.
