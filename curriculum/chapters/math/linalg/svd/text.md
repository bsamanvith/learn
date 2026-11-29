# The singular value decomposition

The tour watched a matrix turn a circle into an ellipse in three moves, and claimed that every
matrix works this way. This text proves the SVD exists for every real matrix, reads off rank,
norms and the four fundamental subspaces from it, proves the Eckart–Young theorem in both the
spectral and Frobenius norms, builds the pseudo-inverse and proves it gives the minimum-norm
least-squares solution, and ends with how the SVD is computed, including the randomised
algorithms used on matrices too big to fit in memory.

Notation: $A \in \mathbb R^{m\times n}$ has rank $r$. $\lVert\cdot\rVert$ is the Euclidean norm on vectors,
$\lVert A\rVert_2 = \max_{\lVert\mathbf x\rVert = 1}\lVert A\mathbf x\rVert$ is the spectral (operator) norm, and
$\lVert A\rVert_F = \big(\sum_{ij}a_{ij}^2\big)^{1/2} = \sqrt{\operatorname{tr}(A^\top A)}$ is the Frobenius norm.

## 1. Hook: a ratings table with a secret

Five people rate four films from 1 to 5:

| | Alien | Arrival | Notting Hill | Love Actually |
|---|---|---|---|---|
| Ana | 5 | 5 | 1 | 1 |
| Ben | 4 | 5 | 2 | 1 |
| Cho | 1 | 2 | 5 | 4 |
| Dev | 2 | 1 | 4 | 5 |
| Eve | 5 | 4 | 1 | 2 |

Twenty numbers, but they don't feel like twenty independent facts. There seem to be two kinds of
person and two kinds of film, and each rating is roughly "how much this person likes this kind,
times how much this film is that kind". Is there a precise version of "roughly two things are
going on", a way to find the two things, and a measure of how much is left over? The SVD gives
all three. This table's singular values are about $13.6$, $6.9$, $2.0$ and $0$: two big, one small, one
exactly zero. Keeping two terms reproduces every rating to within $0.5$ (worked example (d)).

## 2. Intuition: perpendicular in, perpendicular out

A matrix maps the unit sphere in $\mathbb R^n$ to an ellipsoid (possibly flattened) in $\mathbb R^m$. An
ellipsoid has perpendicular principal axes. The SVD names them: the semi-axes are $\sigma_i\mathbf u_i$,
and the unit vectors $\mathbf v_i$ that land on them are themselves perpendicular. In the bases
$\{\mathbf v_i\}$ (inputs) and $\{\mathbf u_i\}$ (outputs), $A$ is diagonal: it sends the $i$-th input axis to
the $i$-th output axis, stretched by $\sigma_i$.

Eigenvectors try to do this with *one* basis for both input and output, and that's why they can
fail: a rotation has no direction it maps to itself. The SVD uses *two* bases, one on each side,
and that extra freedom is exactly enough to make it always work, for any shape of matrix.

The cost is that the SVD says nothing about *powers*: $A^2 = U\Sigma V^\top U\Sigma V^\top$ doesn't simplify,
because $V^\top U \ne I$. Eigenvalues are for maps from a space to itself (dynamics). Singular values
are for maps between spaces (data, measurements, layers of a network).

## 3. Definition

**SVD.** A factorisation $A = U\Sigma V^\top$ with $U \in \mathbb R^{m\times m}$ and $V \in \mathbb R^{n\times n}$ orthogonal and
$\Sigma \in \mathbb R^{m\times n}$ zero except for $\Sigma_{ii} = \sigma_i$, with $\sigma_1 \ge \sigma_2 \ge \dots \ge \sigma_{\min(m,n)} \ge 0$.

- The $\sigma_i$ are the **singular values**; exactly $r$ of them are positive (Theorem 2).
- The columns $\mathbf v_i$ of $V$ are the **right singular vectors**, the columns $\mathbf u_i$ of $U$ the **left singular vectors**.
- Column by column, $A\mathbf v_i = \sigma_i\mathbf u_i$ and $A^\top\mathbf u_i = \sigma_i\mathbf v_i$.

**Reduced SVD and outer-product form.** Dropping the zero singular values,

$$
A = U_r\Sigma_rV_r^\top = \sum_{i=1}^r \sigma_i\,\mathbf u_i\mathbf v_i^\top ,
$$

with $U_r \in \mathbb R^{m\times r}$ and $V_r \in \mathbb R^{n\times r}$ having orthonormal columns and $\Sigma_r = \operatorname{diag}(\sigma_1, \dots, \sigma_r)$.
Each $\sigma_i\mathbf u_i\mathbf v_i^\top$ is a rank-one matrix, so the SVD writes $A$ as a sum of $r$ rank-one pieces in
decreasing order of importance.

**Truncation.** $A_k = \sum_{i\le k}\sigma_i\mathbf u_i\mathbf v_i^\top$ for $k \le r$.

**Pseudo-inverse.** $A^+ = V_r\Sigma_r^{-1}U_r^\top = \sum_{i\le r}\sigma_i^{-1}\mathbf v_i\mathbf u_i^\top \in \mathbb R^{n\times m}$.

## 4. Worked examples

### (a) The tour's matrix

$A = \begin{pmatrix} 3 & 0 \\ 4 & 5\end{pmatrix}$, so $A^\top A = \begin{pmatrix} 25 & 20 \\ 20 & 25\end{pmatrix}$ with eigenvalues $45$ and $5$ and eigenvectors
$\mathbf v_1 = \frac{1}{\sqrt2}(1, 1)$, $\mathbf v_2 = \frac1{\sqrt2}(-1, 1)$. Hence $\sigma_1 = \sqrt{45} = 3\sqrt5 \approx 6.708$, $\sigma_2 = \sqrt5 \approx 2.236$, and

$$
\mathbf u_1 = \frac{A\mathbf v_1}{\sigma_1} = \frac{(3, 9)/\sqrt2}{3\sqrt5} = \frac{(1, 3)}{\sqrt{10}}, \qquad
\mathbf u_2 = \frac{A\mathbf v_2}{\sigma_2} = \frac{(-3, 1)/\sqrt2}{\sqrt5} = \frac{(-3, 1)}{\sqrt{10}} .
$$

Checks: $\mathbf u_1\cdot\mathbf u_2 = (-3 + 3)/10 = 0$ ✓; $\sigma_1\sigma_2 = 15 = |\det A|$ ✓;
$\lVert A\rVert_F^2 = 9 + 16 + 25 = 50 = 45 + 5$ ✓. The best rank-one approximation is

$$
A_1 = \sigma_1\mathbf u_1\mathbf v_1^\top = 3\sqrt5\cdot\frac{1}{\sqrt{20}}\begin{pmatrix} 1 & 1 \\ 3 & 3\end{pmatrix} = \begin{pmatrix} 1.5 & 1.5 \\ 4.5 & 4.5\end{pmatrix},
$$

with $\lVert A - A_1\rVert_2 = \sigma_2 = \sqrt5$ and $\lVert A - A_1\rVert_F = \sqrt5$ too (only one term left over).

### (b) A rank-one rectangle, and its four subspaces

$B = \begin{pmatrix} 2 & 2 \\ 1 & 1 \\ 2 & 2\end{pmatrix} = \begin{pmatrix} 2 \\ 1 \\ 2\end{pmatrix}\begin{pmatrix} 1 & 1\end{pmatrix}$. An outer product $\mathbf a\mathbf b^\top$ is already an SVD after normalising:
$\sigma_1 = \lVert\mathbf a\rVert\lVert\mathbf b\rVert = 3\sqrt2$, $\mathbf u_1 = \frac13(2, 1, 2)$, $\mathbf v_1 = \frac1{\sqrt2}(1, 1)$, and $\sigma_2 = 0$. So

- row space $= \operatorname{span}(\mathbf v_1)$, null space $= \operatorname{span}(\mathbf v_2)$ with $\mathbf v_2 = \frac1{\sqrt2}(1, -1)$;
- column space $= \operatorname{span}(\mathbf u_1)$, left null space $= \mathbf u_1^\perp$, a plane in $\mathbb R^3$.

### (c) The pseudo-inverse solves least squares when the columns are dependent

$B$'s columns are equal, so $B^\top B$ is singular and <a href="/math/linalg/least-squares-projection/">the normal-equations formula</a> fails.
The pseudo-inverse is $B^+ = \sigma_1^{-1}\mathbf v_1\mathbf u_1^\top = \frac{1}{18}\begin{pmatrix} 2 & 1 & 2 \\ 2 & 1 & 2\end{pmatrix}$. For $\mathbf b = (1, 2, 3)$:

$$
\mathbf x^+ = B^+\mathbf b = \tfrac{10}{18}(1, 1) \approx (0.556, 0.556), \qquad B\mathbf x^+ \approx (2.222, 1.111, 2.222).
$$

The residual $\mathbf b - B\mathbf x^+ \approx (-1.222, 0.889, 0.778)$ satisfies $B^\top\mathbf r = \mathbf 0$ ✓, so $\mathbf x^+$ is a least-squares
solution. So is $\mathbf x^+ + t(1, -1)$ for any $t$ (same fit), but those are longer: at $t = 1$ the length is $1.618$ against $0.786$.

### (d) The hook's ratings

For the ratings table $R$ (rows Ana to Eve), the simulation gives singular values $13.58$, $6.90$, $2.00$ and $0$ (the
rank is 3: in every row, Alien − Arrival + Notting Hill − Love Actually $= 0$). The top
two capture $(13.58^2 + 6.90^2)/\lVert R\rVert_F^2 = 98.3\%$ of $\lVert R\rVert_F^2 = 236$. The first pair of singular vectors is
"average enthusiasm" (all entries one sign), and the second has opposite signs on the two science-fiction and the
two romantic films, and on Ana, Ben, Eve versus Cho, Dev: the genre axis, found with no labels. $R_2$ is within
$0.5$ of every rating. Prediction systems run this in reverse: fill a sparse table by finding the low-rank matrix
that fits the known entries.

## 5. Faded example

$C = \begin{pmatrix} 2 & 2 \\ -1 & 1\end{pmatrix}$.

1. $C^\top C = \underline{\quad}$, with eigenvalues $\underline{\quad}$ and $\underline{\quad}$, so $\sigma_1 = \underline{\quad}$, $\sigma_2 = \underline{\quad}$.
2. $\mathbf v_1 = \frac1{\sqrt2}(1, 1)$, so $\mathbf u_1 = C\mathbf v_1/\sigma_1 = \underline{\quad}$.
3. $\mathbf v_2 = \frac1{\sqrt2}(1, -1)$, so $\mathbf u_2 = \underline{\quad}$.
4. Check $\sigma_1\sigma_2 = |\det C| = \underline{\quad}$ and $\sigma_1^2 + \sigma_2^2 = \lVert C\rVert_F^2 = \underline{\quad}$.

<details><summary>Check</summary>

1. $\begin{pmatrix} 5 & 3 \\ 3 & 5\end{pmatrix}$, $8$ and $2$, $\sigma_1 = 2\sqrt2$, $\sigma_2 = \sqrt2$.
2. $C\mathbf v_1 = \frac1{\sqrt2}(4, 0)$, divided by $2\sqrt2$: $\mathbf u_1 = (1, 0)$.
3. $C\mathbf v_2 = \frac1{\sqrt2}(0, -2)$, divided by $\sqrt2$: $\mathbf u_2 = (0, -1)$.
4. $4$ ✓ and $4 + 4 + 1 + 1 = 10 = 8 + 2$ ✓.
</details>

## 6. Quick checks

1. What are the singular values of a diagonal matrix $\operatorname{diag}(-3, 2, 0)$?
2. How are the singular values of $A$ and $A^\top$ related?
3. If $Q$ is orthogonal, what are the singular values of $QA$?
4. Why is $\lVert A\rVert_2 \le \lVert A\rVert_F \le \sqrt r\,\lVert A\rVert_2$?

<details><summary>Answers</summary>

1. $3, 2, 0$: absolute values, sorted. The sign of $-3$ goes into $U$ (or $V$).
2. The same: $A^\top = V\Sigma^\top U^\top$.
3. The same as $A$'s: $QA = (QU)\Sigma V^\top$ and $QU$ is orthogonal.
4. $\sigma_1^2 \le \sum_{i\le r}\sigma_i^2 \le r\sigma_1^2$ (Theorem 3).
</details>

## 7. Theory

**Theorem 1 (existence).** Every real $m\times n$ matrix has an SVD. The singular values are uniquely determined by $A$.

*Proof.* $A^\top A \in \mathbb R^{n\times n}$ is symmetric and positive semidefinite ($\mathbf x^\top A^\top A\mathbf x = \lVert A\mathbf x\rVert^2 \ge 0$), so by the
<Ref to="math/linalg/spectral-theorem#statement">spectral theorem</Ref> it has an orthonormal eigenbasis $\mathbf v_1, \dots, \mathbf v_n$ with eigenvalues
$\lambda_1 \ge \dots \ge \lambda_n \ge 0$. Let $r$ be the number of positive $\lambda_i$ and set $\sigma_i = \sqrt{\lambda_i}$, $\mathbf u_i = A\mathbf v_i/\sigma_i$ for $i \le r$. Then

$$
\mathbf u_i^\top\mathbf u_j = \frac{\mathbf v_i^\top A^\top A\mathbf v_j}{\sigma_i\sigma_j} = \frac{\lambda_j\,\mathbf v_i^\top\mathbf v_j}{\sigma_i\sigma_j} = \delta_{ij},
$$

so $\mathbf u_1, \dots, \mathbf u_r$ are orthonormal. For $i > r$, $\lVert A\mathbf v_i\rVert^2 = \lambda_i = 0$, so $A\mathbf v_i = \mathbf 0$. Extend $\mathbf u_1, \dots, \mathbf u_r$ to an
orthonormal basis of $\mathbb R^m$ (Gram–Schmidt on any completion). Then $A\mathbf v_i = \sigma_i\mathbf u_i$ for all $i$ (with $\sigma_i = 0$ for $i > r$),
which is $AV = U\Sigma$, i.e. $A = U\Sigma V^\top$. Uniqueness: any SVD gives $A^\top A = V\Sigma^\top\Sigma V^\top$, so the $\sigma_i^2$ are the eigenvalues of $A^\top A$. ∎

The vectors are unique up to sign when the $\sigma_i$ are distinct and positive (flip $\mathbf u_i$ and $\mathbf v_i$ together); for a repeated
$\sigma$, any orthonormal basis of the corresponding subspace works.

**Theorem 2 (rank and subspaces).** $\operatorname{rank}A = r$, the number of nonzero singular values, and

$$
C(A^\top) = \operatorname{span}(\mathbf v_1..\mathbf v_r),\quad N(A) = \operatorname{span}(\mathbf v_{r+1}..\mathbf v_n),\quad
C(A) = \operatorname{span}(\mathbf u_1..\mathbf u_r),\quad N(A^\top) = \operatorname{span}(\mathbf u_{r+1}..\mathbf u_m).
$$

*Proof.* $A\mathbf x = \sum_{i\le r}\sigma_i(\mathbf v_i^\top\mathbf x)\mathbf u_i$. This is $\mathbf 0$ iff $\mathbf v_i^\top\mathbf x = 0$ for $i \le r$, iff $\mathbf x \in \operatorname{span}(\mathbf v_{r+1}, \dots, \mathbf v_n)$.
Its values fill $\operatorname{span}(\mathbf u_1, \dots, \mathbf u_r)$ (take $\mathbf x = \mathbf v_j/\sigma_j$). The other two follow from $A^\top = V\Sigma^\top U^\top$. ∎

This is the fundamental theorem of linear algebra with orthonormal bases attached: row space $\perp$ null space in $\mathbb R^n$,
column space $\perp$ left null space in $\mathbb R^m$, and $A$ maps the row space onto the column space one-to-one, $\mathbf v_i \mapsto \sigma_i\mathbf u_i$.

**Theorem 3 (norms).** $\lVert A\rVert_2 = \sigma_1$ and $\lVert A\rVert_F = \sqrt{\sigma_1^2 + \dots + \sigma_r^2}$. If $A$ is square, $|\det A| = \prod_i\sigma_i$,
and $\min_{\lVert\mathbf x\rVert = 1}\lVert A\mathbf x\rVert = \sigma_n$.

*Proof.* $\lVert A\mathbf x\rVert^2 = \mathbf x^\top A^\top A\mathbf x$, whose max and min over unit $\mathbf x$ are $\lambda_1 = \sigma_1^2$ and $\lambda_n = \sigma_n^2$ by
<Ref to="math/linalg/spectral-theorem#rayleigh">the Rayleigh quotient</Ref>. Orthogonal matrices preserve the Frobenius norm
($\lVert QB\rVert_F^2 = \operatorname{tr}(B^\top Q^\top QB) = \lVert B\rVert_F^2$, and similarly on the right), so $\lVert A\rVert_F = \lVert\Sigma\rVert_F$.
And $|\det A| = |\det U|\,|\det\Sigma|\,|\det V| = \prod\sigma_i$. ∎

**Theorem 4 (Eckart–Young–Mirsky, spectral norm).** For $k < r$ and every $B$ with $\operatorname{rank}B \le k$, $\lVert A - B\rVert_2 \ge \sigma_{k+1}$, with equality at $B = A_k$.

*Proof.* $\lVert A - A_k\rVert_2 = \lVert\sum_{i>k}\sigma_i\mathbf u_i\mathbf v_i^\top\rVert_2 = \sigma_{k+1}$ by Theorem 3 applied to that sum (whose SVD is visible).
Now take any $B$ of rank $\le k$. Its null space has dimension $\ge n - k$, and $W = \operatorname{span}(\mathbf v_1, \dots, \mathbf v_{k+1})$ has dimension $k + 1$, so
they share a unit vector $\mathbf x = \sum_{i\le k+1}c_i\mathbf v_i$ with $\sum c_i^2 = 1$. Then

$$
\lVert(A - B)\mathbf x\rVert^2 = \lVert A\mathbf x\rVert^2 = \sum_{i\le k+1}\sigma_i^2c_i^2 \ge \sigma_{k+1}^2 .
$$

So $\lVert A - B\rVert_2 \ge \sigma_{k+1}$. ∎

**Lemma 5 (Weyl for singular values).** $\sigma_{i+j-1}(X + Y) \le \sigma_i(X) + \sigma_j(Y)$ for all $i, j \ge 1$ (with $\sigma_\ell = 0$ past the rank).

*Proof.* $X_{i-1} + Y_{j-1}$ has rank $\le i + j - 2$, so by Theorem 4,
$\sigma_{i+j-1}(X + Y) \le \lVert X + Y - X_{i-1} - Y_{j-1}\rVert_2 \le \lVert X - X_{i-1}\rVert_2 + \lVert Y - Y_{j-1}\rVert_2 = \sigma_i(X) + \sigma_j(Y)$. ∎

Taking $j = 1$ and swapping roles gives the perturbation bound $|\sigma_i(A + E) - \sigma_i(A)| \le \lVert E\rVert_2$: singular values are
as stable as symmetric eigenvalues, for every matrix.

**Theorem 6 (Eckart–Young, Frobenius norm).** For every $B$ with $\operatorname{rank}B \le k$,
$\lVert A - B\rVert_F^2 \ge \sum_{i>k}\sigma_i^2$, with equality at $B = A_k$.

*Proof.* Apply Lemma 5 with $X = A - B$, $Y = B$ and $j = k + 1$: since $\sigma_{k+1}(B) = 0$, $\sigma_{i+k}(A) \le \sigma_i(A - B)$ for every $i$. Square and sum over $i$:
$\lVert A - B\rVert_F^2 = \sum_i\sigma_i(A - B)^2 \ge \sum_i\sigma_{i+k}(A)^2 = \sum_{i>k}\sigma_i(A)^2$. Equality at $A_k$ is Theorem 3. ∎

The two theorems say the same truncation is optimal for both norms, which is unusual and is part of why the SVD is *the*
tool for compression. The best rank-$k$ approximation is unique in Frobenius norm iff $\sigma_k > \sigma_{k+1}$.

**Theorem 7 (the pseudo-inverse).** For every $\mathbf b \in \mathbb R^m$, $\mathbf x^+ = A^+\mathbf b$ minimises $\lVert A\mathbf x - \mathbf b\rVert$, and among all minimisers it is
the unique one of smallest norm. Moreover $AA^+$ is the orthogonal projection onto $C(A)$ and $A^+A$ the orthogonal projection onto $C(A^\top)$.

*Proof.* Write $\mathbf y = V^\top\mathbf x$ and $\mathbf c = U^\top\mathbf b$. Orthogonal matrices preserve length, so

$$
\lVert A\mathbf x - \mathbf b\rVert^2 = \lVert\Sigma\mathbf y - \mathbf c\rVert^2 = \sum_{i\le r}(\sigma_iy_i - c_i)^2 + \sum_{i>r}c_i^2 .
$$

This is minimised exactly when $y_i = c_i/\sigma_i$ for $i \le r$, with $y_{r+1}, \dots, y_n$ free. Since $\lVert\mathbf x\rVert = \lVert\mathbf y\rVert$, the shortest minimiser sets the free
coordinates to zero: $\mathbf y = \Sigma^+\mathbf c$, i.e. $\mathbf x = V\Sigma^+U^\top\mathbf b = A^+\mathbf b$. Then $AA^+ = U_rU_r^\top$ and $A^+A = V_rV_r^\top$, projections onto $C(A)$ and $C(A^\top)$ by Theorem 2. ∎

When $A$ has independent columns, $A^+ = (A^\top A)^{-1}A^\top$, the matrix of <Ref to="math/linalg/least-squares-projection#normal">the normal equations</Ref>;
when $A$ is invertible, $A^+ = A^{-1}$.

**Theorem 8 (polar decomposition).** Every square $A$ factors as $A = QP$ with $Q$ orthogonal and $P = (A^\top A)^{1/2}$ symmetric positive semidefinite.
Take $Q = UV^\top$ and $P = V\Sigma V^\top$. This is the matrix version of $z = e^{i\theta}|z|$: a rotation times a stretch.
$Q$ is the orthogonal matrix nearest to $A$ in Frobenius norm (the *orthogonal Procrustes* problem), which is how point clouds are aligned and
how the Muon optimiser orthogonalises its updates.

### Going deeper

**Computing the SVD.** Never form $A^\top A$: it squares the condition number, so singular values below $\sigma_1\sqrt{\varepsilon_{\text{mach}}} \approx 10^{-8}\sigma_1$ are
lost. The standard algorithm (Golub–Kahan) applies orthogonal transformations from both sides to make $A$ bidiagonal, then runs an implicit
QR iteration on the bidiagonal matrix, at cost $O(mn^2)$ for $m \ge n$. A cleaner route to the same idea: the symmetric $(m+n)\times(m+n)$ matrix
$\begin{pmatrix} 0 & A \\ A^\top & 0\end{pmatrix}$ has eigenvalues $\pm\sigma_i$ (and zeros) with eigenvectors $(\mathbf u_i, \pm\mathbf v_i)/\sqrt2$, so every theorem about
symmetric eigenvalues transfers to singular values.

**Randomised SVD.** For a huge $A$ with fast-decaying singular values: draw a Gaussian $\Omega \in \mathbb R^{n\times(k + p)}$ with a few extra columns $p$,
orthonormalise $Y = A\Omega$ into $Q$, and compute the small SVD of $Q^\top A$. With high probability
$\lVert A - QQ^\top A\rVert_2 \le \big(1 + 11\sqrt{(k+p)\min(m,n)}\big)\sigma_{k+1}$ except with probability at most $6p^{-p}$ (Halko, Martinsson and Tropp), and a few power iterations
$(AA^\top)^qA\Omega$ sharpen it. The simulation recovers the top 20 singular values of a $2000\times500$ matrix to relative error $2\times10^{-5}$ from 30 random probes.

**Infinite dimensions.** Compact operators between Hilbert spaces have an SVD (Schmidt, 1907), and Eckart–Young holds. Truncating it is the theory
behind regularising ill-posed inverse problems (deblurring, tomography): small $\sigma_i$ amplify noise by $1/\sigma_i$, so they are cut or damped.

## 8. Pitfalls

- **Singular values are not $|$eigenvalues$|$** unless $A$ is symmetric (more generally, normal). $\begin{pmatrix} 1 & 10 \\ 0 & 1\end{pmatrix}$ has eigenvalues $1, 1$ and singular values about $10.1$ and $0.099$.
- **Choosing $\mathbf u_i$ and $\mathbf v_i$ independently.** Signs must match: compute $\mathbf u_i = A\mathbf v_i/\sigma_i$, not as an independent eigenvector of $AA^\top$, or $U\Sigma V^\top$ may not equal $A$.
- **Forming $A^\top A$ numerically.** Fine by hand; in floating point it destroys the small singular values (Going deeper).
- **"Rank" in floating point.** Computed singular values are never exactly zero. Numerical rank is the number above a tolerance such as $\max(m, n)\,\varepsilon_{\text{mach}}\sigma_1$, which is what `numpy.linalg.matrix_rank` uses.
- **Truncating without centring, when you meant PCA.** The SVD of raw data finds directions from the origin, not from the mean; the first component often just points at the mean (<a href="/math/linalg/pca/">PCA</a>).
- **Low rank in one norm, not in the other.** A matrix can have small Frobenius tail but a large $\sigma_{k+1}$, or the reverse. Say which error you mean.

## 9. Simulation

[`sims/svd.py`](/math/linalg/svd/sims/svd/) recomputes example (a) from $A^\top A$ and against `numpy.linalg.svd`, the rank-one rectangle and its four
subspaces, the pseudo-inverse solution and a longer competitor, Eckart–Young on a random $40\times30$ matrix in both norms (and 200 random rank-5
competitors that all lose), the compression table for the figure's synthetic picture, the polar decomposition, and a randomised SVD.

## 12. Connections

- **← <Ref to="math/linalg/spectral-theorem">the spectral theorem</Ref>:** applied to $A^\top A$ it builds the SVD; the Rayleigh quotient gives $\lVert A\rVert_2 = \sigma_1$.
- **← <Ref to="math/linalg/least-squares-projection">least squares</Ref>:** the pseudo-inverse completes it to dependent columns.
- **→ <a href="/math/linalg/pca/">PCA</a>:** the SVD of centred data.
- **→ <a href="/math/linalg/conditioning-and-norms/">norms and conditioning</a>:** $\kappa(A) = \sigma_1/\sigma_n$.
- **→ <Ref to="ml/llm/efficiency">efficient LLMs</Ref>:** LoRA learns rank-$r$ weight updates, and low-rank compression of trained weights is a truncated SVD; Eckart–Young bounds what both can achieve.
- **→ <Ref to="ml/arch/embeddings">embeddings</Ref>:** latent semantic analysis is a truncated SVD of a word–document matrix, and word2vec implicitly factorises a shifted PMI matrix.

## Further reading

- Strang, *Introduction to Linear Algebra*, ch. 7: the SVD with pictures, and its uses in data.
- Trefethen and Bau, *Numerical Linear Algebra*, Lectures 4–5 and 31: the SVD as the numerical analyst sees it, and how it's computed.
- Brunton and Kutz, *Data-Driven Science and Engineering*, ch. 1 (free online, with video lectures): the SVD for data, from images to randomised algorithms.
- Halko, Martinsson and Tropp, "Finding structure with randomness" (2011): the randomised SVD, with proofs.
