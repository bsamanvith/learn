# Exercises: partition functions and free energy

🟢 warm-up · 🟡 core · 🔴 stretch · 🟣 proof · 🔁 callback · 💻 code. Solutions at the bottom.

---

### PF.1 🟢 Three levels
Levels $0$, $\varepsilon$, $\varepsilon$ (the upper level is doubly degenerate). Find $Z$, $\langle E\rangle$ and $F$. What is the entropy as $T \to \infty$?

### PF.2 🟢 A shifted zero
Add a constant $c$ to every energy. How do $Z$, $F$, $\langle E\rangle$, $S$ and $C$ change?

### PF.3 🟢 Read off the energy
A system has $\ln Z = -\frac32 N\ln\beta + N\ln V + \text{const}$. Find $\langle E\rangle$, $C$ and the pressure $P = \frac1\beta\partial_V\ln Z$. What system is it?

### PF.4 🟡 The oscillator's entropy
For the quantum oscillator (levels $(n + \frac12)\hbar\omega$), derive $S/k = \frac{x}{e^x - 1} - \ln(1 - e^{-x})$ with $x = \beta\hbar\omega$, and check it against the table in the text at $kT = \hbar\omega$.

### PF.5 🟡 The Schottky peak
For the two-level system, show that the heat capacity peaks where $x\tanh(x/2) = 2$, $x = \varepsilon/kT$, and estimate the root by hand to two digits.

### PF.6 🟡 Paramagnet
$N$ independent spin-½ moments in a field $B$, energies $\mp\mu B$. Find $F$, $S$ and $\langle M\rangle$. Show that $S \to Nk\ln 2$ as $B \to 0$ and that adiabatically (at constant $S$) lowering $B$ lowers $T$ in proportion. (This is adiabatic demagnetisation, how labs reach millikelvin.)

### PF.7 🟡 Transfer matrix in a field
For the Ising ring with field $h$, write the $2\times2$ transfer matrix, find $\lambda_\pm$, and show that the magnetisation per spin as $N \to \infty$ is
$m = \dfrac{\sinh\beta h}{\sqrt{\sinh^2\beta h + e^{-4\beta J}}}$. Why is $m = 0$ at $h = 0$ for every $T > 0$?

### PF.8 🔁 Exponential-family moment matching
(From [exponential families](/math/statistics/exponential-families/).) For a model $p_\theta(x) = e^{-\theta^\top\phi(x)}/Z(\theta)$ and data $x_1, \dots, x_n$, show that the gradient of the average log-likelihood is $\langle\phi\rangle_{p_\theta} - \frac1n\sum_k\phi(x_k)$ and that the log-likelihood is concave in $\theta$.

### PF.9 🔁 ELBO, by hand
(From [VAEs](/ml/generative/vaes/).) Let $z \sim N(0, 1)$ and $x\mid z \sim N(z, 1)$. For the trial $q(z) = N(m, v)$ compute $F[q] = \mathbb E_q[-\ln p(x, z)] - H(q)$ and minimise over $m, v$. Check that the minimum is $-\ln p(x)$ and the minimiser is the true posterior $N(x/2, 1/2)$.

### PF.10 🔴 Gibbs–Bogoliubov in action
Take a 1-D particle with $E(x) = x^4$ at $kT = 1$. Use trial Gaussians $q = N(0, \sigma^2)$ in the variational principle to get an upper bound on $F$, optimise $\sigma$, and compare with the exact $F = -\ln\int e^{-x^4}dx = -\ln(2\Gamma(5/4))$.

### PF.11 🔴 Importance sampling with the right proposal
Show that if you sample states from the Boltzmann distribution itself at $\beta_0$, then $\hat r = \frac1M\sum_me^{-(\beta_1 - \beta_0)E(s^{(m)})}$ estimates $Z(\beta_1)/Z(\beta_0)$ with relative variance $\frac1M\big(\frac{Z(2\beta_1 - \beta_0)Z(\beta_0)}{Z(\beta_1)^2} - 1\big)$. Why does this make small steps in $\beta$ (annealing) work when one big step doesn't?

### PF.12 🟣 Convexity of $\ln Z$
Prove that $\ln Z(\beta)$ is convex using only Hölder's inequality (no derivatives): for $\lambda \in [0, 1]$, $Z(\lambda\beta_1 + (1 - \lambda)\beta_2) \le Z(\beta_1)^\lambda Z(\beta_2)^{1 - \lambda}$.

### PF.13 🟣 Free energy as a Legendre transform
Let $\psi(\beta) = \ln Z(\beta)$ and assume it is strictly convex and smooth. Show that $S(U)/k = \min_\beta\,(\psi(\beta) + \beta U)$, where $U$ is the mean energy, and that the minimiser satisfies $U = -\psi'(\beta)$. Conclude that $\partial S/\partial U = 1/T$, consistent with the thermodynamic definition of temperature.

### PF.14 💻 Thermodynamic integration
Write Metropolis sampling for the Ising ring ($N = 40$, $J = 1$, $h = 0$), estimate $\langle E\rangle_\beta$ at 21 values of $\beta \in [0, 1]$, and integrate to estimate $\ln Z(1) - \ln Z(0)$. Compare with the exact $17.3513$ and with naive uniform sampling at the same cost.

---

## Solutions

<details><summary>PF.1</summary>

$Z = 1 + 2e^{-x}$ with $x = \beta\varepsilon$. $\langle E\rangle = 2\varepsilon e^{-x}/(1 + 2e^{-x}) = 2\varepsilon/(e^x + 2)$. $F = -kT\ln(1 + 2e^{-\varepsilon/kT})$. As $T \to \infty$ all three states are equally likely and $S \to k\ln 3$, not $k\ln 2$: entropy counts states, not levels.

</details>

<details><summary>PF.2</summary>

$Z \to e^{-\beta c}Z$, so $F \to F + c$ and $\langle E\rangle \to \langle E\rangle + c$. The probabilities are unchanged, so $S$ is unchanged, and $\operatorname{Var}(E)$, hence $C$, is unchanged. Free energies are meaningful only as differences with a common zero.

</details>

<details><summary>PF.3</summary>

$\langle E\rangle = -\partial_\beta\ln Z = \frac{3N}{2\beta} = \frac32NkT$; $C = \frac32Nk$; $P = \frac1\beta\frac NV = NkT/V$. A monatomic ideal gas: three quadratic momentum terms per particle and a $V^N$ from the positions.

</details>

<details><summary>PF.4</summary>

$\ln Z = -x/2 - \ln(1 - e^{-x})$ and $\beta\langle E\rangle = x/2 + x/(e^x - 1)$, so $S/k = \ln Z + \beta\langle E\rangle = \frac{x}{e^x - 1} - \ln(1 - e^{-x})$. At $x = 1$: $1/(e - 1) = 0.5820$ and $-\ln(1 - e^{-1}) = 0.4587$, total $1.0407$, as in the table. As $x \to \infty$ both terms vanish (third law: $S \to 0$); as $x \to 0$, $S/k \approx 1 - \ln x = 1 + \ln(kT/\hbar\omega)$, growing logarithmically like a classical oscillator's.

</details>

<details><summary>PF.5</summary>

$C/k = x^2e^x/(1 + e^x)^2 = \frac{x^2}{4\cosh^2(x/2)}$. Differentiate: $\frac{d}{dx}\frac{x^2}{4\cosh^2(x/2)} = \frac{x}{4\cosh^2(x/2)}\big(2 - x\tanh(x/2)\big)$, zero when $x\tanh(x/2) = 2$. Try $x = 2$: $2\tanh 1 = 1.52$, too small. $x = 2.5$: $2.5\tanh 1.25 = 2.12$, too big. $x = 2.4$: $2.4\times0.834 = 2.00$. So $x \approx 2.4$, $kT \approx 0.42\varepsilon$, matching $2.3994$.

</details>

<details><summary>PF.6</summary>

$Z = (2\cosh y)^N$ with $y = \beta\mu B$. $F = -NkT\ln(2\cosh y)$; $\langle M\rangle = N\mu\tanh y$; $S/k = \ln Z + \beta\langle E\rangle = N[\ln(2\cosh y) - y\tanh y]$. As $B \to 0$, $y \to 0$ and $S \to Nk\ln 2$. Crucially, $S$ depends on $B$ and $T$ only through $y = \mu B/kT$, so at constant $S$ the ratio $B/T$ is constant: lowering $B$ by a factor of 100 lowers $T$ by a factor of 100. (In a real salt, the residual interactions between moments set the floor.)

</details>

<details><summary>PF.7</summary>

$T = \begin{pmatrix}e^{\beta(J + h)} & e^{-\beta J}\\ e^{-\beta J} & e^{\beta(J - h)}\end{pmatrix}$, so $\lambda_\pm = e^{\beta J}\cosh\beta h \pm\sqrt{e^{2\beta J}\sinh^2\beta h + e^{-2\beta J}}$. For large $N$, $\ln Z \approx N\ln\lambda_+$ and $m = \frac1{N\beta}\partial_h\ln Z = \frac1\beta\partial_h\ln\lambda_+$, which simplifies to the stated formula. At $h = 0$ the numerator $\sinh\beta h$ vanishes, and the denominator $e^{-2\beta J}$ is positive for every finite $\beta$, so $m$ is a smooth function of $h$ through zero: no spontaneous magnetisation. The intuition: a single domain wall costs only energy $2J$ but can sit in any of $N$ places, so at any $T > 0$ entropy wins and walls proliferate.

</details>

<details><summary>PF.8</summary>

$\frac1n\sum_k\ln p_\theta(x_k) = -\theta^\top\bar\phi - \ln Z(\theta)$ with $\bar\phi = \frac1n\sum_k\phi(x_k)$. By Theorem 1 (with the sign of the energy), $\nabla_\theta\ln Z = -\langle\phi\rangle_{p_\theta}$, so the gradient is $\langle\phi\rangle_{p_\theta} - \bar\phi$. The Hessian is $-\nabla^2\ln Z = -\operatorname{Cov}_{p_\theta}(\phi) \preceq 0$, so the log-likelihood is concave and the maximiser matches moments: $\langle\phi\rangle_{p_\theta} = \bar\phi$. Energy-based models with neural energies lose concavity but keep the gradient's form: data average minus model average.

</details>

<details><summary>PF.9</summary>

$-\ln p(x, z) = \ln 2\pi + \frac{z^2}2 + \frac{(x - z)^2}2$. Under $q = N(m, v)$: $\mathbb E_q[z^2] = m^2 + v$ and $\mathbb E_q[(x - z)^2] = (x - m)^2 + v$, and $H(q) = \frac12\ln(2\pi ev)$. So
$F[q] = \ln 2\pi + \frac{m^2 + (x - m)^2}{2} + v - \frac12\ln(2\pi ev)$. Minimise: $\partial_m$: $2m - x = 0$, $m = x/2$; $\partial_v$: $1 - \frac1{2v} = 0$, $v = 1/2$. That's the true posterior. The minimum value is $\ln 2\pi + \frac{x^2}4 + \frac12 - \frac12\ln(\pi e) = \frac12\ln(4\pi) + \frac{x^2}{4} = -\ln p(x)$ for $p(x) = N(0, 2)$. The bound is tight because the trial family contains the true posterior.

</details>

<details><summary>PF.10</summary>

With $q = N(0, \sigma^2)$: $\langle x^4\rangle_q = 3\sigma^4$ and $H(q) = \frac12\ln(2\pi e\sigma^2)$, so $F[q] = 3\sigma^4 - \frac12\ln(2\pi e\sigma^2)$. Minimise: $12\sigma^3 - \frac1\sigma = 0$, $\sigma^4 = \frac1{12}$. Then $\sigma^2 = 1/\sqrt{12} = 0.2887$ and $F[q] = \frac14 - \frac12\ln(2\pi e\sigma^2) = 0.25 - 0.7977 = -0.5477$. Exact: $\int e^{-x^4}dx = 2\Gamma(5/4) = 1.8128$, so $F = -0.5949$. The bound holds, $-0.5477 \ge -0.5949$, with a gap of $0.047 = \mathrm{KL}(q\|p)$: the best Gaussian is a decent but visibly imperfect stand-in for $e^{-x^4}$, whose shape is flatter on top and sharper in the tails. A richer trial family (say $e^{-ax^2 - bx^4}$) closes the gap.

</details>

<details><summary>PF.11</summary>

Under $p_{\beta_0}$, $\mathbb E[e^{-\Delta E}] = \sum_se^{-\beta_0E}e^{-\Delta E}/Z(\beta_0) = Z(\beta_1)/Z(\beta_0)$ with $\Delta = \beta_1 - \beta_0$, and $\mathbb E[e^{-2\Delta E}] = Z(\beta_0 + 2\Delta)/Z(\beta_0) = Z(2\beta_1 - \beta_0)/Z(\beta_0)$. Divide the variance by the squared mean. To second order in $\Delta$, $\ln$ of the bracket is $\ln Z(\beta_0 + 2\Delta) + \ln Z(\beta_0) - 2\ln Z(\beta_0 + \Delta) \approx \Delta^2\operatorname{Var}_{\beta_0}(E)$, so the relative variance is about $\Delta^2\operatorname{Var}(E)/M$. Since $\operatorname{Var}E \propto N$, one step needs $\Delta \lesssim N^{-1/2}$; going from $\beta_0$ to $\beta_1$ in $K$ steps costs about $K$ times the work with per-step error $(\beta_1 - \beta_0)^2N/K^2$, so the total error $\sim(\beta_1 - \beta_0)^2N/K$ falls polynomially instead of the single step's exponential blow-up. This is the logic of annealed importance sampling and of thermodynamic integration.

</details>

<details><summary>PF.12</summary>

Apply Hölder with exponents $1/\lambda$ and $1/(1 - \lambda)$ to $a_i = e^{-\lambda\beta_1E_i}$, $b_i = e^{-(1 - \lambda)\beta_2E_i}$:
$\sum_ia_ib_i \le \big(\sum_ia_i^{1/\lambda}\big)^\lambda\big(\sum_ib_i^{1/(1 - \lambda)}\big)^{1 - \lambda} = Z(\beta_1)^\lambda Z(\beta_2)^{1 - \lambda}$. Taking logs: $\ln Z(\lambda\beta_1 + (1 - \lambda)\beta_2) \le \lambda\ln Z(\beta_1) + (1 - \lambda)\ln Z(\beta_2)$. This version needs no differentiability and works for infinite systems too.

</details>

<details><summary>PF.13</summary>

At the Boltzmann distribution, $S/k = \ln Z + \beta U = \psi(\beta) + \beta U$ (Theorem 2). For fixed $U$, $g(\beta) = \psi(\beta) + \beta U$ is strictly convex with $g'(\beta) = \psi'(\beta) + U$, zero exactly at the $\beta$ whose mean energy is $U$; so the minimum over $\beta$ is attained there and equals $S(U)/k$. By the envelope theorem, $\frac{d}{dU}\min_\beta g = \partial_Ug\big|_{\beta^*} = \beta^*$, so $\frac1k\frac{dS}{dU} = \beta = \frac1{kT}$, i.e. $\partial S/\partial U = 1/T$. Entropy and $\ln Z$ are Legendre duals, the same duality as between the log-partition function and the negative entropy in exponential families.

</details>

<details><summary>PF.14</summary>

```python
import numpy as np
rng = np.random.default_rng(0)
N = 40
def mean_energy(beta, sweeps=4000):
    s = rng.choice([-1, 1], N); Es = []
    for t in range(sweeps):
        for i in rng.integers(N, size=N):
            dE = 2 * s[i] * (s[i - 1] + s[(i + 1) % N])
            if dE <= 0 or rng.random() < np.exp(-beta * dE): s[i] = -s[i]
        if t > sweeps // 5: Es.append(-(s * np.roll(s, -1)).sum())
    return np.mean(Es)
bs = np.linspace(0, 1, 21)
U = [mean_energy(b) for b in bs]
print(-np.trapezoid(U, bs))   # about 17.35 (exact 17.3513)
```

With $21\times4000\times40 \approx 3\times10^6$ spin updates, thermodynamic integration lands within a few hundredths of $17.351$. The same number of uniform samples gives a naive estimate several units too low (the text's $10^5$ samples were off by 2.4 in $\ln Z$), because its relative variance is $10^8$.

</details>
