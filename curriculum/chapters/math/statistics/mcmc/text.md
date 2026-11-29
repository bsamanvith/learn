# Markov chain Monte Carlo

<Ref to="math/statistics/monte-carlo">Monte Carlo</Ref> estimates an expectation $\mathbb E_\pi f$ by averaging
$f$ over samples from $\pi$. That assumes you can sample from $\pi$. For a Bayesian posterior, an
energy-based model or a physical system at temperature $T$, you usually can't: you can evaluate
$\tilde\pi(x) = Z\pi(x)$ for any $x$, but the normaliser $Z$ is an intractable integral. **Markov chain
Monte Carlo** builds a <Ref to="math/probability/markov-chains">Markov chain</Ref> whose stationary
distribution is $\pi$, runs it, and averages along the path. This chapter proves that the standard
constructions work, says how to tell whether a particular run worked, and follows the idea to the
gradient-based samplers that sit inside modern generative models.

## 1. Hook: a posterior with no formula

You toss a coin 12 times and see 3 heads. With a uniform prior on its bias $\theta$, the posterior is
$\pi(\theta) \propto \theta^3(1 - \theta)^9$. Here we happen to know the answer, Beta$(4, 10)$, with mean
$4/14 = 0.2857$. Now replace the uniform prior by anything non-standard, or $\theta$ by a 100-dimensional
parameter vector of a hierarchical model, and there is no formula. A grid with 10 points per axis needs
$10^{100}$ evaluations. Yet a few dozen lines of code (a random walk that accepts or rejects each step)
returns samples whose mean is 0.287 and whose standard deviation is 0.117, against the exact 0.2857 and
0.1166, without ever computing a normalising constant.

## 2. Intuition: a walker who spends time in proportion to height

Picture $\tilde\pi$ as a landscape. A walker proposes a random step. Uphill steps are always taken; a
downhill step to a point half as high is taken half the time. Over a long walk the walker spends time
at each place in proportion to its height, so the fraction of time spent in a region is its probability.

Two things can go wrong, and both are visible in the tour's live sampler:

- **Steps too small:** almost every step is accepted, but the walker barely moves; successive positions
  are nearly identical, so a long run contains few *independent* samples.
- **Steps too large:** proposals land far down the slopes and are rejected, so the walker sits still.

And a third, deeper failure: with two hills separated by a deep valley, the walker may never cross, and
nothing in its own path warns you.

> 🎛 **Play:** in the tour, run the random walk on the banana at step sizes 0.1, 0.6 and 3, and watch the
> acceptance rate and the effective sample size. Then switch to HMC.

## 3. Definition

Let $\pi$ be a probability distribution on a space $\mathcal X$, known through $\tilde\pi = Z\pi$.

**Markov chain, stationarity.** A transition kernel $P(x, \cdot)$ gives the law of the next state from $x$.
$\pi$ is **stationary** if $X_0 \sim \pi$ implies $X_1 \sim \pi$, i.e. $\int\pi(dx)P(x, A) = \pi(A)$, written $\pi P = \pi$.
$P$ satisfies **detailed balance** (is *reversible*) with respect to $\pi$ if $\pi(dx)P(x, dy) = \pi(dy)P(y, dx)$.

**Metropolis–Hastings (MH).** Given a proposal density $q(y \mid x)$, from state $x$:

1. draw $y \sim q(\cdot \mid x)$;
2. with probability $\alpha(x, y) = \min\Big(1, \dfrac{\tilde\pi(y)\,q(x \mid y)}{\tilde\pi(x)\,q(y \mid x)}\Big)$ move to $y$; otherwise stay at $x$.

Random-walk Metropolis uses $y = x + \sigma\varepsilon$, $\varepsilon \sim N(0, I)$, for which $q$ is symmetric and cancels.

**Gibbs sampling.** For $x = (x_1, \dots, x_d)$, update one coordinate at a time from its full conditional
$x_i \sim \pi(x_i \mid x_{-i})$, sweeping through $i = 1, \dots, d$ (or choosing $i$ at random).

**The estimator.** After a burn-in of $b$ steps, $\hat\mu_n = \frac1n\sum_{t=b+1}^{b+n}f(X_t)$ estimates $\mathbb E_\pi f$.

**Autocorrelation and effective sample size.** For a stationary chain with $\rho_k = \operatorname{corr}(f(X_t), f(X_{t+k}))$, the
**integrated autocorrelation time** is $\tau = 1 + 2\sum_{k \ge 1}\rho_k$ and the **effective sample size** is $n_{\text{eff}} = n/\tau$.

## 4. Worked examples

### (a) A three-state chain by hand

Target $\pi = (0.2, 0.3, 0.5)$ on states $\{1, 2, 3\}$; propose each of the other two states with probability $\tfrac12$.
Then $P(i \to j) = \tfrac12\min(1, \pi_j/\pi_i)$ for $j \ne i$, and the rest of each row stays put:

$$
P = \begin{pmatrix} 0 & 0.5 & 0.5 \\ 0.3333 & 0.1667 & 0.5 \\ 0.2 & 0.3 & 0.5 \end{pmatrix}.
$$

Check detailed balance on one pair: $\pi_1P_{12} = 0.2 \times 0.5 = 0.1 = 0.3 \times 0.3333 = \pi_2P_{21}$. And $\pi P = (0.2, 0.3, 0.5)$ exactly.
The eigenvalues of $P$ are $1, -\tfrac13, 0$, so the distance to $\pi$ shrinks by a factor of 3 per step. A simulation of 200,000 steps
spent fractions $(0.2002, 0.3007, 0.4990)$ of its time in the three states.

### (b) The coin posterior

Random-walk Metropolis on $\log\tilde\pi(\theta) = 3\log\theta + 9\log(1-\theta)$ (and $-\infty$ outside $(0,1)$), step $\sigma = 0.15$,
100,000 steps, first 1,000 discarded: acceptance rate 0.64, mean 0.2871 (exact 0.2857), standard deviation 0.1168 (exact 0.1166),
$P(\theta > 0.5)$ estimated 0.0475 (exact 0.0461). The effective sample size is about 15,800 of 99,000 draws: each 6 steps of the chain
are worth one independent sample, so the Monte Carlo standard error of the mean is about $0.117/\sqrt{15800} = 0.0009$, consistent with the error we saw.

### (c) Gibbs on a correlated Gaussian

For a standard bivariate Gaussian with correlation $\rho$, the conditionals are $x \mid y \sim N(\rho y, 1 - \rho^2)$ and $y \mid x \sim N(\rho x, 1 - \rho^2)$.
One sweep gives $x_{t+1} = \rho y_t + \dots = \rho^2x_t + (\text{independent noise})$, so the $x$-chain is AR(1) with coefficient $\rho^2$, $\rho_k = \rho^{2k}$, and

$$
\tau = 1 + 2\sum_{k\ge1}\rho^{2k} = \frac{1 + \rho^2}{1 - \rho^2}.
$$

| $\rho$ | lag-1 autocorrelation (sim / theory) | $n_{\text{eff}}/n$ (sim / theory) |
|---|---|---|
| 0.5 | 0.247 / 0.250 | 0.585 / 0.600 |
| 0.9 | 0.806 / 0.810 | 0.111 / 0.105 |
| 0.99 | 0.982 / 0.980 | 0.009 / 0.010 |

At $\rho = 0.99$, 50,000 Gibbs sweeps are worth about 500 independent draws.

## 5. Faded example

Target $\tilde\pi(x) = e^{-x^4}$ on $\mathbb R$; random-walk proposal $y = x + \varepsilon$, $\varepsilon \sim N(0, 1)$. The chain is at $x = 1$ and proposes $y = 1.5$.

1. The proposal is symmetric, so $\alpha = \min(1, \_\_\_)$.
2. $\tilde\pi(1.5)/\tilde\pi(1) = e^{-(\_\_\_ - \_\_\_)} = \_\_\_$.
3. If instead the proposal were $y = 0.5$, $\alpha = \_\_\_$.
4. If the uniform draw is $u = 0.3$, what happens in each case?

<details><summary>Answers</summary>

1. $\tilde\pi(y)/\tilde\pi(x)$.
2. $e^{-(5.0625 - 1)} = e^{-4.0625} = 0.0172$.
3. $\tilde\pi(0.5)/\tilde\pi(1) = e^{1 - 0.0625} > 1$, so $\alpha = 1$.
4. To $1.5$: $0.3 > 0.0172$, rejected, the chain records $x = 1$ again. To $0.5$: accepted.

</details>

## 6. Quick checks

1. State detailed balance.
2. Why does an MH chain repeat the current state on rejection, rather than proposing again?
3. A chain has $\rho_1 = 0.9$ and $\rho_k = 0.9^k$. What's $\tau$?
4. What does $\hat R \gg 1$ tell you?

<details><summary>Answers</summary>

1. $\pi(x)P(x \to y) = \pi(y)P(y \to x)$ for all $x, y$.
2. Repeating the state is what makes the kernel satisfy detailed balance; dropping rejected steps changes the stationary law.
3. $1 + 2 \cdot 0.9/0.1 = 19$.
4. The chains disagree: at least one hasn't reached (or can't reach) the region the others are in, so the samples can't be trusted.

</details>

## 7. Theory

### Detailed balance implies stationarity

**Theorem.** If $P$ satisfies detailed balance with respect to $\pi$, then $\pi P = \pi$.

*Proof.* Integrate $\pi(dx)P(x, dy) = \pi(dy)P(y, dx)$ over $x \in \mathcal X$: the left side is $(\pi P)(dy)$ and the right side is $\pi(dy)P(y, \mathcal X) = \pi(dy)$. ∎

Detailed balance is sufficient, not necessary: a deterministic sweep of Gibbs updates is not reversible, yet each update preserves $\pi$, so the composition does.

### Metropolis–Hastings is reversible

**Theorem.** The MH kernel satisfies detailed balance with respect to $\pi$.

*Proof.* For $y \ne x$ the kernel has density $P(x \to y) = q(y \mid x)\alpha(x, y)$. Then

$$
\pi(x)q(y \mid x)\alpha(x, y) = \min\big(\pi(x)q(y \mid x),\ \pi(y)q(x \mid y)\big),
$$

which is symmetric in $x$ and $y$, so equals $\pi(y)q(x \mid y)\alpha(y, x)$. The remaining mass, $P(x \to x)$, is an atom at $y = x$, for which detailed balance is trivial. ∎

The same proof shows why $Z$ is never needed: $\alpha$ depends on $\pi$ only through $\pi(y)/\pi(x) = \tilde\pi(y)/\tilde\pi(x)$.

### Gibbs is Metropolis–Hastings with acceptance 1

**Theorem.** Updating coordinate $i$ from $\pi(x_i \mid x_{-i})$ preserves $\pi$, and as an MH move it is always accepted.

*Proof.* The proposal changes only $x_i$: $q(y \mid x) = \pi(y_i \mid x_{-i})$ with $y_{-i} = x_{-i}$. Writing $\pi(x) = \pi(x_{-i})\pi(x_i \mid x_{-i})$,

$$
\frac{\pi(y)\,q(x \mid y)}{\pi(x)\,q(y \mid x)} = \frac{\pi(x_{-i})\pi(y_i \mid x_{-i})\cdot\pi(x_i \mid x_{-i})}{\pi(x_{-i})\pi(x_i \mid x_{-i})\cdot\pi(y_i \mid x_{-i})} = 1. \qquad ∎
$$

### Convergence: the ergodic theorem and a CLT

The following are standard (Meyn–Tweedie; Roberts and Rosenthal, 2004); we state them without proof.

- **Ergodic theorem.** If the chain is $\pi$-irreducible and aperiodic with stationary law $\pi$, then for every starting point
  (outside a $\pi$-null set) $\|P^t(x, \cdot) - \pi\|_{\mathrm{TV}} \to 0$, and $\hat\mu_n \to \mathbb E_\pi f$ almost surely for every $f$ with $\mathbb E_\pi|f| < \infty$.
  This is the law of large numbers for Markov chains.
- **Markov chain CLT.** If the chain is geometrically ergodic and $\mathbb E_\pi|f|^{2+\delta} < \infty$, then
  $\sqrt n(\hat\mu_n - \mathbb E_\pi f) \xrightarrow{d} N(0, \sigma^2\tau)$ with $\sigma^2 = \operatorname{Var}_\pi f$ and $\tau$ the integrated autocorrelation time. Hence $n_{\text{eff}} = n/\tau$.

For a finite reversible chain the rate is governed by the **spectral gap** $\gamma = 1 - \lambda_2$ (with $\lambda_2$ the second-largest eigenvalue modulus):
$\|P^t(x,\cdot) - \pi\|_{\mathrm{TV}} \le \frac{1}{2}\sqrt{\frac{1 - \pi(x)}{\pi(x)}}\,(1 - \gamma)^t$, and $\tau \le 2/\gamma$ for every $f$. In example (a), $\gamma = 2/3$.

### Diagnostics

With $m$ chains of length $n$, let $W$ be the average within-chain variance and $B/n$ the variance of the chain means. The pooled estimate
$\hat V = \frac{n-1}{n}W + \frac Bn$ overestimates $\operatorname{Var}_\pi f$ while the chains are still dispersed, and $W$ underestimates it. Gelman and Rubin's
$\hat R = \sqrt{\hat V/W}$ tends to 1 as the chains mix; modern practice (Vehtari et al., 2021) uses a rank-normalised, split-chain version and asks for
$\hat R < 1.01$ together with an effective sample size of at least a few hundred.

### Gradient-based samplers

**Langevin dynamics.** The diffusion $dX_t = \tfrac12\nabla\log\pi(X_t)\,dt + dW_t$ has $\pi$ as its stationary law. *Sketch:* its density $p_t$ obeys the
<a href="/math/ode/fokker-planck/">Fokker–Planck equation</a> $\partial_tp = -\nabla\cdot(\tfrac12p\nabla\log\pi) + \tfrac12\Delta p = \tfrac12\nabla\cdot\big(p\nabla\log(p/\pi)\big)$, and the right side vanishes at $p = \pi$.
(It also shows $\frac{d}{dt}\mathrm{KL}(p_t\Vert\pi) = -\tfrac12\mathbb E_{p_t}\|\nabla\log(p_t/\pi)\|^2 \le 0$.) The Euler discretisation
$x' = x + \tfrac{h^2}{2}\nabla\log\pi(x) + h\varepsilon$ is the **unadjusted Langevin algorithm**; it is biased at finite $h$, and using it as an MH proposal
(MALA, with the asymmetric $q$ in the ratio) removes the bias. The physics of this equation is in <a href="/physics/stochastic/langevin/">Langevin dynamics</a>.

**Hamiltonian Monte Carlo.** Augment $x$ with a momentum $p \sim N(0, M)$ and define $H(x, p) = -\log\pi(x) + \tfrac12p^\top M^{-1}p$, so the joint law is
$\propto e^{-H}$. Hamilton's equations preserve $H$ and phase-space volume and are time-reversible. The **leapfrog** integrator keeps the last two
properties exactly (it is a composition of shears, each with Jacobian 1, and it is symmetric), but conserves $H$ only approximately. So: draw $p$,
run $L$ leapfrog steps, flip the momentum, and accept with probability $\min(1, e^{-\Delta H})$. Volume preservation makes the proposal density cancel,
reversibility makes it a valid MH move, and near-conservation of $H$ keeps acceptance high even for distant endpoints. On a 100-dimensional
standard Gaussian, HMC (step 0.15, 10 leapfrog steps) accepted 98% of moves and produced about 850 effective samples per 1,000 iterations
(85 per 1,000 gradients), against about 2.7 per 1,000 steps for tuned random-walk Metropolis. The mechanics are developed in
<a href="/physics/analytical/hamiltonian-monte-carlo/">Hamiltonian Monte Carlo</a>.

### Going deeper

**Optimal scaling.** For random-walk Metropolis on a product target in $d$ dimensions, the step must scale as $\ell/\sqrt d$, and as $d \to \infty$ the
efficiency is maximised at $\ell \approx 2.38$, where the acceptance rate is 0.234 (Roberts, Gelman and Gilks, 1997). For MALA the step scales as
$d^{-1/3}$ and the optimal acceptance is 0.574; for HMC $d^{-1/4}$ and about 0.65. On $N(0, I_{20})$:

| step $\ell/\sqrt d$ | 0.5 | 1.5 | 2.38 | 4.0 |
|---|---|---|---|---|
| acceptance | 0.80 | 0.46 | 0.25 | 0.06 |
| ESS per 1,000 steps | 3.2 | 14.0 | 18.1 | 9.1 |

So the random walk's cost grows like $d$, MALA's like $d^{1/3}$ and HMC's like $d^{1/4}$: the reason gradients matter in high dimension.

**Parallel tempering.** Run chains at inverse temperatures $1 = \beta_0 > \beta_1 > \dots > \beta_K$ on $\pi^{\beta_k}$, and occasionally propose to swap the states of
chains $k$ and $k+1$, accepting with probability $\min\big(1, \exp\{(\beta_k - \beta_{k+1})(\log\pi(x_{k+1}) - \log\pi(x_k))\}\big)$. This is an MH move on the
product space $\prod_k\pi^{\beta_k}$, so the cold chain still targets $\pi$. On an equal mixture of $N(\pm4, 1)$, a unit-step random walk crossed between the
modes only 30 times in 100,000 steps; with 5 temperatures the cold chain switched modes thousands of times and put 48.5% of its samples in the right-hand mode (target 50%).

**Annealed importance sampling.** Neal (2001): move a sample through intermediate targets $\pi_k \propto \pi_0^{1-\beta_k}\tilde\pi^{\beta_k}$ with MCMC steps that preserve each
$\pi_k$, multiplying a weight by $\tilde\pi_k(x)/\tilde\pi_{k-1}(x)$ at each stage. The weights are unbiased estimates of $Z/Z_0$, which makes AIS a standard tool
for estimating normalising constants and log-likelihoods of generative models.

**From MCMC to diffusion models.** Song and Ermon (2019) sampled images with annealed Langevin dynamics using a learned score $s_\theta(x, \sigma) \approx \nabla\log p_\sigma(x)$
of the data distribution smoothed at noise levels $\sigma_1 > \dots > \sigma_L$. Large $\sigma$ makes the landscape nearly Gaussian (one mode, fast mixing), and lowering
$\sigma$ is tempering. <Ref to="ml/generative/score-and-guidance">Score-based diffusion</Ref> is the continuous-time version, and <Ref to="ml/generative/energy-based-models">energy-based models</Ref>
use Langevin MCMC both to sample and inside their training loop.

## 8. Pitfalls

- **Dropping rejected steps.** If a proposal is rejected, the current state must be counted again; otherwise the chain no longer targets $\pi$.
- **Forgetting the Hastings correction.** An asymmetric proposal (MALA, a proposal on a log scale, a bounded parameter reflected at the edge) needs the $q(x\mid y)/q(y\mid x)$ factor.
  Reparametrising (sampling $\log\sigma$ instead of $\sigma$) also needs the Jacobian in $\tilde\pi$, by the change-of-variables formula.
- **Trusting one chain.** A chain stuck in one mode has a beautiful trace plot. Run several from dispersed starts and check $\hat R$.
- **Thinning for accuracy.** Keeping every $k$-th draw reduces storage, never the error: the full chain always has at least as much information.
- **Reporting $\sigma/\sqrt n$.** The Monte Carlo error is $\sigma/\sqrt{n_{\text{eff}}}$; for the Gibbs chain at $\rho = 0.99$ that is a factor of 10 larger.
- **Tuning on the fly forever.** Adapting the step size from the chain's own history breaks the Markov property; adapt during warm-up, then freeze (as Stan does).

## 9. Simulation

[`sims/mcmc.py`](sims/mcmc.py) builds the three-state MH kernel and checks detailed balance, its eigenvalues and a long run; samples the coin posterior and
compares with the exact Beta(4, 10); measures Gibbs autocorrelations against $\rho^2$ and $(1-\rho^2)/(1+\rho^2)$; sweeps the random-walk step size in 20 dimensions;
compares HMC with random-walk Metropolis in 100 dimensions; and runs parallel tempering on two separated modes.

## 12. Connections

- ← <Ref to="math/probability/markov-chains">Markov chains</Ref>: stationary distributions, detailed balance and convergence.
- ← <Ref to="math/statistics/monte-carlo">Monte Carlo</Ref>: MCMC estimates are Monte Carlo averages, with $n_{\text{eff}}$ in place of $n$.
- ← <Ref to="math/statistics/bayes-and-map">Bayes and MAP</Ref>: the posterior known up to a constant is the prime target.
- → <Ref to="ml/generative/energy-based-models">Energy-based models</Ref> and <Ref to="ml/generative/score-and-guidance">score-based diffusion</Ref>: Langevin sampling with learned scores.
- → <a href="/physics/analytical/hamiltonian-monte-carlo/">Hamiltonian Monte Carlo</a> and <a href="/physics/thermal/ising-model/">the Ising model</a>, where Metropolis began.

## Further reading

- Brooks, Gelman, Jones and Meng (eds.), *Handbook of Markov Chain Monte Carlo*, ch. 1 (Geyer's introduction) and ch. 5 (Neal on HMC, the best explanation of why it works).
- Gelman et al., *Bayesian Data Analysis*, ch. 11–12: MCMC as a working statistician uses it, with $\hat R$ and effective sample size.
- Neal, "MCMC using Hamiltonian dynamics" (2011): the HMC chapter as a standalone paper.
