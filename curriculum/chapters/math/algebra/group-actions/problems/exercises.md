# Exercises AC: Group actions, orbits and Sylow

🟢 warm-up · 🟡 core · 🔴 stretch · 🟣 proof · 🔁 callback · 💻 code. Solutions at the bottom.

---

### AC.1 🟢 Orbits and stabilisers in $D_4$
$D_4$ acts on the 4 vertices and on the 2 diagonals of a square. For each action, find the orbits and the stabiliser of one point, and check orbit–stabiliser.

### AC.2 🟢 Symmetry groups by counting
Use orbit–stabiliser to find the number of rotations of a regular tetrahedron, an octahedron and an icosahedron (20 triangular faces).

### AC.3 🟢 Bracelets
How many bracelets of 5 beads in 2 colours are there, up to rotation? Up to rotation and reflection?

### AC.4 🟡 Coloured squares
How many ways can the 4 edges of a square be coloured with $c$ colours, up to $D_4$? Give a polynomial in $c$ and check it at $c = 2$.

### AC.5 🟡 The tetrahedron's faces
Count colourings of the faces of a tetrahedron with 3 colours, up to rotation.

### AC.6 🟡 Conjugacy classes of $D_5$
List the conjugacy classes of $D_5$ and check the class equation.

### AC.7 🟡 Index of a stabiliser
$GL_2(\mathbb F_2)$ acts on the 3 nonzero vectors of $\mathbb F_2^2$. Show the action is faithful and transitive, and deduce $GL_2(\mathbb F_2) \cong S_3$.

### AC.8 🟣 Index $p$ is normal
Let $p$ be the smallest prime dividing $|G|$, and $H \le G$ with $[G:H] = p$. Show $H$ is normal. (Act on $G/H$ to get $G \to S_p$ and look at the kernel.)

### AC.9 🟣 $p$-groups have subgroups of every order
Prove that a group of order $p^k$ has a normal subgroup of order $p^j$ for every $0 \le j \le k$.

### AC.10 🟣 Order 12 is never simple
Prove that every group of order 12 has a normal Sylow 2-subgroup or a normal Sylow 3-subgroup.

### AC.11 🟡 Order 20
Show that every group of order 20 has a normal subgroup of order 5. Is every group of order 20 abelian?

### AC.12 🔴 No simple group of order 30
Show that a group of order 30 has a normal Sylow 3- or Sylow 5-subgroup, and hence that it has a normal subgroup of order 15.

### AC.13 🔴 Frattini argument
Let $N \trianglelefteq G$ and $P$ a Sylow $p$-subgroup of $N$. Prove $G = N\,N_G(P)$.

### AC.14 🔁 Necklaces and Fermat
(Callback to <a href="/math/number-theory/modular-arithmetic/">modular arithmetic</a>.) For a prime $p$, the cyclic group $\mathbb Z_p$ acts on the $a^p$ necklaces of $p$ beads in $a$ colours. Use orbit sizes to prove $a^p \equiv a \pmod p$.

### AC.15 💻 Pólya counts
Using `sims/actions.py`, count the colourings of the 8 vertices of a cube with 2 colours up to rotation. Then count those with exactly 4 black vertices.

---

## Solutions

<details><summary>AC.1</summary>

Vertices: one orbit of size 4, stabiliser of a vertex $\{e, \text{flip through it}\}$, $4 \times 2 = 8$. Diagonals: one orbit of size 2; the stabiliser of a diagonal is $\{e, r^2, \text{the two diagonal flips}\}$, $2 \times 4 = 8$.

</details>

<details><summary>AC.2</summary>

Tetrahedron: 4 faces $\times$ 3 = 12. Octahedron: 8 faces $\times$ 3 = 24 (the same group as the cube). Icosahedron: 20 faces $\times$ 3 = 60 (isomorphic to $A_5$).

</details>

<details><summary>AC.3</summary>

Rotations: identity 32, four nontrivial turns (one 5-cycle) fix 2 each: $(32 + 8)/5 = 8$. Add 5 flips, each with 3 cycles (one bead fixed, two pairs), fixing 8: $(32 + 8 + 40)/10 = 8$. So reflections don't merge anything for $n = 5$.

</details>

<details><summary>AC.4</summary>

Edges as a set of 4: identity $c^4$; $r, r^3$: $c$; $r^2$: $c^2$; two flips through edge midpoints fix 2 edges and swap 2: $c^3$; two diagonal flips swap edges in two pairs: $c^2$. Count $= (c^4 + 2c^3 + 3c^2 + 2c)/8$. At $c = 2$: $(16 + 16 + 12 + 4)/8 = 6$.

</details>

<details><summary>AC.5</summary>

12 rotations: identity $3^4 = 81$; 8 rotations about a vertex–face axis fix one face and cycle three: $3^2 = 9$; 3 half turns about edge midpoints: two 2-cycles, $3^2 = 9$. $(81 + 72 + 27)/12 = 15$.

</details>

<details><summary>AC.6</summary>

$\{e\}$, $\{r, r^4\}$, $\{r^2, r^3\}$, and all five flips in one class. $10 = 1 + 2 + 2 + 5$. The centre is trivial since $n$ is odd.

</details>

<details><summary>AC.7</summary>

An invertible matrix permutes nonzero vectors; it is determined by the images of $e_1, e_2$, so only the identity fixes all three (faithful). Any nonzero vector can be the first column of an invertible matrix (transitive). $|GL_2(\mathbb F_2)| = 3 \cdot 2 = 6$ (choose a nonzero first column, then a second column off its span), and a faithful action on 3 points embeds it in $S_3$, of order 6.

</details>

<details><summary>AC.8</summary>

The action on $G/H$ gives $\rho: G \to S_p$ with kernel $K \subseteq H$. $G/K$ embeds in $S_p$, so $[G:K]$ divides $p!$; it also divides $|G|$, whose prime factors are all $\ge p$. So $[G:K]$ divides $\gcd(|G|, p!) = p$, and $[G:K] \ge [G:H] = p$. Hence $K = H$, a kernel, so normal.

</details>

<details><summary>AC.9</summary>

Induction on $k$. The centre $Z$ is nontrivial, so by Cauchy it has an element $z$ of order $p$; $\langle z\rangle$ is central, hence normal. $G/\langle z\rangle$ has order $p^{k-1}$ and by induction normal subgroups of every order $p^{j-1}$; their preimages (correspondence theorem) are normal of order $p^j$.

</details>

<details><summary>AC.10</summary>

$n_3 \in \{1, 4\}$. If $n_3 = 4$, the four subgroups of order 3 meet trivially and contribute 8 elements of order 3. The remaining 4 elements must form any Sylow 2-subgroup (order 4), so there is only one: $n_2 = 1$.

</details>

<details><summary>AC.11</summary>

$n_5 \mid 4$ and $n_5 \equiv 1 \pmod 5$ give $n_5 = 1$. Not every one is abelian: $D_{10}$ has order 20, and so does the group of maps $x \mapsto ax + b$ on $\mathbb Z_5$ with $a \ne 0$.

</details>

<details><summary>AC.12</summary>

$n_3 \in \{1, 10\}$, $n_5 \in \{1, 6\}$. If both were large there would be $10 \cdot 2 = 20$ elements of order 3 and $6 \cdot 4 = 24$ of order 5: 44 > 30. So $P_3$ or $P_5$ is normal; say $N$ is. Then $NP$ (with $P$ the other Sylow subgroup) is a subgroup of order 15, of index 2, hence normal.

</details>

<details><summary>AC.13</summary>

For $g \in G$, $gPg^{-1} \le gNg^{-1} = N$ is a Sylow $p$-subgroup of $N$, so by Sylow II in $N$ there is $n \in N$ with $gPg^{-1} = nPn^{-1}$. Then $n^{-1}g \in N_G(P)$ and $g = n(n^{-1}g) \in N\,N_G(P)$.

</details>

<details><summary>AC.14</summary>

Orbits have size 1 or $p$. The fixed necklaces are the $a$ constant ones. So $a^p = a + p\cdot(\text{number of other orbits})$, i.e. $a^p \equiv a \pmod p$.

</details>

<details><summary>AC.15</summary>

The rotation group acts on vertices: identity $2^8$; 6 quarter turns about face axes: two 4-cycles, $2^2$; 3 half turns about face axes: four 2-cycles, $2^4$; 8 vertex-axis rotations: 2 fixed vertices and two 3-cycles, $2^4$; 6 edge half turns: four 2-cycles, $2^4$. Total $(256 + 24 + 48 + 128 + 96)/24 = 552/24 = 23$. With exactly 4 black, a weighted count (or brute force) gives 7.

</details>
