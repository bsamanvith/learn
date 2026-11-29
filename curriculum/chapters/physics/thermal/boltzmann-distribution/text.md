# The Boltzmann distribution

The tour derived $P(i) \propto e^{-E_i/kT}$ by counting, turned the temperature dial, and met
equipartition and energy-based models. This text makes each step exact: it proves the canonical
distribution from the microcanonical one with an explicit error term, proves the maximum-entropy
characterisation with Gibbs' inequality (not just a stationary point), shows that every mean energy
picks out exactly one temperature (sometimes a negative one), proves the generalised equipartition
theorem, and shows where equipartition fails.

Notation: a system with states $i$ (discrete) or $x$ (continuous) and energies $E_i$ or $E(x)$; $k$ is
Boltzmann's constant $1.380649\times10^{-23}$ J/K; $\beta = 1/kT$. When the units don't matter we set
$k = 1$ and call $kT$ simply $T$, as ML does.

## 1. Hook: three exponentials

- **Mountain air.** Oxygen at height $h$ is less dense by $e^{-mgh/kT}$. At 300 K the scale height
  $kT/mg$ is 7.9 km, so at the top of Everest you get about a third of the oxygen per breath.
- **Reaction rates.** A rule of thumb in chemistry says a reaction goes about twice as fast for every
  10 K of warming. A rate $\propto e^{-E_a/kT}$ with a barrier $E_a \approx 0.5$ eV does exactly that
  near room temperature: $e^{-E_a/k}\,(1/300 - 1/310)$ is about $e^{0.62} \approx 1.9$.
- **Sampling a language model.** The next token is drawn with probability
  $\operatorname{softmax}(z/T)_i = e^{z_i/T}/\sum_j e^{z_j/T}$. Turning $T$ down makes the model
  greedy; turning it up makes it babble.

These are one formula. This chapter says where it comes from and what it implies.

## 2. Intuition: the bath decides

Put a small system in thermal contact with something much bigger, the **bath** (a room, an ocean, the
rest of a crystal). Energy flows back and forth until nothing changes on average. Now ask: how likely
is the small system to be in one particular state $i$ with energy $E_i$?

If every microstate of the combined system is equally likely, the answer is proportional to the number
of microstates the *bath* can be in with the energy that's left over, $\Omega_B(E_{\rm tot} - E_i)$.
The system's state is one specific state; all the multiplicity is in the bath. And a big bath's
multiplicity falls off exponentially as you take energy from it, at a rate set by its temperature:
$\ln\Omega_B$ drops by $E/kT$ when it gives up $E$. So $P(i) \propto e^{-E_i/kT}$.

Two things to notice. First, $T$ is a property of the bath: the system's own details never enter.
Second, this is a statement about **microstates**. If many states share one energy, that energy is
more likely in proportion to their number; a single state with high energy is always less likely than
a single state with low energy (when $T > 0$).

## 3. Definition: the canonical ensemble

**Canonical (Boltzmann) distribution.** A system with states $i$ and energies $E_i$, at temperature
$T > 0$, is in state $i$ with probability

$$
p_i = \frac{e^{-\beta E_i}}{Z}, \qquad Z(\beta) = \sum_i e^{-\beta E_i}, \qquad \beta = \frac1{kT}.
$$

$Z$ is the **partition function** (German *Zustandssumme*, "sum over states"). For a continuous
system with coordinates and momenta $x$, $p(x) = e^{-\beta E(x)}/Z$ with $Z = \int e^{-\beta E(x)}\,dx$,
whenever that integral is finite.

**Energies, not states.** If $g(E)$ states share the energy $E$ (the **degeneracy**, or for a continuum
the density of states), the distribution of the energy itself is

$$
P(E) = \frac{g(E)\, e^{-\beta E}}{Z}.
$$

A rising $g(E)$ against a falling $e^{-\beta E}$ is why the energy of a large system is sharply peaked
(§7, Going deeper).

**Gauge.** Shifting every energy by a constant $c$ multiplies every weight and $Z$ by $e^{-\beta c}$,
which cancels. Only differences of energy are physical. In ML this is "adding a constant to every
logit doesn't change the softmax".

**Softmax.** With logits $z_i$ and temperature $T$, $\operatorname{softmax}(z/T)_i = e^{z_i/T}/\sum_j e^{z_j/T}$
is the Boltzmann distribution with energies $E_i = -z_i$ and $k = 1$. The name "softmax" is Bridle's
(1990), for a smooth version of argmax; the formula is Boltzmann's (1868–1877) and Gibbs' (1902).

## 4. Worked examples

### (a) A bath you can count exactly

An **Einstein solid** is $N$ identical quantum oscillators, each holding a whole number of quanta of
energy $\varepsilon$. The number of ways to share $q$ quanta among $N$ oscillators is "stars and bars":

$$
\Omega(N, q) = \binom{q + N - 1}{q}.
$$

Let the system be one more oscillator, and let system and bath share $q$ quanta in all. Every one of
the $\Omega(N + 1, q)$ microstates is equally likely, and the system holds $n$ quanta in exactly
$\Omega(N, q - n)$ of them, so

$$
P(n) = \frac{\Omega(N, q - n)}{\Omega(N + 1, q)} \quad\text{(exact).}
$$

The bath's temperature comes from its entropy. With Stirling's formula,
$\ln\Omega(N, q) \approx (q + N)\ln(q + N) - q\ln q - N\ln N$, so

$$
\frac{1}{kT} = \frac{1}{\varepsilon}\frac{\partial\ln\Omega}{\partial q} = \frac1\varepsilon\ln\!\Big(1 + \frac Nq\Big).
$$

For $N = 50$, $q = 100$: $\beta\varepsilon = \ln 1.5 = 0.4055$, so $kT = 2.466\,\varepsilon$, and the Boltzmann
prediction is $P(n) = (1 - e^{-\beta\varepsilon})\,e^{-n\beta\varepsilon}$, a geometric law. Against the exact count:

| $n$ | exact $P(n)$ | Boltzmann | ratio |
|---|---|---|---|
| 0 | 0.33333 | 0.33333 | 1.0000 |
| 1 | 0.22371 | 0.22222 | 1.0067 |
| 2 | 0.14965 | 0.14815 | 1.0101 |
| 5 | 0.04388 | 0.04390 | 0.9997 |
| 10 | 0.00529 | 0.00578 | 0.9145 |

(That $P(0)$ agrees exactly is a coincidence of this model: both equal $N/(q + N)$.) Fifty oscillators
is a tiny bath, and the agreement is already within 1% for small $n$. The error is largest when the
system takes a big bite of the bath's energy ($n = 10$ is 10% of all the quanta). With $N = 500$ and
$q = 1000$ the worst error for $n \le 5$ is 0.1%, and with $N = 5000$ it's 0.01%: it falls like $1/N$,
as Theorem 1 predicts.

### (b) The temperature dial, in numbers

Logits $z = (2, 1, 0.5, -1)$, energies $E = -z$:

| $T$ | $\operatorname{softmax}(z/T)$ | entropy (nats) |
|---|---|---|
| 0.1 | (1.000, 0.000, 0.000, 0.000) | 0.001 |
| 0.5 | (0.842, 0.114, 0.042, 0.002) | 0.538 |
| 1 | (0.610, 0.224, 0.136, 0.030) | 1.014 |
| 2 | (0.434, 0.264, 0.205, 0.097) | 1.265 |
| 10 | (0.285, 0.258, 0.246, 0.211) | 1.381 |

The order of the probabilities never changes, the entropy rises monotonically towards $\ln 4 = 1.386$,
and at every temperature the ground state is the most likely (Theorem 4).

### (c) The barometric formula

An ideal-gas molecule at height $h$ has potential energy $mgh$, and its position and momentum
are independent under the Boltzmann weight $e^{-\beta(p^2/2m + mgh)}$. So the density at height $h$ is
$n(h) = n(0)\,e^{-mgh/kT}$, with scale height $kT/mg$. For O$_2$ ($m = 32 \times 1.66\times10^{-27}$ kg)
at 300 K this is $4.14\times10^{-21} / (5.31\times10^{-26}\cdot 9.81) = 7.95$ km.

### (d) A 1 eV gap

At 300 K, $kT = 4.14\times10^{-21}$ J $= 25.85$ meV. A level 1 eV up is populated relative to the
ground state by $e^{-1/0.02585} = e^{-38.7} \approx 1.6\times10^{-17}$. In a mole of molecules
($6\times10^{23}$), about ten million are excited at any moment. Raise the temperature to 3000 K and
the factor is $2\times10^{-2}$.

## 5. Faded example

Three levels with energies $0$, $\varepsilon$, $2\varepsilon$, at $kT = \varepsilon$. Fill in the blanks.

1. $Z = 1 + e^{-1} + \underline{\quad} = \underline{\quad}$.
2. The populations are $p_0 = \underline{\quad}$, $p_1 = 0.245$, $p_2 = \underline{\quad}$.
3. $\langle E\rangle = (0\cdot p_0 + 1\cdot p_1 + 2\cdot p_2)\,\varepsilon = \underline{\quad}\,\varepsilon$.
4. As $T \to \infty$, $\langle E\rangle \to \underline{\quad}$; as $T \to 0$, $\langle E\rangle \to \underline{\quad}$.

<details><summary>Answers</summary>

1. $Z = 1 + e^{-1} + e^{-2} = 1 + 0.3679 + 0.1353 = 1.5032$.
2. $p_0 = 1/1.5032 = 0.665$, $p_1 = 0.245$, $p_2 = 0.1353/1.5032 = 0.090$.
3. $\langle E\rangle = (0.245 + 2 \times 0.090)\,\varepsilon = 0.425\,\varepsilon$ (more precisely $0.6386/1.5032 = 0.4248$).
4. $T \to \infty$: all three equally likely, so $\langle E\rangle \to \varepsilon$. $T \to 0$: ground state, $\langle E\rangle \to 0$.

</details>

## 6. Quick checks

<details><summary>Why is $T$ in the formula the bath's temperature, not the system's?</summary>

Because the derivation only ever differentiates the bath's entropy: $1/T = \partial S_B/\partial E$.
The system is in a single microstate; it has no temperature of its own until it is big enough to
have one.

</details>

<details><summary>Can a high-energy state ever be more likely than the ground state?</summary>

A single state, no (for $T > 0$). A high *energy* can be, if many states share it: $P(E) \propto g(E)e^{-\beta E}$.

</details>

<details><summary>What is $\langle E\rangle$ for a classical harmonic oscillator, and why doesn't it depend on the spring constant?</summary>

$kT$: two quadratic terms ($p^2/2m$ and $\frac12\kappa x^2$), each $\frac12 kT$. A stiffer spring narrows
the distribution of $x$ in exactly the proportion that keeps $\langle\frac12\kappa x^2\rangle$ fixed.

</details>

## 7. Theory

### From the microcanonical to the canonical ensemble

**Setting.** System and bath together are isolated with energy $E_{\rm tot}$, and every microstate of
the whole with that energy is equally likely (the **fundamental assumption**; see
<Ref to="physics/thermal/entropy-and-arrow-of-time">entropy and the arrow of time</Ref>). The bath has
$\Omega_B(E)$ microstates at energy $E$, and entropy $S_B(E) = k\ln\Omega_B(E)$, which we take to be
twice differentiable near $E_{\rm tot}$, with

$$
\frac1T = S_B'(E_{\rm tot}), \qquad S_B''(E) = -\frac{1}{T(E)^2\,C_B(E)},
$$

where $C_B = dE/dT$ is the bath's heat capacity. (The second formula is the first one differentiated.)

**Theorem 1 (canonical distribution).** For two system states $i$ and $j$,

$$
\frac{p_i}{p_j} = \exp\!\Big(-\frac{E_i - E_j}{kT} + R_{ij}\Big), \qquad |R_{ij}| \le \frac{\max(E_i^2, E_j^2)}{k\,\min T(E)^2 C_B(E)},
$$

with the minimum over $E \in [E_{\rm tot} - \max(E_i, E_j), E_{\rm tot}]$. So when the bath's heat
capacity is large compared with $E^2/kT^2$, $p_i \propto e^{-E_i/kT}$.

*Proof.* The combined microstates with the system in state $i$ are in bijection with the bath's
microstates at energy $E_{\rm tot} - E_i$, so $p_i = \Omega_B(E_{\rm tot} - E_i)/\Omega_{\rm tot}$ and
$\ln(p_i/p_j) = [S_B(E_{\rm tot} - E_i) - S_B(E_{\rm tot} - E_j)]/k$. Taylor's theorem with the Lagrange
remainder gives $S_B(E_{\rm tot} - E) = S_B(E_{\rm tot}) - E/T + \frac12 S_B''(\xi)E^2$ for some $\xi$ in
between. Subtract the expansions for $E_i$ and $E_j$ and bound each remainder by $\frac12\max|S_B''|\,E^2$. ∎

For a bath of $N$ similar parts, $C_B \propto N$, so the error falls like $1/N$: the $N = 50, 500, 5000$
pattern in §4(a). Notice what was *not* assumed: nothing about the system, which can be one atom.

### The maximum-entropy characterisation

**Theorem 2 (maximum entropy).** Fix energies $E_1, \dots, E_n$ and $\beta \in \mathbb R$, and let
$p_i = e^{-\beta E_i}/Z$. If $q$ is any distribution with the same mean energy,
$\sum_i q_iE_i = \sum_i p_iE_i$, then $H(q) \le H(p)$, with equality only if $q = p$.

*Proof.* Use $\ln p_i = -\beta E_i - \ln Z$:

$$
\mathrm{KL}(q\,\|\,p) = \sum_i q_i\ln q_i - \sum_i q_i\ln p_i = -H(q) + \beta\sum_i q_iE_i + \ln Z .
$$

The same identity with $q = p$ reads $0 = -H(p) + \beta\sum_i p_iE_i + \ln Z$. The mean energies are
equal, so subtracting gives $H(p) - H(q) = \mathrm{KL}(q\,\|\,p)$, which is $\ge 0$ with equality only
if $q = p$ (Gibbs' inequality; see <a href="/math/information/entropy-and-kl/">entropy and KL divergence</a>). ∎

This is stronger than the tour's calculation, which only found a stationary point with
<Ref to="math/optimisation/lagrange-and-kkt">Lagrange multipliers</Ref>. (The Lagrange calculation does
show that a maximiser with all $p_i > 0$ must have Boltzmann form; Theorem 2 shows the Boltzmann
form *is* the maximiser.) Jaynes (1957) turned this around into a principle: statistical mechanics is
inference, the least-biased distribution consistent with what you know.

**Theorem 3 (every mean energy has one temperature).** Suppose not all $E_i$ are equal, and write
$U(\beta) = \sum_i p_i E_i$ for the Boltzmann mean energy. Then $U'(\beta) = -\operatorname{Var}_\beta(E) < 0$,
$U(\beta) \to E_{\min}$ as $\beta \to +\infty$ and $U(\beta) \to E_{\max}$ as $\beta \to -\infty$. So for
every $\bar E \in (E_{\min}, E_{\max})$ there is exactly one $\beta$ with $U(\beta) = \bar E$.

*Proof.* $U = -\partial_\beta\ln Z$, so $U' = -\partial^2_\beta\ln Z$. Differentiating
$\ln Z = \ln\sum e^{-\beta E_i}$ twice gives $\partial_\beta^2\ln Z = \langle E^2\rangle - \langle E\rangle^2$
(written out in <a href="/physics/thermal/partition-functions/">partition functions</a>), which is
positive because $E$ is not constant. As $\beta \to +\infty$ the weight $e^{-\beta E_i}$ of the
lowest level dominates every other by a factor $e^{-\beta(E_i - E_{\min})} \to 0$, and symmetrically
for $\beta \to -\infty$. A continuous strictly decreasing function with those limits hits every
value in between exactly once. ∎

The mean energy of the uniform distribution corresponds to $\beta = 0$, infinite temperature. A mean
energy *above* that needs $\beta < 0$: a **negative temperature**, more population in upper levels than
lower. It can't happen for a system with unbounded energy (kinetic energy has no top), but it does for
nuclear spins in a magnetic field and for the population inversion inside a laser. Negative
temperatures are "hotter than infinity": put one in contact with any positive-temperature body and
energy flows out of it.

### The temperature dial

**Theorem 4 (limits and monotonicity).** For fixed energies, as functions of $T > 0$:

1. $p_i > p_j$ whenever $E_i < E_j$, at every $T$. The ranking never changes.
2. As $T \to 0^+$, $p$ tends to the uniform distribution on the ground states $\{i : E_i = E_{\min}\}$.
3. As $T \to \infty$, $p$ tends to the uniform distribution on all states.
4. The entropy $H(p)$ is non-decreasing in $T$, strictly unless all $E_i$ are equal: with $k = 1$, $dH/dT = \operatorname{Var}(E)/T^3$.

*Proof.* (1) $p_i/p_j = e^{-(E_i - E_j)/kT} > 1$. (2) and (3) are the limits of $e^{-\beta(E_i - E_{\min})}$
as $\beta \to \infty$ and $\beta \to 0$. (4) From the identity in Theorem 2's proof with $q = p$,
$H = \beta U + \ln Z$ (with $k = 1$). Differentiate in $\beta$: $dH/d\beta = U + \beta U' - U = -\beta\operatorname{Var}(E)$.
Then $dH/dT = (dH/d\beta)(d\beta/dT) = (-\beta\operatorname{Var}E)(-1/T^2) = \operatorname{Var}(E)/T^3 \ge 0$. ∎

In sampling terms: temperature reshapes confidence but never reorders the candidates, and top-$k$
truncation does something temperature can't (it zeroes the tail exactly).

### Equipartition

**Theorem 5 (generalised equipartition).** Let $x = (x_1, \dots, x_d)$ be continuous coordinates and
momenta with energy $E(x)$, such that $Z = \int e^{-\beta E}\,dx < \infty$ and $x_i\,e^{-\beta E(x)} \to 0$
at the boundary of the domain in the $x_j$ direction. Then

$$
\Big\langle x_i\,\frac{\partial E}{\partial x_j}\Big\rangle = \delta_{ij}\,kT .
$$

*Proof.* Note $\partial_j e^{-\beta E} = -\beta(\partial_jE)\,e^{-\beta E}$. Integrate by parts in $x_j$:

$$
\int x_i\,\partial_jE\;e^{-\beta E}\,dx = -\frac1\beta\int x_i\,\partial_j\big(e^{-\beta E}\big)\,dx = \frac1\beta\int(\partial_jx_i)\,e^{-\beta E}\,dx = \frac{\delta_{ij}}{\beta}\,Z,
$$

the boundary term vanishing by hypothesis. Divide by $Z$. ∎

**Corollary.** If $E$ contains $\frac12 a x_j^2$ and $x_j$ appears nowhere else, then
$x_j\partial_jE = a x_j^2$, so $\langle\frac12 a x_j^2\rangle = \frac12 kT$. Each such term carries
$\frac12 kT$, independent of $a$. A monatomic gas has $\langle E\rangle = \frac32 kT$ per atom and heat
capacity $\frac32 k$; a classical solid has six quadratic terms per atom and heat capacity $3k$ (the
Dulong–Petit law). The theorem also handles non-quadratic terms: a quartic $E = x^4$ gives
$\langle 4x^4\rangle = kT$, so $\langle E\rangle = kT/4$ (the simulation checks 0.1750 against 0.1750 at $kT = 0.7$).

**Where it fails.** Equipartition is a theorem about *classical* continuous variables. A quantum
oscillator has levels $(n + \frac12)\hbar\omega$, and summing the geometric series gives

$$
\langle E\rangle = \frac{\hbar\omega}2 + \frac{\hbar\omega}{e^{\beta\hbar\omega} - 1},
$$

which tends to $kT$ only when $kT \gg \hbar\omega$. At $kT = \hbar\omega$ the thermal part is
$0.582\,\hbar\omega$ instead of $1$; at $kT = 0.1\hbar\omega$ it is $4.5\times10^{-5}\hbar\omega$, frozen out. This
is why the vibrations of N$_2$ contribute nothing to air's heat capacity at room temperature, why
solids' heat capacities fall to zero at low $T$ (Einstein, 1907), and, applied to the modes of light
in a box, why classical physics predicted infinite energy in thermal radiation until Planck (1900).

### Going deeper: why the canonical and microcanonical answers agree

The canonical ensemble lets the system's energy fluctuate; the microcanonical one fixes it. For a
system of $N$ weakly interacting parts they give the same thermodynamics, because the energy
**concentrates**: if $E = \sum_{a=1}^N \epsilon_a$ with the $\epsilon_a$ independent under the Boltzmann weight
(which factorises when the energy is a sum), then $\langle E\rangle = N\langle\epsilon\rangle$ and $\operatorname{Var}E = N\operatorname{Var}\epsilon$, so

$$
\frac{\sqrt{\operatorname{Var}E}}{\langle E\rangle} = \frac{1}{\sqrt N}\,\frac{\sqrt{\operatorname{Var}\epsilon}}{\langle\epsilon\rangle} \to 0 .
$$

For a mole, $1/\sqrt N \approx 10^{-12}$: a canonical system's energy is, to twelve digits, a fixed
number. In the language of $P(E) \propto g(E)e^{-\beta E}$, the rising density of states
($g \sim E^{cN}$) and the falling exponential make a peak of relative width $N^{-1/2}$. The precise
statement, with interactions, is the equivalence of ensembles (Ruelle; see Kardar ch. 4 or Sethna ch. 6).

## 8. Pitfalls

- **"At high temperature high-energy states are more likely."** Never more likely than a lower one,
  for a single state and $T > 0$ (Theorem 4.1). They approach equal likelihood. High *energies* can
  win through degeneracy.
- **Probabilities of energies vs states.** $P(E) = g(E)e^{-\beta E}/Z$. Forgetting $g$ is the most common
  error, for example in the speeds of gas molecules, where $g(v) \propto v^2$ turns a decreasing
  exponential into the Maxwell distribution, which peaks at $v = \sqrt{2kT/m}$.
- **Mixing up $T$ and $kT$.** In physics $kT$ is an energy, in joules or eV. In ML, $k = 1$ and "temperature"
  is a dimensionless divisor of the logits.
- **Thinking temperature can reorder outputs.** It can't. If a sampler with $T = 0.3$ returns a
  different top token from greedy decoding, that's sampling noise, not a reordering.
- **Applying equipartition to a quantum degree of freedom.** It needs $kT \gg$ the level spacing.
- **Expecting the system to need many particles.** The canonical distribution holds for a single atom
  touching a bath. It's the *bath* that must be big (Theorem 1).

## 9. Simulation

[`sims/boltzmann.py`](/physics/thermal/boltzmann-distribution/sims/boltzmann/) counts the Einstein-solid
microstates exactly and prints the table in §4(a) and the $1/N$ error for bigger baths; checks
Theorem 2 by drawing 20,000 random distributions with the Boltzmann mean energy (every one has lower
entropy); prints the softmax table in §4(b); checks equipartition by sampling (including the quartic
$kT/4$) and the quantum oscillator's freeze-out; and recomputes the room-temperature numbers in §4(c)–(d).

## 12. Connections

- **← <Ref to="physics/thermal/entropy-and-arrow-of-time">Entropy</Ref>:** $S = k\ln\Omega$ and $1/T = \partial S/\partial E$, which the derivation uses.
- **← <Ref to="math/optimisation/lagrange-and-kkt">Lagrange multipliers</Ref>:** the maximum-entropy derivation.
- **← <a href="/math/information/entropy-and-kl/">Entropy and KL divergence</a>:** Gibbs' inequality, which turns the stationary point into a maximum.
- **→ <a href="/physics/thermal/partition-functions/">Partition functions</a>:** everything about $Z$, free energy and the variational principle.
- **→ <Ref to="ml/classical/softmax-regression">Softmax regression</Ref>:** the Boltzmann distribution over classes.
- **→ <Ref to="math/statistics/exponential-families">Exponential families</Ref>:** Boltzmann with energy $-\eta^\top T(x)$; $\ln Z$ is the log-partition function.
- **→ <Ref to="ml/generative/energy-based-models">Energy-based models</Ref>:** learn $E_\theta$ and live with $Z_\theta$.
- **→ <a href="/physics/stochastic/brownian-motion/">Brownian motion</a> and <a href="/physics/stochastic/langevin/">Langevin dynamics</a>:** equipartition sets the size of the jiggle, and Langevin dynamics samples $e^{-E/kT}$.

## Further reading

- Schroeder, *An Introduction to Thermal Physics*, ch. 6: the Boltzmann factor, the partition function and equipartition, with the Einstein solid throughout. The clearest first book.
- Blundell and Blundell, *Concepts in Thermal Physics*, ch. 4 and 19: the canonical ensemble and equipartition, compact and careful.
- Jaynes, "Information Theory and Statistical Mechanics" (1957): the maximum-entropy view, from the person who made it a principle.
- MacKay, *Information Theory, Inference, and Learning Algorithms*, ch. 31 and 43: Ising models and Boltzmann machines for ML readers.
