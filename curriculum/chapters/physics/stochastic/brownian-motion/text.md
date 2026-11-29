# Brownian motion and Einstein's relation

The tour watched a heavy grain jiggle among molecules, derived $D = kT/\gamma$ by balancing drift
against diffusion, saw the motion cross over from ballistic to diffusive, and redid Perrin's
measurement of Avogadro's number. This text makes it exact: Fick's law and the
Smoluchowski equation, Einstein's relation with the Stokes friction, the full mean-squared
displacement of the Ornstein–Uhlenbeck model with its Green–Kubo form, the error bar on a Perrin
experiment, and the defining properties of the Wiener process with the proof that its paths are
rough.

Notation: a grain of mass $m$ and radius $a$ in a fluid of viscosity $\eta$ at temperature $T$; friction
coefficient $\gamma$ (drag force $-\gamma v$); $\tau = m/\gamma$; $D$ the diffusion coefficient; $n(x, t)$ the
number density of grains; $W_t$ standard Brownian motion.

## 1. Hook: the experiment that settled atoms

In 1900 serious physicists and chemists, Ernst Mach and Wilhelm Ostwald among them, held that atoms
were a convenient fiction: nobody had seen one, counted one, or weighed one. Within a decade the
question was closed, and the decisive evidence was a microscope, a stopwatch and some resin grains.
Einstein's 1905 paper predicted exactly how far a grain should wander, in terms of a number nobody
knew, $N_A$. Perrin measured how far it did wander and solved for $N_A$. The jiggle is the molecules,
seen statistically.

## 2. Intuition: two faces of the same collisions

A micron-sized grain in water is struck by roughly $10^{19}$ water molecules per second. Two consequences.

**Drag.** If the grain moves, it hits more molecules in front than behind, so on average it feels a
force opposing its velocity, $-\gamma v$. The friction coefficient measures how strongly the bath resists
being pushed through.

**Noise.** Even at rest, the number of hits from each side fluctuates, so the grain gets random kicks.
Their accumulated effect is diffusion, measured by $D$.

The same collisions cause both, so $D$ and $\gamma$ can't be independent. Equilibrium forces the
relation: the grain's kinetic energy must settle at $\frac12kT$ per direction, which pins the noise
strength to the friction and the temperature. That is $D\gamma = kT$.

## 3. Definition

**Diffusion coefficient.** For grains released at the origin, $D = \lim_{t\to\infty}\langle x(t)^2\rangle/2t$ (per
Cartesian direction).

**Friction coefficient.** In the overdamped regime a steady force $F$ gives a steady drift velocity
$v = F/\gamma$; $\gamma = F/v$ (the inverse of the mobility $\mu = 1/\gamma$).

**Fick's law.** The diffusive flux of grains is $J = -D\,\partial_xn$.

**Wiener process.** $W_t$, $t \ge 0$, with $W_0 = 0$, continuous paths, independent increments, and
$W_t - W_s \sim N(0, t - s)$ for $s < t$. A Brownian grain is modelled by $x_t = \sqrt{2D}\,W_t$ on time scales $\gg \tau$.

## 4. Worked examples

### (a) A 1 μm bead in water

$a = 0.5\ \mu$m, $\eta = 1.00\times10^{-3}$ Pa·s, $T = 293$ K, $kT = 4.05\times10^{-21}$ J. Stokes:
$\gamma = 6\pi\eta a = 9.44\times10^{-9}$ kg/s. Einstein: $D = kT/\gamma = 4.29\times10^{-13}$ m²/s $= 0.429\ \mu$m²/s.

| interval | rms displacement per axis, $\sqrt{2Dt}$ |
|---|---|
| 1 s | 0.93 μm |
| 30 s | 5.07 μm |
| 1 hour | 55.6 μm |

With density 1050 kg/m³ the bead's mass is $5.50\times10^{-16}$ kg and its momentum relaxation time is
$\tau = m/\gamma = 5.8\times10^{-8}$ s. Its thermal speed $\sqrt{kT/m}$ is 2.71 mm/s, but it only coasts
$\sqrt{kT/m}\,\tau = 0.16$ nm before friction erases the velocity.

### (b) Apparent speed depends on the frame rate

Film at 30 frames/s and divide displacement by time: $\sqrt{2D\,\Delta t}/\Delta t = \sqrt{2D/\Delta t} = 5.07\ \mu$m/s.
At 3000 frames/s you'd get 50.7 μm/s. Every factor of 100 in frame rate gives a factor of 10 in "speed",
until $\Delta t$ reaches $\tau$ and you finally see 2.7 mm/s. This is why the speed measurements before
1905 were meaningless, and why Einstein told experimenters to measure $\langle x^2\rangle$ instead.

### (c) Sedimentation equilibrium

Gamboge grains of radius 0.2 μm, denser than water by 200 kg/m³, have buoyant mass
$m_{\rm eff} = \frac43\pi a^3\Delta\rho = 6.70\times10^{-18}$ kg. By the Boltzmann distribution the grains thin out
with height as $e^{-m_{\rm eff}gh/kT}$, with scale height $kT/m_{\rm eff}g = 61.6\ \mu$m: a miniature atmosphere
you can count under a microscope. Perrin did, layer by layer, as his second route to $N_A$ (§7, Theorem 1
shows why the two routes must agree).

## 5. Faded example

A protein of radius 3 nm diffuses in water at 300 K ($\eta = 0.85\times10^{-3}$ Pa·s, $kT = 4.14\times10^{-21}$ J).

1. $\gamma = 6\pi\eta a = \underline{\quad}$ kg/s.
2. $D = kT/\gamma = \underline{\quad}$ m²/s $= \underline{\quad}\ \mu$m²/s.
3. Time to wander 1 μm in 3-D, $\langle r^2\rangle = 6Dt$: $t = \underline{\quad}$.
4. Time to cross a 10 μm cell: $\underline{\quad}$ times longer.

<details><summary>Answers</summary>

1. $6\pi \times 0.85\times10^{-3} \times 3\times10^{-9} = 4.81\times10^{-11}$ kg/s.
2. $D = 4.14\times10^{-21}/4.81\times10^{-11} = 8.6\times10^{-11}$ m²/s $= 86\ \mu$m²/s.
3. $t = (10^{-6})^2/(6 \times 8.6\times10^{-11}) = 1.9$ ms.
4. 100 times longer (distance squared): about 0.2 s. Diffusion is how small molecules get around inside a cell, and why cells are small.

</details>

## 6. Quick checks

<details><summary>State Einstein's relation and the Stokes–Einstein formula.</summary>

$D = kT/\gamma$; with Stokes drag $\gamma = 6\pi\eta a$, $D = kT/6\pi\eta a$.

</details>

<details><summary>Why is the grain's velocity a bad thing to measure?</summary>

It decorrelates in $\tau = m/\gamma$ (tens of nanoseconds), so the measured "speed" scales like $\Delta t^{-1/2}$ with the frame interval.

</details>

<details><summary>What is the mean squared displacement at times much shorter and much longer than $\tau$?</summary>

$(kT/m)t^2$ (ballistic) and $2D(t - \tau) \approx 2Dt$ (diffusive).

</details>

## 7. Theory

### Einstein's relation

**Theorem 1 (Einstein, 1905).** Suppose non-interacting grains in a potential $U(x)$ move with drift
velocity $-U'(x)/\gamma$ and diffuse with Fick's law. Then their density obeys the **Smoluchowski equation**

$$
\partial_tn = -\partial_xJ, \qquad J = -\frac{U'}{\gamma}\,n - D\,\partial_xn,
$$

and its equilibrium (zero-flux) density is the Boltzmann density $n \propto e^{-U/kT}$ for every confining $U$ if
and only if $D = kT/\gamma$.

*Proof.* Conservation of grains gives $\partial_tn = -\partial_xJ$; the flux is drift plus diffusion. In
equilibrium with no net current (a confined system can't sustain one in 1-D), $J = 0$:
$D\,\partial_xn = -\frac{U'}{\gamma}n$, so $n \propto e^{-U/\gamma D}$. This equals the Boltzmann density
$e^{-U/kT}$ (<Ref to="physics/thermal/boltzmann-distribution">the Boltzmann distribution</Ref>) for every $U$
iff $\gamma D = kT$. ∎

The same calculation gives the sedimentation profile of §4(c), with $U = m_{\rm eff}gx$: the scale height
is $\gamma D/m_{\rm eff}g = kT/m_{\rm eff}g$. So Perrin's two methods, displacements and sedimentation, test the
same relation from two sides, and their agreement was itself evidence.

**Stokes' law.** A sphere of radius $a$ moving slowly (Reynolds number $\ll 1$) through a fluid of viscosity
$\eta$ feels drag $6\pi\eta av$; this solves the linear Stokes equations with no-slip boundary conditions
(Stokes 1851; any fluid-mechanics text). Combining, $D = kT/6\pi\eta a$: the **Stokes–Einstein relation**,
still used to size nanoparticles and proteins from their diffusion (dynamic light scattering).

### The Ornstein–Uhlenbeck model and the full mean squared displacement

The Smoluchowski picture is valid for times $\gg\tau$. To see the ballistic regime, keep the velocity.
The <a href="/physics/stochastic/langevin/">Langevin equation</a> for a free grain is

$$
m\,dv = -\gamma v\,dt + \sqrt{2\gamma kT}\,dW_t,
$$

whose stationary solution is the **Ornstein–Uhlenbeck process** with $\langle v\rangle = 0$, $\langle v^2\rangle = kT/m$ and

$$
\langle v(s)v(s + t)\rangle = \frac{kT}{m}e^{-|t|/\tau}, \qquad \tau = m/\gamma .
$$

(The Langevin chapter derives this; the noise amplitude is exactly what makes $\langle v^2\rangle = kT/m$.)

**Theorem 2 (mean squared displacement).** If $v$ is a stationary process with autocorrelation
$C(t) = \langle v(s)v(s + t)\rangle$ and $x(t) = \int_0^tv(s)\,ds$, then

$$
\langle x(t)^2\rangle = 2\int_0^t(t - s)\,C(s)\,ds .
$$

For the OU process, $\langle x(t)^2\rangle = 2D\big(t - \tau(1 - e^{-t/\tau})\big)$ with $D = kT\tau/m = kT/\gamma$.

*Proof.* $\langle x^2\rangle = \int_0^t\int_0^tC(s_1 - s_2)\,ds_1ds_2$. The integrand depends only on $u = s_1 - s_2$, and
the set $\{|s_1 - s_2| \in [u, u + du]\}$ in the square has area $2(t - u)\,du$. For the OU process,
$2\frac{kT}{m}\int_0^t(t - s)e^{-s/\tau}ds = 2\frac{kT}{m}\big(\tau t - \tau^2(1 - e^{-t/\tau})\big)$; factor out $\tau$. ∎

**Corollary.** For $t \ll \tau$, expand $e^{-t/\tau} = 1 - t/\tau + t^2/2\tau^2 - \dots$: $\langle x^2\rangle = \frac{kT}{m}t^2 + O(t^3)$,
ballistic flight at the thermal speed. For $t \gg \tau$: $\langle x^2\rangle = 2D(t - \tau) + O(e^{-t/\tau})$, diffusion
(with an offset). The asymptotes cross at $t = 2\tau$.

**Corollary (Green–Kubo).** In general, if $\int_0^\infty C(s)\,ds$ converges, $\langle x(t)^2\rangle/2t \to D$ with

$$
D = \int_0^\infty\langle v(0)v(t)\rangle\,dt .
$$

For OU, $\int_0^\infty\frac{kT}{m}e^{-t/\tau}dt = kT\tau/m = kT/\gamma$: Einstein's relation recovered from the
dynamics, not from equilibrium. Green–Kubo formulas of this shape give every transport coefficient
(viscosity, conductivity) as an integral of an equilibrium correlation function: the general
fluctuation–dissipation theorem.

The simulation integrates the OU process for 4,000 grains with $m = 1$, $\gamma = 2$, $kT = 1$ ($\tau = D = 0.5$)
and checks the formula at $t = 0.05, 0.5, 5, 50$: $0.0025$ vs $0.0024$, $0.186$ vs $0.184$, $4.56$ vs $4.50$, $48.6$ vs
$49.5$, within the $\sqrt{2/4000} \approx 2\%$ sampling error.

### Measuring $N_A$, with an error bar

**Theorem 3.** Let $\Delta x_1, \dots, \Delta x_n$ be independent $N(0, 2D\Delta t)$ displacements and
$\hat D = \frac{1}{2n\Delta t}\sum_i\Delta x_i^2$. Then $\hat D$ is unbiased and $\operatorname{sd}(\hat D)/D = \sqrt{2/n}$. It is the
maximum-likelihood estimator, and no unbiased estimator does better (it attains the Cramér–Rao bound).

*Proof.* $\Delta x_i^2/(2D\Delta t)$ are i.i.d. $\chi^2_1$, with mean 1 and variance 2, so $\hat D/D$ has mean 1 and
variance $2/n$. The log-likelihood $-\frac n2\ln(4\pi D\Delta t) - \sum\Delta x_i^2/4D\Delta t$ is maximised at $\hat D$, and the
Fisher information is $n/2D^2$, whose inverse is $2D^2/n = \operatorname{Var}\hat D$. ∎

So $N_A = RT/(6\pi\eta a\hat D)$ has relative error about $\sqrt{2/n}$ from counting alone: 2,000
displacements give 3%. (Perrin's real error was dominated by the grain radius, which enters linearly
and was hard to measure, and by grains that weren't quite spherical.) The simulation's 2,000 simulated
displacements give $6.12\times10^{23}$, 1.6% from the true value.

### The Wiener process and its rough paths

**Theorem 4.** For standard Brownian motion $W$:

1. (Scaling) For $c > 0$, $\big(c^{-1/2}W_{ct}\big)_{t\ge0}$ is again a standard Brownian motion.
2. (Quadratic variation) For partitions $0 = t_0 < \dots < t_k = t$ with mesh $\to 0$, $\sum_j(W_{t_{j+1}} - W_{t_j})^2 \to t$ in $L^2$.
3. (Roughness) With probability 1, $W$ is not differentiable at any $t$, and has infinite length on every interval.

*Proof.* (1) The rescaled process is continuous, starts at 0, has independent increments, and
$c^{-1/2}(W_{ct} - W_{cs}) \sim N(0, c^{-1}\cdot c(t - s))$. (2) Let $\Delta_j = t_{j+1} - t_j$. The terms
$(\Delta W_j)^2 - \Delta_j$ are independent with mean 0 and variance $2\Delta_j^2$, so the sum minus $t$ has variance
$2\sum_j\Delta_j^2 \le 2t\max_j\Delta_j \to 0$. (3) The full statement is the Paley–Wiener–Zygmund theorem (see the
<a href="/math/probability/brownian-motion/">mathematics chapter</a>). Infinite length follows from (2): if the path
had finite length $\Lambda$ on $[0, t]$, then $\sum(\Delta W_j)^2 \le \max_j|\Delta W_j|\cdot\Lambda \to 0$ by uniform
continuity, contradicting $\to t$. ∎

Quadratic variation is the property that makes stochastic calculus different from ordinary calculus:
$(dW)^2 = dt$, not 0. It is the extra term in Itô's formula, and it's why the noise in an SDE is written with
$\sqrt{dt}$. The simulation shows the roughness directly: the median of $|\Delta W|/\Delta t$ is $0.674/\sqrt{\Delta t}$,
which is 6.7, 67 and 674 at $\Delta t = 10^{-2}, 10^{-4}, 10^{-6}$.

**Physics vs mathematics.** A real grain is not a Wiener process: below $\tau$ it has a velocity, and
below the molecular collision time even the Langevin equation fails. The Wiener process is the
universal limit (Donsker's theorem, in <a href="/physics/stochastic/random-walks/">random walks</a>) of any
motion made of many small independent displacements, which is why it is the right model on every
time scale a microscope can see.

### Going deeper: why the fluid has memory

Theorem 2 assumed the velocity forgets exponentially. In a real liquid it doesn't: a moving grain
sets up a vortex in the fluid that pushes it from behind long after the collision, and the velocity
autocorrelation decays as a power law, $C(t) \propto t^{-3/2}$ (Alder and Wainwright found this "long-time tail" in
molecular-dynamics simulations in 1970; it was then explained by hydrodynamics). The integral in Green–Kubo
still converges in 3-D, so $D$ is still $kT/6\pi\eta a$, but the approach to diffusion is slow, and the
2010–2011 optical-tweezer experiments that resolved the ballistic regime also saw the tail. In 2-D,
$C(t) \propto t^{-1}$ and the integral diverges logarithmically: strictly speaking, there is no diffusion
coefficient in two dimensions.

## 8. Pitfalls

- **Measuring speed instead of $\langle x^2\rangle/t$.** See §4(b).
- **Per-axis versus total.** $\langle x^2\rangle = 2Dt$ per axis, $\langle r^2\rangle = 2dDt$ in $d$ dimensions. Mixing them is a factor of 2 or 3.
- **Thinking $D$ depends on the grain's mass.** In the diffusive regime, $D = kT/\gamma$ depends on size (through $\gamma$), not mass. Mass only sets $\tau$.
- **Assuming friction and noise are independent knobs.** In equilibrium they are tied by $D\gamma = kT$. A model with friction and no noise (or noise without friction) cools to zero or heats without bound.
- **Treating the Wiener process as differentiable.** $dW/dt$ doesn't exist; white noise is a convenient fiction for $dW$.
- **Forgetting buoyancy.** Sedimentation uses the buoyant mass $m_{\rm eff} = V\Delta\rho$, not the grain's mass.

## 9. Simulation

[`sims/brownian.py`](/physics/stochastic/brownian-motion/sims/brownian/) computes every number for the 1 μm bead,
the sedimentation scale height, checks the zero-flux Boltzmann profile by simulating sedimenting
particles, integrates the OU process and checks Theorem 2 at four times, checks Green–Kubo, estimates
$N_A$ from 2,000 simulated displacements, and shows the $\Delta t^{-1/2}$ roughness of the Wiener path.

## 12. Connections

- **← <Ref to="physics/stochastic/random-walks">Random walks</Ref>:** Brownian motion is their continuum limit; $\langle x^2\rangle = 2Dt$ is the same law.
- **← <Ref to="physics/thermal/boltzmann-distribution">The Boltzmann distribution</Ref>:** the equilibrium density that forces $D = kT/\gamma$, and equipartition for the grain's velocity.
- **↔ <a href="/math/probability/brownian-motion/">Brownian motion (mathematics)</a>:** the Wiener process constructed and studied properly.
- **→ <a href="/physics/stochastic/langevin/">Langevin dynamics</a>:** the equation of motion behind the OU process, with forces added.
- **→ <a href="/math/ode/sdes-and-ito/">SDEs and Itô calculus</a>:** quadratic variation $(dW)^2 = dt$ is where Itô's formula comes from.

## Further reading

- Einstein, "On the motion of small particles suspended in liquids at rest" (1905): ten pages, and §4–5 derive everything in Theorem 1. Readable in translation.
- Sethna, *Entropy, Order Parameters, and Complexity*, ch. 2: diffusion, Brownian motion and the Einstein relation, with exercises.
- Perrin, *Atoms* (1913, English 1916): his own account of the experiments and the count of $N_A$ by thirteen different methods.
- Pavliotis, *Stochastic Processes and Applications*, ch. 1–3: the Ornstein–Uhlenbeck process and Green–Kubo formulas with proofs.
