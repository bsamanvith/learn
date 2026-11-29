# Partition functions and free energy

The tour showed that $\ln Z$ generates the mean energy and its fluctuations, that $F = -kT\ln Z$ is
the energy–entropy balance a system minimises, that every trial distribution has a free energy above
$F$ (which is the ELBO), and that computing $Z$ is usually out of reach. This text proves each of these,
works the standard examples (two levels, the oscillator, the ideal gas, the 1-D Ising chain), and
quantifies exactly how badly naive Monte Carlo estimates $Z$.

Notation: states $i$ with energies $E_i$, $\beta = 1/kT$, $p_i = e^{-\beta E_i}/Z$, averages
$\langle f\rangle = \sum_i p_if_i$. Entropy $S = -k\sum_ip_i\ln p_i$; for a general distribution $q$ write
$H(q) = -\sum_iq_i\ln q_i$ in nats. In ML units $k = 1$.

## 1. Hook: one function, all the answers

In 1902 Gibbs organised all of equilibrium statistical mechanics around one quantity. Compute the sum
$Z = \sum_ie^{-\beta E_i}$ as a function of $\beta$ and of any external knobs (volume $V$, field $h$),
and every equilibrium property is a derivative:

$$
\langle E\rangle = -\frac{\partial\ln Z}{\partial\beta}, \qquad P = kT\frac{\partial\ln Z}{\partial V}, \qquad \langle M\rangle = kT\frac{\partial\ln Z}{\partial h}.
$$

Statisticians rediscovered the same structure as the log-partition function of an exponential family,
and machine learning met it again in energy-based models and the ELBO. The catch, then and now, is the
sum itself.

## 2. Intuition: a generating function in disguise

$Z(\beta) = \sum_ie^{-\beta E_i}$ is the Laplace transform of the density of states. Varying $\beta$ tilts
the weights towards low or high energies, and how fast $\ln Z$ changes under that tilt tells you where
the weight is: the slope is the mean energy, the curvature is the spread. In probability language,
$\ln Z(\beta - t) - \ln Z(\beta) = \ln\langle e^{tE}\rangle$ is the **cumulant generating function** of the
energy, so derivatives of $\ln Z$ are cumulants.

The free energy is the same object in different clothes: $F = -kT\ln Z$. And because the Boltzmann
distribution maximises entropy at fixed energy, it minimises $\langle E\rangle - TS$ over all distributions:
that is the variational principle, and it is why $F$ is what a system at fixed temperature minimises.

## 3. Definition

**Partition function.** $Z(\beta) = \sum_ie^{-\beta E_i}$, or $\int e^{-\beta E(x)}\,dx$ for a continuous
system (for a classical system of particles, the integral over phase space divided by $h^{3N}N!$; see
§4(c)).

**Free energy** (Helmholtz). $F = -kT\ln Z$.

**Variational free energy** of a distribution $q$: $F[q] = \langle E\rangle_q - kT\,H(q)$.

**Heat capacity.** $C = \partial\langle E\rangle/\partial T$.

## 4. Worked examples

### (a) The two-level system and the Schottky peak

Levels $0$ and $\varepsilon$, $x = \beta\varepsilon$. Then $Z = 1 + e^{-x}$, $\langle E\rangle = \varepsilon/(e^x + 1)$, and

$$
\frac Ck = \frac{\operatorname{Var}(E)}{(kT)^2} = \frac{x^2e^x}{(1 + e^x)^2}.
$$

This vanishes as $x \to \infty$ (cold: nothing can be excited) and as $x \to 0$ (hot: the levels are
already equally full, and warming can't fill the upper one further). The maximum, from
$d(C/k)/dx = 0$, solves $x\tanh(x/2) = 2$, giving $x = 2.3994$: the peak is at $kT = 0.4168\,\varepsilon$
with height $C = 0.4392\,k$. A bump like this in a measured heat capacity, called a Schottky anomaly,
is the signature of a small number of levels, for example magnetic ions in a crystal.

### (b) The quantum oscillator

Levels $(n + \frac12)\hbar\omega$. Summing the geometric series, with $x = \beta\hbar\omega$,

$$
Z = \frac{e^{-x/2}}{1 - e^{-x}}, \qquad \langle E\rangle = \hbar\omega\Big(\frac12 + \frac{1}{e^x - 1}\Big), \qquad \frac Ck = \frac{x^2e^x}{(e^x - 1)^2}.
$$

With $\hbar\omega = 1$:

| $kT$ | $\ln Z$ | $F$ | $\langle E\rangle$ | $S/k$ | $C/k$ |
|---|---|---|---|---|---|
| 0.1 | −5.0000 | 0.5000 | 0.5000 | 0.0005 | 0.0045 |
| 0.5 | −0.8546 | 0.4273 | 0.6565 | 0.4584 | 0.7241 |
| 1 | −0.0413 | 0.0413 | 1.0820 | 1.0407 | 0.9207 |
| 3 | 1.0940 | −3.2820 | 3.0277 | 2.1032 | 0.9908 |

Check $F = \langle E\rangle - TS$ on the third row: $1.0820 - 1.0407 = 0.0413$. At low $T$, $F \to \frac12\hbar\omega$,
the zero-point energy, and $S \to 0$. At high $T$, $C \to k$, the classical equipartition value.

### (c) The ideal gas

One particle in a box of volume $V$: replace the sum over quantum states by the phase-space integral
$\frac{1}{h^3}\int d^3x\,d^3p$, so

$$
Z_1 = \frac{V}{h^3}\int e^{-\beta p^2/2m}\,d^3p = \frac{V}{\lambda^3}, \qquad \lambda = \frac{h}{\sqrt{2\pi mkT}},
$$

the **thermal de Broglie wavelength**. For $N$ identical non-interacting particles, $Z_N = Z_1^N/N!$; the
$N!$ is there because swapping identical particles doesn't make a new state. Then
$F = -kT\ln Z_N$ and

$$
P = -\frac{\partial F}{\partial V} = kT\frac{\partial\ln Z_N}{\partial V} = \frac{NkT}{V},
$$

the ideal gas law, derived from nothing but counting. For helium at 300 K, $\lambda = 0.504$ Å, and at
atmospheric pressure $n\lambda^3 = 3.1\times10^{-6}$: the wave packets are tiny compared with the spacing,
which is when the classical $N!$ counting is valid. When $n\lambda^3$ approaches 1 (cold, dense), quantum
statistics take over: Bose–Einstein condensation and the Fermi sea.

### (d) The 1-D Ising ring

$N$ spins $s_i = \pm1$ on a ring, $E = -J\sum_is_is_{i+1} - h\sum_is_i$. Write $Z$ as a product of
$2\times2$ **transfer matrices** $T_{ss'} = e^{\beta(Jss' + h(s + s')/2)}$:

$$
Z = \sum_{s_1, \dots, s_N}T_{s_1s_2}T_{s_2s_3}\cdots T_{s_Ns_1} = \operatorname{tr}T^N = \lambda_+^N + \lambda_-^N,
$$

with $\lambda_\pm$ the eigenvalues of $T$. A sum over $2^N$ states became a $2\times2$ eigenvalue problem.
With $h = 0$, $\lambda_+ = 2\cosh\beta J$ and $\lambda_- = 2\sinh\beta J$. The simulation checks this
against brute force: $N = 8$, $\beta = 0.7$ gives $Z = 1605.165793$ both ways. As $N \to \infty$ the free
energy per spin is $-kT\ln\lambda_+$, an analytic function of $T$ for all $T > 0$: the 1-D chain has no
phase transition. In two dimensions Onsager (1944) solved the same problem with much bigger transfer
matrices and found one (<a href="/physics/thermal/ising-model/">the Ising model</a>).

## 5. Faded example

$N$ independent spins in a field, each with energy $\mp\mu B$ (aligned or anti-aligned). Fill in the blanks.

1. One spin: $Z_1 = e^{\beta\mu B} + \underline{\quad} = 2\cosh(\beta\mu B)$. All $N$: $Z = \underline{\quad}$.
2. $\langle E\rangle = -\partial_\beta\ln Z = \underline{\quad}$.
3. The magnetisation $M = \mu(N_\uparrow - N_\downarrow)$ satisfies $\langle M\rangle = \frac1\beta\partial_B\ln Z = \underline{\quad}$.
4. For small $B$, $\langle M\rangle \approx N\mu^2B/kT$, so the susceptibility falls as $1/T$. This is $\underline{\quad}$'s law.

<details><summary>Answers</summary>

1. $Z_1 = e^{\beta\mu B} + e^{-\beta\mu B}$; $Z = (2\cosh\beta\mu B)^N$ by factorisation.
2. $\langle E\rangle = -N\mu B\tanh(\beta\mu B)$.
3. $\langle M\rangle = N\mu\tanh(\beta\mu B)$, and indeed $\langle E\rangle = -B\langle M\rangle$.
4. $\tanh y \approx y$, so $\langle M\rangle \approx N\mu^2B/kT$: Curie's law.

</details>

## 6. Quick checks

<details><summary>What is $\partial^2\ln Z/\partial\beta^2$, and why must it be non-negative?</summary>

$\operatorname{Var}(E)$, a variance. So $\ln Z$ is convex in $\beta$, and the heat capacity $C = \operatorname{Var}(E)/kT^2$ is never negative.

</details>

<details><summary>Two independent systems: how do $Z$, $F$ and $S$ combine?</summary>

$Z = Z_AZ_B$, so $\ln Z$, $F$, $\langle E\rangle$ and $S$ all add.

</details>

<details><summary>Why is the uniform Monte Carlo estimator of $Z$ unbiased but useless at large $N$?</summary>

$\mathbb E_{\rm unif}[2^Ne^{-\beta E}] = Z$ exactly, but its relative variance grows exponentially in $N$ (Theorem 6), so the typical estimate is far below $Z$.

</details>

## 7. Theory

### The generating-function identities

**Theorem 1.** For a finite system and every real $\beta$:

1. $-\partial_\beta\ln Z = \langle E\rangle$;
2. $\partial^2_\beta\ln Z = \langle E^2\rangle - \langle E\rangle^2 = \operatorname{Var}(E)$;
3. more generally $(-1)^n\partial^n_\beta\ln Z = \kappa_n(E)$, the $n$-th cumulant of $E$ under $p_\beta$;
4. $C = \partial\langle E\rangle/\partial T = \operatorname{Var}(E)/kT^2 \ge 0$.

*Proof.* (1) $\partial_\beta Z = -\sum_iE_ie^{-\beta E_i}$, so $\partial_\beta\ln Z = \partial_\beta Z/Z = -\langle E\rangle$.
(2) $\partial_\beta^2\ln Z = \partial_\beta^2Z/Z - (\partial_\beta Z/Z)^2 = \langle E^2\rangle - \langle E\rangle^2$. (3) For fixed $\beta$,
$K(t) := \ln Z(\beta - t) - \ln Z(\beta) = \ln\sum_ip_ie^{tE_i} = \ln\langle e^{tE}\rangle$ is the cumulant generating function of
$E$, and $K^{(n)}(0) = (-1)^n\partial_\beta^n\ln Z$. (4) Chain rule, $d\beta/dT = -1/kT^2$:
$\partial_T\langle E\rangle = -\frac{1}{kT^2}\partial_\beta\langle E\rangle = \frac{1}{kT^2}\partial_\beta^2\ln Z$. ∎

The same calculation with energies $-\eta^\top T(x)$ is the exponential-family statement that the
log-partition function $A(\eta)$ has gradient $\mathbb E[T(x)]$ and Hessian $\operatorname{Cov}[T(x)]$
(<Ref to="math/statistics/exponential-families">exponential families</Ref>). It is the reason maximum
likelihood in an exponential family is moment matching, and the reason energy-based models train by
"data average minus model average".

**Corollary (fluctuations are small).** For $N$ independent copies, $\ln Z$, $\langle E\rangle$ and $\operatorname{Var}E$
are all proportional to $N$, so the relative spread $\sqrt{\operatorname{Var}E}/\langle E\rangle \propto N^{-1/2}$.
Response (the heat capacity) and fluctuations (the variance) are the same number: the simplest
**fluctuation–dissipation** relation.

### Free energy

**Theorem 2.** $F = -kT\ln Z$ satisfies $F = \langle E\rangle - TS$, $S = -\partial F/\partial T$ and $\langle E\rangle = \partial(\beta F)/\partial\beta$.

*Proof.* $\ln p_i = -\beta E_i - \ln Z$, so $S/k = -\sum_ip_i\ln p_i = \beta\langle E\rangle + \ln Z$. Multiply by $kT$:
$TS = \langle E\rangle + kT\ln Z = \langle E\rangle - F$. Next, $\partial_T F = -k\ln Z - kT\,\partial_T\ln Z$ and
$\partial_T\ln Z = \partial_\beta\ln Z\cdot(-1/kT^2) = \langle E\rangle/kT^2$, so
$\partial_TF = -k\ln Z - \langle E\rangle/T = -S$. Finally $\beta F = -\ln Z$, whose $\beta$-derivative is $\langle E\rangle$. ∎

**Theorem 3 (factorisation).** If the states are pairs $(a, b)$ with $E_{(a,b)} = E^A_a + E^B_b$, then
$Z = Z_AZ_B$, the Boltzmann distribution is the product $p^A_ap^B_b$, and $F$, $S$, $\langle E\rangle$ add.

*Proof.* $\sum_{a,b}e^{-\beta(E^A_a + E^B_b)} = \sum_ae^{-\beta E^A_a}\sum_be^{-\beta E^B_b}$. ∎

The ideal gas and the paramagnet in §5 are this theorem applied $N$ times. Interactions, terms in the
energy that couple the parts, are exactly what break it.

### The variational principle

**Theorem 4 (Gibbs–Bogoliubov variational principle).** For every distribution $q$ on the states,

$$
F[q] := \langle E\rangle_q - kT\,H(q) = F + kT\,\mathrm{KL}(q\,\|\,p),
$$

so $F[q] \ge F$, with equality if and only if $q = p$. Equivalently $\ln Z = \max_q\big(-\beta\langle E\rangle_q + H(q)\big)$.

*Proof.* Using $\ln p_i = -\beta E_i - \ln Z$,

$$
\mathrm{KL}(q\|p) = \sum_iq_i\ln q_i - \sum_iq_i\ln p_i = -H(q) + \beta\langle E\rangle_q + \ln Z = \beta F[q] - \beta F .
$$

Multiply by $kT$. Gibbs' inequality, $\mathrm{KL} \ge 0$ with equality only at $q = p$, finishes it. ∎

In the playground on the tour slide the three levels are $0, 1, 1.8$ at $kT = 0.8$, so $F = -0.26454$.
The trial $q = (0.5, 0.25, 0.25)$ has $F[q] = -0.13178$, a gap of $0.13276 = kT\,\mathrm{KL}(q\|p)$; the
closer trial $(0.7, 0.2, 0.1)$ has a gap of only $0.00308$. The Boltzmann distribution is
$(0.7184, 0.2058, 0.0757)$.

**The ELBO.** Take states $z$ (latents), fix an observation $x$, and set $kT = 1$, $E(z) = -\ln p(x, z)$.
Then $Z = \sum_zp(x, z) = p(x)$ and the Boltzmann distribution is $p(x, z)/p(x) = p(z\mid x)$. Theorem 4 reads

$$
\ln p(x) = \underbrace{\mathbb E_{q}[\ln p(x, z)] + H(q)}_{\mathrm{ELBO}(q)} + \mathrm{KL}\big(q\,\|\,p(\cdot\mid x)\big).
$$

Every <Ref to="ml/generative/vaes">VAE</Ref> trains by maximising the ELBO, which is minimising a
variational free energy; the encoder is the trial distribution, restricted to a family (diagonal
Gaussians) where $\langle E\rangle_q$ and $H(q)$ can be computed or sampled. **Mean-field theory** is the same move
with $q$ a product over spins (<a href="/physics/thermal/mean-field/">mean-field theory</a>).

**Corollary (Gibbs–Bogoliubov bound).** For two energies $E$ and $E_0$ with Boltzmann distribution
$p_0$ for $E_0$, $F \le F_0 + \langle E - E_0\rangle_{p_0}$. (Put $q = p_0$ in Theorem 4.) Perturbation
theory in statistical mechanics starts here.

### Why $Z$ is hard

**Theorem 5 (complexity).** Computing $Z$ exactly for the general pairwise binary model
$E(s) = -\sum_{i<j}J_{ij}s_is_j - \sum_ih_is_i$ is #P-hard.

*Sketch.* For suitable couplings, $\lim_{\beta\to\infty}$ of $Z$ counts ground states, and counting the
maximum independent sets of a graph (a #P-complete problem) can be encoded as counting ground states
of such a model. The details are in Jerrum and Sinclair (1993); finding a single ground state of a 3-D
spin glass is already NP-hard (Barahona, 1982). ∎

So no general shortcut exists; the transfer matrix of §4(d) worked because a ring is a chain, and for
trees and other low-treewidth graphs dynamic programming (belief propagation) is exact for the same
reason.

**Theorem 6 (naive Monte Carlo).** Draw states $s^{(1)}, \dots, s^{(M)}$ uniformly from $2^N$ states and set
$\hat Z = \frac{2^N}{M}\sum_me^{-\beta E(s^{(m)})}$. Then $\mathbb E\hat Z = Z$ and

$$
\frac{\operatorname{Var}\hat Z}{Z^2} = \frac1M\Big(\frac{2^N\,Z(2\beta)}{Z(\beta)^2} - 1\Big).
$$

*Proof.* With $w = 2^Ne^{-\beta E(s)}$ and $s$ uniform, $\mathbb Ew = \sum_se^{-\beta E(s)} = Z(\beta)$ and
$\mathbb Ew^2 = 2^N\sum_se^{-2\beta E(s)} = 2^NZ(2\beta)$. Average $M$ independent copies. ∎

For the Ising ring, $Z(\beta) \approx (2\cosh\beta)^N$, so the bracket is about
$\big(\cosh 2\beta/\cosh^2\beta\big)^N$, exponential in $N$ whenever $\beta > 0$. The exact numbers: at
$\beta = 1$ the relative variance per sample is $1.4\times10^2$ for $N = 10$, $1.1\times10^8$ for $N = 40$ and
$7.5\times10^{19}$ for $N = 100$, so 10% accuracy at $N = 40$ needs about $10^{10}$ samples. The simulation
confirms the failure: $10^5$ uniform samples at $N = 40$ give $\ln\hat Z = 42.66$ against the true
$45.08$. Note the estimate is *low*, not just noisy: the samples that carry most of $Z$ are so rare that a
typical run never sees one (by Jensen, $\mathbb E\ln\hat Z \le \ln Z$ too).

The cure is to sample where the weight is. **Thermodynamic integration** uses Theorem 1 to write

$$
\ln Z(\beta_1) - \ln Z(\beta_0) = -\int_{\beta_0}^{\beta_1}\langle E\rangle_\beta\,d\beta,
$$

and estimates each $\langle E\rangle_\beta$ by MCMC at that $\beta$, where samples are typical. For the ring
($N = 40$) the integral from $\beta = 0$ to $1$ gives $17.351251$ against the exact
$\ln Z(1) - \ln Z(0) = 17.351252$. Annealed importance sampling (Neal, 2001) is the stochastic version, and
it is still how the likelihood of an energy-based model or a restricted Boltzmann machine is estimated.

### Going deeper: where the free energy comes from in large systems

For large $N$, write $Z = \sum_Eg(E)e^{-\beta E}$ and $g(E) = e^{S(E)/k}$ with $S$ extensive. Then

$$
Z = \sum_Ee^{-\beta(E - TS(E))} \approx e^{-\beta\min_E(E - TS(E))},
$$

because the sum is dominated by its largest term to leading exponential order (Laplace's method). So
$F(T) = \min_E\,[E - TS(E)]$: the free energy is the **Legendre transform** of the entropy, and the
minimiser is the equilibrium energy, where $S'(E) = 1/T$. A phase transition is a temperature where the
minimum jumps between two branches, so $F$ has a kink. This only happens in the $N \to \infty$ limit;
for finite $N$, $\ln Z$ is a finite sum of exponentials and is analytic in $\beta$, which is why the
exact 1-D result in §4(d) can't have a transition and why Onsager's 2-D solution needed the infinite
lattice.

## 8. Pitfalls

- **Dropping the zero of energy.** Shifting every $E_i$ by $c$ multiplies $Z$ by $e^{-\beta c}$ and shifts $F$
  by $c$. Probabilities and $C$ don't change; $F$ and $\langle E\rangle$ do. Compare free energies only with the
  same zero.
- **Forgetting $N!$ for identical particles.** Without it, $F$ isn't extensive and mixing two identical
  gases appears to raise the entropy (Gibbs' paradox).
- **Minimising energy at finite temperature.** A system minimises $F = E - TS$, not $E$. Entropy wins at
  high $T$.
- **Reading $F[q] \ge F$ backwards.** The bound is on $F$ from above, so on $\ln Z$ from below. A
  variational estimate of $\ln Z$ (or the ELBO of $\ln p(x)$) is never too high.
- **Trusting an unbiased estimate of $Z$.** Unbiased in $Z$ is biased low in $\ln Z$, and the variance can be
  astronomical. Check the effective sample size.
- **Factorising interacting systems.** $Z = Z_AZ_B$ needs the energy to be exactly a sum.

## 9. Simulation

[`sims/partition.py`](/physics/thermal/partition-functions/sims/partition/) checks Theorem 1's identities
by finite differences, finds the Schottky peak, prints the oscillator table in §4(b), computes helium's
thermal wavelength, checks factorisation, verifies $F[q] - F = kT\,\mathrm{KL}(q\|p)$ for three trials,
checks the transfer-matrix $Z$ of the Ising ring against brute force, prints the exact relative variance
of the naive estimator (Theorem 6) and shows $10^5$ samples failing, and recovers $\ln Z$ by
thermodynamic integration to six digits.

## 12. Connections

- **← <Ref to="physics/thermal/boltzmann-distribution">The Boltzmann distribution</Ref>:** $Z$ is its normaliser, and Theorem 4 is its maximum-entropy property in disguise.
- **← <Ref to="math/statistics/exponential-families">Exponential families</Ref>:** the same log-partition calculus.
- **→ <Ref to="ml/generative/vaes">VAEs</Ref>:** the ELBO is minus a variational free energy.
- **→ <a href="/physics/thermal/ising-model/">The Ising model</a> and <a href="/physics/thermal/mean-field/">mean-field theory</a>:** interacting spins, transfer matrices, and the variational principle with a product $q$.
- **→ <a href="/ml/generative/energy-based-models/">Energy-based models</a>:** training on $\nabla\ln Z = -\langle\nabla E\rangle$ without ever computing $Z$.
- **→ <a href="/physics/stochastic/langevin/">Langevin dynamics</a>:** sampling $e^{-\beta E}$ using only gradients of $E$.

## Further reading

- Schroeder, *An Introduction to Thermal Physics*, ch. 6–7: partition functions, free energy and the ideal gas, step by step.
- Sethna, *Entropy, Order Parameters, and Complexity*, ch. 6: free energies and the canonical ensemble, with exercises that connect to computation.
- Mézard and Montanari, *Information, Physics, and Computation*, ch. 2 and 4: statistical physics as a language for inference and hard counting problems.
- MacKay, *Information Theory, Inference, and Learning Algorithms*, ch. 33: variational free energy minimisation, for ML readers.
