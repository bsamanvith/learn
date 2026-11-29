# Exercises CA: Commutative algebra

🟢 warm-up · 🟡 core · 🔴 stretch · 🟣 proof · 🔁 callback · 💻 code. Solutions at the bottom.

---

### CA.1 🟢 Chains that never stop
Show that $k[x_1, x_2, \ldots]$ and $C([0, 1])$ (continuous real functions) are not Noetherian by exhibiting strictly ascending chains of ideals.

### CA.2 🟢 Radicals
Compute $\sqrt{(12)}$ in $\mathbb Z$, and $\sqrt{(x^2, xy)}$ and $\sqrt{(x^2y, xy^2)}$ in $\mathbb C[x, y]$.

### CA.3 🟢 Monomial orders
Sort $x^2y$, $xy^2$, $x^3$, $y^4$, $xy$ in lex and in grlex, with $x > y$.

### CA.4 🟡 Division depends on the order
Divide $f = x^2y + xy^2 + y^2$ by $g_1 = xy - 1$, $g_2 = y^2 - 1$ in lex with $x > y$, first in the order $(g_1, g_2)$ and then $(g_2, g_1)$. Compare the remainders. What does this say about $\{g_1, g_2\}$?

### CA.5 🟡 A small Gröbner basis
Compute the reduced lex Gröbner basis of $(xy - 1, y^2 - 1)$, and use it to find $V$ and $\dim_k k[x, y]/I$.

### CA.6 🟡 The Rabinowitsch trick by hand
Show $x \in \sqrt{(x^2, y)}$ by writing $1$ as a combination of $x^2$, $y$ and $1 - tx$ in $k[x, y, t]$, then substituting $t = 1/x$.

### CA.7 🟡 The ring $\mathbb Z_{(p)}$
Show that every nonzero element of $\mathbb Z_{(p)}$ is $p^ku$ with $u$ a unit and $k \ge 0$ unique, that the ideals are $0$ and $p^k\mathbb Z_{(p)}$, and that $\mathbb Z_{(p)}$ is a local PID.

### CA.8 🟡 Localisation can kill
Compute $S^{-1}(\mathbb Z/6)$ for $S = \{1, 2, 4\}$ and for $S = \{1, 3\}$. Match your answers with Theorem 5.

### CA.9 🟡 Primes after localising
List the prime ideals of $\mathbb Z[\frac12]$, of $\mathbb Z_{(3)}$ and of $k[x]_{(x)}$.

### CA.10 🟣 Local rings
Show that $R$ is local iff its non-units form an ideal, and that then that ideal is the unique maximal ideal.

### CA.11 🟣 The reduced basis is unique
Show that for a fixed monomial order every ideal has exactly one reduced Gröbner basis.

### CA.12 🟣 Radicals are finitely far away
In a Noetherian ring, show that $(\sqrt I)^N \subseteq I$ for some $N$.

### CA.13 🔴 Over the reals
Find a maximal ideal of $\mathbb R[x, y]$ that is not $(x - a, y - b)$, and an ideal $I$ of $\mathbb R[x, y]$ with $I(V(I)) \ne \sqrt I$. Which step of the proof of Theorem 11 fails?

### CA.14 🔴 Two cubics
Find the reduced lex basis of $(x^3 - y, y^3 - x)$. Show there are 9 complex solutions, find the real ones, and explain why $\dim k[x, y]/I = 9$ equals the number of points here.

### CA.15 💻 Implicitisation
Using a Gröbner basis program (yours from the simulation, or a computer algebra system), eliminate $t$ from $x = t^2$, $y = t^3$ and from $x(1 + t^2) = 1 - t^2$, $y(1 + t^2) = 2t$. What curves do you get?

---

## Solutions

<details><summary>CA.1</summary>

$(x_1) \subsetneq (x_1, x_2) \subsetneq (x_1, x_2, x_3) \subsetneq \cdots$: $x_{m+1} \notin (x_1, \ldots, x_m)$, since setting $x_1 = \cdots = x_m = 0$ kills the ideal but not $x_{m+1}$. In $C([0, 1])$, $I_m = \{f : f = 0 \text{ on } [0, \frac1m]\}$ is an ideal, $I_m \subseteq I_{m+1}$, and a function vanishing exactly on $[0, \frac1{m+1}]$ (e.g. $\max(0, x - \frac1{m+1})$) is in $I_{m+1}\setminus I_m$.
</details>

<details><summary>CA.2</summary>

$12 = 2^2\cdot3$, and $n^m \in (12)$ iff $2, 3 \mid n$: $\sqrt{(12)} = (6)$. $(x^2, xy) = x(x, y)$ has $V = \{x = 0\}$, so by the Nullstellensatz $\sqrt{(x^2, xy)} = I(\{x = 0\}) = (x)$; directly, $x^2 \in I$ and $(x)$ is prime and contains $I$. $V(x^2y, xy^2)$ is the union of the axes, so $\sqrt{(x^2y, xy^2)} = (xy)$; indeed $(xy)^2 = x\cdot xy^2 \in I$.
</details>

<details><summary>CA.3</summary>

Lex compares the $x$-exponent first: $x^3 > x^2y > xy^2 > xy > y^4$. Grlex compares total degree first ($y^4$ has degree 4, $x^3, x^2y, xy^2$ degree 3, $xy$ degree 2), then lex: $y^4 > x^3 > x^2y > xy^2 > xy$.
</details>

<details><summary>CA.4</summary>

Order $(g_1, g_2)$: $x^2y$ is divisible by $xy$: subtract $xg_1$, leaving $xy^2 + y^2 + x$. $xy^2$ is divisible by $xy$: subtract $yg_1$, leaving $y^2 + x + y$. The leading term is now $x$ (lex), divisible by neither, so it goes to the remainder; $y^2$ is divisible by $y^2$: subtract $g_2$, leaving $y + 1$, which goes to the remainder. $f = (x + y)g_1 + g_2 + (x + y + 1)$.

Order $(g_2, g_1)$: $x^2y$ is divisible only by $xy$: subtract $xg_1$, leaving $xy^2 + y^2 + x$. Now $xy^2$ is divisible by $y^2$ first: subtract $xg_2$, leaving $y^2 + 2x$. $2x$ goes to the remainder; $y^2 - g_2 = 1$. $f = xg_1 + (x + 1)g_2 + (2x + 1)$.

Different remainders, so $\{g_1, g_2\}$ is not a Gröbner basis (Theorem 7). Their difference $(x + y + 1) - (2x + 1) = y - x$ lies in the ideal, and its leading term $x$ is not divisible by $xy$ or $y^2$.
</details>

<details><summary>CA.5</summary>

$S(xy - 1, y^2 - 1) = y(xy - 1) - x(y^2 - 1) = x - y$. Its leading term $x$ is divisible by neither $xy$ nor $y^2$: add $g_3 = x - y$. Now $xy - 1 - y(x - y) = y^2 - 1$, which reduces to $0$, so $xy - 1$ is redundant; the remaining S-polynomial $S(x - y, y^2 - 1)$ has coprime leading monomials and reduces to $0$. Reduced basis $\{x - y, y^2 - 1\}$. So $y = \pm1$, $x = y$: $V = \{(1, 1), (-1, -1)\}$, and the standard monomials are $1, y$: $\dim = 2$.
</details>

<details><summary>CA.6</summary>

$(1 + tx)(1 - tx) = 1 - t^2x^2$, so $1 = (1 + tx)(1 - tx) + t^2\cdot x^2$, a combination of $1 - tx$ and $x^2 \in I$. Substitute $t = 1/x$: $1 = 0 + x^{-2}x^2$. Multiply by $x^2$ ($N = 2$): $x^2 = 1\cdot x^2 \in I$. So $x \in \sqrt I$ with exponent 2, as expected. (The trick is not needed here, but this is exactly the algebra the general proof performs; the simulation checks it by computing that the basis of $(x^2, y, 1 - tx)$ is $\{1\}$.)
</details>

<details><summary>CA.7</summary>

A nonzero $\frac ab$ with $p \nmid b$: write $a = p^ka'$ with $p \nmid a'$; then $\frac ab = p^k\cdot\frac{a'}b$, and $\frac{a'}b$ is a unit (inverse $\frac b{a'}$). $k$ is the $p$-adic valuation of $a$, independent of the representative since $p \nmid b$. If an ideal $J \ne 0$ has least exponent $k$ among its nonzero elements $p^ku$, then $p^k = (p^ku)u^{-1} \in J$ and every element $p^lv$ with $l \ge k$ is a multiple of $p^k$: $J = p^k\mathbb Z_{(p)}$. So it is a PID, and the ideals are totally ordered, with $p\mathbb Z_{(p)}$ the unique maximal one. (It is a *discrete valuation ring*.)
</details>

<details><summary>CA.8</summary>

$S = \{1, 2, 4\}$ (powers of 2 mod 6): $2\cdot3 = 0$ with $2 \in S$, so $\frac31 = 0$, and $\frac21$ is a unit. The map $\mathbb Z/6 \to S^{-1}(\mathbb Z/6)$ has kernel $\{r : tr = 0, t \in S\} = \{0, 3\}$ and is onto (every $\frac rs$ is $\frac{r s'}{1}$ with $ss' \equiv 1$ after killing 3). So $S^{-1}(\mathbb Z/6) \cong \mathbb Z/3$. $S = \{1, 3\}$ ($3^2 = 3$): $3\cdot2 = 0$ kills 2, and the result is $\mathbb Z/2$. Theorem 5: the primes of $\mathbb Z/6$ are $(2)$ and $(3)$; inverting 2 keeps only $(3)$, inverting 3 keeps only $(2)$. Indeed $\mathbb Z/6 \cong \mathbb Z/2\times\mathbb Z/3$, and localising picks out a factor.
</details>

<details><summary>CA.9</summary>

$\mathbb Z[\frac12] = S^{-1}\mathbb Z$, $S = \{2^k\}$: primes of $\mathbb Z$ missing $S$, i.e. $(0)$ and $(p)$ for odd primes $p$. $\mathbb Z_{(3)}$: primes inside $(3)$, i.e. $(0)$ and $(3)$. $k[x]_{(x)}$: $(0)$ and $(x)$. Both local rings have exactly two primes: the generic point and the closed point.
</details>

<details><summary>CA.10</summary>

If the non-units form an ideal $\mathfrak m$, every proper ideal consists of non-units, so lies in $\mathfrak m$, and $\mathfrak m$ is the unique maximal ideal. Conversely, if $R$ has a unique maximal ideal $\mathfrak m$, every non-unit $a$ generates a proper ideal, contained in a maximal ideal, which must be $\mathfrak m$; and elements of $\mathfrak m$ are non-units. So the non-units are exactly $\mathfrak m$.
</details>

<details><summary>CA.11</summary>

Existence: take a Gröbner basis, drop any $g$ whose leading monomial is divisible by another's (still a Gröbner basis), make each monic, and replace each $g$ by its remainder on division by the others (leading terms unchanged, so still a Gröbner basis, now reduced). Uniqueness: if $G, G'$ are reduced, $\{\mathrm{LM}(g)\}$ and $\{\mathrm{LM}(g')\}$ are both minimal generating sets of the monomial ideal $(\mathrm{LT}(I))$, and such a set is unique (it is the set of minimal elements), so they match: $\mathrm{LM}(g) = \mathrm{LM}(g')$. Then $g - g' \in I$, its leading terms cancel, and every remaining term is a term of $g$ or $g'$, not divisible by any of these leading monomials (reducedness). So its remainder on division by $G$ is itself, and must be 0 (Theorem 7): $g = g'$.
</details>

<details><summary>CA.12</summary>

$\sqrt I$ is finitely generated, say by $a_1, \ldots, a_r$, with $a_i^{m_i} \in I$. Let $N = \sum(m_i - 1) + 1$. $(\sqrt I)^N$ is generated by products $a_1^{e_1}\cdots a_r^{e_r}$ with $\sum e_i = N$, and some $e_i \ge m_i$ (otherwise $\sum e_i \le \sum(m_i - 1) < N$). So each product is in $I$.
</details>

<details><summary>CA.13</summary>

$\mathfrak m = (x^2 + 1, y)$: $\mathbb R[x, y]/\mathfrak m \cong \mathbb R[x]/(x^2 + 1) \cong \mathbb C$, a field, so $\mathfrak m$ is maximal, and it has no real zero, so it is not $(x - a, y - b)$. $I = (x^2 + y^2)$: $x^2 + y^2$ is irreducible over $\mathbb R$, so $I$ is prime, hence radical, but $V(I) = \{(0, 0)\}$ and $I(V(I)) = (x, y) \ne I$. In Theorem 11 the field $K = \mathbb R[x, y]/\mathfrak m$ can be a proper algebraic extension of $\mathbb R$: an algebraic element need not lie in $\mathbb R$, because $\mathbb R$ is not algebraically closed.
</details>

<details><summary>CA.14</summary>

In lex with $x > y$ the leading term of $y^3 - x$ is $-x$, so take $g_2 = x - y^3$. Then $S(x^3 - y, g_2) = (x^3 - y) - x^2g_2 = x^2y^3 - y$, and dividing by $g_2$ three times (each time replacing an $x$ by $y^3$) leaves $y^9 - y$, which nothing divides: add $g_3 = y^9 - y$. Now $x^3 - y$ reduces to $0$ and is redundant, and $S(g_2, g_3)$ has coprime leading monomials. Reduced basis $\{x - y^3,\ y^9 - y\}$. $y^9 - y = y(y^8 - 1)$ has the 9 distinct roots $0$ and the 8th roots of unity, each giving $x = y^3$: 9 points. Real: $y \in \{0, 1, -1\}$, the points $(0, 0), (1, 1), (-1, -1)$. Standard monomials $1, y, \ldots, y^8$: dimension 9. $y^9 - y$ is squarefree, so $I$ is radical and dimension = number of points (Corollary 13). Bézout: $3\times3 = 9$.
</details>

<details><summary>CA.15</summary>

Order $t > x > y$. For $(x - t^2, y - t^3)$ the elimination ideal is $(x^3 - y^2)$: the cusp $y^2 = x^3$. For the second system the elimination ideal is $(x^2 + y^2 - 1)$: the unit circle. The parametrisation misses $(-1, 0)$ (it is $t = \infty$), but the elimination ideal describes the smallest algebraic set containing the image, the whole circle. The simulation's `groebner` function reproduces both with exact fractions.
</details>
