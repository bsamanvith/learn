# Oscillators: simple, damped and driven

The tour solved $m\ddot x = -kx$, added friction and found three regimes, drove the oscillator and found
resonance, coupled two oscillators into normal modes, and recognised momentum in gradient descent as a
damped oscillator. This text proves each result. It covers the solution space and energy of the free
oscillator, the damping regimes and why critical damping is fastest, and the complete solution of the
driven oscillator with its resonance peak and bandwidth. It also covers the simultaneous
diagonalisation behind normal modes and the exact convergence rate of Polyak's heavy-ball method. It
ends with what changes when the oscillator isn't quite linear.

Notation: mass $m$, stiffness $k$, natural frequency $\omega = \sqrt{k/m}$, friction coefficient $\gamma$, damping
ratio $\zeta = \gamma/(2\sqrt{km})$, quality factor $Q = 1/(2\zeta)$. Drive $F_0\cos\Omega t$. For many degrees of freedom,
mass matrix $M$ and stiffness matrix $K$, both symmetric positive definite.

## 1. Hook: the bridge, the glass and the optimiser

In 1831 a column of soldiers marched in step across the Broughton Suspension Bridge near Manchester,
and it collapsed. Ever since, British troops have broken step on bridges. An opera singer can shatter a
wine glass by holding its note. These are resonance: a periodic push at the natural frequency, adding
a little energy every cycle. The same equation, with different letters, sets the best momentum
coefficient for training a neural network.

## 2. Intuition: a restoring force and a lag

A linear restoring force means the acceleration always points home, in proportion to the distance. The
mass overshoots because it arrives with speed, turns around, and repeats; the time for one round trip
depends only on the stiffness-to-inertia ratio, not on the size of the swing. Friction steals energy
each swing: a little gives decaying ringing, a lot gives slow creeping, and the boundary between them is
the fastest way home. A drive feeds energy in. It does so efficiently only if it pushes while the mass
is already moving the same way, which happens when the drive is a quarter cycle ahead of the motion,
exactly at resonance.

## 3. Definition

**Harmonic oscillator.** $m\ddot x + kx = 0$, with $k > 0$.

**Damped oscillator.** $m\ddot x + \gamma\dot x + kx = 0$, equivalently $\ddot x + 2\zeta\omega\dot x + \omega^2x = 0$. It is
**underdamped** if $\zeta < 1$, **critically damped** if $\zeta = 1$, **overdamped** if $\zeta > 1$.

**Driven oscillator.** $\ddot x + 2\zeta\omega\dot x + \omega^2x = (F_0/m)\cos\Omega t$.

**Coupled oscillators.** $M\ddot{\vec x} + K\vec x = 0$ for $\vec x \in \mathbb R^n$. A **normal mode** is a solution
$\vec x(t) = \vec v\cos(\omega_jt + \varphi)$ in which every coordinate oscillates at the same frequency.

**Heavy-ball method.** For minimising $f$, $x_{k+1} = x_k - \eta\nabla f(x_k) + \beta(x_k - x_{k-1})$, with step size
$\eta$ and momentum $\beta \in [0, 1)$.

## 4. Worked examples

**(a) A mass on a spring.** $m = 0.5$ kg, $k = 200$ N/m: $\omega = 20$ rad/s, $f = 3.183$ Hz, $T = 0.3142$ s. A pendulum
has $k/m = g/L$: $T = 2.006$ s for $L = 1$ m, and a "seconds pendulum" (2 s period) needs $L = g/\pi^2 = 0.994$ m.

**(b) Ringing down.** With $\zeta = 0.05$ ($Q = 10$), each cycle keeps $e^{-2\pi\zeta/\sqrt{1 - \zeta^2}} = 0.730$ of the
amplitude and $0.533$ of the energy. After 10 cycles about $4\%$ of the amplitude is left.

**(c) Settling.** Release from $x = 1$ at rest and wait until $|x|$ stays below $0.01$. In units of $1/\omega$:
critical damping settles in $6.64$; $\zeta = 0.1$ rings for $39.0$; $\zeta = 3$ creeps for $27.0$. If a 1%
overshoot is acceptable, slightly less damping does better: about $\zeta = 0.83$, which settles in $4.24$.
That's why instruments are often tuned just below critical.

**(d) Resonance.** With $\zeta = 0.05$ the steady amplitude peaks at $\Omega = \omega\sqrt{1 - 2\zeta^2} = 0.9975\,\omega$, at
$1/(2\zeta\sqrt{1 - \zeta^2}) = 10.01$ times the static deflection $F_0/k$. The half-power width is $0.100\,\omega = \omega/Q$.
With $\zeta = 0.2$ the peak is $2.55$; with $\zeta = 0.5$ it is $1.15$ at $\Omega = 0.707\,\omega$.

## 5. Faded example

A 1 kg mass on a 100 N/m spring has friction $\gamma = 4$ kg/s.

1. $\omega = \sqrt{k/m} = $ ____ rad/s and $\zeta = \gamma/(2\sqrt{km}) = $ ____: underdamped.
2. The ringing frequency is $\omega\sqrt{1 - \zeta^2} = $ ____ rad/s, and the envelope decays as $e^{-\zeta\omega t} = e^{-2t}$.
3. To make it critically damped, $\gamma$ must be ____.

*(Answers: $\omega = 10$, $\zeta = 0.2$; $9.80$ rad/s; $\gamma = 2\sqrt{km} = 20$ kg/s.)*

## 6. Quick checks

1. A pendulum clock runs slow. Should you shorten or lengthen the pendulum? *(Shorten: $T \propto \sqrt L$.)*
2. What's the energy of $x = A\cos(\omega t + \varphi)$? *($\frac12kA^2$, constant.)*
3. Where does the steady-state amplitude peak if $\zeta = 0.8$? *(At $\Omega = 0$: for $\zeta \ge 1/\sqrt2$ there is no resonance peak.)*
4. Two identical coupled pendulums, one pulled aside. How long until the other has all the motion?
   *(Half a beat period, $\pi/(\omega_2 - \omega_1)$.)*

## 7. Theory

### The free oscillator

**Theorem 1.** The solutions of $\ddot x + \omega^2x = 0$ form a two-dimensional vector space, spanned by $\cos\omega t$ and
$\sin\omega t$; every solution is $A\cos(\omega t + \varphi)$ with $A = \sqrt{x_0^2 + (v_0/\omega)^2}$. The energy $E = \frac12m\dot x^2 + \frac12kx^2 = \frac12kA^2$
is constant, and the orbit in the $(x, \dot x)$ plane is an ellipse with semi-axes $A$ and $\omega A$.

*Proof.* Write the equation as the linear system $\frac{d}{dt}(x, v) = (v, -\omega^2x)$. By
<Ref to="math/ode/odes-and-flows">existence and uniqueness for linear ODEs</Ref>, each initial state $(x_0, v_0)$
gives exactly one solution, and the map from initial states to solutions is linear and bijective; so the
space is two-dimensional. Both trigonometric functions solve the equation and are independent. The
energy statement is <Ref to="physics/mechanics/energy-and-momentum">energy conservation</Ref>, here
$\frac{dE}{dt} = \dot x(m\ddot x + kx) = 0$. ∎

### Damping

**Theorem 2.** For $\ddot x + 2\zeta\omega\dot x + \omega^2x = 0$ the characteristic roots are $r_\pm = \omega(-\zeta \pm \sqrt{\zeta^2 - 1})$. The
general solution is
- $\zeta < 1$: $e^{-\zeta\omega t}\big(a\cos\omega_dt + b\sin\omega_dt\big)$, with $\omega_d = \omega\sqrt{1 - \zeta^2}$;
- $\zeta = 1$: $(a + bt)e^{-\omega t}$;
- $\zeta > 1$: $ae^{r_+t} + be^{r_-t}$, with $r_- < r_+ < 0$.

The energy $E = \frac12m\dot x^2 + \frac12kx^2$ satisfies $\dot E = -\gamma\dot x^2 \le 0$.

*Proof.* Substitute $e^{rt}$. For complex roots take real and imaginary parts; for the double root, $te^{-\omega t}$ is the
second solution (check directly, or take the limit of $(e^{r_+t} - e^{r_-t})/(r_+ - r_-)$). For the energy, $\dot E = \dot x(m\ddot x + kx) = -\gamma\dot x^2$. ∎

**Theorem 3 (critical damping is fastest).** The asymptotic decay rate, $\rho(\zeta) = -\max\operatorname{Re}r_\pm$, equals
$\zeta\omega$ for $\zeta \le 1$ and $\omega(\zeta - \sqrt{\zeta^2 - 1})$ for $\zeta \ge 1$. It is maximised uniquely at $\zeta = 1$, where $\rho = \omega$.

*Proof.* On $[0, 1]$ the rate increases. On $[1, \infty)$, $\frac{d}{d\zeta}(\zeta - \sqrt{\zeta^2 - 1}) = 1 - \zeta/\sqrt{\zeta^2 - 1} < 0$. ∎

Since $\zeta - \sqrt{\zeta^2 - 1} = 1/(\zeta + \sqrt{\zeta^2 - 1}) \approx 1/2\zeta$, heavy damping is slow: the time to return grows like
$2\zeta/\omega$. This is exactly the overdamped limit of <a href="/physics/stochastic/langevin/">Langevin dynamics</a>, where inertia is
dropped and the motion becomes gradient flow, $\gamma\dot x = -kx$, with rate $k/\gamma = \omega/2\zeta$.

### The driven oscillator

**Theorem 4.** Every solution of $\ddot x + 2\zeta\omega\dot x + \omega^2x = (F_0/m)\cos\Omega t$ (with $\zeta > 0$) is
$x = x_{\rm ss} + x_h$, where $x_h$ is a solution of the free damped equation (so decays to zero) and
$$x_{\rm ss}(t) = \frac{F_0/m}{\sqrt{(\omega^2 - \Omega^2)^2 + (2\zeta\omega\Omega)^2}}\cos(\Omega t - \delta), \qquad \delta = \arg\big(\omega^2 - \Omega^2 + 2i\zeta\omega\Omega\big) \in [0, \pi].$$

*Proof.* Try $x = \operatorname{Re}(Xe^{i\Omega t})$ with complex $X$. Substituting gives $(\omega^2 - \Omega^2 + 2i\zeta\omega\Omega)X = F_0/m$; write
$X = |X|e^{-i\delta}$. The difference of two solutions solves the homogeneous equation. ∎

The complex number $\chi(\Omega) = 1/(\omega^2 - \Omega^2 + 2i\zeta\omega\Omega)$ is the **response function** or **susceptibility**. Its
modulus has these features, for $\zeta < 1/\sqrt2$:
- **Peak position.** $|\chi|^{-2} = (\omega^2 - \Omega^2)^2 + 4\zeta^2\omega^2\Omega^2$ is minimised at $\Omega^2 = \omega^2(1 - 2\zeta^2)$, where $|\chi|\omega^2 = 1/(2\zeta\sqrt{1 - \zeta^2})$.
- **Phase lag.** $\delta = \pi/2$ exactly at $\Omega = \omega$.
- **Absorbed power.** The time-averaged power the drive delivers is $\langle P\rangle = \frac{F_0^2}{2m}\Omega\,|\chi|\sin\delta = \gamma\langle\dot x^2\rangle$, everything friction dissipates.
- **Bandwidth.** For small $\zeta$, near the peak, $\langle P\rangle$ is approximately a Lorentzian in $\Omega - \omega$ with full width at half maximum $2\zeta\omega = \omega/Q$.

High-$Q$ oscillators are sharp filters: a quartz watch crystal has $Q \sim 10^4$–$10^5$, and
the fused-silica suspensions of LIGO's mirrors reach around $10^8$.

### Normal modes

**Theorem 5.** Let $M$ and $K$ be symmetric positive definite $n \times n$ matrices. There is a basis $\vec v_1, \dots, \vec v_n$ with
$K\vec v_j = \omega_j^2M\vec v_j$, $\omega_j > 0$, and $\vec v_i^\top M\vec v_j = \delta_{ij}$. In the coordinates $\vec x = \sum_jq_j\vec v_j$, the
equation $M\ddot{\vec x} + K\vec x = 0$ decouples into $\ddot q_j + \omega_j^2q_j = 0$, and the energy is $\sum_j\frac12(\dot q_j^2 + \omega_j^2q_j^2)$.

*Proof.* Let $\vec y = M^{1/2}\vec x$. Then $\ddot{\vec y} + A\vec y = 0$ with $A = M^{-1/2}KM^{-1/2}$, symmetric positive definite. By the
<a href="/math/linalg/spectral-theorem/">spectral theorem</a> $A = \sum_j\omega_j^2\vec u_j\vec u_j^\top$ with orthonormal $\vec u_j$; put
$\vec v_j = M^{-1/2}\vec u_j$. Then $K\vec v_j = M^{1/2}A\vec u_j = \omega_j^2M\vec v_j$ and $\vec v_i^\top M\vec v_j = \vec u_i^\top\vec u_j = \delta_{ij}$. Substituting
$\vec x = \sum q_j\vec v_j$ and multiplying by $\vec v_i^\top$ isolates each mode. The energy $\frac12\dot{\vec x}^\top M\dot{\vec x} + \frac12\vec x^\top K\vec x$ separates by the same
orthogonality. ∎

For two unit masses with wall springs 1 and coupling $\kappa$, $K = \begin{pmatrix}1 + \kappa & -\kappa\\ -\kappa & 1 + \kappa\end{pmatrix}$ has
<Ref to="math/linalg/eigenvectors">eigenvectors</Ref> $(1, 1)$ with $\omega_1^2 = 1$ and $(1, -1)$ with $\omega_2^2 = 1 + 2\kappa$. Starting
from $\vec x = (1, 0)$ at rest, $x_1 = \cos\bar\omega t\cos\frac{\Delta\omega}2t$ and $x_2 = \sin\bar\omega t\sin\frac{\Delta\omega}2t$, with $\bar\omega = \frac{\omega_1 + \omega_2}2$ and $\Delta\omega = \omega_2 - \omega_1$:
the energy passes to the second mass in $\pi/\Delta\omega$. For $\kappa = 0.05$, $\omega_2 = 1.0488$ and a full exchange
there and back takes $2\pi/\Delta\omega = 128.7$; for $\kappa = 1$, $8.58$.

### Momentum in optimisation

On a quadratic $f(x) = \frac12x^\top Hx$ with eigenvalues of $H$ in $[\mu, L]$, gradient descent with step $\eta$ multiplies the
error along each eigenvector by $1 - \eta\lambda$; the worst factor is minimised by $\eta = 2/(\mu + L)$, giving
$\frac{\kappa - 1}{\kappa + 1}$ with $\kappa = L/\mu$.

**Theorem 6 (Polyak).** Take $\eta = \frac{4}{(\sqrt L + \sqrt\mu)^2}$ and $\beta = \Big(\frac{\sqrt\kappa - 1}{\sqrt\kappa + 1}\Big)^2$. Then for every eigenvalue
$\lambda \in [\mu, L]$, the heavy-ball iteration restricted to that eigenvector has spectral radius exactly
$\sqrt\beta = \frac{\sqrt\kappa - 1}{\sqrt\kappa + 1}$.

*Proof.* Along an eigenvector, $(x_{k+1}, x_k) = T(x_k, x_{k-1})$ with $T = \begin{pmatrix}1 + \beta - \eta\lambda & -\beta\\ 1 & 0\end{pmatrix}$, whose
characteristic polynomial is $r^2 - (1 + \beta - \eta\lambda)r + \beta$. Its roots are complex conjugates, with
$|r|^2 = \beta$, exactly when $(1 + \beta - \eta\lambda)^2 \le 4\beta$, that is $(1 - \sqrt\beta)^2 \le \eta\lambda \le (1 + \sqrt\beta)^2$. With the given
choices, $1 \pm \sqrt\beta = \frac{2\sqrt L}{\sqrt L + \sqrt\mu}$ and $\frac{2\sqrt\mu}{\sqrt L + \sqrt\mu}$, so $(1 - \sqrt\beta)^2 = \eta\mu$ and $(1 + \sqrt\beta)^2 = \eta L$.
Every $\lambda \in [\mu, L]$ lies in the complex range, so every mode has $|r| = \sqrt\beta$. ∎

Every direction is underdamped (or, at the two ends, critically damped), and all of them ring down at
the same rate. For $\kappa = 100$: gradient descent's factor is $0.9802$ (691 steps per factor $10^6$); the
heavy ball's is $0.8182$ (69 steps). In simulation from a generic start the heavy ball needs 95 steps.
At the endpoints the double root makes $T$ a Jordan block, which adds a factor linear in $k$ to the
geometric decay. Heavy-ball convergence is guaranteed only for quadratics; for general smooth strongly
convex $f$, Nesterov's accelerated method achieves the same $\sqrt\kappa$ rate
(<Ref to="math/optimisation/momentum-and-adam">momentum and Adam</Ref>).

### Not quite linear

For a pendulum, $\ddot\theta = -\omega_0^2\sin\theta$, the period depends on amplitude. Exactly,
$\omega(A)/\omega_0 = \pi/2K(\sin^2\frac A2)$, the arithmetic–geometric mean of $1$ and $\cos\frac A2$. For small $A$ this is
$\omega \approx \omega_0(1 - A^2/16)$: at $A = 0.5$ rad the exact ratio is $0.98439$ against $0.98438$; at $A = 1$ rad,
$0.93779$ against $0.93750$. Huygens' cycloidal pendulum removes the dependence exactly; a driven
nonlinear oscillator can show jumps, hysteresis and chaos.

## 8. Pitfalls

- **Damping ratio versus damping rate.** $\zeta$ is dimensionless; the envelope decays at $\zeta\omega$, and the energy at $2\zeta\omega$.
- **Resonance at $\omega$.** The amplitude peak is at $\omega\sqrt{1 - 2\zeta^2}$, the velocity and power peaks are exactly at $\omega$, and the free ringing is at $\omega\sqrt{1 - \zeta^2}$. These agree only for light damping.
- **More damping is faster.** Only up to $\zeta = 1$. Past that it's slower.
- **Reading transients as steady state.** Right after the drive starts, the response is the steady state plus a ringing transient. Wait several $1/\zeta\omega$ before measuring amplitudes.
- **Normal modes of $K$ alone.** With unequal masses you need $K\vec v = \omega^2M\vec v$, not eigenvectors of $K$.
- **Momentum without retuning the step.** Adding momentum effectively multiplies the step by $1/(1 - \beta)$ along flat directions; keep $\eta$ and you may become unstable on steep ones.

## 9. Simulation

[`sims/oscillators.py`](/physics/mechanics/oscillators/sims/oscillators/) recomputes the mass–spring and pendulum periods, the damping
roots, $Q$ and decay per cycle. It finds the settling times, including the best $\zeta \approx 0.83$, and the
resonance peaks, half-power width and phase. It also gives the normal modes and exchange periods for three
couplings, and the heavy-ball and gradient-descent rates, checked by spectral radius and by simulation.
Finally it compares the pendulum's frequency shift against $1 - A^2/16$.

## 12. Connections

- **← <Ref to="physics/mechanics/energy-and-momentum">Energy and momentum</Ref>:** every smooth minimum is locally quadratic, and energy sloshes between $K$ and $U$.
- **← <Ref to="math/ode/odes-and-flows">ODEs and flows</Ref>:** linear constant-coefficient equations, solved by exponentials.
- **← <Ref to="math/linalg/eigenvectors">Eigenvectors</Ref>:** normal modes are (generalised) eigenvectors of the stiffness matrix.
- **→ <Ref to="math/optimisation/momentum-and-adam">Momentum and Adam</Ref>:** the heavy ball is a discretised damped oscillator, best at critical damping.
- **→ <a href="/physics/waves/waves-on-a-string/">Waves on a string</a>:** infinitely many coupled oscillators; the modes become standing waves.
- **→ <a href="/physics/analytical/least-action/">Least action</a>:** small oscillations of any Lagrangian system reduce to Theorem 5.
- **→ <a href="/physics/quantum/schrodinger/">The Schrödinger equation</a>:** the quantum harmonic oscillator has energies $\hbar\omega(n + \frac12)$.

## Further reading

- French, *Vibrations and Waves*, ch. 1–5: free, damped, driven and coupled oscillators, with real data.
- Morin, *Introduction to Classical Mechanics*, ch. 4: oscillations, with hard problems.
- Goh, "Why Momentum Really Works", *Distill* (2017): the heavy ball as a damped oscillator, with interactive figures.
