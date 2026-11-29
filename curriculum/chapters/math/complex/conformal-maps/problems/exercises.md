# Exercises CM: Conformal maps and the Riemann mapping theorem

🟢 warm-up · 🟡 core · 🔴 stretch · 🟣 proof · 🔁 callback · 💻 code. Solutions at the bottom.

---

### CM.1 🟢 Where is it conformal?
Where are $z^3 - 3z$, $e^{z^2}$ and $\sin z$ conformal? What happens to angles at the other points?

### CM.2 🟢 Images of lines
Find the images of the line $\operatorname{Re}z = 1$ and the circle $|z - 1| = 1$ under $1/z$.

### CM.3 🟢 Three points
Find the Möbius map sending $-1, 0, 1$ to $-i, 1, i$. Where does it send the unit disc?

### CM.4 🟡 A sector
Map the sector $\{0 < \arg z < \pi/3\}$ conformally onto $\mathbb D$.

### CM.5 🟡 Fixed points
Show that a Möbius map other than the identity has one or two fixed points in $\hat{\mathbb C}$. Which automorphisms of $\mathbb D$ have a fixed point inside $\mathbb D$?

### CM.6 🟡 Schwarz in action
Let $f: \mathbb D \to \mathbb D$ be holomorphic with $f(0) = \frac12$. How large can $|f'(0)|$ be? Which $f$ attain it?

### CM.7 🟡 The half-plane
Prove directly that $\frac{az + b}{cz + d}$ with real $a, b, c, d$ and $ad - bc = 1$ maps $\mathbb H$ onto itself, using $\operatorname{Im}T(z) = \frac{\operatorname{Im}z}{|cz + d|^2}$.

### CM.8 🟡 Temperature in a strip
Find a bounded harmonic $u$ in the strip $\{0 < \operatorname{Im}z < \pi\}$ with $u = 0$ on the real axis and $u = 1$ on $\operatorname{Im}z = \pi$. Then do the same with $u = 1$ on $\operatorname{Re}z > 0$ of the bottom edge and 0 elsewhere on the boundary.

### CM.9 🟣 Automorphisms of $\mathbb C$
Prove that every injective entire function is $az + b$ with $a \ne 0$.

### CM.10 🟣 Annuli
Show that the annuli $\{1 < |z| < R\}$ and $\{1 < |z| < R'\}$ are conformally equivalent only if $R = R'$. *(Use $\log|f|$, which is harmonic, and the maximum principle; or reflect.)*

### CM.11 🟣 Hurwitz
Prove that if $f_n \to f$ uniformly on compacts and every $f_n$ is nonvanishing on a region, then $f$ is nonvanishing or identically zero.

### CM.12 🔴 Joukowski airfoils
Let $J(z) = z + 1/z$ and let $\Gamma$ be the circle through $1$ with centre $c = -0.1 + 0.1i$. Show that $J(\Gamma)$ has a cusp at $J(1) = 2$, and explain why the flow round the image needs circulation for the velocity to be finite at the cusp (the Kutta condition).

### CM.13 🔴 Fixed points of self-maps
Let $f: \mathbb D \to \mathbb D$ be holomorphic, not an automorphism, with a fixed point $p \in \mathbb D$. Show that the iterates $f^{\circ n}$ converge to $p$ uniformly on compacts.

### CM.14 🔁 Cauchy's theorem on the disc picture
Use the Cayley map to evaluate $\int_{-\infty}^\infty\frac{dx}{1 + x^2}$ as an integral round the unit circle. *(Compare with the residues chapter.)*

### CM.15 💻 The square map
Compute numerically the Schwarz–Christoffel map $f(z) = \int_0^z(1 - w^4)^{-1/2}dw$ on a polar grid in $\mathbb D$ and plot the image. Check that the image curves meet at right angles and that the corners are at $\pm K, \pm iK$ with $K = \Gamma(1/4)^2/(4\sqrt{2\pi})$.

---

## Solutions

<details><summary>CM.1</summary>

$(z^3 - 3z)' = 3(z^2 - 1)$: conformal except at $\pm1$, where angles double. $(e^{z^2})' = 2ze^{z^2}$: except at 0, where angles double. $\sin' = \cos$: except at $\frac\pi2 + k\pi$, where $\sin$ has a critical point of order 1 and angles double.
</details>

<details><summary>CM.2</summary>

$w = 1/z$, $z = 1/w$: $\operatorname{Re}(1/w) = 1$ means $\operatorname{Re}\bar w = |w|^2$, i.e. $u^2 + v^2 - u = 0$: the circle $|w - \frac12| = \frac12$ (through 0, the image of $\infty$). The circle $|z - 1| = 1$ passes through 0, so its image is a line: $|1/w - 1| = 1$ gives $|1 - w| = |w|$, the line $\operatorname{Re}w = \frac12$.
</details>

<details><summary>CM.3</summary>

$T(z) = \frac{az + b}{cz + d}$ with $T(0) = 1$: $b = d$. $T(1) = i$: $a + b = i(c + b)$. $T(-1) = -i$: $-a + b = -i(-c + b)$, i.e. $b - a = ic - ib$. Adding: $2b = 2ic$, so $c = -ib$; then $a = i(c + b) - b = i(-ib + b) - b = b + ib - b = ib$. With $b = 1$: $T(z) = \frac{iz + 1}{-iz + 1} = \frac{1 + iz}{1 - iz}$. It sends $i \mapsto 0$, so the unit circle (through $-1, 1, i$) goes to the circle through $-i, i, 0$, which is the imaginary axis; since $T(0) = 1$, the disc goes to the right half-plane.
</details>

<details><summary>CM.4</summary>

$z^3$ maps the sector onto $\mathbb H$, then the Cayley map $\frac{w - i}{w + i}$ onto $\mathbb D$: $f(z) = \frac{z^3 - i}{z^3 + i}$.
</details>

<details><summary>CM.5</summary>

$T(z) = z$ means $cz^2 + (d - a)z - b = 0$: a nonzero quadratic (two roots, possibly equal) if $c \ne 0$; if $c = 0$, $\infty$ is fixed and there is at most one more. Not the identity means not all coefficients vanish. An automorphism of $\mathbb D$ fixing $p \in \mathbb D$ is conjugate by $\varphi_p$ to a rotation; so the elliptic ones (conjugate to rotations) have a fixed point inside, the others (parabolic, hyperbolic) have their fixed points on the circle.
</details>

<details><summary>CM.6</summary>

$g = \varphi_{1/2}\circ f$ fixes 0, so $|g'(0)| \le 1$. $g'(0) = \varphi_{1/2}'(\frac12)f'(0) = \frac{1}{1 - 1/4}f'(0)$, so $|f'(0)| \le \frac34$, with equality iff $g$ is a rotation: $f = \varphi_{-1/2}(e^{i\theta}z) = \frac{e^{i\theta}z + 1/2}{1 + e^{i\theta}z/2}$. (This is Schwarz–Pick: $|f'(0)| \le 1 - |f(0)|^2$.)
</details>

<details><summary>CM.7</summary>

$T(z) = \frac{(az + b)(c\bar z + d)}{|cz + d|^2}$, and the imaginary part of the numerator is $\operatorname{Im}(adz + bc\bar z) = (ad - bc)\operatorname{Im}z$. So $\operatorname{Im}T(z) > 0$ iff $\operatorname{Im}z > 0$. The inverse matrix is again real with determinant 1, so $T$ is onto.
</details>

<details><summary>CM.8</summary>

$u = \operatorname{Im}z/\pi$, linear in $y$. For the second: $e^z$ maps the strip to $\mathbb H$, the bottom edge's right half $(0, \infty)$ to $(1, \infty)$, and the rest of the boundary to $(-\infty, 1)$. The harmonic function in $\mathbb H$ equal to 1 on $(1, \infty)$ and 0 on $(-\infty, 1)$ is $1 - \frac1\pi\arg(w - 1)$. So $u(z) = 1 - \frac1\pi\arg(e^z - 1)$.
</details>

<details><summary>CM.9</summary>

$g(z) = f(1/z)$ on $0 < |z| < \infty$. If $\infty$ were an essential singularity of $f$, then by Casorati–Weierstrass $f(\{|z| > 1\})$ is dense, but it is disjoint from the open set $f(\{|z| < 1\})$ by injectivity: contradiction. So $f$ has a pole at $\infty$ and is a polynomial; an injective polynomial has degree 1 (degree $n$ polynomials take most values $n$ times).
</details>

<details><summary>CM.10</summary>

Let $f: A_R \to A_{R'}$ be a conformal bijection. Composing with $z \mapsto R'/z$ if needed, $|f(z)| \to 1$ as $|z| \to 1$ and $|f(z)| \to R'$ as $|z| \to R$ (a bijection maps the inner boundary to one boundary component). Then $u = \log|f| - \alpha\log|z|$ with $\alpha = \log R'/\log R$ is harmonic with boundary values 0, so $u \equiv 0$. Locally $\log f - \alpha\log z$ is holomorphic with real part $u = 0$, hence a constant $i\beta$; differentiating, $zf'(z)/f(z) = \alpha$. Then $\frac1{2\pi i}\oint_{|z| = r}\frac{f'}f dz = \alpha$ is the winding number of $f(\{|z| = r\})$ round 0. That curve separates the two boundary circles of $A_{R'}$, so the winding number is 1 (the orientation was fixed by matching inner boundaries). So $\alpha = 1$ and $R' = R$.
</details>

<details><summary>CM.11</summary>

If $f$ is not identically 0 and $f(z_0) = 0$, choose a small circle round $z_0$ on which $f \ne 0$. $\frac1{2\pi i}\oint\frac{f_n'}{f_n} = 0$ for all $n$ (no zeros), and these converge to $\frac1{2\pi i}\oint\frac{f'}f \ge 1$. Contradiction. (Theorem 7 is this applied to $f_n - f_n(z_1)$.)
</details>

<details><summary>CM.12</summary>

$\Gamma$ passes through 1 and encloses $-1$ (since $|-1 - c| = |{-0.9 - 0.1i}| < |1 - c| = |1.1 - 0.1i|$). $J'(1) = 0$, so the angle of $\Gamma$ at 1 (a straight angle, $\pi$) is doubled to $2\pi$: a cusp. Flow round a circle maps to flow round the airfoil with velocity $\overline{F'(z)/J'(z)}$; since $J'(1) = 0$ this is infinite at the cusp unless $F'(1) = 0$, which fixes the circulation: the stagnation point is moved to $z = 1$. That is the Kutta condition, and it determines the lift.
</details>

<details><summary>CM.13</summary>

Conjugate by $\varphi_p$ so that $p = 0$. Then $|f(z)| \le |z|$ and $|f'(0)| < 1$ (not a rotation). On $|z| \le r < 1$, $\max_{|z| \le r}|f(z)|/|z| = c_r < 1$ by the strict maximum principle applied to $f(z)/z$ (not of constant modulus 1). So $|f^{\circ n}(z)| \le c_r^n r \to 0$ uniformly on $|z| \le r$, since each iterate stays in $|z| \le r$.
</details>

<details><summary>CM.14</summary>

Put $x = i\frac{1 + w}{1 - w}$ with $w = e^{i\theta}$ on the circle ($\theta \in (0, 2\pi)$). Then $1 + x^2 = \frac{(1 - w)^2 - (1 + w)^2}{(1 - w)^2} = \frac{-4w}{(1 - w)^2}$ and $dx = \frac{2i\,dw}{(1 - w)^2}$. So $\frac{dx}{1 + x^2} = \frac{-i\,dw}{2w} = \frac12 d\theta$ and the integral is $\frac12\cdot2\pi = \pi$.
</details>

<details><summary>CM.15</summary>

Integrate along the ray from 0 to $z$ with the trapezoid rule, as in [`sims/conformal.py`](../sims/conformal.py), taking care near the four singular points $\pm1, \pm i$. Circles $|z| = r$ map to rounded squares that approach the boundary square; radii map to curves meeting them at right angles. The corners come out at about $\pm1.311$ and $\pm1.311i$.
</details>
