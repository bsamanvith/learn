# Representation theory

The tour made groups act by matrices, split representations into irreducibles with Maschke's theorem, used Schur's lemma to see that
the splitting is unique, and read everything off a character table. This text proves Maschke's theorem and Schur's lemma, proves the
orthogonality relations and their consequences (multiplicities, $\sum(\dim)^2 = |G|$, as many irreducibles as classes), builds the
character tables of $S_3$, $D_4$, $Q_8$, $A_4$ and $S_4$, and explains the projection formula and the link with Fourier analysis.

Notation: $G$ is a finite group, representations are on finite-dimensional complex vector spaces, and $\overline z$ is complex conjugation.
Group actions, conjugacy classes and the class equation are from <Ref to="math/algebra/group-actions">Group actions</Ref>; eigenvalues,
invariant subspaces and diagonalisation from <Ref to="math/linalg/eigenvectors">Eigenvectors</Ref>.

## 1. Hook: Frobenius and the group determinant

In 1896 Dedekind wrote to Frobenius about a curious polynomial: take a variable $x_g$ for each element of $G$, form the $|G|\times|G|$ matrix
with entries $x_{gh^{-1}}$, and factor its determinant. For abelian groups it splits into linear factors; for $S_3$ Dedekind found an
irreducible quadratic factor, squared. Frobenius solved the problem within months by inventing characters: the irreducible factors
correspond to irreducible representations, each of degree $d$ appearing to the power $d$. The tool he built for this puzzle now runs
through number theory (Galois representations), physics (particles as irreducible representations of symmetry groups),
chemistry (molecular vibrations), and statistics on groups (rankings, card shuffling).

## 2. Intuition: symmetry diagonalised

One symmetry $A$ with $A^n = I$ can be diagonalised; its eigenspaces are the pieces on which it acts simply, by a root of unity. A group
is many symmetries at once. If they commute they can be diagonalised together, and the pieces are lines. If they don't, the best
possible is block-diagonal: split $V$ into the smallest subspaces that every $\rho(g)$ preserves. Maschke says these pieces always fit
together as a direct sum, Schur says they are rigid (no nonscalar symmetries of their own), and characters say that the trace, a
single number per conjugacy class, detects which pieces occur and how often.

## 3. Definitions

**Definition 1 (representation).** A representation of $G$ on $V$ is a homomorphism $\rho: G \to GL(V)$. Its *degree* is $\dim V$. Equivalently,
$V$ is a module over the group algebra $\mathbb C[G]$, the vector space with basis $G$ and multiplication extending that of $G$ (see
<Ref to="math/algebra/modules">Modules</Ref>).

**Definition 2 (maps and subrepresentations).** A $G$-map (intertwiner) $T: V \to W$ is linear with $T\rho_V(g) = \rho_W(g)T$ for all $g$; $\operatorname{Hom}_G(V, W)$ is the space of them.
An invertible $G$-map is an isomorphism. $W \subseteq V$ is *invariant* if $\rho(g)W \subseteq W$ for all $g$; $V$ is *irreducible* if $V \ne 0$ and its only invariant subspaces are $0$ and $V$.

**Definition 3 (examples).** The *trivial* representation $g \mapsto 1$. For an action of $G$ on a finite set $X$, the *permutation representation* on $\mathbb C^X$:
$\rho(g)e_x = e_{gx}$. The *regular representation* is the case $X = G$, acting by left multiplication. For $V, W$ representations: $V\oplus W$, $V\otimes W$ with $g(v\otimes w) = gv\otimes gw$, and the dual $V^*$ with $\rho^*(g) = \rho(g^{-1})^\top$.

**Definition 4 (character).** $\chi_V(g) = \operatorname{tr}\rho_V(g)$. A *class function* is a function on $G$ constant on conjugacy classes. On class functions,
$$\langle\phi, \psi\rangle = \frac1{|G|}\sum_{g\in G}\phi(g)\overline{\psi(g)} = \frac1{|G|}\sum_{\text{classes }C}|C|\,\phi(C)\overline{\psi(C)}.$$

## 4. Worked examples

### (a) $S_3$

The permutation representation on $\mathbb C^3$ has character "number of fixed points": $3$ on $e$, $1$ on the three transpositions, $0$ on the two 3-cycles. It contains the trivial
representation (the line through $(1, 1, 1)$) and the 2-dimensional representation $\rho$ on $x_1 + x_2 + x_3 = 0$, so $\chi_\rho = (3, 1, 0) - (1, 1, 1) = (2, 0, -1)$. The sign $\mathrm{sgn}(\sigma) = \pm1$
is a third irreducible. Check: $\langle\chi_\rho, \chi_\rho\rangle = \frac16(4 + 3\cdot0 + 2\cdot1) = 1$, so $\rho$ is irreducible, and $1^2 + 1^2 + 2^2 = 6$, so there are no more. Table (classes $e$, $(12)$, $(123)$ of sizes 1, 3, 2):
$$\begin{array}{c|ccc} & e & (12) & (123)\\\hline 1 & 1 & 1 & 1\\ \mathrm{sgn} & 1 & -1 & 1\\ \rho & 2 & 0 & -1\end{array}$$

In the basis $(1, -1, 0), (0, 1, -1)$ of the plane, the 3-cycle $\sigma = (123)$ acts by $\begin{pmatrix}0&-1\\1&-1\end{pmatrix}$ (trace $-1$) and $(12)$ by $\begin{pmatrix}-1&1\\0&1\end{pmatrix}$ (trace 0), and the simulation checks
$\rho(gh) = \rho(g)\rho(h)$ for all 36 pairs. In an invariant inner product the same matrices are the rotation by $120°$ and a reflection: the symmetries of a triangle.

### (b) Decomposing with characters

$\rho\otimes\rho$ has character $\chi_\rho^2 = (4, 0, 1)$. Inner products: with the trivial character $\frac16(4 + 0 + 2) = 1$, with sgn $\frac16(4 + 0 + 2) = 1$, with $\rho$ $\frac16(8 + 0 - 2) = 1$.
So $\rho\otimes\rho \cong 1\oplus\mathrm{sgn}\oplus\rho$ (dimensions $1 + 1 + 2 = 4$). The regular representation has character $(6, 0, 0)$, and the same computation gives $1\oplus\mathrm{sgn}\oplus\rho^2$.

### (c) $D_4$ and $Q_8$

$D_4$, the symmetries of a square, has classes $\{e\}$, $\{r^2\}$, $\{r, r^3\}$, $\{s, r^2s\}$ (reflections in diagonals) and $\{rs, r^3s\}$ (reflections in the lines through edge midpoints). Its abelianisation
$D_4/\langle r^2\rangle$ is $\mathbb Z/2\times\mathbb Z/2$, giving four 1-dimensional characters, and the action on the plane gives $\rho$ with character $(2, -2, 0, 0, 0)$; $4\cdot1 + 2^2 = 8$. The quaternion
group $Q_8 = \{\pm1, \pm i, \pm j, \pm k\}$ has classes $\{1\}, \{-1\}, \{\pm i\}, \{\pm j\}, \{\pm k\}$, abelianisation $\mathbb Z/2\times\mathbb Z/2$, and a 2-dimensional representation $i \mapsto \begin{pmatrix}i&0\\0&-i\end{pmatrix}$,
$j \mapsto \begin{pmatrix}0&1\\-1&0\end{pmatrix}$, also with character $(2, -2, 0, 0, 0)$. The two character tables are identical. The groups are not isomorphic ($D_4$ has five elements of order 2, $Q_8$ one): the
character table doesn't see how classes multiply.

### (d) $A_4$

Classes: $e$ (1), double transpositions (3), and two classes of 3-cycles, $(123)$ and $(132)$ (4 each). $A_4/V_4 \cong \mathbb Z/3$ gives three 1-dimensional characters $1, \chi_\omega, \chi_{\omega^2}$ with
$\omega = e^{2\pi i/3}$. Then $1 + 1 + 1 + d^2 = 12$ gives $d = 3$, and column orthogonality fills in the last row:
$$\begin{array}{c|cccc} & e & (12)(34) & (123) & (132)\\\hline 1 & 1 & 1 & 1 & 1\\ \chi_\omega & 1 & 1 & \omega & \omega^2\\ \chi_{\omega^2} & 1 & 1 & \omega^2 & \omega\\ \rho_3 & 3 & -1 & 0 & 0\end{array}$$
$\rho_3$ is the permutation representation on $\mathbb C^4$ minus the trivial one, or the rotations of a tetrahedron.

### (e) $S_4$

Classes by cycle type: $e$ (1), $(12)$ (6), $(12)(34)$ (3), $(123)$ (8), $(1234)$ (6). Irreducibles: trivial, sign, $\rho_2$ pulled back along $S_4 \to S_3$ (the action on the three ways of
pairing four points), $\rho_3$ = permutation minus trivial (character $(3, 1, -1, 0, -1)$), and $\rho_3' = \rho_3\otimes\mathrm{sgn}$ (the rotations of a cube). $1 + 1 + 4 + 9 + 9 = 24$. The action on the six
edges of a tetrahedron has character $(6, 2, 2, 0, 0)$ and decomposes as $1\oplus\rho_2\oplus\rho_3$.

## 5. Faded example

Decompose the class function $\chi = (5, 1, -1)$ on $S_3$ (classes of sizes 1, 3, 2).

1. $\langle\chi, 1\rangle = \frac16(5\cdot1 + 3\cdot1\cdot1 + 2\cdot(-1)\cdot1) = \frac66 = 1$.
2. $\langle\chi, \mathrm{sgn}\rangle = \frac16(5 - 3 - 2) = 0$.
3. $\langle\chi, \chi_\rho\rangle = \frac16(5\cdot2 + 3\cdot1\cdot0 + 2\cdot(-1)(-1)) = \frac{12}6 = 2$. So $\chi = 1 + 2\chi_\rho$, the character of $1\oplus\rho\oplus\rho$ (dimension $1 + 4 = 5$ ✓).

Now you: is $(4, 0, -2)$ the character of a representation of $S_3$? *(Inner products with $1, \mathrm{sgn}, \rho$: $\frac16(4 - 4) = 0$, $\frac16(4 - 4) = 0$, $\frac16(8 + 4) = 2$. So it is $2\chi_\rho$, the character of $\rho\oplus\rho$. By contrast $(4, 0, 1)$ is $\chi_\rho^2$ and $(3, 0, 0)$ gives $\langle\cdot, 1\rangle = \frac12$, not a character.)*

## 6. Quick checks

1. What is $\chi(e)$? *(The dimension.)*
2. Why is $|\chi(g)| \le \chi(e)$? *(It is a sum of $\dim V$ roots of unity.)*
3. How many 1-dimensional representations does $G$ have? *($|G/[G, G]|$: they factor through the abelianisation.)*
4. Can two non-isomorphic representations have the same character? *(No, over $\mathbb C$ for finite groups: multiplicities are inner products with the character.)*

## 7. Theory

**Theorem 1 (Maschke).** If $W \subseteq V$ is invariant, it has an invariant complement. Hence every representation is a direct sum of irreducibles.

*Proof.* Let $p: V \to W$ be any projection onto $W$ and average it: $p_G = \frac1{|G|}\sum_g\rho(g)p\rho(g)^{-1}$. Each term maps $V$ into $W$ and is the identity on $W$ (since $\rho(g)^{-1}w \in W$),
so $p_G$ is a projection onto $W$; and $\rho(h)p_G\rho(h)^{-1} = p_G$ by reindexing, so $p_G$ is a $G$-map. Then $\ker p_G$ is an invariant complement. Induct on dimension. (Equivalently, average an inner
product as in the tour.) The argument works over any field whose characteristic does not divide $|G|$. $\square$

**Theorem 2 (Schur's lemma).** If $V, W$ are irreducible and $T \in \operatorname{Hom}_G(V, W)$, then $T = 0$ or $T$ is an isomorphism. $\operatorname{Hom}_G(V, V) = \mathbb C\cdot I$.

*Proof.* $\ker T \subseteq V$ and $\operatorname{im}T \subseteq W$ are invariant; so $\ker T \in \{0, V\}$ and $\operatorname{im}T \in \{0, W\}$. For $V = W$, take an eigenvalue $\lambda$ of $T$ ($\mathbb C$ is algebraically closed);
$T - \lambda I$ is a $G$-map that isn't injective, so it's 0. $\square$

**Corollary 3.** (i) Irreducibles of an abelian group are 1-dimensional. (ii) If $V \cong \bigoplus_i V_i^{m_i}$ with distinct irreducibles $V_i$, then $\dim\operatorname{Hom}_G(V_j, V) = m_j$, so $m_j$ is independent of
the decomposition, and $\dim\operatorname{Hom}_G(V, V) = \sum m_i^2$.

**Theorem 4 (orthogonality).** For irreducible characters $\chi_i, \chi_j$: $\langle\chi_i, \chi_j\rangle = \delta_{ij}$.

*Proof.* For any representations $V, W$, the space $\operatorname{Hom}(W, V)$ is a representation by $g\cdot T = \rho_V(g)T\rho_W(g)^{-1}$, with character $\chi_V(g)\overline{\chi_W(g)}$ (it is $V\otimes W^*$).
Its invariant vectors are $\operatorname{Hom}_G(W, V)$, and the averaging operator $P = \frac1{|G|}\sum_g g$ is a projection onto them, so
$\dim\operatorname{Hom}_G(W, V) = \operatorname{tr}P = \frac1{|G|}\sum_g\chi_V(g)\overline{\chi_W(g)} = \langle\chi_V, \chi_W\rangle$. By Schur, for irreducibles this is $\delta_{ij}$. $\square$

**Corollary 5.** (i) A representation is determined up to isomorphism by its character: $V \cong \bigoplus V_i^{\langle\chi_V, \chi_i\rangle}$. (ii) $V$ is irreducible iff $\langle\chi_V, \chi_V\rangle = 1$ (in general it is $\sum m_i^2$).
(iii) The regular character is $|G|$ at $e$ and 0 elsewhere, so $\langle\chi_{\mathrm{reg}}, \chi_i\rangle = \chi_i(e) = \dim V_i$: the regular representation contains every irreducible, $\dim V_i$ times, and
$$\sum_i(\dim V_i)^2 = |G|.$$
In particular there are finitely many irreducibles.

**Theorem 6 (completeness).** The irreducible characters form an orthonormal basis of the space of class functions. So the number of irreducibles equals the number of conjugacy classes, and the
columns are orthogonal too: $\sum_i\chi_i(g)\overline{\chi_i(h)} = \frac{|G|}{|C(g)|}$ if $g, h$ are conjugate and 0 otherwise.

*Proof.* Suppose a class function $f$ is orthogonal to every $\overline{\chi_i}$. For each irreducible $V$, $T = \sum_g f(g)\rho_V(g)$ commutes with every $\rho_V(h)$ (because $f$ is a class function), so by Schur
$T = \lambda I$, with $\lambda\dim V = \operatorname{tr}T = |G|\langle f, \overline{\chi_V}\rangle = 0$. So $T = 0$ on every irreducible, hence on the regular representation, where $Te_e = \sum_gf(g)e_g$; so $f = 0$.
The column relations say the character table, with columns scaled by $\sqrt{|C|/|G|}$, is a unitary matrix. $\square$

**Theorem 7 (projection formula).** The projection of $V$ onto its $V_i$-isotypic component (the sum of all copies of $V_i$) is
$$p_i = \frac{\dim V_i}{|G|}\sum_g\overline{\chi_i(g)}\rho_V(g).$$

*Proof.* $p_i$ is a $G$-map (as in Theorem 6), so it acts on each irreducible summand $V_j$ as a scalar, equal to $\frac{\dim V_i}{|G|\dim V_j}\sum_g\overline{\chi_i(g)}\chi_j(g) = \frac{\dim V_i}{\dim V_j}\delta_{ij}$. $\square$

On $\mathbb C^3$ for $S_3$, $p_1$ is the matrix with all entries $\frac13$ (averaging the coordinates) and $p_\rho = I - p_1$, of rank 2.

**Theorem 8 (dimensions divide $|G|$; stated).** $\dim V_i$ divides $|G|$. (Proof: $\frac{|G|}{\dim V_i}$ is an algebraic integer, because the values $\frac{|C|\chi_i(C)}{\dim V_i}$ are eigenvalues of the
integer matrices of class sums; Serre, §6.5.)

### Fourier analysis

For $G = \mathbb Z/n$ the irreducibles are $\chi_j(k) = e^{2\pi ijk/n}$, $j = 0, \ldots, n - 1$; orthogonality is $\frac1n\sum_k e^{2\pi i(j - j')k/n} = \delta_{jj'}$, and expanding a function in characters is the discrete
Fourier transform. For a general finite group, $L^2(G) \cong \mathbb C[G]$ is the regular representation, so it splits into the spaces spanned by the matrix coefficients of each $V_i$ (Peter–Weyl for
finite groups): every function on $G$ has a Fourier expansion $f(g) = \sum_i\dim V_i\operatorname{tr}(\hat f(V_i)\rho_i(g^{-1}))/|G|$, with matrix-valued coefficients. Convolution becomes matrix multiplication, which
is how Diaconis analysed riffle shuffles and how fast Fourier transforms on symmetric groups are built. See <Ref to="math/fourier/harmonic-analysis-on-groups">Harmonic analysis on groups</Ref>.

### Going deeper

- *Induced representations and Frobenius reciprocity.* From $H \le G$ and a representation $W$ of $H$, $\operatorname{Ind}_H^GW$ has character $\frac1{|H|}\sum_{x\in G, x^{-1}gx\in H}\chi_W(x^{-1}gx)$, and $\langle\operatorname{Ind}\chi, \psi\rangle_G = \langle\chi, \operatorname{Res}\psi\rangle_H$. Permutation representations are induced from the trivial representation of a stabiliser.
- *Symmetric groups.* Irreducibles of $S_n$ correspond to partitions of $n$ (Young diagrams), with dimension given by the hook length formula; $S_4$ has five, for the five partitions of 4.
- *Compact Lie groups.* Replacing the average $\frac1{|G|}\sum_g$ by the Haar integral, Maschke, Schur and orthogonality hold for $SO(3)$, $SU(2)$ and $U(1)$: the last gives Fourier series, the first spherical harmonics and the orbitals of hydrogen.
- *Modular representations.* When the characteristic divides $|G|$, representations no longer split; Brauer developed a separate theory.

## 8. Pitfalls

- **Invariant is not the same as fixed.** An invariant subspace is mapped into itself; its vectors needn't be fixed (the plane $x_1 + x_2 + x_3 = 0$ is invariant, but only $0$ in it is fixed by $S_3$).
- **Characteristic.** Maschke needs $|G|$ invertible in the field; for infinite groups it can fail outright ($\mathbb Z$ or $\mathbb R$ acting by unipotent matrices).
- **Real vs complex.** Over $\mathbb R$, Schur's lemma only gives a division algebra: the rotation representation of $\mathbb Z/3$ on $\mathbb R^2$ is irreducible over $\mathbb R$ but splits into $\chi_\omega\oplus\chi_{\omega^2}$ over $\mathbb C$.
- **Conjugate in the inner product.** Forgetting the conjugate breaks orthogonality for groups with non-real characters such as $\mathbb Z/3$ and $A_4$.
- **Characters don't determine the group.** $D_4$ and $Q_8$ have the same table.
- **Class sizes.** Inner products sum over elements, so each class value is weighted by the class size.

## 9. Simulation

[`sims/representations.py`](sims/representations.py) builds $S_3$, $S_4$, $A_4$, $D_4$ (as permutations of a square's vertices) and $Q_8$ (as quaternions); computes their conjugacy classes; checks row and
column orthogonality and $\sum(\dim)^2 = |G|$ for the five tables and for the DFT tables of $\mathbb Z/n$; builds the 2-dimensional representations of $S_3$ and $Q_8$ by explicit matrices and checks they are
homomorphisms; averages an inner product (Maschke); computes intertwiner spaces by solving linear equations, getting dimension 1 for irreducibles and $\sum m_i^2$ in general (Schur); checks the
projection formula on $\mathbb C^3$; and decomposes the permutation, regular, tensor-square and tetrahedron-edge representations.

## 12. Connections

- ← <Ref to="math/algebra/group-actions">Group actions</Ref>: permutation representations, conjugacy classes, the class equation.
- ← <Ref to="math/linalg/eigenvectors">Eigenvectors</Ref>: invariant subspaces and simultaneous diagonalisation.
- ↔ <Ref to="math/algebra/modules">Modules</Ref>: representations are $\mathbb C[G]$-modules, and Maschke says they are semisimple.
- → <Ref to="math/fourier/harmonic-analysis-on-groups">Harmonic analysis on groups</Ref>: Fourier transforms built from irreducible representations.
- → <a href="/math/algebra/galois-theory/">Galois theory</a>: Galois groups act on roots and on field extensions, giving permutation and linear representations.

### Further reading

- James and Liebeck, *Representations and Characters of Groups*: the gentlest complete account, with many tables.
- Serre, *Linear Representations of Finite Groups*, Part I: every proof in fifty pages.
- Fulton and Harris, *Representation Theory: A First Course*: symmetric groups and the road to Lie groups.
- Artin, *Algebra*, ch. 10: representations in a first algebra course.
