# Exercises: the Fokker–Planck equation

🟢 warm-up · 🟡 core · 🔴 stretch · 🟣 proof · 🔁 callback · 💻 code. Solutions at the bottom.

---

### FP.1 🟢 Write it down
Write the Fokker–Planck equation for (a) $dX = -X^3\,dt + dW$; (b) geometric Brownian motion $dS = \mu S\,dt + \sigma S\,dW$; (c) the 2D system $dX = -Y\,dt$, $dY = X\,dt + dW$.

### FP.2 🟢 Moments, and why they don't close
From the Fokker–Planck equation (or from the generator), derive $\frac{d}{dt}\mathbb E X$ and $\frac{d}{dt}\mathbb E X^2$ for OU, and solve them. Do the same for $dX = -X^3\,dt + dW$. Why can't you solve the second system?

### FP.3 🟢 A Laplace distribution
Find the stationary density of $dX = -\operatorname{sign}(X)\,dt + \sqrt{2T}\,dW$, that is, $U(x) = \lvert x\rvert$. What is its variance?

### FP.4 🟡 Heavy tails from multiplicative noise
Find the stationary density of $dX = -X\,dt + \sqrt{1 + X^2}\,dW$ with the zero-flux formula. Show it is a rescaled Student-$t$ with 3 degrees of freedom, that its variance is 1, and that $\mathbb E X^4 = \infty$. Check the variance against the moment equation for $\mathbb E X^2$.

### FP.5 🟡 The heat kernel
Verify directly that $p(x, t) = \mathcal N(ct, \sigma^2t)$ solves $\partial_tp = -c\,\partial_xp + \frac{\sigma^2}2\partial_x^2p$. Then use linearity to write the solution from an arbitrary $p_0$ as a convolution.

### FP.6 🟡 Which valley wins?
For the lab's tilted well $U = (x^2 - 1)^2 + 0.4x$ at $T = 0.25$, the minima are at $a = -1.0467$ and $c = 0.9456$, with a barrier at $b = 0.1010$. Estimate the ratio of stationary mass in the left valley to the right, first by $e^{(U(c) - U(a))/T}$ alone, then with the Laplace correction $\sqrt{U''(c)/U''(a)}$. The exact ratio, from the PDE, is $19.5$.

### FP.7 🔁 Detailed balance in a chain
A Markov chain on states $\{1, \dots, n\}$ with transition probabilities $P_{ij}$ satisfies detailed balance with respect to $\pi$ if $\pi_iP_{ij} = \pi_jP_{ji}$. Show that this implies $\pi$ is stationary. What is the analogue of "the flux between $i$ and $j$", and why does zero flux in the Fokker–Planck sense correspond to detailed balance? Use the finite-volume scheme of the simulation as the bridge.

### FP.8 🟣 Symmetry and a real spectrum
For overdamped Langevin dynamics on $\mathbb R$, with $\mathcal L^*p = \partial_x(T\pi\,\partial_x(p/\pi))$, prove that $\langle\mathcal L^*p, q\rangle_{1/\pi} = \langle p, \mathcal L^*q\rangle_{1/\pi}$, where $\langle p, q\rangle_{1/\pi} = \int pq/\pi$, and that $\langle\mathcal L^*p, p\rangle_{1/\pi} \le 0$. (Assume $p, q$ decay fast.) Conclude that all eigenvalues are real and $\le 0$, and that 0 has eigenfunction $\pi$.

### FP.9 🟣 The OU spectrum is $\{0, \theta, 2\theta, \dots\}$
For $dX = -\theta X\,dt + \sigma\,dW$, with $s^2 = \sigma^2/2\theta$ and $\pi = \mathcal N(0, s^2)$:
(a) show that for this reversible process $\mathcal L^*(\pi\varphi) = \pi\,\mathcal L\varphi$;
(b) show that $\varphi_n(x) = \operatorname{He}_n(x/s)$, the probabilists' Hermite polynomials (which satisfy $\operatorname{He}_n'' - y\operatorname{He}_n' = -n\operatorname{He}_n$), satisfy $\mathcal L\varphi_n = -n\theta\varphi_n$.
Conclude that $\pi\varphi_n$ are eigenfunctions of the Fokker–Planck operator with decay rates $n\theta$, which is what the simulation found: $0, 1.0000, 1.9999, 2.9999$.

### FP.10 🟣 A stationary reversible process reversed is itself
Using Theorem 6, write the reverse-time SDE for OU started from its stationary law. Show it is again $dY = -\theta Y\,ds + \sigma\,d\bar W$. Then take OU started from $\mathcal N(m_0, v_0)$ and compute the reverse drift explicitly. Show it is linear in $y$, with coefficients depending on $s$.

### FP.11 🟡 When to trust Kramers
For $U = (x^2 - 1)^2$, evaluate Kramers' rate at $T = 0.1$, $0.25$ and $0.5$, and convert each to an expected crossing time. The exact rate at $T = 0.25$ is $0.0149$. At which temperature would you not trust the formula, and why? How long would you have to run a sampler at $T = 0.1$ before you expect a single crossing?

### FP.12 🔴 The probability-flow ODE for OU, solved
For OU from $\mathcal N(m_0, v_0)$, $p_t = \mathcal N(m_t, v_t)$. Write the probability-flow field $v(x, t) = -\theta x + \frac{\sigma^2}2\cdot\frac{x - m_t}{v_t}$. Show that the flow map is $x_0 \mapsto m_t + \sqrt{v_t/v_0}\,(x_0 - m_0)$: the ODE just shifts and rescales. Why does the flow never cross itself? What happens as $t \to \infty$?

### FP.13 🔴 Underdamped Langevin
For $dX = V\,dt$, $dV = -U'(X)\,dt - \gamma V\,dt + \sqrt{2\gamma T}\,dW$, write the Fokker–Planck (Kramers) equation for $p(x, v, t)$. Show that $\pi \propto e^{-(U(x) + v^2/2)/T}$ is stationary. Show also that the flux does *not* vanish: probability circulates in phase space. Which part of the dynamics is reversible, and which is not?

### FP.14 💻 Tilted well, exactly and by Kramers
Adapt the simulation's finite-volume solver to $U = (x^2 - 1)^2 + 0.4x$ at $T = 0.25$ on $[-2.2, 2.2]$ with 881 cells. Report:
(a) the fraction of stationary mass in $x < 0$;
(b) the slowest nonzero decay rate;
(c) Kramers' rates $k_L$ (left to right) and $k_R$ (right to left), and their sum, which the two-state model says is the relaxation rate.

---

## Solutions

**FP.1** (a) $\partial_tp = \partial_x(x^3p) + \frac12\partial_x^2p$. (b) $\partial_tp = -\partial_s(\mu sp) + \frac{\sigma^2}2\partial_s^2(s^2p)$. (c) $\partial_tp = \partial_x(yp) - \partial_y(xp) + \frac12\partial_y^2p$; the noise acts on $y$ only, so only $\partial_y^2$ appears.

**FP.2** For OU, $\frac{d}{dt}\mathbb E\varphi = \mathbb E[-\theta X\varphi' + \frac{\sigma^2}2\varphi'']$. With $\varphi = x$: $\dot m = -\theta m$. With $\varphi = x^2$: $\frac{d}{dt}\mathbb E X^2 = -2\theta\mathbb E X^2 + \sigma^2$. Both close and solve to the formulas of worked example (a). For $-X^3$: $\frac{d}{dt}\mathbb E X = -\mathbb E X^3$ and $\frac{d}{dt}\mathbb E X^2 = -2\mathbb E X^4 + 1$. Each equation brings in a higher moment, so the hierarchy never closes. Nonlinear drift makes moment equations useless without a closure approximation, and that is why you solve for the density instead.

**FP.3** $\pi \propto e^{-\lvert x\rvert/T}$, the Laplace density $\frac1{2T}e^{-\lvert x\rvert/T}$, with variance $2T^2$.

**FP.4** $g^2 = 1 + x^2$, and $\int\frac{2f}{g^2} = \int\frac{-2x}{1 + x^2} = -\log(1 + x^2)$. So $\pi \propto (1 + x^2)^{-1}(1 + x^2)^{-1} = (1 + x^2)^{-2}$. With $y = \sqrt3x$ this is $(1 + y^2/3)^{-2}$, the Student-$t_3$ density, so $X = Y/\sqrt3$ with $Y \sim t_3$. Then $\operatorname{Var}X = \frac13\cdot\frac{3}{3 - 2} = 1$, and $\mathbb E X^4 = \infty$ because $\pi \sim x^{-4}$. Moment check: $\frac{d}{dt}\mathbb E X^2 = \mathbb E[-2X^2 + (1 + X^2)] = 1 - \mathbb E X^2$, whose fixed point is 1. Gaussian-looking dynamics with state-dependent noise produce power-law tails.

**FP.5** Write $p = (2\pi\sigma^2t)^{-1/2}e^{-u^2/(2\sigma^2t)}$ with $u = x - ct$. Then $\partial_tp = p\,(-\frac1{2t} + \frac{u^2}{2\sigma^2t^2} + \frac{cu}{\sigma^2t})$, $-c\,\partial_xp = p\frac{cu}{\sigma^2t}$, and $\frac{\sigma^2}2\partial_x^2p = p\,(\frac{u^2}{2\sigma^2t^2} - \frac1{2t})$. The two sides agree. By linearity and translation invariance, $p_t = p_0 * \mathcal N(ct, \sigma^2t)$.

**FP.6** $U(a) = -0.4095$ and $U(c) = 0.3895$, so $e^{0.799/0.25} = e^{3.196} = 24.4$. With $U''(x) = 12x^2 - 4$: $U''(a) = 9.147$ and $U''(c) = 6.730$, so the correction is $\sqrt{6.730/9.147} = 0.858$, giving $20.9$. The exact ratio is $19.5$. The remaining gap comes from the valleys being anharmonic at this temperature. A tilt of $0.4$ makes one valley about twenty times more likely.

**FP.7** $\sum_i\pi_iP_{ij} = \sum_i\pi_jP_{ji} = \pi_j$, so $\pi$ is stationary. The net flow from $i$ to $j$ in the stationary state is $\pi_iP_{ij} - \pi_jP_{ji}$, and detailed balance says every one of these vanishes, not just their sum at each state. The simulation's scheme is exactly such a chain in continuous time. The rate from cell $i$ to cell $i + 1$ is $c_{i}/\pi_i$, with $c_i = T\sqrt{\pi_i\pi_{i+1}}/\Delta x^2$, so $\pi_i\cdot c_i/\pi_i = \pi_{i+1}\cdot c_i/\pi_{i+1}$: discrete detailed balance. As $\Delta x \to 0$ the net face flux becomes the continuous flux $J$.

**FP.8** Integrate by parts, with boundary terms vanishing:
$\int\partial_x(T\pi\,\partial_x\frac p\pi)\,\frac q\pi = -T\int\pi\,\partial_x\frac p\pi\,\partial_x\frac q\pi$.
This is symmetric in $p$ and $q$. With $q = p$ it is $-T\int\pi\,(\partial_x\frac p\pi)^2 \le 0$. A symmetric operator that is nonpositive in an inner product has real, nonpositive eigenvalues. Equality holds only if $p/\pi$ is constant, so the zero eigenvalue is simple with eigenfunction $\pi$. This is the continuous version of the symmetrisation the simulation uses: $D^{-1/2}AD^{1/2}$ is symmetric.

**FP.9** (a) For overdamped Langevin with $U = \theta x^2/2$ and $T = \sigma^2/2$: $\mathcal L^*(\pi\varphi) = \partial_x(T\pi\varphi') = T\pi\varphi'' + T\pi'\varphi' = \pi(T\varphi'' - U'\varphi') = \pi\,\mathcal L\varphi$, using $\pi' = -U'\pi/T$.
(b) $\mathcal L\varphi = -\theta x\varphi' + \frac{\sigma^2}2\varphi''$. Put $y = x/s$, so $\frac{d}{dx} = \frac1s\frac{d}{dy}$ and $\frac{\sigma^2}{2s^2} = \theta$. Then $\mathcal L\varphi = \theta(\varphi_{yy} - y\varphi_y)$, and the Hermite equation gives $\mathcal L\operatorname{He}_n(x/s) = -n\theta\operatorname{He}_n(x/s)$.
So $\mathcal L^*(\pi\varphi_n) = -n\theta\,\pi\varphi_n$. The densities decay along modes at rates $n\theta$, and completeness of Hermite polynomials in $L^2(\pi)$ says there are no others.

**FP.10** At stationarity $\nabla\log p_t = \nabla\log\pi = -x/s^2 = -2\theta x/\sigma^2$, so the reverse drift is $-(-\theta y) + \sigma^2(-2\theta y/\sigma^2) = \theta y - 2\theta y = -\theta y$. The reversed process is OU again: stationary OU is reversible. From $\mathcal N(m_0, v_0)$, the reverse drift at forward time $t = T - s$ is $\theta y - \sigma^2(y - m_t)/v_t$. It is linear in $y$, and the coefficient $\theta - \sigma^2/v_t$ is negative whenever $v_t < \sigma^2/\theta$. That always holds when $v_t$ is below its stationary value $\sigma^2/2\theta$, so in that regime the reverse process pulls samples toward $m_t$.

**FP.11** $k = 0.9003\,e^{-1/T}$. At $T = 0.1$: $4.09\times10^{-5}$, so a crossing time of about $24{,}500$. At $T = 0.25$: $0.0165$, time about 61 (exact rate $0.0149$, 11% off). At $T = 0.5$: $0.122$, time about 8. At $T = 0.5$ the barrier is only $2T$, so particles are not trapped long enough for the quasi-stationary picture to hold. The formula is an asymptotic statement as $\Delta U/T \to \infty$, and its relative error is $O(T/\Delta U)$. At $T = 0.1$ you need on the order of $25{,}000$ time units, which is $2.5$ million steps at $h = 0.01$, to see one crossing.

**FP.12** Differentiate $x_t = m_t + \sqrt{v_t/v_0}\,(x_0 - m_0)$: $\dot x_t = \dot m_t + \frac{\dot v_t}{2v_t}(x_t - m_t)$. With $\dot m = -\theta m$ and $\dot v = -2\theta v + \sigma^2$, this is $-\theta m_t - \theta(x_t - m_t) + \frac{\sigma^2}{2v_t}(x_t - m_t) = v(x_t, t)$. So the formula is the flow. It is increasing in $x_0$, so trajectories keep their order and never cross. As $t \to \infty$ every point goes to $\sqrt{v_\infty/v_0}\,(x_0 - m_0)$, a fixed affine image of its start. That is a deterministic map from $\mathcal N(m_0, v_0)$ onto the stationary law, which is exactly what a normalising flow needs.

**FP.13** $\partial_tp = -v\,\partial_xp + U'(x)\,\partial_vp + \gamma\,\partial_v(vp) + \gamma T\,\partial_v^2p$. With $\pi = e^{-(U + v^2/2)/T}$, the transport part gives $-v\partial_x\pi + U'\partial_v\pi = \pi(vU'/T - U'v/T) = 0$. The friction and noise part gives $\gamma\partial_v(v\pi + T\partial_v\pi) = \gamma\partial_v(v\pi - v\pi) = 0$. So $\pi$ is stationary. The flux of the transport part is $(v\pi, -U'\pi)$, which is not zero: probability flows around the level sets of the energy, along Hamiltonian orbits. Friction and noise in $v$ are the reversible (detailed-balance) part. Hamiltonian transport is the non-reversible part: it is reversible only after flipping the sign of $v$.

**FP.14** One run:

```
mass in x < 0 = 0.9513   (ratio 19.54)
slowest nonzero decay rate = 0.06114
critical points a = -1.04668, b = 0.10103, c = 0.94565
Kramers k_L = 0.003113, k_R = 0.065248, k_L + k_R = 0.06836
```

The two-state model with Kramers' rates is 12% fast, as in the symmetric well. The ratio $k_R/k_L = 20.96$ equals the Laplace estimate of the mass ratio, as it must: detailed balance for the two-state chain is $n_Lk_L = n_Rk_R$.
