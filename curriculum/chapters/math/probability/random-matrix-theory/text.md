# Random matrix theory

Random matrix theory studies the eigenvalues and eigenvectors of matrices with random entries, in the limit
where the size grows. Its central discovery is that these spectra obey deterministic laws, the way averages
obey the law of large numbers, and that their fine structure is universal, the way sums obey the central
limit theorem. Wigner introduced it to model the energy levels of heavy nuclei. Today its most common use is
in high-dimensional statistics and machine learning, where every sample covariance, kernel matrix, Hessian and
weight matrix is a large random matrix.

This chapter covers:
- Wigner matrices and the semicircle law, by the moment method and by the Stieltjes transform;
- sample covariance matrices and the Marchenko–Pastur law;
- spiked models and the BBP phase transition for PCA;
- eigenvalue repulsion, the Tracy–Widom law and universality;
- free probability and the R-transform;
- applications: covariance estimation, double descent, and the spectra of trained networks.

## 1. Hook: noise that looks like structure

Sample $n = 4000$ vectors from $N(0, I_{2000})$. The population covariance is the identity, so every eigenvalue
"should" be 1. The sample covariance $S = \frac1n\sum_i x_ix_i^\top$ has eigenvalues ranging from 0.0867 to 2.899, and the
largest is 33 times the smallest. Their histogram has a definite shape, with sharp edges at $(1 \pm \sqrt{1/2})^2 = 0.086$
and $2.914$.

None of this is estimation error that a bigger sample removes while the ratio $d/n$ stays fixed. It is the
**Marchenko–Pastur law**, and it means that in high dimensions an analyst who reads the top eigenvalue of $S$ as
"a direction of large variance" will often be reading noise.

## 2. Intuition: many weak interactions

Why should the eigenvalues of a random matrix have a deterministic histogram? The eigenvalue distribution is
determined by the moments $\frac1n\operatorname{tr}W^k = \frac1n\sum_i\lambda_i^k$, and each trace is a sum of an enormous number of
products of entries. Like any sum of many weakly dependent terms, it concentrates around its mean. The mean is
a combinatorial count of which products survive, and that count has a limit.

Why do eigenvalues repel? A symmetric $2 \times 2$ matrix $\begin{pmatrix} a & b \\ b & c\end{pmatrix}$ has eigenvalue gap
$\sqrt{(a - c)^2 + 4b^2}$. For the gap to be tiny, two independent quantities, $a - c$ and $b$, must both be tiny,
which has probability of order $s^2$ in the plane, i.e. density of order $s$. Generic symmetric matrices avoid
degenerate eigenvalues ("von Neumann–Wigner level repulsion").

## 3. Definitions

**Empirical spectral distribution.** For a symmetric $n \times n$ matrix $M$ with eigenvalues $\lambda_1 \le \dots \le \lambda_n$, the
probability measure $\mu_M = \frac1n\sum_i\delta_{\lambda_i}$. Saying "the spectrum converges to $\mu$" means $\mu_{M_n} \to \mu$ weakly,
almost surely (see [modes of convergence](/math/probability/modes-of-convergence/)).

**Wigner matrix.** $W = \frac1{\sqrt n}H$ with $H$ symmetric, $(H_{ij})_{i < j}$ i.i.d. with mean 0 and variance 1, and
diagonal entries i.i.d. with mean 0 and finite variance, independent of the rest. The **Gaussian orthogonal
ensemble** (GOE) takes Gaussian entries with diagonal variance 2; its law is invariant under $W \mapsto OWO^\top$
for orthogonal $O$. (The complex Hermitian version is the GUE.)

**Sample covariance (Wishart) matrix.** $S = \frac1nX^\top X$ for $X$ an $n \times d$ matrix of i.i.d. mean-0, variance-1
entries, with $d/n \to \gamma$. With Gaussian entries, $nS$ is Wishart$(I, n)$.

**Stieltjes transform.** For a probability measure $\mu$ on $\mathbb R$ and $z$ in the upper half-plane,
$s_\mu(z) = \int\frac{d\mu(x)}{x - z}$. For a matrix, $s_{\mu_M}(z) = \frac1n\operatorname{tr}(M - zI)^{-1}$, the normalised trace of the
resolvent. The density is recovered by $\rho(x) = \frac1\pi\lim_{\eta \downarrow 0}\operatorname{Im}s(x + i\eta)$.

## 4. Worked examples

### Example 1: the semicircle in numbers

The semicircle density $\rho(x) = \frac{\sqrt{4 - x^2}}{2\pi}$ on $[-2, 2]$ has

$$\int_{-1}^{1}\rho = \frac{\sqrt3}{2\pi} + \frac13 = 0.609, \qquad \int x^{2k}\rho(x)\,dx = C_k = \frac{1}{k + 1}\binom{2k}{k},$$

the Catalan numbers 1, 2, 5, 14. A $2000 \times 2000$ GOE matrix had 60.95% of its eigenvalues in $[-1, 1]$, extreme
eigenvalues $-1.979$ and $1.989$, and $\frac1n\operatorname{tr}W^{2k}$ equal to 1.0015, 2.007, 5.026, 14.09. Note the normalisation:
entries of size $1/\sqrt n$ produce eigenvalues of size 1. Without it the spectrum spreads over $[-2\sqrt n, 2\sqrt n]$.

### Example 2: how bad is a sample covariance?

With $\gamma = d/n$, the Marchenko–Pastur law has mean 1, variance $\gamma$, and support $[(1 - \sqrt\gamma)^2, (1 + \sqrt\gamma)^2]$:

| $\gamma$ | 0.01 | 0.1 | 0.5 | 0.8 |
|---|---|---|---|---|
| $\lambda_-$ | 0.81 | 0.47 | 0.086 | 0.011 |
| $\lambda_+$ | 1.21 | 1.73 | 2.91 | 3.59 |
| condition number | 1.5 | 3.7 | 34 | 320 |

Even with 100 samples per dimension, sample eigenvalues spread $\pm20\%$ around the truth. For $\gamma = \frac12$, the
simulation gave eigenvalues in $[0.0867, 2.899]$, mean 0.9999 and variance 0.4999. This is why high-dimensional
covariance estimates are **shrunk** (Ledoit–Wolf, or nonlinear shrinkage that inverts Marchenko–Pastur): the
sample eigenvalues are systematically too spread out.

### Example 3: the spiked model

Let $\Sigma = I + \theta vv^\top$ and $\gamma = \frac12$, so the threshold is $\sqrt\gamma = 0.707$. Simulation with $n = 2000$, $d = 1000$:

| $\theta$ | 0.3 | 0.5 | 1 | 2 | 4 |
|---|---|---|---|---|---|
| $\lambda_{\max}$, simulated | 2.907 | 2.914 | 3.006 | 3.627 | 5.678 |
| prediction | 2.914 | 2.914 | 3.000 | 3.750 | 5.625 |
| $\langle\hat v, v\rangle^2$, simulated | 0.000 | 0.013 | 0.347 | 0.689 | 0.873 |
| prediction | 0 | 0 | 0.333 | 0.700 | 0.861 |

Below the threshold the top eigenvalue is just the bulk edge, and the top eigenvector is a random direction.
Above it, the eigenvalue overshoots the population value $1 + \theta$ (3.75 against 3 at $\theta = 2$), and the eigenvector
captures only part of the signal.

### Example 4: free addition

$A = \operatorname{diag}(1, \dots, 1, -1, \dots, -1)$, half of each, and $O$ a Haar-random orthogonal matrix. The spectrum of
$A + OAO^\top$ is the **arcsine law** with density $\frac{1}{\pi\sqrt{4 - x^2}}$ on $(-2, 2)$, which puts mass $\frac13$ on $[-1, 1]$.
For $n = 2000$ the simulation gave 0.3330. If the two matrices commuted (shared eigenvectors), the sum would have
eigenvalues $-2, 0, 2$ instead. And the sum of two independent GOE matrices had largest eigenvalue 2.824 against
$2\sqrt2 = 2.828$: a semicircle of variance 2.

## 5. Faded example

A dataset has $n = 1000$ samples of $d = 250$ standardised features. The sample covariance has top eigenvalue 3.0 and the
next one 2.24. Is there evidence of structure, and how strong is it?

1. $\gamma = d/n =$ ____.
2. Under pure noise, the bulk edge is $(1 + \sqrt\gamma)^2 =$ ____, and the largest eigenvalue fluctuates around it on the scale
   $n^{-2/3}$, a few hundredths. So 2.24 is consistent with noise, and 3.0 is ____ the edge.
3. If a single spike explains it, $(1 + \theta)(1 + \gamma/\theta) = 3$, i.e. $\theta^2 - 1.75\theta + 0.25 = 0$, so $\theta =$ ____. The
   population variance in that direction is $1 + \theta$, smaller than the observed 3.0.
4. The squared overlap of the top eigenvector with the true direction is $(1 - \gamma/\theta^2)/(1 + \gamma/\theta) =$ ____.

(Answers: 0.25; 2.25, well above; 1.59; 0.78. The top component is real but its eigenvalue overstates the signal by about
16%, and its direction is about $\sqrt{0.78} = 0.88$ aligned with the truth, an angle of about 28°.)

## 6. Quick checks

1. What is the variance of the semicircle law? *(1, the second Catalan moment $C_1$.)*
2. If $d > n$, how many eigenvalues of $S = X^\top X/n$ are exactly 0? *(At least $d - n$, since $S$ has rank at most $n$. The nonzero eigenvalues follow Marchenko–Pastur with ratio $\gamma$ after rescaling.)*
3. Why must Wigner entries be scaled by $1/\sqrt n$? *(Each row has $n$ entries; $\lVert Wx\rVert$ for a unit $x$ is a sum of $n$ terms of variance $1/n$, giving order 1.)*
4. Do eigenvalue spacings of a diagonal matrix with i.i.d. entries repel? *(No: they are independent points, with exponential spacings.)*
5. What happens to the BBP threshold as $\gamma \to 0$? *(It tends to 0: with many samples per dimension any spike is detectable.)*

## 7. Theory

### 7.1 The semicircle law by moments

**Theorem.** If $W$ is a Wigner matrix whose entries have all moments finite, then for each $k$,
$\frac1n\mathbb E\operatorname{tr}W^k \to m_k$, where $m_{2k+1} = 0$ and $m_{2k} = C_k$; and $\mu_W \to$ the semicircle law almost surely.

*Proof sketch.* Expand

$$\frac1n\mathbb E\operatorname{tr}W^k = \frac1{n^{1 + k/2}}\sum_{i_1, \dots, i_k}\mathbb E\big[H_{i_1i_2}H_{i_2i_3}\cdots H_{i_ki_1}\big].$$

Each term is a closed walk $i_1 \to i_2 \to \dots \to i_k \to i_1$ on $\{1, \dots, n\}$. Since entries have mean 0, every edge the walk uses
must be traversed at least twice, so a walk with $k$ steps uses at most $k/2$ distinct edges and visits at most
$k/2 + 1$ distinct vertices. The number of walks with $t$ distinct vertices is $O(n^t)$, so only walks with exactly
$k/2 + 1$ vertices survive the normalisation $n^{1 + k/2}$. Those walks traverse a tree with $k/2$ edges, each edge
exactly twice, and each contributes $\mathbb E H_{ij}^2 = 1$ per edge. For odd $k$ there are none.

Closed walks of length $2k$ that trace a plane tree, exploring depth-first, are in bijection with Dyck paths of
length $2k$ (step up when going to a new vertex, down when returning), counted by $C_k$. Concentration of
$\frac1n\operatorname{tr}W^k$ around its mean (its variance is $O(n^{-2})$, summable, so Borel–Cantelli applies) and the fact that the
semicircle is determined by its moments (compact support) finish the proof. $\square$

Truncation removes the moment assumption: finite variance is enough.

### 7.2 The Stieltjes transform

The moment method needs combinatorics for each new ensemble. The Stieltjes transform gives equations instead.
For the semicircle, $s(z) = \int\frac{\rho(x)\,dx}{x - z}$ satisfies

$$s(z)^2 + z\,s(z) + 1 = 0, \qquad s(z) = \frac{-z + \sqrt{z^2 - 4}}{2},$$

with the branch chosen so that $s(z) \sim -1/z$ at infinity. *Heuristic derivation.* Let $G = (W - z)^{-1}$. By the Schur
complement formula, $G_{11} = \big(W_{11} - z - w^\top G^{(1)}w\big)^{-1}$, where $w$ is the rest of the first column and $G^{(1)}$
the resolvent of the minor. The entry $W_{11} = O(n^{-1/2})$ is negligible, and $w^\top G^{(1)}w$ concentrates at
$\frac1n\operatorname{tr}G^{(1)} \approx s(z)$ (a quadratic form in independent entries of variance $1/n$). So $G_{11} \approx -1/(z + s)$, and
averaging over the diagonal, $s = -1/(z + s)$, which is the quadratic. Then $\frac1\pi\operatorname{Im}s(x + i0) = \frac{\sqrt{4 - x^2}}{2\pi}$.

The same argument for $S = X^\top X/n$ gives the Marchenko–Pastur equation
$\gamma z\,s^2 + (z + \gamma - 1)s + 1 = 0$, whose solution has density

$$\rho_\gamma(x) = \frac{\sqrt{(\lambda_+ - x)(x - \lambda_-)}}{2\pi\gamma x}\ \text{ on } [\lambda_-, \lambda_+], \qquad \lambda_\pm = (1 \pm \sqrt\gamma)^2,$$

plus an atom of mass $1 - 1/\gamma$ at 0 when $\gamma > 1$. Its moments are $\mathbb E\lambda = 1$, $\mathbb E\lambda^2 = 1 + \gamma$, $\mathbb E\lambda^3 = 1 + 3\gamma + \gamma^2$
(Narayana polynomials).

### 7.3 Spiked models and the BBP transition

Let $\Sigma = I + \theta vv^\top$ with $\lVert v\rVert = 1$, $x_i \sim N(0, \Sigma)$, and $S$ the sample covariance with $d/n \to \gamma$.

**Theorem (Baik–Ben Arous–Péché 2005; Paul 2007).** Almost surely,

$$\lambda_{\max}(S) \to \begin{cases}(1 + \sqrt\gamma)^2 & \theta \le \sqrt\gamma,\\ (1 + \theta)(1 + \gamma/\theta) & \theta > \sqrt\gamma,\end{cases} \qquad \langle\hat v, v\rangle^2 \to \begin{cases} 0 & \theta \le \sqrt\gamma,\\ \frac{1 - \gamma/\theta^2}{1 + \gamma/\theta} & \theta > \sqrt\gamma.\end{cases}$$

*Where the threshold comes from.* An eigenvalue $\lambda$ outside the bulk must solve a secular equation of the form
$1 + \theta = \frac{-1}{\lambda\,s(\lambda)}\cdot(\dots)$ involving the bulk's Stieltjes transform. The right side is bounded as
$\lambda$ approaches the edge from outside, so small spikes have no solution and are "absorbed" into the bulk. The
threshold $\theta = \sqrt\gamma$ is where the solution first leaves the edge.

**Consequences.**
- PCA cannot detect a signal weaker than $\sqrt{d/n}$ in this model, no matter how it is tuned: below the threshold
  the spiked and unspiked models are statistically indistinguishable in the limit.
- Above it, the sample eigenvalue is a biased estimate of $1 + \theta$, but the formula can be inverted to correct it,
  and the eigenvector overlap tells you how much to trust the direction.
- The same transition appears in low-rank matrix estimation, community detection in networks (the
  Kesten–Stigum threshold), and in the alignment of weights with data structure in trained networks.

### 7.4 Repulsion, the edge, and universality

**Joint density.** For the GOE, the eigenvalues have joint density proportional to

$$\prod_{i < j}\lvert\lambda_i - \lambda_j\rvert^\beta\,\exp\Big(-\frac{n\beta}{4}\sum_i\lambda_i^2\Big), \qquad \beta = 1$$

($\beta = 2$ for the GUE). This is a **Coulomb gas**: a log-gas of charges repelling with energy $-\log\lvert\lambda_i - \lambda_j\rvert$ in a
quadratic confining potential. The semicircle is the equilibrium measure that minimises the energy, and the
factor $\lvert\lambda_i - \lambda_j\rvert^\beta$ forces repulsion.

**Spacings.** After unfolding (rescaling so that the local mean spacing is 1), the spacing distribution in the bulk
converges to the Gaudin distribution, closely approximated by the **Wigner surmise** $p(s) = \frac{\pi s}{2}e^{-\pi s^2/4}$ for
$\beta = 1$. In 20 GOE matrices of size 400, $P(s < 0.1)$ was 0.0086 (surmise 0.0078; independent points 0.095), and the
spacing variance was 0.280 (surmise $4/\pi - 1 = 0.273$; independent points 1). Spectra of quantum systems whose
classical dynamics is chaotic show these statistics (the Bohigas–Giannoni–Schmit conjecture); integrable ones show
Poisson spacings.

**The edge.** The largest eigenvalue satisfies $n^{2/3}(\lambda_{\max} - 2) \to \mathrm{TW}_\beta$, the Tracy–Widom law, with mean $-1.2065$ and
standard deviation $1.268$ for $\beta = 1$. Simulated GOE values were mean $-1.35, -1.36, -1.25$ and standard deviation
1.34, 1.26, 1.20 at $n = 50, 200, 800$. The fluctuations are of order $n^{-2/3}$, much smaller than the $n^{-1/2}$ of a CLT,
because the eigenvalues near the edge hold each other in place. Tracy–Widom laws appear well beyond matrices: the longest
increasing subsequence of a random permutation, the height of growing interfaces (KPZ universality), and the
last-passage percolation time.

**Universality.** The local statistics (spacings, edge law) do not depend on the entry distribution, given matching
first moments: proved by Erdős, Schlein, Yau, and Tao and Vu around 2010, through the "four moment theorem" and Dyson
Brownian motion.

### 7.5 Free probability

Non-commutative random variables $a, b$ (think: large matrices with a trace $\varphi = \frac1n\operatorname{tr}$) are **free** if
$\varphi(p_1(a)q_1(b)p_2(a)q_2(b)\cdots) = 0$ whenever every $\varphi(p_i(a)) = \varphi(q_j(b)) = 0$. This is a non-commutative analogue of
independence. **Voiculescu's theorem:** independent Wigner matrices, or $A$ and $UBU^\top$ with $U$ Haar-random and
independent of deterministic $A$, $B$, are asymptotically free.

The spectrum of a sum of free variables is the **free convolution** $\mu_a \boxplus \mu_b$. To compute it, let $G(z) = -s(z)$ be the
Cauchy transform and define the **R-transform** by $G\big(R(w) + \frac1w\big) = w$. Then

$$R_{a + b} = R_a + R_b ,$$

just as cumulant generating functions add for independent sums. For the semicircle of variance $\sigma^2$, $R(w) = \sigma^2w$,
which is why free sums of semicircles are semicircles and the semicircle is the limit in the **free central limit
theorem**. Marchenko–Pastur is the **free Poisson** law. For the $\pm1$ law, $R(w) = \frac{\sqrt{1 + 4w^2} - 1}{2w}$, and
$2R(w) = R_{\text{arcsine}}(w)$ gives Example 4.

Free probability is the right tool for the spectra of products of random weight matrices in deep linear networks,
of the Jacobians of deep networks at initialisation (free multiplicative convolution), and of sums of a signal matrix
and noise.

### 7.6 Applications in learning

- **Ridgeless regression and double descent.** For isotropic Gaussian features, $\lVert\beta\rVert = 1$, noise variance $\sigma^2$ and the
  minimum-norm least-squares fit, the excess test risk tends to $\sigma^2\frac{\gamma}{1 - \gamma}$ for $\gamma = d/n < 1$ and
  $(1 - \frac1\gamma) + \frac{\sigma^2}{\gamma - 1}$ for $\gamma > 1$ (Hastie, Montanari, Rosset and Tibshirani). The variance term involves
  $\operatorname{tr}S^{-1}$, which by Marchenko–Pastur is $\frac{d}{1 - \gamma}$ and diverges as $\gamma \to 1$. With $n = 200$ and $\sigma^2 = 0.25$, the simulated
  medians were 0.062, 0.27, 0.98, 4.36, 4.72, 0.87 and 0.80 at $\gamma = 0.2, 0.5, 0.8, 0.95, 1.05, 1.5, 3$, against theory
  0.062, 0.25, 1.00, 4.75, 5.05, 0.83 and 0.79. See <Ref to="ml/theory/double-descent">double descent</Ref>.
- **High-dimensional PCA and covariance estimation.** Marchenko–Pastur and BBP say which principal components are real and
  how to shrink eigenvalues; see <Ref to="math/statistics/high-dimensional-statistics">high-dimensional statistics</Ref>.
- **Trained weights.** Martin and Mahoney (2021) compared the empirical spectral densities of weight matrices of trained
  networks with Marchenko–Pastur: random initialisations match it, while well-trained layers develop heavy-tailed spectra,
  whose tail exponent correlates with test accuracy across models.
- **Initialisation and signal propagation.** Choosing initial weights so that the singular values of the input–output
  Jacobian concentrate near 1 ("dynamical isometry") is a free-probability calculation.
- **Hessians.** Loss Hessians of neural networks have a bulk near zero plus a few outliers, a spiked structure whose outliers
  correspond to class structure in the data.

## 8. Pitfalls

- **Reading the top eigenvalue of a sample covariance as signal.** Under pure noise it sits at $(1 + \sqrt{d/n})^2$, far above
  the true value 1. Compare with the Marchenko–Pastur edge (or a permutation baseline) before interpreting it.
- **Inverting a sample covariance when $d$ is close to $n$.** The smallest eigenvalue tends to $(1 - \sqrt\gamma)^2$, near 0, so
  $S^{-1}$ amplifies noise enormously. Regularise (ridge, shrinkage) or reduce dimension.
- **Forgetting the scaling.** Theorems are stated for entries of variance $1/n$ (Wigner) or for $X^\top X/n$ (covariance). Unscaled
  matrices have spectra growing like $\sqrt n$ or $n$.
- **Assuming universality where it fails.** Heavy-tailed entries (infinite fourth moment for the edge, infinite variance for the bulk)
  change the laws; so do strong dependence and structured correlations. Real data covariances are rarely the identity, and the
  general Marchenko–Pastur map from population to sample spectra must then be used.
- **Expecting CLT-sized fluctuations at the edge.** The largest eigenvalue moves on the scale $n^{-2/3}$ and is not normal.

## 9. Simulation

[`sims/random_matrices.py`](../sims/random_matrices.py) checks the numbers in this chapter: the semicircle fraction in $[-1, 1]$ and
the Catalan moments, GOE spacings against the Wigner surmise and Poisson, the Tracy–Widom edge, Marchenko–Pastur edges and
moments at $\gamma = \frac12$, the BBP transition for five spike strengths, the ridgeless regression risk across $\gamma$, and free
addition (the arcsine law, and the sum of two Wigner matrices).

## 12. Connections

- ← Real eigenvalues and orthonormal eigenvectors of symmetric matrices:
  <Ref to="math/linalg/spectral-theorem">the spectral theorem</Ref>.
- ← Spectral laws are laws of large numbers for eigenvalues, with universal fluctuations like the CLT:
  <Ref to="math/probability/limit-theorems">the limit theorems</Ref>.
- → PCA, covariance estimation and shrinkage in high dimensions:
  <Ref to="math/statistics/high-dimensional-statistics">high-dimensional statistics</Ref>.
- → The interpolation peak at $d = n$: <Ref to="ml/theory/double-descent">double descent</Ref>.
- ↔ Non-asymptotic bounds on $\lVert S - I\rVert$ of order $\sqrt{d/n}$: [concentration inequalities](/math/probability/concentration/).
- → Sample covariance spectra and scaling-law theory: [theory of scaling laws](/ml/theory/scaling-law-theory/).
- ↔ The Coulomb-gas picture is a large-deviation statement for the empirical spectral measure:
  [large deviations](/math/probability/large-deviations/).

## Further reading

Tao, *Topics in Random Matrix Theory*, ch. 2, and Anderson, Guionnet and Zeitouni, *An Introduction to Random Matrices*, ch. 2,
prove the semicircle law in several ways. Edelman and Rao's 2005 survey in *Acta Numerica* is practical and computational.
Bai and Silverstein, *Spectral Analysis of Large Dimensional Random Matrices*, covers Marchenko–Pastur and its generalisations.
Mingo and Speicher, *Free Probability and Random Matrices*, is the introduction to free probability. Couillet and Liao,
*Random Matrix Methods for Machine Learning* (2022), applies all of this to learning.
