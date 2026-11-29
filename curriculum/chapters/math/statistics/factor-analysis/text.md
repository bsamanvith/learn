# Factor analysis and latent variables

Six tests of reading, vocabulary, arithmetic and so on are all positively correlated. One explanation is that a single hidden ability feeds all of them, and each
test adds its own noise. Factor analysis turns that explanation into a model: a few unobserved **factors** produce all the correlations, and each variable has
independent noise of its own size. It looks like <Ref to="math/linalg/pca">principal component analysis</Ref>, and with equal noise on every variable it reduces to
it, but the difference matters: PCA explains *variance*, factor analysis explains *covariance*, and one very noisy variable can capture a principal component
but not a factor.

## 1. Hook: what does the first component measure?

Six standardised tests depend on one ability $z$ with loadings $\lambda = (0.9, 0.8, 0.7, 0.6, 0.5, 0.4)$: test $i$ is $\lambda_iz + \varepsilon_i$ with
$\operatorname{var}\varepsilon_i = 1 - \lambda_i^2$. The ability accounts for $\frac16\sum\lambda_i^2 = 45\%$ of the total variance.

- The first principal component of the population correlation matrix explains **53%**, and its loadings are $(0.88, 0.83, 0.77, 0.69, 0.60, 0.50)$. The weak tests look
  stronger than they are: test 6 gets 0.50 instead of 0.40.
- Now analyse covariances and make test 6 noisy, with unique variance 4 instead of 0.84. Its connection to the ability hasn't changed. But the first principal
  component swings **52°** towards test 6, and loads 1.93 on it and 0.45 on the best test.
- Maximum-likelihood factor analysis recovers $(0.9, 0.8, 0.7, 0.6, 0.5, 0.4)$ exactly in both cases.

PCA finds the direction of largest variance, and noise is variance. Factor analysis gives each variable its own noise term, so only variance *shared* between
variables can be credited to a factor.

## 2. Intuition: shared variance only

Look at one correlation matrix. If one factor drives everything, $r_{ij} = \lambda_i\lambda_j$ for $i \ne j$: every off-diagonal entry is a product. That is a strong
constraint. Spearman's **tetrad** condition $r_{12}r_{34} - r_{13}r_{24} = 0$ follows, since both products equal $\lambda_1\lambda_2\lambda_3\lambda_4$. The diagonal,
the variances, plays no part in the fit: whatever is left over after the shared part is attributed to the variable's own noise.

PCA does the opposite. It fits the whole matrix, diagonal included, with a low-rank approximation. When noise variances differ, the diagonal is where they show up,
and PCA spends its components explaining them.

## 3. Definitions

The **factor model** for $x \in \mathbb R^p$ with $k < p$ factors is

$$x = \mu + \Lambda z + \varepsilon, \qquad z \sim N_k(0, I_k), \qquad \varepsilon \sim N_p(0, \Psi), \qquad \Psi = \operatorname{diag}(\psi_1, \dots, \psi_p),$$

with $z$ and $\varepsilon$ independent. $\Lambda$ ($p \times k$) holds the **loadings**, $\psi_i$ is the **uniqueness** of variable $i$ and
$h_i^2 = \sum_j\lambda_{ij}^2$ its **communality**. Then

$$x \sim N_p(\mu, \Sigma), \qquad \Sigma = \Lambda\Lambda^\top + \Psi, \qquad \operatorname{cov}(x, z) = \Lambda.$$

Given $n$ observations with sample covariance $S$, the log-likelihood (up to constants) is

$$\ell(\Lambda, \Psi) = -\tfrac n2\big(\log\det\Sigma + \operatorname{tr}(\Sigma^{-1}S)\big).$$

**Probabilistic PCA** is the special case $\Psi = \sigma^2I$.

**Rotation.** For orthogonal $R$, $(\Lambda R)(\Lambda R)^\top = \Lambda\Lambda^\top$, so $\Lambda$ and $\Lambda R$ fit equally well. **Varimax** chooses $R$ to
maximise

$$V(\Lambda R) = \sum_{j=1}^k\Big[\sum_{i=1}^p\tilde\lambda_{ij}^4 - \tfrac1p\Big(\sum_{i=1}^p\tilde\lambda_{ij}^2\Big)^2\Big], \qquad \tilde\Lambda = \Lambda R,$$

the spread of the squared loadings in each column, which is largest when each variable loads mostly on one factor.

**Counting.** $\Sigma$ has $p(p + 1)/2$ entries; the model has $pk + p$ parameters, of which $k(k - 1)/2$ are lost to rotation. The difference

$$\nu = \tfrac12\big((p - k)^2 - (p + k)\big)$$

is the number of constraints the model puts on $\Sigma$, and the degrees of freedom of the likelihood-ratio test of $k$ factors against an unrestricted $\Sigma$.

## 4. Worked examples

### (a) One factor by hand

Three variables with one factor have $r_{12} = \lambda_1\lambda_2$, $r_{13} = \lambda_1\lambda_3$, $r_{23} = \lambda_2\lambda_3$, so

$$\lambda_1^2 = \frac{r_{12}r_{13}}{r_{23}}.$$

With $r_{12} = 0.72$, $r_{13} = 0.63$, $r_{23} = 0.56$: $\lambda_1^2 = 0.81$, $\lambda_1 = 0.9$, $\psi_1 = 0.19$, and likewise $\lambda_2 = 0.8$, $\lambda_3 = 0.7$. Here
$\nu = 0$: three loadings and three uniquenesses fit three correlations and three variances exactly.

Now take $r_{12} = r_{13} = 0.8$, $r_{23} = 0.5$. Then $\lambda_1^2 = 0.64/0.5 = 1.28$, so $\psi_1 = -0.28$: no proper one-factor model fits. Maximum likelihood
stops at the boundary $\psi_1 = 0$. That is a **Heywood case**, and with small samples it happens even when the model is right: with loadings
$(0.99, 0.7, 0.6, 0.5)$ and $n = 60$, the fitted $\hat\psi_1$ is $0.003$.

### (b) Probabilistic PCA in closed form

Take $p = 6$, a $6 \times 2$ matrix $W$ and $\Sigma = WW^\top + 0.3I$. The eigenvalues of $\Sigma$ are $3.241, 2.159, 0.3, 0.3, 0.3, 0.3$: the noise lifts every
eigenvalue by $\sigma^2$, and the $p - k$ directions without signal have eigenvalue exactly $\sigma^2$. Tipping and Bishop's solution reads it off:

$$\hat\sigma^2 = \frac1{p - k}\sum_{j > k}d_j = 0.3, \qquad \hat W = U_k(D_k - \hat\sigma^2I)^{1/2}R,$$

and $\hat W\hat W^\top = WW^\top$. The columns of $\hat W$ span the top principal subspace: PCA *is* the maximum-likelihood estimate when noise is isotropic.

### (c) Rotation

Two factors, "verbal" and "quantitative", with loadings

$$\Lambda = \begin{pmatrix}0.8 & 0.75 & 0.7 & 0.1 & 0.2 & 0.05\\ 0.1 & 0.15 & 0 & 0.8 & 0.7 & 0.75\end{pmatrix}^\top.$$

Rotate by 35°. Every variable now loads 0.47–0.71 on the first factor and the second contrasts the two groups; $\Lambda R(\Lambda R)^\top = \Lambda\Lambda^\top$, so the
data can't tell. The varimax criterion is 0.93 for the original loadings and 0.12 for the rotated ones, and maximising it over the angle undoes the rotation
to within a degree. Varimax finds the simple structure because the truth *has* simple structure; it is a choice of description, not a discovery.

### (d) How many factors?

The likelihood-ratio statistic with Bartlett's correction,

$$\Big(n - 1 - \frac{2p + 4k + 5}6\Big)\big(\log\det\hat\Sigma - \log\det S\big) \approx \chi^2_\nu,$$

applied to $n = 300$ draws from the two-factor model in (c):

| $k$ | statistic | $\nu$ | $p$-value |
|---|---|---|---|
| 1 | 243.1 | 9 | $3 \times 10^{-47}$ |
| 2 | 7.7 | 4 | 0.10 |

One factor is rejected and two are enough. Under a true one-factor model with $n = 200$, the test rejects at the 5% level in 5.1% of 2,000 simulations.

## 5. Faded example

Eight variables, and you want to know how many factors the data can test.

1. With $k = 1$: $\nu = \frac12\big((8 - 1)^2 - (8 + 1)\big) = $ ___ . *(20)*
2. With $k = 3$: $\nu = \frac12(25 - 11) = $ ___ . *(7)*
3. With $k = 4$: $\nu = \frac12(16 - 12) = $ ___ . *(2)*
4. With $k = 5$, $\nu = \frac12(9 - 13) < 0$, which means the model has ___ parameters than $\Sigma$ has free entries, and is not identified. *(more)*
5. So the largest number of factors an 8-variable correlation matrix can test is ___ . *(4)*

## 6. Quick checks

1. Under a one-factor model, what is $r_{ij}$ for $i \ne j$? *($\lambda_i\lambda_j$.)*
2. Why does a very noisy variable dominate the first principal component but not the factor? *(PCA fits the diagonal of $\Sigma$ too, so it explains noise variance; factor analysis puts each variable's noise in its own $\psi_i$.)*
3. When is PCA the maximum-likelihood factor analysis? *(When the uniquenesses are all equal: probabilistic PCA.)*
4. Why are loadings not unique? *($\Lambda R$ gives the same $\Sigma$ for every orthogonal $R$.)*
5. What is a Heywood case? *(A fitted uniqueness at or below 0.)*

## 7. Theory

### Maximum likelihood and its stationary equations

Differentiating $\ell$ gives the stationary equations

$$\Sigma^{-1}(\Sigma - S)\Sigma^{-1}\Lambda = 0, \qquad \operatorname{diag}\big(\Sigma^{-1}(\Sigma - S)\Sigma^{-1}\big) = 0.$$

With $\Psi$ fixed, the first has a closed-form solution: the columns of $\Psi^{-1/2}\Lambda$ are eigenvectors of $\Psi^{-1/2}S\Psi^{-1/2}$ scaled by
$(\theta_j - 1)^{1/2}$, where $\theta_j$ are the top $k$ eigenvalues. So factor analysis is PCA after rescaling each variable by its own noise level; this is the precise
sense in which it ignores noisy variables. Alternating this with an update of $\Psi$ is Jöreskog's algorithm; EM is the simpler alternative below.

### EM

Treat $z_i$ as missing. Since $(x, z)$ is jointly Gaussian,

$$\mathbb E[z \mid x] = B(x - \mu), \qquad B = \Lambda^\top\Sigma^{-1} = (I + \Lambda^\top\Psi^{-1}\Lambda)^{-1}\Lambda^\top\Psi^{-1}, \qquad \operatorname{cov}(z \mid x) = I - B\Lambda.$$

Averaging over the data, the expected complete-data sufficient statistics are $\frac1n\sum_i\mathbb E[(x_i - \bar x)z_i^\top] = SB^\top$ and
$\frac1n\sum_i\mathbb E[z_iz_i^\top] = I - B\Lambda + BSB^\top =: G$. The M-step regresses $x$ on the imputed factors:

$$\Lambda_{\text{new}} = SB^\top G^{-1}, \qquad \Psi_{\text{new}} = \operatorname{diag}\big(S - \Lambda_{\text{new}}BS\big).$$

Each iteration costs $O(p^2k)$ with the Woodbury form of $\Sigma^{-1}$ and never decreases the likelihood (see <a href="/ml/classical/clustering-and-em/">EM for
mixtures</a> for the general argument). It converges linearly, at a rate set by the fraction of information that is missing; when a uniqueness approaches 0 the
factor is nearly observed through that variable, yet EM slows sharply: on the hook's population covariance it needs 48 iterations with $\lambda_1 = 0.9$ and about 18,700 with $\lambda_1 = 0.999$.

### Probabilistic PCA

With $\Psi = \sigma^2I$, write $S = UDU^\top$. Tipping and Bishop show that every stationary point has $W = U_K(D_K - \sigma^2I)^{1/2}R$ for some set $K$ of $k$
eigenvectors, and that the maximum uses the top $k$. The profile likelihood in $\sigma^2$ is then maximised by the mean of the discarded eigenvalues. As $\sigma^2 \to 0$,
$\mathbb E[z \mid x] \to (W^\top W)^{-1}W^\top(x - \mu)$, the orthogonal projection onto the principal subspace: PCA is the zero-noise limit, and the posterior mean
shrinks the projection towards 0 when $\sigma^2 > 0$.

### Identifiability

Rotation is the only non-uniqueness to worry about when $k$ is small relative to $p$. Anderson and Rubin's sufficient condition: if, after deleting any row of $\Lambda$,
the remaining rows can be split into two disjoint sets each containing a nonsingular $k \times k$ submatrix, then $\Lambda\Lambda^\top$ and $\Psi$ are uniquely determined by
$\Sigma$. This needs $p \ge 2k + 1$. For $k = 1$ it says: at least three nonzero loadings. Fixing the rotation is a convention: maximum-likelihood software reports
the $\Lambda$ with $\Lambda^\top\Psi^{-1}\Lambda$ diagonal, and varimax or an oblique rotation (promax, oblimin, which allow correlated factors) is applied afterwards for
interpretation.

### Factor scores

The factors are random, so they are predicted, not estimated. The regression (Thomson) score $\hat z = B(x - \mu)$ is the posterior mean; in the hook's model its
correlation with $z$ is $\sqrt{\lambda^\top\Sigma^{-1}\lambda} = 0.943$, against 0.907 for the plain sum of the six tests, because it weights test $i$ in proportion to
$\lambda_i/\psi_i$. Bartlett's score $(\Lambda^\top\Psi^{-1}\Lambda)^{-1}\Lambda^\top\Psi^{-1}(x - \mu)$ is unbiased given $z$ instead.

## 8. Pitfalls

- **Reading PCA loadings as factor loadings**: PCA loadings are inflated for weak variables and pulled towards noisy ones.
- **Treating a rotation as a finding**: the likelihood is the same for every rotation; varimax describes, it doesn't discover.
- **Choosing $k$ by "eigenvalues greater than 1"**: it is a rule of thumb with no statistical basis and often over-extracts; use the likelihood-ratio test, an
  information criterion or parallel analysis.
- **Ignoring Heywood cases**: a uniqueness at 0 means the fit has hit a boundary, usually because the sample is small or $k$ is too large; the usual $\chi^2$ test is then
  invalid.
- **Interpreting factors causally**: the model only says the covariance has this structure; very different causal stories (for example many small overlapping
  influences, as Thomson argued against Spearman) produce the same matrix.

## 9. Simulation

`sims/factor_analysis.py` fits factor analysis by EM. It reproduces the hook (PCA versus factor-analysis loadings, and what a noisy variable does to each), checks
the probabilistic-PCA closed form, rotates a two-factor solution and recovers it by varimax, runs the likelihood-ratio test for $k = 1, 2$ and its size, produces a
Heywood case, and compares factor scores. The tour's figures fit both methods live as you make one variable noisier, and rotate the loadings by hand against the
varimax criterion.

## 12. Connections

- Factor analysis with $\Psi = \sigma^2I$ is <Ref to="math/linalg/pca">PCA</Ref>; with $\Psi$ fixed it is PCA of the noise-rescaled data.
- It models the covariance matrix studied in [multivariate analysis](/math/statistics/multivariate-analysis/); [Gaussian graphical models](/math/statistics/gaussian-graphical-models/)
  model its inverse instead.
- EM here is the Gaussian twin of [EM for mixtures](/ml/classical/clustering-and-em/), and the linear Gaussian ancestor of variational autoencoders, which replace
  $\Lambda z$ by a neural network.

## Further reading

- Mardia, Kent and Bibby, *Multivariate Analysis*, ch. 9, for the theory in one chapter.
- Bartholomew, Knott and Moustaki, *Latent Variable Models and Factor Analysis*, for the modern latent-variable view.
- Tipping and Bishop (1999), for probabilistic PCA; Bishop, *Pattern Recognition and Machine Learning*, §12.2, for the same with EM.
