# Exercises: Langevin dynamics

🟢 warm-up · 🟡 core · 🔴 stretch · 🟣 proof · 🔁 callback · 💻 code. Solutions at the bottom.

---

### LG.1 🟢 Is a bead overdamped?
A polystyrene bead ($\rho = 1050$ kg/m³) of diameter 1 μm sits in water ($\eta = 10^{-3}$ Pa·s) at 293 K. Find its mass, its Stokes friction $\gamma = 6\pi\eta a$, the velocity relaxation time $\tau = m/\gamma$ and its diffusion coefficient. How many times longer than $\tau$ is one video frame (1/30 s)?

### LG.2 🟢 ULA on a Gaussian
Write the ULA update for $p = N(\mu, \sigma^2)$. Find the stationary mean and variance of the chain, and the largest step size for which it is stable.

### LG.3 🟢 Turning up the noise
You run $x \leftarrow x + \eta\nabla\ln p(x) + c\sqrt{2\eta}\,\xi$ with a constant $c \neq 1$ and small $\eta$. What distribution do you sample? What happens for $c = 0$?

### LG.4 🟡 Fluctuation–dissipation from Itô's formula
For $m\,dv = -\gamma v\,dt + \sigma\,dW$, apply Itô's formula to $v^2$ and take expectations to show that the stationary value of $\langle mv^2\rangle$ is $\sigma^2/2\gamma$. What must $\sigma$ be for equipartition?

### LG.5 🟡 Zero flux
For the 1-D overdamped equation $dx = -U'(x)/\gamma\,dt + \sqrt{2D}\,dW$, the Smoluchowski flux is $J = -pU'/\gamma - D\,p'$. Show that $p \propto e^{-U/kT}$ has $J = 0$ if and only if $D = kT/\gamma$. Why must a stationary density in 1-D have zero flux (and not just constant flux)?

### LG.6 🟡 Kramers in numbers
Take $U(x) = (x^2 - 1)^2$ and $\gamma = 1$.
(a) Find $U''$ at the minima and at the barrier top, and the Kramers rate $k(kT)$.
(b) What is the mean waiting time between hops at $kT = 0.2$?
(c) Double the potential, $U \to 2U$. By what factor does the waiting time at $kT = 0.2$ grow?

### LG.7 🟡 Condition number
ULA on $N(0, \Sigma)$ in $d$ dimensions, with eigenvalues $\lambda_{\min} \le \dots \le \lambda_{\max}$ of $\Sigma$. Find the stationary variance along each eigenvector, the stability condition on $\eta$, and show that the number of steps to forget the start along the slowest direction is at least of order $\kappa = \lambda_{\max}/\lambda_{\min}$.

### LG.8 🟡 MALA's acceptance ratio
(a) Write the MALA proposal density $q(x'\mid x)$ and the acceptance probability.
(b) For $p = N(0, 1)$, show that the log of the Metropolis–Hastings ratio is exactly $-\frac\eta4(x'^2 - x^2)$. Why is it $O(\eta^{3/2})$ for a typical move, so that small steps are almost always accepted?

### LG.9 🔁 The Brownian MSD from Langevin
(From [Brownian motion](/physics/stochastic/brownian-motion/).) A free particle ($U = 0$) starts with its velocity drawn from equilibrium, so $\langle v(0)v(s)\rangle = (kT/m)e^{-s/\tau}$. Integrate to derive $\langle x(t)^2\rangle = 2D\big(t - \tau(1 - e^{-t/\tau})\big)$ with $D = kT/\gamma$.

### LG.10 🔁 What Langevin can't tell you
(From [partition functions](/physics/thermal/partition-functions/).) Explain why ULA never needs $Z$. Then explain why, for the same reason, a Langevin chain on its own can't estimate $\ln Z$, and name a method that combines several Langevin chains to do so.

### LG.11 🔴 Watching KL decay
Overdamped Langevin for $\pi = N(0, 1)$ is the OU process $dx = -x\,dt + \sqrt2\,dW$. Start from $N(m_0, s_0)$.
(a) Show that $p_t = N(m_t, s_t)$ with $m_t = m_0e^{-t}$ and $s_t = 1 + (s_0 - 1)e^{-2t}$.
(b) Using $\mathrm{KL}(N(m, s)\,\|\,N(0, 1)) = \frac12(s + m^2 - 1 - \ln s)$, verify by direct differentiation that $\frac{d}{dt}\mathrm{KL} = -\mathbb E_{p_t}\big[(\partial_x\ln(p_t/\pi))^2\big]$.

### LG.12 🔴 Too much friction
Underdamped Langevin in the harmonic well $U = \frac12x^2$ with $m = 1$. The mean $\langle x\rangle$ obeys $\ddot{\bar x} + \gamma\dot{\bar x} + \bar x = 0$. Find the slowest relaxation rate as a function of $\gamma$. Which $\gamma$ mixes fastest? What happens to the rate as $\gamma \to \infty$, and how does it connect to the overdamped limit?

### LG.13 🟣 Detailed balance for the overdamped generator
The overdamped generator is $\mathcal Lg = -\frac1\gamma\nabla U\cdot\nabla g + D\,\Delta g$. With $\pi \propto e^{-U/kT}$ and $D = kT/\gamma$, prove that for smooth, rapidly decaying $f, g$,
$$\int f\,\mathcal Lg\,\pi\,dx = -D\int\nabla f\cdot\nabla g\,\pi\,dx.$$
Deduce that $\mathcal L$ is self-adjoint in $L^2(\pi)$, that $\int\mathcal Lg\,\pi = 0$ (so $\pi$ is stationary), and that $\mathcal L$ has no positive eigenvalues.

### LG.14 💻 Barrier crossing
Simulate 2,000 particles of $dx = -U'(x)\,dt + \sqrt{2kT}\,dW$ with $U = (x^2 - 1)^2$, $kT = 0.25$, $\eta = 0.01$, all starting at $x = -1$. Plot the fraction with $x > 0$ against time up to $t = 300$ and compare with the two-state prediction $\frac12(1 - e^{-2kt})$, $k$ the Kramers rate.

### LG.15 🟡 Reading the SGLD paper
Welling and Teh's update for a posterior over $\theta$ given $N$ data points, using a minibatch of $n$, is
$$\Delta\theta = \frac\epsilon2\Big(\nabla\ln p(\theta) + \frac Nn\sum_{i\in\text{batch}}\nabla\ln p(x_i\mid\theta)\Big) + \zeta, \qquad \zeta\sim N(0, \epsilon).$$
Show that the bracket is an unbiased estimate of $\nabla\ln p(\theta\mid x_{1:N})$ and that, with the full batch, this is ULA with $\eta = \epsilon/2$.

---

## Solutions

<details><summary>LG.1</summary>

$a = 0.5$ μm. $m = \frac43\pi a^3\rho = 5.5\times10^{-16}$ kg; $\gamma = 6\pi(10^{-3})(0.5\times10^{-6}) = 9.4\times10^{-9}$ kg/s; $\tau = m/\gamma = 5.8\times10^{-8}$ s. $D = kT/\gamma = 4.05\times10^{-21}/9.4\times10^{-9} = 4.3\times10^{-13}$ m²/s $= 0.43$ μm²/s. One frame is $(1/30)/\tau \approx 5.7\times10^5$ relaxation times: the bead is overdamped on every time scale a camera sees.

</details>

<details><summary>LG.2</summary>

$x \leftarrow x - \frac{\eta}{\sigma^2}(x - \mu) + \sqrt{2\eta}\,\xi$, an AR(1) chain $x - \mu \leftarrow (1 - a)(x - \mu) + \sqrt{2\eta}\,\xi$ with $a = \eta/\sigma^2$. The stationary mean is $\mu$. The variance solves $v = (1 - a)^2v + 2\eta$, so
$$v = \frac{2\eta}{a(2 - a)} = \frac{\sigma^2}{1 - \eta/2\sigma^2}.$$
Stability needs $|1 - a| < 1$, that is $\eta < 2\sigma^2$. The bias $v/\sigma^2 - 1 \approx \eta/2\sigma^2$ is first order in the step.

</details>

<details><summary>LG.3</summary>

For small $\eta$ the chain follows $dx = \nabla\ln p\,dt + c\sqrt2\,dW$, overdamped Langevin with $U = -\ln p$ and $kT = c^2$. Its stationary density is $e^{-U/c^2} \propto p^{1/c^2}$: $c > 1$ flattens $p$ (hotter), $c < 1$ sharpens it. At $c = 0$ it is gradient ascent on $\ln p$ and converges to a mode, temperature zero.

</details>

<details><summary>LG.4</summary>

$dv = -\frac\gamma mv\,dt + \frac\sigma m\,dW$, so by Itô $d(v^2) = 2v\,dv + \frac{\sigma^2}{m^2}dt = \big(-\frac{2\gamma}{m}v^2 + \frac{\sigma^2}{m^2}\big)dt + \frac{2\sigma}{m}v\,dW$. The $dW$ term has mean zero. At stationarity $\frac{d}{dt}\langle v^2\rangle = 0$, so $\langle v^2\rangle = \sigma^2/2\gamma m$ and $\langle mv^2\rangle = \sigma^2/2\gamma$. Equipartition, $\langle mv^2\rangle = kT$, needs $\sigma = \sqrt{2\gamma kT}$.

</details>

<details><summary>LG.5</summary>

With $p = e^{-U/kT}/Z$, $p' = -pU'/kT$, so $J = -pU'\big(\frac1\gamma - \frac{D}{kT}\big)$. This vanishes for every $x$ (with $U' \not\equiv 0$) exactly when $D = kT/\gamma$. In 1-D, stationarity means $\partial_tp = -J' = 0$, so $J$ is constant; for a normalisable density on the line, $p$ and $p'$ decay at $\pm\infty$, so the constant is $0$. (In higher dimensions a stationary state can carry a divergence-free circulating flux; for gradient drift with isotropic noise it doesn't.)

</details>

<details><summary>LG.6</summary>

(a) $U = x^4 - 2x^2 + 1$, $U'' = 12x^2 - 4$: $U''(\pm1) = 8$, $U''(0) = -4$, $\Delta U = 1$. So $k = \frac{\sqrt{8\cdot4}}{2\pi}e^{-1/kT} = 0.9003\,e^{-1/kT}$.
(b) $k(0.2) = 0.9003\,e^{-5} = 6.07\times10^{-3}$, mean wait $1/k \approx 165$.
(c) $2U$ doubles both curvatures (prefactor $\times 2$, to $1.8006$) and the barrier ($e^{-2/kT}$): $k = 1.8006\,e^{-10} = 8.17\times10^{-5}$, wait $\approx 1.22\times10^4$, about 74 times longer. The exponential wins over the prefactor.

</details>

<details><summary>LG.7</summary>

In the eigenbasis of $\Sigma$ the target factorises and ULA acts coordinatewise: $y_i \leftarrow (1 - \eta/\lambda_i)y_i + \sqrt{2\eta}\,\xi_i$. By LG.2 the stationary variance is $\lambda_i/(1 - \eta/2\lambda_i)$, stable iff $\eta < 2\lambda_i$ for every $i$, so $\eta < 2\lambda_{\min}$. Along $\lambda_{\max}$ the memory decays like $(1 - \eta/\lambda_{\max})^k \approx e^{-k\eta/\lambda_{\max}}$, which needs $k \gtrsim \lambda_{\max}/\eta > \lambda_{\max}/2\lambda_{\min} = \kappa/2$ steps. The stiff direction caps the step; the floppy direction needs many of them.

</details>

<details><summary>LG.8</summary>

(a) $q(x'\mid x) = N\big(x + \eta\nabla\ln p(x),\ 2\eta I\big)$, so $\ln q(x'\mid x) = -\lVert x' - x - \eta\nabla\ln p(x)\rVert^2/4\eta + \text{const}$. Accept with probability $\min\Big(1, \dfrac{p(x')\,q(x\mid x')}{p(x)\,q(x'\mid x)}\Big)$; only ratios of $p$ appear, so $Z$ cancels.
(b) With $\nabla\ln p(x) = -x$, $x' = (1 - \eta)x + \sqrt{2\eta}\,\xi$. The cross terms cancel in
$(x' - (1-\eta)x)^2 - (x - (1-\eta)x')^2 = (x'^2 - x^2)\big(1 - (1-\eta)^2\big) = (x'^2 - x^2)(2\eta - \eta^2)$.
Divided by $4\eta$ and added to $\ln p(x') - \ln p(x) = -\frac12(x'^2 - x^2)$, everything but $-\frac\eta4(x'^2 - x^2)$ cancels. A typical move has $x' - x = O(\sqrt\eta)$, so $x'^2 - x^2 = O(\sqrt\eta)$ and the log ratio is $O(\eta^{3/2})$. In $d$ dimensions it is $O(d\,\eta^{3/2})$ summed over coordinates, which is why MALA's step must shrink like $d^{-1/3}$ to keep a fixed acceptance rate.

</details>

<details><summary>LG.9</summary>

$x(t) = \int_0^tv(s)\,ds$, so
$$\langle x^2\rangle = \int_0^t\!\!\int_0^t\frac{kT}{m}e^{-|s - s'|/\tau}\,ds\,ds' = \frac{2kT}{m}\int_0^t(t - u)e^{-u/\tau}\,du = \frac{2kT}{m}\Big(\tau t - \tau^2\big(1 - e^{-t/\tau}\big)\Big).$$
Since $\frac{kT}{m}\tau = \frac{kT}{\gamma} = D$, this is $2D\big(t - \tau(1 - e^{-t/\tau})\big)$.

</details>

<details><summary>LG.10</summary>

$\nabla\ln p = -\nabla U/kT - \nabla\ln Z$, and $\nabla\ln Z = 0$. The flip side: the dynamics is identical for $e^{-U}$ and $5e^{-U}$, so nothing a single chain does can depend on $Z$. To get $\ln Z$ you must connect the target to a reference whose $Z$ is known: thermodynamic integration ($\ln Z_1 - \ln Z_0 = -\int_0^1\langle\partial_\lambda U_\lambda\rangle_\lambda\,d\lambda$, each average by a Langevin chain at fixed $\lambda$) or annealed importance sampling, which runs Langevin steps along the path and accumulates importance weights.

</details>

<details><summary>LG.11</summary>

(a) The SDE is linear, so Gaussians stay Gaussian. $\frac{d}{dt}\langle x\rangle = -\langle x\rangle$ gives $m_t$. By Itô, $\frac{d}{dt}\langle x^2\rangle = -2\langle x^2\rangle + 2$, so $\dot s = -2s + 2$ (the mean part cancels), giving $s_t$.
(b) $\dot{\mathrm{KL}} = \frac12\big(\dot s(1 - 1/s) + 2m\dot m\big) = \frac12\big(-2(s - 1)^2/s - 2m^2\big) = -\big((s-1)^2/s + m^2\big)$.
For the Fisher term, $\partial_x\ln(p/\pi) = -(x - m)/s + x$. Write $x = m + \sqrt s\,z$: it equals $m + z(\sqrt s - 1/\sqrt s)$, whose second moment is $m^2 + (s - 1)^2/s$. The two agree. (The simulation checks this numerically at $t = 0.1, 1, 3$.)

</details>

<details><summary>LG.12</summary>

Roots $\lambda = \frac12\big(-\gamma \pm \sqrt{\gamma^2 - 4}\big)$. For $\gamma < 2$ they are complex with real part $-\gamma/2$: rate $\gamma/2$, rising with friction. For $\gamma > 2$ the slower root is $-\frac12\big(\gamma - \sqrt{\gamma^2 - 4}\big) \approx -1/\gamma$: rate falling with friction. The best is critical damping, $\gamma = 2$, rate 1. As $\gamma \to \infty$ the rate $1/\gamma$ is exactly that of the overdamped equation $dx = -x/\gamma\,dt + \dots$: heavy friction makes the particle wade through treacle. This is why underdamped samplers with tuned $\gamma$ can beat overdamped ones.

</details>

<details><summary>LG.13</summary>

Since $\nabla\pi = -\pi\nabla U/kT$, integration by parts gives
$$\int fD\,\Delta g\,\pi = -D\int\nabla(f\pi)\cdot\nabla g = -D\int\pi\nabla f\cdot\nabla g + \frac{D}{kT}\int f\pi\,\nabla U\cdot\nabla g.$$
With $D/kT = 1/\gamma$ the last term cancels the drift part $\int f\big(-\frac1\gamma\nabla U\cdot\nabla g\big)\pi$, leaving $-D\int\nabla f\cdot\nabla g\,\pi$. That expression is symmetric in $f, g$, so $\mathcal L$ is self-adjoint in $L^2(\pi)$ (detailed balance). With $f = 1$: $\int\mathcal Lg\,\pi = 0$ for all $g$, which is stationarity of $\pi$. With $f = g$: $\langle g, \mathcal Lg\rangle_\pi = -D\int\lVert\nabla g\rVert^2\pi \le 0$, so no eigenvalue is positive, and $0$ belongs only to constants.

</details>

<details><summary>LG.14</summary>

```python
import numpy as np
rng = np.random.default_rng(0)
kT, eta, N, T = 0.25, 0.01, 2000, 300.0
x = -np.ones(N); ts, frac = [], []
for k in range(int(T / eta)):
    x += -4 * x * (x**2 - 1) * eta + np.sqrt(2 * kT * eta) * rng.standard_normal(N)
    if k % 100 == 0: ts.append(k * eta); frac.append((x > 0).mean())
kr = np.sqrt(32) / (2 * np.pi) * np.exp(-1 / kT)        # 0.0165
pred = 0.5 * (1 - np.exp(-2 * kr * np.array(ts)))
```
The two-state model predicts $0.14$ at $t = 10$, $0.31$ at $t = 30$, $0.48$ at $t = 100$ and $0.50$ by $t = 300$. With seed 0 the simulation gives $0.12$, $0.29$, $0.48$ and $0.48$: slightly behind early on, because the measured hop rate is about 10% below Kramers' (0.0149 against 0.0165 in `sims/langevin.py`). At $t = 300$ the gap from $0.50$ is sampling noise (about $\pm0.011$ for 2,000 particles). The rate gap is there because $\Delta U/kT = 4$ is only moderately large and Kramers is the leading term as $kT \to 0$.

</details>

<details><summary>LG.15</summary>

Bayes: $\nabla\ln p(\theta\mid x_{1:N}) = \nabla\ln p(\theta) + \sum_{i=1}^N\nabla\ln p(x_i\mid\theta)$ ($\nabla\ln p(x_{1:N})$ is zero). A uniformly random batch of size $n$ contains each $i$ with probability $n/N$, so $\mathbb E\big[\frac Nn\sum_{i\in\text{batch}}\nabla\ln p(x_i\mid\theta)\big] = \sum_{i=1}^N\nabla\ln p(x_i\mid\theta)$. With the full batch, $\Delta\theta = \frac\epsilon2\nabla\ln p(\theta\mid x) + N(0, \epsilon)$, which is ULA with $\eta = \epsilon/2$, since then $\sqrt{2\eta} = \sqrt\epsilon$.

</details>
