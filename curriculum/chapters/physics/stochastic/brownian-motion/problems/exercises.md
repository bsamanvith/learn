# Exercises: Brownian motion and Einstein's relation

🟢 warm-up · 🟡 core · 🔴 stretch · 🟣 proof · 🔁 callback · 💻 code. Solutions at the bottom.

---

### BM.1 🟢 How far in a minute
A bead of radius 1 μm in water at 20 °C. Find $D$ and the rms distance it moves along one axis in one minute.

### BM.2 🟢 Honey
The same bead in honey ($\eta \approx 10$ Pa·s). How long does it take to wander 1 μm?

### BM.3 🟢 Read a log–log plot
A measured MSD curve has slope 2 below $10^{-6}$ s and slope 1 above $10^{-5}$ s, with $\langle x^2\rangle = 2\times10^{-14}$ m² at $t = 1$ ms. Estimate $D$ and $\tau$.

### BM.4 🟡 Einstein's argument with osmotic pressure
Einstein's original argument used osmotic pressure. Grains at density $n$ exert osmotic pressure $p = nkT$ (van 't Hoff). In a column under a force $F$ per grain, force balance on a slab is $\partial_xp = -nF$. Combine with "drift flux $nF/\gamma$ balances diffusion flux $D\partial_xn$" to get $D = kT/\gamma$.

### BM.5 🟡 The ballistic limit
Expand $2D(t - \tau(1 - e^{-t/\tau}))$ to order $t^3$ and interpret each term.

### BM.6 🟡 Rotational diffusion
A sphere's rotational friction is $8\pi\eta a^3$. Write the rotational diffusion coefficient $D_r$ and the time for a 1 μm bead's orientation to randomise ($\langle\theta^2\rangle \sim 1$). Why do bacteria much smaller than this struggle to swim in a straight line?

### BM.7 🟡 Sedimentation length
Silica spheres ($\rho = 2000$ kg/m³) in water. For what radius is the sedimentation scale height $kT/m_{\rm eff}g$ equal to the radius itself? What happens to much bigger particles?

### BM.8 🔁 Equipartition from the OU process
(From [the Boltzmann distribution](/physics/thermal/boltzmann-distribution/).) In the OU model $\langle x^2\rangle \to (kT/m)t^2$ at short times. Show this is exactly equipartition, $\langle\frac12mv^2\rangle = \frac12kT$.

### BM.9 🔁 Brownian motion from a random walk
(From [random walks](/physics/stochastic/random-walks/).) A grain takes independent steps of length $\ell$ in random directions in 3-D, one per time $\tau$. Show $D = \ell^2/6\tau$, and use $\tau = m/\gamma$, $\ell = \sqrt{kT/m}\,\tau$ to estimate $D$. Compare with $kT/\gamma$.

### BM.10 🔴 Perrin's error budget
Perrin measured grains of radius $a = 0.212\,\mu$m (±3%), $\eta$ to ±1%, $T$ exactly, and used about 1,500 displacements. Estimate the relative error in $N_A$ from each source and the total.

### BM.11 🔴 Diffusion in a harmonic trap
An overdamped bead in an optical trap of stiffness $\kappa$ obeys $\gamma\,dx = -\kappa x\,dt + \sqrt{2\gamma kT}\,dW$. Find $\langle x(t)^2\rangle$ from $x(0) = 0$ and its limit. How does this calibrate the trap?

### BM.12 🟣 Quadratic variation
Prove that for the dyadic partitions $t_j = jt/2^k$, $\sum_j(W_{t_{j+1}} - W_{t_j})^2 \to t$ almost surely (not just in $L^2$). (Use Chebyshev and Borel–Cantelli.)

### BM.13 🟣 Time inversion
Show that $B_t = tW_{1/t}$ (with $B_0 = 0$) has the same finite-dimensional distributions as $W$: Gaussian, mean 0, covariance $\min(s, t)$. Deduce that $W_t/t \to 0$ as $t \to \infty$ is equivalent to the continuity of $B$ at 0.

### BM.14 💻 Estimate $D$ from a trajectory
Simulate an OU velocity process with $\tau = 1$, $kT/m = 1$, sampled at $\Delta t = 0.01$ for $10^5$ steps. Estimate $D$ (a) from the MSD at lag 50, (b) from the Green–Kubo integral of the measured velocity autocorrelation. Which is noisier, and why?

---

## Solutions

<details><summary>BM.1</summary>

$\gamma = 6\pi(1.0\times10^{-3})(10^{-6}) = 1.89\times10^{-8}$ kg/s; $D = 4.05\times10^{-21}/1.89\times10^{-8} = 2.14\times10^{-13}$ m²/s $= 0.214\ \mu$m²/s. In 60 s: $\sqrt{2Dt} = \sqrt{2\times0.214\times60} = 5.1\ \mu$m.

</details>

<details><summary>BM.2</summary>

$\eta$ is $10^4$ times bigger, so $D = 2.1\times10^{-17}$ m²/s. Time for $\langle x^2\rangle = 1\ \mu$m² along one axis: $t = x^2/2D = 10^{-12}/(4.3\times10^{-17}) \approx 2.3\times10^4$ s, about 6.5 hours. In honey, Brownian motion is still there; you just need patience.

</details>

<details><summary>BM.3</summary>

At 1 ms the motion is diffusive (slope 1), so $D \approx \langle x^2\rangle/2t = 2\times10^{-14}/(2\times10^{-3}) = 10^{-11}$ m²/s. The crossover between slopes 2 and 1 lies between $10^{-6}$ and $10^{-5}$ s; the asymptotes cross at $2\tau$, so $\tau$ is a few microseconds, which needs a heavy particle or a low-viscosity fluid (a bead in air, say).

</details>

<details><summary>BM.4</summary>

$\partial_xp = kT\,\partial_xn = -nF$ gives $\partial_xn = -nF/kT$ (the Boltzmann profile). Zero net flux: $nF/\gamma = -D\,\partial_xn = DnF/kT$, so $D = kT/\gamma$. Einstein's point was that a suspension of grains is a dilute "gas" with its own osmotic pressure $nkT$; once you accept that, the rest is force balance.

</details>

<details><summary>BM.5</summary>

$t - \tau(1 - e^{-t/\tau}) = t - \tau\big(\frac t\tau - \frac{t^2}{2\tau^2} + \frac{t^3}{6\tau^3} - \dots\big) = \frac{t^2}{2\tau} - \frac{t^3}{6\tau^2} + \dots$. Times $2D = 2kT\tau/m$: $\langle x^2\rangle = \frac{kT}{m}t^2 - \frac{kT}{3m\tau}t^3 + \dots$. The first term is free flight at the thermal speed; the second is the first effect of friction, which starts bending the velocity after a time of order $\tau$.

</details>

<details><summary>BM.6</summary>

$D_r = kT/8\pi\eta a^3$. For $a = 0.5\ \mu$m in water, $D_r = 4.05\times10^{-21}/(8\pi\times10^{-3}\times1.25\times10^{-19}) = 1.3$ rad²/s, and with $\langle\theta^2\rangle = 2D_rt$ per axis the orientation randomises in about a second. $D_r \propto a^{-3}$, so a bacterium of radius 0.5 μm forgets its direction in about a second, and anything ten times smaller in a millisecond. Bacteria swim at about 20 μm/s, so they get only tens of microns in a straight line before Brownian rotation turns them; this is one reason *E. coli* uses "run and tumble" rather than steering.

</details>

<details><summary>BM.7</summary>

$m_{\rm eff} = \frac43\pi a^3\Delta\rho$ with $\Delta\rho = 1000$ kg/m³. Set $kT/(m_{\rm eff}g) = a$: $a^4 = 3kT/(4\pi\Delta\rho g) = 3\times4.05\times10^{-21}/(4\pi\times1000\times9.81) = 9.9\times10^{-26}$ m⁴, so $a \approx 0.56\ \mu$m. Much bigger particles have scale heights far below their size: they simply sit on the bottom. Colloids are, roughly, the particles small enough for Brownian motion to keep them suspended.

</details>

<details><summary>BM.8</summary>

For $t \ll \tau$ the velocity hasn't changed, so $x(t) \approx v(0)t$ and $\langle x^2\rangle \approx \langle v^2\rangle t^2$. The formula says this is $(kT/m)t^2$, so $\langle v^2\rangle = kT/m$, i.e. $\langle\frac12mv^2\rangle = \frac12kT$. The OU noise amplitude $\sqrt{2\gamma kT}$ was chosen to make this true; that choice is the fluctuation–dissipation relation.

</details>

<details><summary>BM.9</summary>

Each step has $\langle\ell_x^2\rangle = \ell^2/3$, so after $n = t/\tau$ steps $\langle x^2\rangle = t\ell^2/3\tau = 2Dt$ with $D = \ell^2/6\tau$. With $\ell = \sqrt{kT/m}\,\tau$: $D = \frac{kT\tau}{6m} = \frac{kT}{6\gamma}$. The order of magnitude and the scaling are right, but the factor is off by 6 because real velocity doesn't reset to a random direction after exactly $\tau$; it decays exponentially, and the Green–Kubo integral gives exactly $kT/\gamma$ (Theorem 2). Crude random-walk models get exponents right and prefactors wrong.

</details>

<details><summary>BM.10</summary>

$N_A \propto 1/(\eta aD)$. Radius: 3%. Viscosity: 1%. Counting: $\sqrt{2/1500} = 3.7\%$. Independent errors add in quadrature: $\sqrt{9 + 1 + 13.3} \approx 4.8\%$. Perrin's values were about 15–20% high, more than this budget, which suggests a systematic error; the most likely culprit was the radius, measured by sedimentation velocity and by counting grains in chains, both of which can be biased.

</details>

<details><summary>BM.11</summary>

This is an OU process for $x$ with rate $\kappa/\gamma$. From $x(0) = 0$: $\langle x(t)^2\rangle = \frac{kT}{\kappa}(1 - e^{-2\kappa t/\gamma})$. Short times: $2(kT/\gamma)t = 2Dt$, free diffusion. Long times: $kT/\kappa$, which is equipartition for the spring, $\langle\frac12\kappa x^2\rangle = \frac12kT$. Experimenters calibrate optical tweezers exactly this way: measure the bead's position variance and set $\kappa = kT/\langle x^2\rangle$ (the "equipartition method"), or fit the relaxation rate $\kappa/\gamma$ in the power spectrum.

</details>

<details><summary>BM.12</summary>

Let $Q_k = \sum_j(\Delta_jW)^2$ over the $2^k$ dyadic intervals. Then $\mathbb EQ_k = t$ and $\operatorname{Var}Q_k = 2^k\cdot2(t/2^k)^2 = 2t^2/2^k$. By Chebyshev, $P(|Q_k - t| > \varepsilon) \le 2t^2/(2^k\varepsilon^2)$, which is summable in $k$. By Borel–Cantelli, only finitely many $k$ have $|Q_k - t| > \varepsilon$, almost surely. Taking $\varepsilon = 1/m$ for each $m$ (countably many), $Q_k \to t$ almost surely.

</details>

<details><summary>BM.13</summary>

Each $B_t$ is a linear function of the Gaussian process $W$, so $(B_{t_1}, \dots, B_{t_k})$ is jointly Gaussian with mean 0. For $s \le t$: $\operatorname{Cov}(B_s, B_t) = st\min(1/s, 1/t) = st\cdot\frac1t = s = \min(s, t)$. So $B$ has the finite-dimensional distributions of a Brownian motion, and is continuous for $t > 0$. Continuity of $B$ at 0 is the statement $tW_{1/t} \to 0$ as $t \to 0$, i.e. $W_u/u \to 0$ as $u \to \infty$: the strong law of large numbers for Brownian motion. (It holds, since $W_n/n \to 0$ by the SLLN for the i.i.d. increments, and the fluctuations between integers are controlled.)

</details>

<details><summary>BM.14</summary>

```python
import numpy as np
rng = np.random.default_rng(0)
dt, n = 0.01, 10**5
a = np.exp(-dt); v = np.empty(n); v[0] = rng.normal()
for i in range(1, n): v[i] = a * v[i-1] + np.sqrt(1 - a*a) * rng.normal()
x = np.cumsum(v) * dt
lag = 50 * 100  # lag of 50 time units = 5000 samples
msd = np.mean((x[lag:] - x[:-lag])**2); print("MSD:", msd / (2 * (50 - 1)))   # minus tau offset
C = [np.mean(v[:n-k] * v[k:]) for k in range(0, 2000)]
print("Green-Kubo:", np.sum(C) * dt)
```

Both should give about 1 ($D = kT\tau/m = 1$). Green–Kubo is usually noisier: the autocorrelation estimate at large lags is pure noise with variance $\sim 1/n$ per lag, and integrating hundreds of noisy lags accumulates it, while the MSD estimator averages it out. Choosing where to cut off the integral is a bias–variance trade-off; practical molecular-dynamics codes often prefer the MSD.

</details>
