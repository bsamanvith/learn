# Langevin dynamics

The tour wrote Newton's law with friction and noise, watched the noise and friction balance at
temperature $T$, dropped the inertia to get noisy gradient descent, and watched a double well
fill up according to $e^{-U/kT}$. This text proves the fluctuation–dissipation relation, writes the
Fokker–Planck equations and shows the Boltzmann distribution is stationary, proves that the
overdamped dynamics converges to it (relative entropy decreases at the rate of the Fisher
information, exponentially fast under a log-Sobolev inequality), states Kramers' escape rate, and
computes exactly how discretisation and minibatches bias the samplers used in machine learning.

Notation: position $x \in \mathbb R^d$, velocity $v$, mass $m$, friction $\gamma$, potential $U$, $\beta = 1/kT$,
$D = kT/\gamma$, $\tau = m/\gamma$; $W_t$ a standard Wiener process in $\mathbb R^d$; $\pi(x) = e^{-\beta U(x)}/Z$; for a density $p$,
$\mathrm{KL}(p\|\pi) = \int p\ln(p/\pi)$ and the relative Fisher information $I(p\|\pi) = \int p\,\lVert\nabla\ln(p/\pi)\rVert^2$.
ML convention: $kT = 1$, $\gamma = 1$, $U = -\ln p$, and $\nabla\ln p$ is the **score**.

## 1. Hook: sampling with only a gradient

Suppose you have a model of images as $p(x) \propto e^{-U_\theta(x)}$, where $U_\theta$ is a neural network.
You can't normalise it (the integral is over all images), and you can't sample from it directly. But you
can compute $\nabla_xU_\theta$ by backpropagation. Is that enough to draw samples?

It is, and the method is 100 years older than neural networks. In 1908 Paul Langevin wrote down the
equation of motion for a Brownian grain: Newton's law plus friction plus random force. Its long-run
distribution is exactly $e^{-U/kT}$, and it uses the potential only through the force $-\nabla U$. Every
score-based diffusion model, every energy-based model's sampler and every SGLD run on a Bayesian
network is this equation, discretised.

## 2. Intuition: a thermostat made of friction and noise

Friction alone removes energy; noise alone adds it. A particle with both is like a system in contact
with a heat bath, and it settles where the two flows balance. For the balance to land at temperature
$T$, the noise strength can't be chosen freely: in time $dt$, friction removes kinetic energy at rate
$\gamma\langle v^2\rangle$ and the noise adds it at rate $\sigma^2/2m$ (from the Itô term), so equilibrium needs
$\sigma^2 = 2\gamma m\langle v^2\rangle = 2\gamma kT$.

Why should the position end up Boltzmann-distributed? Because the dynamics has no preferred direction
in time at equilibrium (detailed balance): the flow of probability downhill from the force is exactly
cancelled by the diffusive flow uphill from the noise when, and only when, the density is $e^{-U/kT}$.
That is Einstein's argument from <a href="/physics/stochastic/brownian-motion/">Brownian motion</a>, now
with an arbitrary potential.

## 3. Definition

**Underdamped (kinetic) Langevin dynamics.**

$$
dx_t = v_t\,dt, \qquad m\,dv_t = -\nabla U(x_t)\,dt - \gamma v_t\,dt + \sqrt{2\gamma kT}\,dW_t .
$$

**Overdamped (Brownian) Langevin dynamics.**

$$
dx_t = -\frac{1}{\gamma}\nabla U(x_t)\,dt + \sqrt{2D}\,dW_t, \qquad D = \frac{kT}{\gamma}.
$$

In ML units, $dx = \nabla\ln p(x)\,dt + \sqrt2\,dW$.

**Unadjusted Langevin algorithm (ULA).** The Euler–Maruyama discretisation with step $\eta$:
$x_{k+1} = x_k + \eta\nabla\ln p(x_k) + \sqrt{2\eta}\,\xi_k$, $\xi_k \sim N(0, I)$ i.i.d.

**Fokker–Planck equations.** The densities $p(x, v, t)$ and $p(x, t)$ of the two dynamics evolve by

$$
\partial_tp = -v\cdot\nabla_xp + \frac1m\nabla U\cdot\nabla_vp + \frac\gamma m\nabla_v\cdot\Big(vp + \frac{kT}{m}\nabla_vp\Big) \quad\text{(Kramers)},
$$

$$
\partial_tp = \nabla\cdot\Big(\frac{1}{\gamma}p\nabla U + D\nabla p\Big) = D\,\nabla\cdot\big(p\,\nabla\ln(p/\pi)\big) \quad\text{(Smoluchowski)}.
$$

(The general recipe, drift $b$ and diffusion matrix $\frac12\sigma\sigma^\top$ giving $\partial_tp = -\nabla\cdot(bp) + \frac12\nabla\nabla : (\sigma\sigma^\top p)$, is in
<Ref to="math/ode/fokker-planck">the Fokker–Planck equation</Ref>.)

## 4. Worked examples

### (a) The noise amplitude, tested

A free particle ($U = 0$) with $m = 2$, $\gamma = 0.5$, $kT = 0.8$, and noise $\sigma\,dW$. The simulation finds
$\langle mv^2\rangle = 0.813$ for $\sigma^2 = 2\gamma kT$, $0.396$ for half that and $1.604$ for twice that, against the prediction
$\sigma^2/2\gamma = 0.8, 0.4, 1.6$ (Theorem 1). Only $\sigma^2 = 2\gamma kT$ gives temperature $T$.

### (b) Waiting in a double well

$U(x) = (x^2 - 1)^2$: minima at $\pm1$ with $U'' = 8$, barrier $\Delta U = 1$ at 0 with $U'' = -4$, $\gamma = 1$. Kramers'
formula (Theorem 5) gives a hopping rate $\frac{\sqrt{8\cdot4}}{2\pi}e^{-1/kT} = 0.900\,e^{-1/kT}$:

| $kT$ | rate | mean wait |
|---|---|---|
| 0.5 | 0.122 | 8.2 |
| 0.25 | 0.0165 | 61 |
| 0.1 | $4.1\times10^{-5}$ | 24,500 |

At $kT = 0.25$ the simulation (2,000 particles, $\eta = 0.002$) counts $0.0149$ hops per particle per unit
time, 10% below Kramers; the formula is the leading term in $kT/\Delta U = 0.25$, and the next correction is
of that order. Dividing $kT$ by 2.5 multiplies the wait by 400.

### (c) ULA's bias, exactly

For $p = N(0, 1)$, ULA is $x_{k+1} = (1 - \eta)x_k + \sqrt{2\eta}\,\xi_k$, an AR(1) process whose stationary variance $s^2$
solves $s^2 = (1 - \eta)^2s^2 + 2\eta$:

$$
s^2 = \frac{2\eta}{1 - (1 - \eta)^2} = \frac{1}{1 - \eta/2}.
$$

| $\eta$ | ULA variance (simulated) | $1/(1 - \eta/2)$ |
|---|---|---|
| 0.01 | 1.009 | 1.005 |
| 0.1 | 1.054 | 1.053 |
| 0.5 | 1.331 | 1.333 |
| 1.0 | 2.011 | 2.000 |

The bias is first order in $\eta$, and ULA diverges for $\eta \ge 2$. MALA at $\eta = 0.5$ gets variance $1.001$ with
acceptance rate 92%.

### (d) SGLD on a posterior

Data $x_1, \dots, x_{1000} \sim N(1, 1)$, prior $\theta \sim N(0, 10)$: the posterior is normal with sd $0.0316$. SGLD
(Welling–Teh form $\theta \leftarrow \theta + \frac\epsilon2\hat g + \sqrt\epsilon\,\xi$, with $\hat g$ the minibatch gradient of $\ln p(\theta\mid x)$, batch 10)
gets the mean right but the spread wrong: sd $0.078$ at $\epsilon = 2\times10^{-4}$ and $0.038$ at $\epsilon = 2\times10^{-5}$. Theorem 7
explains both numbers.

## 5. Faded example

The 1-D harmonic potential $U = \frac12\kappa x^2$, overdamped, with $\gamma$ and $kT$.

1. The SDE is $dx = -\frac\kappa\gamma x\,dt + \underline{\quad}\,dW$.
2. The mean relaxes as $\langle x_t\rangle = x_0e^{-\underline{\quad}\,t}$.
3. The variance obeys $\frac{d}{dt}\operatorname{Var}x = -2\frac\kappa\gamma\operatorname{Var}x + \underline{\quad}$, so it tends to $\underline{\quad}$.
4. This matches the Boltzmann distribution $e^{-\kappa x^2/2kT}$ because $\underline{\quad}$.

<details><summary>Answers</summary>

1. $\sqrt{2kT/\gamma}$.
2. $\kappa/\gamma$.
3. $+2D = 2kT/\gamma$; the limit is $\frac{2kT/\gamma}{2\kappa/\gamma} = kT/\kappa$.
4. The Boltzmann density is Gaussian with variance $kT/\kappa$: equipartition, $\langle\frac12\kappa x^2\rangle = \frac12kT$. The relaxation rate depends on $\gamma$; the end point doesn't.

</details>

## 6. Quick checks

<details><summary>Why must the noise amplitude be $\sqrt{2\gamma kT}$?</summary>

So that the stationary kinetic energy is $\frac12kT$ per direction: $\langle mv^2\rangle = \sigma^2/2\gamma$ (Theorem 1).

</details>

<details><summary>Write ULA in terms of the score.</summary>

$x \leftarrow x + \eta\nabla\ln p(x) + \sqrt{2\eta}\,\xi$, $\xi \sim N(0, I)$.

</details>

<details><summary>What quantity decreases along the overdamped Fokker–Planck flow, and at what rate?</summary>

$\mathrm{KL}(p_t\|\pi)$, at rate $D\cdot I(p_t\|\pi)$, the relative Fisher information (Theorem 3).

</details>

## 7. Theory

### Fluctuation–dissipation

**Theorem 1.** For $U = 0$ and noise $\sigma\,dW$ in one dimension, $m\,dv = -\gamma v\,dt + \sigma\,dW$ has the solution
$v_t = v_0e^{-t/\tau} + \frac\sigma m\int_0^te^{-(t - s)/\tau}dW_s$, which is Gaussian with

$$
\mathbb E v_t = v_0e^{-t/\tau}, \qquad \operatorname{Var}v_t = \frac{\sigma^2}{2\gamma m}\big(1 - e^{-2t/\tau}\big).
$$

So the stationary law is $N(0, \sigma^2/2\gamma m)$, and $\langle\frac12mv^2\rangle = \frac12kT$ if and only if $\sigma^2 = 2\gamma kT$.

*Proof.* Itô's product rule on $e^{t/\tau}v_t$ gives $d(e^{t/\tau}v_t) = \frac\sigma me^{t/\tau}dW_t$ (the $dt$ terms cancel); integrate.
The stochastic integral of a deterministic function is Gaussian with mean 0 and, by the Itô isometry,
variance $\frac{\sigma^2}{m^2}\int_0^te^{-2(t - s)/\tau}ds = \frac{\sigma^2\tau}{2m^2}(1 - e^{-2t/\tau})$, and $\tau/m = 1/\gamma$. ∎

This is the velocity process behind the mean squared displacement in
<Ref to="physics/stochastic/brownian-motion">Brownian motion</Ref>, and it is the simplest instance of the
fluctuation–dissipation theorem: the strength of the fluctuating force ($\sigma^2$) is fixed by the dissipation
($\gamma$) and the temperature.

### The Boltzmann distribution is stationary

**Theorem 2.** (a) For the underdamped dynamics, $\rho(x, v) \propto e^{-\beta H(x, v)}$ with $H = \frac12m\lVert v\rVert^2 + U(x)$ is a
stationary solution of the Kramers equation. (b) For the overdamped dynamics, $\pi \propto e^{-\beta U}$ is stationary for the
Smoluchowski equation, and it is the only stationary density with zero probability current when $e^{-\beta U}$ is integrable.

*Proof.* (a) Split the Kramers operator into the Hamiltonian part $-v\cdot\nabla_x\rho + \frac1m\nabla U\cdot\nabla_v\rho$ and the friction–noise
part. On $\rho = f(H)$ the Hamiltonian part gives $f'(H)\big(-v\cdot\nabla U + \frac1m\nabla U\cdot mv\big) = 0$ (Liouville: Hamiltonian flow preserves
any function of $H$). For the friction–noise part, $\nabla_v\rho = -\beta mv\rho$, so $v\rho + \frac{kT}m\nabla_v\rho = v\rho - v\rho = 0$: the velocity
current vanishes identically. (b) With $\pi \propto e^{-\beta U}$, $\nabla\ln(p/\pi) = 0$ at $p = \pi$, so the current $J = -Dp\nabla\ln(p/\pi)$ is
zero. Conversely $J = 0$ forces $\nabla\ln(p/\pi) = 0$ wherever $p > 0$, so $p/\pi$ is constant on the connected support. ∎

Notice that part (a) works only because the noise is $\sqrt{2\gamma kT}$: the cancellation $v\rho - v\rho$ is Theorem 1 again.

### Convergence: the H-theorem for Langevin dynamics

**Theorem 3.** Let $p_t$ solve the Smoluchowski equation, with enough smoothness and decay to integrate by
parts. Then

$$
\frac{d}{dt}\mathrm{KL}(p_t\,\|\,\pi) = -D\,I(p_t\,\|\,\pi) \le 0 .
$$

*Proof.* Write $h = \ln(p/\pi)$, so $\partial_tp = D\,\nabla\cdot(p\nabla h)$. Since $\int\partial_tp = 0$,
$\frac{d}{dt}\int p\ln(p/\pi) = \int\partial_tp\,(h + 1) = \int\partial_tp\,h = D\int h\,\nabla\cdot(p\nabla h) = -D\int p\,\lVert\nabla h\rVert^2$. ∎

So relative entropy to the Boltzmann distribution is a Lyapunov function: it decreases until $\nabla\ln(p/\pi) = 0$,
i.e. until $p = \pi$. This is the second law of thermodynamics for this system (the free energy
$F[p] = \langle U\rangle_p - kTH(p)$ equals $F + kT\,\mathrm{KL}(p\|\pi)$, as in
<a href="/physics/thermal/partition-functions/">partition functions</a>, so the free energy decreases). In the language of optimal
transport, the Smoluchowski equation is the gradient flow of $\mathrm{KL}(\cdot\|\pi)$ in the Wasserstein metric
(Jordan, Kinderlehrer and Otto, 1998), which is why Langevin sampling is "gradient descent on KL in the
space of distributions".

**Theorem 4 (exponential convergence).** If $\pi$ satisfies a logarithmic Sobolev inequality with constant $\alpha > 0$,
$\mathrm{KL}(p\|\pi) \le \frac{1}{2\alpha}I(p\|\pi)$ for all $p$, then $\mathrm{KL}(p_t\|\pi) \le e^{-2\alpha Dt}\,\mathrm{KL}(p_0\|\pi)$. By the
Bakry–Émery criterion, this holds whenever $\beta U$ is $\alpha$-strongly convex ($\nabla^2(\beta U) \succeq \alpha I$).

*Proof.* Theorem 3 and the inequality give $\frac{d}{dt}\mathrm{KL} \le -2\alpha D\,\mathrm{KL}$; apply Grönwall. ∎

Check on the harmonic case, $\beta U = \frac12x^2$ with $D = 1$ ($\alpha = 1$): from $p_0 = N(3, 0.3^2)$, $p_t$ stays Gaussian with mean $3e^{-t}$
and variance $1 - 0.91e^{-2t}$. The simulation computes $\frac{d}{dt}\mathrm{KL}$ and $-I$ at $t = 0.1, 1, 3$: $-9.5458, -1.2353, -0.02231$, equal to
all printed digits, and at $t = 3$, $\mathrm{KL} = 0.01116 = \frac92e^{-6}$, the predicted $e^{-2t}$ decay.

A double well is not convex, and its log-Sobolev constant is exponentially small in the barrier
height: the slow mode is the hopping in Theorem 5. Convergence is still guaranteed, just not fast.

### Escaping over a barrier

**Theorem 5 (Kramers, overdamped, stated).** In 1-D, let $U$ have a minimum at $a$ and a barrier top at $b$ with
$\Delta U = U(b) - U(a) \gg kT$. The rate of escape from the well is

$$
k = \frac{\sqrt{U''(a)\,|U''(b)|}}{2\pi\gamma}\,e^{-\Delta U/kT}\,\big(1 + O(kT/\Delta U)\big).
$$

*Sketch.* The mean first-passage time $\mathbb E T$ from $a$ to beyond $b$ solves $D\,\big(\mathbb E T\big)'' - \frac{U'}{\gamma}\big(\mathbb E T\big)' = -1$,
whose solution is the double integral $\mathbb E T = \frac1D\int_a^{b'}e^{\beta U(y)}\int_{-\infty}^ye^{-\beta U(z)}dz\,dy$. For $\Delta U \gg kT$ the inner
integral is dominated by a Gaussian around $a$ and the outer by a Gaussian around $b$ (Laplace's method),
giving $\mathbb E T \approx \frac{2\pi\gamma}{\sqrt{U''(a)|U''(b)|}}e^{\beta\Delta U}$. Full proofs: Pavliotis ch. 7; Berglund's survey (2013). ∎

The Arrhenius factor $e^{-\Delta U/kT}$ is why chemical reaction rates depend so steeply on temperature, and
why samplers stall on multimodal targets. Annealing (start hot, cool down), tempering (swap between
temperatures) and diffusion models' noise levels are all ways around it.

### The overdamped limit

**Theorem 6 (Smoluchowski–Kramers approximation, stated).** Let $x^m_t$ solve the underdamped equation with mass
$m$ and fixed $\gamma$, $kT$, smooth $U$ with bounded second derivatives. As $m \to 0$, $x^m \to x$ in probability, uniformly on
compact time intervals, where $x$ solves the overdamped equation. (Nelson, *Dynamical Theories of Brownian Motion*,
ch. 10; Pavliotis ch. 6.)

The formal argument is the tour's: write $m\,dv = (\dots)dt$, and as $m \to 0$ with $\gamma$ fixed the velocity relaxes in
$\tau = m/\gamma \to 0$, slaving itself to the force. The overdamped equation is the right model whenever $\tau$ is
much shorter than the time scale on which the force changes along the path, which for colloids, proteins
and every ML sampler is always.

### The samplers, and what discretisation and minibatches cost

**Exactness of MALA.** The ULA step from $x$ is a Gaussian proposal $q(y\mid x) = N(y;\,x + \eta\nabla\ln p(x),\,2\eta I)$. Accepting
with probability $\min\!\big(1, \frac{p(y)q(x\mid y)}{p(x)q(y\mid x)}\big)$ makes the chain satisfy detailed balance with respect to $p$, so $p$ is
stationary exactly, for any $\eta$ (standard Metropolis–Hastings). Only ratios $p(y)/p(x)$ enter, so $Z$ cancels.

**ULA's bias.** For $p = N(0, \Sigma)$ with precision eigenvalues $\lambda_i$, ULA is linear and its stationary law is
$N(0, \tilde\Sigma)$ with eigenvalues $\frac{1}{\lambda_i(1 - \eta\lambda_i/2)}$ (§4(c), one eigendirection at a time); it is stable iff
$\eta < 2/\lambda_{\max}$, the gradient-descent condition from <a href="/math/calculus/gradients/">gradients</a>. For general smooth,
strongly log-concave $p$, the bias in total variation or Wasserstein distance is $O(\sqrt\eta)$ to $O(\eta)$
depending on smoothness (Dalalyan 2017; Durmus and Moulines 2017), and the number of steps to reach
accuracy $\varepsilon$ grows polynomially in the dimension and in $1/\varepsilon$.

**Theorem 7 (minibatch noise in SGLD, Gaussian case).** Let $-\ln p(\theta\mid x) = \frac\Lambda2(\theta - \mu)^2$ and suppose the minibatch
gradient is the true gradient plus independent noise of variance $\sigma_g^2$. Then the SGLD chain
$\theta \leftarrow \theta + \frac\epsilon2\hat g + \sqrt\epsilon\,\xi$ has stationary variance

$$
\frac{1}{\Lambda}\cdot\frac{1 + \epsilon\sigma_g^2/4}{1 - \epsilon\Lambda/4} .
$$

*Proof.* The chain is $\theta' - \mu = (1 - \frac{\epsilon\Lambda}2)(\theta - \mu) + \frac\epsilon2\zeta + \sqrt\epsilon\,\xi$ with independent noises of variances
$\sigma_g^2$ and 1. The stationary variance solves $s^2 = (1 - \frac{\epsilon\Lambda}2)^2s^2 + \frac{\epsilon^2}4\sigma_g^2 + \epsilon$, i.e.
$s^2\epsilon\Lambda(1 - \frac{\epsilon\Lambda}{4}) = \epsilon(1 + \frac{\epsilon\sigma_g^2}{4})$. ∎

In §4(d), $\Lambda = N + 0.1 = 1000.1$ and the minibatch gradient $\frac NB\sum_{i\in B}(x_i - \theta)$ has noise variance
$\sigma_g^2 \approx N^2/B = 10^5$. At $\epsilon = 2\times10^{-4}$ the factor is $(1 + 5)/(1 - 0.05) = 6.3$, so the sd is
$0.0316\sqrt{6.3} = 0.079$ (simulated $0.078$); at $\epsilon = 2\times10^{-5}$ it is $1.5/0.995$, sd $0.039$ (simulated $0.038$).
The injected noise has variance $\epsilon$ and the minibatch noise $\epsilon^2\sigma_g^2/4$, so the injected noise
dominates only when $\epsilon \ll 4/\sigma_g^2$. This is why Welling and Teh required step sizes decreasing to 0
($\sum\epsilon_k = \infty$, $\sum\epsilon_k^2 < \infty$): in the limit the minibatch noise becomes negligible and SGLD samples the
posterior. With a constant step it samples a hotter distribution.

**Score-based sampling.** If $s_\theta(x) \approx \nabla\ln p(x)$ is learned (by denoising score matching), ULA with $s_\theta$
samples approximately from $p$. Two problems remain: the score is badly estimated where there is no data,
and Kramers' law makes mode-hopping slow. Song and Ermon (2019) fixed both with **annealed** Langevin
dynamics: learn the scores $\nabla\ln p_\sigma$ of the data blurred by noise of level $\sigma$, start with a large $\sigma$ (one
broad mode, a well-estimated score everywhere), and run Langevin while lowering $\sigma$ to 0. Continuous-time
diffusion models (Song et al., 2021) replace the ladder by a reverse-time SDE whose drift is the score
(<Ref to="ml/generative/score-and-guidance">score-based models</Ref>, <Ref to="ml/generative/diffusion">diffusion</Ref>), and their
"predictor–corrector" sampler alternates a reverse-SDE step with a few Langevin corrector steps.

### Going deeper: underdamped Langevin as a sampler

The overdamped dynamics is a random walk with drift; the underdamped one carries momentum, so it
explores like Hamiltonian motion between frictional refreshes. On a strongly log-concave target with
condition number $\kappa$, well-tuned underdamped Langevin needs $O(\sqrt\kappa)$ times fewer gradient evaluations than
overdamped in the continuous-time limit, the same acceleration that momentum gives gradient descent.
Its splitting integrators (BAOAB: half kick, half drift, exact Ornstein–Uhlenbeck velocity refresh, half drift,
half kick, used in the phase-space figure of the tour) are second-order accurate for configurational averages,
and in the limit $\gamma \to 0$ with occasional full refreshes it becomes
<a href="/physics/analytical/hamiltonian-monte-carlo/">Hamiltonian Monte Carlo</a>.

## 8. Pitfalls

- **Wrong noise scale.** ULA's noise is $\sqrt{2\eta}$, not $\sqrt\eta$. With $\sqrt\eta$ you sample $p^2$ (temperature $\frac12$); with $\sqrt{2\eta}$ times $c$ you sample at temperature $c^2$.
- **Mixing conventions.** Welling–Teh write $\frac\epsilon2\nabla\ln p + N(0, \epsilon)$; this is ULA with $\eta = \epsilon/2$. Check which one a paper uses before copying a step size.
- **Trusting ULA's histogram.** It is biased at every finite step size (§4(c)). Use MALA, shrink $\eta$, or measure the bias on a known target.
- **Ignoring barriers.** A chain that looks converged may simply not have crossed a barrier yet. Run many chains from dispersed starts and compare.
- **Treating SGLD as exact with constant steps.** Minibatch noise inflates the variance by $1 + \epsilon\sigma_g^2/4$ (Theorem 7).
- **Overdamped Langevin with inertia-scale steps.** The overdamped equation is only valid on time scales $\gg m/\gamma$; it can't describe ballistic motion.

## 9. Simulation

[`sims/langevin.py`](/physics/stochastic/langevin/sims/langevin/) checks the fluctuation–dissipation relation for three
noise strengths, simulates the double well and compares the time-averaged histogram with $e^{-U/kT}/Z$ and
the hopping rate with Kramers, verifies $\frac{d}{dt}\mathrm{KL} = -I$ for the harmonic case, measures ULA's variance at
four step sizes against $1/(1 - \eta/2)$, checks MALA, and runs SGLD at two step sizes against Theorem 7.

## 12. Connections

- **← <Ref to="physics/stochastic/brownian-motion">Brownian motion</Ref>:** Langevin dynamics is Brownian motion with forces; Einstein's relation becomes the noise amplitude.
- **← <Ref to="math/ode/sdes-and-ito">SDEs and Itô calculus</Ref>:** the equation is an SDE, and Theorem 1 is the Itô isometry.
- **← <Ref to="math/ode/fokker-planck">The Fokker–Planck equation</Ref>:** the density's evolution, its stationary state and its H-theorem.
- **→ <Ref to="ml/generative/score-and-guidance">Score-based models</Ref>:** Langevin with a learned score, annealed over noise levels.
- **→ <Ref to="ml/generative/diffusion">Diffusion models</Ref>:** reverse-time SDE samplers with Langevin correctors.
- **→ <a href="/ml/generative/energy-based-models/">Energy-based models</a>:** sampling $e^{-E_\theta}$ for training and generation.
- **→ <a href="/physics/stochastic/time-reversal/">Time reversal</a>:** running the dynamics backwards, the idea behind diffusion models.

## Further reading

- Pavliotis, *Stochastic Processes and Applications*, ch. 6–7: the Langevin and Fokker–Planck equations, the overdamped limit and Kramers' rate, with proofs.
- Welling and Teh, "Bayesian Learning via Stochastic Gradient Langevin Dynamics" (2011): SGLD, four pages of idea and a careful argument about step sizes.
- Song and Ermon, "Generative Modeling by Estimating Gradients of the Data Distribution" (2019): annealed Langevin dynamics with learned scores.
- Roberts and Tweedie, "Exponential convergence of Langevin distributions and their discrete approximations" (1996): where MALA's name and analysis come from.
