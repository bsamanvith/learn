# The Fokker–Planck equation

The tour watched a crowd of noisy particles and found that their density moves deterministically. This text derives the equation it obeys,
in one and in $d$ dimensions. It then:

- solves the equation for the Ornstein–Uhlenbeck process;
- finds stationary densities, including with multiplicative noise;
- proves that the KL divergence to equilibrium decreases, and when it decreases exponentially;
- states Kramers' escape rate and checks it against the exact spectrum;
- proves the two identities that diffusion models are built on: the probability-flow ODE and Anderson's reverse-time SDE.

Every number is checked by [`sims/fokker_planck.py`](/math/ode/fokker-planck/sims/fokker_planck/), which solves the PDE with a finite-volume
scheme and compares it with simulated particles.

Notation: $dX = f(X, t)\,dt + g(X, t)\,dW$ as in <Ref to="math/ode/sdes-and-ito">SDEs and Itô calculus</Ref>, and $p_t$ is the density of $X_t$. For a potential
$U$ and temperature $T > 0$, the **overdamped Langevin** SDE is $dX = -\nabla U(X)\,dt + \sqrt{2T}\,dW$, and $\pi = e^{-U/T}/Z$ is its **Boltzmann density**.
$\mathrm{KL}(p\,\|\,\pi) = \int p\log(p/\pi)$, and the **score** of a density is $\nabla\log p$.

## 1. Hook: a deterministic law for random particles

A single pollen grain's path is unpredictable. A billion of them, released together, spread out in a perfectly predictable way: in
1905 Einstein used exactly this to turn the heat equation for their density into a measurement of the size of atoms. The same switch, from
random paths to a deterministic equation for their density, is the engine of score-based diffusion. The Fokker–Planck equation tells you
how the noised data distribution evolves. Rewriting it gives a deterministic ODE with the same distributions, and rewriting it again gives the
reverse-time SDE that turns noise back into data.

## 2. Intuition: mass that is carried and mass that spreads

Picture the density as sand on a line. The drift $f$ is a wind that carries the sand along, so the rate of change at a point is minus the
divergence of the flux $fp$, exactly as for an ODE's flow (<a href="/math/ode/odes-and-flows/">the continuity equation</a>). The noise adds a second flux, from where
there is more sand to where there is less, proportional to the slope of $\frac12g^2p$. That is ordinary diffusion: Fick's law. Together:

$$
\partial_tp = -\partial_x\big(\underbrace{fp - \tfrac12\partial_x(g^2p)}_{\text{probability flux } J}\big).
$$

Equilibrium is where the two fluxes balance. In a potential, the wind blows downhill, the spreading pushes uphill, and the balance is
the Boltzmann density: high where $U$ is low, with the temperature setting the contrast.

## 3. Definition

**Fokker–Planck equation** (forward Kolmogorov equation). For $d\mathbf X = \mathbf f\,dt + G\,d\mathbf W$ in $\mathbb R^d$, with diffusion matrix $D = \frac12GG^\top$,

$$
\partial_tp = -\nabla\cdot(\mathbf f\,p) + \sum_{i,j}\partial_i\partial_j(D_{ij}\,p) \;=\; \mathcal L^*p .
$$

**Generator.** $\mathcal L\varphi = \mathbf f\cdot\nabla\varphi + \sum_{ij}D_{ij}\partial_i\partial_j\varphi$, so that $\frac{d}{dt}\mathbb E\varphi(\mathbf X_t) = \mathbb E\,\mathcal L\varphi(\mathbf X_t)$. The Fokker–Planck operator $\mathcal L^*$ is its adjoint:
$\int\varphi\,\mathcal L^*p = \int p\,\mathcal L\varphi$.

**Stationary density.** A probability density $\pi$ with $\mathcal L^*\pi = 0$.

**Detailed balance (reversibility).** In 1D, zero flux $J = 0$ everywhere at $\pi$. In $d$ dimensions, the stationary process looks the
same run forwards and backwards. For overdamped Langevin it holds with $\pi \propto e^{-U/T}$.

## 4. Worked examples

### (a) Ornstein–Uhlenbeck, solved by a Gaussian

For $dX = -\theta X\,dt + \sigma\,dW$ the equation is $\partial_tp = \theta\,\partial_x(xp) + \frac{\sigma^2}2\partial_x^2p$. Try $p_t = \mathcal N(m_t, v_t)$ and multiply the equation
by $x$, then by $x^2$, and integrate by parts:

$$
\dot m = -\theta m, \qquad \dot v = -2\theta v + \sigma^2 .
$$

So $m_t = m_0e^{-\theta t}$ and $v_t = v_0e^{-2\theta t} + \frac{\sigma^2}{2\theta}(1 - e^{-2\theta t})$, as Itô calculus gave. From $\mathcal N(2, 0.25)$ with $\theta = \sigma = 1$, the
finite-volume solver matches $\mathcal N(0.4463, 0.4876)$ at $t = 1.5$ with $L^1$ error $1.4\times10^{-5}$, and it conserves mass to six digits. Its four slowest decay
rates are $0, 1.0000, 1.9999, 2.9999$: the OU operator's spectrum is exactly $\{n\theta\}$ (exercise FP.9).

### (b) Brownian motion with drift

$dX = c\,dt + \sigma\,dW$ gives $\partial_tp = -c\,\partial_xp + \frac{\sigma^2}2\partial_x^2p$: the heat equation in a frame moving at speed $c$. From a point mass at 0 the
solution is $\mathcal N(ct, \sigma^2t)$. With $c = 0$ and $\sigma^2 = 2$ it is exactly the heat equation $\partial_tp = \partial_x^2p$, whose Green's function is the
Gaussian kernel. Diffusion on the density and Brownian motion on the paths are the same object.

### (c) The double well

$U(x) = (x^2 - 1)^2$ at $T = 0.25$, all mass starting at $x = -1$. The Boltzmann density is symmetric, with half the mass on each side and
density at the hilltop $e^{-1/0.25} = 0.0183$ times that at the valley floors. The exact operator, from the eigendecomposition of the scheme, has
slowest nonzero decay rate $0.02978$ and next one $3.310$: a gap of more than a hundred. So the density first relaxes inside the left valley,
in about $0.3$ time units, and then leaks across on a timescale of $1/0.0298 = 34$:

| $t$ | 5 | 20 | 50 | 100 |
|---|---|---|---|---|
| mass in $x > 0$, PDE | 0.0647 | 0.2215 | 0.3860 | 0.4742 |
| mass in $x > 0$, 20,000 Langevin particles | 0.0650 | 0.2188 | 0.3852 | 0.4795 |
| two-state model $\frac12(1 - e^{-0.0298t})$ | 0.0692 | 0.2244 | 0.3872 | 0.4746 |
| $\mathrm{KL}(p_t\,\|\,\pi)$ | 0.4585 | 0.1654 | 0.0264 | 0.0013 |

The two-state model is a Markov chain that hops between valleys at rate $k$ each way: it relaxes at rate $2k$. Kramers' formula (Theorem 4)
predicts $k = 0.0165$, so $2k = 0.0330$, 11% above the exact $0.0298$, because a barrier of $\Delta U/T = 4$ is only moderately high.

### (d) Reverse diffusion of a two-bump distribution

Data: $p_0 = 0.3\,\mathcal N(-2, 0.25^2) + 0.7\,\mathcal N(1.5, 0.5^2)$. Forward process: $dX = -X\,dt + \sqrt2\,dW$, an OU process whose stationary law is $\mathcal N(0, 1)$. By (a),
each bump stays Gaussian, so $p_t = \sum_kw_k\,\mathcal N(\mu_ke^{-t},\ s_k^2e^{-2t} + 1 - e^{-2t})$, and the score has a closed form: a responsibility-weighted average of the
bumps' scores $-(x - m_k)/v_k$. By $t = 5$ the bump means are within $0.014$ of 0 and their variances within $10^{-4}$ of 1, so $p_5$ is very nearly $\mathcal N(0, 1)$. Starting 20,000 samples from $\mathcal N(0, 1)$ at $t = 5$ and integrating the reverse
SDE (Theorem 6) with 1000 Euler–Maruyama steps:

- fraction on the left $0.299$ (target $0.3$);
- left bump mean and sd $-1.992$ and $0.288$ (target $-2$ and $0.25$);
- right bump $1.503$ and $0.501$ (target $1.5$ and $0.5$).

The reverse probability-flow ODE gives $0.303$, $-1.993/0.272$ and $1.497/0.505$. The left bump comes out too wide because its score is steep near $t = 0$:
with 4000 steps its sd drops to $0.268$. That is why diffusion samplers take their smallest steps near the data.

## 5. Faded example

Find the stationary density of $dX = (a - bX)\,dt + \sigma\sqrt X\,dW$ on $x > 0$ (the Cox–Ingersoll–Ross process), with $a, b, \sigma > 0$.

1. In 1D with no flux through the boundary, stationarity forces $J = f\pi - \frac12(g^2\pi)' = 0$. Writing $q = g^2\pi$, this is $q' = $ ___ $\cdot\,q$, so $\pi = $ ___ .
2. Here $g^2 = $ ___ and $\int\frac{2f}{g^2}dx = $ ___ .
3. So $\pi(x) \propto$ ___ , which is the ___ distribution with shape ___ and rate ___ .

<details><summary>Answers</summary>

1. $q' = \frac{2f}{g^2}q$, so $\pi = \frac{C}{g^2}\exp\int\frac{2f}{g^2}dx$.
2. $g^2 = \sigma^2x$; $\int\frac{2(a - bx)}{\sigma^2x}dx = \frac{2a}{\sigma^2}\log x - \frac{2b}{\sigma^2}x$.
3. $\pi \propto x^{2a/\sigma^2 - 1}e^{-2bx/\sigma^2}$: a Gamma distribution with shape $2a/\sigma^2$ and rate $2b/\sigma^2$, mean $a/b$ (where the drift vanishes) and variance $a\sigma^2/2b^2$.
   With $a = b = \sigma = 1$ that is Gamma(2, 2): mean 1, variance 0.5, $\mathbb P(X < 0.5) = 1 - 2e^{-1} = 0.2642$. The simulation gives $1.0007$, $0.5062$ and $0.2632$.
</details>

## 6. Quick checks

<details><summary>Write the Fokker–Planck equation for $dX = \sin X\,dt + dW$.</summary>

$\partial_tp = -\partial_x(p\sin x) + \frac12\partial_x^2p$.
</details>

<details><summary>Why does integrating the Fokker–Planck equation over $x$ give zero?</summary>

The right side is a divergence of a flux that vanishes at infinity, so $\frac{d}{dt}\int p = 0$: probability is conserved.
</details>

<details><summary>A sampler for $\pi \propto e^{-U}$ uses $dX = -\nabla U\,dt + \sqrt2\,dW$. What happens if you use noise $\sqrt{2T}$ with $T = 0.5$ instead?</summary>

It samples $e^{-U/0.5} = e^{-2U}$: a colder, sharper distribution, concentrated more tightly in the low valleys.
</details>

## 7. Theory

### Deriving the equation

**Theorem 1 (Fokker–Planck).** Let $\mathbf X$ solve $d\mathbf X = \mathbf f\,dt + G\,d\mathbf W$ with coefficients for which Theorem 4 of <a href="/math/ode/sdes-and-ito/">SDEs and Itô</a> applies, and
suppose $X_t$ has a density $p(\mathbf x, t)$ smooth enough to differentiate twice in $\mathbf x$ and once in $t$. Then $\partial_tp = \mathcal L^*p$.

*Proof.* Fix a smooth $\varphi$ with compact support. By the multidimensional Itô lemma,
$\varphi(\mathbf X_t) = \varphi(\mathbf X_0) + \int_0^t\mathcal L\varphi(\mathbf X_s)\,ds + \int_0^t\nabla\varphi^\top G\,d\mathbf W$. The integrand of the last term is bounded, so the Itô integral has mean zero. Take
expectations and differentiate in $t$: $\frac{d}{dt}\int\varphi\,p_t = \int(\mathcal L\varphi)\,p_t$. Now integrate by parts. Boundary terms vanish because $\varphi$ has compact support. Once for each
first derivative, $\int f_i\,\partial_i\varphi\,p = -\int\varphi\,\partial_i(f_ip)$, and twice for each second derivative, $\int D_{ij}\,\partial_i\partial_j\varphi\,p = \int\varphi\,\partial_i\partial_j(D_{ij}p)$. So
$\int\varphi\,(\partial_tp - \mathcal L^*p) = 0$ for every test function $\varphi$, and the continuous integrand must vanish. $\square$

Without the smoothness assumption, the same computation says $p$ is a weak solution. When $D$ is uniformly positive definite and the
coefficients are smooth, $X_t$ has a smooth density for $t > 0$, and $p$ is a classical solution (Pavliotis, ch. 2). The generator $\mathcal L$ acting on
test functions satisfies the **backward** Kolmogorov equation: $u(\mathbf x, t) = \mathbb E[\varphi(\mathbf X_t) \mid \mathbf X_0 = \mathbf x]$ solves $\partial_tu = \mathcal Lu$. Fokker–Planck moves
densities forward; the backward equation moves observables.

### Stationary densities and detailed balance

**Theorem 2.** (i) In 1D, on an interval with no flux through the ends, $\pi \propto g^{-2}\exp\int\frac{2f}{g^2}$ is stationary, whenever it is integrable.
(ii) For $d\mathbf X = -\nabla U\,dt + \sqrt{2T}\,d\mathbf W$ with $Z = \int e^{-U/T} < \infty$, $\pi = e^{-U/T}/Z$ is stationary, and the flux vanishes identically:

$$
\mathcal L^*p = \nabla\cdot\big(\nabla U\,p + T\nabla p\big) = \nabla\cdot\Big(T\,\pi\,\nabla\frac{p}{\pi}\Big).
$$

*Proof.* (i) is the faded example. (ii) Since $\nabla\pi = -\pi\nabla U/T$, we have $T\pi\nabla(p/\pi) = T\nabla p - Tp\nabla\pi/\pi = T\nabla p + p\nabla U$. At $p = \pi$ the bracket is zero. $\square$

The second form is the one the simulation discretises: its finite-volume version keeps $\pi$ stationary exactly and is symmetric in $L^2(1/\pi)$.
Not every stationary density has zero flux. Adding a rotation, $\mathbf f = -(I + J)\nabla U$ with $J$ antisymmetric, keeps $\pi \propto e^{-U/T}$ stationary,
because $\nabla\cdot(\pi J\nabla U) = 0$. Yet probability now circulates and detailed balance fails. Such *non-reversible* samplers can mix
faster.

### Convergence to equilibrium

**Theorem 3 (H-theorem).** For overdamped Langevin dynamics, if $p_t$ is smooth and decays fast enough at infinity,

$$
\frac{d}{dt}\mathrm{KL}(p_t\,\|\,\pi) = -T\int p_t\,\Big\lvert\nabla\log\frac{p_t}{\pi}\Big\rvert^2 = -T\,I(p_t\,\|\,\pi) \le 0 .
$$

If in addition $\pi$ satisfies a **log-Sobolev inequality** $\mathrm{KL}(p\,\|\,\pi) \le \frac1{2\lambda}I(p\,\|\,\pi)$ for all $p$, then $\mathrm{KL}(p_t\,\|\,\pi) \le e^{-2\lambda Tt}\,\mathrm{KL}(p_0\,\|\,\pi)$.

*Proof.* $\frac{d}{dt}\int p\log\frac p\pi = \int\partial_tp\,\log\frac p\pi + \int\partial_tp$. The second term is $\frac{d}{dt}\int p = 0$. Insert Theorem 2's form of $\partial_tp$ and integrate by parts:
$\int\nabla\cdot(T\pi\nabla\frac p\pi)\log\frac p\pi = -T\int\pi\,\nabla\frac p\pi\cdot\nabla\log\frac p\pi = -T\int p\,\lvert\nabla\log\frac p\pi\rvert^2$, using $\pi\nabla(p/\pi) = p\nabla\log(p/\pi)$. With the inequality,
$\frac{d}{dt}\mathrm{KL} \le -2\lambda T\,\mathrm{KL}$, and Grönwall gives the exponential bound. $\square$

The simulation checks the identity at $t = 1$ in the double well: the finite difference $\frac{d}{dt}\mathrm{KL} = -0.0681$ and $-T\,I = -0.0681$. **Bakry–Émery:** if $U$ is
$\kappa$-strongly convex, then $\pi \propto e^{-U/T}$ satisfies the log-Sobolev inequality with $\lambda = \kappa/T$, so KL decays at least like $e^{-2\kappa t}$. For OU
($U = \frac\theta2x^2$, $T = \frac{\sigma^2}{2}$) that gives $e^{-2\theta t}$, which is sharp: the slowest mode decays at rate $\theta$, and KL is quadratic in it. A double well is
not convex, and its log-Sobolev constant is exponentially small in $\Delta U/T$, which is the next theorem.

### Kramers' escape rate

**Theorem 4 (Kramers, 1940; stated).** Let $U$ have a local minimum at $a$ and a saddle or maximum at $b$ separating it from another valley, with
$\Delta U = U(b) - U(a)$ and $U''(a) > 0 > U''(b)$ in 1D. As $T \to 0$, the rate at which particles started near $a$ escape over $b$ is

$$
k = \frac{\sqrt{U''(a)\,\lvert U''(b)\rvert}}{2\pi}\,e^{-\Delta U/T}\,\big(1 + O(T)\big).
$$

*Sketch.* Assume a quasi-stationary state: inside the left valley $p \approx \pi$ (normalised to mass 1 there), and a small constant flux $J$ crosses the
barrier. In 1D, $J = -T\pi\,\partial_x(p/\pi)$ is constant, so $p/\pi$ drops from about $1/n_a$ to 0 across the barrier, where $n_a = \int_{\text{left}}\pi$. Integrating
$\partial_x(p/\pi) = -J/(T\pi)$ across gives $J\int\frac{dx}{T\pi} \approx \frac1{n_a}$. Both integrals are Laplace integrals:
$n_a \approx \frac{e^{-U(a)/T}}{Z}\sqrt{2\pi T/U''(a)}$, and $\int\frac{dx}{\pi} \approx Ze^{U(b)/T}\sqrt{2\pi T/\lvert U''(b)\rvert}$. Multiply: $k = J = \frac{\sqrt{U''(a)\lvert U''(b)\rvert}}{2\pi}e^{-\Delta U/T}$. $\square$

For the double well this is $0.0165$ at $T = 0.25$, against the exact $0.0149$ (half the slowest rate): the $O(T)$ correction is 11% here. The
eyebrow-raising part is the exponential. Halving $T$ squares $e^{\Delta U/T}$, and the precise version of this statement is the
Eyring–Kramers law for the spectral gap in $d$ dimensions (Bovier, Gayrard and Klein, 2004).

### Going deeper: the probability-flow ODE and time reversal

**Theorem 5 (probability-flow ODE).** Let $g = g(t)$ not depend on $\mathbf x$, and let $p_t$ solve the Fokker–Planck equation of $d\mathbf X = \mathbf f\,dt + g\,d\mathbf W$. Then $p_t$ also solves
the continuity equation of the ODE $\dot{\mathbf x} = \mathbf v_t(\mathbf x) = \mathbf f(\mathbf x, t) - \frac12g(t)^2\nabla\log p_t(\mathbf x)$. Hence, if that ODE's flow is well defined, pushing $p_0$ through it gives $p_t$
at every $t$.

*Proof.* $\frac12g^2\Delta p = \nabla\cdot(\frac12g^2\nabla p) = \nabla\cdot(\frac12g^2p\nabla\log p)$. So $\partial_tp = -\nabla\cdot(\mathbf fp) + \nabla\cdot(\frac12g^2p\nabla\log p) = -\nabla\cdot(\mathbf v_tp)$. A density carried by a
flow satisfies the continuity equation (<a href="/math/ode/odes-and-flows/">ODEs and flows</a>, Theorem 6). Continuity equations with a Lipschitz field have unique solutions, so
the two coincide. $\square$

In the double well, particles started in the left valley and moved by this ODE (Heun's method, step 0.01, score from the PDE solution) have
right-valley mass $0.0639$ at $t = 5$ and $0.2220$ at $t = 20$, against the PDE's $0.0647$ and $0.2215$. Plain Euler at the same step gives $0.057$: the field
is stiff while $p_t$ is narrow. With a state-dependent $g$ the field gains a term, $\mathbf f - \nabla\cdot D - D\nabla\log p$ in general (Song et al. 2021, App. D).

**Theorem 6 (reverse-time SDE; Anderson 1982).** Under the same assumption on $g$, let $\mathbf Y_s = \mathbf X_{T-s}$ for $s \in [0, T]$. Then $\mathbf Y$ has the densities $q_s = p_{T-s}$, and
they solve the Fokker–Planck equation of

$$
d\mathbf Y_s = \big[-\mathbf f(\mathbf Y_s, T - s) + g(T - s)^2\,\nabla\log p_{T-s}(\mathbf Y_s)\big]\,ds + g(T - s)\,d\bar{\mathbf W}_s .
$$

*Proof of the density statement.* $\partial_sq = -\partial_tp = \nabla\cdot(\mathbf fq) - \frac12g^2\Delta q$. We want this in the form $-\nabla\cdot(\mathbf bq) + \frac12g^2\Delta q$. Subtracting,
$-\nabla\cdot(\mathbf bq) = \nabla\cdot(\mathbf fq) - g^2\Delta q = \nabla\cdot(\mathbf fq - g^2q\nabla\log q)$, which holds for $\mathbf b = -\mathbf f + g^2\nabla\log q$. $\square$

Anderson's theorem says more: the whole reversed *path* has the law of this SDE's solution, not just its marginals (Haussmann and Pardoux, 1986,
give the sharp conditions). For sampling, the marginals are what matter. Both Theorem 5 and Theorem 6 need only the score $\nabla\log p_t$. Score
matching learns it from samples of the forward process, without ever computing $p_t$. That is the whole of score-based diffusion (Song et al., 2021).

## 8. Pitfalls

- **Forward versus backward.** $\mathcal L$ acts on observables and is what Itô's lemma gives; $\mathcal L^*$ acts on densities and is the Fokker–Planck
  operator. With multiplicative noise they differ by derivatives of $g^2$, so put the $g^2$ *inside* the second derivative: $\frac12\partial_x^2(g^2p)$, not $\frac12g^2\partial_x^2p$.
- **Itô or Stratonovich.** A Stratonovich SDE $dX = f\,dt + g\circ dW$ has Fokker–Planck drift $f + \frac12gg'$. Convert before writing the equation.
- **Boundaries.** A process confined to an interval needs a boundary condition: zero flux $J = 0$ for reflection, $p = 0$ for absorption. The two
  give different stationary behaviour, and the second has none.
- **Stationary is not the same as reached.** The Boltzmann density exists for any $T$, but at low $T$ the time to reach it grows like $e^{\Delta U/T}$. A
  sampler that has not crossed a barrier gives confident wrong answers.
- **The score in the tails.** $\nabla\log p$ is large and poorly estimated where $p$ is tiny. Exact here, it is the main source of error in a learned
  diffusion model, and the reason samplers take small steps near the data.

## 9. Simulation

[`sims/fokker_planck.py`](/math/ode/fokker-planck/sims/fokker_planck/) does the following:

- builds the finite-volume Fokker–Planck operator in detailed-balance form and solves it by eigendecomposition;
- checks it against the exact OU Gaussian and the OU spectrum;
- computes the double well's slowest rate and compares it with Kramers;
- runs 20,000 Langevin particles against the PDE, checks the KL identity of Theorem 3, and moves particles by the probability-flow ODE;
- reverses a two-bump distribution with the exact score, using both the reverse SDE and the reverse ODE;
- checks the Gamma stationary law of the CIR process.

## 12. Connections

- **← <Ref to="math/ode/sdes-and-ito">SDEs and Itô calculus</Ref>:** Itô's lemma plus an expectation is the whole derivation.
- **← <Ref to="math/calculus/vector-calculus">vector calculus</Ref>:** the equation is a divergence of a flux; integration by parts is the divergence theorem.
- **← <a href="/math/ode/odes-and-flows/">ODEs and flows</a>:** the drift part is the continuity equation, and Theorem 5 turns the whole equation into one.
- **→ <Ref to="ml/generative/score-and-guidance">score-based diffusion</Ref>:** forward SDE, learned score, reverse SDE and probability-flow ODE.
- **→ <a href="/physics/stochastic/langevin/">Langevin dynamics</a>:** Boltzmann sampling, Kramers' rate, and the underdamped (kinetic) version.

## Further reading

- Pavliotis, *Stochastic Processes and Applications*, ch. 2–4: the Fokker–Planck equation, generators, reversibility and convergence to equilibrium, rigorously.
- Risken, *The Fokker–Planck Equation*, ch. 1, 4–5: the physicist's handbook, with many solved cases and Kramers' rate.
- Song et al., "Score-Based Generative Modeling through Stochastic Differential Equations" (2021): the reverse SDE and probability-flow ODE as a generative model.
- Anderson, "Reverse-time diffusion equation models" (1982): the time-reversal theorem.
