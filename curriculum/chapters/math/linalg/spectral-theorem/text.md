# The spectral theorem

The tour claimed that a symmetric matrix is nothing but a stretch along perpendicular axes, and
used it to draw ellipses, test for positive definiteness and read the second-derivative test.
This text proves the theorem in full, develops the four tests for positive definiteness and why
they agree, turns eigenvalues into optimisation problems (Rayleigh quotients and the min–max
theorem), and proves that the eigenvalues of a symmetric matrix are stable under perturbation,
which is false for general matrices.

Notation: $S$ is a real symmetric $n\times n$ matrix ($S^\top = S$). Its eigenvalues are listed in
decreasing order, $\lambda_1 \ge \lambda_2 \ge \dots \ge \lambda_n$, with orthonormal eigenvectors
$\mathbf q_1, \dots, \mathbf q_n$. For a complex vector, $\mathbf z^* = \bar{\mathbf z}^\top$ is the conjugate transpose.

## 1. Hook: which way does the bowl tilt?

The function

$$
f(x, y) = 5x^2 + 8xy + 5y^2
$$

is zero at the origin. Is the origin a minimum? Both squared terms have positive coefficients, but
the cross term can be negative, and at $(1, -1)$ it gives $5 - 8 + 5 = 2 > 0$. Is that the lowest
it gets on the unit circle? The slightly different $g = x^2 + 3xy + y^2$ gives $g(1, -1) = -1 < 0$:
not a minimum at all. Looking at coefficients doesn't settle it. What does is the eigenvalues of
the symmetric matrix that holds them: $9$ and $1$ for $f$ (a bowl), $2.5$ and $-0.5$ for $g$ (a saddle).
This chapter proves why.

## 2. Intuition: symmetry forbids shearing

Write any quadratic function of $\mathbf x$ as $\mathbf x^\top S\mathbf x$ with $S$ symmetric: the coefficient
of $x_ix_j$ is split evenly between $S_{ij}$ and $S_{ji}$. For $f$ above, $S = \begin{pmatrix} 5 & 4 \\ 4 & 5\end{pmatrix}$.

A general matrix mixes three effects: stretching, rotating and shearing. Rotation and shear
show up as *asymmetry*: a rotation matrix is antisymmetric plus a multiple of $I$, a shear has
an entry on one side of the diagonal and not the other. A symmetric matrix has none of that left.
What remains is a pure stretch, by different amounts along different perpendicular axes. Those
axes are the eigenvectors, and the stretch factors are the eigenvalues.

In those axes the quadratic function separates: $\mathbf x^\top S\mathbf x = \sum_i\lambda_i y_i^2$ with $y_i = \mathbf q_i^\top\mathbf x$.
Every question about the shape of $f$ becomes a question about the signs and sizes of $n$ numbers.

## 3. Definition

**Orthogonal matrix.** $Q \in \mathbb R^{n\times n}$ is *orthogonal* if $Q^\top Q = I$: its columns are orthonormal.
Then $Q^{-1} = Q^\top$, $\lVert Q\mathbf x\rVert = \lVert\mathbf x\rVert$, and $Q$ is a rotation or a reflection.

**Spectral decomposition.** A real symmetric $S$ has a factorisation

$$
S = Q\Lambda Q^\top = \sum_{i=1}^n \lambda_i\,\mathbf q_i\mathbf q_i^\top ,
$$

with $Q$ orthogonal (columns $\mathbf q_i$) and $\Lambda = \operatorname{diag}(\lambda_1, \dots, \lambda_n)$ real. The theorem is proved in §7.
Each $\mathbf q_i\mathbf q_i^\top$ is the orthogonal projection onto the line through $\mathbf q_i$ (<Ref to="math/linalg/least-squares-projection">projections</Ref>),
so the second form says *a symmetric matrix is a weighted sum of perpendicular projections*.

**Quadratic form.** $q(\mathbf x) = \mathbf x^\top S\mathbf x$.

**Definiteness.** $S$ is *positive definite* ($S \succ 0$) if $\mathbf x^\top S\mathbf x > 0$ for all $\mathbf x \ne \mathbf 0$, and
*positive semidefinite* ($S \succeq 0$) if $\mathbf x^\top S\mathbf x \ge 0$ for all $\mathbf x$. Negative (semi)definite
means $-S$ is positive (semi)definite. *Indefinite* means $q$ takes both signs.

**Rayleigh quotient.** $R_S(\mathbf x) = \dfrac{\mathbf x^\top S\mathbf x}{\mathbf x^\top\mathbf x}$ for $\mathbf x \ne \mathbf 0$. It depends only on the direction of $\mathbf x$.

## 4. Worked examples

### (a) A $2\times2$ decomposition, and a square root

$S = \begin{pmatrix} 2 & 1 \\ 1 & 2\end{pmatrix}$: trace 4, determinant 3, so $\lambda = 3, 1$.
For $\lambda = 3$: $S - 3I = \begin{pmatrix} -1 & 1 \\ 1 & -1\end{pmatrix}$, so $\mathbf q_1 = (1, 1)/\sqrt2$. For $\lambda = 1$: $\mathbf q_2 = (1, -1)/\sqrt2$.
They are perpendicular, as Theorem 2 promises. So

$$
S = 3\cdot\tfrac12\begin{pmatrix} 1 & 1 \\ 1 & 1\end{pmatrix} + 1\cdot\tfrac12\begin{pmatrix} 1 & -1 \\ -1 & 1\end{pmatrix}.
$$

Functions of $S$ act on the eigenvalues (Theorem 4). The square root is

$$
S^{1/2} = \sqrt3\cdot\tfrac12\begin{pmatrix} 1 & 1 \\ 1 & 1\end{pmatrix} + \tfrac12\begin{pmatrix} 1 & -1 \\ -1 & 1\end{pmatrix}
= \begin{pmatrix} \frac{\sqrt3 + 1}2 & \frac{\sqrt3 - 1}2 \\[2pt] \frac{\sqrt3 - 1}2 & \frac{\sqrt3 + 1}2\end{pmatrix} \approx \begin{pmatrix} 1.366 & 0.366 \\ 0.366 & 1.366\end{pmatrix},
$$

and squaring it gives $S$ back (the simulation checks).

### (b) The tour's ellipse

$5x^2 + 8xy + 5y^2 = 1$ has $S = \begin{pmatrix} 5 & 4 \\ 4 & 5\end{pmatrix}$, with $\lambda = 9$ along $(1, 1)/\sqrt2$ and $\lambda = 1$ along $(1, -1)/\sqrt2$.
In coordinates $u = (x + y)/\sqrt2$, $v = (x - y)/\sqrt2$ the curve is $9u^2 + v^2 = 1$: an ellipse with semi-axis $1/3$ along
the diagonal $(1, 1)$ and $1$ along $(1, -1)$. Check: $(x, y) = (1, -1)/\sqrt2$ gives $5/2 - 4 + 5/2 = 1$ ✓, and
$(x, y) = (1, 1)/(3\sqrt2)$ gives $(5 + 8 + 5)/18 = 1$ ✓. The bigger eigenvalue gives the *shorter* axis, because the
function climbs faster in that direction.

### (c) The second-difference matrix

$$
K = \begin{pmatrix} 2 & -1 & 0 \\ -1 & 2 & -1 \\ 0 & -1 & 2\end{pmatrix}
$$

is $-\frac{d^2}{dx^2}$ on a grid with zero ends: it's the matrix of a vibrating string, a heat equation, a graph Laplacian.
Its eigenvalues are $2 - 2\cos\frac{k\pi}{4}$ for $k = 1, 2, 3$, that is $2 - \sqrt2,\ 2,\ 2 + \sqrt2 \approx 0.586, 2, 3.414$,
with eigenvectors $\big(\sin\frac{k\pi}4, \sin\frac{2k\pi}4, \sin\frac{3k\pi}4\big)$: $(1, \sqrt2, 1)$, $(1, 0, -1)$, $(1, -\sqrt2, 1)$, up to scale.
Discrete sine waves, perpendicular to each other.

Is $K$ positive definite? Four ways to see yes:

1. **Eigenvalues:** all three are positive.
2. **Pivots:** elimination gives $2$, then $2 - \frac12 = \frac32$, then $2 - \frac{1}{3/2} = \frac43$. All positive, and their product $4$ is $\det K$.
3. **Leading minors:** $2$, $\det\begin{pmatrix} 2 & -1 \\ -1 & 2\end{pmatrix} = 3$, $\det K = 4$. All positive.
4. **As $A^\top A$:** $\mathbf x^\top K\mathbf x = x_1^2 + (x_1 - x_2)^2 + (x_2 - x_3)^2 + x_3^2$, a sum of squares that is zero only at $\mathbf x = \mathbf 0$.

The Rayleigh quotient at the guess $(1, 1, 1)$: $K\mathbf x = (1, 0, 1)$, so $\mathbf x^\top K\mathbf x = 2$ and $\mathbf x^\top\mathbf x = 3$, so $R = 2/3 \approx 0.667$, an upper bound on $\lambda_{\min} = 0.586$ (Theorem 6).
The better guess $(1, \sqrt2, 1)$ gives exactly $0.586$: it is the eigenvector.

### (d) A saddle

$g(x, y) = x^2 + 3xy + y^2$ has $S = \begin{pmatrix} 1 & 1.5 \\ 1.5 & 1\end{pmatrix}$ with eigenvalues $2.5$ (along $(1, 1)$) and $-0.5$ (along $(1, -1)$).
Indefinite: $g$ rises along one diagonal and falls along the other. (The Hessian of $g$ is $2S$, with eigenvalues $5$ and $-1$, as in the tour.)

## 5. Faded example

$S = \begin{pmatrix} 6 & 2 \\ 2 & 3 \end{pmatrix}$.

1. $\operatorname{tr}S = \underline{\quad}$, $\det S = \underline{\quad}$, so $\lambda_1 = \underline{\quad}$, $\lambda_2 = \underline{\quad}$.
2. $S - \lambda_1I = \underline{\quad}$, so $\mathbf q_1 = \underline{\quad}/\sqrt5$, and then $\mathbf q_2 = \underline{\quad}/\sqrt5$ without solving anything. Why?
3. $S = \lambda_1\mathbf q_1\mathbf q_1^\top + \lambda_2\mathbf q_2\mathbf q_2^\top = \underline{\quad}$.
4. The level set $\mathbf x^\top S\mathbf x = 14$ is an ellipse with semi-axes $\underline{\quad}$ along $\mathbf q_1$ and $\underline{\quad}$ along $\mathbf q_2$.

<details><summary>Check</summary>

1. $9$, $14$, so $7$ and $2$. 2. $\begin{pmatrix} -1 & 2 \\ 2 & -4\end{pmatrix}$, so $\mathbf q_1 = (2, 1)/\sqrt5$; in two dimensions $\mathbf q_2$ must be perpendicular, so $(1, -2)/\sqrt5$ (or its negative).
3. $\frac75\begin{pmatrix} 4 & 2 \\ 2 & 1\end{pmatrix} + \frac25\begin{pmatrix} 1 & -2 \\ -2 & 4\end{pmatrix} = \frac15\begin{pmatrix} 30 & 10 \\ 10 & 15\end{pmatrix} = S$ ✓.
4. $7y_1^2 + 2y_2^2 = 14$: semi-axes $\sqrt2$ along $\mathbf q_1$ and $\sqrt7$ along $\mathbf q_2$.
</details>

## 6. Quick checks

1. $Q$ is orthogonal. What are $Q^{-1}$ and $\det Q$?
2. If $S \succ 0$, what are the eigenvalues of $S^{-1}$, and is $S^{-1} \succ 0$?
3. Can a symmetric matrix with a negative diagonal entry be positive definite?
4. What is $\max_{\lVert\mathbf x\rVert = 1}\mathbf x^\top S\mathbf x$, and where is it attained?

<details><summary>Answers</summary>

1. $Q^{-1} = Q^\top$, and $\det Q = \pm1$ since $\det(Q^\top Q) = (\det Q)^2 = 1$.
2. $1/\lambda_i > 0$, with the same eigenvectors, so yes.
3. No: $\mathbf e_i^\top S\mathbf e_i = s_{ii} < 0$. Every diagonal entry of a positive definite matrix is positive.
4. $\lambda_1$, at $\pm\mathbf q_1$ (and anywhere in $E_{\lambda_1}$ if $\lambda_1$ is repeated).
</details>

## 7. Theory

**Theorem 1 (real eigenvalues).** Every eigenvalue of a real symmetric matrix is real, and has a real eigenvector.

*Proof.* Let $S\mathbf z = \lambda\mathbf z$ with $\mathbf z \in \mathbb C^n$, $\mathbf z \ne \mathbf 0$. Then $\mathbf z^*S\mathbf z = \lambda\,\mathbf z^*\mathbf z = \lambda\lVert\mathbf z\rVert^2$.
The number $\mathbf z^*S\mathbf z$ is its own conjugate: $\overline{\mathbf z^*S\mathbf z} = \mathbf z^\top S\bar{\mathbf z} = (\mathbf z^\top S\bar{\mathbf z})^\top = \bar{\mathbf z}^\top S^\top\mathbf z = \mathbf z^*S\mathbf z$,
using that $S$ is real and $S^\top = S$. So it's real, and $\lambda = \mathbf z^*S\mathbf z/\lVert\mathbf z\rVert^2$ is real. Then $S - \lambda I$ is a real singular
matrix, so it has a real null vector. ∎

**Theorem 2 (orthogonal eigenvectors).** Eigenvectors of $S$ for distinct eigenvalues are orthogonal.

*Proof.* $\lambda_1\,\mathbf x_1^\top\mathbf x_2 = (S\mathbf x_1)^\top\mathbf x_2 = \mathbf x_1^\top S^\top\mathbf x_2 = \mathbf x_1^\top S\mathbf x_2 = \lambda_2\,\mathbf x_1^\top\mathbf x_2$, so $(\lambda_1 - \lambda_2)\,\mathbf x_1^\top\mathbf x_2 = 0$. ∎

**Theorem 3 (the spectral theorem).** Every real symmetric $S$ has an orthonormal basis of real eigenvectors: $S = Q\Lambda Q^\top$ with $Q$ orthogonal and $\Lambda$ real diagonal.

*Proof.* Induction on $n$. For $n = 1$ there is nothing to prove. For $n > 1$, Theorem 1 gives a real eigenvalue $\lambda_1$ and a
real unit eigenvector $\mathbf q_1$. Let $W = \mathbf q_1^\perp$, an $(n-1)$-dimensional subspace. It is *invariant*: if $\mathbf y \in W$, then
$\mathbf q_1^\top S\mathbf y = (S\mathbf q_1)^\top\mathbf y = \lambda_1\mathbf q_1^\top\mathbf y = 0$, so $S\mathbf y \in W$. Pick any orthonormal basis of $W$ as the
columns of $P \in \mathbb R^{n\times(n-1)}$. Then $S' = P^\top SP$ is symmetric and $(n-1)\times(n-1)$, so by induction $S' = Q'\Lambda'Q'^\top$.
The columns of $PQ'$ are orthonormal, lie in $W$, and are eigenvectors of $S$: $SPQ' = PP^\top SPQ' = PS'Q' = PQ'\Lambda'$, where
$SP = PP^\top SP$ because $S$ maps $W$ into $W$ and $PP^\top$ is the projection onto $W$. Together with $\mathbf q_1$ they form
an orthonormal eigenbasis of $\mathbb R^n$. ∎

Note what the proof did *not* need: distinct eigenvalues. Repeated eigenvalues are fine; their eigenspace has full dimension
(geometric = algebraic multiplicity, so no Jordan blocks, compare <Ref to="math/linalg/eigenvectors#defective">defective matrices</Ref>),
and any orthonormal basis of it will do. That's the one non-uniqueness in $Q$: eigenvectors for a repeated eigenvalue can be rotated within their eigenspace, and every $\mathbf q_i$ can be negated.

**Theorem 4 (functions of a symmetric matrix).** For any function $f$ defined on the eigenvalues, define
$f(S) = Qf(\Lambda)Q^\top = \sum_i f(\lambda_i)\mathbf q_i\mathbf q_i^\top$. This agrees with the usual meaning for polynomials,
inverses and power series, and in particular:
$S^k = Q\Lambda^kQ^\top$; $S^{-1} = Q\Lambda^{-1}Q^\top$ if no $\lambda_i = 0$; $e^{S} = Qe^{\Lambda}Q^\top$; and if $S \succeq 0$ it has a unique
positive semidefinite square root $S^{1/2} = Q\Lambda^{1/2}Q^\top$.

*Proof sketch.* $S^k = Q\Lambda Q^\top Q\Lambda Q^\top\cdots = Q\Lambda^kQ^\top$ because $Q^\top Q = I$; linear combinations and limits pass through.
$S^{1/2}$ squares to $S$ and is PSD by construction. Uniqueness: if $R \succeq 0$ and $R^2 = S$, then $R$ preserves each
eigenspace of $S$ (it commutes with $S = R^2$), and on $E_\lambda$ it is a PSD matrix squaring to $\lambda I$, which must be $\sqrt\lambda I$. ∎

**Theorem 5 (positive definiteness).** For real symmetric $S$, the following are equivalent:

1. $\mathbf x^\top S\mathbf x > 0$ for all $\mathbf x \ne \mathbf 0$;
2. every eigenvalue of $S$ is positive;
3. $S = A^\top A$ for some $A$ with independent columns;
4. $S = LL^\top$ with $L$ lower triangular with positive diagonal (Cholesky); equivalently, elimination without row swaps gives positive pivots;
5. every leading principal minor $\det S_{[1..k]}$ is positive (Sylvester's criterion).

*Proof.* (1)⇒(2): $\lambda_i = \mathbf q_i^\top S\mathbf q_i > 0$. (2)⇒(1): $\mathbf x^\top S\mathbf x = \sum\lambda_iy_i^2$ with $\mathbf y = Q^\top\mathbf x \ne \mathbf 0$.
(2)⇒(3): $A = \Lambda^{1/2}Q^\top$ (square, invertible). (3)⇒(1): $\mathbf x^\top A^\top A\mathbf x = \lVert A\mathbf x\rVert^2 > 0$ since $A\mathbf x \ne \mathbf 0$ for $\mathbf x \ne \mathbf 0$.
(4)⇒(3): take $A = L^\top$. (1)⇒(5): the leading block $S_k$ satisfies (1) on $\mathbb R^k$ (pad $\mathbf x$ with zeros), so its eigenvalues are positive by (1)⇒(2),
and $\det S_k$ is their product. (5)⇒(4): without row swaps, elimination's $k$-th pivot is $d_k = \det S_k/\det S_{k-1}$
(the leading block of $U$ in $S = LDL^\top$ is the elimination of $S_k$, and determinants of triangular blocks are products of diagonals),
so all pivots are positive and $S = LDL^\top = (LD^{1/2})(LD^{1/2})^\top$. ∎

For the semidefinite case replace $>$ by $\ge$ in (1) and (2), and allow dependent columns in (3). Sylvester's criterion does **not**
extend naively: $\begin{pmatrix} 0 & 0 \\ 0 & -1\end{pmatrix}$ has leading minors $0, 0$ but is not PSD. (The correct test uses *all* principal minors.)

**Theorem 6 (Rayleigh).** $\lambda_n \le R_S(\mathbf x) \le \lambda_1$ for every $\mathbf x \ne \mathbf 0$, with equality on the left iff $\mathbf x \in E_{\lambda_n}$ and on the right iff $\mathbf x \in E_{\lambda_1}$.

*Proof.* With $\mathbf y = Q^\top\mathbf x$, $\lVert\mathbf y\rVert = \lVert\mathbf x\rVert$ and $R_S(\mathbf x) = \sum_i\lambda_iy_i^2/\sum_iy_i^2$, a weighted average of the $\lambda_i$ with weights $y_i^2 \ge 0$.
It is at most $\lambda_1$, with equality iff all the weight sits on indices with $\lambda_i = \lambda_1$. ∎

So $\lambda_1 = \max_{\mathbf x\ne\mathbf 0} R_S(\mathbf x)$: the top eigenvalue solves an optimisation problem. Restricting to $\mathbf x \perp \mathbf q_1$
gives $\lambda_2$, and so on. The next theorem removes the need to know $\mathbf q_1$ first.

**Theorem 7 (Courant–Fischer min–max).** For each $k$,

$$
\lambda_k = \max_{\dim V = k}\ \min_{\mathbf x\in V,\ \mathbf x\ne\mathbf 0} R_S(\mathbf x) = \min_{\dim W = n - k + 1}\ \max_{\mathbf x\in W,\ \mathbf x\ne\mathbf 0} R_S(\mathbf x).
$$

*Proof of the first equality.* Take $V = \operatorname{span}(\mathbf q_1, \dots, \mathbf q_k)$: on $V$, $R_S$ is a weighted average of
$\lambda_1, \dots, \lambda_k$, so its minimum is $\lambda_k$. Hence the max over $V$ is at least $\lambda_k$. Conversely, let $V$ be any
$k$-dimensional subspace and $U = \operatorname{span}(\mathbf q_k, \dots, \mathbf q_n)$, of dimension $n - k + 1$. Since $k + (n - k + 1) > n$,
$V \cap U$ contains some $\mathbf x \ne \mathbf 0$, and on $U$, $R_S \le \lambda_k$. So $\min_V R_S \le \lambda_k$ for every $V$. The second equality
is the first applied to $-S$. ∎

**Corollary 8 (Weyl's inequality).** If $S$ and $E$ are symmetric, then $|\lambda_k(S + E) - \lambda_k(S)| \le \lVert E\rVert_2 = \max_i|\lambda_i(E)|$ for every $k$.

*Proof.* $R_{S+E}(\mathbf x) = R_S(\mathbf x) + R_E(\mathbf x)$ and $|R_E(\mathbf x)| \le \lVert E\rVert_2$ by Theorem 6. Each $\min$ and $\max$ in Theorem 7
therefore moves by at most $\lVert E\rVert_2$. ∎

This is the stability that general matrices lack: a symmetric perturbation of size $10^{-16}$ moves symmetric eigenvalues by at most
$10^{-16}$, while it can move the eigenvalues of a $16\times16$ Jordan block by $0.1$ (<a href="/math/linalg/eigenvectors/">eigenvectors</a>, Going deeper).
The simulation checks Weyl on a random $6\times6$: a perturbation of norm $0.0035$ moved the eigenvalues by at most $0.0020$.

**Theorem 9 (the second-derivative test).** Let $f: \mathbb R^n \to \mathbb R$ be twice continuously differentiable with $\nabla f(\mathbf x_0) = \mathbf 0$ and Hessian $H$ at $\mathbf x_0$.
If $H \succ 0$, $\mathbf x_0$ is a strict local minimum; if $H \prec 0$, a strict local maximum; if $H$ has eigenvalues of both signs, a saddle (neither).

*Proof sketch.* Taylor's theorem gives $f(\mathbf x_0 + \mathbf h) = f(\mathbf x_0) + \frac12\mathbf h^\top H\mathbf h + o(\lVert\mathbf h\rVert^2)$. If $H \succ 0$ then
$\frac12\mathbf h^\top H\mathbf h \ge \frac12\lambda_n\lVert\mathbf h\rVert^2$ with $\lambda_n > 0$ (Theorem 6), which beats the $o(\lVert\mathbf h\rVert^2)$ term for small $\mathbf h$.
If $\lambda_1 > 0 > \lambda_n$, move along $\mathbf q_1$ to go up and along $\mathbf q_n$ to go down. ∎
If $H$ is only semidefinite the test is silent: $x^4$ and $-x^4$ both have zero Hessian at 0. See <Ref to="math/calculus/jacobians-and-hessians">Jacobians and Hessians</Ref>.

### Going deeper

**Complex and normal matrices.** Over $\mathbb C$ the right notion is *Hermitian* ($H^* = H$): the same proofs give real eigenvalues and a
*unitary* eigenbasis, $H = U\Lambda U^*$. More generally a complex matrix is unitarily diagonalisable iff it is *normal*, $AA^* = A^*A$
(Schur's form $A = UTU^*$ with $T$ normal and triangular forces $T$ diagonal). Rotations are normal but not symmetric: their
eigenvectors are orthogonal *complex* vectors. Symmetric matrices are exactly the normal matrices with real eigenvalues.

**Simultaneous diagonalisation.** Two symmetric matrices share an orthonormal eigenbasis iff they commute. And for $S \succ 0$, any
symmetric $T$ can be diagonalised together with $S$ by a (non-orthogonal) congruence: with $S = LL^\top$, diagonalise $L^{-1}TL^{-\top}$.
This solves the *generalised* problem $T\mathbf x = \lambda S\mathbf x$, which is the Rayleigh quotient $\mathbf x^\top T\mathbf x/\mathbf x^\top S\mathbf x$, and is how
Fisher's linear discriminant and the normal modes of coupled oscillators are found.

**Infinite dimensions.** The spectral theorem for *compact self-adjoint operators* on a Hilbert space says the same thing with a countable
orthonormal eigenbasis and eigenvalues accumulating only at 0. It is the theorem behind Fourier series (eigenfunctions of $-d^2/dx^2$,
the continuum limit of example (c)), Mercer's theorem for kernels, and the Karhunen–Loève expansion of a random process.

**Interlacing.** Deleting the last row and column of $S$ gives eigenvalues $\mu_1 \ge \dots \ge \mu_{n-1}$ with
$\lambda_1 \ge \mu_1 \ge \lambda_2 \ge \mu_2 \ge \dots \ge \mu_{n-1} \ge \lambda_n$ (Cauchy interlacing, a short consequence of Theorem 7).

## 8. Pitfalls

- **Positive entries means positive definite.** $\begin{pmatrix} 1 & 2 \\ 2 & 1\end{pmatrix}$ has all positive entries and an eigenvalue $-1$. Conversely $K$ in example (c) has negative entries and is positive definite.
- **Testing definiteness with only the diagonal.** Positive diagonal is necessary, not sufficient.
- **Applying the theorem to non-symmetric matrices.** $\begin{pmatrix} 3 & 1 \\ 0 & 1\end{pmatrix}$ has real eigenvalues $3$ and $1$, but its eigenvectors $(1, 0)$ and $(1, -2)$ are not perpendicular (the cosine of the angle between them is $0.447$).
- **Symmetrising a quadratic form wrongly.** $x^2 + 3xy + y^2$ has matrix $\begin{pmatrix} 1 & 1.5 \\ 1.5 & 1\end{pmatrix}$, not $\begin{pmatrix} 1 & 3 \\ 0 & 1\end{pmatrix}$ or $\begin{pmatrix} 1 & 3 \\ 3 & 1\end{pmatrix}$. The latter doubles the cross term.
- **Big eigenvalue, big axis.** For the level set $\mathbf x^\top S\mathbf x = 1$ it's the opposite: semi-axes are $1/\sqrt{\lambda_i}$. For the image of the unit circle under $S$ (an ellipse with semi-axes $|\lambda_i|$) it's the same. Know which ellipse you're looking at.
- **Sylvester for semidefiniteness.** Leading minors $\ge 0$ does not imply PSD.

## 9. Simulation

[`sims/spectral.py`](/math/linalg/spectral-theorem/sims/spectral/) computes the decompositions and square root of example (a), the
ellipse's axes in (b), all four positive-definiteness tests for $K$ in (c) including its sine eigenvectors and Cholesky factor,
the Rayleigh quotient of $K$ over 100,000 random directions (it stays inside $[0.586, 3.414]$), Weyl's inequality on a random
matrix, the saddle and the Hessian test, and the non-symmetric counterexample.

## 12. Connections

- **← <Ref to="math/linalg/eigenvectors">eigenvectors</Ref>:** the theorem is the best case of diagonalisation; Theorem 3 rules out the defective case for symmetric matrices.
- **← <Ref to="math/linalg/least-squares-projection">projections</Ref>:** $\mathbf q_i\mathbf q_i^\top$ is a projection, and $S$ is a weighted sum of them.
- **→ <a href="/math/linalg/svd/">the SVD</a>:** apply Theorem 3 to $A^\top A$ to factor any matrix.
- **→ <a href="/math/linalg/pca/">PCA</a>:** the top principal direction maximises a Rayleigh quotient of the covariance.
- **→ <Ref to="math/calculus/jacobians-and-hessians">Jacobians and Hessians</Ref>:** Theorem 9 classifies critical points by the Hessian's eigenvalues.
- **→ <Ref to="ml/classical/gaussian-processes">Gaussian processes</Ref>:** covariance matrices and kernel matrices are positive semidefinite, which is exactly what makes them valid; sampling uses their Cholesky factor.
- **→ <a href="/math/linalg/conditioning-and-norms/">norms and conditioning</a>:** for symmetric $S$, $\lVert S\rVert_2 = \max|\lambda_i|$ and $\kappa(S) = |\lambda|_{\max}/|\lambda|_{\min}$.

## Further reading

- Strang, *Introduction to Linear Algebra*, §6.4–6.5: symmetric and positive definite matrices, with the four tests.
- Axler, *Linear Algebra Done Right*, ch. 7: the real and complex spectral theorems, proved without coordinates.
- Horn and Johnson, *Matrix Analysis*, ch. 4: Rayleigh quotients, Courant–Fischer, Weyl and interlacing, the definitive treatment.
- Strang, MIT 18.06 Lectures 25 and 27: symmetric matrices, positive definiteness and minima, lectured.
