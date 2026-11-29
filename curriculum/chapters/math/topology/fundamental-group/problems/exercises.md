# Exercises FG: The fundamental group and covering spaces

🟢 warm-up · 🟡 core · 🔴 stretch · 🟣 proof · 🔁 callback · 💻 code. Solutions at the bottom.

---

### FG.1 🟢 Which are simply connected?
$\mathbb R^3$; $\mathbb R^2\setminus\{0\}$; $\mathbb R^3\setminus\{0\}$; the annulus $1 \le |z| \le 2$; $S^1\times\mathbb R$; the sphere $S^2$; a figure-eight.

### FG.2 🟢 Degrees
Find the degree of the loops $t \mapsto e^{-6\pi it}$, $t \mapsto e^{2\pi i\sin(2\pi t)}$ and $t \mapsto (e^{2\pi it})^2\cdot\overline{e^{2\pi it}}$ in $S^1$.

### FG.3 🟢 Reduce
Reduce the words $a b b^{-1} a^{-1} b a$, $a^2 b a^{-1} a b^{-1} a^{-2}$ and $(ab)^{-1}ab$. Which give null-homotopic loops in the plane minus two points?

### FG.4 🟡 Induced maps
Let $f: S^1 \to S^1$, $f(z) = z^3$. Describe $f_*: \mathbb Z \to \mathbb Z$. Which loops in the target lift through $f$, viewed as a covering?

### FG.5 🟡 The torus
Show that the loops $a$ and $b$ (meridian and longitude) commute in $\pi_1(T^2)$ by an explicit homotopy in the square model. Is the diagonal loop $t \mapsto (e^{2\pi it}, e^{2\pi it})$ homotopic to $ab$?

### FG.6 🟡 Retracts
Show that $S^1$ is not a retract of $D^2$, but $S^1$ is a retract of $\mathbb R^2\setminus\{0\}$ and of the Möbius band. Is the boundary circle of the Möbius band a retract of it?

### FG.7 🟡 Antipodes
Show that every map $f: S^1 \to S^1$ with $f(-z) = -f(z)$ has odd degree. Deduce Borsuk–Ulam for $n = 2$ as in Corollary 6.

### FG.8 🟡 Counting covers
List the connected double covers of the figure-eight (as pairs of permutations of $\{1, 2\}$), and describe each as a graph. Which are normal?

### FG.9 🟣 Abelian for topological groups
Prove that $\pi_1(G, e)$ is abelian when $G$ is a topological group. *(Use $(\alpha\beta)(t) = \alpha(t)\beta(t)$, the pointwise product, and compare with concatenation.)*

### FG.10 🟣 Spheres
Prove that $S^n$ is simply connected for $n \ge 2$, by showing that every loop is homotopic to one that misses a point.

### FG.11 🟣 Simply connected domains in $\mathbb C$
Show that if $\Omega \subseteq \mathbb C$ is simply connected and $f$ is holomorphic and nonvanishing on $\Omega$, then $f$ has a holomorphic logarithm. *(Lift through $\exp: \mathbb C \to \mathbb C\setminus\{0\}$, a covering.)*

### FG.12 🔴 Surfaces
Using the presentation $\langle a_1, b_1, \ldots, a_g, b_g \mid [a_1, b_1]\cdots[a_g, b_g]\rangle$, show that the surfaces of different genus have non-isomorphic fundamental groups. *(Abelianise.)*

### FG.13 🔴 Free subgroups
Show that the commutator subgroup of $F_2$ has infinite index and corresponds to the covering of the figure-eight by the integer grid in the plane. Deduce that it is free of infinite rank.

### FG.14 🔁 Contour integrals
Show that if $\gamma_0, \gamma_1$ are homotopic loops in $\mathbb C\setminus\{0\}$ then $\oint_{\gamma_0}\frac{dz}z = \oint_{\gamma_1}\frac{dz}z$, and that this integral is $2\pi i\deg$. Why is the integral of $\frac{dz}{z}$ round the commutator loop in the plane minus $\{0, 1\}$ zero, though the loop is not null-homotopic?

### FG.15 💻 Covers of the figure-eight
Write a program that enumerates pairs of permutations in $S_n$ generating a transitive subgroup, divides by $(n-1)!$, and checks the counts 1, 3, 13, 71 of subgroups of index $n \le 4$ in $F_2$. For $n = 3$, for which covers does the commutator loop lift to a closed loop?

---

## Solutions

<details><summary>FG.1</summary>

Simply connected: $\mathbb R^3$, $\mathbb R^3\setminus\{0\}$ ($\simeq S^2$), $S^2$. Not: $\mathbb R^2\setminus\{0\}$, the annulus, $S^1\times\mathbb R$ (all $\mathbb Z$), the figure-eight ($F_2$).
</details>

<details><summary>FG.2</summary>

$-3$. $0$: the lift $\sin(2\pi t)$ starts and ends at 0. $1$: the loop is $e^{2\pi it\cdot(2 - 1)}$.
</details>

<details><summary>FG.3</summary>

$abb^{-1}a^{-1}ba \to ba$; $a^2ba^{-1}ab^{-1}a^{-2} \to a^2bb^{-1}a^{-2} \to e$; $(ab)^{-1}ab = b^{-1}a^{-1}ab \to e$. The last two are null-homotopic.
</details>

<details><summary>FG.4</summary>

$f_*(n) = 3n$, since $f\circ\omega_n = \omega_{3n}$. Viewing $f$ as a 3-sheeted covering, a loop lifts to a loop iff its class lies in $f_*\mathbb Z = 3\mathbb Z$: degree divisible by 3.
</details>

<details><summary>FG.5</summary>

In $[0,1]^2$ with opposite sides identified, $a\cdot b$ runs along the bottom then the right side, $b\cdot a$ along the left side then the top; the straight-line homotopy across the square (convex) between these two paths from $(0,0)$ to $(1,1)$ descends to the torus. The diagonal is the straight path from $(0,0)$ to $(1,1)$, also homotopic to both: yes, it is $ab = ba$, i.e. $(1, 1) \in \mathbb Z^2$.
</details>

<details><summary>FG.6</summary>

Not of $D^2$: Corollary 6. Of $\mathbb R^2\setminus\{0\}$: $x \mapsto x/|x|$. Of the Möbius band: project onto the core circle. The boundary circle $\partial M$ is not a retract: $\pi_1(M) = \mathbb Z$ (core), and $\partial M$ wraps twice round the core, so $i_*: \mathbb Z \to \mathbb Z$ is $n \mapsto 2n$; a retraction would give $r_*i_* = \mathrm{id}$, impossible since $r_*(2n) = 2r_*(n)$ can't equal $n = 1$.
</details>

<details><summary>FG.7</summary>

Write $f(e^{2\pi it}) = e^{2\pi i\tilde f(t)}$. Oddness gives $\tilde f(t + \frac12) = \tilde f(t) + \frac k2$ for an odd integer $k$ (constant by continuity). Then $\deg f = \tilde f(1) - \tilde f(0) = k$, odd. For Borsuk–Ulam see Corollary 6(iv).
</details>

<details><summary>FG.8</summary>

The homomorphisms $F_2 \to S_2 = \mathbb Z/2$ that are onto: $(a, b) \mapsto$ (swap, id), (id, swap), (swap, swap). As graphs: two vertices, with the $a$-edges forming a 2-cycle and the $b$-edges two loops; or the reverse; or both forming 2-cycles. All are normal: index-2 subgroups are always normal.
</details>

<details><summary>FG.9</summary>

Let $\alpha\ast\beta$ be the pointwise product. Then $\alpha\cdot\beta = (\alpha\cdot c)\ast(c\cdot\beta)$ (each factor is constant on the half where the other moves), and $\alpha\ast\beta \simeq (\alpha\cdot c)\ast(c\cdot\beta)$ since $\alpha \simeq \alpha\cdot c$, $\beta \simeq c\cdot\beta$. Similarly $\beta\cdot\alpha = (c\cdot\alpha)\ast(\beta\cdot c) \simeq \alpha\ast\beta$. So $\alpha\cdot\beta \simeq \beta\cdot\alpha$.
</details>

<details><summary>FG.10</summary>

Cover $I$ by finitely many intervals on which $\gamma$ stays in a hemisphere-sized open set (Lebesgue). On each, replace $\gamma$ by the great-circle arc between the end points (a homotopy within the convex-looking chart). The result is a finite union of arcs, which misses a point $p$ (it has measure zero for $n \ge 2$). $S^n\setminus\{p\} \cong \mathbb R^n$ is contractible, so the loop is null-homotopic.
</details>

<details><summary>FG.11</summary>

$\exp: \mathbb C \to \mathbb C\setminus\{0\}$ is a covering ($\exp(z + 2\pi ik)$ are the sheets). $f_*\pi_1(\Omega) = 0$, so by the lifting criterion $f$ lifts to $g: \Omega \to \mathbb C$ with $e^g = f$, continuous; it is holomorphic because $\exp$ is a local biholomorphism and $g$ is locally $\log\circ f$ for a branch of $\log$.
</details>

<details><summary>FG.12</summary>

Abelianising kills commutators, so the relation disappears: $\pi_1^{ab} = \mathbb Z^{2g}$. Isomorphic groups have isomorphic abelianisations, and $\mathbb Z^{2g} \cong \mathbb Z^{2h}$ only if $g = h$ (tensor with $\mathbb Q$ and compare dimensions).
</details>

<details><summary>FG.13</summary>

The commutator subgroup $[F_2, F_2]$ is the kernel of $F_2 \to \mathbb Z^2$ (exponent sums), so the quotient, of infinite order, is the deck group of the corresponding normal covering: the grid graph $\mathbb Z^2$ (vertices) with horizontal $a$-edges and vertical $b$-edges, mapping to the figure-eight. A subgroup of a free group corresponding to a graph covering is $\pi_1$ of that graph, which is free (contract a spanning tree), with one generator per edge not in the tree: infinitely many.
</details>

<details><summary>FG.14</summary>

By Cauchy's theorem in homotopy form (or since $\frac1{2\pi i}\oint\frac{dz}{z}$ computes the lift's displacement under $\exp$), homotopic loops give equal integrals, and the value on $\omega_n$ is $2\pi in$. The commutator round $\{0, 1\}$ has winding number 0 round each puncture, and $\oint\frac{dz}{z}$ is $2\pi i$ times the winding round 0, so it is 0. Integrals of closed forms factor through $H_1 = \pi_1^{ab}$, where the commutator vanishes.
</details>

<details><summary>FG.15</summary>

The counts are $1, 3, 13, 71$, as in [`sims/fundamental_group.py`](../sims/fundamental_group.py). For $n = 3$, the commutator lifts to a closed loop from a given sheet iff its image permutation fixes that sheet; it lifts to closed loops from every sheet iff it maps to the identity, which happens exactly when the permutations of $a$ and $b$ commute (the 3-cycle actions $a, b \in \langle(1\,2\,3)\rangle$), and fails for the actions whose image is all of $S_3$.
</details>
