# Exercises: Multiple integrals and change of variables

🟢 warm-up · 🟡 core · 🔴 stretch · 🟣 proof · 🔁 callback · 💻 code. Solutions at the bottom.

---

### MI.1 🟢 Iterated
Compute $\iint_{[0,1]\times[0,2]}(x + y^2)\,dA$.

### MI.2 🟢 A region
Compute $\iint_Dxy\,dA$ over the region between $y = x^2$ and $y = x$.

### MI.3 🟡 Swap the order
Evaluate $\int_0^2\int_{y/2}^1e^{x^2}dx\,dy$.

### MI.4 🟢 Polar
Compute $\iint_{x^2+y^2\le4}e^{-(x^2+y^2)}dA$.

### MI.5 🟡 A cardioid
Find the area inside $r = 1 + \cos\theta$.

### MI.6 🟡 A cone
Find the volume under $z = 2 - \sqrt{x^2 + y^2}$ and above $z = 0$.

### MI.7 🟡 Spherical
For $\mathbf X \sim \mathcal N(\mathbf 0, I_3)$, compute $\mathbb E\lVert\mathbf X\rVert$ in spherical coordinates.

### MI.8 🟡 A one-dimensional transform
$X \sim \operatorname{Uniform}(0, 1)$. Find the density of $Y = X^2$ and of $Y = -\log X$.

### MI.9 🟡 Linear Gaussian
Show that if $\mathbf X \sim \mathcal N(\mathbf 0, I)$ and $\mathbf Y = A\mathbf X + \mathbf b$ with $A$ invertible, then $p_{\mathbf Y}$ is the $\mathcal N(\mathbf b, AA^\top)$ density.

### MI.10 🔴 A two-to-one map
$X \sim \mathcal N(0, 1)$. Find the density of $Y = X^2$ (the $\chi^2_1$ distribution).

### MI.11 🔴 Box–Muller
Let $U_1, U_2$ be independent uniform on $(0, 1)$, $R = \sqrt{-2\log U_1}$, $\Theta = 2\pi U_2$. Show that $(R\cos\Theta, R\sin\Theta)$ are independent standard normals.

### MI.12 🟣 The ball's volume
Prove $V_d = \frac{2\pi}dV_{d-2}$ by integrating over the first two coordinates in polar form, and deduce $V_d = \pi^{d/2}/\Gamma(d/2 + 1)$.

### MI.13 🟣 Linear change of variables
Prove Theorem 3 for a shear $x_1 \mapsto x_1 + cx_2$ in $\mathbb R^2$ using Fubini.

### MI.14 🔁 A flow's log-likelihood
A flow is $T = T_2 \circ T_1$ with $T_1(\mathbf x) = A\mathbf x$ and $T_2$ an affine coupling layer with scale $s(x_1)$. Write $\log p_{\mathbf Y}(T(\mathbf x))$ for $\mathbf x \sim \mathcal N(\mathbf 0, I)$. (See [normalising flows](/ml/generative/normalising-flows/) and [determinants](/math/linalg/determinants/).)

### MI.15 💻 Concentration
Sample $\mathcal N(\mathbf 0, I_d)$ for $d = 1, 3, 10, 100, 1000, 10^4$. Plot histograms of $\lVert\mathbf X\rVert - \sqrt d$, and of the angle between two independent samples. What do both concentrate around, and how does the spread scale?

---

## Solutions

<details><summary>MI.1</summary>

$\int_0^1\int_0^2(x + y^2)dy\,dx = \int_0^1(2x + \tfrac83)dx = 1 + \tfrac83 = \tfrac{11}3$.
</details>

<details><summary>MI.2</summary>

$\int_0^1\int_{x^2}^xxy\,dy\,dx = \int_0^1\tfrac x2(x^2 - x^4)dx = \tfrac12(\tfrac14 - \tfrac16) = \tfrac1{24}$.
</details>

<details><summary>MI.3</summary>

The region is $0 \le y \le 2x$, $0 \le x \le 1$: $\int_0^1\int_0^{2x}e^{x^2}dy\,dx = \int_0^12xe^{x^2}dx = e - 1 = 1.71828$.
</details>

<details><summary>MI.4</summary>

$\int_0^{2\pi}\int_0^2e^{-r^2}r\,dr\,d\theta = \pi(1 - e^{-4}) = 3.0841$.
</details>

<details><summary>MI.5</summary>

$\tfrac12\int_0^{2\pi}(1 + \cos\theta)^2d\theta = \tfrac12(2\pi + 0 + \pi) = \tfrac{3\pi}2 = 4.71239$.
</details>

<details><summary>MI.6</summary>

$\int_0^{2\pi}\int_0^2(2 - r)r\,dr\,d\theta = 2\pi(4 - \tfrac83) = \tfrac{8\pi}3 = 8.37758$, a third of the cylinder, as for any cone.
</details>

<details><summary>MI.7</summary>

$(2\pi)^{-3/2}\cdot4\pi\int_0^\infty r^3e^{-r^2/2}dr = (2\pi)^{-3/2}\cdot4\pi\cdot2 = 2\sqrt{2/\pi} = 1.59577$ (simulated: $1.5964$).
</details>

<details><summary>MI.8</summary>

$Y = X^2$: $x = \sqrt y$, $p_Y(y) = \frac1{2\sqrt y}$ on $(0, 1)$, so $P(Y < \tfrac14) = \tfrac12$. $Y = -\log X$: $x = e^{-y}$, $p_Y(y) = e^{-y}$ on $(0, \infty)$, the exponential distribution: inverse-CDF sampling.
</details>

<details><summary>MI.9</summary>

$p_{\mathbf Y}(\mathbf y) = \frac{(2\pi)^{-d/2}e^{-\frac12\lVert A^{-1}(\mathbf y - \mathbf b)\rVert^2}}{|\det A|}$, and $\lVert A^{-1}\mathbf u\rVert^2 = \mathbf u^\top(AA^\top)^{-1}\mathbf u$, $|\det A| = \sqrt{\det AA^\top}$.
</details>

<details><summary>MI.10</summary>

Both $\pm\sqrt y$ map to $y$: $p_Y(y) = 2\cdot\varphi(\sqrt y)\cdot\frac1{2\sqrt y} = \frac{e^{-y/2}}{\sqrt{2\pi y}}$ for $y > 0$.
</details>

<details><summary>MI.11</summary>

$P(R > r) = P(U_1 < e^{-r^2/2}) = e^{-r^2/2}$, so $R$ has density $re^{-r^2/2}$ and $\Theta$ is uniform. The joint density of $(R, \Theta)$ is $\frac1{2\pi}re^{-r^2/2}$; dividing by the polar Jacobian $r$ gives $\frac1{2\pi}e^{-(x^2+y^2)/2}$, a product of two standard normal densities.
</details>

<details><summary>MI.12</summary>

$V_d = \iint_{x_1^2+x_2^2\le1}V_{d-2}(1 - x_1^2 - x_2^2)^{(d-2)/2}dx_1dx_2 = 2\pi V_{d-2}\int_0^1(1 - r^2)^{(d-2)/2}r\,dr = \frac{2\pi}dV_{d-2}$. With $V_1 = 2$, $V_2 = \pi$, induction gives the formula ($\Gamma(x + 1) = x\Gamma(x)$, $\Gamma(\tfrac32) = \tfrac{\sqrt\pi}2$).
</details>

<details><summary>MI.13</summary>

For a box $[a, b]\times[c, d]$, the image under $(x_1, x_2) \mapsto (x_1 + cx_2, x_2)$ has, for each fixed $x_2$, a slice that is an interval of length $b - a$. By Fubini its area is $\int_c^d(b - a)dx_2$, the box's area, and $\det = 1$.
</details>

<details><summary>MI.14</summary>

$\log p_{\mathbf Y}(T\mathbf x) = -\tfrac12\lVert\mathbf x\rVert^2 - \tfrac d2\log2\pi - \log|\det A| - s((A\mathbf x)_1)$ (for a scalar $s$ on one coordinate; in general $-\sum_is_i$).
</details>

<details><summary>MI.15</summary>

$\lVert\mathbf X\rVert - \sqrt d$ concentrates around $0$ with standard deviation tending to $1/\sqrt2$ (no shrinking, but tiny relative to $\sqrt d$). The angle concentrates around $90°$ with spread about $1/\sqrt d$ radians: random high-dimensional vectors are nearly orthogonal.
</details>
