# Exercises CI: Cauchy's theorem and integral formula

🟢 warm-up · 🟡 core · 🔴 stretch · 🟣 proof · 🔁 callback · 💻 code. Solutions at the bottom.

---

### CI.1 🟢 Straight from the definition
Compute $\int_\gamma z^2\,dz$ and $\int_\gamma |z|^2\,dz$ along the straight segment from $0$ to $2 + i$.

### CI.2 🟢 Which vanish?
For $\gamma$ the circle $|z| = 1$, which of these are zero without calculation? $\oint e^{z^2}dz$, $\oint\frac{dz}{z - 2}$, $\oint\frac{dz}{z^2}$, $\oint\frac{\sin z}{z}dz$, $\oint\bar z\,dz$, $\oint\frac{dz}{2z + 1}$.

### CI.3 🟢 Cauchy's formula
Evaluate $\oint_{|z|=2}\frac{z^3 + 1}{z - i}dz$ and $\oint_{|z|=2}\frac{e^{2z}}{(z+1)^4}dz$.

### CI.4 🟡 Partial fractions
Evaluate $\oint_\gamma\frac{dz}{z^2 - 1}$ where $\gamma$ is (a) $|z| = \tfrac12$; (b) $|z - 1| = 1$; (c) $|z| = 2$.

### CI.5 🟡 An ML estimate
Show that $\left|\int_{\gamma_R}\frac{e^{iz}}{z^2 + 1}dz\right| \le \frac{\pi R}{R^2 - 1}$ where $\gamma_R$ is the upper semicircle of radius $R > 1$.

### CI.6 🟡 Radii of convergence
Without computing coefficients, find the radius of convergence at 0 of the Taylor series of $\tan z$, $\frac1{e^z + 1}$ and $\frac{1}{\cos z - 1/2}$.

### CI.7 🟡 Growth and polynomials
Let $f$ be entire with $|f(z)| \le 3 + 2|z|^{5/2}$ for all $z$. Show $f$ is a polynomial of degree at most 2.

### CI.8 🟡 Mean values
Use the mean value property to compute $\int_0^{2\pi}e^{\cos t}\cos(\sin t)\,dt$.

### CI.9 🟣 Morera and uniform limits
Prove that if $f_n$ are holomorphic on $\Omega$ and $f_n \to f$ uniformly on compact subsets, then $f$ is holomorphic and $f_n' \to f'$ locally uniformly.

### CI.10 🟣 Entire functions with a gap
Let $f$ be entire and suppose its image misses a disc $D(w, \delta)$. Prove that $f$ is constant.

### CI.11 🟣 Minimum modulus
Prove that if $f$ is holomorphic and nonvanishing on a bounded domain and continuous on its closure, then $\min|f|$ is attained on the boundary. Give an example where $f$ has a zero and the conclusion fails.

### CI.12 🔴 Schwarz's lemma
Let $f: D(0,1) \to D(0,1)$ be holomorphic with $f(0) = 0$. Prove $|f(z)| \le |z|$ and $|f'(0)| \le 1$, with equality in either only if $f(z) = e^{i\theta}z$.

### CI.13 🔴 Fresnel integrals
Integrate $e^{iz^2}$ round the boundary of the sector $0 \le \arg z \le \pi/4$, $|z| \le R$ to show $\int_0^\infty\cos(x^2)dx = \int_0^\infty\sin(x^2)dx = \tfrac12\sqrt{\pi/2}$.

### CI.14 🔁 Green and Cauchy–Riemann
Show that if $f = u + iv$ is $C^1$ (not necessarily holomorphic) on a region $R$ bounded by $\gamma$, then $\oint_\gamma f\,dz = 2i\iint_R\frac{\partial f}{\partial\bar z}\,dx\,dy$, where $\frac{\partial}{\partial\bar z} = \frac12(\partial_x + i\partial_y)$. Recover $\oint\bar z\,dz = 2i\cdot\text{area}$.

### CI.15 💻 Numerical contour integration
Write a function that computes $\oint_{C(c,r)}f\,dz$ by the trapezoid rule with $N$ points. Plot the error against $N$ for $f = e^z/(z - 0.5)$ on $|z| = 1$; explain why the error decays geometrically rather than like $1/N^2$. Use it to compute the first ten Taylor coefficients of $\frac{z}{e^z - 1}$ and compare with $B_n/n!$.

---

## Solutions

<details><summary>CI.1</summary>

$z^3/3$ is a primitive: $(2+i)^3/3 = (2 + 11i)/3$. For $|z|^2$, parametrise $z = t(2 + i)$: $|z|^2 = 5t^2$, $dz = (2+i)dt$, integral $\frac53(2 + i)$.
</details>

<details><summary>CI.2</summary>

Zero: $e^{z^2}$ (entire); $\frac1{z-2}$ (pole outside); $\frac1{z^2}$ (primitive $-1/z$); $\frac{\sin z}z$ (removable singularity at 0, extends to an entire function). Not zero: $\bar z$ gives $2\pi i$; $\frac1{2z+1} = \frac12\cdot\frac1{z + 1/2}$ gives $\pi i$.
</details>

<details><summary>CI.3</summary>

$2\pi i(i^3 + 1) = 2\pi i(1 - i) = 2\pi + 2\pi i$. With $f = e^{2z}$, $f''' = 8e^{2z}$: $\frac{2\pi i}{3!}\cdot8e^{-2} = \frac{8\pi i}{3e^2}$.
</details>

<details><summary>CI.4</summary>

$\frac1{z^2 - 1} = \frac12\left(\frac1{z - 1} - \frac1{z+1}\right)$. (a) neither inside: 0. (b) only 1 inside: $\pi i$. (c) both: $\pi i - \pi i = 0$.
</details>

<details><summary>CI.5</summary>

On the arc $|e^{iz}| = e^{-\operatorname{Im}z} \le 1$ and $|z^2 + 1| \ge R^2 - 1$; the length is $\pi R$.
</details>

<details><summary>CI.6</summary>

$\tan z$: nearest poles $\pm\pi/2$, radius $\pi/2$. $\frac1{e^z+1}$: poles at $i\pi(2k+1)$, radius $\pi$. $\frac1{\cos z - 1/2}$: since $\cos(x + iy) = \cos x\cosh y - i\sin x\sinh y$, $\cos z$ is real only when $y = 0$ or $\sin x = 0$, and in the second case $\cos z = \pm\cosh y \ne \frac12$. So the zeros of $\cos z - \frac12$ are the real ones $\pm\pi/3 + 2\pi k$, so the radius is $\pi/3$.
</details>

<details><summary>CI.7</summary>

Cauchy estimates on $|z| = r$: $|c_n| \le (3 + 2r^{5/2})/r^n \to 0$ as $r \to \infty$ for $n \ge 3$. So $c_n = 0$ for $n \ge 3$.
</details>

<details><summary>CI.8</summary>

$e^{\cos t}\cos(\sin t) = \operatorname{Re}e^{e^{it}}$. The mean value property for $e^z$ at 0 on the unit circle: $\frac1{2\pi}\int_0^{2\pi}e^{e^{it}}dt = e^0 = 1$. So the integral is $2\pi$.
</details>

<details><summary>CI.9</summary>

$f$ is continuous (uniform limit). For a triangle $T$ in a disc in $\Omega$, $\oint_{\partial T}f = \lim\oint_{\partial T}f_n = 0$ by Theorem 1, so $f$ is holomorphic by Morera. For derivatives, on $\bar D(c, 2r) \subset \Omega$ and $|a - c| \le r$, the Cauchy formula gives $|f_n'(a) - f'(a)| \le \frac{2\pi\cdot2r}{2\pi}\cdot\frac{\max|f_n - f|}{r^2} \to 0$ uniformly.
</details>

<details><summary>CI.10</summary>

$g = \frac1{f - w}$ is entire (as $f \ne w$) and $|g| \le 1/\delta$. By Liouville $g$ is constant, so $f$ is. (Picard's little theorem says much more: a nonconstant entire function misses at most one value.)
</details>

<details><summary>CI.11</summary>

Apply the maximum principle to $1/f$, holomorphic since $f \ne 0$. Counterexample: $f(z) = z$ on the unit disc has $\min|f| = 0$ at the centre, while $|f| = 1$ on the boundary.
</details>

<details><summary>CI.12</summary>

$g(z) = f(z)/z$ (with $g(0) = f'(0)$) is holomorphic on the disc. On $|z| = r < 1$, $|g| \le 1/r$; by the maximum principle $|g| \le 1/r$ on $|z| \le r$; let $r \to 1$: $|g| \le 1$. Equality at an interior point makes $g$ a constant of modulus 1.
</details>

<details><summary>CI.13</summary>

On the segment $[0, R]$: $\int_0^R e^{ix^2}dx$. On the ray $z = te^{i\pi/4}$: $e^{iz^2} = e^{-t^2}$, giving $-e^{i\pi/4}\int_0^Re^{-t^2}dt \to -e^{i\pi/4}\frac{\sqrt\pi}2$. On the arc, $|e^{iz^2}| = e^{-R^2\sin2\theta}$ and Jordan's inequality $\sin2\theta \ge 4\theta/\pi$ bounds it by $\frac{\pi}{4R}(1 - e^{-R^2}) \to 0$. So $\int_0^\infty e^{ix^2}dx = e^{i\pi/4}\frac{\sqrt\pi}2 = \frac{\sqrt\pi}{2\sqrt2}(1 + i)$; take real and imaginary parts.
</details>

<details><summary>CI.14</summary>

Green: $\oint f\,dz = \oint f\,dx + if\,dy = \iint(i f_x - f_y)\,dx\,dy = 2i\iint\frac12(f_x + if_y) = 2i\iint\partial_{\bar z}f$. Cauchy–Riemann is exactly $\partial_{\bar z}f = 0$. For $f = \bar z = x - iy$: $\partial_{\bar z}\bar z = \frac12(1 + 1) = 1$, giving $2i\cdot$area.
</details>

<details><summary>CI.15</summary>

For an integrand holomorphic on an annulus $\rho^{-1} < |z|/r < \rho$ round the circle, the $N$-point trapezoid rule is exact for the Laurent terms $z^k$ with $N \nmid k + 1$ and aliases the rest, so the error is $O(\rho^{-N})$. For $e^z/(z - 0.5)$ on $|z| = 1$ the nearest singularity is at radius 0.5, so $\rho = 2$ and the error halves with each extra point: about $10^{-15}$ by $N = 50$. The coefficients of $\frac{z}{e^z - 1}$, computed on $|z| = 1$, are $1, -\frac12, \frac1{12}, 0, -\frac1{720}, 0, \frac1{30240}, \ldots$, which are $B_n/n!$.
</details>
