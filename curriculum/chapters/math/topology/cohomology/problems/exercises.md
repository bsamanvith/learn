# Exercises CO: Cohomology and de Rham's theorem

🟢 warm-up · 🟡 core · 🔴 stretch · 🟣 proof · 🔁 callback · 💻 code. Solutions at the bottom.

---

### CO.1 🟢 Coboundaries by hand
On the filled triangle $[0, 1, 2]$, let $g = (g_0, g_1, g_2) = (0, 1, 3)$ and let $f$ be the 1-cochain with $f[0, 1] = 1$, $f[1, 2] = 2$, $f[0, 2] = 2$. Compute $\delta g$ and $\delta f$. Is $f$ a coboundary?

### CO.2 🟢 Closed or exact?
On $\mathbb R^2$, decide which are closed and which exact: $\omega_1 = 2xy\,dx + x^2\,dy$, $\omega_2 = y\,dx - x\,dy$, $\omega_3 = e^x\sin y\,dx + e^x\cos y\,dy$. Give a potential where one exists.

### CO.3 🟢 Periods
Compute $\oint\omega$ around the unit circle for $\omega = \frac{x\,dx + y\,dy}{x^2 + y^2}$ and for $\omega = \frac{(x - 2)\,dy - y\,dx}{(x - 2)^2 + y^2}$, both on their natural domains. Which is exact there?

### CO.4 🟡 The 2-sphere
Using the boundary of the tetrahedron, show $H^*(S^2; \mathbb Z) = (\mathbb Z, 0, \mathbb Z)$ and that the generator of $H^2$ is any cochain that is 1 on one triangle and 0 on the others.

### CO.5 🟡 The plane minus two points
Show $H^1_{dR}(\mathbb R^2\setminus\{p, q\}) \cong \mathbb R^2$. Write down a basis, and find the class of $\omega = \frac{-y\,dx + x\,dy}{x^2 + y^2} + \frac{-y\,dx + (x - 1)\,dy}{(x - 1)^2 + y^2}$ with $p = 0$, $q = (1, 0)$ in that basis, using its period around a big circle.

### CO.6 🟡 A wedge of circles
For the wedge of two circles (two hollow triangles sharing a vertex), compute $H^*$ and show that every cup product of degree-1 classes is 0. What is the general statement for a 1-dimensional complex?

### CO.7 🟡 Universal coefficients
Use $H_*$ of the Klein bottle, $(\mathbb Z, \mathbb Z\oplus\mathbb Z/2, 0)$, to find $H^*(K; \mathbb Z)$, $H^*(K; \mathbb Q)$ and $H^*(K; \mathbb Z/2)$.

### CO.8 🟡 Functoriality
Let $p: S^1 \to S^1$, $z \mapsto z^n$. Compute $p^*$ on $H^1_{dR}(S^1) = \mathbb R[d\theta]$, and on $H^1(S^1; \mathbb Z)$.

### CO.9 🟣 Integration of a closed form only depends on the homotopy class
Let $\omega$ be a closed 1-form on an open $U \subseteq \mathbb R^2$ and $H: [0, 1]^2 \to U$ a smooth homotopy of closed loops $\gamma_0, \gamma_1$ (with $H(s, 0) = H(s, 1)$). Prove $\oint_{\gamma_0}\omega = \oint_{\gamma_1}\omega$.

### CO.10 🟣 Divergence-free is not curl
On $\mathbb R^3\setminus\{0\}$, let $\Phi = \frac{x\,dy\wedge dz + y\,dz\wedge dx + z\,dx\wedge dy}{r^3}$. Show $d\Phi = 0$ and $\int_{S^2}\Phi = 4\pi$, and conclude that the field $\mathbf x/r^3$ has zero divergence but is not the curl of any field on $\mathbb R^3\setminus\{0\}$.

### CO.11 🟣 Cup products and pullback
Show that a simplicial map $\phi$ satisfies $\phi^\#(\alpha\smile\beta) = \phi^\#\alpha\smile\phi^\#\beta$ when $\phi$ preserves the vertex order, and deduce that $\phi^*$ is a ring homomorphism.

### CO.12 🔴 Forms on the torus
Show that every closed 1-form on $T = \mathbb R^2/\mathbb Z^2$ is $a\,dx + b\,dy + df$ with $a = \int_0^1\omega(\partial_x)\,dx$ along $y = 0$, similarly for $b$, and $f$ a smooth function on $T$. Conclude $H^1_{dR}(T) = \mathbb R^2$.

### CO.13 🔴 Linking number as a period
For disjoint closed curves $\gamma_1, \gamma_2$ in $\mathbb R^3$, the Gauss linking integral is $\frac1{4\pi}\oint\oint\frac{(\mathbf x - \mathbf y)\cdot(d\mathbf x\times d\mathbf y)}{|\mathbf x - \mathbf y|^3}$. Explain, using CO.10 and de Rham's theorem on $\mathbb R^3\setminus\gamma_2$, why it is an integer that does not change under deformations that keep the curves disjoint.

### CO.14 🔁 Gauge potentials
(Callback to <a href="/math/calculus/vector-calculus/">vector calculus</a> and <a href="/physics/em/gauge-invariance/">gauge invariance</a>.) Outside an infinite solenoid of flux $\Phi_B$ the magnetic field is 0. Write a vector potential $\mathbf A$ outside it, show $\nabla\times\mathbf A = 0$ there, and show that no gauge transformation $\mathbf A \mapsto \mathbf A + \nabla\chi$ makes $\mathbf A = 0$ outside. Which cohomology group is responsible?

### CO.15 💻 Cohomology calculator
Write a function that takes top simplices, builds the coboundary matrices, and returns the Betti numbers over $\mathbb Q$ and $\mathbb Z/2$. Test it on the hollow triangle, the tetrahedron boundary, the $3\times3$ torus and the 6-vertex $\mathbb RP^2$, and compare with [`sims/cohomology.py`](../sims/cohomology.py).

---

## Solutions

<details><summary>CO.1</summary>

$\delta g[0, 1] = 1$, $\delta g[1, 2] = 2$, $\delta g[0, 2] = 3$. $\delta f[0, 1, 2] = f[1, 2] - f[0, 2] + f[0, 1] = 2 - 2 + 1 = 1 \ne 0$, so $f$ is not even a cocycle, let alone a coboundary. (On the filled triangle $H^1 = 0$: every cocycle is a coboundary, but $f$ isn't a cocycle.)
</details>

<details><summary>CO.2</summary>

$\omega_1 = d(x^2y)$: exact. $d\omega_2 = (-1 - 1)\,dx\wedge dy = -2\,dx\wedge dy$: not closed. $\omega_3$: $\partial_x(e^x\cos y) = e^x\cos y = \partial_y(e^x\sin y)$, closed, and $\omega_3 = d(e^x\sin y)$. On $\mathbb R^2$ the Poincaré lemma says closed implies exact anyway.
</details>

<details><summary>CO.3</summary>

$\frac{x\,dx + y\,dy}{r^2} = d(\log r)$, exact on $\mathbb R^2\setminus\{0\}$, period 0. The second is $d\theta$ centred at $(2, 0)$, closed on $\mathbb R^2\setminus\{(2, 0)\}$. The unit circle doesn't wind round $(2, 0)$, so its period is 0; but it is not exact on its domain, since its period round $(2, 0)$ is $2\pi$. A zero period on one loop doesn't prove exactness: all periods must vanish.
</details>

<details><summary>CO.4</summary>

Faded example in the text: $n = (4, 6, 4)$, $\operatorname{rank}\delta_0 = 3$, $\operatorname{rank}\delta_1 = 3$. So $H^0 = \mathbb Z$, $\dim H^1 = 6 - 3 - 3 = 0$, $\dim H^2 = 4 - 3 = 1$, and $H^1$ is torsion free by universal coefficients ($H_0$ is free). $H^2 = \mathbb Z^4/\operatorname{im}\delta_1$ maps onto $\mathbb Z$ by $f \mapsto \langle f, [S^2]\rangle$ with kernel $\operatorname{im}\delta_1$. A cochain that is 1 on one triangle and 0 elsewhere pairs to $\pm1$ with $[S^2]$, so it generates. The simulation checks the Betti numbers.
</details>

<details><summary>CO.5</summary>

By Mayer–Vietoris or by the same argument as Theorem 6 with two periods: a closed 1-form is determined up to exact forms by its periods around small circles $C_p, C_q$, and every loop is homologous to $m C_p + n C_q$. Basis $d\theta_p, d\theta_q$, the angle forms centred at $p$ and $q$. The given $\omega$ is $d\theta_p + d\theta_q$: periods $2\pi$ round each puncture, so its class is $(1, 1)$, and round a big circle containing both the period is $4\pi$.
</details>

<details><summary>CO.6</summary>

$V = 5$, $E = 6$, no triangles. $H^0 = \mathbb Z$, $\operatorname{rank}\delta_0 = 4$, $H^1 = \mathbb Z^6/\operatorname{im}\delta_0 \cong \mathbb Z^2$ (two loops), $H^2 = 0$ because there are no 2-simplices. So every cup product into $H^2$ is 0, trivially. In general a 1-dimensional complex has $C^k = 0$ for $k \ge 2$, so all products of positive-degree classes vanish. The simulation checks $H^1 \cong \mathbb Z^2$.
</details>

<details><summary>CO.7</summary>

Over $\mathbb Z$: $H^0 = \mathbb Z$; $H^1 = \operatorname{Hom}(\mathbb Z\oplus\mathbb Z/2, \mathbb Z)\oplus\operatorname{Ext}(\mathbb Z, \mathbb Z) = \mathbb Z$; $H^2 = \operatorname{Hom}(0, \mathbb Z)\oplus\operatorname{Ext}(\mathbb Z\oplus\mathbb Z/2, \mathbb Z) = \mathbb Z/2$. Over $\mathbb Q$: $(\mathbb Q, \mathbb Q, 0)$. Over $\mathbb Z/2$: $\dim = (1, 2, 1)$; check: $\chi = 1 - 2 + 1 = 0$.
</details>

<details><summary>CO.8</summary>

$p^*d\theta = d(n\theta) = n\,d\theta$, so $p^*$ is multiplication by $n$ on $H^1_{dR}$. On $H^1(S^1; \mathbb Z) = \operatorname{Hom}(H_1, \mathbb Z)$, $p_*$ is $n$ on $H_1$, and $p^*$ is its dual, also multiplication by $n$. The degree of the map is visible in cohomology.
</details>

<details><summary>CO.9</summary>

$H^*\omega$ is a closed 1-form on the square ($d$ commutes with pullback). By Stokes on $[0, 1]^2$, $0 = \int_{[0,1]^2}H^*d\omega = \int_{\partial[0,1]^2}H^*\omega$. The boundary consists of $\gamma_0$, $\gamma_1$ (reversed) and the two sides $s = 0$ and $s = 1$, which are the same path $t \mapsto H(t, 0) = H(t, 1)$ traversed in opposite directions, so they cancel. Hence $\oint_{\gamma_0}\omega - \oint_{\gamma_1}\omega = 0$. (Here $s$ is the loop parameter and $t$ the homotopy parameter.)
</details>

<details><summary>CO.10</summary>

$d\Phi = \operatorname{div}(\mathbf x/r^3)\,dx\wedge dy\wedge dz$, and $\operatorname{div}(\mathbf x/r^3) = \frac{3}{r^3} - \frac{3r^2}{r^5} = 0$. On the unit sphere $\Phi$ restricts to the area form (the field is the unit normal), so $\int_{S^2}\Phi = 4\pi$. If $\mathbf x/r^3 = \nabla\times\mathbf A$, then $\Phi = d\alpha$ with $\alpha$ the 1-form of $\mathbf A$, and Stokes gives $\int_{S^2}d\alpha = \int_{\partial S^2}\alpha = 0$. Contradiction. So $[\Phi] \ne 0$ in $H^2_{dR}(\mathbb R^3\setminus\{0\}) \cong \mathbb R$: the Dirac monopole.
</details>

<details><summary>CO.11</summary>

Let $\sigma = [v_0, \ldots, v_{p+q}]$ in increasing order. If the $\phi(v_i)$ are distinct, they are still increasing, so $(\phi^\#(\alpha\smile\beta))(\sigma) = (\alpha\smile\beta)[\phi v_0, \ldots, \phi v_{p+q}] = \alpha[\phi v_0..\phi v_p]\,\beta[\phi v_p..\phi v_{p+q}] = (\phi^\#\alpha\smile\phi^\#\beta)(\sigma)$. If not, the left side is 0 ($\phi_\#\sigma = 0$), and because $\phi$ is order preserving some adjacent pair has $\phi v_i = \phi v_{i+1}$. If $i + 1 \le p$ that pair lies in the front face, so $\phi^\#\alpha$ vanishes on it; if $i \ge p$ it lies in the back face and $\phi^\#\beta$ vanishes. Either way the right side is 0. Passing to classes, $\phi^*(a\smile b) = \phi^*a\smile\phi^*b$, and $\phi^*1 = 1$, so $\phi^*$ is a ring homomorphism. (For maps that don't preserve the order, use that the product on classes is independent of the order.)
</details>

<details><summary>CO.12</summary>

Pull $\omega$ back to $\mathbb R^2$: a closed, $\mathbb Z^2$-periodic form. By the Poincaré lemma $\omega = dF$ on $\mathbb R^2$. Periodicity of $\omega$ makes $F(x + 1, y) - F(x, y)$ have zero derivative, so it is a constant, equal to $a$ (the integral along $y = 0$); likewise $F(x, y + 1) - F(x, y) = b$. Then $f = F - ax - by$ is periodic, so it descends to $T$, and $\omega = a\,dx + b\,dy + df$. The map $[\omega] \mapsto (a, b)$ is well defined (exact forms have zero periods) and bijective, so $H^1_{dR}(T) = \mathbb R^2$.
</details>

<details><summary>CO.13</summary>

Fix $\gamma_2$. The integrand, integrated over $\mathbf y \in \gamma_2$, gives a 1-form $\omega$ on $\mathbb R^3\setminus\gamma_2$ whose field is the Biot–Savart field of a unit current in $\gamma_2$; it is closed (curl-free away from the wire). Its period round a small loop encircling $\gamma_2$ once is $4\pi$ (Ampère, equivalently CO.10's flux through a cone). $H_1(\mathbb R^3\setminus\gamma_2) \cong \mathbb Z$ (Alexander duality), generated by that small loop, so the period of $\omega$ on $\gamma_1$ is $4\pi$ times the integer class of $\gamma_1$. Dividing by $4\pi$ gives an integer; and it is constant under deformations through disjoint curves by CO.9 (homotopic loops in $\mathbb R^3\setminus\gamma_2$) and by symmetry in the two curves.
</details>

<details><summary>CO.14</summary>

In cylindrical coordinates with the solenoid along the $z$-axis, $\mathbf A = \frac{\Phi_B}{2\pi r}\hat{\boldsymbol\theta}$ outside, i.e. the 1-form $\frac{\Phi_B}{2\pi}d\theta$. It is closed: $\nabla\times\mathbf A = 0$ for $r > R$. Gauge transformations add exact forms, which do not change periods, and $\oint\mathbf A\cdot d\mathbf l = \Phi_B$ round the solenoid by Stokes inside. So $\mathbf A$ cannot be gauged to 0 unless $\Phi_B = 0$. The group is $H^1_{dR}(\mathbb R^3\setminus\text{cylinder}) \cong \mathbb R$, and the Aharonov–Bohm phase $\frac{e}{\hbar}\Phi_B$ is $\frac e\hbar$ times the period.
</details>

<details><summary>CO.15</summary>

Generate all faces of the top simplices, index the $k$-simplices, and build $\delta_k$ as the transpose of $\partial_{k+1}$. Then $b^k = n_k - \operatorname{rank}\delta_k - \operatorname{rank}\delta_{k-1}$, with ranks by Gaussian elimination over $\mathbb Q$ (fractions) or $\mathbb Z/2$. Expected: hollow triangle $(1, 1)$; tetrahedron boundary $(1, 0, 1)$; torus $(1, 2, 1)$ over both; $\mathbb RP^2$ $(1, 0, 0)$ over $\mathbb Q$ and $(1, 1, 1)$ over $\mathbb Z/2$. The `Complex` class in the simulation does exactly this.
</details>
