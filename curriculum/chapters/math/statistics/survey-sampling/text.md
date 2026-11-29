# Survey sampling

Everything else in statistics imagines data drawn from an infinite model. A survey is more concrete: there is a finite list of people, households or firms,
and the only randomness is the randomness **you** put in by choosing whom to ask. That gives survey statistics an unusual strength (the probabilities are
known, because you chose them) and an unusual weakness (people you choose may not answer). This chapter builds on <Ref to="math/statistics/sampling-distributions">sampling distributions</Ref>,
and its central tool, weighting by inverse selection probabilities, is the same tool that <Ref to="math/causal/observational-methods">causal inference</Ref> uses to adjust for who gets treated.

## 1. Hook: a thousand people, three hundred million voters

A poll of 1,000 randomly chosen adults estimates a proportion near 50% to within about ±3.1 points, with 95% confidence. How can 1,000 people speak for 330 million?

Because the accuracy depends on the number asked, not the number not asked. For a random sample the margin is $1.96\sqrt{(1 - n/N)\,p(1 - p)/n}$: for $n = 1{,}000$ it is
±2.94% if the population has 10,000 people and ±3.10% if it has a million or 330 million. Tasting a spoonful tells you about the soup whether the pot is small or huge, as long as it was stirred.

The catch is "random". In 1936 the *Literary Digest* collected 2.4 million ballots and called the election for Landon; Roosevelt won with 61%. Size cannot rescue a sample
whose respondents chose themselves.

## 2. Intuition: design-based inference

In a survey the population values $y_1, \dots, y_N$ are fixed numbers. What is random is the set $s$ of units sampled, and the statistician controls its distribution, the
**design**. Every unit $i$ has an inclusion probability $\pi_i = P(i \in s)$. Two consequences follow.

- **Weighting.** A unit sampled with probability $\pi_i$ stands for $1/\pi_i$ units of the population. Adding up $y_i/\pi_i$ over the sample estimates the population total without bias, for any design with all $\pi_i > 0$ and any values $y_i$, with no model.
- **Design changes precision.** Sampling separately within groups that differ (strata) removes the between-group variation from the error. Sampling whole groups (clusters, like schools or villages) saves money but adds variation, because people in the same cluster are alike.

Non-response breaks the logic: the probability of ending up in the data is now $\pi_i$ times an unknown response probability, which may depend on $y_i$. Then you need a model,
and the best you can do is weight by what you know.

## 3. Definitions

A population $U = \{1, \dots, N\}$ has values $y_i$, total $Y = \sum_iy_i$, mean $\bar Y = Y/N$ and variance $S^2 = \frac1{N - 1}\sum_i(y_i - \bar Y)^2$.

- A **simple random sample** (SRS) of size $n$ chooses each of the $\binom Nn$ subsets with equal probability. The **sampling fraction** is $f = n/N$ and $1 - f$ is the **finite-population correction** (FPC).
- In **stratified sampling** the population is split into strata $U_1, \dots, U_H$ of sizes $N_h$ (weights $W_h = N_h/N$), and an independent SRS of size $n_h$ is drawn in each. **Proportional allocation** takes $n_h \propto N_h$; **Neyman allocation** takes $n_h \propto N_hS_h$.
- In **cluster sampling** the population is grouped into clusters, a sample of clusters is drawn and every unit in them is measured. The **intraclass correlation** $\rho$ is the correlation between two units of the same cluster.
- The **design effect** of an estimator is its variance divided by that of the SRS estimator with the same number of units; $n/\text{deff}$ is the **effective sample size**.
- With inclusion probabilities $\pi_i$ and joint probabilities $\pi_{ij} = P(i, j \in s)$, the **Horvitz–Thompson (HT) estimator** of $Y$ is $\hat Y_{\mathrm{HT}} = \sum_{i \in s}y_i/\pi_i$; $d_i = 1/\pi_i$ is the **design weight**.
- **Unit non-response**: a sampled unit with response indicator $R_i = 0$ gives no data. **Raking** adjusts the weights of respondents so that weighted totals of auxiliary variables match known population margins.

## 4. Worked examples

### (a) The finite-population correction

A population of 10,000 incomes (lognormal, mean about 43,000). Standard errors of the SRS mean over 4,000 samples:

| $n$ | simulated | formula with FPC | without FPC |
|---|---|---|---|
| 100 | 2,857 | 2,811 | 2,826 |
| 1,000 | 856 | 848 | 894 |
| 5,000 | 280 | 283 | 400 |

Ignoring the FPC hardly matters at 1% of the population and overstates the error by 40% at half of it. Sampling everybody ($n = N$) gives zero error, as it should.

### (b) Stratification

Three regions of 5,000, 3,000 and 2,000 people with means 40, 60, 90 and standard deviations 10, 15, 30; total sample $n = 300$.

| design | allocation | SE of mean | design effect |
|---|---|---|---|
| SRS | — | 1.43 | 1 |
| proportional | 150, 90, 60 | 0.99 | 0.47 |
| Neyman | 97, 88, 115 | 0.87 | 0.37 |

Stratifying removes the large differences between regions from the error: the same 300 interviews are worth 640 random ones under proportional allocation and 810 under Neyman's, which
puts more interviews where the variance is.

### (c) Clustering

400 schools of 25 pupils; sample 20 whole schools (500 pupils) instead of 500 random pupils:

| $\rho$ | design effect, simulated | $1 + (m - 1)\rho$ | effective $n$ |
|---|---|---|---|
| 0.05 | 2.07 | 2.20 | 241 |
| 0.2 | 5.73 | 5.80 | 87 |

A modest intraclass correlation of 0.05 halves the effective sample size, because 25 pupils from one school repeat much of the same information.

### (d) Horvitz–Thompson

2,000 firms whose revenue is roughly proportional to their size, which is known in advance. Sample each firm independently with probability proportional to size (100 firms on average) and estimate total revenue:

| estimator | mean / truth | coefficient of variation |
|---|---|---|
| Horvitz–Thompson | 0.999 | 0.093 |
| unweighted mean × $N$ | 2.81 | 0.22 |
| SRS of 100, mean × $N$ | 1.002 | 0.130 |

Without weights the big firms, which are sampled more, inflate the estimate almost threefold. With weights the estimate is unbiased and more precise than an SRS of the same size,
because $y_i/\pi_i$ is nearly constant across firms.

### (e) Non-response and raking

Opinion (true support 54.0%) depends on age group and region. Draw 20,000 people, keep those who respond, up to 2,000, and rake their weights to the known age and region margins:

| response depends on | raw respondent mean | raked |
|---|---|---|
| age and region only | 0.584 | **0.540** |
| the opinion itself | 0.678 | 0.670 |

Raking fixes the first case completely and the second hardly at all. In the second, supporters reply at 18% and opponents at 10%; the bias of the raw mean is
$\operatorname{Cov}(R, Y)/ER = 0.139$, and no reweighting on age and region can see it.

## 5. Faded example

Two strata with $W = (0.7, 0.3)$ and standard deviations $S = (10, 40)$; you can afford $n = 200$ interviews (ignore the FPC).

1. Proportional allocation gives $n_1 = $ ___ and $n_2 = $ ___ . *(140, 60)*
2. Its variance is $\sum_hW_h^2S_h^2/n_h = 0.49 \times 100/140 + 0.09 \times 1600/60 = $ ___ . *(2.75)*
3. Neyman allocation is $n_h \propto W_hS_h = (7, 12)$, so $n_1 = 200 \times 7/19 \approx$ ___ . *(74)*
4. Its variance is $(\sum_hW_hS_h)^2/n = 19^2/200 = $ ___ . *(1.81)*
5. Neyman allocation is worth the same as proportional allocation with ___ times as many interviews. *(2.75/1.81 = 1.52)*

## 6. Quick checks

1. Why does a poll's margin of error barely depend on the population size? *(Its variance is $(1 - n/N)S^2/n$, and $n/N$ is tiny.)*
2. What is the design effect of cluster sampling with clusters of size $m$? *(About $1 + (m - 1)\rho$.)*
3. Write the Horvitz–Thompson estimator. *($\sum_{i \in s}y_i/\pi_i$.)*
4. What allocation minimises the variance of a stratified mean for fixed $n$? *(Neyman: $n_h \propto N_hS_h$.)*
5. When does raking remove non-response bias? *(When response is independent of the outcome given the raking variables.)*

## 7. Theory

### Simple random sampling

Let $Z_i$ indicate $i \in s$. For an SRS, $EZ_i = n/N$, $\operatorname{Var}Z_i = \frac nN(1 - \frac nN)$, and for $i \ne j$, $\operatorname{Cov}(Z_i, Z_j) = \frac{n(n - 1)}{N(N - 1)} - \frac{n^2}{N^2} = -\frac{n(N - n)}{N^2(N - 1)}$.
The sample mean is $\bar y = \frac1n\sum_iZ_iy_i$, so $E\bar y = \bar Y$, and

$$\operatorname{Var}\bar y = \frac1{n^2}\Big[\sum_iy_i^2\operatorname{Var}Z_i + \sum_{i \ne j}y_iy_j\operatorname{Cov}(Z_i, Z_j)\Big] = \Big(1 - \frac nN\Big)\frac{S^2}n.$$

(Use $\sum_{i \ne j}y_iy_j = (\sum y_i)^2 - \sum y_i^2$ and collect terms.) The sample variance $s^2$ is unbiased for $S^2$, so $(1 - f)s^2/n$ estimates the variance, and a finite-population central limit
theorem (Hájek) justifies normal intervals when $n$ and $N - n$ are both large.

### Stratification

Strata are sampled independently, so $\bar y_{\mathrm{st}} = \sum_hW_h\bar y_h$ is unbiased with $\operatorname{Var}\bar y_{\mathrm{st}} = \sum_hW_h^2(1 - f_h)S_h^2/n_h$. Ignoring the FPC and minimising
$\sum_hW_h^2S_h^2/n_h$ subject to $\sum_hn_h = n$ with a Lagrange multiplier gives $n_h \propto W_hS_h$ and the minimum $(\sum_hW_hS_h)^2/n$. By Cauchy–Schwarz this is at most the proportional-allocation
variance $\sum_hW_hS_h^2/n$, which in turn is at most the SRS variance, approximately $S^2/n = (\sum_hW_hS_h^2 + \sum_hW_h(\bar Y_h - \bar Y)^2)/n$: proportional allocation removes the between-strata term,
and Neyman allocation also balances the within-strata terms. If interviews cost $c_h$ in stratum $h$, the optimum is $n_h \propto W_hS_h/\sqrt{c_h}$.

### Clusters and the design effect

Suppose all clusters have size $m$ and we sample $k$ clusters by SRS from many. The estimator is the mean of $k$ cluster means, each with variance $\frac{\sigma^2}m(1 + (m - 1)\rho)$, since
$\operatorname{Var}(\sum_{j=1}^my_j) = m\sigma^2 + m(m - 1)\rho\sigma^2$. An SRS of $km$ units has variance $\sigma^2/(km)$, so

$$\text{deff} = 1 + (m - 1)\rho.$$

With unequal cluster sizes, $m$ is replaced by a size-weighted average, and the variance is estimated from the spread of cluster totals ("ultimate cluster" variance estimation).

### Horvitz–Thompson

$E\hat Y_{\mathrm{HT}} = \sum_{i \in U}\frac{y_i}{\pi_i}EZ_i = \sum_iy_i = Y$, for every design with $\pi_i > 0$. With $\Delta_{ij} = \pi_{ij} - \pi_i\pi_j$ (and $\pi_{ii} = \pi_i$),

$$\operatorname{Var}\hat Y_{\mathrm{HT}} = \sum_{i, j \in U}\Delta_{ij}\frac{y_i}{\pi_i}\frac{y_j}{\pi_j},\qquad \widehat{\operatorname{Var}} = \sum_{i, j \in s}\frac{\Delta_{ij}}{\pi_{ij}}\frac{y_i}{\pi_i}\frac{y_j}{\pi_j},$$

the second unbiased when all $\pi_{ij} > 0$. For fixed-size designs the Sen–Yates–Grundy form $-\frac12\sum_{i \ne j}\Delta_{ij}(y_i/\pi_i - y_j/\pi_j)^2$ shows the variance is zero when $y_i \propto \pi_i$, which is why
**probability proportional to size** sampling is so efficient when a size measure tracks the outcome. Conversely, when $\pi_i$ is unrelated to $y_i$, unequal weights add variance:
Kish's approximation puts the design effect of weighting at $1 + \mathrm{CV}^2$ of the weights. The **Hájek** estimator $N\sum_sy_i/\pi_i \big/ \sum_s1/\pi_i$ is a ratio, slightly biased but often more stable when
$y$ does not scale with $\pi$ (and less efficient when it does, as in example (d)).

### Non-response

Suppose unit $i$ responds with probability $\phi_i$. The respondent mean under an SRS estimates $\sum\phi_iy_i/\sum\phi_i$, whose bias is

$$\frac{\sum_i\phi_iy_i}{\sum_i\phi_i} - \bar Y = \frac{\operatorname{Cov}_U(\phi, y)}{\bar\phi}.$$

It does not shrink with $n$. Meng writes the error of any non-random sample mean as $\rho_{R,Y}\sqrt{(1 - f)/f}\,\sigma_Y$ with $\rho_{R,Y}$ the population correlation between being in the data and $y$, so the
mean squared error equals that of an SRS of size $n_{\mathrm{eff}} = f/((1 - f)\rho_{R,Y}^2)$. With $f = 1\%$ of the population and $\rho_{R,Y} = 0.005$, $n_{\mathrm{eff}} \approx 404$, however large $N$ is.

**Weighting classes and raking.** If $\phi_i$ depends only on known auxiliary variables $x_i$ (response is **ignorable** given $x$), then within each cell of $x$ respondents are a random sample, and
weighting each by the inverse cell response rate (poststratification) removes the bias. Raking does this when only the margins of $x$ are known: iterative proportional fitting
(Deming and Stephan) adjusts the weights to match each margin in turn and converges to the weights closest to the design weights, in a Kullback–Leibler sense, that match all margins. This is the calibration
idea of Deville and Särndal. Multilevel regression and poststratification (MRP) instead models $E(y \mid x)$ and averages it over population cell counts, which works with many sparse cells.
All of these rely on the ignorability assumption, which the data cannot check.

## 8. Pitfalls

- **Big is not representative.** A huge self-selected sample (opt-in web panel, the *Literary Digest*) can be worth a few hundred random respondents. Check how units got into the data before counting them.
- **Treating weighted or clustered data as an SRS.** Ordinary standard errors ignore the design effect; a clustered survey analysed as an SRS can report intervals two or three times too narrow.
- **Weights that are too variable.** A few units with huge weights dominate the estimate; trimming reduces variance at the cost of some bias.
- **Raking on the wrong variables.** Adjusting for age and sex does not fix a bias driven by interest in politics; in 2016 many US state polls did not weight by education, which mattered that year.
- **Frame errors.** Units missing from the sampling frame (no landline, no fixed address) have $\pi_i = 0$; no weighting can recover them.

## 9. Simulation

`sims/survey.py` reproduces the five worked examples: the FPC on a population of incomes, stratified allocations, cluster design effects, Horvitz–Thompson under
probability-proportional-to-size Poisson sampling, and raking under two non-response mechanisms, plus the effective sample sizes of Meng's formula. It uses numpy only.

## 12. Connections

- <Ref to="math/statistics/sampling-distributions">Sampling distributions</Ref>: standard errors and the central limit theorem, here with the finite-population correction.
- <Ref to="math/causal/observational-methods">Observational causal methods</Ref>: inverse-propensity weighting is Horvitz–Thompson with estimated $\pi_i$, and "ignorable non-response" is the same assumption as "no unmeasured confounding".
- [Hierarchical models](/math/statistics/hierarchical-models/): multilevel regression and poststratification uses partial pooling to estimate many small cells.
- [Empirical processes](/math/statistics/empirical-processes/): with weights, the empirical CDF becomes a weighted one, and its uniform convergence needs the design to be random.

## Further reading

Lohr's *Sampling: Design and Analysis* is the clear modern textbook. Cochran is the classic, with every variance formula. Särndal, Swensson and Wretman develop design-based inference from inclusion
probabilities. For non-response in the big-data era, read Meng (2018) on the data-defect correlation and Wang, Rothschild, Goel and Gelman (2015) on forecasting an election from Xbox users with MRP.
