# Modules and the structure theorem

The tour defined modules, showed how free modules and torsion behave over a ring, reduced integer matrices to Smith normal
form, and read off two corollaries: the classification of finitely generated abelian groups and the canonical forms of a matrix. This
text proves that submodules of free modules over a PID are free, proves the existence and uniqueness of Smith normal form, derives
the structure theorem in both invariant-factor and elementary-divisor form, and works out abelian groups, rational canonical form,
Jordan form and Cayley–Hamilton as consequences.

Notation: $R$ is a commutative ring with 1; from §7 on it is a principal ideal domain (PID). Ideals, quotient rings and PIDs such as
$\mathbb Z$ and $F[x]$ are from <Ref to="math/algebra/rings-and-ideals">Rings and ideals</Ref>; bases, dimension and linear maps from
<Ref to="math/linalg/vector-spaces">Vector spaces</Ref>.

## 1. Hook: one theorem, two classifications

Two classification problems look unrelated. Which abelian groups have 72 elements? When are two $n\times n$ matrices similar? The
first is about integers and the second about polynomials, but both are questions about modules over a PID: an abelian group is a
$\mathbb Z$-module, and a matrix $A$ turns $F^n$ into an $F[x]$-module. Both $\mathbb Z$ and $F[x]$ have a division algorithm, and division with
remainder, applied to the rows and columns of a matrix, solves both problems at once. The answer for groups was found by Frobenius
and Stickelberger (1879), the answer for matrices by Frobenius and Jordan; Noether and her school saw in the 1920s that they are the same theorem.

## 2. Intuition: linear algebra where you can't always divide

A vector space over a field has a basis, every independent set extends to one, and every subspace has a complement. All of this uses
division by nonzero scalars. Over $\mathbb Z$ you can't divide by 2, and things break: in $\mathbb Z/6$, the equation $6m = 0$ holds for every $m$, so
no element is independent. What survives over a PID is a weaker but still complete picture: every finitely generated module is a
direct sum of *cyclic* modules $R/(d)$, the simplest possible pieces, with free summands $R = R/(0)$ among them. Finding the pieces is
Gaussian elimination where each "divide the pivot row" step is replaced by "divide with remainder and repeat".

## 3. Definitions

**Definition 1 (module).** An $R$-module is an abelian group $M$ with a map $R\times M \to M$, $(r, m) \mapsto rm$, such that $r(m + n) = rm + rn$,
$(r + s)m = rm + sm$, $(rs)m = r(sm)$ and $1m = m$. A *submodule* is a subgroup closed under scalars; $M/N$ is then a module. A
*homomorphism* is an additive map with $\varphi(rm) = r\varphi(m)$.

**Definition 2 (generators, bases, free).** $S \subseteq M$ *generates* $M$ if every element is a finite combination $\sum r_is_i$. $S$ is *linearly independent* if
$\sum r_is_i = 0$ forces all $r_i = 0$. A *basis* is an independent generating set, and $M$ is *free* if it has one; a free module with a basis of $n$ elements is $\cong R^n$, and
$n$ is its *rank* (well defined for commutative $R$).

**Definition 3 (torsion).** $m \in M$ is *torsion* if $rm = 0$ for some $r \ne 0$. For an integral domain $R$ the torsion elements form a submodule $T(M)$; $M$ is
*torsion-free* if $T(M) = 0$ and *torsion* if $T(M) = M$. The *annihilator* of $m$ is $\operatorname{ann}(m) = \{r : rm = 0\}$, an ideal.

**Definition 4 (cyclic, presentation).** $M$ is *cyclic* if $M = Rm$; then $r \mapsto rm$ gives $M \cong R/\operatorname{ann}(m)$. A *presentation* of $M$ is a surjection $R^n \to M$
together with generators of its kernel; writing these $m$ relations as columns gives the *relation matrix* $A \in R^{n\times m}$ and $M \cong R^n/AR^m$.

**Definition 5 (the $F[x]$-module of a matrix).** For $A \in F^{n\times n}$, $V_A$ is $F^n$ with $f(x)\cdot v = f(A)v$. Submodules are $A$-invariant subspaces, and
$V_A \cong V_B$ as $F[x]$-modules exactly when $A$ and $B$ are similar.

## 4. Worked examples

### (a) Three failures of vector-space intuition

$\mathbb Z/6$ is a $\mathbb Z$-module with no basis (every element is torsion). $\{2, 3\}$ generates $\mathbb Z$, since $3 - 2 = 1$, and is minimal, but $3\cdot2 - 2\cdot3 = 0$, so it is not a basis and
doesn't contain one. $\mathbb Q$ is torsion-free but not free: two nonzero rationals $\frac ab, \frac cd$ satisfy $bc\cdot\frac ab - ad\cdot\frac cd = 0$, so a basis would be a single $q$, and
$\frac q2 \notin \mathbb Zq$. ($\mathbb Q$ is not finitely generated: finitely many fractions generate only fractions whose denominators divide the lcm of theirs.)

### (b) A submodule that isn't free

In $R = \mathbb Z[x]$, the ideal $I = (2, x)$ is a submodule of the free module $R$. It is not principal: a generator would divide 2 and $x$, so be $\pm1$, but every element of
$I$ has even constant term. And it is not free: any two elements $f, g$ of $R$ satisfy $g\cdot f - f\cdot g = 0$, so a basis would have one element. Over a non-PID,
submodules of free modules need not be free.

### (c) Reading a group off a relation matrix

The group with generators $x, y$ and relations $2x + 4y = 0$, $6x + 8y = 0$ is $\mathbb Z^2/AZ^2$ with $A = \begin{pmatrix}2&6\\4&8\end{pmatrix}$. The gcd of all entries is 2 and $\det A = -8$, so
the Smith form is $\mathrm{diag}(2, 4)$ and the group is $\mathbb Z/2\times\mathbb Z/4$. Step by step: $R_2 \leftarrow R_2 - 2R_1$ gives $\begin{pmatrix}2&6\\0&-4\end{pmatrix}$, then $C_2 \leftarrow C_2 - 3C_1$ gives $\begin{pmatrix}2&0\\0&-4\end{pmatrix}$, and $R_2 \leftarrow -R_2$.

### (d) A $3\times3$ example

For $B = \begin{pmatrix}2&4&4\\-6&6&12\\10&-4&-16\end{pmatrix}$ the gcd of the entries is 2, the gcd of the $2\times2$ minors is 12, and $\det B = -144$. So $d_1 = 2$, $d_1d_2 = 12$, $d_1d_2d_3 = 144$:
$d = (2, 6, 12)$ and $\mathbb Z^3/B\mathbb Z^3 \cong \mathbb Z/2\times\mathbb Z/6\times\mathbb Z/12$, a group of order 144. In elementary divisors: $\mathbb Z/2\times\mathbb Z/2\times\mathbb Z/4\times\mathbb Z/3\times\mathbb Z/3$.

### (e) The module of a rotation

$A = \begin{pmatrix}0&-1\\1&0\end{pmatrix}$ over $\mathbb R$: $e_1$ generates $V_A$, since $xe_1 = Ae_1 = e_2$, and $(x^2 + 1)e_1 = 0$. So $V_A \cong \mathbb R[x]/(x^2 + 1)$, a cyclic module, and it has no
proper nonzero submodules because $x^2 + 1$ is irreducible: a rotation by $90^\circ$ fixes no line.

## 5. Faded example

Find the group $\mathbb Z^2/\langle(4, 6), (6, 4)\rangle$, with the generators as columns of $A = \begin{pmatrix}4&6\\6&4\end{pmatrix}$.

1. The smallest entry, 4, is already the pivot. $C_2 \leftarrow C_2 - C_1$: $\begin{pmatrix}4&2\\6&-2\end{pmatrix}$. The row now has a remainder 2, smaller than the pivot.
2. Swap $C_1, C_2$: $\begin{pmatrix}2&4\\-2&6\end{pmatrix}$. Then $R_2 \leftarrow R_2 + R_1$: $\begin{pmatrix}2&4\\0&10\end{pmatrix}$, and $C_2 \leftarrow C_2 - 2C_1$: $\begin{pmatrix}2&0\\0&10\end{pmatrix}$.
3. $2 \mid 10$, so this is the Smith form, and the group is $\mathbb Z/2\times\mathbb Z/10$, of order $|\det A| = 20$.

Now you: find $\mathbb Z^2/\langle(6, 0), (0, 9)\rangle$ in invariant-factor form. *(Answer: $d_1 = \gcd(6, 9) = 3$ and $d_1d_2 = 54$, so $\mathbb Z/3\times\mathbb Z/18$; in elementary divisors $\mathbb Z/2\times\mathbb Z/3\times\mathbb Z/9$.)*

## 6. Quick checks

1. Is $\mathbb Z/m\times\mathbb Z/n$ cyclic? *(Exactly when $\gcd(m, n) = 1$: its invariant factors are $\gcd(m, n)$ and $\operatorname{lcm}(m, n)$.)*
2. Is every finitely generated torsion-free $\mathbb Z$-module free? *(Yes, by the structure theorem; $\mathbb Q$ shows "finitely generated" is needed.)*
3. Which matrices have a single invariant factor? *(Those whose minimal and characteristic polynomials agree: the cyclic ones, similar to a companion matrix.)*
4. What does $d_1 = 1$ mean for a relation matrix? *(One generator can be eliminated: some combination of the relations expresses it in terms of the others.)*

## 7. Theory

From now on $R$ is a PID.

**Theorem 1 (submodules of free modules).** Every submodule $N$ of $R^n$ is free of rank $\le n$.

*Proof.* Induction on $n$. For $n = 1$, $N$ is an ideal $(a)$, free on $a$ if $a \ne 0$ and zero otherwise. For $n > 1$, let $\pi: R^n \to R$ be the last coordinate. Then $\pi(N)$ is an
ideal $(a)$, and $N\cap\ker\pi$ is a submodule of $\ker\pi \cong R^{n-1}$, free of rank $\le n - 1$ by induction. If $a = 0$ we're done. Otherwise pick $u \in N$ with $\pi(u) = a$; every $v \in N$ has
$\pi(v) = ra$, so $v - ru \in N\cap\ker\pi$, and $N = Ru\oplus(N\cap\ker\pi)$ (the sum is direct since $\pi(ru) = ra = 0$ forces $r = 0$). Adding $u$ to a basis gives one for $N$. $\square$

So a finitely generated module $M = R^n/N$ has a finite presentation, and is determined by its relation matrix.

**Theorem 2 (Smith normal form).** For $A \in R^{n\times m}$ there are invertible $P \in R^{n\times n}$, $Q \in R^{m\times m}$ with $PAQ = \mathrm{diag}(d_1, \ldots, d_r, 0, \ldots, 0)$, $d_i \ne 0$, $d_1 \mid d_2 \mid \cdots \mid d_r$.
Moreover $\Delta_k := d_1\cdots d_k$ equals the gcd of all $k\times k$ minors of $A$, so the $d_i$ are unique up to units.

*Proof for Euclidean $R$ (such as $\mathbb Z$, $F[x]$).* Use the elementary operations: swap two rows (columns), add a multiple of one row (column) to another, multiply a row by a unit. Each is
multiplication by an invertible matrix. If $A = 0$ stop. Otherwise move an entry of least size (absolute value, or degree) to position $(1, 1)$. Divide every other entry of the first column by
it with remainder and subtract: the column now holds remainders, all smaller than the pivot. If one is nonzero, it becomes the new pivot, which is strictly smaller; since sizes can't decrease forever,
eventually the first row and column are zero apart from the pivot $d_1$. If some entry $a_{ij}$ is not divisible by $d_1$, add row $i$ to row 1 and repeat, getting a smaller pivot. When this stops, $d_1$ divides
every remaining entry; recurse on the lower-right block, whose entries stay multiples of $d_1$.

*Uniqueness.* The $k\times k$ minors of $PA$ are $R$-combinations of those of $A$ (Cauchy–Binet), so $\gcd$ of minors of $A$ divides that of $PA$; applying the same to $P^{-1}$, they are equal, and likewise for
$Q$. For the diagonal matrix the nonzero $k\times k$ minors are products of $k$ distinct $d_i$, whose gcd is $d_1\cdots d_k$ by the divisibility chain. For a general PID, replace the division step by
Bézout: if $(a, b) = (g)$ with $g = sa + tb$, the invertible $2\times2$ matrix $\begin{pmatrix}s&t\\-b/g&a/g\end{pmatrix}$ replaces $(a, b)^\top$ by $(g, 0)^\top$. $\square$

**Theorem 3 (structure theorem, invariant factors).** Every finitely generated $R$-module is
$$M \cong R^s\oplus R/(d_1)\oplus\cdots\oplus R/(d_k), \qquad d_i \text{ nonzero non-units}, \quad d_1 \mid d_2 \mid \cdots \mid d_k,$$
with $s$ and the ideals $(d_i)$ uniquely determined by $M$.

*Proof of existence.* Present $M = R^n/AR^m$. Replacing $A$ by $PAQ$ changes the basis of $R^n$ by $P^{-1}$ and the generators of the relations by $Q$, so $M \cong R^n/DR^m$ with $D$ in Smith form. That
quotient is visibly $\bigoplus_{i \le r}R/(d_i)\oplus R^{n - r}$. Drop the summands with $d_i$ a unit, which are zero.

*Proof of uniqueness.* $s$ is the rank of $M/T(M) \cong R^s$, since $T(M) = \bigoplus R/(d_i)$. For the torsion part, fix a prime $p$; then $R/(p)$ is a field. For $j \ge 0$,
$p^jT/p^{j+1}T$ is a vector space over $R/(p)$ whose dimension is the number of $d_i$ divisible by $p^{j+1}$ (each $R/(p^e u)$ with $p \nmid u$ contributes $R/(p)$ if $e > j$ and 0
otherwise). These numbers depend only on $M$, and they determine the exponent of $p$ in every $d_i$. $\square$

**Theorem 4 (elementary divisors).** Equivalently $M \cong R^s\oplus\bigoplus_j R/(p_j^{e_j})$ for primes $p_j$ (repetition allowed), the multiset of $(p_j^{e_j})$ unique.

*Proof.* By the Chinese remainder theorem, $R/(d) \cong \bigoplus_p R/(p^{v_p(d)})$ when $d = u\prod p^{v_p(d)}$; conversely, given the prime powers, the largest power of each prime goes into $d_k$, the
next largest into $d_{k-1}$, and so on. $\square$

### Corollary A: abelian groups

**Corollary 5.** Every finitely generated abelian group is $\mathbb Z^s\times\mathbb Z/d_1\times\cdots\times\mathbb Z/d_k$, $1 < d_1 \mid \cdots \mid d_k$, uniquely. The abelian groups of order $p^e$ correspond to
partitions $e = e_1 + \cdots + e_t$ ($\mathbb Z/p^{e_1}\times\cdots\times\mathbb Z/p^{e_t}$), so the number of abelian groups of order $n = \prod p_i^{a_i}$ is $\prod_i p(a_i)$, $p$ the partition function.

For $n = 72 = 2^3\cdot3^2$: $p(3)\,p(2) = 3\cdot2 = 6$ groups, with invariant factors $(72)$, $(3, 24)$, $(2, 36)$, $(6, 12)$, $(2, 2, 18)$, $(2, 6, 6)$. For $n = 1024 = 2^{10}$ there are $p(10) = 42$.
This also gives the classical facts: a finite abelian group is cyclic iff it has at most one subgroup of each order, $\mathbb Z/m\times\mathbb Z/n \cong \mathbb Z/mn$ iff $\gcd(m, n) = 1$, and the multiplicative
group of a finite field is cyclic (a finite subgroup of $F^\times$ with invariant factors $d_1 \mid \cdots \mid d_k$ has all elements killed by $d_k$, but $x^{d_k} = 1$ has at most $d_k$ roots, so $k = 1$).
These sharpen the picture of abelian groups in <Ref to="math/algebra/groups">Groups</Ref>.

### Corollary B: canonical forms of a matrix

Let $A \in F^{n\times n}$ and $V = V_A$. Since $F^n$ is finite-dimensional, $V$ is a finitely generated torsion $F[x]$-module ($v, Av, \ldots, A^nv$ are dependent).

**Lemma 6.** $V_A$ is presented by the matrix $xI - A$: the map $F[x]^n \to V$, $e_i \mapsto e_i$, is onto, and its kernel is generated by the columns of $xI - A$.

*Proof.* The columns $xe_j - Ae_j$ map to 0. Modulo them, every $x^ke_j$ reduces to a combination of the $e_i$ with constant coefficients, so $F[x]^n/(xI - A) $ is spanned over $F$ by the images of
$e_1, \ldots, e_n$; it has dimension at most $n$, and it surjects onto $V$, which has dimension $n$, so the kernel is exactly the column span. $\square$

**Corollary 7 (rational canonical form).** If the Smith form of $xI - A$ has non-unit diagonal entries $f_1 \mid \cdots \mid f_k$ (monic), then $V_A \cong \bigoplus F[x]/(f_i)$ and $A$ is similar to the block-diagonal
matrix of companion matrices $C(f_1), \ldots, C(f_k)$. Two matrices are similar iff they have the same invariant factors. Moreover $f_k$ is the minimal polynomial and $f_1\cdots f_k = \det(xI - A)$
is the characteristic polynomial; in particular the minimal polynomial divides the characteristic polynomial (**Cayley–Hamilton**), and they have the same irreducible factors.

*Proof.* On $F[x]/(f)$ with basis $1, x, \ldots, x^{d-1}$, multiplication by $x$ has matrix $C(f)$. The product of the Smith entries of $xI - A$ is its determinant up to a unit, by Theorem 2; both are
monic, so they are equal. The annihilator of $\bigoplus F[x]/(f_i)$ is $(f_k)$ because $f_i \mid f_k$. $\square$

**Corollary 8 (Jordan form).** If the characteristic polynomial splits (always over $\mathbb C$), the elementary divisors are $(x - \lambda)^e$, and $A$ is similar to a direct sum of Jordan blocks $J_e(\lambda)$,
unique up to order.

*Proof.* On $F[x]/((x - \lambda)^e)$ use the basis $u^{e-1}, u^{e-2}, \ldots, u, 1$ with $u = x - \lambda$. Multiplication by $x = \lambda + u$ sends $u^j$ to $\lambda u^j + u^{j+1}$ (and $u^e = 0$), which is
the Jordan block $J_e(\lambda)$: $\lambda$ on the diagonal, 1 just above it. $\square$

The connection to the hands-on approach (generalised eigenvectors and chains) is in <Ref to="math/linalg/jordan-form">Jordan form</Ref>, which contrasts with this one: there the blocks are found
by computing $\ker(A - \lambda)^k$, here by divisibility of polynomials, and the two agree because $\dim\ker(A - \lambda)^k - \dim\ker(A - \lambda)^{k-1}$ is the number of elementary divisors
$(x - \lambda)^e$ with $e \ge k$, exactly the count in the uniqueness proof of Theorem 3.

**Examples.** $A = \begin{pmatrix}2&1&0\\0&2&0\\0&0&3\end{pmatrix}$: $xI - A$ has Smith form $\mathrm{diag}(1, 1, (x - 2)^2(x - 3))$, so $A$ is cyclic with minimal = characteristic polynomial. For
$\mathrm{diag}(2, 2, 3)$ the invariant factors are $x - 2$ and $(x - 2)(x - 3)$. For the nilpotent matrix with Jordan blocks of sizes 3 and 1 they are $x$ and $x^3$.

### Going deeper

- *Homology.* For a simplicial complex, $H_k = \ker\partial_k/\operatorname{im}\partial_{k+1}$ is a finitely generated abelian group, and putting $\partial_{k+1}$ in Smith form reads off its free rank and torsion
  coefficients: the entries $d_i > 1$ are the torsion. This is how $H_1(\mathbb RP^2) = \mathbb Z/2$ is computed by machine. See <Ref to="math/topology/simplicial-homology">Simplicial homology</Ref>.
- *Beyond PIDs.* Over Dedekind domains (rings of integers of number fields), finitely generated torsion-free modules are sums of ideals, classified by the rank and the ideal class. Over
  $\mathbb Z[x]$ or $F[x, y]$ there is no such classification; the tools become exact sequences, projective resolutions and homological algebra.
- *Lattices.* $\mathbb Z^n/A\mathbb Z^n$ has order $|\det A|$, the number of lattice points in a fundamental parallelogram. Hermite normal form (row operations only) gives a canonical basis for the
  sublattice itself, used in integer programming and lattice cryptography.

## 8. Pitfalls

- **Independent sets don't extend to bases.** $\{2\}$ is independent in $\mathbb Z$ but lies in no basis; minimal generating sets need not be bases and can have different sizes ($\{1\}$ and $\{2, 3\}$).
- **Torsion-free is not free** unless finitely generated over a PID ($\mathbb Q$ over $\mathbb Z$).
- **Row reduction is not enough.** Echelon form uses row operations only and describes the sublattice; the quotient needs both row and column operations.
- **Invariant factors vs elementary divisors.** $\mathbb Z/6$ has one invariant factor, 6, and two elementary divisors, 2 and 3. Mixing the two lists leads to wrong counts.
- **Units.** Over $\mathbb Z$ the invertible matrices have determinant $\pm1$, not just nonzero; a matrix with determinant 2 is not a change of basis of $\mathbb Z^2$.
- **Similarity over which field.** Rational canonical form works over any field; Jordan form needs the characteristic polynomial to split.

## 9. Simulation

[`sims/modules.py`](sims/modules.py) implements Smith normal form over $\mathbb Z$, recording $P$ and $Q$ and checking $PAQ = D$, $\det P, \det Q = \pm1$, the divisibility chain and the gcd-of-minors
formula; recomputes the $2\times2$, $3\times3$, triangle-boundary and Klein-bottle examples; colours $\mathbb Z^2$ by cosets of a sublattice and checks there are $|\det|$ of them; lists the abelian groups of
order 16, 72 and 1024; implements Smith form over $\mathbb Q[x]$ and computes the invariant factors of $xI - A$ for the examples above; and checks that multiplication by $x$ on $F[x]/((x - \lambda)^e)$ is a
Jordan block.

## 12. Connections

- ← <Ref to="math/algebra/rings-and-ideals">Rings and ideals</Ref>: PIDs, quotient rings, the Chinese remainder theorem.
- ← <Ref to="math/linalg/vector-spaces">Vector spaces</Ref>: modules over a field.
- ↔ <Ref to="math/algebra/groups">Groups</Ref>: the classification of finitely generated abelian groups.
- ↔ <Ref to="math/linalg/jordan-form">Jordan form</Ref>: the same result by generalised eigenvectors.
- → <Ref to="math/topology/simplicial-homology">Simplicial homology</Ref>: torsion in homology from Smith normal form of boundary matrices.

### Further reading

- Artin, *Algebra*, ch. 14: integer matrices, the structure theorem and linear operators, done with row and column operations.
- Dummit and Foote, *Abstract Algebra*, ch. 10 and 12: modules in general, then the structure theorem with rational canonical and Jordan forms.
- Lang, *Algebra*, ch. III: modules over PIDs via torsion and primary decomposition.
