# Partial differential equations: heat and wave

The tour watched heat smooth a string and waves carry its shape. This text derives the three classical equations from conservation laws, solves them by Fourier modes, the heat kernel and d'Alembert's formula, and proves the facts that make them behave so differently: the maximum principle and energy decay for heat, energy conservation and finite speed for waves, and the mean-value property for Laplace. It ends with the stability limits of the simplest numerical schemes and the identity between heat flow and Brownian motion.

- **Heat.** $u_t = D\Delta u$: smoothing, the maximum principle, energy decay, infinite speed.
- **Separation of variables.** Product solutions turn a PDE into ODEs, one per Fourier mode.
- **Waves.** $u_{tt} = c^2u_{xx}$: d'Alembert, energy conservation, finite speed.
- **Laplace.** $\Delta u = 0$: harmonic functions, the mean-value property, uniqueness.
- **Numerics.** Why explicit heat needs $\Delta t \le \Delta x^2/2D$ and leapfrog waves need $c\Delta t \le \Delta x$.
- **Probability.** $u(x, t) = \mathbb E\,u_0(x + \sqrt{2D}W_t)$.

Every number is checked by [`sims/pde.py`](/math/ode/pde-basics/sims/pde/).

Notation: $u(x, t)$ is the unknown, subscripts are partial derivatives, $\Delta = \sum_i\partial_i^2$ is the Laplacian, and $D > 0$, $c > 0$ are the diffusivity and wave speed. Unless stated otherwise the interval is $[0, \pi]$ for heat, $[0, 1]$ for waves, and the ends are held at zero (Dirichlet conditions).

## 1. Hook: three equations, most of classical physics

Fourier submitted his memoir on heat to the Paris Academy in 1807. To solve it, he claimed that any function on an interval is a sum of sines, a claim that Lagrange refused to believe and that took a century of analysis to make precise. The equations in this chapter are where that story starts. Heat flow, diffusion of a dye, the spread of probability, the vibration of a string, light, sound and the steady temperature of a plate are all governed by one of three linear equations. Linearity means that solutions can be added, and on an interval each equation splits into independent modes that evolve by simple ODEs. The difference between the equations is entirely in how those modes evolve: heat damps mode $n$ like $e^{-n^2t}$, waves rotate it forever, and Laplace's equation has no time at all.

## 2. Intuition: conservation plus a constitutive law

Let $u$ be the density of something conserved (heat, mass, probability) and $\mathbf J$ its flux. Whatever leaves a small region through its boundary is lost from inside, so $u_t + \nabla\cdot\mathbf J = 0$ (<Ref to="math/calculus/vector-calculus#continuity-equation">the continuity equation</Ref>). This is exact and says nothing about how the stuff moves. The physics comes from a **constitutive law**. For heat, Fourier's law says heat flows from hot to cold at a rate proportional to the gradient, $\mathbf J = -D\nabla u$. Substituting gives $u_t = D\Delta u$.

In one dimension, $u_{xx}$ at a point compares $u$ with the average of its neighbours: $u(x + h) + u(x - h) - 2u(x) \approx h^2u_{xx}$. So the heat equation says that **a point warms up if it is colder than its neighbours' average**. Peaks fall, valleys fill, and the sharper the feature the faster it goes. A wiggle of wavelength $\ell$ has curvature about $1/\ell^2$ times its height, so it decays on a timescale $\ell^2/D$: halving the size of a feature quarters its lifetime.

For a string the same second difference appears as a force, not a velocity. A bit of string bent upwards relative to its neighbours is pulled back down with acceleration proportional to $u_{xx}$: $u_{tt} = c^2u_{xx}$. Acceleration instead of velocity is the whole difference. Heat is a first-order relaxation, while the string overshoots and oscillates.

## 3. Definition

**Heat (diffusion) equation.** $u_t = D\Delta u$ on a region $\Omega$, with initial data $u(\cdot, 0) = u_0$ and boundary conditions: Dirichlet ($u$ given on $\partial\Omega$), Neumann ($\partial u/\partial n$ given, e.g. zero for an insulated boundary) or periodic.

**Wave equation.** $u_{tt} = c^2\Delta u$, with initial position $u(\cdot, 0) = f$ and initial velocity $u_t(\cdot, 0) = g$, and boundary conditions.

**Laplace's equation.** $\Delta u = 0$ on $\Omega$, with $u = g$ on $\partial\Omega$. Solutions are **harmonic functions**. Poisson's equation is $\Delta u = -\rho$ with a source.

**Heat kernel.** $\Phi(x, t) = (4\pi Dt)^{-d/2}e^{-\lvert x\rvert^2/4Dt}$ on $\mathbb R^d$, $t > 0$.

**Classification.** A second-order linear equation $au_{xx} + 2bu_{xy} + cu_{yy} + \dots = 0$ is elliptic if $b^2 < ac$ (Laplace), parabolic if $b^2 = ac$ (heat) and hyperbolic if $b^2 > ac$ (wave). The type decides which data make a well-posed problem: boundary values for elliptic, initial values plus boundary values for the other two.

## 4. Worked examples

### (a) A parabola cooling on $[0, \pi]$

Take $u_t = u_{xx}$, $u(0, t) = u(\pi, t) = 0$ and $u_0 = x(\pi - x)$. The sine coefficients are

$$
b_n = \frac2\pi\int_0^\pi x(\pi - x)\sin nx\,dx = \frac{4}{\pi n^3}\big(1 - (-1)^n\big),
$$

so $b_n = 8/(\pi n^3)$ for odd $n$ and zero for even $n$: $b_1 = 2.5465$, $b_3 = 0.0943$, $b_5 = 0.0204$. The solution is $u = \sum b_ne^{-n^2t}\sin nx$. The maximum, at $x = \pi/2$, falls as follows, and so does the energy $\int_0^\pi u^2\,dx$:

| $t$ | 0 | 0.1 | 0.5 | 1.0 |
|---|---|---|---|---|
| $\max u$ | 2.4674 | 2.2674 | 1.5435 | 0.9368 |
| $\int u^2$ | 10.2007 | 8.3418 | 3.7472 | 1.3785 |

At $t = 0$ these are $\pi^2/4$ and $\pi^5/30$. By $t = 1$ the solution is $b_1e^{-1}\sin x = 0.9368\sin x$ to four digits, because the next mode carries the factor $e^{-9}b_3 \approx 10^{-5}$.

### (b) A square pulse loses its corners

Let $u_0 = 1$ on $[\pi/3, 2\pi/3]$ and $0$ elsewhere. Then $b_n = \frac{2}{\pi n}\big(\cos\frac{n\pi}3 - \cos\frac{2n\pi}3\big)$, which decays only like $1/n$: the discontinuities need every mode. Heat multiplies $b_n$ by $e^{-n^2t}$:

| $t$ | $\lvert b_1\rvert$ | $\lvert b_{11}\rvert$ | $\lvert b_{101}\rvert$ |
|---|---|---|---|
| 0 | 0.637 | $5.79\times10^{-2}$ | $6.30\times10^{-3}$ |
| 0.001 | 0.636 | $5.13\times10^{-2}$ | $2.34\times10^{-7}$ |
| 0.01 | 0.630 | $1.73\times10^{-2}$ | $3.1\times10^{-47}$ |
| 0.1 | 0.576 | $3.22\times10^{-7}$ | 0 |

After $t = 0.001$, a time in which the pulse's overall shape has changed by a tenth of a percent, mode 101 has fallen by a factor of 27,000. That is smoothing: the coefficients now decay faster than any power of $n$, so the solution is infinitely differentiable.

### (c) Gibbs: the ripple that never goes away

Truncate the pulse's series at $N$ terms. The partial sums overshoot the top of the jump:

| terms $N$ | 11 | 101 | 1001 |
|---|---|---|---|
| $\max S_N$ | 1.1275 | 1.0932 | 1.0899 |

The overshoot tends to $\frac12 + \frac1\pi\mathrm{Si}(\pi) = 1.0895$, about 9% of the jump, while the ripple moves closer to the jump. The series converges at every point, but not uniformly. Heat removes the problem at once, since for $t > 0$ the coefficients are summable. The wave equation never does, as (d) shows.

### (d) A plucked string, exactly

On $[0, 1]$ with $c = 1$, a string plucked into a triangle with its peak at $x = 0.3$ and released from rest has $u = \frac12\big(\tilde f(x - t) + \tilde f(x + t)\big)$, where $\tilde f$ is the odd, period-2 extension of the triangle. Its corners travel at speed 1 and reflect, inverted, off the fixed ends. After time 2, the period, the string is back where it started, corners and all. A leapfrog scheme with 200 cells reproduces this with error $2.61\times10^{-3}$ at Courant number $c\Delta t/\Delta x = 0.5$, error $1.94\times10^{-16}$ (rounding) at exactly 1, and blows up by $t = 0.46$ at $1.01$. Section 7 explains all three.

### (e) A harmonic function on the square

On $[0, 1]^2$ with $u = \sin\pi x$ on the top edge and $0$ on the other three, separation (§7) gives $u = \sin(\pi x)\sinh(\pi y)/\sinh\pi$, and $u(\frac12, \frac12) = \sinh(\pi/2)/\sinh\pi = 0.19927$. The average of $u$ over the circle of radius $0.3$ around the centre is $0.199268$, equal to the centre value to every printed digit. Jacobi iteration (replace each interior grid value by the average of its four neighbours, until nothing changes by more than $10^{-10}$) gives:

| grid | sweeps | max error | $u(\frac12, \frac12)$ |
|---|---|---|---|
| $16\times16$ | 925 | $1.11\times10^{-3}$ | 0.20019 |
| $32\times32$ | 3429 | $2.78\times10^{-4}$ | 0.19950 |

Halving $h$ cuts the error by 4, as a second-order scheme should, and multiplies the number of sweeps by about 4. Jacobi is the heat equation run to equilibrium with the largest stable time step, so it inherits heat's $\Delta x^2$ timescale.

### (f) Heat on the line as an average over random walks

On $\mathbb R$ with $D = 1$ and $u_0 = \mathbf 1_{[-1, 1]}$, convolving with the heat kernel gives $u(x, t) = \frac12\big[\mathrm{erf}\frac{x + 1}{2\sqrt t} - \mathrm{erf}\frac{x - 1}{2\sqrt t}\big]$. Monte Carlo with a million Gaussian samples, $u \approx \frac1n\sum_i u_0(x + \sqrt{2t}Z_i)$:

| $(x, t)$ | exact | Monte Carlo |
|---|---|---|
| $(0, 0.25)$ | 0.8427 | 0.8427 |
| $(1, 0.25)$ | 0.4977 | 0.4972 |
| $(2, 1)$ | 0.2228 | 0.2226 |

The Monte Carlo error is about $\sqrt{u(1 - u)/n} \approx 5\times10^{-4}$, the size of the differences.

## 5. Faded example

Solve $u_t = u_{xx}$ on $[0, \pi]$ with **insulated** ends, $u_x(0, t) = u_x(\pi, t) = 0$, and $u_0 = x$.

1. Separate: $u = X(x)T(t)$ gives $X'' = -\lambda X$ and $T' = -\lambda T$. The Neumann conditions $X'(0) = X'(\pi) = 0$ select $X_n = \cos nx$, $\lambda_n = n^2$, now including $n = 0$.
2. Expand: $x = a_0 + \sum_{n\ge1}a_n\cos nx$ with $a_0 = \frac1\pi\int_0^\pi x\,dx = \frac\pi2$ and $a_n = \frac2\pi\int_0^\pi x\cos nx\,dx = \frac{2((-1)^n - 1)}{\pi n^2}$, so $a_n = -\frac{4}{\pi n^2}$ for odd $n$.
3. Evolve: $u = \frac\pi2 - \frac4\pi\sum_{n\text{ odd}}\frac{e^{-n^2t}}{n^2}\cos nx$.
4. *Your turn:* what is $\lim_{t\to\infty}u$, and why must it be the average of $u_0$? (Integrate the equation over $[0, \pi]$ and use the boundary conditions.)
5. *Your turn:* at $t = 1$, how far is $u(0, 1)$ from its limit, to two significant figures?

*Answers:* (4) $\pi/2$: $\frac{d}{dt}\int_0^\pi u = \int u_{xx} = u_x\big|_0^\pi = 0$, so the total heat is conserved, and the only $t$-independent solution is constant. (5) The $n = 1$ term dominates: $\frac4\pi e^{-1} = 0.47$, so $u(0, 1) \approx 1.10$.

## 6. Quick checks

1. Why does $u_t = Du_{xx}$ make a local maximum decrease? *At a strict maximum $u_{xx} < 0$, so $u_t < 0$.*
2. What variance does the heat kernel at time $t$ have? *$2Dt$ in each coordinate.*
3. At what rate does the mode $\sin nx$ decay under $u_t = u_{xx}$? Under $u_{tt} = u_{xx}$, what does it do? *$e^{-n^2t}$; it oscillates as $\cos(nt)$, with no decay.*
4. Is the energy $\int u^2$ conserved, decreasing or increasing for heat with Dirichlet ends? *Decreasing: $\frac{d}{dt}\int u^2 = -2D\int u_x^2$.*
5. How far has a disturbance travelled in time $t$ under the wave equation? Under the heat equation? *At most $ct$; everywhere, instantly (with tiny amplitude far away).*
6. What is $u$ at the centre of a disc if $\Delta u = 0$ and $u = \cos\theta + 3$ on the boundary circle? *The boundary average, 3.*

## 7. Theory

### The heat equation on the whole line

**Theorem 1 (heat kernel).** Let $u_0$ be bounded and continuous on $\mathbb R$. Then $u(x, t) = \int\Phi(x - y, t)u_0(y)\,dy$, with $\Phi(x, t) = (4\pi Dt)^{-1/2}e^{-x^2/4Dt}$, is infinitely differentiable for $t > 0$, solves $u_t = Du_{xx}$, and $u(x, t) \to u_0(x)$ as $t \to 0$.

*Derivation.* Take the Fourier transform in $x$, $\hat u(k, t) = \int u(x, t)e^{-ikx}\,dx$. Differentiation becomes multiplication by $ik$, so $\hat u_t = -Dk^2\hat u$: one decoupled ODE per frequency, with solution $\hat u(k, t) = e^{-Dk^2t}\hat u_0(k)$. A product of transforms is the transform of a convolution, and $e^{-Dk^2t}$ is the transform of the Gaussian $\Phi(\cdot, t)$, which has mean 0 and variance $2Dt$.

*Proof that it works.* A direct computation gives $\Phi_t = D\Phi_{xx}$:
$$
\Phi_t = \Phi\Big(-\frac1{2t} + \frac{x^2}{4Dt^2}\Big),\qquad \Phi_{xx} = \Phi\Big(-\frac1{2Dt} + \frac{x^2}{4D^2t^2}\Big).
$$
For $t > 0$ every derivative of $\Phi$ is a polynomial times a Gaussian, so differentiating under the integral is justified for bounded $u_0$. Hence $u$ is $C^\infty$ and solves the equation. For the initial condition, $\Phi(\cdot, t)$ is a probability density concentrating at 0: given $\varepsilon$, choose $\delta$ with $\lvert u_0(y) - u_0(x)\rvert < \varepsilon$ for $\lvert y - x\rvert < \delta$. Then $\lvert u(x, t) - u_0(x)\rvert \le \varepsilon + 2\sup\lvert u_0\rvert\cdot P(\lvert\sqrt{2Dt}Z\rvert \ge \delta)$, and the last probability tends to 0. $\square$

Three consequences:

- **Smoothing.** Even a discontinuous $u_0$ gives a $C^\infty$ (in fact real-analytic in $x$) solution at every $t > 0$. The equation is **irreversible**: you cannot run it backwards, since $e^{+Dk^2t}$ amplifies high frequencies without bound, and an arbitrarily small change to $u(\cdot, T)$ can make the backward solution blow up.
- **Infinite speed.** If $u_0 \ge 0$ is not identically zero, then $u(x, t) > 0$ for every $x$ and every $t > 0$. Diffusion is a model of many small random collisions, and has no speed limit.
- **Scaling.** If $u$ solves the equation, so does $u(\lambda x, \lambda^2t)$. Length scales like the square root of time, which is the $\ell^2/D$ timescale of §2.

### The maximum principle and uniqueness

**Theorem 2 (weak maximum principle).** Let $u$ be continuous on $[0, L]\times[0, T]$ and satisfy $u_t = Du_{xx}$ inside. Then the maximum of $u$ is attained on the **parabolic boundary**: at $t = 0$ or at $x = 0$ or $x = L$.

*Proof.* Let $v = u + \varepsilon x^2$ with $\varepsilon > 0$. Then $v_t - Dv_{xx} = -2D\varepsilon < 0$. Suppose $v$ had its maximum over $[0, L]\times[0, T]$ at a point $(x_0, t_0)$ with $0 < x_0 < L$ and $0 < t_0 \le T$. There $v_{xx} \le 0$, and $v_t \ge 0$ (it is zero if $t_0 < T$, and nonnegative if $t_0 = T$, since $v$ can only have increased to reach its maximum). So $v_t - Dv_{xx} \ge 0$, a contradiction. Hence $\max v$ is on the parabolic boundary, and
$$
\max u \le \max v = \max_{\text{par. bdry}}v \le \max_{\text{par. bdry}}u + \varepsilon L^2.
$$
Let $\varepsilon \to 0$. $\square$

**Corollary (uniqueness and stability).** If $u$ and $w$ solve the same heat problem with Dirichlet data and initial data $u_0$, $w_0$, then $\max\lvert u - w\rvert \le \max\lvert u_0 - w_0\rvert$ (apply Theorem 2 to $u - w$ and $w - u$, which vanish on the sides). In particular the solution is unique.

**Energy proof of uniqueness.** With Dirichlet ends, let $E(t) = \int_0^Lu^2\,dx$. Integrating by parts,
$$
E'(t) = 2\int_0^Luu_t\,dx = 2D\int_0^Luu_{xx}\,dx = 2D\big[uu_x\big]_0^L - 2D\int_0^Lu_x^2\,dx = -2D\int_0^Lu_x^2\,dx \le 0 .
$$
For the difference of two solutions $E(0) = 0$, so $E \equiv 0$. This argument extends to any dimension and to Neumann conditions. With Poincaré's inequality $\int u_x^2 \ge (\pi/L)^2\int u^2$ for functions vanishing at the ends, it also gives the rate: $E(t) \le E(0)e^{-2D(\pi/L)^2t}$, which is the decay of the slowest mode. In example (a), $E(1)/E(0) = 0.135 = e^{-2.00}$.

### Separation of variables

Look for solutions $u = X(x)T(t)$ of $u_t = Du_{xx}$ on $[0, L]$ with $u(0, t) = u(L, t) = 0$. Substituting and dividing by $DXT$:
$$
\frac{T'}{DT} = \frac{X''}{X} = -\lambda,
$$
a constant, because the left side depends only on $t$ and the middle only on $x$. This gives two ODEs (<Ref to="math/ode/odes-and-flows#linear">linear ODEs</Ref>). The **eigenvalue problem** $X'' = -\lambda X$, $X(0) = X(L) = 0$ has nonzero solutions only for $\lambda_n = (n\pi/L)^2$, with $X_n = \sin(n\pi x/L)$: for $\lambda \le 0$ the solutions are exponentials or lines, which cannot vanish at both ends unless zero. Then $T_n = e^{-D\lambda_nt}$.

The operator $-d^2/dx^2$ with these boundary conditions is symmetric: $\int_0^L(-X'')Y = \int_0^LX'Y' = \int_0^LX(-Y'')$ for functions vanishing at both ends. So eigenfunctions with different eigenvalues are orthogonal, $\int_0^L\sin\frac{m\pi x}L\sin\frac{n\pi x}L\,dx = \frac L2\delta_{mn}$, exactly as for a symmetric matrix. The general solution is the superposition
$$
u(x, t) = \sum_{n\ge1}b_ne^{-D(n\pi/L)^2t}\sin\frac{n\pi x}L,\qquad b_n = \frac2L\int_0^Lu_0(x)\sin\frac{n\pi x}L\,dx,
$$
where the formula for $b_n$ comes from orthogonality. The theorem that these sines are **complete**, so that every square-integrable $u_0$ has such an expansion converging in $L^2$, is the central result of <a href="/math/fourier/fourier-series/">Fourier series</a>. The same steps work for any linear equation whose spatial operator is a symmetric (Sturm–Liouville) operator: the modes are its eigenfunctions, and each one evolves by a scalar ODE.

**Theorem 3 (smoothing on an interval).** If $u_0 \in L^2(0, L)$, the series converges for every $t > 0$ together with all its derivatives, and $u$ is $C^\infty$ on $[0, L]\times(0, \infty)$.

*Proof.* $\lvert b_n\rvert \le \frac2L\int\lvert u_0\rvert \le B$ for all $n$. The $k$-th $x$-derivative of the $n$-th term is bounded by $B(n\pi/L)^ke^{-D(n\pi/L)^2t}$, and the $j$-th $t$-derivative multiplies by $(D(n\pi/L)^2)^j$. For $t \ge t_0 > 0$ these are summable in $n$, because $e^{-cn^2}$ beats every power. Uniform convergence of all derivatives on $t \ge t_0$ lets us differentiate term by term. $\square$

### The wave equation

**Theorem 4 (d'Alembert).** Every $C^2$ solution of $u_{tt} = c^2u_{xx}$ on $\mathbb R\times\mathbb R$ has the form $u = F(x - ct) + G(x + ct)$. With $u(x, 0) = f(x)$ and $u_t(x, 0) = g(x)$,
$$
u(x, t) = \frac{f(x - ct) + f(x + ct)}2 + \frac1{2c}\int_{x - ct}^{x + ct}g(s)\,ds .
$$

*Proof.* Change variables to $\xi = x - ct$, $\eta = x + ct$. By the chain rule $\partial_x = \partial_\xi + \partial_\eta$ and $\partial_t = c(\partial_\eta - \partial_\xi)$, so $u_{tt} - c^2u_{xx} = -4c^2u_{\xi\eta}$. Hence $u_{\xi\eta} = 0$: $u_\xi$ does not depend on $\eta$, and integrating twice gives $u = F(\xi) + G(\eta)$. The initial conditions give $F + G = f$ and $-cF' + cG' = g$; integrate the second, $G - F = \frac1c\int_0^xg + C$, and solve the two linear equations for $F$ and $G$. $\square$

The formula shows **finite speed of propagation**: $u(x, t)$ depends only on the data in the interval $[x - ct, x + ct]$, the **domain of dependence**. Nothing is smoothed: a corner in $f$ is carried along forever as a corner in $u$. On $[0, L]$ with fixed ends, extend $f$ and $g$ to be odd about both ends (so odd and $2L$-periodic); the extended d'Alembert solution then vanishes at the ends automatically. Each end reflects a pulse with its sign flipped.

Separation on $[0, L]$ gives $X_n = \sin(n\pi x/L)$ as before, but now $T'' = -c^2\lambda_nT$, so
$$
u = \sum_{n\ge1}\Big(a_n\cos\frac{cn\pi t}L + b_n\sin\frac{cn\pi t}L\Big)\sin\frac{n\pi x}L .
$$
Each mode oscillates with frequency $cn/2L$ and never decays: the **harmonics** of a string, integer multiples of the fundamental.

**Theorem 5 (energy conservation).** For a $C^2$ solution on $[0, L]$ with fixed ends, $E(t) = \frac12\int_0^L(u_t^2 + c^2u_x^2)\,dx$ is constant.

*Proof.* $E' = \int_0^L(u_tu_{tt} + c^2u_xu_{xt})\,dx = c^2\int_0^L(u_tu_{xx} + u_xu_{xt})\,dx = c^2\int_0^L(u_tu_x)_x\,dx = c^2\big[u_tu_x\big]_0^L = 0$, since $u_t = 0$ at fixed ends. $\square$

Energy conservation gives uniqueness, as for heat: the difference of two solutions starts with zero energy, so it keeps $u_t = u_x = 0$ and vanishes. In the modes, $E = \frac L4\sum_n(n\pi c/L)^2(a_n^2 + b_n^2)$, a sum of independent oscillator energies. This is why the lab's bars never change height under the wave equation.

### Laplace's equation

**Theorem 6 (mean-value property).** If $\Delta u = 0$ on an open set containing the closed disc $\overline{B(x_0, R)}$ in $\mathbb R^2$, then for every $0 < r \le R$
$$
u(x_0) = \frac1{2\pi}\int_0^{2\pi}u(x_0 + r(\cos\theta, \sin\theta))\,d\theta .
$$

*Proof.* Let $\phi(r)$ be the right-hand side. Differentiating under the integral,
$$
\phi'(r) = \frac1{2\pi}\int_0^{2\pi}\nabla u\cdot(\cos\theta, \sin\theta)\,d\theta = \frac1{2\pi r}\oint_{\partial B_r}\frac{\partial u}{\partial n}\,ds = \frac1{2\pi r}\int_{B_r}\Delta u\,dA = 0,
$$
by the divergence theorem (<Ref to="math/calculus/vector-calculus#continuity-equation">vector calculus</Ref>). So $\phi$ is constant, and $\phi(r) \to u(x_0)$ as $r \to 0$ by continuity. $\square$

The same proof works in $\mathbb R^d$ with spheres, and the converse holds: a continuous function with the mean-value property is harmonic. Two consequences follow at once.

**Strong maximum principle.** If a harmonic $u$ on a connected region attains its maximum at an interior point, it is constant. (The set where $u = \max u$ is closed, and open by the mean-value property: if $u(x_0) = M$ and some point of a small circle had $u < M$, the circle's average would be below $M$.)

**Uniqueness for the Dirichlet problem.** If $u$ and $w$ are harmonic in a bounded region and equal on its boundary, $u - w$ is harmonic, so its maximum and minimum are on the boundary, where it is zero. Hence $u = w$.

On the square, separation with $u = X(x)Y(y)$, $X'' = -\lambda X$, $Y'' = \lambda Y$, $X(0) = X(1) = 0$ gives $X_n = \sin n\pi x$ and $Y_n = \sinh n\pi y$ (to vanish at $y = 0$). Matching the top edge gives example (e). High modes decay like $e^{-n\pi(1 - y)}$ away from the top edge: as with heat, fine detail on the boundary is invisible in the interior.

### Numerical stability: von Neumann analysis

**Explicit heat.** The scheme $u_i^{m+1} = u_i^m + r(u_{i+1}^m - 2u_i^m + u_{i-1}^m)$, $r = D\Delta t/\Delta x^2$, is linear with constant coefficients, so grid Fourier modes $u_i^m = g^me^{ik i\Delta x}$ are solutions if
$$
g = 1 + r(e^{ik\Delta x} - 2 + e^{-ik\Delta x}) = 1 - 4r\sin^2\frac{k\Delta x}2 .
$$
Stability needs $\lvert g\rvert \le 1$ for every mode on the grid. The worst is the zigzag $k\Delta x = \pi$, with $g = 1 - 4r$. So the scheme is stable if and only if $r \le \frac12$, that is $\Delta t \le \Delta x^2/2D$. On the 50-cell grid the initial parabola has a tiny component, $2.5\times10^{-6}$, along the fastest grid mode $\sin 49x$. At $r = 0.52$ that mode is multiplied by $-1.078$ each step, and over the 244 steps to $t = 0.5$ by $9\times10^7$: the error is $2.07\times10^2$. At $r = 0.6$, $g = -1.398$, the factor over 211 steps is $5\times10^{30}$, and the error is $10^{25}$. Even data with no such component would blow up, starting from rounding errors of size $10^{-16}$; it would only take longer. Below the limit, the errors at $r = 0.4$ and $0.5$ are $3.4\times10^{-4}$ and $4.8\times10^{-4}$, the scheme's $O(\Delta x^2)$ accuracy. Implicit schemes such as Crank–Nicolson are stable for every $r$, at the cost of a tridiagonal solve per step.

**Leapfrog waves.** The scheme $u_i^{m+1} = 2u_i^m - u_i^{m-1} + \nu^2(u_{i+1}^m - 2u_i^m + u_{i-1}^m)$, with Courant number $\nu = c\Delta t/\Delta x$, gives
$$
g^2 - 2\big(1 - 2\nu^2s^2\big)g + 1 = 0,\qquad s = \sin\frac{k\Delta x}2 .
$$
The product of the two roots is 1. If $\lvert1 - 2\nu^2s^2\rvert \le 1$ the roots are complex conjugates on the unit circle, and the scheme neither grows nor decays, like the PDE. Otherwise they are real with one of size greater than 1. This holds for all $s \in [0, 1]$ if and only if $\nu \le 1$: the **CFL condition**. Its meaning is the domain of dependence. The numerical solution at a grid point depends on grid points within $m$ cells after $m$ steps, a distance $m\Delta x$; the true solution depends on points within $cm\Delta t$. If $c\Delta t > \Delta x$, the scheme cannot see data that the true solution depends on, and no scheme like that can converge. At $\nu = 1$ the scheme reads $u_i^{m+1} = u_{i+1}^m + u_{i-1}^m - u_i^{m-1}$, which every grid function of the form $F(i - m) + G(i + m)$ satisfies exactly: the scheme is d'Alembert's formula on the grid, and example (d) matches to rounding error.

### Heat and Brownian motion

**Theorem 7.** Let $W_t$ be standard Brownian motion and $u_0$ bounded and continuous. Then the solution of $u_t = Du_{xx}$ on $\mathbb R$ is $u(x, t) = \mathbb E\,u_0(x + \sqrt{2D}W_t)$.

*Proof.* $\sqrt{2D}W_t \sim \mathcal N(0, 2Dt)$, whose density is $\Phi(\cdot, t)$. So the expectation equals $\int\Phi(y, t)u_0(x + y)\,dy$, which is Theorem 1's convolution. $\square$

The identity runs deeper than matching densities. For a solution $u$ of the heat equation, Itô's formula shows that $s \mapsto u(x + \sqrt{2D}W_s, t - s)$ is a martingale on $[0, t]$, because the $ds$ terms are $-u_t + Du_{xx} = 0$. Equating its values at $s = 0$ and $s = t$ in expectation gives the theorem, and the same argument handles boundaries (stop the walk when it hits one) and Laplace's equation: the solution of the Dirichlet problem is $u(x) = \mathbb E\,g(B_\tau)$, the boundary value at the point where a Brownian motion started at $x$ first exits. The mean-value property is the statement that a Brownian motion started at the centre of a circle exits it at a uniformly distributed point.

Adding a drift turns the heat equation into the Fokker–Planck equation $p_t = -\nabla\cdot(bp) + D\Delta p$ for the density of $dX = b\,dt + \sqrt{2D}\,dW$ (<Ref to="math/ode/fokker-planck">Fokker–Planck</Ref>). Diffusion models use exactly this: the forward process is a heat flow, plus a linear drift, that blurs data into a Gaussian, and the network learns the score $\nabla\log p$ needed to run it backwards. Theorem 1 says that running heat backwards is ill-posed. The reverse SDE gets around this by adding noise as it goes, so it reverses the flow of densities, not of individual functions.

## 8. Pitfalls

- **Forgetting the boundary conditions.** They choose the modes. Dirichlet ends give sines; insulated ends give cosines and a constant mode that never decays (§5).
- **Expecting heat to stay local.** The heat equation has infinite speed. If a model needs finite speed (heat pulses in some materials, relativistic diffusion), the heat equation is the wrong model.
- **Running heat backwards.** Deblurring by solving $u_t = -Du_{xx}$ amplifies mode $n$ by $e^{Dn^2t}$, and noise lives in the high modes. Any practical inversion needs regularisation.
- **Assuming Fourier series converge uniformly.** At a jump they converge pointwise, but with a 9% overshoot that never shrinks (example c). This matters for waves, which keep jumps forever.
- **Choosing a time step by accuracy alone.** Explicit heat with $\Delta t > \Delta x^2/2D$ explodes however smooth the data, because any trace of the zigzag mode, from the data or from rounding, grows. Refining the grid by 2 costs 8 times the work in one dimension.
- **Reading a non-explosion as correctness.** At $\nu$ slightly above 1, a short leapfrog run can look fine; the error grows like $\lvert g\rvert^m$ and takes a while to show.

## 9. Simulation

[`sims/pde.py`](/math/ode/pde-basics/sims/pde/) checks the following:

- the explicit heat scheme against the sine series at $r = 0.4, 0.5, 0.52, 0.6$;
- the sine coefficients of a square pulse under heat, and the Gibbs overshoot of its partial sums;
- the heat kernel solution on the line against Brownian Monte Carlo;
- the maximum and energy of the cooling parabola;
- leapfrog for a plucked string at Courant numbers $0.5$, $1$ and $1.01$;
- Jacobi iteration for Laplace's equation on the square, and the mean-value property of the exact solution.

## 12. Connections

- **← <Ref to="math/calculus/vector-calculus#continuity-equation">vector calculus</Ref>:** conservation laws, the divergence theorem behind energy estimates and the mean-value property.
- **← <Ref to="math/ode/odes-and-flows#linear">linear ODEs</Ref>:** separation turns each PDE into one scalar ODE per mode.
- **↔ <a href="/math/fourier/fourier-series/">Fourier series</a>:** completeness of the sines, convergence and the Gibbs phenomenon.
- **→ <Ref to="math/ode/fokker-planck">Fokker–Planck</Ref>:** the heat equation with drift, for densities of SDEs and diffusion models.
- **→ <a href="/math/ode/sdes-and-ito/">SDEs and Itô</a>:** the martingale proof of Theorem 7.

## Further reading

- Strauss, *Partial Differential Equations: An Introduction*, ch. 1–4: derivations, d'Alembert, the maximum principle and separation of variables.
- Evans, *Partial Differential Equations*, ch. 2: the heat kernel, mean-value formulas and energy methods with full rigour.
- LeVeque, *Finite Difference Methods for Ordinary and Partial Differential Equations*, ch. 9–10, for stability of the schemes.
- Kac, "Can One Hear the Shape of a Drum?" (1966), on what the eigenvalues of the Laplacian reveal about a domain.
