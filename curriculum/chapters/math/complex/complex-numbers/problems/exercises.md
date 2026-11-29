# Exercises CN: Complex numbers and the complex plane

🟢 warm-up · 🟡 core · 🔴 stretch · 🟣 proof · 🔁 callback · 💻 code. Solutions at the bottom.

---

### CN.1 🟢 Both forms
Write $z = -1 + \sqrt3\,i$ in polar form and compute $z^6$ and $1/z$.

### CN.2 🟢 Regions
Sketch $\{z : |z - 1| < 2\}$, $\{z : \operatorname{Re}(z^2) > 0\}$ and $\{z : |z - 1| = |z + i|\}$.

### CN.3 🟢 Roots
Find all $z$ with $z^6 = -64$ and with $z^2 = 3 + 4i$ (the second without polar form: set $z = a + bi$).

### CN.4 🟡 Sums of cosines
Use $\sum_{k=0}^{n-1} e^{ik\theta}$ to show $\sum_{k=0}^{n-1}\cos k\theta = \dfrac{\sin(n\theta/2)}{\sin(\theta/2)}\cos\dfrac{(n - 1)\theta}{2}$ for $\theta \notin 2\pi\mathbb Z$.

### CN.5 🟡 Rotations about a point
Show that rotating the plane by $\theta$ about the point $c$ is $z \mapsto c + e^{i\theta}(z - c)$. Compose a rotation by $90°$ about 0 with one by $90°$ about 1. What single motion is it?

### CN.6 🟡 Lagrange's identity
Prove $|z + w|^2 + |z - w|^2 = 2|z|^2 + 2|w|^2$ (the parallelogram law) and interpret it.

### CN.7 🟡 The complex cosine
Show $\cos(x + iy) = \cos x\cosh y - i\sin x\sinh y$, and deduce that $\cos z$ is unbounded on $\mathbb C$ and that $\cos z = 2$ has solutions. Find them.

### CN.8 🟡 Primitive roots of unity
How many primitive 12th roots of unity are there? Show that the primitive $n$-th roots of unity are the roots of $\Phi_n(z) = \prod_{\gcd(k,n)=1}(z - \omega_n^k)$ and that $z^n - 1 = \prod_{d \mid n}\Phi_d(z)$. Compute $\Phi_1, \Phi_2, \Phi_3, \Phi_4, \Phi_6$.

### CN.9 🟣 Chords of a polygon
Prove that $\prod_{k=1}^{n-1}(1 - \omega_n^k) = n$, and deduce that the product of the lengths of the $n - 1$ chords from one vertex of a regular $n$-gon inscribed in the unit circle is $n$.

### CN.10 🟣 The triangle inequality, equality case
Prove that $|z + w| = |z| + |w|$ iff one of $z, w$ is a nonnegative real multiple of the other.

### CN.11 🟣 No order on $\mathbb C$
Prove that there is no total order $<$ on $\mathbb C$ such that $a < b \Rightarrow a + c < b + c$, and $0 < a, 0 < b \Rightarrow 0 < ab$.

### CN.12 🔴 Möbius preview
Show that $z \mapsto 1/\bar z$ fixes the unit circle and swaps its inside and outside, and that $z \mapsto (z - i)/(z + i)$ maps the upper half-plane onto the unit disc.

### CN.13 🔴 Cardano
Show that substituting $x = u + v$ with $3uv = p$ turns $x^3 = px + q$ into $u^3 + v^3 = q$, $u^3v^3 = p^3/27$, and so derive Cardano's formula. Apply it to $x^3 = 15x + 4$ and check Bombelli's computation.

### CN.14 🔁 Rotation matrices *(callback to eigenvectors)*
Show that the real matrix $\begin{pmatrix} a & -b \\ b & a\end{pmatrix}$ has eigenvalues $a \pm bi$, and that, identifying $\mathbb R^2$ with $\mathbb C$, it acts as multiplication by $a + bi$.

### CN.15 💻 Newton fractal
Run Newton's method $z \mapsto z - (z^3 - 1)/(3z^2)$ from every point of a $600\times600$ grid on $[-2, 2]^2$, and colour each point by which cube root of unity it converges to. Count iterations to convergence and describe the boundary.

## Solutions

<details><summary>CN.1</summary>

$|z| = 2$, $\arg z = 2\pi/3$, so $z = 2e^{2\pi i/3}$. $z^6 = 64e^{4\pi i} = 64$. $1/z = \frac12e^{-2\pi i/3} = -\frac14 - \frac{\sqrt3}4 i$ (also $\bar z/|z|^2 = (-1 - \sqrt3 i)/4$).

</details>

<details><summary>CN.2</summary>

The open disc of radius 2 about 1. $\operatorname{Re}(z^2) = x^2 - y^2 > 0$: the two opposite quarter-planes between the lines $y = \pm x$ containing the real axis, $|y| < |x|$. Points equidistant from 1 and $-i$: the perpendicular bisector of the segment between them, the line $y = -x$.

</details>

<details><summary>CN.3</summary>

$-64 = 64e^{i\pi}$: $z = 2e^{i(\pi + 2\pi k)/6}$, $k = 0, \ldots, 5$, which are $\pm\sqrt3 \pm i$ and $\pm 2i$. For $z^2 = 3 + 4i$: $a^2 - b^2 = 3$, $2ab = 4$, and $|z|^2 = a^2 + b^2 = 5$. So $a^2 = 4$, $b^2 = 1$, with $ab > 0$: $z = \pm(2 + i)$.

</details>

<details><summary>CN.4</summary>

$\sum_{k=0}^{n-1}e^{ik\theta} = \frac{e^{in\theta} - 1}{e^{i\theta} - 1} = \frac{e^{in\theta/2}}{e^{i\theta/2}}\cdot\frac{e^{in\theta/2} - e^{-in\theta/2}}{e^{i\theta/2} - e^{-i\theta/2}} = e^{i(n-1)\theta/2}\frac{\sin(n\theta/2)}{\sin(\theta/2)}$. Take real parts. (This is the Dirichlet kernel of Fourier series in disguise.)

</details>

<details><summary>CN.5</summary>

Translate $c$ to 0, rotate, translate back. Rotation by $90°$ about 0 is $z \mapsto iz$; about 1 it is $z \mapsto 1 + i(z - 1)$. Composing (first about 0, then about 1): $z \mapsto 1 + i(iz - 1) = 1 - i - z$. That is $z \mapsto -(z - c) + c$ with $2c = 1 - i$: the half turn about $c = (1 - i)/2$. Angles add: $90° + 90° = 180°$.

</details>

<details><summary>CN.6</summary>

$|z \pm w|^2 = |z|^2 + |w|^2 \pm 2\operatorname{Re}(z\bar w)$; add. The sum of the squares of the diagonals of a parallelogram equals the sum of the squares of its four sides.

</details>

<details><summary>CN.7</summary>

$\cos(x + iy) = \cos x\cos(iy) - \sin x\sin(iy)$ by the addition formula (which follows from the exponent law), and $\cos(iy) = \cosh y$, $\sin(iy) = i\sinh y$. On the imaginary axis $\cos(iy) = \cosh y \to \infty$. $\cos z = 2$: need $\sin x\sinh y = 0$ and $\cos x\cosh y = 2$. $\sinh y = 0$ gives $\cos x = 2$, impossible; so $\sin x = 0$, $\cos x = 1$ (as $\cosh y > 0$), $x = 2\pi k$, $\cosh y = 2$, $y = \pm\ln(2 + \sqrt3)$. So $z = 2\pi k \pm i\ln(2 + \sqrt3)$.

</details>

<details><summary>CN.8</summary>

$\varphi(12) = 4$: $\omega^1, \omega^5, \omega^7, \omega^{11}$. Every $n$-th root of unity has some exact order $d \mid n$, and is then a primitive $d$-th root, so sorting the roots of $z^n - 1$ by order gives $z^n - 1 = \prod_{d \mid n}\Phi_d$. $\Phi_1 = z - 1$, $\Phi_2 = z + 1$, $\Phi_3 = z^2 + z + 1$, $\Phi_4 = z^2 + 1$, $\Phi_6 = z^2 - z + 1$ (from $z^6 - 1 = \Phi_1\Phi_2\Phi_3\Phi_6$). They all have integer coefficients, a fact that holds for every $n$.

</details>

<details><summary>CN.9</summary>

$z^n - 1 = \prod_{k=0}^{n-1}(z - \omega^k)$, so $\frac{z^n - 1}{z - 1} = 1 + z + \cdots + z^{n-1} = \prod_{k=1}^{n-1}(z - \omega^k)$. At $z = 1$: $n = \prod_{k=1}^{n-1}(1 - \omega^k)$. Take moduli: $|1 - \omega^k|$ is the distance from the vertex 1 to the vertex $\omega^k$.

</details>

<details><summary>CN.10</summary>

From the proof of Theorem 1, equality holds iff $\operatorname{Re}(z\bar w) = |z\bar w|$, i.e. $z\bar w$ is a nonnegative real. If $w \ne 0$ that says $z = (z\bar w)w/|w|^2$ is a nonnegative real multiple of $w$; if $w = 0$ it is trivially true.

</details>

<details><summary>CN.11</summary>

In such an order, for any $a \ne 0$ either $0 < a$ or $a < 0$ (and then $0 < -a$ by adding $-a$), so $0 < a^2$ in both cases ($a^2 = (-a)^2$). Then $0 < 1 = 1^2$ and $0 < i^2 = -1$, so $0 < 1 + (-1) = 0$. Contradiction.

</details>

<details><summary>CN.12</summary>

$1/\bar z = z/|z|^2$: same argument as $z$, reciprocal modulus. So $|z| = 1$ is fixed and $|z| < 1 \leftrightarrow |z| > 1$ (inversion in the circle). For $w = (z - i)/(z + i)$: $|w| < 1$ iff $|z - i| < |z + i|$ iff $z$ is closer to $i$ than to $-i$ iff $\operatorname{Im}z > 0$. It is a bijection since $z = i(1 + w)/(1 - w)$ inverts it. (This is the Cayley transform, a conformal map; see <a href="/math/complex/conformal-maps/">conformal maps</a>.)

</details>

<details><summary>CN.13</summary>

$(u + v)^3 = u^3 + v^3 + 3uv(u + v)$, so $x^3 = 3uv\,x + u^3 + v^3$. Matching, $3uv = p$ and $u^3 + v^3 = q$. Then $u^3, v^3$ are the roots of $t^2 - qt + p^3/27$, i.e. $\frac q2 \pm\sqrt{q^2/4 - p^3/27}$. For $p = 15$, $q = 4$: $t = 2 \pm\sqrt{4 - 125} = 2 \pm 11i$. Since $(2 + i)^3 = 2 + 11i$, take $u = 2 + i$, $v = 2 - i$ (check $3uv = 3\cdot5 = 15$), $x = 4$. The other choices of cube roots, $u\omega, v\bar\omega$, give the other real roots $-2 \pm\sqrt3$.

</details>

<details><summary>CN.14</summary>

Characteristic polynomial $(\lambda - a)^2 + b^2$, roots $a \pm bi$. The matrix sends $(x, y)$ to $(ax - by, bx + ay)$, which is the real and imaginary parts of $(a + bi)(x + iy)$. In polar form, $a + bi = re^{i\theta}$, and the matrix is $r$ times the rotation by $\theta$.

</details>

<details><summary>CN.15</summary>

With NumPy, iterate the whole grid at once for about 40 steps, then assign each point to the nearest root. The three basins are interleaved along a fractal boundary (the Julia set of the Newton map): near any boundary point all three colours appear, a theorem of Fatou and Julia. Iteration counts are small near the roots and blow up along the boundary, and near 0 where $z^2$ is small and the first step throws points far away.

</details>
