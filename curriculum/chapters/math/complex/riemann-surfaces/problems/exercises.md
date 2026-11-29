# Exercises RW: Riemann surfaces

🟢 warm-up · 🟡 core · 🔴 stretch · 🟣 proof · 🔁 callback · 💻 code. Solutions at the bottom.

---

### RW.1 🟢 Branch points
Find the branch points (including $\infty$ if it is one) and the number of sheets of: $\sqrt{z - i}$; $\sqrt[4]{z}$; $\sqrt{z^2 + 1}$; $\sqrt{z(z^2 + 1)}$; $\log(z - 1) - \log(z + 1)$.

### RW.2 🟢 Ramification indices
For $f(z) = z^3 - 3z$ as a map $\hat{\mathbb C} \to \hat{\mathbb C}$, find all ramification points and their indices, and check Riemann–Hurwitz.

### RW.3 🟢 Charts at infinity
Show that a polynomial $p$ of degree $n$ extends to a holomorphic map $\hat{\mathbb C} \to \hat{\mathbb C}$ with $e_\infty = n$.

### RW.4 🟡 Hyperelliptic genera
Find the genus of $w^2 = z^5 - 1$, of $w^2 = z^6 - 1$ and of $w^2 = z(z^4 - 1)$.

### RW.5 🟡 Superelliptic genera
Find the genus of $w^3 = z^4 - 1$ (by Riemann–Hurwitz) and of $x^4 + y^4 = 1$, and compare with the formula $\frac{(d - 1)(d - 2)}2$.

### RW.6 🟡 No maps up in genus
Use Riemann–Hurwitz to show that if $f: X \to Y$ is nonconstant holomorphic between compact Riemann surfaces then $g_X \ge g_Y$. Deduce that there is no nonconstant holomorphic map from $\hat{\mathbb C}$ to a torus.

### RW.7 🟡 Unramified covers of a torus
Show that every connected unramified $n$-sheeted cover of a torus is a torus, using Riemann–Hurwitz, and describe one for each $n$.

### RW.8 🟡 Monodromy of a cubic
For $w^2 = z(z - 1)(z - \lambda)$, write down the monodromy permutation for a loop round each of $0, 1, \lambda$ and for a large loop, and check that the product of the first three is the inverse of the last.

### RW.9 🟣 Holomorphic functions on compact surfaces
Prove that every holomorphic function on a compact Riemann surface is constant.

### RW.10 🟣 Degree of a meromorphic function
Show that a meromorphic function $f$ on a compact Riemann surface has as many zeros as poles, counted with multiplicity. Deduce that a meromorphic function on $\hat{\mathbb C}$ is rational.

### RW.11 🟣 Automorphisms of the disc
Show that every biholomorphism $\mathbb D \to \mathbb D$ fixing 0 is a rotation (Schwarz lemma), and deduce that $\mathrm{Aut}(\mathbb D) = \{e^{i\theta}\frac{z - a}{1 - \bar az} : |a| < 1\}$.

### RW.12 🔴 Hurwitz's bound, the easy part
Let $G$ be a finite group of automorphisms of a compact $X$ of genus $g \ge 2$, acting with quotient $Y = X/G$ of genus $h$ and branch points with stabiliser orders $m_1, \ldots, m_r$. Show $2g - 2 = |G|\left(2h - 2 + \sum_i(1 - \frac1{m_i})\right)$. Show that the bracket is at least $\frac1{42}$ when positive, and deduce $|G| \le 84(g - 1)$.

### RW.13 🔴 Picard from uniformisation
Assume $\mathbb D$ is the universal cover of $\mathbb C\setminus\{0, 1\}$. Prove Picard's little theorem: an entire function omitting two values is constant.

### RW.14 🔁 Elliptic integrals
(Callback to <a href="/math/complex/residues/">residues</a> and <a href="/math/number-theory/elliptic-curves/">elliptic curves</a>.) On $w^2 = (1 - z^2)(1 - k^2z^2)$ with $0 < k < 1$, the form $\frac{dz}{w}$ is holomorphic everywhere, including over the branch points and $\infty$. Explain why its integrals over closed loops form a lattice, and relate $4\int_0^1\frac{dz}{\sqrt{(1 - z^2)(1 - k^2z^2)}}$ to the period of a pendulum.

### RW.15 💻 Monodromy by computer
Write a function that continues all $n$ values of $w = \sqrt[n]{\prod(z - a_i)}$ along a polygonal loop and returns the permutation of the sheets. Use it to find the local monodromies and the points over $\infty$ for $w^3 = z^4 - 1$, and check your genus from RW.5. Compare with [`sims/riemann.py`](../sims/riemann.py).

---

## Solutions

<details><summary>RW.1</summary>

$\sqrt{z - i}$: $i$ and $\infty$, 2 sheets. $\sqrt[4]z$: 0 and $\infty$, 4 sheets. $\sqrt{z^2 + 1}$: $\pm i$; a large loop goes round both, the sign flips twice, so $\infty$ is not a branch point; 2 sheets. $\sqrt{z(z^2 + 1)}$: $0, \pm i$ and $\infty$ (three points, odd); 2 sheets, genus 1. $\log\frac{z - 1}{z + 1}$: $\pm1$, infinitely many sheets (a loop round 1 adds $2\pi i$, round $-1$ subtracts it), but a large loop round both changes nothing, so $\infty$ is not a branch point.
</details>

<details><summary>RW.2</summary>

$f'(z) = 3z^2 - 3$ vanishes at $\pm1$, each a simple zero of $f'$, so $e = 2$ at $z = \pm1$ (over $\mp2$). At $\infty$, $e = 3$. Total $\sum(e_p - 1) = 1 + 1 + 2 = 4$, and $2\cdot0 - 2 = 3(-2) + 4$. ✓
</details>

<details><summary>RW.3</summary>

In the charts $u = 1/z$ near $\infty$ and $v = 1/w$ on the target, $v = 1/p(1/u) = \frac{u^n}{a_n + a_{n-1}u + \cdots + a_0u^n}$, which is holomorphic at $u = 0$ with a zero of order $n$. So $p(\infty) = \infty$ and $e_\infty = n$.
</details>

<details><summary>RW.4</summary>

$k = 5$: $\lceil 5/2\rceil - 1 = 2$. $k = 6$: $3 - 1 = 2$. $z(z^4 - 1)$ has $k = 5$ distinct roots: genus 2. (All three have genus 2; $w^2 = z^6 - 1$ has two points over $\infty$, the other two have one.)
</details>

<details><summary>RW.5</summary>

$w^3 = z^4 - 1$: the faded example in the text, $2g - 2 = -6 + 8 + 2$, $g = 3$. $x^4 + y^4 = 1$: $n = k = 4$, so $\gcd = 4$, four unramified points at $\infty$: $2g - 2 = -8 + 4\cdot3 + 0 = 4$, $g = 3$, matching $\frac{3\cdot2}2 = 3$. (The first is a smooth plane quartic too, after homogenising suitably, so 3 is no coincidence.)
</details>

<details><summary>RW.6</summary>

If $g_Y \ge 1$, $2g_X - 2 \ge n(2g_Y - 2) \ge 2g_Y - 2$ since the ramification term is $\ge 0$ and $2g_Y - 2 \ge 0$. If $g_Y = 0$ there is nothing to prove. A nonconstant map $\hat{\mathbb C} \to$ torus would need $0 \ge 1$.
</details>

<details><summary>RW.7</summary>

Unramified, so $2g_X - 2 = n(2 - 2) = 0$ and $g_X = 1$. Example: $\mathbb C/(n\mathbb Z + i\mathbb Z) \to \mathbb C/(\mathbb Z + i\mathbb Z)$, the identity on $\mathbb C$ descending, degree $n$.
</details>

<details><summary>RW.8</summary>

With two sheets, every local monodromy round $0, 1, \lambda$ is the transposition $\tau$ (each is a simple root). The large loop is homotopic in $\mathbb C\setminus\{0, 1, \lambda\}$ to the product of the three small loops (in a suitable order), so its monodromy is $\tau^3 = \tau$: $\infty$ is a branch point. A loop round $\infty$ in the sphere is the large loop reversed, with monodromy $\tau^{-1} = \tau$, and the product of all four is the identity, as it must be since the four loops multiply to a trivial loop on the sphere.
</details>

<details><summary>RW.9</summary>

$|f|$ attains a maximum at some $p$ by compactness. In a chart at $p$, the maximum modulus principle makes $f$ constant near $p$. The set where $f = f(p)$ is closed, and open by the identity theorem in charts, so it is all of the connected $X$.
</details>

<details><summary>RW.10</summary>

A nonconstant meromorphic $f$ is a holomorphic map $X \to \hat{\mathbb C}$ of some degree $n$ (Theorem 3), so the fibre over 0 and the fibre over $\infty$ both have $n$ points with multiplicity: zeros and poles, counted with $e_p$. On $\hat{\mathbb C}$: let $a_i$ be the finite zeros and $b_j$ the finite poles of $f$, with multiplicity. Then $g = f\cdot\prod(z - b_j)/\prod(z - a_i)$ is meromorphic on $\hat{\mathbb C}$ with no zeros or poles in $\mathbb C$. By the first part it has as many zeros as poles, and they could only be at $\infty$, where a point can't be both; so it has none, is holomorphic on $\hat{\mathbb C}$, and is constant by RW.9. So $f$ is rational.
</details>

<details><summary>RW.11</summary>

Schwarz: if $h: \mathbb D \to \mathbb D$ is holomorphic with $h(0) = 0$ then $|h(z)| \le |z|$. Applying it to $h$ and $h^{-1}$ gives $|h(z)| = |z|$, so $h(z)/z$ is holomorphic with constant modulus 1, hence constant: $h(z) = e^{i\theta}z$. For general $h$ with $h(0) = b$, compose with $\phi_b(z) = \frac{z - b}{1 - \bar bz}$, an automorphism sending $b$ to 0; then $\phi_b\circ h$ fixes 0 and is a rotation, so $h = \phi_b^{-1}\circ\text{rotation}$, which has the stated form after simplifying.
</details>

<details><summary>RW.12</summary>

$X \to Y$ has degree $|G|$; over the $i$th branch point the fibre has $|G|/m_i$ points, each with $e = m_i$, contributing $\frac{|G|}{m_i}(m_i - 1) = |G|(1 - \frac1{m_i})$. Riemann–Hurwitz gives the formula. Minimise $B = 2h - 2 + \sum(1 - \frac1{m_i}) > 0$ over integers: if $h \ge 1$ and $r \ge 1$, $B \ge \frac12$; if $h = 1$, $r = 0$ gives $B = 0$, excluded. With $h = 0$, $B = r - 2 - \sum\frac1{m_i}$; $r \ge 5$ gives $B \ge \frac12$; $r = 4$ gives $B \ge \frac16$ (from $(2,2,2,3)$); $r = 3$ gives $1 - \frac1{m_1} - \frac1{m_2} - \frac1{m_3}$, whose smallest positive value is at $(2, 3, 7)$: $1 - \frac12 - \frac13 - \frac17 = \frac1{42}$. So $|G| = \frac{2g - 2}B \le 84(g - 1)$.
</details>

<details><summary>RW.13</summary>

Let $f$ be entire and omit two values; after an affine change, it omits 0 and 1, so $f: \mathbb C \to \mathbb C\setminus\{0, 1\}$. Since $\mathbb C$ is simply connected, $f$ lifts through the covering $\mathbb D \to \mathbb C\setminus\{0, 1\}$ to a holomorphic $\tilde f: \mathbb C \to \mathbb D$, which is bounded, hence constant by Liouville. So $f$ is constant.
</details>

<details><summary>RW.14</summary>

The curve has four finite branch points $\pm1, \pm1/k$ and is unbranched at $\infty$ (even degree), so it has genus 1. Near a branch point $a$, $w$ is a local coordinate and $z - a \propto w^2$, so $dz \propto 2w\,dw$ and $\frac{dz}w \propto 2\,dw$ is holomorphic; at the two points over $\infty$, $w \sim \pm kz^2$, so with $u = 1/z$, $\frac{dz}w \sim \frac{-u^{-2}du}{\pm ku^{-2}} = \mp\frac{du}k$, also holomorphic. A holomorphic 1-form is closed, so its integral over a loop depends only on the homology class, and $H_1$ of a torus is $\mathbb Z^2$: the periods form the image of $\mathbb Z^2$, a lattice (it is not degenerate, by uniformisation and Corollary 8). For a pendulum of length $\ell$ and amplitude $\theta_0$, with $k = \sin\frac{\theta_0}2$ and $\sin\frac\theta2 = kz$, energy conservation turns the period into $4\sqrt{\ell/g}\int_0^1\frac{dz}{\sqrt{(1 - z^2)(1 - k^2z^2)}}$: a real period of this curve.
</details>

<details><summary>RW.15</summary>

At each small step along the path, match each previous value to the nearest of the $n$ new values (as `continue_along` in the simulation does). Round each root of $z^4 = 1$ you should find a 3-cycle; round a large circle, also a 3-cycle (since $4 \equiv 1 \bmod 3$), so one point over $\infty$ with $e = 3$. Then $2g - 2 = -6 + 4\cdot2 + 2 = 4$, $g = 3$.
</details>
