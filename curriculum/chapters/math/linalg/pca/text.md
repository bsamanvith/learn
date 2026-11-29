# Principal component analysis

The tour turned a line through a cloud of points and found that the direction of greatest spread
is also the direction of least loss. This text proves that for any number of components, derives
PCA three ways (maximum variance, minimum reconstruction error, and the SVD of the data matrix),
shows that the new coordinates are uncorrelated, discusses how many components to keep and why
units matter, and derives the maximum-likelihood solution of probabilistic PCA.

Notation: data points $\mathbf x_1, \dots, \mathbf x_n \in \mathbb R^d$ with mean $\bar{\mathbf x}$. The **centred data matrix**
$X \in \mathbb R^{n\times d}$ has rows $(\mathbf x_i - \bar{\mathbf x})^\top$. The **sample covariance** is

$$
S = \frac1n\sum_{i=1}^n(\mathbf x_i - \bar{\mathbf x})(\mathbf x_i - \bar{\mathbf x})^\top = \frac1nX^\top X ,
$$

with eigenvalues $\lambda_1 \ge \dots \ge \lambda_d \ge 0$ and orthonormal eigenvectors $\mathbf q_1, \dots, \mathbf q_d$. (Using $\frac1{n-1}$ instead
rescales every $\lambda$ by the same factor and changes no direction.) A $k$-dimensional subspace is represented by
$W \in \mathbb R^{d\times k}$ with orthonormal columns, and the projection onto it is $WW^\top$.

## 1. Hook: a thousand numbers that are really three

A sensor array records 10 numbers per second. Looking at the raw columns, each one wobbles, and
they're all somewhat correlated. Behind the scenes (this is the simulation's example) the 10
readings are mixtures of just 3 hidden signals, plus a little independent noise in each sensor. How
would you discover, from the data alone, that there are 3 signals, and recover the 3-dimensional
space they live in?

The covariance matrix's eigenvalues come out as $12.7, 8.2, 4.5$, and then seven values between
$0.08$ and $0.10$. Three directions carry 97.6% of the variance; the rest is noise at level $0.09$.
PCA finds the 3-dimensional subspace, and the theorems below say it's the best possible one.

## 2. Intuition: a shadow and a remainder

Project each centred point onto a direction $\mathbf w$ (a unit vector). The point splits into two
perpendicular pieces: its *shadow* $(\mathbf w^\top\mathbf x)\mathbf w$ along the line, and the *remainder*
perpendicular to it. By Pythagoras,

$$
\lVert\mathbf x\rVert^2 = (\mathbf w^\top\mathbf x)^2 + \lVert\mathbf x - (\mathbf w^\top\mathbf x)\mathbf w\rVert^2 .
$$

Average over the data. The left side is the total variance, which doesn't depend on $\mathbf w$. So
the variance of the shadows and the mean squared remainder always add up to the same number.
Whatever makes one big makes the other small. That's why "keep the most information" and "throw
away the least" can't disagree.

And the variance of the shadows is $\mathbf w^\top S\mathbf w$, a <Ref to="math/linalg/spectral-theorem#rayleigh">Rayleigh quotient</Ref>,
which the spectral theorem maximises: the best direction is the top eigenvector of the covariance.

Limits of the picture: PCA finds *linear* structure only (a circle of points has no good line), it
finds directions of large variance whether or not they are interesting (a large-scale nuisance
variable wins), and it depends on the units of each feature (§8).

## 3. Definition

**Principal components.** The $j$-th *principal direction* is $\mathbf q_j$, the eigenvector of $S$ for its $j$-th largest
eigenvalue. The $j$-th *score* of a point is $t_j = \mathbf q_j^\top(\mathbf x - \bar{\mathbf x})$, and $\lambda_j$ is the *variance explained* by
component $j$. PCA with $k$ components replaces each point by

$$
\hat{\mathbf x} = \bar{\mathbf x} + \sum_{j\le k}t_j\,\mathbf q_j = \bar{\mathbf x} + W_kW_k^\top(\mathbf x - \bar{\mathbf x}), \qquad W_k = (\mathbf q_1 \mid \dots \mid \mathbf q_k).
$$

**Two objectives.** For a subspace with orthonormal basis $W \in \mathbb R^{d\times k}$:

$$
\text{kept variance } V(W) = \frac1n\sum_i\lVert W^\top(\mathbf x_i - \bar{\mathbf x})\rVert^2 = \operatorname{tr}(W^\top SW), \qquad
\text{reconstruction error } E(W) = \frac1n\sum_i\lVert(I - WW^\top)(\mathbf x_i - \bar{\mathbf x})\rVert^2 .
$$

The variance of a projection uses the rules of <Ref to="math/probability/probability-for-ml">variance and covariance</Ref>:
$\operatorname{Var}(\mathbf w^\top\mathbf x) = \mathbf w^\top\operatorname{Cov}(\mathbf x)\,\mathbf w$.

**Fraction of variance explained** by $k$ components: $\sum_{j\le k}\lambda_j/\sum_{j\le d}\lambda_j$.

## 4. Worked examples

### (a) Four points

$\mathbf x_i = (3, 3), (-3, -3), (1, -1), (-1, 1)$: the mean is $\mathbf 0$, and

$$
S = \frac14\begin{pmatrix} 9 + 9 + 1 + 1 & 9 + 9 - 1 - 1 \\ 9 + 9 - 1 - 1 & 9 + 9 + 1 + 1\end{pmatrix} = \begin{pmatrix} 5 & 4 \\ 4 & 5\end{pmatrix},
$$

with $\lambda_1 = 9$ along $\mathbf q_1 = (1, 1)/\sqrt2$ and $\lambda_2 = 1$ along $\mathbf q_2 = (1, -1)/\sqrt2$. Total variance $\operatorname{tr}S = 10$.

- Scores on PC1: $t_1 = \mathbf q_1^\top\mathbf x_i = 3\sqrt2, -3\sqrt2, 0, 0$. Their mean square is $36/4 = 9 = \lambda_1$ ✓.
- Reconstructions $t_1\mathbf q_1$: $(3, 3), (-3, -3), (0, 0), (0, 0)$. Residuals: $\mathbf 0, \mathbf 0, (1, -1), (-1, 1)$, with mean squared length $(0 + 0 + 2 + 2)/4 = 1 = \lambda_2$ ✓.
- Any other direction does worse. Along the $x$-axis, kept variance is $S_{11} = 5$ and the error is $5$; at $30°$ it's $5 + 4\sin60° \approx 8.46$ kept and $1.54$ lost. Always summing to $10$.

### (b) The same through the SVD

The singular values of $X$ (the four points as rows) are $6$ and $2$, so $\sigma_i^2/n = 36/4, 4/4 = 9, 1$ ✓, and the rows of $V^\top$
are $\pm(1, 1)/\sqrt2$ and $\pm(1, -1)/\sqrt2$. The scores are the columns of $U\Sigma$: $\pm(3\sqrt2, -3\sqrt2, 0, 0)$ and $\pm(0, 0, \sqrt2, -\sqrt2)$
(software picks the signs).

### (c) The hook's ten sensors

For data built as $\mathbf x = A\mathbf z + 0.3\,\boldsymbol\varepsilon$ with $\mathbf z \in \mathbb R^3$ standard normal, $A$ a random $10\times3$ mixing matrix and
$\boldsymbol\varepsilon$ standard normal in $\mathbb R^{10}$, the simulation finds eigenvalues $12.69, 8.21, 4.47, 0.099, \dots, 0.082$. The cumulative
fractions are $48.8\%, 80.4\%, 97.6\%, 98.0\%, \dots$. The reconstruction error with $k$ components equals $\sum_{j>k}\lambda_j$ exactly:
$13.30, 5.09, 0.63, 0.53$ for $k = 1, 2, 3, 4$. Past $k = 3$ each component removes only noise.

## 5. Faded example

Centred points $(4, 2), (-4, -2), (1, -2), (-1, 2)$.

1. $S = \frac14X^\top X = \underline{\quad}$.
2. $\operatorname{tr}S = \underline{\quad}$, $\det S = \underline{\quad}$, so $\lambda_1 = \underline{\quad}$, $\lambda_2 = \underline{\quad}$.
3. $S - \lambda_1I = \underline{\quad}$, so PC1 $\propto \underline{\quad}$.
4. PC1 keeps $\underline{\quad}\%$ of the variance, and the mean squared reconstruction error with one component is $\underline{\quad}$.

<details><summary>Check</summary>

1. $\frac14\begin{pmatrix} 34 & 12 \\ 12 & 16\end{pmatrix} = \begin{pmatrix} 8.5 & 3 \\ 3 & 4\end{pmatrix}$.
2. $12.5$, $34 - 9 = 25$; $\lambda = (12.5 \pm \sqrt{156.25 - 100})/2 = (12.5 \pm 7.5)/2$, so $10$ and $2.5$.
3. $\begin{pmatrix} -1.5 & 3 \\ 3 & -6\end{pmatrix}$, so $(2, 1)$.
4. $10/12.5 = 80\%$; error $\lambda_2 = 2.5$.
</details>

## 6. Quick checks

1. What is the variance of the data projected onto a unit vector $\mathbf w$, in terms of $S$?
2. What does the sum of all eigenvalues of $S$ equal?
3. Why must the data be centred before the SVD?
4. Two features are perfectly correlated, $x_2 = 2x_1$. What does PCA find?

<details><summary>Answers</summary>

1. $\mathbf w^\top S\mathbf w$.
2. The total variance $\operatorname{tr}S = \sum_j\operatorname{Var}(x_j)$, also $\frac1n\lVert X\rVert_F^2$.
3. $\frac1nX^\top X$ is the covariance only for centred $X$. Uncentred, the top singular vector mostly points at the mean.
4. All the variance on PC1 $\propto (1, 2)$, and $\lambda_2 = 0$: the data is exactly one-dimensional.
</details>

## 7. Theory

**Theorem 1 (the first component).** $\max_{\lVert\mathbf w\rVert = 1}\mathbf w^\top S\mathbf w = \lambda_1$, attained at $\mathbf w = \mathbf q_1$. Given $\mathbf q_1, \dots, \mathbf q_{j-1}$, the maximum
over unit $\mathbf w$ perpendicular to them is $\lambda_j$, attained at $\mathbf q_j$.

*Proof.* The variance of the projected data is $\frac1n\sum_i(\mathbf w^\top\mathbf x_i)^2 = \mathbf w^\top S\mathbf w$ (with centred $\mathbf x_i$). The first claim is Rayleigh's
theorem for the symmetric PSD matrix $S$. For the second, write $\mathbf w = \sum_{\ell\ge j}c_\ell\mathbf q_\ell$; then $\mathbf w^\top S\mathbf w = \sum_{\ell\ge j}\lambda_\ell c_\ell^2 \le \lambda_j$. ∎

**Theorem 2 (variance and error are complementary).** For any $W$ with orthonormal columns, $V(W) + E(W) = \operatorname{tr}S$.

*Proof.* For centred $\mathbf x$, $WW^\top\mathbf x$ and $(I - WW^\top)\mathbf x$ are perpendicular (since $W^\top(I - WW^\top) = 0$), so
$\lVert\mathbf x\rVert^2 = \lVert WW^\top\mathbf x\rVert^2 + \lVert(I - WW^\top)\mathbf x\rVert^2$, and $\lVert WW^\top\mathbf x\rVert = \lVert W^\top\mathbf x\rVert$ because $W$ has orthonormal columns.
Average over the data: $\frac1n\sum\lVert\mathbf x_i\rVert^2 = \operatorname{tr}(\frac1nX^\top X) = \operatorname{tr}S$. ∎

**Theorem 3 (the best $k$-dimensional subspace).** Over all $W \in \mathbb R^{d\times k}$ with $W^\top W = I$,

$$
\max_W\operatorname{tr}(W^\top SW) = \lambda_1 + \dots + \lambda_k, \qquad \min_WE(W) = \lambda_{k+1} + \dots + \lambda_d,
$$

both attained at $W_k = (\mathbf q_1 \mid \dots \mid \mathbf q_k)$, and uniquely (as a subspace) if $\lambda_k > \lambda_{k+1}$.

*Proof.* Write $\operatorname{tr}(W^\top SW) = \sum_j\lambda_j\lVert W^\top\mathbf q_j\rVert^2 = \sum_j\lambda_jc_j$ with $c_j = \lVert W^\top\mathbf q_j\rVert^2$. Each $c_j \in [0, 1]$, being the squared
length of the projection of the unit vector $\mathbf q_j$ onto $C(W)$, and $\sum_jc_j = \lVert W^\top Q\rVert_F^2 = \lVert W\rVert_F^2 = k$. A weighted sum $\sum\lambda_jc_j$ with
weights in $[0, 1]$ summing to $k$ is at most $\lambda_1 + \dots + \lambda_k$ (move weight from smaller to larger $\lambda$'s; if $\lambda_k > \lambda_{k+1}$, any weight on
$j > k$ strictly loses). $W_k$ gives $c_j = 1$ for $j \le k$. The statement for $E$ follows from Theorem 2. ∎

*Second proof, through Eckart–Young.* $E(W) = \frac1n\lVert X - XWW^\top\rVert_F^2$, and $XWW^\top$ has rank $\le k$. By
<Ref to="math/linalg/svd#eckart-young">Eckart–Young</Ref>, $\lVert X - B\rVert_F^2 \ge \sum_{j>k}\sigma_j^2$ for every rank-$k$ $B$, with equality at
$X_k = XV_kV_k^\top$. And $\sigma_j^2/n = \lambda_j$ (Theorem 4). ∎

**Theorem 4 (PCA is the SVD of the centred data).** If $X = U\Sigma V^\top$, then $S = V(\Sigma^\top\Sigma/n)V^\top$: the principal directions are the columns of $V$,
$\lambda_j = \sigma_j^2/n$, and the score matrix is $T = XV = U\Sigma$.

*Proof.* $S = \frac1nX^\top X = \frac1nV\Sigma^\top U^\top U\Sigma V^\top = V\frac{\Sigma^\top\Sigma}{n}V^\top$, a spectral decomposition with orthogonal $V$. And $XV = U\Sigma V^\top V = U\Sigma$. ∎

**Theorem 5 (scores are uncorrelated).** The scores have sample covariance $\frac1nT^\top T = \operatorname{diag}(\lambda_1, \dots, \lambda_d)$.

*Proof.* $\frac1nT^\top T = \frac1nV^\top X^\top XV = V^\top SV = \Lambda$. ∎

So PCA is the rotation of the axes that makes the covariance diagonal. Scaling each score by $1/\sqrt{\lambda_j}$ as well gives
**whitened** data with covariance $I$ (the *Mahalanobis* or *PCA whitening* transform $\Lambda^{-1/2}V^\top$).

**Theorem 6 (probabilistic PCA, Tipping and Bishop).** Model $\mathbf x = W\mathbf z + \boldsymbol\mu + \boldsymbol\varepsilon$ with $W \in \mathbb R^{d\times k}$, $\mathbf z \sim \mathcal N(\mathbf 0, I_k)$, and
$\boldsymbol\varepsilon \sim \mathcal N(\mathbf 0, \sigma^2I_d)$ independent. Then $\mathbf x \sim \mathcal N(\boldsymbol\mu, C)$ with $C = WW^\top + \sigma^2I$, and the maximum-likelihood estimates are

$$
\hat{\boldsymbol\mu} = \bar{\mathbf x}, \qquad \hat\sigma^2 = \frac{1}{d - k}\sum_{j>k}\lambda_j, \qquad \hat W = W_k(\Lambda_k - \hat\sigma^2I)^{1/2}R
$$

for any $k\times k$ orthogonal $R$ (assuming $\lambda_k > \hat\sigma^2$).

*Proof sketch.* The log-likelihood is $-\frac n2\big[d\log2\pi + \log\det C + \operatorname{tr}(C^{-1}S)\big]$. Setting its gradient in $W$ to zero gives $SC^{-1}W = W$.
Write $W = ULR^\top$ (an SVD, with $L$ diagonal): the stationarity condition says each column of $U$ is an eigenvector of $S$, with $\ell_j^2 = \lambda_{i_j} - \sigma^2$.
Substituting back, the likelihood is largest when the chosen eigenvectors are the top $k$, and the $\sigma^2$-equation then gives the average of the rest.
Tipping and Bishop (1999) give the details, including that all other stationary points are saddles. ∎

So the noise variance is estimated as the average variance in the discarded directions (the simulation recovers $0.0895$ against the
true $0.09$), and as $\sigma^2 \to 0$ the posterior mean of $\mathbf z$ given $\mathbf x$ becomes the PCA projection. Because it is a density, PPCA can
be compared across $k$ by likelihood or BIC, fitted by EM when values are missing, and mixed (mixtures of PPCA).

### Going deeper

**Choosing $k$ rigorously.** For pure noise (i.i.d. entries with variance $\sigma^2$, $n$ points in $d$ dimensions, $d/n \to \gamma$), the sample eigenvalues
don't all equal $\sigma^2$: they spread over the Marchenko–Pastur interval $\sigma^2[(1 - \sqrt\gamma)^2, (1 + \sqrt\gamma)^2]$. A signal eigenvalue is
detectable only if it exceeds the edge $\sigma^2(1 + \sqrt\gamma)^2$ (the BBP phase transition), and below a threshold the estimated direction is
asymptotically orthogonal to the true one. So "keep eigenvalues above the noise bulk" is a principled rule, and in high dimensions PCA
needs $n \gtrsim d$ samples to work at all.

**Kernel PCA.** The scores depend on the data only through inner products $\mathbf x_i^\top\mathbf x_j$ (eigenvectors of the $n\times n$ Gram matrix $XX^\top$ give
$U$, then $T = U\Sigma$). Replacing them by a kernel $k(\mathbf x_i, \mathbf x_j)$ gives PCA in a feature space, which finds nonlinear structure such
as the circle that linear PCA misses.

**Autoencoders.** A linear autoencoder $\hat{\mathbf x} = D E\mathbf x$ with a $k$-dimensional bottleneck, trained on squared error, learns a $DE$ whose
image is the top-$k$ principal subspace (Baldi and Hornik, 1989), though $D$ and $E$ themselves are only determined up to an invertible
$k\times k$ change of basis. Nonlinear autoencoders and <a href="/ml/generative/vaes/">VAEs</a> generalise PCA and PPCA respectively.

## 8. Pitfalls

- **Not centring.** Then $\frac1nX^\top X$ is a second-moment matrix, not a covariance, and PC1 points roughly at the mean.
- **Mixing units.** PCA maximises variance, which depends on scale. In the simulation, with height in cm and weight in kg, PC1 is $(0.47, 0.88)$; with height in metres it becomes $(0.003, 1.00)$, weight alone. Standardised, it's $(0.71, 0.71)$. With mixed units, standardise (PCA on the correlation matrix) unless the units are genuinely comparable.
- **Reading components as causes.** Principal directions are orthogonal by construction, and real factors needn't be. Rotations (varimax) or independent component analysis answer different questions.
- **High variance is not high relevance.** For classification, the most discriminative direction can have tiny variance. PCA ignores labels; Fisher's discriminant uses them.
- **Using PCA on test data fitted to all the data.** Fit the mean and components on the training set only, then apply that transform to the test set, or information leaks.
- **Signs and order across runs.** Software may flip the sign of any component, and near-equal eigenvalues can swap. Don't compare raw components across fits without aligning them.

## 9. Simulation

[`sims/pca.py`](/math/linalg/pca/sims/pca/) computes the four-point example (and its variance/error split at five angles), the same
through the SVD, the faded example, the ten-sensor data with its scree, cumulative variance and the exact error identity for
$k = 1..4$, the uncorrelated scores, the units example, the PPCA noise estimate, and power iteration for PC1 without forming $S$.

## 12. Connections

- **← <Ref to="math/linalg/svd">the SVD</Ref>:** PCA is the SVD of the centred data matrix, and Eckart–Young is Theorem 3.
- **← <Ref to="math/linalg/spectral-theorem#rayleigh">the Rayleigh quotient</Ref>:** the first component maximises it.
- **← <Ref to="math/probability/probability-for-ml">variance and covariance</Ref>:** $\operatorname{Var}(\mathbf w^\top\mathbf x) = \mathbf w^\top\Sigma\mathbf w$.
- **→ <a href="/ml/classical/pca-in-practice/">PCA in practice</a>:** scaling, choosing $k$, visualisation and preprocessing on real data.
- **→ <a href="/ml/generative/vaes/">variational autoencoders</a>:** probabilistic PCA with a nonlinear decoder.
- **→ <a href="/math/linalg/conditioning-and-norms/">conditioning</a>:** whitening with $\Lambda^{-1/2}V^\top$ is the preconditioner that makes a quadratic round.

## Further reading

- Bishop, *Pattern Recognition and Machine Learning*, ch. 12: PCA from both objectives, probabilistic PCA and its EM algorithm.
- Deisenroth, Faisal and Ong, *Mathematics for Machine Learning*, ch. 10 (free online): PCA derived three ways, carefully.
- Shlens, "A Tutorial on Principal Component Analysis" (2014): a short, readable account with the SVD connection.
- Jolliffe, *Principal Component Analysis*: the standard monograph, for choosing $k$, interpretation and variants.
