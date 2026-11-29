# Exercises: Oscillators

🟢 warm-up · 🟡 core · 🔴 stretch · 🟣 proof · 🔁 callback · 💻 code. Solutions at the bottom.

---

### OS.1 🟢 Springs in series and in parallel
Two identical springs of stiffness $k$ hold a mass $m$, first side by side (parallel) and then end to end (series). Find the effective stiffness in each case and the ratio of the two frequencies.

### OS.2 🟢 Peak speed and acceleration
A mass oscillates with amplitude 5 cm at 2 Hz. Find its greatest speed and greatest acceleration, and where each occurs.

### OS.3 🟢 Period from the sag
A mass hung on a spring stretches it by 5 cm at rest. What is its period of vertical oscillation? (You don't need the mass.)

### OS.4 🟡 The logarithmic decrement
Successive peaks of a freely ringing oscillator have heights 1.00 and 0.80. Find $\zeta$ and $Q$.

### OS.5 🟡 Tuning a suspension
A 1200 kg car sinks 3 cm when it's lowered onto its springs. Find its bounce frequency. What total damping coefficient makes the suspension critically damped?

### OS.6 🟡 Half-power width
For small $\zeta$, show that the steady-state energy $\propto|\chi(\Omega)|^2$ falls to half its peak at $\Omega \approx \omega(1 \pm \zeta)$, so the full width is $2\zeta\omega = \omega/Q$.

### OS.7 🟡 Unequal masses
A mass $m$ is attached to a wall by a spring $k$ and to a second mass $2m$ by another spring $k$; the second mass is attached to a far wall by a third spring $k$. Find the normal-mode frequencies.

### OS.8 🔁 Isochronism from the energy integral
(From [energy and momentum](/physics/mechanics/energy-and-momentum/).) Use $T(E) = 2\int_a^b\frac{dx}{\sqrt{2(E - U)/m}}$ with $U = \frac12kx^2$ to show $T = 2\pi\sqrt{m/k}$ for every $E$.

### OS.9 🔁 The heavy-ball matrix
(From [eigenvectors](/math/linalg/eigenvectors/).) Find the eigenvalues of $T = \begin{pmatrix}1 + \beta - \eta\lambda & -\beta\\ 1 & 0\end{pmatrix}$. Check that $\beta = 0$ gives gradient descent's factor $1 - \eta\lambda$ (plus a zero eigenvalue), and find the range of $\eta\lambda$ for which the heavy ball is stable.

### OS.10 🔴 Driving an undamped oscillator at resonance
Solve $\ddot x + \omega^2x = (F_0/m)\cos\omega t$ from rest at $x = 0$. Show that $x = \frac{F_0}{2m\omega}t\sin\omega t$, and explain why the amplitude grows without bound.

### OS.11 🔴 Power absorbed
Show that the average power delivered by the drive in the steady state is $\langle P\rangle = \frac{F_0^2}{2m}\cdot\frac{2\zeta\omega\Omega^2}{(\omega^2 - \Omega^2)^2 + (2\zeta\omega\Omega)^2}$, that it is maximised exactly at $\Omega = \omega$, and that the maximum is $F_0^2/2\gamma$.

### OS.12 🟣 Modes are orthogonal
Let $K, M$ be symmetric, $M$ positive definite, with $K\vec v_i = \lambda_iM\vec v_i$ and $K\vec v_j = \lambda_jM\vec v_j$, $\lambda_i \ne \lambda_j$. Prove $\vec v_i^\top M\vec v_j = 0$ and $\vec v_i^\top K\vec v_j = 0$, without using the spectral theorem.

### OS.13 🟣 The best step for gradient descent
On a quadratic with Hessian eigenvalues in $[\mu, L]$, prove that $\min_\eta\max_{\lambda\in[\mu, L]}|1 - \eta\lambda| = \frac{\kappa - 1}{\kappa + 1}$, attained at $\eta = 2/(\mu + L)$.

### OS.14 💻 Measure the heavy ball's rate
For $\mu = 1$, $L = 100$, run the heavy ball with Polyak's parameters on $f = \frac12(\mu x^2 + Ly^2)$ from $(1, 1)$ for 200 steps. Plot $\log_{10}|x_k|$ against $k$ and fit the slope. Compare with $\log_{10}\frac{\sqrt\kappa - 1}{\sqrt\kappa + 1}$, and explain the gap using the Jordan form of $T$ at $\lambda = \mu$.

---

## Solutions

<details><summary>OS.1</summary>

Parallel: both springs stretch by $x$, so the force is $2kx$: $k_{\rm eff} = 2k$. Series: the same tension $F$ stretches each by $F/k$, total $2F/k$: $k_{\rm eff} = k/2$. The frequency ratio is $\sqrt{2k/(k/2)} = 2$.

</details>

<details><summary>OS.2</summary>

$\omega = 2\pi(2) = 12.57$ rad/s. $v_{\max} = A\omega = 0.628$ m/s, at the centre. $a_{\max} = A\omega^2 = 7.90$ m/s², at the ends, where the spring force is largest.

</details>

<details><summary>OS.3</summary>

At rest $k\Delta x = mg$, so $k/m = g/\Delta x$ and $T = 2\pi\sqrt{\Delta x/g} = 2\pi\sqrt{0.05/9.81} = 0.449$ s. Gravity only shifts the equilibrium; it doesn't change the frequency.

</details>

<details><summary>OS.4</summary>

The ratio of successive peaks is $e^{-2\pi\zeta/\sqrt{1 - \zeta^2}}$. With $\delta = \ln(1.00/0.80) = 0.2231$, $\zeta = \delta/\sqrt{4\pi^2 + \delta^2} = 0.0355$ and $Q = 1/2\zeta = 14.1$.

</details>

<details><summary>OS.5</summary>

As in OS.3, $\omega = \sqrt{g/0.03} = 18.1$ rad/s, or 2.88 Hz. Critical damping: $\gamma = 2\sqrt{km} = 2m\omega = 2 \times 1200 \times 18.08 = 4.34\times10^4$ kg/s in total, shared among the four dampers. Real cars run at $\zeta \approx 0.2$–$0.4$, which is softer and a little bouncy.

</details>

<details><summary>OS.6</summary>

$|\chi|^{-2} = (\omega^2 - \Omega^2)^2 + 4\zeta^2\omega^2\Omega^2$. Near $\Omega = \omega$ write $\Omega = \omega + \epsilon$: $\omega^2 - \Omega^2 \approx -2\omega\epsilon$ and $4\zeta^2\omega^2\Omega^2 \approx 4\zeta^2\omega^4$. So $|\chi|^{-2} \approx 4\omega^2(\epsilon^2 + \zeta^2\omega^2)$, a Lorentzian. It doubles (half the energy) when $\epsilon^2 = \zeta^2\omega^2$, at $\epsilon = \pm\zeta\omega$. Full width $2\zeta\omega = \omega/Q$.

</details>

<details><summary>OS.7</summary>

With $x_1, x_2$ the displacements, $m\ddot x_1 = -kx_1 + k(x_2 - x_1)$ and $2m\ddot x_2 = -k(x_2 - x_1) - kx_2$. So $K = k\begin{pmatrix}2 & -1\\ -1 & 2\end{pmatrix}$ and $M = m\begin{pmatrix}1 & 0\\ 0 & 2\end{pmatrix}$. $\det(K - \omega^2M) = 0$ gives, with $u = \omega^2m/k$, $(2 - u)(2 - 2u) - 1 = 2u^2 - 6u + 3 = 0$, so $u = (3 \pm\sqrt3)/2$. That is $\omega = 0.796\sqrt{k/m}$ and $1.538\sqrt{k/m}$.

</details>

<details><summary>OS.8</summary>

Turning points $\pm A$ with $E = \frac12kA^2$: $T = 2\int_{-A}^A\frac{dx}{\sqrt{(k/m)(A^2 - x^2)}} = 2\sqrt{m/k}\,\big[\arcsin(x/A)\big]_{-A}^A = 2\pi\sqrt{m/k}$, with $A$ cancelling. The harmonic well is the only one with no energy dependence (exercise EM.10).

</details>

<details><summary>OS.9</summary>

$\det(T - rI) = r^2 - (1 + \beta - \eta\lambda)r + \beta$, so $r = \frac12\big(b \pm\sqrt{b^2 - 4\beta}\big)$ with $b = 1 + \beta - \eta\lambda$. At $\beta = 0$: $r = 1 - \eta\lambda$ or $0$. Stability needs both roots inside the unit disk. By the Jury (Schur–Cohn) conditions for $r^2 - br + \beta$, that means $|\beta| < 1$ and $|b| < 1 + \beta$, that is $0 < \eta\lambda < 2(1 + \beta)$. Momentum doubles, at best, the largest stable step.

</details>

<details><summary>OS.10</summary>

Try $x = Ct\sin\omega t$: $\dot x = C\sin\omega t + C\omega t\cos\omega t$, $\ddot x = 2C\omega\cos\omega t - C\omega^2t\sin\omega t$. Then $\ddot x + \omega^2x = 2C\omega\cos\omega t$, so $C = F_0/2m\omega$. This satisfies $x(0) = 0$ and $\dot x(0) = 0$. With no friction, the drive (in phase with the velocity) adds energy every cycle and nothing removes it. Real systems either have damping, which caps the amplitude at $F_0/(2m\zeta\omega^2)$, or stop being linear, or break, like the Broughton bridge.

</details>

<details><summary>OS.11</summary>

With $x_{\rm ss} = |X|\cos(\Omega t - \delta)$, $\langle F\dot x\rangle = \frac12F_0\Omega|X|\sin\delta$. Using $|X|\sin\delta = \frac{F_0}m\cdot\frac{2\zeta\omega\Omega}{(\omega^2 - \Omega^2)^2 + (2\zeta\omega\Omega)^2}$ gives the formula. Divide numerator and denominator by $\Omega^2$: $\langle P\rangle \propto \frac{2\zeta\omega}{(\omega^2/\Omega - \Omega)^2 + 4\zeta^2\omega^2}$, which is largest when $\omega^2/\Omega = \Omega$, at $\Omega = \omega$ exactly, for any damping. The value there is $\frac{F_0^2}{2m}\cdot\frac{1}{2\zeta\omega} = \frac{F_0^2}{2\gamma}$, using $\gamma = 2m\zeta\omega$.

</details>

<details><summary>OS.12</summary>

$\vec v_j^\top K\vec v_i = \lambda_i\vec v_j^\top M\vec v_i$ and $\vec v_i^\top K\vec v_j = \lambda_j\vec v_i^\top M\vec v_j$. By symmetry of $K$ and $M$ the left sides are equal, and so are the $M$-products. Subtracting, $(\lambda_i - \lambda_j)\vec v_i^\top M\vec v_j = 0$, so $\vec v_i^\top M\vec v_j = 0$, and then $\vec v_i^\top K\vec v_j = \lambda_j\vec v_i^\top M\vec v_j = 0$.

</details>

<details><summary>OS.13</summary>

$|1 - \eta\lambda|$ is convex in $\lambda$, so its maximum over $[\mu, L]$ is $\max(|1 - \eta\mu|, |1 - \eta L|)$. For $\eta \le 2/(\mu + L)$ the maximum is $1 - \eta\mu$, decreasing in $\eta$; for $\eta \ge 2/(\mu + L)$ it is $\eta L - 1$, increasing. So the minimum is at $\eta = 2/(\mu + L)$, where both equal $\frac{L - \mu}{L + \mu} = \frac{\kappa - 1}{\kappa + 1}$.

</details>

<details><summary>OS.14</summary>

```python
import numpy as np
mu, L = 1.0, 100.0; k = L / mu
eta = 4 / (np.sqrt(L) + np.sqrt(mu)) ** 2; beta = ((np.sqrt(k) - 1) / (np.sqrt(k) + 1)) ** 2
D = np.array([mu, L]); x = np.array([1.0, 1.0]); xp = x.copy(); errs = []
for _ in range(200):
    x, xp = x - eta * D * x + beta * (x - xp), x
    errs.append(np.linalg.norm(x))
ks = np.arange(100, 200); slope = np.polyfit(ks, np.log10(errs[100:200]), 1)[0]
print(slope, np.log10((np.sqrt(k) - 1) / (np.sqrt(k) + 1)))
```
The predicted slope is $\log_{10}0.8182 = -0.0872$. The fitted slope is slightly less steep, because at $\lambda = \mu$ (and $L$) the discriminant is zero, the two roots coincide, and $T$ is a Jordan block. Then $T^k \sim k\,r^k$, so the error carries an extra factor of $k$, and $\log|x_k| \approx k\log r + \log k$. The fitted slope here is $-0.0842$. By step 95 the factor $k$ is worth about two decades, which is why the simulation in the text needs 95 steps rather than 69.

</details>
