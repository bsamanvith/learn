# Least squares is a projection

The tour drew one picture: the data as a single arrow $\mathbf y \in \mathbb R^n$, every possible fit
as a point of the column space of $X$, and the best fit as the foot of the perpendicular. This text
proves everything that picture claims, for any number of features. It covers when the answer exists
and when it's unique, the projection matrix and its properties, the variance split and $R^2$, and
why the normal equations shouldn't be solved the way they're written.

Notation throughout: $X \in \mathbb R^{n \times d}$ has one row per example and one column per
feature (with a column of ones if the model has an intercept), $\mathbf y \in \mathbb R^n$, and

$$
\text{SSE}(\mathbf w) = \sum_{i=1}^n \big(y_i - \mathbf x_i^\top \mathbf w\big)^2 = \lVert \mathbf y - X\mathbf w \rVert^2 .
$$

## 1. Hook: three points, no line

The points $(1, 2), (2, 4), (3, 5)$ aren't on a line. Writing "the line $\hat y = b + wx$ passes
through all three" as equations gives

$$
\begin{pmatrix} 1 & 1 \\ 1 & 2 \\ 1 & 3 \end{pmatrix}\begin{pmatrix} b \\ w \end{pmatrix} = \begin{pmatrix} 2 \\ 4 \\ 5 \end{pmatrix},
$$

which is three equations in two unknowns with no solution. Almost every system you meet in data is
like this: more equations than unknowns, and noise guaranteeing they disagree. Least squares
answers the question "what's the best wrong answer?" The answer comes from geometry, not calculus,
and it's always the same: replace $\mathbf y$ by the nearest vector the model *can* produce.

## 2. Intuition: the data is one point, the model is a flat sheet

As $\mathbf w$ ranges over $\mathbb R^d$, the prediction $X\mathbf w = w_1\mathbf x_{:1} + \dots + w_d\mathbf x_{:d}$ ranges
over every linear combination of the columns. That set is the **column space** $C(X)$, a flat
subspace of $\mathbb R^n$ through the origin of dimension $\operatorname{rank} X \le d$. (The tour's
3-D picture is the case $n = 3$, $d = 2$.)

Minimising SSE is then minimising a squared Euclidean distance (<Ref to="math/linalg/vectors-and-dot-product">vectors and the dot product</Ref>):
*find the point of $C(X)$ nearest to $\mathbf y$.* In the plane, the nearest point of a line to a
point off it is the foot of the perpendicular. The same holds for a flat sheet of any dimension in
any $\mathbb R^n$. The rest of this text proves that and then reads off its consequences.

Two warnings about the picture:

- The right angle is in **data space** $\mathbb R^n$ (one axis per example), not in the scatter
  plot. In the scatter plot the residuals are vertical segments, and they are *not* perpendicular to
  the fitted line.
- $X$ is a map from weight space $\mathbb R^d$ to data space $\mathbb R^n$ (<Ref to="math/linalg/matrices-as-maps">matrices as maps</Ref>).
  The projection happens in data space. The weights are whatever names that point, and there may be
  more than one name.

## 3. Definition: orthogonal projection

A vector $\mathbf r$ is **orthogonal to a subspace** $S$, written $\mathbf r \perp S$, if
$\mathbf r \cdot \mathbf s = 0$ for every $\mathbf s \in S$. For $S = C(X)$ it is enough to check the
columns, because every $\mathbf s \in C(X)$ is a combination of them:

$$
\mathbf r \perp C(X) \iff X^\top \mathbf r = \mathbf 0 .
$$

The **orthogonal projection** of $\mathbf y$ onto $S$ is the vector $\hat{\mathbf y} \in S$ with
$\mathbf y - \hat{\mathbf y} \perp S$. Section 7 proves it exists, is unique, and is the nearest point of $S$.

**The normal equations.** Writing $\hat{\mathbf y} = X\mathbf w$, the condition $X^\top(\mathbf y - X\mathbf w) = \mathbf 0$ is

$$
X^\top X\,\mathbf w = X^\top \mathbf y .
$$

"Normal" means perpendicular. The same equation comes out of setting $\nabla\,\text{SSE} = -2X^\top(\mathbf y - X\mathbf w)$
to zero (<Ref to="math/calculus/gradients#mse-gradient">the gradient of squared error</Ref>). The
geometry explains *why* that stationary point is the minimum, with no second-derivative test.

**The hat matrix.** When the columns of $X$ are linearly independent, $X^\top X$ is invertible
(proved in §7), and

$$
\mathbf w^* = (X^\top X)^{-1}X^\top\mathbf y, \qquad \hat{\mathbf y} = P\mathbf y, \qquad P = X(X^\top X)^{-1}X^\top .
$$

$P$ "puts the hat on" $\mathbf y$. It depends only on $X$, not on $\mathbf y$, so fitted values are a
*linear* function of the data.

## 4. Worked examples

### (a) The hook's three points

$X^\top X = \begin{pmatrix} 3 & 6 \\ 6 & 14 \end{pmatrix}$ and $X^\top \mathbf y = \begin{pmatrix} 11 \\ 25 \end{pmatrix}$.
Solving $3b + 6w = 11$, $6b + 14w = 25$: subtract twice the first from the second to get $2w = 3$, so

$$
w = 1.5, \qquad b = \tfrac{11 - 9}{3} = \tfrac23 .
$$

Fitted values $\hat{\mathbf y} = (13/6,\ 22/6,\ 31/6)$, residuals $\mathbf r = (-1/6,\ 2/6,\ -1/6)$.
Check the right angle: $\mathbf 1 \cdot \mathbf r = 0$ and $\mathbf x \cdot \mathbf r = (-1 + 4 - 3)/6 = 0$. ✓
$\text{SSE} = 6/36 = 1/6$, so the mean squared error is $1/18 \approx 0.0556$. That is the loss
<a href="/ml/classical/gradient-descent/">gradient descent</a> creeps down to on the same data, after hundreds of steps.

### (b) One feature, centred: the slope formula

With an intercept, replace the column $\mathbf x$ by $\tilde{\mathbf x} = \mathbf x - \bar x\mathbf 1$. This
doesn't change $C(X)$ (it's still spanned by $\mathbf 1$ and $\mathbf x$), so it doesn't change $\hat{\mathbf y}$.
But now the two columns are orthogonal: $\mathbf 1 \cdot \tilde{\mathbf x} = \sum_i (x_i - \bar x) = 0$.
Projecting onto two orthogonal directions is two separate one-dimensional projections:

$$
\hat{\mathbf y} = \frac{\mathbf 1\cdot\mathbf y}{\mathbf 1 \cdot \mathbf 1}\mathbf 1 + \frac{\tilde{\mathbf x}\cdot\mathbf y}{\tilde{\mathbf x}\cdot\tilde{\mathbf x}}\tilde{\mathbf x}
= \bar y\,\mathbf 1 + \hat w\,(\mathbf x - \bar x\mathbf 1),
\qquad \hat w = \frac{\sum_i (x_i - \bar x)(y_i - \bar y)}{\sum_i (x_i - \bar x)^2} .
$$

(In the numerator, $\tilde{\mathbf x}\cdot\mathbf y = \tilde{\mathbf x}\cdot(\mathbf y - \bar y\mathbf 1)$ because $\tilde{\mathbf x}\perp\mathbf 1$.)
So the slope is covariance over variance, the intercept is $\hat b = \bar y - \hat w\bar x$, and the
line passes through $(\bar x, \bar y)$. For the hook: $\tilde{\mathbf x} = (-1, 0, 1)$, $\tilde{\mathbf x}\cdot\mathbf y = 3$,
$\lVert\tilde{\mathbf x}\rVert^2 = 2$, so $\hat w = 1.5$ again.

> This is the general lesson: **orthogonal columns decouple.** Each weight is then a
> one-dimensional projection, $w_j = \mathbf q_j\cdot\mathbf y / \mathbf q_j\cdot\mathbf q_j$. Gram–Schmidt
> (and QR, §7) makes any $X$ look like this.

## 5. Faded example

Data $x = (0, 1, 2, 3)$, $y = (1, 1, 2, 4)$, model $\hat y = b + wx$. Fill in the blanks.

1. $\bar x = 1.5$, $\bar y = \underline{\quad}$.
2. $\tilde{\mathbf x} = (-1.5, -0.5, 0.5, 1.5)$, $\mathbf y - \bar y\mathbf 1 = \underline{\quad}$.
3. $\hat w = \dfrac{\tilde{\mathbf x}\cdot(\mathbf y - \bar y\mathbf 1)}{\lVert\tilde{\mathbf x}\rVert^2} = \dfrac{\underline{\quad}}{5} = \underline{\quad}$, and $\hat b = \bar y - \hat w\bar x = \underline{\quad}$.
4. $\mathbf r = \mathbf y - \hat{\mathbf y} = \underline{\quad}$. Check $\sum r_i = 0$ and $\sum x_i r_i = 0$.
5. $\text{SST} = \lVert\mathbf y - \bar y\mathbf 1\rVert^2 = \underline{\quad}$, $\text{SSE} = \underline{\quad}$, $R^2 = \underline{\quad}$.

<details><summary>Check</summary>

1. $\bar y = 2$. 2. $(-1, -1, 0, 2)$. 3. $1.5 + 0.5 + 0 + 3 = 5$, so $\hat w = 1$ and $\hat b = 0.5$.
4. $\hat{\mathbf y} = (0.5, 1.5, 2.5, 3.5)$, $\mathbf r = (0.5, -0.5, -0.5, 0.5)$. Sum $0$; $\sum x_i r_i = 0 - 0.5 - 1 + 1.5 = 0$ ✓.
5. $\text{SST} = 6$, $\text{SSE} = 1$, $R^2 = 5/6$.
</details>

## 6. Quick checks

1. Fit a constant only ($X = \mathbf 1$). What is $\hat{\mathbf y}$?
2. Why must the residuals of a fit *with an intercept* sum to zero?
3. Two columns of $X$ are equal. Is $\hat{\mathbf y}$ unique? Is $\mathbf w^*$?
4. What is $\operatorname{tr} P$?

<details><summary>Answers</summary>

1. $\bar y\,\mathbf 1$: the mean is the projection onto the constants.
2. $\mathbf 1$ is a column, and the residual is perpendicular to every column: $\mathbf 1\cdot\mathbf r = \sum_i r_i = 0$.
3. $\hat{\mathbf y}$ yes (it's the nearest point, §7); $\mathbf w^*$ no, since you can move weight between the two equal columns freely.
4. $\operatorname{rank} X$, which is $d$ for independent columns (§7, Theorem 5).
</details>

## 7. Theory: the projection theorem and what follows

Throughout, $S$ is a subspace of $\mathbb R^n$.

**Theorem 1 (perpendicular is closest).** If $\hat{\mathbf y} \in S$ and $\mathbf y - \hat{\mathbf y} \perp S$, then for every $\mathbf s \in S$,

$$
\lVert\mathbf y - \mathbf s\rVert^2 = \lVert\mathbf y - \hat{\mathbf y}\rVert^2 + \lVert\hat{\mathbf y} - \mathbf s\rVert^2 ,
$$

so $\hat{\mathbf y}$ is the *unique* nearest point of $S$ to $\mathbf y$.

*Proof.* Write $\mathbf y - \mathbf s = \mathbf r + (\hat{\mathbf y} - \mathbf s)$ with $\mathbf r = \mathbf y - \hat{\mathbf y}$. Expand the squared norm:
$\lVert\mathbf r\rVert^2 + \lVert\hat{\mathbf y} - \mathbf s\rVert^2 + 2\,\mathbf r\cdot(\hat{\mathbf y} - \mathbf s)$.
The last term is zero because $\hat{\mathbf y} - \mathbf s \in S$. The second term is positive unless $\mathbf s = \hat{\mathbf y}$. ∎

**Theorem 2 (the projection exists).** Every $\mathbf y \in \mathbb R^n$ has an orthogonal projection onto $S$.

*Proof.* Take an orthonormal basis $\mathbf q_1, \dots, \mathbf q_k$ of $S$ (Gram–Schmidt applied to any basis).
Set $\hat{\mathbf y} = \sum_j (\mathbf q_j\cdot\mathbf y)\,\mathbf q_j \in S$. Then for each $m$,
$\mathbf q_m\cdot(\mathbf y - \hat{\mathbf y}) = \mathbf q_m\cdot\mathbf y - \sum_j (\mathbf q_j\cdot\mathbf y)(\mathbf q_m\cdot\mathbf q_j) = \mathbf q_m\cdot\mathbf y - \mathbf q_m\cdot\mathbf y = 0$,
so $\mathbf y - \hat{\mathbf y}$ is orthogonal to a basis of $S$, hence to $S$. ∎

So $\mathbb R^n = S \oplus S^\perp$: every vector splits uniquely into a piece in $S$ and a piece
perpendicular to it. For $S = C(X)$ the perpendicular piece lives in $S^\perp = \{\mathbf r : X^\top\mathbf r = \mathbf 0\} = N(X^\top)$.

**Theorem 3 (the normal equations always have a solution).** For every $X$ and $\mathbf y$, $X^\top X\mathbf w = X^\top\mathbf y$ is solvable.

*Proof.* By Theorem 2, $\hat{\mathbf y} \in C(X)$ exists, so $\hat{\mathbf y} = X\mathbf w$ for some $\mathbf w$, and $X^\top(\mathbf y - X\mathbf w) = \mathbf 0$. ∎

**Theorem 4 (when the weights are unique).** $N(X^\top X) = N(X)$. Hence $X^\top X$ is invertible if and
only if the columns of $X$ are linearly independent, and then $\mathbf w^* = (X^\top X)^{-1}X^\top\mathbf y$ is the unique minimiser.
In general the minimisers form the set $\mathbf w^* + N(X)$.

*Proof.* If $X\mathbf v = \mathbf 0$ then $X^\top X\mathbf v = \mathbf 0$. Conversely, if $X^\top X\mathbf v = \mathbf 0$ then
$0 = \mathbf v^\top X^\top X\mathbf v = \lVert X\mathbf v\rVert^2$, so $X\mathbf v = \mathbf 0$. A square matrix is invertible iff its
null space is $\{\mathbf 0\}$, and $N(X) = \{\mathbf 0\}$ means independent columns. Two weight vectors give the
same point $X\mathbf w$ exactly when they differ by an element of $N(X)$. ∎

So collinearity breaks the *formula*, never the *fit*: $\hat{\mathbf y}$ is always unique (Theorem 1),
only its name in weight space isn't. Among all minimisers, exactly one lies in the row space
$C(X^\top) = N(X)^\perp$. It is the minimum-norm solution $\mathbf w^+ = X^+\mathbf y$, where $X^+$ is the
Moore–Penrose pseudoinverse (it is built from the SVD in a later chapter).

**Theorem 5 (properties of the hat matrix).** With independent columns, $P = X(X^\top X)^{-1}X^\top$ satisfies

1. $P^\top = P$ and $P^2 = P$;
2. $P\mathbf v = \mathbf v$ for $\mathbf v \in C(X)$ and $P\mathbf v = \mathbf 0$ for $\mathbf v \perp C(X)$;
3. $\operatorname{tr} P = d$;
4. the **leverages** $h_{ii} = P_{ii}$ satisfy $0 \le h_{ii} \le 1$ and $\sum_i h_{ii} = d$;
5. $I - P$ is the projection onto $C(X)^\perp$, and $\mathbf r = (I - P)\mathbf y$.

*Proof.* (1) $(X^\top X)^{-1}$ is symmetric, so $P^\top = P$. And $P^2 = X(X^\top X)^{-1}(X^\top X)(X^\top X)^{-1}X^\top = P$.
(2) $P X\mathbf a = X(X^\top X)^{-1}X^\top X\mathbf a = X\mathbf a$; if $X^\top\mathbf v = \mathbf 0$ then $P\mathbf v = \mathbf 0$.
(3) $\operatorname{tr}\big(X(X^\top X)^{-1}X^\top\big) = \operatorname{tr}\big((X^\top X)^{-1}X^\top X\big) = \operatorname{tr} I_d = d$, by $\operatorname{tr}(AB) = \operatorname{tr}(BA)$.
(4) From (1), $h_{ii} = (P^2)_{ii} = \sum_j P_{ij}P_{ji} = \sum_j P_{ij}^2 \ge P_{ii}^2 = h_{ii}^2$, so $h_{ii} \in [0, 1]$. The sum is the trace.
(5) $(I-P)^2 = I - 2P + P^2 = I - P$, it is symmetric, and it fixes $C(X)^\perp$ and kills $C(X)$ by (2). ∎

> Conversely, *any* symmetric $P$ with $P^2 = P$ is the orthogonal projection onto $C(P)$:
> for any $\mathbf y$, $P\mathbf y \in C(P)$ and $P^\top(\mathbf y - P\mathbf y) = P\mathbf y - P^2\mathbf y = \mathbf 0$.
> Symmetric and idempotent *is* the definition of an orthogonal projection, in matrix form.

The trace $d$ counts the weights, which is why statisticians call $\operatorname{tr} P$ the **degrees of freedom**
of the fit. A leverage near 1 means example $i$ nearly sets its own fitted value ($\hat y_i \approx y_i$),
which is how outliers in $x$ drag a fit. For one feature with an intercept,
$h_{ii} = \frac1n + \frac{(x_i - \bar x)^2}{\sum_k (x_k - \bar x)^2}$, which is largest at the extremes. In the hook,
the leverages are $(5/6, 1/3, 5/6)$, summing to $2 = d$.

**Theorem 6 (the variance split).** If $\mathbf 1 \in C(X)$ (the model has an intercept), then

$$
\underbrace{\lVert\mathbf y - \bar y\mathbf 1\rVert^2}_{\text{SST}} = \underbrace{\lVert\hat{\mathbf y} - \bar y\mathbf 1\rVert^2}_{\text{SSR}} + \underbrace{\lVert\mathbf y - \hat{\mathbf y}\rVert^2}_{\text{SSE}},
\qquad R^2 := 1 - \frac{\text{SSE}}{\text{SST}} = \operatorname{corr}(\mathbf y, \hat{\mathbf y})^2 .
$$

*Proof.* $\mathbf y - \bar y\mathbf 1 = (\hat{\mathbf y} - \bar y\mathbf 1) + \mathbf r$. Since $\mathbf 1 \in C(X)$ and $\hat{\mathbf y} \in C(X)$,
the first piece lies in $C(X)$, so it is perpendicular to $\mathbf r$, and Pythagoras gives the split.
Also $\mathbf 1\cdot\mathbf r = 0$, so $\hat{\mathbf y}$ has mean $\bar y$ and the correlation is the cosine between the
centred vectors:
$(\mathbf y - \bar y\mathbf 1)\cdot(\hat{\mathbf y} - \bar y\mathbf 1) = \lVert\hat{\mathbf y} - \bar y\mathbf 1\rVert^2 + \mathbf r\cdot(\hat{\mathbf y} - \bar y\mathbf 1) = \text{SSR}$.
Hence $\operatorname{corr} = \text{SSR}/\sqrt{\text{SST}\cdot\text{SSR}} = \sqrt{\text{SSR}/\text{SST}}$. ∎

Without an intercept the split fails: $\hat{\mathbf y} - \bar y\mathbf 1$ is no longer in $C(X)$, and
$1 - \text{SSE}/\text{SST}$ can even be negative. In the hook, $\text{SST} = 14/3$, $\text{SSR} = 4.5$ and $\text{SSE} = 1/6$, so $R^2 = 27/28 \approx 0.964$.

**Theorem 7 (nested models).** If $C(X_1) \subseteq C(X_2)$ (for instance $X_2$ is $X_1$ plus extra
columns), then $\text{SSE}_2 \le \text{SSE}_1$. So training $R^2$ never decreases when you add a feature.

*Proof.* The nearest point of a bigger set is at least as near. ∎

### Going deeper: how to actually compute it

Never form $(X^\top X)^{-1}$. Forming $X^\top X$ squares the condition number,
$\kappa(X^\top X) = \kappa(X)^2$, so a mildly ill-conditioned design ($\kappa(X) = 10^6$) becomes hopeless in double precision ($10^{12}$, leaving about four reliable digits).
The standard method is the **QR factorisation** $X = QR$, with $Q \in \mathbb R^{n\times d}$ having orthonormal columns
and $R$ upper triangular. Then $C(X) = C(Q)$ and

$$
\hat{\mathbf y} = QQ^\top\mathbf y, \qquad R\,\mathbf w^* = Q^\top\mathbf y \quad (\text{back-substitution}) .
$$

This is Theorem 2's construction, done by a stable algorithm (Householder reflections). Here $P = QQ^\top$, which
makes symmetry and idempotence obvious. Library routines (`numpy.linalg.lstsq`, `scipy.linalg.lstsq`)
use QR or the SVD, and the SVD also handles rank-deficient $X$ by returning $X^+\mathbf y$.

**Other inner products.** Weighted least squares minimises $\sum_i c_i (y_i - \mathbf x_i^\top\mathbf w)^2 = (\mathbf y - X\mathbf w)^\top C(\mathbf y - X\mathbf w)$ with
$C = \operatorname{diag}(c_i) \succ 0$. That is ordinary least squares in the inner product $\langle\mathbf a, \mathbf b\rangle_C = \mathbf a^\top C\mathbf b$.
Every theorem above goes through with "perpendicular" meaning $C$-perpendicular, giving
$X^\top C X\mathbf w = X^\top C\mathbf y$.

## 8. Pitfalls

- **Looking for the right angle in the scatter plot.** It's in $\mathbb R^n$. In the scatter plot, the residuals are vertical, and the fitted line is not perpendicular to them.
- **"The fit isn't unique because $X^\top X$ is singular."** The weights aren't; the fit $\hat{\mathbf y}$ always is.
- **Quoting $R^2$ for a model without an intercept.** The variance split needs $\mathbf 1 \in C(X)$. Without it, $R^2$ as defined can be negative, and software often silently switches to an uncentred version.
- **Reading a high training $R^2$ as a good model.** By Theorem 7 it can only go up as columns are added. With $d = n$ independent columns, $R^2 = 1$ for any $\mathbf y$, including pure noise.
- **Inverting $X^\top X$ in code.** It's correct algebra and bad numerics. Use `lstsq` or QR.
- **Forgetting what "least squares" is least about.** Squared distance weights large residuals heavily, so one outlier with high leverage can move the whole fit (the tour of <a href="/math/statistics/choosing-a-loss/">choosing a loss</a> races squared against absolute error).

## 9. Simulation

[`sims/least_squares.py`](/math/linalg/least-squares-projection/sims/least_squares/) fits the hook's data
three ways (normal equations, QR, `lstsq`), checks the right angle $X^\top\mathbf r = \mathbf 0$, verifies
$P^2 = P$, $\operatorname{tr} P = d$ and the leverages, then shows the variance split and
$R^2 = \operatorname{corr}^2$. It ends with an ill-conditioned design, where solving the normal
equations loses about twice as many digits as QR.

## 12. Connections

- **← <Ref to="math/linalg/vectors-and-dot-product">vectors and the dot product</Ref>:** squared error is squared distance, and the 1-D projection $\frac{\mathbf a\cdot\mathbf y}{\mathbf a\cdot\mathbf a}\mathbf a$ is Theorem 2 with one basis vector.
- **← <Ref to="math/linalg/matrices-as-maps">matrices as maps</Ref>:** $X$ maps weights to predictions, and $C(X)$ is its image.
- **← <Ref to="math/calculus/gradients">gradients and the loss bowl</Ref>:** the normal equations are $\nabla\,\text{SSE} = \mathbf 0$, and the bowl's single bottom is Theorem 1.
- **→ <Ref to="ml/classical/linear-regression">linear regression</Ref>:** the model this chapter solves exactly.
- **→ <a href="/math/statistics/choosing-a-loss/">choosing a loss</a>:** why squared error, and what $R^2$ measures.
- **→ <a href="/math/linalg/eigen-svd-pca/">eigenvectors, SVD and PCA</a>:** the pseudoinverse, and PCA as projection onto the best $k$-dimensional subspace.
- **→ <a href="/ml/classical/regularisation/">regularisation</a>:** ridge regression adds $\lambda I$ to $X^\top X$, which makes it invertible and shrinks the weights.

## Further reading

- Strang, *Introduction to Linear Algebra*, §4.2–4.3: projections and least squares, with the same pictures.
- Boyd and Vandenberghe, *Introduction to Applied Linear Algebra* (VMLS), ch. 12: least squares with many applications. Free online.
- Hastie, Tibshirani and Friedman, *The Elements of Statistical Learning*, §3.2 and Fig. 3.2: the projection picture, the hat matrix and QR.
- Trefethen and Bau, *Numerical Linear Algebra*, Lectures 11 and 18–19: why QR, and how conditioning enters least squares.
