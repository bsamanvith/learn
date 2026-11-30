# Bayesian nonparametrics

How many clusters are in your data? How wiggly is the function you are fitting? A parametric model makes you answer before seeing the data: $K = 3$
components, a cubic polynomial. A **nonparametric** Bayesian model instead puts a prior on an infinite-dimensional object, a whole distribution or a whole
function, and lets the posterior use as much of it as the data support. The two workhorses are the Dirichlet process, a prior on distributions that
doubles as a prior on clusterings, and the Gaussian process, a prior on functions. Both extend the <Ref to="math/statistics/hierarchical-models">hierarchical models</Ref>
of the previous chapters to the case where the top level has infinitely many parameters.

## 1. Hook: a restaurant with infinitely many tables

Customers enter a restaurant one at a time. The first sits at a table. Each later customer joins an occupied table with probability proportional to how
many people already sit there, or starts a new table with probability proportional to a number $\alpha$. After 1,000 customers with $\alpha = 1$, how many tables are occupied?

About 7.5 on average. The number grows without bound, but only like $\alpha\log n$: the rich get richer, so a few big tables hold most people (the largest holds about 62% of them on average)
and new tables keep appearing, ever more rarely. Read "table" as "cluster" and "customer" as "data point", and this is a prior on clusterings that never commits to a
number of clusters. It is the Chinese restaurant process, and it is what you get by integrating out a Dirichlet process.

## 2. Intuition: priors on infinite objects

A Bayesian model for an unknown distribution $G$ needs a prior on the space of all distributions. Two requirements pull against each other: the prior should spread its
mass widely (so that it can approximate any $G$), and the posterior should be computable. The Dirichlet process meets both by being the infinite-dimensional analogue of
the Dirichlet distribution, which is conjugate to the multinomial: chop the sample space into any finite number of pieces, and the masses $G$ gives to the pieces are Dirichlet.

Its surprising feature is that a draw $G$ is **discrete**: a countable set of atoms with random weights. That looks like a defect for modelling continuous data, but it
is exactly what clustering needs. Use the atoms as cluster parameters, draw each data point's parameter from $G$, and points that draw the same atom share a cluster.
This **Dirichlet process mixture** is a mixture model with infinitely many components, of which a finite data set only uses a few.

For functions, a Gaussian process plays the same role: a prior under which any finite set of function values is jointly normal, with a covariance (the kernel)
that encodes smoothness. The posterior is again a Gaussian process, and it can follow any continuous function given enough data.

## 3. Definitions

Let $G_0$ be a probability distribution on a space $\Theta$ (the **base measure**) and $\alpha > 0$ (the **concentration**).

- $G$ is a **Dirichlet process**, $G \sim \mathrm{DP}(\alpha, G_0)$, if for every finite measurable partition $A_1, \dots, A_k$ of $\Theta$,
  $(G(A_1), \dots, G(A_k)) \sim \mathrm{Dirichlet}(\alpha G_0(A_1), \dots, \alpha G_0(A_k))$.
- The **Chinese restaurant process** CRP($\alpha$) is the random partition of $\{1, \dots, n\}$ in which item $n + 1$ joins an existing block of size $n_k$ with probability $n_k/(n + \alpha)$ and starts a new block with probability $\alpha/(n + \alpha)$.
- **Stick-breaking**, GEM($\alpha$): with $V_k \overset{\text{iid}}\sim \mathrm{Beta}(1, \alpha)$, $\pi_1 = V_1$ and $\pi_k = V_k\prod_{j<k}(1 - V_j)$; break a fraction $V_k$ off what is left of a unit stick.
- A **Dirichlet process mixture** is $G \sim \mathrm{DP}(\alpha, G_0)$, $\theta_i \mid G \overset{\text{iid}}\sim G$, $x_i \mid \theta_i \sim F(\theta_i)$; for normal $F$, a mixture of normals with infinitely many components.
- $f \sim \mathrm{GP}(m, k)$, a **Gaussian process** with mean function $m$ and positive semidefinite kernel $k$, if every $(f(x_1), \dots, f(x_n))$ is normal with mean $(m(x_i))$ and covariance $(k(x_i, x_j))$.

## 4. Worked examples

### (a) Moments of the Dirichlet process

Each $G(A)$ is Beta$(\alpha G_0(A), \alpha(1 - G_0(A)))$, so $EG(A) = G_0(A)$ and $\operatorname{Var}G(A) = G_0(A)(1 - G_0(A))/(\alpha + 1)$. With $G_0 = N(0, 1)$ and $A = (-\infty, 0]$,
$G(A)$ has mean $\frac12$ and standard deviation $\sqrt{0.25/2} = 0.354$ for $\alpha = 1$, and $\sqrt{0.25/11} = 0.151$ for $\alpha = 10$. $\alpha$ is a prior sample size: large $\alpha$ keeps $G$ close to $G_0$.

### (b) Counting tables

The $(i + 1)$th customer opens a new table with probability $\alpha/(\alpha + i)$, so

$$E K_n = \sum_{i=0}^{n-1}\frac\alpha{\alpha + i} \approx \alpha\log\Big(1 + \frac n\alpha\Big).$$

| $\alpha$ | $n = 100$ | $n = 1{,}000$ | simulated ($n = 1{,}000$) |
|---|---|---|---|
| 0.5 | 3.28 | 4.44 | 4.32 |
| 1 | 5.19 | 7.49 | 7.77 |
| 5 | 15.72 | 27.03 | 27.72 |
| 20 | 36.26 | 79.13 | 79.15 |

Ten times the data adds about $\alpha\log10$ clusters. The prior is far from "uniform over the number of clusters": $\alpha$ sets the scale, and a prior on $\alpha$ is usual in practice.

### (c) Stick-breaking and truncation

$E(1 - V) = \alpha/(1 + \alpha)$, so after $k$ breaks the expected remaining length is $(\alpha/(1 + \alpha))^k$. To leave 1% unbroken takes $\log0.01/\log(\alpha/(1 + \alpha))$ breaks: 6.6 for
$\alpha = 1$, 25.3 for $\alpha = 5$ and 94 for $\alpha = 20$. (Simulating $\alpha = 5$, the median number needed is 24.) Truncating the sum at a few dozen atoms is therefore an accurate
finite approximation, the basis of blocked Gibbs samplers and variational inference for DP mixtures.

### (d) A DP mixture finds three clusters, mostly

150 points from three unit-variance normals at $-4$, 0 and 5 (sizes 47, 54, 49). Fit a DP mixture of normals with known variance 1 and base measure $N(0, 3^2)$ for the
means, by collapsed Gibbs sampling (400 sweeps, the first 100 discarded):

| $\alpha$ | posterior mean of $K$ | $P(K = 3)$ | clusters with at least 5 points |
|---|---|---|---|
| 0.1 | 3.38 | 0.67 | 3.15 |
| 1 | 6.41 | 0.00 | 4.43 |
| 5 | 15.97 | 0.00 | 6.92 |

With a small $\alpha$ the posterior concentrates on the truth. With larger $\alpha$ it keeps the three groups but splits them and adds tiny clusters, which cost little likelihood
and are favoured by the prior. The number of clusters in a DP mixture is not a reliable estimate of the number of groups (section 7), even though the fitted density is good.

### (e) A Gaussian-process posterior

Squared-exponential kernel $k(x, x') = e^{-(x - x')^2/2}$, noise variance 0.01, and observations of $\sin x$ at $x = -2, -1, 0.5, 2$. The posterior mean and standard deviation:
at $x_* = 1$, $0.779 \pm 0.307$ ($\sin 1 = 0.841$); at $x_* = 0$, $0.035 \pm 0.283$; at $x_* = 4$, far from the data, $0.103 \pm 0.990$, almost the prior $0 \pm 1$.

## 5. Faded example

A CRP with $\alpha = 2$ seats 10 customers.

1. The probability that customer 2 sits with customer 1 is $1/(1 + \alpha) = $ ___ . *(1/3)*
2. The expected number of tables is $\sum_{i=0}^{9}2/(2 + i) = 2(\frac12 + \frac13 + \dots + \frac1{11}) = $ ___ . *(4.04)*
3. The probability that customer 11 starts a new table is $\alpha/(\alpha + 10) = $ ___ . *(1/6)*
4. If the tables have 6, 3 and 1 customers, customer 11 joins the first with probability ___ . *(6/12 = 1/2)*
5. After observing these 10 values, the posterior mean of $G$ puts weight ___ on $G_0$ and the rest on the empirical distribution. *($\alpha/(\alpha + n) = 1/6$)*

## 6. Quick checks

1. What is $E\,G(A)$ under DP($\alpha$, $G_0$)? *($G_0(A)$.)*
2. What does a Dirichlet process draw look like? *(A discrete distribution: countably many atoms with stick-breaking weights.)*
3. How does the expected number of CRP tables grow? *(Like $\alpha\log n$.)*
4. What is the posterior after observing $X_1, \dots, X_n$ from $G \sim$ DP($\alpha$, $G_0$)? *(DP($\alpha + n$, $(\alpha G_0 + \sum\delta_{X_i})/(\alpha + n)$).)*
5. Far from the data, what does a GP posterior look like? *(The prior: its mean and variance return to $m$ and $k(x, x)$.)*

## 7. Theory

### Existence and conjugacy

The finite-dimensional Dirichlet laws are consistent: merging two cells of a partition adds two coordinates of a Dirichlet vector, which gives the Dirichlet law of the coarser
partition. Kolmogorov's extension theorem then gives a random set function, and an extra argument (Ferguson) shows it is a random probability measure. Stick-breaking gives a
direct construction instead.

**Conjugacy.** Given $G$, let $X_1, \dots, X_n$ be i.i.d. from $G$. For a partition $A_1, \dots, A_k$, the counts $N_j = \#\{i : X_i \in A_j\}$ are multinomial given $G$, and the Dirichlet is
conjugate to the multinomial, so $(G(A_j))_j \mid X \sim \mathrm{Dirichlet}(\alpha G_0(A_j) + N_j)$. This holds for every partition, which is the definition of
$\mathrm{DP}(\alpha + n, \frac{\alpha G_0 + \sum_i\delta_{X_i}}{\alpha + n})$. The posterior mean of $G$ is $\frac\alpha{\alpha + n}G_0 + \frac n{\alpha + n}F_n$, shrinking the empirical distribution toward the prior guess.

### The predictive rule and the restaurant

From the posterior mean, $P(X_{n+1} \in A \mid X_1, \dots, X_n) = \frac{\alpha G_0(A) + \sum_i\delta_{X_i}(A)}{\alpha + n}$. With probability $n/(\alpha + n)$ the next value repeats an earlier one, chosen in proportion
to how often it has appeared; with probability $\alpha/(\alpha + n)$ it is a fresh draw from $G_0$. This is the Blackwell–MacQueen Pólya urn, and the partition of indices by equal values is
the CRP. Since the $X_i$ are conditionally i.i.d. given $G$, they are exchangeable: the probability of a seating plan depends only on the table sizes,

$$P(\text{blocks of sizes } n_1, \dots, n_K) = \frac{\alpha^K\prod_k(n_k - 1)!}{\alpha(\alpha + 1)\cdots(\alpha + n - 1)},$$

not on the order of arrival. By de Finetti's theorem, every exchangeable sequence is conditionally i.i.d. given some random measure; for the Pólya urn, that measure is the Dirichlet process.

### Number of clusters

$K_n = \sum_{i=1}^n B_i$ with independent $B_i \sim$ Bernoulli($\alpha/(\alpha + i - 1)$), so $EK_n = \sum\alpha/(\alpha + i - 1) \sim \alpha\log n$ and $\operatorname{Var}K_n \sim \alpha\log n$; $K_n/\log n \to \alpha$ almost
surely, and $K_n$ is asymptotically normal. Its exact law, $P(K_n = k) = s(n, k)\alpha^k/(\alpha)_n$ with unsigned Stirling numbers of the first kind, is Antoniak's formula.

### Stick-breaking

Sethuraman's theorem: if $\pi \sim$ GEM($\alpha$) and $\theta_k \overset{\text{iid}}\sim G_0$ independently, then $G = \sum_k\pi_k\delta_{\theta_k} \sim \mathrm{DP}(\alpha, G_0)$. The proof checks the distributional identity
$G \overset d= V\delta_{\theta_1} + (1 - V)G'$ with $G'$ an independent copy, which the DP satisfies (by Dirichlet aggregation properties) and which has a unique solution. The
construction shows directly that $G$ is discrete. The weights in order of appearance at the restaurant are also GEM($\alpha$) (size-biased order), which is why the first table is so
large: for $\alpha = 1$ the largest weight has mean about 0.62 (the Golomb–Dickman constant).

### Inference for DP mixtures

The collapsed Gibbs sampler (Neal's algorithm 3) integrates out $G$ and the cluster parameters and resamples each point's cluster from

$$P(z_i = k \mid z_{-i}, x) \propto n_{k,-i}\,p(x_i \mid x_{\text{cluster }k}),\qquad P(z_i = \text{new} \mid z_{-i}, x) \propto \alpha\int f(x_i \mid \theta)\,dG_0(\theta).$$

With a conjugate $G_0$ both terms are closed form. Single-site moves merge and split clusters slowly, which is why split–merge samplers and truncated variational methods exist.

### What the posterior gets right

For density estimation, DP mixtures of normals have posteriors that contract around the true density at near-minimax rates (Ghosal and van der Vaart). For the **number** of
components they do not: when the data come from a finite mixture, the posterior of $K$ does not concentrate on the true number (Miller and Harrison), because extra tiny
clusters are cheap. Use a mixture of finite mixtures (a prior on $K$) when $K$ itself is the target.

### Gaussian processes

If $y_i = f(x_i) + \varepsilon_i$ with $f \sim \mathrm{GP}(0, k)$ and $\varepsilon_i \sim N(0, \sigma^2)$, then $(y, f(x_*))$ is jointly normal, and normal conditioning gives

$$f(x_*) \mid y \sim N\big(k_*^\top(K + \sigma^2I)^{-1}y,\ k(x_*, x_*) - k_*^\top(K + \sigma^2I)^{-1}k_*\big),$$

with $K_{ij} = k(x_i, x_j)$ and $(k_*)_i = k(x_i, x_*)$. The posterior mean is a weighted sum of kernels at the data points, and the variance subtracts what the data explain; when $x_*$ is far
from all $x_i$, $k_* \approx 0$ and the posterior is the prior. Hyperparameters such as the length scale are chosen by maximising the marginal likelihood $N(y; 0, K + \sigma^2I)$.
The <Ref to="ml/classical/gaussian-processes">Gaussian processes chapter</Ref> develops kernels and regression in detail.

## 8. Pitfalls

- **$\alpha$ drives the cluster count.** The posterior number of clusters depends strongly on $\alpha$ (3.4 versus 16 in example (d)). Put a prior on $\alpha$ (a gamma prior has a convenient update) or report results for several values.
- **Clusters are not components.** A DP mixture fits the density well but tends to add small spurious clusters; don't read $K$ as the number of populations.
- **Label switching.** Cluster labels are arbitrary and swap during sampling; summarise with label-invariant quantities, such as the co-clustering probabilities $P(z_i = z_j)$.
- **Mixing.** Single-site Gibbs can stay stuck in a split or merged state for many sweeps; run several chains from different starts.
- **"Nonparametric" does not mean prior-free.** $G_0$, $\alpha$ and the kernel are strong assumptions; a GP's length scale decides what counts as signal.

## 9. Simulation

`sims/bnp.py` simulates CRP table counts against the exact mean, checks the stick-breaking truncation rule, fits the DP mixture of example (d) by collapsed Gibbs sampling for
three values of $\alpha$, and computes the GP posterior of example (e). It uses numpy only.

## 12. Connections

- <Ref to="math/statistics/hierarchical-models">Hierarchical models</Ref>: a DP mixture is a hierarchical model whose group-level distribution is itself unknown, and the hierarchical Dirichlet process (Teh, Jordan, Beal and Blei) shares clusters across groups, as in topic models.
- <Ref to="ml/classical/gaussian-processes">Gaussian processes</Ref>: the function-space prior, with kernels and regression in detail.
- [Empirical processes](/math/statistics/empirical-processes/): the posterior mean of a DP is a shrunken empirical distribution, and as $n \to \infty$ it inherits the empirical CDF's uniform convergence.
- [Density estimation](/math/statistics/density-estimation/): DP mixtures of normals are a Bayesian kernel density estimator with data-chosen bandwidths.

## Further reading

Gelman et al., *Bayesian Data Analysis*, chapters 21 and 23, give applied introductions to GPs and DP models. Ghosal and van der Vaart is the rigorous text. Rasmussen and
Williams is the standard reference on GPs. The founding papers are short and readable: Ferguson (1973), Blackwell and MacQueen (1973), Antoniak (1974), Sethuraman (1994).
Neal (2000) is the practical guide to sampling DP mixtures.
