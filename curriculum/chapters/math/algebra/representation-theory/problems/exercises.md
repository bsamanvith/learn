# Exercises RT: Representation theory

🟢 warm-up · 🟡 core · 🔴 stretch · 🟣 proof · 🔁 callback · 💻 code. Solutions at the bottom.

---

### RT.1 🟢 A cyclic group
Write down the character table of $\mathbb Z/4$.

### RT.2 🟢 Inverses
Show that $\chi(g^{-1}) = \overline{\chi(g)}$ for a representation of a finite group.

### RT.3 🟢 How many pieces?
Compute $\langle\chi, \chi\rangle$ for the permutation representation of $S_3$ on $\mathbb C^3$. What does it tell you?

### RT.4 🟡 The square's vertices
$D_4$ permutes the four vertices of a square. Find the character on the classes $e, r^2, \{r, r^3\}, \{s, r^2s\}, \{rs, r^3s\}$ (with $s$ a reflection in a diagonal) and decompose it.

### RT.5 🟡 A tensor square
Decompose $\rho\otimes\rho$ for the 2-dimensional irreducible $\rho$ of $D_4$.

### RT.6 🟡 Three pairings
$S_4$ permutes the three ways of splitting $\{1, 2, 3, 4\}$ into two pairs. Find the character and decompose it.

### RT.7 🟡 One-dimensional representations
Show that 1-dimensional representations of $G$ correspond to homomorphisms $G/[G, G] \to \mathbb C^\times$. How many do $S_n$ ($n \ge 2$), $A_4$ and $Q_8$ have?

### RT.8 🟡 Twisting by the sign
Show that $\rho_3\otimes\mathrm{sgn}$ is an irreducible representation of $S_4$ not isomorphic to $\rho_3$.

### RT.9 🟣 Abelian groups
Prove that every irreducible complex representation of a finite abelian group is 1-dimensional, and that an abelian group has exactly $|G|$ of them.

### RT.10 🟣 The norm of a character
Prove that $\langle\chi_V, \chi_V\rangle = \sum m_i^2$ if $V \cong \bigoplus V_i^{m_i}$.

### RT.11 🟣 The centre
Show that each central element $z$ acts on an irreducible $V$ as a scalar root of unity, so $|\chi_V(z)| = \dim V$. Deduce that a group with a faithful irreducible representation has cyclic centre.

### RT.12 🔴 The pentagon
Find the character table of the dihedral group $D_5$ of order 10.

### RT.13 🔁 Counting orbits
Show that the number of orbits of $G$ on $X$ is $\langle\chi_{\mathbb C^X}, 1\rangle$ (Burnside's lemma, from [Group actions](/math/algebra/group-actions/)). Use it to count the 2-colourings of a square's vertices up to symmetry.

### RT.14 💻 Ordered pairs
Write code that computes the conjugacy classes of $S_4$, checks orthogonality of its character table, and decomposes the representation of $S_4$ on ordered pairs $(i, j)$ with $i \ne j$.

### RT.15 🟡 No complement
Show that $\mathbb Z/p$ acting on $\mathbb F_p^2$ by $k \mapsto \begin{pmatrix}1&k\\0&1\end{pmatrix}$ has exactly one invariant line, so Maschke fails.

---

## Solutions

<details><summary>RT.1</summary>

Four classes, four characters $\chi_j(k) = i^{jk}$: rows $(1, 1, 1, 1)$, $(1, i, -1, -i)$, $(1, -1, 1, -1)$, $(1, -i, -1, i)$ on $k = 0, 1, 2, 3$. This is the $4\times4$ DFT matrix (up to conjugation).
</details>

<details><summary>RT.2</summary>

$\rho(g)^n = I$ with $n$ the order of $g$, so $\rho(g)$ is diagonalisable with eigenvalues $\lambda_i$ that are roots of unity, $|\lambda_i| = 1$. Then $\rho(g^{-1})$ has eigenvalues $\lambda_i^{-1} = \overline{\lambda_i}$, and $\chi(g^{-1}) = \sum\overline{\lambda_i} = \overline{\chi(g)}$.
</details>

<details><summary>RT.3</summary>

$\chi = (3, 1, 0)$: $\langle\chi, \chi\rangle = \frac16(9 + 3\cdot1 + 0) = 2 = \sum m_i^2$, so $\chi$ is a sum of two distinct irreducibles (each with multiplicity 1): $1\oplus\rho$.
</details>

<details><summary>RT.4</summary>

Fixed vertices: $e$ 4, $r^2$ 0, $r$ 0, diagonal reflections 2, edge reflections 0: $\chi = (4, 0, 0, 2, 0)$. Inner products with $1, \chi_2, \chi_3, \chi_4, \rho$ (as in the tour's table): $\frac18(4 + 4) = 1$, $\frac18(4 - 4) = 0$,
$\frac18(4 + 4) = 1$, $\frac18(4 - 4) = 0$, $\frac18\cdot8 = 1$. So $1\oplus\chi_3\oplus\rho$.
</details>

<details><summary>RT.5</summary>

$\chi_\rho^2 = (4, 4, 0, 0, 0)$. Inner product with each 1-dimensional character: $\frac18(4 + 4) = 1$; with $\rho$: $\frac18(8 - 8) = 0$. So $\rho\otimes\rho \cong 1\oplus\chi_2\oplus\chi_3\oplus\chi_4$.
</details>

<details><summary>RT.6</summary>

A permutation fixes a pairing $\{\{a, b\}, \{c, d\}\}$ if it maps it to itself. $e$: 3. $(12)$: fixes $\{12|34\}$ only: 1. $(12)(34)$: fixes all three: 3. $(123)$: none: 0. $(1234)$: fixes $\{13|24\}$: 1.
$\chi = (3, 1, 3, 0, 1)$, and the inner products with $1, \mathrm{sgn}, \rho_2, \rho_3, \rho_3'$ are $1, 0, 1, 0, 0$: $1\oplus\rho_2$. This is how $\rho_2$ arises, via $S_4 \to S_3$.
</details>

<details><summary>RT.7</summary>

A homomorphism $G \to \mathbb C^\times$ has abelian image, so it kills commutators and factors through $G/[G, G]$; conversely any homomorphism from the quotient pulls back. The number is $|G/[G, G]|$ (RT.9).
$S_n$: $[S_n, S_n] = A_n$, so 2 (trivial, sign). $A_4$: $[A_4, A_4] = V_4$, quotient $\mathbb Z/3$, so 3. $Q_8$: $[Q_8, Q_8] = \{\pm1\}$, quotient $(\mathbb Z/2)^2$, so 4.
</details>

<details><summary>RT.8</summary>

$\chi = \chi_{\rho_3}\cdot\mathrm{sgn} = (3, -1, -1, 0, 1)$. $\langle\chi, \chi\rangle = \langle\chi_{\rho_3}, \chi_{\rho_3}\rangle = 1$ because $\mathrm{sgn}^2 = 1$, so it is irreducible. It differs from $\chi_{\rho_3}$ on transpositions ($-1$ vs $1$), so the representations are not isomorphic.
</details>

<details><summary>RT.9</summary>

By Schur each $\rho(g)$ is a scalar on an irreducible, so every subspace is invariant and an irreducible is a line. Then $\sum(\dim)^2 = |G|$ with all dimensions 1 gives $|G|$ irreducibles (equivalently, each element is its own conjugacy class).
</details>

<details><summary>RT.10</summary>

$\chi_V = \sum m_i\chi_i$, so by orthonormality $\langle\chi_V, \chi_V\rangle = \sum_{i,j}m_im_j\delta_{ij} = \sum m_i^2$.
</details>

<details><summary>RT.11</summary>

$\rho(z)$ commutes with every $\rho(g)$, so by Schur $\rho(z) = \lambda I$; $\lambda^n = 1$ for $n$ the order of $z$. So $\chi_V(z) = \lambda\dim V$. If $\rho$ is faithful, $z \mapsto \lambda$ is an injective homomorphism from the centre into the roots of unity in $\mathbb C^\times$, whose finite subgroups are cyclic.
</details>

<details><summary>RT.12</summary>

Classes: $\{e\}$, $\{r, r^4\}$, $\{r^2, r^3\}$, and the 5 reflections: 4 classes, so 4 irreducibles. $D_5/\langle r\rangle = \mathbb Z/2$ gives the trivial character and $\varepsilon$ ($-1$ on reflections). The rotation representations with $r \mapsto$ rotation by $2\pi k/5$, $k = 1, 2$, have characters $(2, 2\cos\frac{2\pi k}5, 2\cos\frac{4\pi k}5, 0)$. Values: $2\cos72° = \frac{\sqrt5 - 1}2$, $2\cos144° = -\frac{\sqrt5 + 1}2$. Table rows:
$(1, 1, 1, 1)$, $(1, 1, 1, -1)$, $(2, \frac{\sqrt5-1}2, -\frac{\sqrt5+1}2, 0)$, $(2, -\frac{\sqrt5+1}2, \frac{\sqrt5-1}2, 0)$. Check: $1 + 1 + 4 + 4 = 10$, and $\langle\chi_3, \chi_3\rangle = \frac1{10}(4 + 2\cdot\frac{(\sqrt5-1)^2}4 + 2\cdot\frac{(\sqrt5+1)^2}4) = \frac1{10}(4 + 6) = 1$.
</details>

<details><summary>RT.13</summary>

$\langle\chi, 1\rangle = \frac1{|G|}\sum_g|\mathrm{Fix}(g)|$, which Burnside's lemma says is the number of orbits. (Directly: the trivial summands of $\mathbb C^X$ are spanned by indicator functions of orbits.) For colourings, $G = D_4$ acts on the $2^4$ colourings, and $g$ fixes $2^{c(g)}$, $c(g)$ the number of cycles of $g$ on vertices: $e$: 16; $r, r^3$: 2 each; $r^2$: 4; diagonal reflections: 8 each; edge reflections: 4 each. Total 48, and $48/8 = 6$ colourings.
</details>

<details><summary>RT.14</summary>

See [`sims/representations.py`](../sims/representations.py). A permutation fixes $(i, j)$ iff it fixes $i$ and $j$: character $(12, 2, 0, 0, 0)$. Multiplicities: trivial $\frac1{24}(12 + 12) = 1$, sign 0, $\rho_2$ $\frac1{24}\cdot24 = 1$, $\rho_3$ $\frac1{24}(36 + 12) = 2$, $\rho_3'$ $\frac1{24}(36 - 12) = 1$: $1\oplus\rho_2\oplus\rho_3^2\oplus\rho_3'$, dimensions $1 + 2 + 6 + 3 = 12$.
</details>

<details><summary>RT.15</summary>

An invariant line is an eigenline of the generator $A = \begin{pmatrix}1&1\\0&1\end{pmatrix}$, whose only eigenvalue is 1 with eigenspace $\ker(A - I) = \mathrm{span}(e_1)$. So $\mathrm{span}(e_1)$ is the only invariant line, and it has no invariant complement. Here $p = |G|$ is 0 in $\mathbb F_p$, so the averaging in Maschke's proof is impossible.
</details>
