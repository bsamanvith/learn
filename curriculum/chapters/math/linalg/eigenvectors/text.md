# Eigenvectors and eigenvalues

The tour hunted for directions a matrix only stretches, and found that in those directions a
matrix is just a list of numbers. This text makes that precise. It covers the characteristic
polynomial and what its coefficients say, when a matrix can be diagonalised and the exact
obstruction when it can't, why powers of a matrix are ruled by its largest eigenvalue, how
rotations hide in complex eigenvalues, and where the eigenvalues of a matrix can be without
computing them.

Notation: $A$ is an $n\times n$ matrix with real (sometimes complex) entries, $I$ is the identity,
and $N(B)$ is the null space of $B$. Scalars are allowed to be complex unless we say otherwise.

## 1. Hook: a population that settles

A city has two neighbourhoods. Each year 10% of the people in the first move to the second, and
50% of the people in the second move to the first. If $\mathbf x_k$ holds the two populations
in year $k$ (as fractions of the total), then

$$
\mathbf x_{k+1} = P\mathbf x_k, \qquad P = \begin{pmatrix} 0.9 & 0.5 \\ 0.1 & 0.5 \end{pmatrix}.
$$

Start with everyone in the second neighbourhood, $\mathbf x_0 = (0, 1)$. After a year it's
$(0.5, 0.5)$, then $(0.7, 0.3)$, then $(0.78, 0.22)$, and after fifty years it's
$(0.8333, 0.1667)$ to four decimals, and it never moves again. Two questions: why does it
settle at all, and why at $(5/6, 1/6)$? Computing $P^{50}$ answers neither. Eigenvectors answer
both in two lines (§4c).

## 2. Intuition: find the axes the matrix respects

A $2\times2$ matrix moves the whole plane (<a href="/math/linalg/matrices-as-maps/">matrices as maps</a>).
Most vectors are both stretched and turned. An **eigenvector** is a vector that is only
stretched: $A\mathbf v$ lies on the same line through the origin as $\mathbf v$. The stretch factor
$\lambda$ can be bigger than 1, between 0 and 1, negative (a flip along the line), or zero (the
line is crushed to the origin).

If you can find $n$ independent eigenvectors, use them as your coordinate axes. In those
coordinates the matrix acts on each axis separately, by multiplying it by its $\lambda$. All the
coupling between coordinates that made $A$ look complicated was an artefact of the standard
basis. So:

- **Powers** are easy: $k$ applications multiply each axis by $\lambda^k$.
- **Long-run behaviour** is read off: the axis with the largest $|\lambda|$ grows fastest and takes over.
- **Invertibility** is read off: $A$ is invertible iff no $\lambda$ is 0.

Two limits of the picture, each with its own section below. Some real matrices (rotations)
have no real eigenvectors at all, and the eigenvalues are complex (§7, Theorem 7). Some matrices
have too few eigenvectors to make a basis (§7, Theorem 5).

## 3. Definition

**Eigenvalue and eigenvector.** A scalar $\lambda$ is an *eigenvalue* of $A$ if there is a
*nonzero* vector $\mathbf v$ with

$$
A\mathbf v = \lambda\mathbf v .
$$

Any such $\mathbf v$ is an *eigenvector* for $\lambda$. The nonzero condition matters: $A\mathbf 0 = \lambda\mathbf 0$
for every $\lambda$, which says nothing.

**Eigenspace.** For an eigenvalue $\lambda$, the set of all solutions of $A\mathbf v = \lambda\mathbf v$,
including $\mathbf 0$, is

$$
E_\lambda = N(A - \lambda I),
$$

a subspace (<Ref to="math/linalg/subspaces-and-rank">null spaces and rank</Ref>). Its dimension is the
**geometric multiplicity** of $\lambda$. Any nonzero multiple of an eigenvector is an eigenvector, so
an eigenvector is really a *direction*, and "the" eigenvector means any convenient one.

**Characteristic polynomial.** $\lambda$ is an eigenvalue iff $A - \lambda I$ has a nonzero null vector,
iff $A - \lambda I$ is singular, iff (<Ref to="math/linalg/determinants">determinants</Ref>)

$$
p_A(\lambda) = \det(\lambda I - A) = 0 .
$$

$p_A$ is a monic polynomial of degree $n$ (§7, Theorem 1). The multiplicity of $\lambda$ as a root
of $p_A$ is its **algebraic multiplicity**. Some books use $\det(A - \lambda I)$, which is
$(-1)^n p_A(\lambda)$ and has the same roots.

**Diagonalisable.** $A$ is *diagonalisable* if $A = S\Lambda S^{-1}$ for an invertible $S$ and a diagonal $\Lambda$.
Comparing columns of $AS = S\Lambda$ shows this says exactly: the columns of $S$ are $n$ independent
eigenvectors and the diagonal of $\Lambda$ lists their eigenvalues in the same order.

## 4. Worked examples

### (a) The tour's matrix

$A = \begin{pmatrix} 4 & 1 \\ 2 & 3\end{pmatrix}$.

1. $p_A(\lambda) = (\lambda - 4)(\lambda - 3) - 2 = \lambda^2 - 7\lambda + 10 = (\lambda - 5)(\lambda - 2)$.
2. $\lambda = 5$: $A - 5I = \begin{pmatrix} -1 & 1 \\ 2 & -2 \end{pmatrix}$, whose null space is spanned by $\mathbf v_1 = (1, 1)$.
3. $\lambda = 2$: $A - 2I = \begin{pmatrix} 2 & 1 \\ 2 & 1\end{pmatrix}$, whose null space is spanned by $\mathbf v_2 = (1, -2)$.
4. Check: $A\mathbf v_1 = (5, 5)$ and $A\mathbf v_2 = (2, -4)$. ✓ Also $5 + 2 = 7 = \operatorname{tr}A$ and $5\cdot 2 = 10 = \det A$.
5. $S = \begin{pmatrix} 1 & 1 \\ 1 & -2\end{pmatrix}$, $S^{-1} = \frac13\begin{pmatrix} 2 & 1 \\ 1 & -1\end{pmatrix}$, so

$$
A^k = S\Lambda^kS^{-1} = \frac{5^k}{3}\begin{pmatrix} 2 & 1 \\ 2 & 1 \end{pmatrix} + \frac{2^k}{3}\begin{pmatrix} 1 & -1 \\ -2 & 2 \end{pmatrix}.
$$

The two matrices are $\mathbf v_1\mathbf w_1^\top$ and $\mathbf v_2\mathbf w_2^\top$, where $\mathbf w_i^\top$ are the rows of $S^{-1}$.
At $k = 10$ this gives $\begin{pmatrix} 6510758 & 3254867 \\ 6509734 & 3255891\end{pmatrix}$, the same as ten
multiplications (the simulation checks it). Notice that the second term is already about
$(2/5)^{10} \approx 10^{-4}$ of the first. $A^{10}$ is almost exactly rank one.

### (b) Fibonacci in closed form

$F_{k+1} = F_k + F_{k-1}$ is a linear recursion on the pair $(F_{k+1}, F_k)$:

$$
\begin{pmatrix} F_{k+1} \\ F_k \end{pmatrix} = \begin{pmatrix} 1 & 1 \\ 1 & 0 \end{pmatrix}\begin{pmatrix} F_k \\ F_{k-1} \end{pmatrix}, \qquad
\begin{pmatrix} F_{k+1} \\ F_k \end{pmatrix} = M^k\begin{pmatrix} 1 \\ 0 \end{pmatrix}.
$$

$p_M(\lambda) = \lambda^2 - \lambda - 1$, with roots $\varphi = \frac{1 + \sqrt5}2 \approx 1.618$ and $\psi = \frac{1-\sqrt5}2 \approx -0.618$.
The eigenvector for $\lambda$ is $(\lambda, 1)$ (check: $M(\lambda, 1) = (\lambda + 1, \lambda) = (\lambda^2, \lambda)$, since $\lambda^2 = \lambda + 1$).
Expanding $(1, 0) = \frac{1}{\sqrt5}\big[(\varphi, 1) - (\psi, 1)\big]$ and applying $M^k$:

$$
F_k = \frac{\varphi^k - \psi^k}{\sqrt5} \qquad \text{(Binet's formula).}
$$

Since $|\psi| < 1$, $F_k$ is the nearest integer to $\varphi^k/\sqrt5$, and $F_{k+1}/F_k \to \varphi$
at rate $|\psi/\varphi|^k = \varphi^{-2k}$. For example $F_{30} = 832040$ and $F_{31}/F_{30} = 1.6180339887505$,
correct to eleven digits.

### (c) The hook: why the city settles

$P = \begin{pmatrix} 0.9 & 0.5 \\ 0.1 & 0.5\end{pmatrix}$ has columns summing to 1, so $\mathbf 1^\top P = \mathbf 1^\top$:
the row vector $\mathbf 1^\top$ is a *left* eigenvector with eigenvalue 1, so 1 is an eigenvalue of $P$ too
(Theorem 2: $P$ and $P^\top$ have the same characteristic polynomial). The trace is $1.4$, so the other
eigenvalue is $0.4$.

- $\lambda = 1$: $(P - I)\mathbf v = \mathbf 0$ is $-0.1v_1 + 0.5v_2 = 0$, so $\mathbf v = (5, 1)$, which rescaled to sum 1 is $\boldsymbol\pi = (5/6, 1/6)$.
- $\lambda = 0.4$: $\mathbf u = (1, -1)$.

Any start $\mathbf x_0$ with entries summing to 1 is $\boldsymbol\pi + c\,\mathbf u$ (the $\mathbf u$ component carries
zero total). Then $\mathbf x_k = \boldsymbol\pi + c\,(0.4)^k\mathbf u \to \boldsymbol\pi$. It settles because the
other eigenvalue is smaller than 1 in size, at rate $0.4^k$; it settles *at* $\boldsymbol\pi$ because that's the
eigenvector for 1. This is the whole theory of <Ref to="math/probability/markov-chains">Markov chains</Ref> in miniature.

### (d) A rotation in disguise

$M = \begin{pmatrix} 1 & -2 \\ 1 & 3 \end{pmatrix}$: $\operatorname{tr} = 4$, $\det = 5$, so $p_M(\lambda) = \lambda^2 - 4\lambda + 5$, with
discriminant $16 - 20 < 0$ and roots $\lambda = 2 \pm i$. The modulus is $|\lambda| = \sqrt5 = \sqrt{\det M}$ and the angle
is $\arctan(1/2) \approx 26.6°$. Theorem 7 says $M$ is similar to $\sqrt5$ times a rotation by $26.6°$, so each
application turns vectors by that angle on average and stretches them by $\sqrt5$ on average. No real vector stays on its line.

### (e) A defective matrix

$J = \begin{pmatrix} 2 & 1 \\ 0 & 2\end{pmatrix}$: $p_J(\lambda) = (\lambda - 2)^2$, so $\lambda = 2$ has algebraic multiplicity 2.
But $J - 2I = \begin{pmatrix} 0 & 1 \\ 0 & 0 \end{pmatrix}$ has rank 1, so $E_2$ is the line through $(1, 0)$:
geometric multiplicity 1. There's no second eigenvector, so no eigenbasis, and $J$ is not diagonalisable.
Writing $J = 2I + N$ with $N^2 = 0$ and using the binomial theorem (valid since $2I$ and $N$ commute):

$$
J^k = (2I + N)^k = 2^kI + k\,2^{k-1}N = \begin{pmatrix} 2^k & k\,2^{k-1} \\ 0 & 2^k\end{pmatrix}.
$$

The factor $k$ is the fingerprint of a missing eigenvector.

## 5. Faded example

$C = \begin{pmatrix} 5 & -2 \\ 1 & 2 \end{pmatrix}$. Fill in the blanks.

1. $\operatorname{tr} C = \underline{\quad}$, $\det C = \underline{\quad}$, so $p_C(\lambda) = \lambda^2 - \underline{\quad}\lambda + \underline{\quad}$.
2. The eigenvalues are $\lambda_1 = \underline{\quad}$ and $\lambda_2 = \underline{\quad}$.
3. $C - \lambda_1 I = \underline{\quad}$, so $\mathbf v_1 = \underline{\quad}$. Similarly $\mathbf v_2 = \underline{\quad}$.
4. $C^k\mathbf x$ for $\mathbf x = (3, 2)$: write $\mathbf x = \mathbf v_1 + \mathbf v_2$, so $C^k\mathbf x = \underline{\quad}$.

<details><summary>Check</summary>

1. $7$, $10 + 2 = 12$, $\lambda^2 - 7\lambda + 12$. 2. $4$ and $3$.
3. $C - 4I = \begin{pmatrix} 1 & -2 \\ 1 & -2\end{pmatrix}$, so $\mathbf v_1 = (2, 1)$; $C - 3I = \begin{pmatrix} 2 & -2 \\ 1 & -1 \end{pmatrix}$, so $\mathbf v_2 = (1, 1)$.
4. $(3, 2) = (2, 1) + (1, 1)$, so $C^k\mathbf x = 4^k(2, 1) + 3^k(1, 1)$. At $k = 1$: $(8 + 3, 4 + 3) = (11, 7) = C(3, 2)$ ✓.
</details>

## 6. Quick checks

1. Can $\mathbf 0$ be an eigenvector? Can $0$ be an eigenvalue?
2. If $A\mathbf v = \lambda\mathbf v$ and $A$ is invertible, what is $A^{-1}\mathbf v$?
3. What are the eigenvalues of an upper triangular matrix?
4. $A$ is $2\times 2$ with $\operatorname{tr}A = 0$ and $\det A = 1$. What are its eigenvalues, and what does $A$ do geometrically?

<details><summary>Answers</summary>

1. No: eigenvectors are nonzero by definition. Yes: $\lambda = 0$ means $A\mathbf v = \mathbf 0$ for some $\mathbf v \ne \mathbf 0$, i.e. $A$ is singular.
2. $\lambda^{-1}\mathbf v$ (apply $A^{-1}$ to $A\mathbf v = \lambda\mathbf v$; note $\lambda \ne 0$ since $A$ is invertible).
3. Its diagonal entries: $\det(\lambda I - T)$ is the product of $(\lambda - t_{ii})$, because the determinant of a triangular matrix is the product of its diagonal.
4. $\lambda^2 + 1 = 0$, so $\lambda = \pm i$, modulus 1, angle $90°$. $A$ is similar to a quarter turn, and $A^2 = -I$ (Cayley–Hamilton, Theorem 9).
</details>

## 7. Theory

**Theorem 1 (the characteristic polynomial).** $p_A(\lambda) = \det(\lambda I - A)$ is a polynomial of degree $n$ with
leading coefficient 1, and

$$
p_A(\lambda) = \lambda^n - (\operatorname{tr}A)\,\lambda^{n-1} + \dots + (-1)^n\det A .
$$

If $\lambda_1, \dots, \lambda_n$ are its roots in $\mathbb C$, listed with algebraic multiplicity, then
$\sum_i \lambda_i = \operatorname{tr}A$ and $\prod_i\lambda_i = \det A$.

*Proof.* Expand $\det(\lambda I - A)$ as the sum over permutations $\sigma$ of $\operatorname{sgn}(\sigma)\prod_i(\lambda I - A)_{i\sigma(i)}$.
Each factor is either $\lambda - a_{ii}$ (if $\sigma(i) = i$) or $-a_{i\sigma(i)}$, so each term is a polynomial of degree equal to the number of fixed
points of $\sigma$. Only the identity has $n$ fixed points, and no permutation has exactly $n - 1$. So the $\lambda^n$ and
$\lambda^{n-1}$ coefficients come from $\prod_i(\lambda - a_{ii})$ alone: they are $1$ and $-\sum_i a_{ii}$.
The constant term is $p_A(0) = \det(-A) = (-1)^n\det A$. By the fundamental theorem of algebra, $p_A(\lambda) = \prod_i (\lambda - \lambda_i)$
over $\mathbb C$. Expanding the product, the $\lambda^{n-1}$ coefficient is $-\sum_i\lambda_i$ and the constant is $(-1)^n\prod_i\lambda_i$. Compare. ∎

So an $n\times n$ matrix has exactly $n$ eigenvalues in $\mathbb C$, counted with multiplicity, and at most $n$ distinct ones.

**Theorem 2 (similar matrices share eigenvalues).** If $B = T^{-1}AT$ then $p_B = p_A$. Also $p_{A^\top} = p_A$.

*Proof.* $\det(\lambda I - T^{-1}AT) = \det\big(T^{-1}(\lambda I - A)T\big) = \det(T)^{-1}\det(\lambda I - A)\det(T)$.
And $\det(\lambda I - A^\top) = \det\big((\lambda I - A)^\top\big) = \det(\lambda I - A)$. ∎

Eigenvalues are therefore properties of the *linear map*, not of the basis it's written in. Trace and
determinant are too, by Theorem 1. The eigenvectors move: if $A\mathbf v = \lambda\mathbf v$ then $B(T^{-1}\mathbf v) = \lambda T^{-1}\mathbf v$.

**Theorem 3 (distinct eigenvalues give independent eigenvectors).** If $\mathbf v_1, \dots, \mathbf v_k$ are eigenvectors
for distinct eigenvalues $\lambda_1, \dots, \lambda_k$, they are linearly independent.

*Proof.* Suppose not, and let $m$ be the smallest number such that $\mathbf v_1,\dots,\mathbf v_m$ are dependent. Then
$\mathbf v_m = \sum_{i<m} c_i\mathbf v_i$ (by minimality the first $m - 1$ are independent, so the dependence must involve $\mathbf v_m$).
Apply $A - \lambda_m I$, which sends $\mathbf v_i$ to $(\lambda_i - \lambda_m)\mathbf v_i$:

$$
\mathbf 0 = \sum_{i<m} c_i(\lambda_i - \lambda_m)\mathbf v_i .
$$

The $\mathbf v_i$ for $i < m$ are independent, so every $c_i(\lambda_i - \lambda_m) = 0$, and since $\lambda_i \ne \lambda_m$, every $c_i = 0$.
Then $\mathbf v_m = \mathbf 0$, which an eigenvector is not. ∎

**Corollary 4.** An $n\times n$ matrix with $n$ distinct eigenvalues is diagonalisable.

**Theorem 5 (when diagonalisation works).** For each eigenvalue, $1 \le \text{geometric multiplicity} \le \text{algebraic multiplicity}$.
$A$ is diagonalisable over $\mathbb C$ iff the two multiplicities are equal for every eigenvalue.

*Proof.* Let $\mu$ be an eigenvalue with geometric multiplicity $g$, and pick a basis $\mathbf v_1, \dots, \mathbf v_g$ of $E_\mu$.
Extend it to a basis of $\mathbb C^n$ and let $T$ have these as columns. In this basis the first $g$ columns of $T^{-1}AT$ are
$\mu\mathbf e_1, \dots, \mu\mathbf e_g$, so

$$
T^{-1}AT = \begin{pmatrix} \mu I_g & B \\ 0 & D \end{pmatrix}, \qquad p_A(\lambda) = (\lambda - \mu)^g\,p_D(\lambda)
$$

by Theorem 2 and the block-triangular determinant. So $\mu$ is a root of multiplicity at least $g$.
For the second claim: the eigenspaces of distinct eigenvalues together are independent (the proof of Theorem 3 works with
"nonzero vectors from distinct eigenspaces"), so the union of bases of all eigenspaces is independent, with $\sum g_\mu$ vectors.
This is $n$, an eigenbasis, iff $\sum g_\mu = n = \sum a_\mu$, iff $g_\mu = a_\mu$ for every $\mu$ (since each $g_\mu \le a_\mu$). ∎

**Theorem 6 (power iteration).** Let $A$ be diagonalisable with eigenvalues ordered $|\lambda_1| > |\lambda_2| \ge \dots \ge |\lambda_n|$
and eigenvectors $\mathbf v_i$. If $\mathbf x_0 = \sum_i c_i\mathbf v_i$ with $c_1 \ne 0$, then

$$
\frac{A^k\mathbf x_0}{c_1\lambda_1^k} = \mathbf v_1 + \sum_{i\ge2}\frac{c_i}{c_1}\Big(\frac{\lambda_i}{\lambda_1}\Big)^k\mathbf v_i = \mathbf v_1 + O\big(|\lambda_2/\lambda_1|^k\big).
$$

So the direction of $A^k\mathbf x_0$ converges to that of $\mathbf v_1$, linearly with ratio $|\lambda_2/\lambda_1|$.

*Proof.* $A^k\mathbf v_i = \lambda_i^k\mathbf v_i$; divide by $c_1\lambda_1^k$ and bound each term by $|c_i/c_1|\,\lVert\mathbf v_i\rVert\,|\lambda_2/\lambda_1|^k$. ∎

The algorithm normalises at each step, $\mathbf x_{k+1} = A\mathbf x_k/\lVert A\mathbf x_k\rVert$, which changes only the length.
The estimate $\mathbf x_k^\top A\mathbf x_k$ (the Rayleigh quotient) converges to $\lambda_1$, at rate $|\lambda_2/\lambda_1|^{2k}$
when $A$ is symmetric (<a href="/math/linalg/spectral-theorem/">spectral theorem</a>). In the tour's example,
$|\lambda_2/\lambda_1| = 0.4$, so each step gains about $0.4$ decimal digits, and the angle to $\mathbf v_1$ falls from
$0.32$ rad to $4.9\times10^{-4}$ in eight steps. A random start has $c_1 \ne 0$ with probability 1.

**Theorem 7 (complex eigenvalues of real matrices).** If $A$ is real, its non-real eigenvalues come in conjugate pairs
$a \pm ib$, with conjugate eigenvectors $\mathbf u \pm i\mathbf w$. On the real plane spanned by $\mathbf u$ and $\mathbf w$,

$$
A\begin{pmatrix}\mathbf u & \mathbf w\end{pmatrix} = \begin{pmatrix}\mathbf u & \mathbf w\end{pmatrix}\begin{pmatrix} a & -b \\ b & a\end{pmatrix} = \begin{pmatrix}\mathbf u & \mathbf w\end{pmatrix}\, r\begin{pmatrix} \cos\theta & -\sin\theta \\ \sin\theta & \cos\theta\end{pmatrix},
$$

where $a + ib = re^{i\theta}$: in the basis $(\mathbf u, \mathbf w)$, $A$ is a rotation scaled by $r = |\lambda|$.

*Proof.* $p_A$ has real coefficients, so $\overline{p_A(\lambda)} = p_A(\bar\lambda)$, and conjugating $A\mathbf z = \lambda\mathbf z$
gives $A\bar{\mathbf z} = \bar\lambda\bar{\mathbf z}$. With $\mathbf z = \mathbf u + i\mathbf w$ and $\lambda = a - ib$ (either one of the pair), take real and imaginary parts of
$A(\mathbf u + i\mathbf w) = (a - ib)(\mathbf u + i\mathbf w)$: $A\mathbf u = a\mathbf u + b\mathbf w$ and $A\mathbf w = -b\mathbf u + a\mathbf w$.
These are the columns of the displayed product. $\mathbf u$ and $\mathbf w$ are independent, since if $\mathbf w = c\mathbf u$ then $\mathbf z = (1 + ic)\mathbf u$ would make $\mathbf u$ a real eigenvector with a non-real eigenvalue, impossible for a real matrix. ∎

**Theorem 8 (Gershgorin's discs).** Every eigenvalue of $A$ lies in at least one disc
$\{z : |z - a_{ii}| \le R_i\}$, where $R_i = \sum_{j\ne i}|a_{ij}|$.

*Proof.* Let $A\mathbf v = \lambda\mathbf v$ and pick $i$ with $|v_i| = \max_j|v_j| > 0$. Row $i$ says
$(\lambda - a_{ii})v_i = \sum_{j\ne i}a_{ij}v_j$, so $|\lambda - a_{ii}|\,|v_i| \le \sum_{j\ne i}|a_{ij}|\,|v_j| \le R_i|v_i|$. Divide by $|v_i|$. ∎

For $\begin{pmatrix} 10 & 1 & 0.5 \\ 0.2 & 4 & 0.3 \\ 1 & 1 & -2\end{pmatrix}$ the discs are centred at $10, 4, -2$ with radii $1.5, 0.5, 2$, and the
eigenvalues are $10.080, 4.005, -2.086$, one in each. A matrix that is *strictly diagonally dominant* ($|a_{ii}| > R_i$ for all $i$)
has no disc containing 0, so it is invertible.

**Theorem 9 (Cayley–Hamilton).** $p_A(A) = 0$.

*Proof for diagonalisable $A$.* $p_A(A) = S\,p_A(\Lambda)\,S^{-1}$, and $p_A(\Lambda)$ is diagonal with entries $p_A(\lambda_i) = 0$.
*In general:* matrices with distinct eigenvalues are dense (perturb the diagonal of a triangular form, below), they are
diagonalisable by Corollary 4, and both sides are continuous in the entries of $A$. ∎

### Going deeper: what replaces diagonalisation

**Schur form.** Every complex matrix is unitarily similar to an upper triangular one: $A = QTQ^*$ with $Q^*Q = I$ and the
eigenvalues on the diagonal of $T$. (Proof by induction: take one unit eigenvector, complete it to an orthonormal basis, and
recurse on the $(n-1)\times(n-1)$ block.) This always exists, is numerically stable, and is what eigenvalue software actually
computes (the QR algorithm). It's also the density argument used above: perturbing $T$'s diagonal makes the eigenvalues distinct.

**Jordan form.** Every complex matrix is similar to a block-diagonal matrix of *Jordan blocks* $J_m(\mu) = \mu I_m + N_m$, where $N_m$
has ones on the superdiagonal and $N_m^m = 0$. Each eigenvalue gets as many blocks as its geometric multiplicity, with sizes summing to
its algebraic multiplicity. As in example (e), $J_m(\mu)^k = \sum_{j<m}\binom kj\mu^{k-j}N_m^j$, so powers grow like $k^{m-1}|\mu|^k$.
The Jordan form is a superb theoretical tool and a terrible numerical one: it is discontinuous in the entries
($\begin{pmatrix} 0 & 1 \\ \varepsilon & 0\end{pmatrix}$ is diagonalisable for every $\varepsilon \ne 0$ and a Jordan block at $\varepsilon = 0$).

**Eigenvalues without determinants.** Axler proves that every operator on a nonzero finite-dimensional complex space has an
eigenvalue without ever mentioning $\det$. Take any $\mathbf v \ne \mathbf 0$. The $n + 1$ vectors $\mathbf v, A\mathbf v, \dots, A^n\mathbf v$ are dependent, so
$q(A)\mathbf v = \mathbf 0$ for some nonzero polynomial $q$. Factor $q(z) = c\prod_j(z - \mu_j)$ over $\mathbb C$. Then
$c\prod_j(A - \mu_jI)\mathbf v = \mathbf 0$, so some factor $A - \mu_jI$ is not injective, and $\mu_j$ is an eigenvalue.

**Sensitivity.** Eigenvalues of non-symmetric matrices can be wildly sensitive. The $n\times n$ Jordan block $J_n(0)$ with its
bottom-left entry changed to $\varepsilon$ has eigenvalues the $n$-th roots of $\varepsilon$, of size $\varepsilon^{1/n}$: for $n = 16$ and
$\varepsilon = 10^{-16}$, a perturbation at the level of rounding error moves the eigenvalues by $0.1$. Symmetric matrices don't have
this problem (Weyl's inequality, in <a href="/math/linalg/spectral-theorem/">the spectral theorem</a>).

## 8. Pitfalls

- **Row reducing $A$ to find its eigenvalues.** Elimination changes the eigenvalues. Only similarity $T^{-1}AT$ keeps them.
- **"Eigenvalues of $A + B$ are $\lambda_i + \mu_i$", or of $AB$ are $\lambda_i\mu_i$.** False in general: it needs a shared eigenbasis. (Trace adds and determinant multiplies, so the *sums* and *products* of all eigenvalues behave, but not the individual ones.)
- **Repeated eigenvalue means not diagonalisable.** $I$ has $\lambda = 1$ repeated $n$ times and is diagonal. What matters is the geometric multiplicity.
- **Real matrix, so real eigenvalues.** Rotations. Only symmetric matrices are guaranteed real eigenvalues.
- **Forgetting the eigenvector is a direction.** $(1, 1)$, $(-3, -3)$ and $(1/\sqrt2, 1/\sqrt2)$ are the same answer. Software returns unit vectors with an arbitrary sign.
- **Computing eigenvalues by finding roots of $p_A$.** Fine by hand for $n \le 3$. Numerically it is a famously bad idea (Wilkinson's polynomial: tiny changes to coefficients move the roots a lot). Libraries use the QR algorithm on the matrix itself.

## 9. Simulation

[`sims/eigenvectors.py`](/math/linalg/eigenvectors/sims/eigenvectors/) recomputes every number in this text:
the tour matrix's eigenpairs and $A^{10}$ three ways, Binet's formula against the Fibonacci sequence, power iteration's
angle shrinking by $0.4$ per step, the complex eigenvalues of the rotation-like examples, the Jordan block's $J^5$, the faded
example, the city's Markov chain, the Gershgorin discs, and trace and determinant against the eigenvalues of a random matrix.

## 12. Connections

- **← <Ref to="math/linalg/determinants">determinants</Ref>:** eigenvalues are the roots of $\det(\lambda I - A)$, and $\det A = \prod\lambda_i$.
- **← <Ref to="math/linalg/subspaces-and-rank">null spaces and rank</Ref>:** an eigenspace is $N(A - \lambda I)$, and the geometric multiplicity is $n - \operatorname{rank}(A - \lambda I)$.
- **→ <a href="/math/linalg/spectral-theorem/">the spectral theorem</a>:** for symmetric matrices everything in this chapter is as good as it can be: real eigenvalues, orthogonal eigenvectors, always diagonalisable.
- **→ <Ref to="math/probability/markov-chains">Markov chains</Ref>:** the stationary distribution is an eigenvector for $\lambda = 1$, and $|\lambda_2|$ sets the mixing time, as in example (c).
- **→ <Ref to="math/ode/odes-and-flows">ODEs and flows</Ref>:** $\mathbf x' = A\mathbf x$ is solved by $\mathbf x(t) = \sum_i c_ie^{\lambda_it}\mathbf v_i$; stability needs every $\operatorname{Re}\lambda_i < 0$, and complex $\lambda$ give spirals.
- **→ <a href="/math/linalg/eigen-svd-pca/">eigenvectors, SVD and PCA</a>:** the fast tour of where this is going.

## Further reading

- Strang, *Introduction to Linear Algebra*, §6.1–6.2: eigenvalues, diagonalisation and powers, with many examples.
- Axler, *Linear Algebra Done Right*, ch. 5 (free online): eigenvalues without determinants, and the cleanest proofs of Theorems 3 and 5.
- 3Blue1Brown, *Essence of linear algebra*, ch. 14: the picture of vectors that stay on their own line.
- Trefethen and Bau, *Numerical Linear Algebra*, Lectures 24–25: how eigenvalues are really computed, and why not from $p_A$.
