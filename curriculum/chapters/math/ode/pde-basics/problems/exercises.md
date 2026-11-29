# Exercises: heat and wave

🟢 warm-up · 🟡 core · 🔴 stretch · 🟣 proof · 🔁 callback · 💻 code. Solutions at the bottom.

---

### PDE.1 🟢 Check the kernel
Verify directly that $\Phi(x, t) = (4\pi Dt)^{-1/2}e^{-x^2/4Dt}$ satisfies $\Phi_t = D\Phi_{xx}$ for $t > 0$, and that $\int\Phi(x, t)\,dx = 1$ and $\int x^2\Phi(x, t)\,dx = 2Dt$.

### PDE.2 🟢 Sine coefficients
Find the solution of $u_t = u_{xx}$ on $[0, \pi]$ with zero ends and $u_0 = 3\sin x - \sin 4x$. At what time has the $\sin 4x$ part fallen to 1% of the $\sin x$ part?

### PDE.3 🟢 d'Alembert by hand
For $u_{tt} = u_{xx}$ on $\mathbb R$ with $u(x, 0) = e^{-x^2}$ and $u_t(x, 0) = 0$, write $u(x, t)$. What is $u(0, t)$, and what is $\max_xu(x, 3)$? Repeat with $u(x, 0) = 0$ and $u_t(x, 0) = 2xe^{-x^2}$.

### PDE.4 🟡 The cooling time scale
A metal rod of length 1 m with diffusivity $D = 10^{-4}$ m²/s has its ends held at 0 °C. Roughly how long until its temperature profile is a single sine hump, with the next mode below 1% of the first? How does the answer change for a rod of length 10 cm?

### PDE.5 🟡 Insulated ends and conservation
Solve $u_t = u_{xx}$ on $[0, \pi]$ with $u_x = 0$ at both ends and $u_0 = \cos^2x$. Show directly from the equation that $\int_0^\pi u\,dx$ is constant, and check it on your solution.

### PDE.6 🟡 A forced rod
Find the steady state of $u_t = u_{xx} + 1$ on $[0, \pi]$ with zero ends. Then write $u = u_\infty + v$ and solve for $v$ when $u_0 = 0$. What is $u(\pi/2, t)$ to leading order at large $t$?

### PDE.7 🟡 The harmonics of a guitar string
A string of length $L$ is plucked at $x = a$ into a triangle of height $h$ and released from rest. Show that the coefficient of $\sin(n\pi x/L)$ is $\frac{2hL^2}{n^2\pi^2a(L - a)}\sin\frac{n\pi a}L$. Which harmonics are missing if you pluck at $a = L/3$? Why do guitarists pluck near the bridge for a brighter sound?

### PDE.8 🟣 Uniqueness for heat by energy, in any dimension
Let $\Omega \subset \mathbb R^d$ be a bounded region with smooth boundary, and let $u_t = D\Delta u$ in $\Omega$ with $u = 0$ on $\partial\Omega$. Prove that $E(t) = \int_\Omega u^2$ is nonincreasing, and deduce that the initial–boundary value problem has at most one solution. Where does the argument use the boundary condition, and does it still work for $\partial u/\partial n = 0$?

### PDE.9 🟣 Finite speed for waves via energy
For $u_{tt} = c^2u_{xx}$ on $\mathbb R$, let $e(x, t) = \frac12(u_t^2 + c^2u_x^2)$ and $E(t) = \int_{x_0 - R + ct}^{x_0 + R - ct}e(x, t)\,dx$ for $0 \le t \le R/c$. Prove $E'(t) \le 0$. Deduce that if $u(\cdot, 0) = u_t(\cdot, 0) = 0$ on $[x_0 - R, x_0 + R]$, then $u(x_0, t) = 0$ for $t < R/c$.

### PDE.10 🟣 The maximum principle for harmonic functions
Prove the weak maximum principle for Laplace's equation without the mean-value property: if $\Delta u = 0$ in a bounded region $\Omega \subset \mathbb R^2$ and $u$ is continuous on $\overline\Omega$, then $\max_{\overline\Omega}u = \max_{\partial\Omega}u$. (Hint: consider $v = u + \varepsilon\lvert x\rvert^2$ and look at the sign of $\Delta v$ at an interior maximum.)

### PDE.11 🔴 Von Neumann for Crank–Nicolson
The Crank–Nicolson scheme for $u_t = Du_{xx}$ averages the explicit and implicit second differences: $u^{m+1} - u^m = \frac r2\big(\delta^2u^{m+1} + \delta^2u^m\big)$, where $\delta^2u_i = u_{i+1} - 2u_i + u_{i-1}$. Find the amplification factor $g(k)$ and show $\lvert g\rvert \le 1$ for every $r > 0$. What happens to the zigzag mode when $r$ is large, and why does that cause trouble for discontinuous initial data?

### PDE.12 🔴 Separation on a disc
Write Laplace's equation in polar coordinates, $u_{rr} + \frac1ru_r + \frac1{r^2}u_{\theta\theta} = 0$, and find all separated solutions $R(r)\Theta(\theta)$ that are bounded at the origin and $2\pi$-periodic in $\theta$. Use them to solve the Dirichlet problem on the unit disc with boundary data $g(\theta) = \sum(a_n\cos n\theta + b_n\sin n\theta)$, and read off the mean-value property from your formula.

### PDE.13 🔁 From Fokker–Planck back to heat
The Ornstein–Uhlenbeck density obeys $p_t = (xp)_x + p_{xx}$ (<a href="/math/ode/fokker-planck/">Fokker–Planck</a>). Show that the substitution $p(x, t) = e^tq(e^tx, \tau)$ with $\tau = (e^{2t} - 1)/2$ turns it into the heat equation $q_\tau = q_{yy}$. Use this to show that the OU density started at a point mass at $x_0$ is Gaussian with mean $x_0e^{-t}$ and variance $1 - e^{-2t}$.

### PDE.14 💻 Schemes and their limits
(a) Implement the explicit heat scheme on $[0, \pi]$ with $u_0 = x(\pi - x)$, compare with the series at $t = 0.5$, and find the largest $r$ that is stable to 4 decimal places on grids of 50 and 200 cells. Then implement Crank–Nicolson (a tridiagonal solve per step) and compare the error and run time at equal accuracy.
(b) Implement leapfrog for the plucked string. Plot the error after two periods against the Courant number $\nu \in [0.5, 1.05]$, and plot the discrete energy against time for $\nu = 0.9$.
(c) Solve Laplace's equation on the square by Jacobi and by Gauss–Seidel, and count sweeps to $10^{-10}$ on grids of 16, 32 and 64 cells. Fit the growth of the sweep count with grid size.

---

## Solutions

**PDE.1** With $\Phi = (4\pi Dt)^{-1/2}e^{-x^2/4Dt}$: $\Phi_t = \Phi\big(-\frac1{2t} + \frac{x^2}{4Dt^2}\big)$, $\Phi_x = -\frac{x}{2Dt}\Phi$, $\Phi_{xx} = \Phi\big(-\frac1{2Dt} + \frac{x^2}{4D^2t^2}\big)$. So $D\Phi_{xx} = \Phi_t$. $\Phi$ is the $\mathcal N(0, 2Dt)$ density, so it integrates to 1 and has second moment $2Dt$.

**PDE.2** $u = 3e^{-t}\sin x - e^{-16t}\sin 4x$. The ratio of amplitudes is $\frac13e^{-15t}$, which equals $0.01$ when $e^{-15t} = 0.03$, so $t = \ln(100/3)/15 = 0.234$.

**PDE.3** $u = \frac12\big(e^{-(x - t)^2} + e^{-(x + t)^2}\big)$; $u(0, t) = e^{-t^2}$; at $t = 3$ the two bumps hardly overlap, so $\max u \approx \frac12$ (exactly $\frac12(1 + e^{-36})$ at $x = \pm3$). For the second: $u = \frac12\int_{x - t}^{x + t}2se^{-s^2}\,ds = \frac12\big(e^{-(x - t)^2} - e^{-(x + t)^2}\big)$, a positive bump moving right and a negative one moving left.

**PDE.4** Modes on $[0, L]$ decay at rates $D(n\pi/L)^2$. The first even-symmetric data need $n = 1, 3$; the ratio of mode 3 to mode 1 falls by $e^{-8D\pi^2t/L^2}$. Starting from comparable sizes, 1% needs $8D\pi^2t/L^2 = \ln100$, so $t = L^2\ln100/(8\pi^2D) \approx 0.058L^2/D$. For $L = 1$ m that is about 580 s, ten minutes; for $L = 0.1$ m, 100 times less, about 6 s. (If $u_0$ has an $n = 2$ component, use $n = 2$ instead: $t = L^2\ln100/(3\pi^2D)$.)

**PDE.5** $\cos^2x = \frac12 + \frac12\cos2x$, so $u = \frac12 + \frac12e^{-4t}\cos2x$. $\frac{d}{dt}\int_0^\pi u = \int_0^\pi u_{xx} = u_x\big|_0^\pi = 0$. On the solution, $\int_0^\pi u = \frac\pi2$ for all $t$, since $\int_0^\pi\cos2x = 0$.

**PDE.6** $u_\infty'' = -1$ with zero ends: $u_\infty = \frac12x(\pi - x)$. Then $v_t = v_{xx}$, $v_0 = -\frac12x(\pi - x)$, so by example (a) $v = -\sum_{n\text{ odd}}\frac4{\pi n^3}e^{-n^2t}\sin nx$. At large $t$, $u(\pi/2, t) \approx \frac{\pi^2}8 - \frac4\pi e^{-t}$.

**PDE.7** $b_n = \frac2L\int_0^Lf\sin\frac{n\pi x}L\,dx$. Integrating by parts twice, with $f'' = -h\big(\frac1a + \frac1{L - a}\big)\delta_a = -\frac{hL}{a(L - a)}\delta_a$, gives $b_n = \frac2L\big(\frac{L}{n\pi}\big)^2\frac{hL}{a(L - a)}\sin\frac{n\pi a}L$, which is the claim. At $a = L/3$, $\sin(n\pi/3) = 0$ for $n = 3, 6, 9, \dots$: every third harmonic is missing. Near the bridge, with $a$ small, $\lvert b_n/b_1\rvert = \lvert\sin(n\pi a/L)\rvert/(n^2\sin(\pi a/L)) \approx 1/n$ for $n \ll L/a$, instead of falling like $1/n^2$. High harmonics are relatively stronger, so the sound is brighter.

**PDE.8** $E' = 2\int_\Omega uu_t = 2D\int_\Omega u\Delta u = 2D\oint_{\partial\Omega}u\frac{\partial u}{\partial n}\,dS - 2D\int_\Omega\lvert\nabla u\rvert^2$, by the divergence theorem applied to $u\nabla u$. The boundary term vanishes because $u = 0$ there, so $E' \le 0$. If $u_1, u_2$ solve the same problem, $w = u_1 - u_2$ solves it with zero data, so $E_w(0) = 0$ and $E_w(t) \le 0$, forcing $w \equiv 0$. The boundary term also vanishes when $\partial u/\partial n = 0$, so the argument works unchanged for Neumann conditions, and for any mix of the two.

**PDE.9** Write $a(t) = x_0 - R + ct$, $b(t) = x_0 + R - ct$. By Leibniz's rule, $E' = \int_a^be_t\,dx - c\,e(b, t) - c\,e(a, t)$. As in Theorem 5, $e_t = c^2(u_tu_x)_x$, so $\int_a^be_t = c^2u_tu_x\big|_a^b$. At each end, $c^2\lvert u_tu_x\rvert \le \frac c2(u_t^2 + c^2u_x^2) = c\,e$ by AM–GM ($\lvert u_t\rvert\cdot c\lvert u_x\rvert \le \frac12(u_t^2 + c^2u_x^2)$). So $c^2u_tu_x(b) \le c\,e(b)$ and $-c^2u_tu_x(a) \le c\,e(a)$, giving $E' \le 0$. If the data vanish on $[x_0 - R, x_0 + R]$, $E(0) = 0$, hence $E(t) = 0$, so $u_t = u_x = 0$ on the shrinking interval, and $u$ is constant there in $x$ and $t$; it is 0 at $t = 0$, so $u(x_0, t) = 0$ for $t < R/c$.

**PDE.10** $\Delta v = \Delta u + 4\varepsilon = 4\varepsilon > 0$. At an interior maximum of $v$, $v_{xx} \le 0$ and $v_{yy} \le 0$, so $\Delta v \le 0$: impossible. So $\max_{\overline\Omega}v = \max_{\partial\Omega}v$, and $\max u \le \max v \le \max_{\partial\Omega}u + \varepsilon\rho^2$, where $\rho = \max_{\overline\Omega}\lvert x\rvert$. Let $\varepsilon \to 0$.

**PDE.11** With $s = \sin^2(k\Delta x/2)$, $\delta^2$ multiplies a mode by $-4s$, so $g - 1 = \frac r2(-4s)(g + 1)$ and $g = \frac{1 - 2rs}{1 + 2rs}$, which lies in $(-1, 1]$ for every $r > 0$. For the zigzag ($s = 1$) and large $r$, $g \approx -1 + 1/r$: the mode barely decays and flips sign each step, whereas the PDE kills it almost at once. A discontinuous $u_0$ has a large zigzag component, so Crank–Nicolson with big steps shows persistent oscillations near jumps. Fixes: a few implicit-Euler steps first, or smaller steps at the start.

**PDE.12** $R\Theta$ gives $\frac{r^2R'' + rR'}{R} = -\frac{\Theta''}{\Theta} = n^2$, where periodicity forces $\Theta = \cos n\theta, \sin n\theta$ with integer $n \ge 0$. Then $r^2R'' + rR' - n^2R = 0$ has solutions $r^{\pm n}$ for $n > 0$ and $1, \log r$ for $n = 0$; boundedness keeps $r^n$ and $1$. So $u = a_0 + \sum_{n\ge1}r^n(a_n\cos n\theta + b_n\sin n\theta)$, matching $g$ at $r = 1$. At the centre, $u(0) = a_0 = \frac1{2\pi}\int_0^{2\pi}g\,d\theta$: the mean-value property. (Summing the series gives Poisson's kernel $\frac{1 - r^2}{1 - 2r\cos(\theta - \phi) + r^2}$.)

**PDE.13** Let $y = e^tx$. Then $p = e^tq$, $p_x = e^{2t}q_y$, $p_{xx} = e^{3t}q_{yy}$, and $(xp)_x = p + xp_x = e^tq + e^{2t}xq_y = e^tq + e^tyq_y$. Also $p_t = e^tq + e^t(q_yy + q_\tau\tau')$ with $\tau' = e^{2t}$, using $\partial_ty = y$. The equation $p_t = (xp)_x + p_{xx}$ becomes $e^t(q + yq_y + e^{2t}q_\tau) = e^t(q + yq_y) + e^{3t}q_{yy}$, that is $q_\tau = q_{yy}$. Starting from $\delta_{x_0}$, $q(\cdot, 0) = \delta_{x_0}$ (since $p(\cdot, 0) = q(\cdot, 0)$), so $q$ is $\mathcal N(x_0, 2\tau)$ in $y$. Then $x = e^{-t}y$ is $\mathcal N(x_0e^{-t}, 2\tau e^{-2t}) = \mathcal N(x_0e^{-t}, 1 - e^{-2t})$.

**PDE.14** (a) The threshold is $r = 0.5$ on both grids, up to how long you run: just above it, growth $\lvert1 - 4r\rvert^m$ takes more steps to show. Crank–Nicolson reaches the explicit scheme's accuracy with time steps 10–100 times larger; each step is a tridiagonal solve costing $O(N)$, so it wins once the explicit limit forces many steps. (b) The error is $O(\Delta x^2)$ for $\nu < 1$, drops to rounding at $\nu = 1$, and explodes just above. At $\nu = 0.9$ the discrete energy $\frac12\sum\big((u_i^{m+1} - u_i^m)/\Delta t\big)^2 + c^2\big((u_{i+1}^m - u_i^m)/\Delta x\big)^2$ stays within a narrow band without drifting; the modified energy that pairs $u^{m+1}$ with $u^m$ in the gradient term, $\frac12\sum\big((u_i^{m+1} - u_i^m)/\Delta t\big)^2 + c^2(u_{i+1}^{m+1} - u_i^{m+1})(u_{i+1}^m - u_i^m)/\Delta x^2$, is conserved exactly. (c) The slowest error mode shrinks by $\cos(\pi/N) \approx 1 - \pi^2/2N^2$ per Jacobi sweep, so the sweep count grows like $N^2$: 925, 3429 and roughly 13,000. Gauss–Seidel needs about half as many.
