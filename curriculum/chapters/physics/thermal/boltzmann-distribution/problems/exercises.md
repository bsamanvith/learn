# Exercises: the Boltzmann distribution

🟢 warm-up · 🟡 core · 🔴 stretch · 🟣 proof · 🔁 callback · 💻 code. Solutions at the bottom.

---

### BZ.1 🟢 Two levels
A two-level system has energies $0$ and $\varepsilon$. Find $p_0$, $p_1$ and $\langle E\rangle$ as functions of $x = \varepsilon/kT$. What is $\langle E\rangle$ as $T \to \infty$?

### BZ.2 🟢 The hydrogen atom on the Sun
Hydrogen's first excited level is 10.2 eV above the ground state and is 4-fold degenerate (the ground level is 2-fold, counting spin: take $g_1/g_0 = 4$). At the Sun's surface, $T \approx 5800$ K. Estimate the fraction of atoms in the first excited level.

### BZ.3 🟢 Same logits, different temperature
A model gives logits $(3, 1, 0)$. Find the sampling probabilities at $T = 1$ and $T = 0.5$, and the ratio $p_1/p_2$ at each. Show that $\ln(p_1/p_2)$ scales exactly like $1/T$.

### BZ.4 🟡 Maxwell's speeds
A gas molecule's velocity $\mathbf v \in \mathbb R^3$ has Boltzmann weight $e^{-m\lVert\mathbf v\rVert^2/2kT}$. Derive the distribution of the speed $v = \lVert\mathbf v\rVert$, find its most likely value, and explain why it isn't zero even though $\mathbf v = \mathbf 0$ is the single most likely velocity.

### BZ.5 🟡 Equipartition, three ways
A particle in a 2-D anisotropic harmonic trap has $E = \frac{p_x^2 + p_y^2}{2m} + \frac12 k_x x^2 + \frac12 k_y y^2$. Find $\langle E\rangle$ (a) by equipartition, (b) by computing $Z$ and $-\partial_\beta\ln Z$, (c) by the generalised theorem $\langle x\,\partial E/\partial x\rangle = kT$ applied to each coordinate.

### BZ.6 🟡 A bath that is too small
In the Einstein-solid example take $N = 2$ bath oscillators and $q = 4$ quanta. Compute the exact $P(n)$ for $n = 0, \dots, 4$, and the Boltzmann prediction with $\beta\varepsilon = \ln(1 + N/q)$. Where does Boltzmann go wrong, and why?

### BZ.7 🟡 The rubber-band temperature
A polymer is a chain of $n$ links, each pointing left or right, of length $a$. Its end-to-end length is $\ell = a(n_R - n_L)$. Pulling with force $f$ adds energy $-f\ell$. Find $\langle\ell\rangle$ as a function of $f$ and $T$. Why does a rubber band pulled at fixed force get shorter when heated?

### BZ.8 🟡 Negative temperature
Four spins, each with energy $0$ or $\varepsilon$. You prepare them with three spins up (energy $\varepsilon$ each). What temperature $\beta$ (on the Boltzmann distribution of a single spin) reproduces mean energy $\frac34\varepsilon$ per spin? Is it hotter or colder than $T = +\infty$?

### BZ.9 🔁 Cross-entropy and the energy view
(From [softmax regression](/ml/classical/softmax-regression/).) Show that the cross-entropy loss $-\ln\operatorname{softmax}(z)_y$ equals $E_y - F$, where $E_i = -z_i$ and $F = -\ln Z$ is the free energy. What does gradient descent on this loss do to the energies of the right class and the wrong classes?

### BZ.10 🔁 The Lagrangian, carefully
(From [Lagrange multipliers](/math/optimisation/lagrange-and-kkt/).) Write the Lagrangian for maximising $H(p)$ subject to $\sum p_i = 1$ and $\sum p_iE_i = \bar E$, find its stationary point, and explain why the constraint $p_i \ge 0$ never binds.

### BZ.11 🔴 Temperature from a single coordinate
A particle in a box of length $L$ with a wall at $x = 0$ and gravity: $E = mgx$ for $0 \le x \le L$. Find $\langle x\rangle$ exactly. Show it tends to $kT/mg$ as $L \to \infty$ and to $L/2$ as $g \to 0$.

### BZ.12 🔴 Heat-bath sampling is Gibbs sampling
In a Boltzmann machine with binary units $s_i \in \{0, 1\}$ and energy $E(s) = -\sum_{i<j} w_{ij}s_is_j - \sum_i b_is_i$, show that the conditional probability that unit $i$ is on, given all the others, is $\sigma\big((\sum_j w_{ij}s_j + b_i)/T\big)$, where $\sigma$ is the logistic sigmoid.

### BZ.13 🟣 Max-entropy with several constraints
Prove: among distributions $q$ on a finite set with $\mathbb E_q[f_k] = c_k$ for $k = 1, \dots, m$, the distribution $p \propto e^{-\sum_k\lambda_kf_k}$ (if one exists satisfying the constraints) has the largest entropy, uniquely. What does this say about the Gaussian, given a fixed mean and variance on $\mathbb R$?

### BZ.14 🟣 Generalised equipartition with a boundary
Prove $\langle x\,E'(x)\rangle = kT$ for $E(x) = c|x|^\alpha$ on $\mathbb R$ ($\alpha > 0$) and deduce $\langle E\rangle = kT/\alpha$. Then show the theorem fails for a particle in a box ($E = 0$ on $[0, L]$, infinite outside), and say which hypothesis breaks.

### BZ.15 💻 The exchange game, by hand
Simulate the playground's exchange game in NumPy with $M = 1000$ agents and mean 3 quanta. After $10^6$ moves, compare the histogram with $\frac{1}{1 + 3}\big(\frac34\big)^n$, and compute the total-variation distance. Then prove the chain's stationary distribution is uniform over configurations.

---

## Solutions

<details><summary>BZ.1</summary>

$Z = 1 + e^{-x}$, so $p_0 = 1/(1 + e^{-x})$, $p_1 = e^{-x}/(1 + e^{-x}) = 1/(e^x + 1)$, and
$\langle E\rangle = \varepsilon\,p_1 = \varepsilon/(e^x + 1)$. As $T \to \infty$, $x \to 0$ and $\langle E\rangle \to \varepsilon/2$:
the levels become equally likely, never inverted. Note $p_1 = \sigma(-x)$, a logistic sigmoid: a
two-level Boltzmann distribution is logistic regression's output.

</details>

<details><summary>BZ.2</summary>

$kT = 8.617\times10^{-5} \times 5800 = 0.500$ eV, so $\varepsilon/kT = 20.4$ and
$N_1/N_0 = (g_1/g_0)e^{-20.4} = 4 \times 1.4\times10^{-9} \approx 5.6\times10^{-9}$. About five atoms in a billion.
That's why hydrogen's visible Balmer absorption lines (which start from level 2) are weak in the Sun
and strongest in hotter stars around 10,000 K, the clue Cecilia Payne used in 1925 to show stars are
mostly hydrogen.

</details>

<details><summary>BZ.3</summary>

$T = 1$: weights $e^3, e^1, e^0 = 20.09, 2.718, 1$; $Z = 23.80$; $p = (0.844, 0.114, 0.042)$; $p_1/p_2 = e = 2.718$.
$T = 0.5$: weights $e^6, e^2, 1 = 403.4, 7.389, 1$; $Z = 411.8$; $p = (0.980, 0.018, 0.0024)$; $p_1/p_2 = e^2 = 7.389$.
In general $\ln(p_i/p_j) = (z_i - z_j)/T$: halving $T$ doubles every log-ratio. Temperature is a
single scale on the log-odds, which is why it can sharpen or flatten but never reorder.

</details>

<details><summary>BZ.4</summary>

The probability of a speed in $[v, v + dv]$ is the weight times the volume of the shell, $4\pi v^2dv$:

$$f(v) = 4\pi\Big(\frac{m}{2\pi kT}\Big)^{3/2} v^2\,e^{-mv^2/2kT}.$$

Setting $d(v^2e^{-mv^2/2kT})/dv = 0$ gives $v_{\rm peak} = \sqrt{2kT/m}$. Each single velocity near
$\mathbf 0$ is the most likely, but there are very few of them: the shell of speed $v$ has area
$\propto v^2$. This is the degeneracy factor $g(E)$ in $P(E) = g(E)e^{-\beta E}/Z$ at work. For N$_2$ at
300 K, $v_{\rm peak} \approx 420$ m/s.

</details>

<details><summary>BZ.5</summary>

(a) Four quadratic terms, so $\langle E\rangle = 4\cdot\frac12 kT = 2kT$.
(b) $Z$ factorises into four Gaussian integrals: $Z = \frac{2\pi m}{\beta}\cdot\sqrt{\frac{2\pi}{\beta k_x}}\sqrt{\frac{2\pi}{\beta k_y}} \propto \beta^{-2}$, so $\ln Z = -2\ln\beta + \text{const}$ and $\langle E\rangle = -\partial_\beta\ln Z = 2/\beta = 2kT$.
(c) $\langle p_x\partial E/\partial p_x\rangle = \langle p_x^2/m\rangle = kT$, so $\langle p_x^2/2m\rangle = kT/2$; likewise for the others. Sum: $2kT$.
None of the three depends on $k_x$ or $k_y$.

</details>

<details><summary>BZ.6</summary>

$\Omega(N + 1, q) = \Omega(3, 4) = \binom{6}{4} = 15$ and $\Omega(2, 4 - n) = 5 - n$. So exact $P(n) = (5 - n)/15 = (0.333, 0.267, 0.200, 0.133, 0.067)$: a straight line, not an exponential. Boltzmann with $\beta\varepsilon = \ln 1.5$: $(0.333, 0.222, 0.148, 0.099, 0.066)$, and it also puts weight on $n > 4$, which is impossible. With two bath oscillators, taking $n$ quanta changes the bath's entropy by a large fraction, so the linear Taylor expansion of $S_B$ fails: the remainder in Theorem 1 is of order $n^2/(T^2C_B)$ with $C_B$ tiny.

</details>

<details><summary>BZ.7</summary>

The links are independent: each has energy $\mp fa$ (right/left) and is right with probability
$e^{\beta fa}/(e^{\beta fa} + e^{-\beta fa})$. So each contributes $a\tanh(\beta fa)$ on average and
$\langle\ell\rangle = na\tanh(fa/kT)$. At fixed $f$, raising $T$ lowers $\tanh$, so the chain contracts: the
pull of entropy towards disordered (short) configurations gets stronger with temperature. This is the
entropic spring, and it is why a stretched rubber band contracts when you heat it with a hairdryer.
For small force, $\langle\ell\rangle \approx na^2f/kT$: a spring with stiffness $kT/(na^2)$ that gets *stiffer* when hot.

</details>

<details><summary>BZ.8</summary>

For one spin, $\langle E\rangle = \varepsilon/(e^{\beta\varepsilon} + 1)$. Setting this to $\frac34\varepsilon$ gives
$e^{\beta\varepsilon} = \frac13$, so $\beta = -\ln 3/\varepsilon < 0$. The temperature is negative,
$T = -\varepsilon/(k\ln 3)$. It is hotter than $T = +\infty$: in contact with any positive-temperature
body, energy flows out of the spins (they can lower their energy *and* raise their entropy at once,
since they're past the half-full point where entropy peaks). Ordering of hotness runs
$+0 < \dots < +\infty = -\infty < \dots < -0$, which is why $\beta$, not $T$, is the natural variable.

</details>

<details><summary>BZ.9</summary>

$-\ln\operatorname{softmax}(z)_y = -z_y + \ln\sum_j e^{z_j} = E_y - (-\ln Z) = E_y - F$. The gradient with
respect to $E_i$ is $\delta_{iy} - p_i$ (with $\partial F/\partial E_i = p_i$). Gradient descent lowers
$E_y$ by $(1 - p_y)$ per unit step and raises each wrong $E_i$ by $p_i$: it digs a well at the right
answer and lifts the wrong answers in proportion to how likely the model currently thinks they are.
Every energy-based model trains this way: push down the energy of data, push up the energy of
what the model samples.

</details>

<details><summary>BZ.10</summary>

$\mathcal L(p, \alpha, \beta) = -\sum p_i\ln p_i - \alpha(\sum p_i - 1) - \beta(\sum p_iE_i - \bar E)$.
$\partial\mathcal L/\partial p_i = -\ln p_i - 1 - \alpha - \beta E_i = 0$ gives $p_i = e^{-1-\alpha}e^{-\beta E_i}$;
normalising fixes $e^{1 + \alpha} = Z$. The constraint $p_i \ge 0$ never binds because the derivative of
$-p\ln p$ is $-\ln p - 1 \to +\infty$ as $p \to 0^+$: moving a little mass onto an empty state always
raises entropy faster than any linear constraint can penalise it, so the maximiser has every $p_i > 0$
and the KKT multipliers for $p_i \ge 0$ are all zero. The stationary point is the global maximum since
$H$ is strictly concave and the constraints are linear (or by Theorem 2).

</details>

<details><summary>BZ.11</summary>

With $a = mg/kT$: $Z = \int_0^L e^{-ax}dx = (1 - e^{-aL})/a$, and $\langle x\rangle = -\partial_a\ln Z = \frac1a - \frac{L}{e^{aL} - 1}$.
As $L \to \infty$ the second term vanishes: $\langle x\rangle = kT/mg$, the barometric scale height.
As $g \to 0$ ($a \to 0$), expand $L/(e^{aL} - 1) = \frac1a - \frac L2 + \frac{aL^2}{12} - \dots$, so $\langle x\rangle \to L/2$: uniform in the box.

</details>

<details><summary>BZ.12</summary>

Fix all units but $i$. The two states $s_i = 1$ and $s_i = 0$ differ in energy by
$E(s_i{=}1) - E(s_i{=}0) = -(\sum_j w_{ij}s_j + b_i) =: -h_i$. So
$P(s_i = 1\mid\text{rest}) = \dfrac{e^{h_i/T}}{e^{h_i/T} + 1} = \sigma(h_i/T)$. The normaliser of the
whole model cancels in the ratio: conditionals of a Boltzmann distribution are cheap even when $Z$ is
not. Updating one unit at a time this way is Gibbs sampling (Geman and Geman, 1984), and physicists
call it the heat-bath algorithm.

</details>

<details><summary>BZ.13</summary>

Write $\Lambda(x) = \sum_k\lambda_kf_k(x)$, so $\ln p = -\Lambda - \ln Z$. For any $q$ satisfying the constraints,
$\mathrm{KL}(q\|p) = -H(q) + \mathbb E_q[\Lambda] + \ln Z = -H(q) + \sum_k\lambda_kc_k + \ln Z$, and the same
with $q = p$ gives $0 = -H(p) + \sum_k\lambda_kc_k + \ln Z$. Subtract: $H(p) - H(q) = \mathrm{KL}(q\|p) \ge 0$,
equality iff $q = p$. The same argument works for densities with differential entropy. With $f_1 = x$,
$f_2 = x^2$, the maximiser is $\propto e^{-\lambda_1x - \lambda_2x^2}$, a Gaussian: the Gaussian is the
maximum-entropy distribution with given mean and variance, which is one reason it is everywhere.

</details>

<details><summary>BZ.14</summary>

$xE'(x) = c\alpha|x|^\alpha = \alpha E$. Integrate by parts on $(0, \infty)$ (and symmetrically):
$\int_0^\infty x\,E'e^{-\beta E}dx = [-\frac x\beta e^{-\beta E}]_0^\infty + \frac1\beta\int_0^\infty e^{-\beta E}dx$; the boundary term
is zero at both ends. So $\langle xE'\rangle = kT$ and $\langle E\rangle = kT/\alpha$ ($\alpha = 2$ is ordinary equipartition).
In the box, $E' = 0$ inside, so $\langle xE'\rangle = 0 \ne kT$. The hypothesis that fails is the boundary
condition: $x\,e^{-\beta E}$ jumps from $L$ to $0$ at the wall instead of vanishing. Physically, the wall's
force is a delta function at $x = L$ that the smooth calculation doesn't see; including it as a limit
of steep walls $c|x|^\alpha$ with $\alpha \to \infty$ gives $\langle E_{\rm wall}\rangle = kT/\alpha \to 0$ and recovers
$\langle x E'\rangle = kT$ from the wall alone (it's the pressure: $PL = kT$).

</details>

<details><summary>BZ.15</summary>

```python
import numpy as np
rng = np.random.default_rng(0)
M, mean = 1000, 3
a = np.full(M, mean)
for _ in range(10**6):
    i = rng.integers(M)
    if a[i]:
        a[i] -= 1; a[rng.integers(M)] += 1
h = np.bincount(a) / M
n = np.arange(len(h)); geo = (1 / (1 + mean)) * (mean / (1 + mean)) ** n
print(h[:6].round(3), geo[:6].round(3), 0.5 * np.abs(h - geo).sum())
```

The histogram matches to about 0.02 in total variation (the rest is sampling noise in a finite
population). Stationarity: a move from configuration $a$ to $a'$ (one quantum from $i$ to $j$, $i \ne j$)
has probability $\frac1M\cdot\frac1M$, and the reverse move, from $j$ to $i$, also has probability
$\frac1M\cdot\frac1M$ because $a'_j \ge 1$. The chain is symmetric, so the uniform distribution over all
configurations with $q$ quanta satisfies detailed balance. A single agent's marginal under that uniform
distribution is exactly the Einstein-solid count $\Omega(M - 1, q - n)/\Omega(M, q)$, which is
geometric for large $M$. Uniform over microstates is maximum entropy over microstates; the agent's
geometric law is what that looks like from one agent's point of view.

</details>
