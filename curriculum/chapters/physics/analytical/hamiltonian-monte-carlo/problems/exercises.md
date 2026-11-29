# Exercises: Hamiltonian Monte Carlo

🟢 warm-up · 🟡 core · 🔴 stretch · 🟣 proof · 🔁 callback · 💻 code. Solutions at the bottom.

---

### HC.1 🟢 A mass matrix doesn't change the target
With kinetic energy $K(p) = \tfrac12 p^\top M^{-1}p$ for a positive-definite $M$, show that the $x$-marginal of $e^{-U(x) - K(p)}$ is still $\pi$, and say from which distribution the momentum must be refreshed.

### HC.2 🟢 One leapfrog step by hand
Take $U(x) = x^2/2$, $\varepsilon = 1$ and start at $(x, p) = (1, 0)$. Take one leapfrog step, compute $\Delta H$, and check it against $\Delta H = \tfrac\kappa2(p_0^2 - p_1^2)$ with $\kappa = \varepsilon^2/(4 - \varepsilon^2)$. What is the acceptance probability?

### HC.3 🟢 Paying for gradients
On the $\rho = 0.95$ Gaussian, random-walk Metropolis at its best step gives 29.3 effective samples per 1000 steps, and HMC with $\varepsilon = 0.2$, $L = 10$ gives 668 per 1000 iterations. If a gradient costs the same as a density evaluation, which is more efficient, and by how much?

### HC.4 🟡 An integrator that isn't reversible
Symplectic Euler kicks, then drifts: $p' = p - \varepsilon\nabla U(x)$, $x' = x + \varepsilon p'$. Show that it preserves volume. For $U = x^2/2$, $\varepsilon = 1$, start at $(1, 0)$, apply one step, flip the momentum, apply another step and flip again. Do you return to the start? What goes wrong if HMC uses this integrator with the usual acceptance rule?

### HC.5 🟣 Partial momentum refreshment
Instead of drawing a fresh momentum, Horowitz's variant sets $p \leftarrow \alpha p + \sqrt{1 - \alpha^2}\,\xi$ with $\xi \sim \mathcal N(0, I)$ and $0 \le \alpha < 1$. Show that this leaves $\mathcal N(0, I)$, and hence $e^{-H}$, invariant. Explain why the momentum flip in $K_2$, harmless in standard HMC, now matters, and what it does after a rejection.

### HC.6 🟣 MALA is one-step HMC
Prove Theorem 7 in full: with $L = 1$ and $h = \varepsilon^2/2$, the HMC proposal has the MALA proposal density, and $e^{-\Delta H}$ equals the Metropolis–Hastings ratio.

### HC.7 🟡 Tuning a correlated Gaussian
For the 2-D Gaussian with unit variances and correlation $0.95$, find the largest stable step, and the number of leapfrog steps at $\varepsilon = 0.4$ needed for a path length of a quarter of the slowest period. Then suppose you use the mass matrix $M = \Sigma^{-1}$. What do the stability limit and the quarter period become?

### HC.8 🟡 Reading the acceptance rate
Assume $\Delta H$ is Gaussian. At the optimal acceptance rate of $0.651$, what are the standard deviation and the mean of $\Delta H$?

### HC.9 🟡 Scaling up
On a standard Gaussian in $d = 1000$, $\varepsilon = 0.2$ and $L = 10$ give acceptance $0.885$. Estimate the step and the number of leapfrog steps that keep the same acceptance and the same path length in $d = 16{,}000$. How does the cost of one iteration change?

### HC.10 🟡 How much does jitter help?
On a 1-D standard Gaussian with exact dynamics, the lag-1 autocorrelation of $x$ given the path length $T$ is $\cos T$. If $T$ is drawn uniformly from $[1.8\pi, 2.2\pi]$, a 10% jitter around the worst resonance, what is the lag-1 autocorrelation? What does that say about jitter?

### HC.11 🔴 Why MALA scales as $d^{-1/6}$
For one leapfrog step on $U = x^2/2$ from $x \sim \mathcal N(0, 1)$, $p \sim \mathcal N(0, 1)$, show that $\mathbb E\Delta H = \varepsilon^6/32$. Deduce how the step of MALA must scale with $d$ on a standard Gaussian, and contrast this with longer HMC trajectories, whose $\mathbb E\Delta H$ per coordinate is of order $\varepsilon^4$.

### HC.12 🔴 Untangling the funnel
In Neal's funnel, $v \sim \mathcal N(0, 9)$ and $x_i \mid v \sim \mathcal N(0, e^v)$ for $i = 1, \dots, n$. Write $U(v, x)$. Then set $x_i = e^{v/2}\tilde x_i$ and show that $(v, \tilde x)$ has density $\mathcal N(0, 9)\times\mathcal N(0, I_n)$. Why does HMC on $(v, \tilde x)$ have no divergences, and why is the narrowest width of the original target about $e^{-4.5}$?

### HC.13 🔁 The energy barrier
The playground's two-mode target is an equal mixture of $\mathcal N(\pm2.5, 0.6^2)$. Estimate the barrier height $\Delta U = U(0) - U(2.5)$. A chain sitting at $x = 2.5$ gets a fresh momentum. What is the probability that its kinetic energy is enough to reach $x = 0$? (Use Hamiltonian energy conservation from <a href="/physics/analytical/hamiltonian/">Hamiltonian mechanics</a>.)

### HC.14 💻 Preconditioning
Write HMC in numpy. Run it on a 100-dimensional Gaussian with independent coordinates and standard deviations $\sigma_i = i/100$. Find the largest stable step and the number of steps needed to decorrelate $x_{100}$. Then use the diagonal mass matrix $M = \operatorname{diag}(1/\sigma_i^2)$ and repeat. Compare effective samples per gradient for the slowest coordinate.

---

## Solutions

<details><summary>HC.1</summary>

$e^{-U(x) - K(p)} = e^{-U(x)}\cdot e^{-\frac12p^\top M^{-1}p}$ factorises, so integrating out $p$ leaves $e^{-U}$. The $p$-factor is the $\mathcal N(0, M)$ density, so refresh with $p \sim \mathcal N(0, M)$, for example $p = M^{1/2}\xi$.

</details>

<details><summary>HC.2</summary>

$p_{1/2} = 0 - \tfrac12\cdot1 = -0.5$, $x_1 = 1 + 1\cdot(-0.5) = 0.5$, $p_1 = -0.5 - \tfrac12\cdot0.5 = -0.75$. Then $H_0 = 0.5$ and $H_1 = 0.125 + 0.28125 = 0.40625$, so $\Delta H = -0.09375$. The formula gives $\kappa = 1/3$ and $\tfrac16(0 - 0.5625) = -0.09375$. Since $\Delta H < 0$, the move is accepted with probability 1.

</details>

<details><summary>HC.3</summary>

HMC uses 10 gradients per iteration (plus one cached), so it gets $66.8$ effective samples per 1000 gradients against $29.3$ for RWM: about $2.3$ times more efficient. In higher dimensions the factor grows, since RWM's cost per independent sample grows like $d$ and HMC's like $d^{1/4}$.

</details>

<details><summary>HC.4</summary>

The kick and the drift are shears with unit Jacobian, so the composition preserves volume. From $(1, 0)$: $p' = -1$, $x' = 0$. Flip: $(0, 1)$. Step: $p'' = 1 - 0 = 1$, $x'' = 0 + 1 = 1$. Flip: $(1, -1) \ne (1, 0)$. So $F = R\circ\Phi$ is not an involution, the proof of Theorem 3 breaks, and $\min(1, e^{-\Delta H})$ no longer gives detailed balance. In general $R(KD)R = K^{-1}D^{-1}$, while $(KD)^{-1} = D^{-1}K^{-1}$. The chain then targets some other distribution. Leapfrog's palindromic order $KDK$ is what fixes this.

</details>

<details><summary>HC.5</summary>

If $p \sim \mathcal N(0, I)$ and $\xi \sim \mathcal N(0, I)$ independently, $\alpha p + \sqrt{1 - \alpha^2}\,\xi$ is Gaussian with mean 0 and covariance $\alpha^2 I + (1 - \alpha^2)I = I$. The update doesn't touch $x$, and $p$ is independent of $x$ under $e^{-H}$, so the joint is preserved. With $\alpha > 0$ the momentum is carried into the next iteration, so $K_2$ must be exactly the reversible kernel of Theorem 3, including the flip: accept $(x', -p')$, or stay at $(x, p)$. Implementations then flip the momentum once more, which also preserves $e^{-H}$. The net effect is that an accepted trajectory continues with $p'$, while a rejection leaves $-p$: the particle reverses direction. With $\alpha$ close to 1 this gives long, persistent motion, the discrete form of underdamped Langevin dynamics, but every rejection sends the particle back the way it came.

</details>

<details><summary>HC.6</summary>

See Theorem 7. With $h = \varepsilon^2/2$, $x' = x - h\nabla U(x) + \sqrt{2h}\,p$, so $x' \mid x \sim \mathcal N(x - h\nabla U(x), 2hI)$, MALA's proposal, with density $q(x' \mid x) \propto \exp(-|x' - x + h\nabla U(x)|^2/4h) = e^{-|p|^2/2}$. The final half kick gives $p' = p_{1/2} - \tfrac\varepsilon2\nabla U(x')$, so $x - x' + h\nabla U(x') = -\varepsilon p_{1/2} + \tfrac{\varepsilon^2}2\nabla U(x') = -\varepsilon p'$ and $q(x \mid x') \propto e^{-|p'|^2/2}$. The normalising constants are equal, so
$$\frac{\pi(x')\,q(x \mid x')}{\pi(x)\,q(x' \mid x)} = \frac{e^{-U(x') - |p'|^2/2}}{e^{-U(x) - |p|^2/2}} = e^{-\Delta H}.$$

</details>

<details><summary>HC.7</summary>

The covariance eigenvalues are $0.05$ and $1.95$, so $\sigma_{\min} = 0.224$ and $\sigma_{\max} = 1.396$. Stability needs $\varepsilon < 0.447$. A quarter of the slow period is $\tfrac\pi2\cdot1.396 = 2.19$, so at $\varepsilon = 0.4$ you need $L \ge 6$. With $M = \Sigma^{-1}$, the dynamics in $y = \Sigma^{-1/2}x$ is the standard Gaussian's: the stability limit becomes $\varepsilon < 2$ and the quarter period is $\pi/2$, so a couple of steps of size about 0.8 suffice. The ratio $\sigma_{\max}/\sigma_{\min} = 6.2$ is removed.

</details>

<details><summary>HC.8</summary>

Solve $2\Phi(-s/2) = 0.651$: $\Phi(-s/2) = 0.3255$, so $s/2 = 0.452$ and $s = 0.905$. By Proposition 6 the mean is $s^2/2 = 0.409$.

</details>

<details><summary>HC.9</summary>

Acceptance depends on $\sqrt d\,\varepsilon^2$, so $\varepsilon \propto d^{-1/4}$. The dimension grows 16-fold, so $\varepsilon$ halves to $0.1$ and $L$ doubles to 20 to keep $T = 2$. Each gradient costs about 16 times as much (it is $d$-dimensional), and there are twice as many, so an iteration costs about 32 times more, and the number of iterations per independent sample stays roughly the same.

</details>

<details><summary>HC.10</summary>

$\mathbb E\cos T = \frac{1}{0.4\pi}\int_{1.8\pi}^{2.2\pi}\cos t\,dt = \frac{\sin(2.2\pi) - \sin(1.8\pi)}{0.4\pi} = \frac{2\sin(0.2\pi)}{0.4\pi} = 0.935$. The chain is no longer exactly stuck, so jitter restores ergodicity, but it still mixes very slowly. Jitter fixes exact resonances; it doesn't fix a badly chosen path length.

</details>

<details><summary>HC.11</summary>

With $\omega = 1$, $c = 1 - \varepsilon^2/2$ and $s = 1 - \varepsilon^2/4$, Theorem 5 gives $p_1 = -\varepsilon s\,x + c\,p$ and $\Delta H = \tfrac\kappa2(p^2 - p_1^2)$. So $\mathbb E p_1^2 = \varepsilon^2s^2 + c^2$, and since $c^2 = 1 - \varepsilon^2 s$,
$$\mathbb E\Delta H = \tfrac\kappa2\big(1 - \varepsilon^2s^2 - c^2\big) = \tfrac\kappa2\,\varepsilon^2s(1 - s) = \frac{\varepsilon^2/4}{2s}\cdot\frac{\varepsilon^4 s}{4} = \frac{\varepsilon^6}{32}.$$
(A Monte Carlo check with $\varepsilon = 0.5$ gives $4.8\times10^{-4}$ against $\varepsilon^6/32 = 4.9\times10^{-4}$.) In $d$ dimensions the mean is $d\varepsilon^6/32$ and, by Theorem 4, the variance about twice that, so acceptance stays bounded iff $d\varepsilon^6 = O(1)$, that is $\varepsilon \propto d^{-1/6}$. For one step the $\varepsilon^4$ terms cancel, because $p$ has had no time to change much; over a longer trajectory $p_L$ decorrelates from $p_0$ and the cancellation is lost, which is why HMC's step scales as $d^{-1/4}$ instead. HMC still wins because each iteration moves a distance of order 1 rather than of order $\varepsilon$.

</details>

<details><summary>HC.12</summary>

$U(v, x) = \frac{v^2}{18} + \frac{e^{-v}}2|x|^2 + \frac n2 v$, the last term from the normalising constant $(2\pi e^v)^{-n/2}$. With $x = e^{v/2}\tilde x$, the Jacobian of $\tilde x \mapsto x$ at fixed $v$ is $e^{nv/2}$, so the density of $(v, \tilde x)$ is
$$\propto e^{-v^2/18}\,(e^v)^{-n/2}e^{-|\tilde x|^2/2}\,e^{nv/2} = e^{-v^2/18}e^{-|\tilde x|^2/2}.$$
That is a product of Gaussians with widths 3 and 1, so a single step of about 1 is stable everywhere and there are no divergences. In the original coordinates the width of $x_i$ is $e^{v/2}$, and with $v$ down to three standard deviations below 0, $v = -9$, that is $e^{-4.5} \approx 0.011$.

</details>

<details><summary>HC.13</summary>

At $x = 0$ both components contribute equally: $\pi(0) \propto e^{-2.5^2/(2\cdot0.36)} = e^{-8.68}$. At $x = 2.5$ only one does: $\pi(2.5) \propto \tfrac12$. So $\Delta U = 8.68 - \log 2 = 7.99$. Energy conservation means the trajectory reaches $x = 0$ only if $\tfrac12p^2 > 7.99$, that is $|p| > 4.0$, which has probability $2(1 - \Phi(4.0)) = 6.3\times10^{-5}$. On average the chain needs about 16,000 iterations to cross, and leapfrog error doesn't change this much.

</details>

<details><summary>HC.14</summary>

Stability is set by $\sigma_{\min} = 0.01$: $\varepsilon < 0.02$. Decorrelating $x_{100}$ (with $\sigma = 1$) needs a path of about $\pi/2$, so $L \approx 100$ steps at $\varepsilon = 0.015$: on the order of a hundred gradients per effective sample of $x_{100}$. With $M = \operatorname{diag}(1/\sigma_i^2)$ every coordinate has unit width in $y_i = x_i/\sigma_i$, so $\varepsilon \approx 1$ and $L \approx 2$ work, and the effective samples per gradient improve by a factor of about $50$, roughly $\sigma_{\max}/\sigma_{\min}$ divided by the change in $L$. Your exact numbers depend on jitter and on how you measure ESS.

</details>
