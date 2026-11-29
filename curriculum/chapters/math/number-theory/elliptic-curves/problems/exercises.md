# Exercises EC: Elliptic curves

🟢 warm-up · 🟡 core · 🔴 stretch · 🟣 proof · 🔁 callback · 💻 code. Solutions at the bottom.

---

### EC.1 🟢 Elliptic or not?
Which are elliptic curves over $\mathbb Q$: $y^2 = x^3 - 3x + 2$; $y^2 = x^3 + x$; $y^2 = x^3$; $y^2 = x^3 - 4x$?

### EC.2 🟢 Add two points
On $y^2 = x^3 + 17$, compute $(-2, 3) + (2, 5)$.

### EC.3 🟢 Count
Count the points of $y^2 = x^3 + 1$ over $\mathbb F_7$, including $O$, and check Hasse's bound.

### EC.4 🟡 Torsion of $y^2 = x^3 - x$
Find all rational torsion points on $y^2 = x^3 - x$ using Nagell–Lutz. (Fermat proved the rank is 0, equivalently that 1 is not a congruent number.)

### EC.5 🟡 A point of order 7
Show that $P = (3, 8)$ lies on $y^2 = x^3 - 43x + 166$ and compute $2P$, $3P$, … until you reach $O$.

### EC.6 🟡 A congruent number
Check that $(25, 120)$ is on $y^2 = x^3 - 49x$ and find the right triangle with rational sides and area 7.

### EC.7 🟡 Toy key exchange
On $y^2 = x^3 + x + 1$ over $\mathbb F_5$ with $G = (0, 1)$, Alice's secret is 3 and Bob's is 5. Compute the public points and the shared secret.

### EC.8 🟡 Points of order 2 and 3
Show that the points of order 3 are the inflection points of the real curve. Find the points of order 2 and 3 on $y^2 = x^3 + 1$.

### EC.9 🟣 The doubling formula
Derive $\lambda = \frac{3x_1^2 + a}{2y_1}$ and the formula for $2P$ from Theorem 1, and show that $2P = O$ iff $y_1 = 0$.

### EC.10 🟣 A supersingular family
Show that if $p \equiv 2 \pmod 3$, the curve $y^2 = x^3 + b$ ($b \not\equiv 0$) has exactly $p + 1$ points over $\mathbb F_p$.

### EC.11 🟣 Prime order
Show that if $\#E(\mathbb F_p)$ is prime then $E(\mathbb F_p)$ is cyclic and every point other than $O$ generates it. Why do cryptographers want this?

### EC.12 🔴 Torsion of $y^2 = x^3 + 8$
Use Nagell–Lutz to show that the torsion of $y^2 = x^3 + 8$ is $\{O, (-2, 0)\}$, and that $(1, 3)$ has infinite order.

### EC.13 🔴 Baby step, giant step
Describe an algorithm that finds $k$ with $kG = Q$ in a group of order $n$ using $O(\sqrt n)$ group operations and $O(\sqrt n)$ memory.

### EC.14 🔁 Lagrange in action
In $E(\mathbb F_5)$ for $y^2 = x^3 + x + 1$ (order 9), what orders can points have? Show there is a point of order 3 and find it.

### EC.15 💻 Sato–Tate
For $y^2 = x^3 + 2x + 3$, compute $a_p = p + 1 - \#E(\mathbb F_p)$ for all primes $p < 20000$ not dividing the discriminant, and plot a histogram of $a_p/(2\sqrt p)$. Compare with the density $\frac2\pi\sqrt{1 - t^2}$ (the Sato–Tate law, proved in 2008–11).

---

## Solutions

<details><summary>EC.1</summary>

$x^3 - 3x + 2 = (x - 1)^2(x + 2)$: repeated root, $4(-27) + 27\cdot4 = 0$, a node at $(1, 0)$: not elliptic. $x^3 + x$: $4 \ne 0$, elliptic. $x^3$: cusp at 0, not elliptic. $x^3 - 4x = x(x - 2)(x + 2)$: distinct roots, elliptic.
</details>

<details><summary>EC.2</summary>

$\lambda = \frac{5 - 3}{2 + 2} = \frac12$, $x_3 = \frac14 + 2 - 2 = \frac14$, $y_3 = \frac12(-2 - \frac14) - 3 = -\frac{33}8$. Check: $\frac1{64} + 17 = \frac{1089}{64} = (\frac{33}8)^2$.
</details>

<details><summary>EC.3</summary>

Squares mod 7: $0, 1, 2, 4$. $x^3 + 1$ for $x = 0, \ldots, 6$: $1, 2, 2, 0, 2, 0, 0$. Points: $2 + 2 + 2 + 1 + 2 + 1 + 1 = 11$, plus $O$: 12. Hasse: $|12 - 8| = 4 \le 2\sqrt7 \approx 5.29$.
</details>

<details><summary>EC.4</summary>

$4a^3 + 27b^2 = -4$. Torsion points have $y = 0$, giving $(0, 0), (1, 0), (-1, 0)$, or $y^2 \mid 4$, so $y = \pm1, \pm2$: $x^3 - x = 1$ or $4$ have no integer roots. So $E(\mathbb Q)_{\mathrm{tors}} = \{O, (0, 0), (\pm1, 0)\} \cong (\mathbb Z/2)^2$.
</details>

<details><summary>EC.5</summary>

$27 - 129 + 166 = 64 = 8^2$. Doubling: $\lambda = \frac{27 - 43}{16} = -1$, $2P = (1 - 6, -1\cdot(3 + 5) - 8) = (-5, -16)$. Continuing: $3P = (11, -32)$, $4P = (11, 32)$, $5P = (-5, 16)$, $6P = (3, -8) = -P$, so $7P = O$. (Note $4P = -3P$ and $5P = -2P$, as they must be.)
</details>

<details><summary>EC.6</summary>

$25^3 - 49\cdot25 = 15625 - 1225 = 14400 = 120^2$. Sides $\frac{x^2 - n^2}y = \frac{576}{120} = \frac{24}5$, $\frac{2nx}y = \frac{350}{120} = \frac{35}{12}$, $\frac{x^2 + n^2}y = \frac{674}{120} = \frac{337}{60}$. Check: area $\frac12\cdot\frac{24}5\cdot\frac{35}{12} = 7$.
</details>

<details><summary>EC.7</summary>

$3G = (2, 1)$ (Alice's public point), $5G = (3, 1)$ (Bob's). Alice computes $3\cdot(3, 1) = 15G$ and Bob $5\cdot(2, 1) = 15G$. Since $G$ has order 9, $15G = 6G = (2, 4)$.
</details>

<details><summary>EC.8</summary>

$3P = O$ iff $2P = -P$ iff $x(2P) = x(P)$, i.e. the tangent at $P$ meets the curve only at $P$ (with multiplicity 3): an inflection point. On $y^2 = x^3 + 1$: order 2 points are $(-1, 0)$ (and two more over $\mathbb C$); order 3: $(0, \pm1)$, since $2\cdot(0, 1)$ has $\lambda = 0$ and $x = 0$, $y = -1$: $2(0, 1) = (0, -1) = -(0, 1)$.
</details>

<details><summary>EC.9</summary>

Differentiate $y^2 = x^3 + ax + b$: $2yy' = 3x^2 + a$, so the tangent slope is $\lambda = \frac{3x_1^2 + a}{2y_1}$ when $y_1 \ne 0$. The tangent meets $E$ at $x_1$ twice, so the third root is $x_3 = \lambda^2 - 2x_1$, and reflecting gives $y_3 = \lambda(x_1 - x_3) - y_1$. If $y_1 = 0$ the tangent is vertical and meets $E$ again only at $O$, so $2P = O$; conversely $2P = O$ means $P = -P$, i.e. $y_1 = -y_1$.
</details>

<details><summary>EC.10</summary>

If $p \equiv 2 \pmod 3$ then $3 \nmid p - 1$, so $x \mapsto x^3$ is a bijection of $\mathbb F_p$ (its kernel on $\mathbb F_p^\times$ is trivial). As $y$ runs over $\mathbb F_p$, $x = (y^2 - b)^{1/3}$ is uniquely determined: $p$ affine points, plus $O$.
</details>

<details><summary>EC.11</summary>

A group of prime order $q$ is cyclic, and every non-identity element has order dividing $q$, hence $q$ (Lagrange). Cryptographers want the base point to have large prime order so that Pohlig–Hellman cannot split the discrete log into small subproblems, and prime group order removes small subgroups that leak information in some protocols.
</details>

<details><summary>EC.12</summary>

$4a^3 + 27b^2 = 1728 = 2^63^3$. $y = 0$ gives $(-2, 0)$, of order 2. Otherwise $y^2 \mid 1728$: $y \in \{1, 2, 3, 4, 6, 8, 12, 24\}$, and $x^3 = y^2 - 8$ is a cube only for $y = 3$ ($x = 1$) and $y = 4$ ($x = 2$). But $2\cdot(1, 3)$: $\lambda = \frac36 = \frac12$, $x = \frac14 - 2 = -\frac74$, not an integer, so $2(1, 3)$ is not torsion, and neither is $(1, 3)$. Likewise $2(2, 4)$: $\lambda = \frac{12}8 = \frac32$, $x = \frac94 - 4 = -\frac74$. So the torsion is $\{O, (-2, 0)\}$.
</details>

<details><summary>EC.13</summary>

Let $m = \lceil\sqrt n\rceil$. Baby steps: store $jG$ for $0 \le j < m$ in a hash table. Giant steps: compute $Q - imG$ for $i = 0, 1, \ldots, m - 1$ and look each up. A match $Q - imG = jG$ gives $k = im + j$. Every $k < n \le m^2$ has this form. About $2\sqrt n$ operations and $\sqrt n$ stored points. Pollard's rho achieves the same time with constant memory.
</details>

<details><summary>EC.14</summary>

Orders divide 9: 1, 3 or 9. With $G = (0, 1)$ of order 9, $3G = (2, 1)$ has order 3 (and $6G = (2, 4)$ is the other point of order 3). The group is cyclic, $\mathbb Z/9$, so exactly two points have order 3 and six have order 9.
</details>

<details><summary>EC.15</summary>

Count with the Legendre-symbol formula (Theorem 5), or with the table of squares as in [`sims/elliptic.py`](../sims/elliptic.py); skip $p$ dividing $\Delta = -16(4\cdot8 + 27\cdot9) = -16\cdot275$, i.e. $p = 2, 5, 11$. With about 2260 primes the histogram on $[-1, 1]$ follows the semicircle $\frac2\pi\sqrt{1 - t^2}$; the curve has no complex multiplication, which is the case the Sato–Tate theorem covers.
</details>
