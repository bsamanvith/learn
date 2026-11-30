# Gaussian graphical models and the graphical lasso

Measure thirty genes, or thirty stocks, or thirty brain regions, and ask which ones act on each other **directly**. Correlations cannot answer this:
if A drives B and B drives C, then A and C are correlated though neither touches the other. The right object is the inverse of the covariance matrix.
For normal data its zeros are exactly the pairs that are independent once everything else is known, so a sparse inverse covariance is a picture of
the direct links. This chapter shows why, using the <Ref to="math/linalg/positive-definite-matrices">algebra of positive definite matrices</Ref>, and how to
estimate the picture from few samples with the <Ref to="math/statistics/regularised-regression">lasso</Ref>. The result is the Gaussian case of the
<Ref to="ml/probabilistic/graphical-models">undirected graphical models</Ref> of machine learning.

## 1. Hook: thirty variables, thirty links

Take 30 normal variables connected by 30 direct links, chosen at random, and draw 200 observations. Then try to recover the links.

- The correlation matrix is no help: almost every one of the 435 correlations is nonzero, because links chain together.
- Inverting the sample covariance gets the right object, but with noise: none of its entries is zero, and 76 of the 405 pairs that are **not** linked have an
  estimated partial correlation above 0.1.
- The graphical lasso with $\lambda = 0.2$ returns 37 links, 29 of them real. Running one lasso regression per variable (neighbourhood selection) returns 29
  links, 28 of them real.

With 30 variables there are 465 parameters in the covariance and only 200 observations. Sparsity is what makes the problem solvable.

## 2. Intuition: direct versus indirect

Think of a chain $X_1 \to X_2 \to X_3 \to X_4$, each variable a noisy copy of the previous one. All six correlations are positive. But once you know $X_2$,
learning $X_1$ tells you nothing more about $X_3$: everything $X_1$ knows about $X_3$ passes through $X_2$. In symbols, $X_1 \perp X_3 \mid X_2$.

The covariance matrix $\Sigma$ records marginal relationships, each pair on its own. The precision matrix $\Theta = \Sigma^{-1}$ records conditional ones, each pair given
all the others. For the chain, $\Sigma$ is full and $\Theta$ is tridiagonal: only neighbours in the chain have nonzero entries. A graph drawn from the nonzero
entries of $\Theta$ shows the chain.

Estimating $\Theta$ when $p$ is large is hard because $S^{-1}$ is noisy (and does not exist when $p > n$). If you believe the true graph is sparse, you can ask
for a sparse estimate, and the lasso is the tool that produces exact zeros.

## 3. Definitions

Let $X = (X_1, \dots, X_p) \sim N(\mu, \Sigma)$ with $\Sigma$ positive definite, and let $\Theta = \Sigma^{-1}$ be the **precision** (or concentration) matrix.

- $X_i$ and $X_j$ are **conditionally independent** given the rest, written $X_i \perp X_j \mid X_{\text{rest}}$, if their conditional joint law factorises.
- The **partial correlation** $\rho_{ij\cdot\text{rest}}$ is the correlation of $X_i$ and $X_j$ under their conditional law given the other $p - 2$ variables.
- The **conditional independence graph** $G = (V, E)$ has vertices $V = \{1, \dots, p\}$ and an edge $i - j$ unless $X_i \perp X_j \mid X_{\text{rest}}$. The **Gaussian graphical model** for $G$ is the set of normal laws whose precision has $\Theta_{ij} = 0$ for every non-edge.
- Given data with sample covariance $S$, the **graphical lasso** estimate is

$$\hat\Theta_\lambda = \arg\max_{\Theta \succ 0}\ \log\det\Theta - \operatorname{tr}(S\Theta) - \lambda\lVert\Theta\rVert_1,$$

with $\lVert\Theta\rVert_1 = \sum_{i,j}\lvert\Theta_{ij}\rvert$ (some versions leave the diagonal unpenalised). Without the penalty this is the Gaussian log-likelihood, maximised at $\Theta = S^{-1}$.
- **Neighbourhood selection** regresses each $X_j$ on all the others with the lasso and declares $k$ a neighbour of $j$ when its coefficient is nonzero; the graph joins $j$ and $k$ if both choose each other (the **and** rule) or either does (the **or** rule).

## 4. Worked examples

### (a) The chain

Let $X_1, \dots, X_4$ be an AR(1) chain with coefficient 0.6 and unit innovation variance. The correlations are $0.6^{\lvert i - j\rvert}$: 0.6 between neighbours, 0.36 two apart, 0.216 three apart. The precision matrix is

$$\Theta = \begin{pmatrix}1 & -0.6 & 0 & 0\\ -0.6 & 1.36 & -0.6 & 0\\ 0 & -0.6 & 1.36 & -0.6\\ 0 & 0 & -0.6 & 1\end{pmatrix},$$

and the partial correlations $-\Theta_{ij}/\sqrt{\Theta_{ii}\Theta_{jj}}$ are $0.6/\sqrt{1.36} = 0.514$ for the end pairs, $0.6/1.36 = 0.441$ for the middle pair, and exactly 0 for everything else.
Correlation says every pair is related; the precision matrix says only neighbours are.

### (b) Reading a regression from the precision matrix

In the chain, regress $X_2$ on the others. The coefficients are $-\Theta_{2k}/\Theta_{22}$: $0.6/1.36 = 0.441$ on $X_1$ and on $X_3$, and 0 on $X_4$. The residual variance is
$1/\Theta_{22} = 0.735$. So the second row of $\Theta$ **is** the regression of $X_2$ on the rest, up to scale. This is why a lasso regression per variable can find the
graph: a zero coefficient is a zero in $\Theta$.

### (c) The graphical lasso by hand, two variables

Standardised data with sample correlation $r = 0.5$, so $S = \begin{pmatrix}1 & 0.5\\ 0.5 & 1\end{pmatrix}$. The optimality conditions (section 7) say that $W = \hat\Theta^{-1}$ has $W_{ii} = 1 + \lambda$ and
$W_{12} = r - \lambda$ if that is positive, otherwise $W_{12} = 0$. With $\lambda = 0.2$:

$$W = \begin{pmatrix}1.2 & 0.3\\ 0.3 & 1.2\end{pmatrix},\qquad \hat\Theta = W^{-1} = \begin{pmatrix}0.889 & -0.222\\ -0.222 & 0.889\end{pmatrix}.$$

The edge survives with partial correlation $0.25$, shrunk from $0.5$. Once $\lambda \ge 0.5$, $W_{12} = 0$ and the edge disappears. In general the graphical lasso soft-thresholds
covariances, not precisions, and an edge can only survive if the variables are connected by a chain of sample covariances larger than $\lambda$.

### (d) Recovering a sparse graph

The hook's graph has 30 random links among 30 variables, with precision entries of size 0.2 to 0.4. Counting estimated edges (true ones in brackets) along a grid of $\lambda$:

| $n$ | method | $\lambda = 0.1$ | $\lambda = 0.15$ | $\lambda = 0.2$ | $\lambda = 0.3$ |
|---|---|---|---|---|---|
| 50 | graphical lasso | 188 (30) | 131 (29) | 90 (29) | 39 (27) |
| 50 | neighbourhood, and | 128 (30) | 76 (28) | 53 (28) | 31 (24) |
| 200 | graphical lasso | 88 (30) | 50 (30) | 37 (29) | 26 (23) |
| 200 | neighbourhood, and | 55 (30) | 36 (30) | 29 (28) | 19 (19) |
| 1,000 | graphical lasso | 38 (30) | 32 (29) | 29 (28) | 20 (20) |
| 1,000 | neighbourhood, and | 30 (30) | 29 (29) | 27 (27) | 18 (18) |

Large $\lambda$ finds few edges, nearly all real; small $\lambda$ finds all the real ones buried in false ones. With $n = 1{,}000$, neighbourhood selection gets the graph exactly for $\lambda$ from 0.08 to 0.1, while the graphical lasso at its best ($\lambda = 0.2$) still has one false and two missed edges. With $n = 50$ no $\lambda$ does, and the best F1 score (the harmonic mean of precision and recall) is about 0.8.

## 5. Faded example

Three standardised variables have sample correlations $r_{12} = 0.5$, $r_{13} = 0.4$, $r_{23} = 0.8$.

1. The partial correlation of 1 and 2 given 3 is $(r_{12} - r_{13}r_{23})/\sqrt{(1 - r_{13}^2)(1 - r_{23}^2)} = (0.5 - 0.32)/\sqrt{0.84 \times 0.36} = $ ___ . *(0.327)*
2. Of 1 and 3 given 2: $(0.4 - 0.5 \times 0.8)/\sqrt{0.75 \times 0.36} = $ ___ . *(0)*
3. So the conditional independence graph is ___ . *(1 − 2 − 3: a chain through 2)*
4. Variable 3 is linked to 1 only through ___ , even though $r_{13} = 0.4$. *(variable 2)*
5. In the precision matrix, the entry ___ is zero. *($\Theta_{13}$)*

## 6. Quick checks

1. What does $\Theta_{ij} = 0$ mean for a multivariate normal? *($X_i$ and $X_j$ are independent given all the other variables.)*
2. Give the partial correlation in terms of $\Theta$. *($-\Theta_{ij}/\sqrt{\Theta_{ii}\Theta_{jj}}$.)*
3. Why is $S^{-1}$ a poor estimate when $p$ is close to $n$? *(It is noisy, has no exact zeros, and does not exist when $p > n$.)*
4. What does the graphical lasso add to the likelihood? *(An $\ell_1$ penalty $\lambda\lVert\Theta\rVert_1$.)*
5. How does neighbourhood selection estimate the graph? *(One lasso regression per variable; nonzero coefficients are neighbours, combined by the and or or rule.)*

## 7. Theory

### Conditionals from the precision matrix

Split $X = (X_a, X_b)$ and write $\Sigma$ and $\Theta$ in matching blocks. The conditional law of $X_a$ given $X_b$ is normal with

$$E[X_a \mid X_b] = \mu_a - \Theta_{aa}^{-1}\Theta_{ab}(X_b - \mu_b),\qquad \operatorname{Var}(X_a \mid X_b) = \Theta_{aa}^{-1} = \Sigma_{aa} - \Sigma_{ab}\Sigma_{bb}^{-1}\Sigma_{ba}.$$

To see it, the exponent of the joint density is $-\frac12(x - \mu)^\top\Theta(x - \mu)$; as a function of $x_a$ with $x_b$ fixed it is a quadratic with Hessian $\Theta_{aa}$ and linear term $\Theta_{ab}(x_b - \mu_b)$;
completing the square gives the formula. The identity $\Theta_{aa}^{-1} = \Sigma_{aa} - \Sigma_{ab}\Sigma_{bb}^{-1}\Sigma_{ba}$ is the Schur complement formula for the inverse of a block matrix.

Take $a = \{i, j\}$. Then $\operatorname{Var}(X_i, X_j \mid \text{rest}) = \Theta_{aa}^{-1} = \frac1{\Theta_{ii}\Theta_{jj} - \Theta_{ij}^2}\begin{pmatrix}\Theta_{jj} & -\Theta_{ij}\\ -\Theta_{ij} & \Theta_{ii}\end{pmatrix}$, so the conditional covariance is
zero exactly when $\Theta_{ij} = 0$, and the conditional correlation is $-\Theta_{ij}/\sqrt{\Theta_{ii}\Theta_{jj}}$. For normal vectors zero conditional covariance means conditional independence.
Taking $a = \{j\}$ gives the regression of $X_j$ on the rest: coefficients $-\Theta_{jk}/\Theta_{jj}$, residual variance $1/\Theta_{jj}$.

### Markov properties

The density is proportional to $\exp(-\frac12\sum_{i,j}\Theta_{ij}x_ix_j + \dots)$, so it is a product of factors $e^{-\Theta_{ij}x_ix_j}$ over edges and $e^{-\Theta_{ii}x_i^2/2 + \dots}$ over vertices: it **factorises over
the graph**. Factorisation implies the **global Markov property**: if $S$ separates $A$ from $B$ in $G$ (every path from $A$ to $B$ passes through $S$), then $X_A \perp X_B \mid X_S$.
(Proof sketch: with $x_S$ fixed, the factors split into those touching the components of $G - S$ that contain $A$ and the rest, so the conditional density is a product.)
For positive densities, the Hammersley–Clifford theorem gives the converse, so the pairwise, local and global Markov properties are equivalent. In the chain, $\{2\}$ separates $1$ from $\{3, 4\}$, so $X_1 \perp (X_3, X_4) \mid X_2$.

### The graphical lasso

**Convexity.** $\log\det$ is concave on positive definite matrices, $\operatorname{tr}(S\Theta)$ is linear and $\lVert\Theta\rVert_1$ is convex, so the objective is concave. For $\lambda > 0$ it tends to
$-\infty$ as $\Theta$ approaches the boundary of the cone or grows, whatever $S$ is, so there is a unique maximiser, positive definite even when $S$ is singular.

**Optimality.** The gradient of $\log\det\Theta$ is $\Theta^{-1} = W$, so the subgradient conditions are

$$W - S - \lambda\Gamma = 0,\qquad \Gamma_{ij} \in \begin{cases}\{\operatorname{sign}\hat\Theta_{ij}\} & \hat\Theta_{ij} \ne 0\\ [-1, 1] & \hat\Theta_{ij} = 0.\end{cases}$$

Since $\hat\Theta_{ii} > 0$, $W_{ii} = S_{ii} + \lambda$, and off the diagonal $\lvert W_{ij} - S_{ij}\rvert \le \lambda$. The dual problem is to maximise $\log\det W$ over $\lvert W - S\rvert_\infty \le \lambda$ (Banerjee, El Ghaoui and d'Aspremont):
the estimated covariance stays within $\lambda$ of the sample one and is as "spread out" as possible.

**Algorithm.** Fix all but row and column $j$ of $W$. The optimality conditions for that column reduce to the lasso problem
$\min_\beta \frac12\beta^\top W_{11}\beta - \beta^\top s_{12} + \lambda\lVert\beta\rVert_1$, with $W_{11}$ the rest of $W$ and $s_{12}$ the column of $S$; then $w_{12} = W_{11}\beta$. Cycle over columns until $W$ stops
changing, then read off $\hat\Theta$: $\hat\Theta_{jj} = 1/(W_{jj} - w_{12}^\top\beta)$, $\hat\theta_{12} = -\beta\hat\Theta_{jj}$. Each step is a lasso, solved by coordinate descent with warm starts.

**Screening.** The connected components of the graphical lasso graph are the connected components of the graph that joins $i$ and $j$ whenever $\lvert S_{ij}\rvert > \lambda$. So a large problem splits into
independent small ones before any optimisation.

### Neighbourhood selection

The true regression of $X_j$ on the rest has coefficients $-\Theta_{jk}/\Theta_{jj}$, supported exactly on $j$'s neighbours. Meinshausen and Bühlmann show that the lasso recovers every
neighbourhood with probability tending to 1 when $\lambda \asymp \sqrt{\log p/n}$, the maximum degree is small compared with $n/\log p$, the nonzero partial correlations are not too small,
and an **irrepresentability** condition holds (non-neighbours are not too correlated with neighbours). This allows $p$ much larger than $n$, even growing exponentially in $n$.
Neighbourhood selection gives a graph but not a positive definite estimate of $\Theta$, since the regressions are fitted separately.

### Rates for the graphical lasso

Under a similar irrepresentability condition and with $d$ the maximum degree, Ravikumar, Wainwright, Raskutti and Yu show that $\lambda \asymp \sqrt{\log p/n}$ gives
$\max_{ij}\lvert\hat\Theta_{ij} - \Theta_{ij}\rvert = O(\sqrt{\log p/n})$, correct signs for all edges whose entries exceed a multiple of that, and exact graph recovery when $n \gtrsim d^2\log p$.

## 8. Pitfalls

- **Correlation is not a link.** A thresholded correlation matrix (a "relevance network") puts edges along every chain of links. Use partial correlations.
- **Normality matters.** For non-normal data, $\Theta_{ij} = 0$ means zero partial correlation, not conditional independence. The nonparanormal (Gaussian copula) model applies the
  method to normal scores of the ranks.
- **Scale.** The penalty is not scale-invariant; standardise the variables (use the correlation matrix) unless the units are comparable.
- **Choosing $\lambda$.** Cross-validated likelihood picks too many edges, because it optimises prediction, not graph recovery. Stability selection (refit on subsamples and keep edges
  that appear often), or an extended BIC, is better for the graph.
- **Shrinkage.** Surviving entries are shrunk toward zero (the 0.5 partial correlation became 0.25 above). Refit the unpenalised model on the selected graph for estimates.
- **Not causal.** An undirected edge is a conditional dependence, not a direction, and a hidden common cause creates edges between its children.

## 9. Simulation

`sims/ggm.py` implements the graphical lasso (block coordinate descent with a coordinate-descent lasso inside) and neighbourhood selection with numpy alone. It prints the chain's
covariance, precision and partial correlations, the recovery table above for $n = 50, 200, 1000$, a $p > n$ case ($p = 30$, $n = 20$: the sample covariance has rank 19, the graphical
lasso estimate is still positive definite), and checks the optimality conditions: at $\lambda = 0.15$, $\max_{i \ne j}\lvert W_{ij} - S_{ij}\rvert = 0.150$ and $W_{ii} - S_{ii} = 0.150$.

## 12. Connections

- <Ref to="math/statistics/regularised-regression">Regularised regression</Ref>: each column update is a lasso, and neighbourhood selection is $p$ lassos.
- <Ref to="math/linalg/positive-definite-matrices">Positive definite matrices</Ref>: Schur complements give the conditionals, and $\log\det$ is concave on the cone.
- <Ref to="ml/probabilistic/graphical-models">Graphical models</Ref>: the Gaussian case of a Markov random field, the one where the graph can be read off a matrix.
- [Copulas](/math/statistics/copulas/): the nonparanormal uses a Gaussian copula to extend the method to non-normal marginals.
- [High-dimensional statistics](/math/statistics/high-dimensional-statistics/): the $\sqrt{\log p/n}$ rates and irrepresentability conditions come from the same theory as the lasso's.

## Further reading

Hastie, Tibshirani and Wainwright, *Statistical Learning with Sparsity*, chapter 9, is the most direct account, by the authors of the algorithm. Wainwright's *High-Dimensional Statistics*,
chapter 11, has the proofs. Whittaker's book is the gentle introduction to partial correlation graphs; Lauritzen's is the theory. The original papers are short: Dempster (1972),
Meinshausen and Bühlmann (2006), Yuan and Lin (2007), Banerjee et al. (2008), Friedman et al. (2008).
