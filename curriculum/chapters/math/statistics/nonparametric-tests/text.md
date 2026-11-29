# Nonparametric and permutation tests

The $t$-test assumes roughly normal data. Usually that is close enough, but a few wild values can wreck
it, and for small samples there is no central limit theorem to lean on
(<Ref to="math/statistics/confidence-and-testing">confidence and testing</Ref>). There is another way to
get a null distribution: build it from the data. If the null hypothesis says the group labels don't
matter, then every relabelling of the data was equally likely, and recomputing the statistic under all
of them gives its exact null distribution. No normality, no asymptotics. Replacing the data by their
ranks gives tests whose null distribution doesn't even depend on the data. The same idea, comparing what
was observed with what the null predicts, gives tests for whether data follow a stated distribution and
whether two categorical variables are independent.

## 1. Hook: when the $t$-test loses power

Two groups of 15, the second shifted up by 1. Test at 5%, and count how often each test detects the
shift over 2000 datasets:

| data | $t$-test | Mann–Whitney |
|---|---|---|
| normal, sd 1 | 0.75 | 0.71 |
| 10% of points with sd 5 | 0.41 | 0.58 |
| $t$ with 2 degrees of freedom | 0.28 | 0.42 |

With normal data the rank test gives up a little power. With a few outliers, or heavy tails, it wins by
a lot: the outliers inflate the $t$-test's standard error, while a rank can only be so extreme. Both tests
keep their 5% level under the null here (3.7% and 4.3% with contaminated data); the difference is power.

## 2. Intuition: shuffle the labels

Fisher's lady claims she can taste whether milk or tea went into the cup first. Eight cups, four of each,
in random order; she must pick the four milk-first cups. If she can't tell, her choice is unrelated to the
truth, and each of the $\binom84 = 70$ ways to choose four cups is equally likely
(<Ref to="math/probability/counting">counting</Ref>). She gets all four right with probability
$1/70 = 0.014$. That is an exact $p$-value, and the only assumption is the randomisation of the cups.

The same logic works for any two-group comparison. Under the null that treatment has no effect, each
person's outcome would have been the same in either group, so the observed values are fixed and only the
labels are random. Recompute the difference of means for every way of splitting the pooled values into
groups of the original sizes. If the observed difference is among the most extreme 5% of these, reject.

Ranks push this one step further. Replace each value by its rank in the pooled sample. Under the null,
the ranks in group A are a uniformly random subset of $\{1, \dots, N\}$, whatever the distribution of the
data. So the null distribution of any rank statistic can be tabulated once, for all problems.

## 3. Definitions

- **Exchangeable**: $(Z_1, \dots, Z_N)$ has the same distribution as $(Z_{\pi(1)}, \dots, Z_{\pi(N)})$ for
  every permutation $\pi$. I.i.d. samples are exchangeable; so are the outcomes of a randomised experiment
  under the sharp null of no effect.
- **Permutation test**: for a statistic $T$ and the group $G$ of relabellings allowed by the null,
  $p = \#\{g \in G : T(gZ) \ge T(Z)\}/|G|$. The **Monte Carlo version** draws $B$ random relabellings and
  uses $p = (1 + \#\{b : T^*_b \ge T\})/(B + 1)$.
- **Mann–Whitney $U$** (equivalently the Wilcoxon rank-sum $W$): $U = \#\{(i, j) : x_i > y_j\}$, with
  $W = U + n_1(n_1 + 1)/2$ the sum of the $x$-ranks. Under the null, $\mathbb EU = n_1n_2/2$ and
  $\operatorname{Var}U = n_1n_2(n_1 + n_2 + 1)/12$.
- **Wilcoxon signed-rank**: for paired differences $d_i$, $W^+$ is the sum of the ranks of $\lvert d_i\rvert$ over
  the positive $d_i$. Under the null of a distribution symmetric about 0, each sign is a fair coin
  independent of the ranks.
- **Pearson's $\chi^2$**: with observed counts $O_j$ and expected counts $E_j$ under the null,
  $X^2 = \sum_j(O_j - E_j)^2/E_j$.
- **Kolmogorov–Smirnov**: $D_n = \sup_x\lvert F_n(x) - F_0(x)\rvert$, where $F_n$ is the empirical CDF.
- **Fisher's exact test**: for a 2×2 table with fixed margins, the count in one cell is hypergeometric
  under independence.

## 4. Worked examples

### (a) An exact permutation test, and its rank version

Group A: 19, 22, 25, 26. Group B: 14, 15, 17, 20, 23. The difference of means is $23 - 17.8 = 5.2$. There
are $\binom94 = 126$ ways to choose which four of the nine values form group A. Enumerating them, 5 give a
difference of at least 5.2, so the one-sided permutation $p$-value is $5/126 = 0.040$.

In ranks, the pooled order is 14, 15, 17, 19, 20, 22, 23, 25, 26, so A's ranks are 4, 6, 8, 9 with sum
$W = 27$ and $U = 27 - 10 = 17$ (of the 20 pairs, A wins 17). Seven of the 126 subsets have rank sum at
least 27, so the exact one-sided Mann–Whitney $p$-value is $7/126 = 0.056$. The normal approximation
$z = (17 - 10)/\sqrt{16.67} = 1.71$ gives 0.043. With samples this small, use the exact distribution.

### (b) Mendel's peas

Mendel's dihybrid cross produced 315 round yellow, 108 round green, 101 wrinkled yellow and 32 wrinkled
green peas. Under the 9:3:3:1 ratio, the expected counts out of 556 are 312.75, 104.25, 104.25 and 34.75.
Then

$$X^2 = \frac{2.25^2}{312.75} + \frac{3.75^2}{104.25} + \frac{3.25^2}{104.25} + \frac{2.75^2}{34.75} = 0.47,$$

with $4 - 1 = 3$ degrees of freedom: $p = 0.93$. The fit is excellent. (Fisher's complaint, in the fun
facts, was that across all the experiments it is too excellent.)

### (c) A 2×2 table

Thirty patients, 15 per arm. Treated: 12 recovered, 3 didn't. Control: 5 recovered, 10 didn't. Under
independence the expected counts are 8.5 and 6.5 in each row, and $X^2 = 6.65$ on 1 degree of freedom,
$p = 0.010$. Fisher's exact test conditions on the margins (17 recovered, 15 treated): the number of
treated recoveries is hypergeometric, and the two-sided exact $p$-value is $0.025$. With expected
counts this small the χ² approximation is optimistic; the exact test is the safer report.

## 5. Faded example

Eight paired differences (after − before): $1.8, -0.4, 2.6, 0.9, 3.1, -1.2, 1.5, 2.2$. Test whether the
median difference is 0 against "positive", with the Wilcoxon signed-rank test.

1. Rank the absolute values: $0.4 \to 1$, $0.9 \to 2$, $1.2 \to 3$, $1.5 \to 4$, $1.8 \to 5$,
   $2.2 \to \dots$, $2.6 \to \dots$, $3.1 \to \dots$
2. $W^+$ is the sum of the ranks of the positive differences: $\dots$
3. Under the null, each of the $2^8 = 256$ sign patterns is equally likely. Seven patterns give
   $W^+ \ge \dots$, so $p = \dots$
4. Why do the signs become fair coins under the null?

<details><summary>Answers</summary>

1. $6, 7, 8$.
2. All ranks except those of $-0.4$ (rank 1) and $-1.2$ (rank 3): $36 - 4 = 32$.
3. $W^+ \ge 32$; $p = 7/256 = 0.027$.
4. If the differences are symmetric about 0, then $d$ and $-d$ have the same distribution, so given
   $\lvert d_i\rvert$, the sign of $d_i$ is $\pm$ with probability $1/2$ each, independently across pairs.
</details>

## 6. Quick checks

1. What assumption makes a permutation test exact?
2. Why does the Monte Carlo $p$-value add 1 to the numerator and denominator?
3. What is $\mathbb EU$ under the null for groups of 10 and 12?
4. How many degrees of freedom does χ² have for a 3×4 contingency table?
5. Why does the KS statistic's null distribution not depend on $F_0$ (if continuous)?

<details><summary>Answers</summary>

1. Exchangeability of the observations under the null (for example, randomised assignment under the
   sharp null).
2. The observed labelling is itself one of the equally likely relabellings; counting it makes
   $P(p \le \alpha) \le \alpha$ exactly, and avoids $p = 0$.
3. $10 \times 12/2 = 60$.
4. $(3 - 1)(4 - 1) = 6$.
5. $F_0(X_i)$ is uniform, and $\sup_x\lvert F_n(x) - F_0(x)\rvert$ equals the same supremum for the uniform
   sample $F_0(X_i)$, since a continuous increasing $F_0$ only relabels the $x$-axis.
</details>

## 7. Theory

### Permutation tests are exact

Let $G$ be a finite group of transformations (permutations of the labels) under which the data's null
distribution is invariant: $gZ \overset d= Z$ for all $g \in G$. Order the values $T(gZ)$, $g \in G$, and
reject when $T(Z)$ is among the top $\lfloor\alpha\lvert G\rvert\rfloor$.

**Theorem.** Under the null, $P(p \le \alpha) \le \alpha$, where $p = \#\{g : T(gZ) \ge T(Z)\}/\lvert G\rvert$.

*Proof.* Let $Z' = hZ$ with $h$ uniform on $G$ and independent of $Z$. By invariance $Z' \overset d= Z$. The
multiset $\{T(gZ') : g \in G\} = \{T(gZ) : g \in G\}$ is the same for every $h$ (it is the orbit of $Z$), and
$T(Z') = T(hZ)$ is a uniformly random member of it. The chance that a uniform draw from a list of
$\lvert G\rvert$ values is among the top $\alpha$ fraction, counting ties against us, is at most $\alpha$. $\square$

For the Monte Carlo version, the observed statistic and $B$ draws $T^*_b$ are exchangeable under the null,
so the rank of $T$ among the $B + 1$ values is uniform, and
$P\big((1 + \#\{T^*_b \ge T\})/(B + 1) \le \alpha\big) \le \alpha$. Without the $+1$s the test is
anticonservative. The Monte Carlo error is small: at $p = 0.05$ with $B = 999$ its standard error is
0.007.

The statistic can be anything: difference of means, of medians, of trimmed means, a $t$-statistic, a
correlation. The test is exact for all of them; the choice only affects power. A permutation test with the
$t$-statistic has nearly the $t$-test's power under normality and keeps its level when normality fails.

**What the null must be.** Permuting tests exchangeability, which is stronger than "equal means". If the
groups have equal means but different variances, a permutation test of means is not exact (the
Behrens–Fisher problem); studentising the statistic restores asymptotic validity.

**Randomisation inference.** In a randomised experiment, the labels really were assigned at random, so
under the sharp null ($Y_i(1) = Y_i(0)$ for every unit) the permutation distribution is the actual
randomisation distribution. Nothing about the population or sampling is assumed. This was Fisher's
argument for randomising
(<Ref to="math/causal/experimental-design">design of experiments</Ref>).

### Rank tests

Under the null, the vector of ranks of the $x$'s is a uniformly random $n_1$-subset of $\{1, \dots, N\}$
(ties have probability 0 for continuous data). Any rank statistic is therefore **distribution-free**: its
null distribution is a counting problem, the same for every continuous distribution.

For Mann–Whitney, write $U = \sum_{i,j}\mathbb 1\{x_i > y_j\}$. Each indicator has mean $1/2$, so
$\mathbb EU = n_1n_2/2$. Computing the covariances of the indicators (pairs sharing an $x$ or a $y$ have
covariance $1/12$) gives $\operatorname{Var}U = n_1n_2(n_1 + n_2 + 1)/12$, and $U$ is asymptotically
normal. $U/(n_1n_2)$ estimates $P(X > Y)$, the probability of superiority, which is what the test is
really about: it detects shifts and more generally stochastic dominance, not differences in means as such.

**Efficiency.** Pitman's asymptotic relative efficiency of test A to test B is the limiting ratio of
sample sizes B needs to match A's power against nearby alternatives. For a location shift in a density
$f$ with variance $\sigma^2$, the Wilcoxon test against the $t$-test has

$$\mathrm{ARE} = 12\sigma^2\Big(\int f^2\Big)^2.$$

For the normal it is $3/\pi = 0.955$: the rank test needs about 5% more data. Hodges and Lehmann (1956)
proved it is at least $108/125 = 0.864$ for every $f$, and it is unbounded above (infinite for the Cauchy,
where the $t$-test has no power growth at all). This is the hook's table in asymptotic form: little to
lose, potentially much to gain.

### Goodness of fit

**Pearson's χ².** With $k$ cells and multinomial counts, $X^2 \to \chi^2_{k-1}$ under the null. The reason:
the standardised counts $(O_j - E_j)/\sqrt{E_j}$ are asymptotically normal with covariance
$I - \sqrt p\sqrt p^\top$, a projection of rank $k - 1$, and the squared length of a normal vector projected
onto a $(k-1)$-dimensional subspace is $\chi^2_{k-1}$. Estimating $s$ parameters by maximum likelihood
from the grouped data removes $s$ more degrees of freedom. $X^2$ is also the second-order expansion of the
likelihood-ratio statistic $G^2 = 2\sum O_j\log(O_j/E_j)$. The approximation is reasonable when every
$E_j \ge 5$ or so.

**Kolmogorov–Smirnov.** Since $F_0(X_i)$ is uniform when $F_0$ is continuous, $D_n$ has the same null
distribution for every such $F_0$, and $\sqrt nD_n$ converges to the supremum of a Brownian bridge, whose
distribution Kolmogorov computed: $P(\sup\lvert B\rvert > x) = 2\sum_{k \ge 1}(-1)^{k-1}e^{-2k^2x^2}$. The 5%
critical value is $1.36/\sqrt n$. KS is most sensitive near the middle of the distribution, where
$F_0(1 - F_0)$ is largest, and weak in the tails; Anderson–Darling weights the tails up. If the parameters
of $F_0$ are estimated from the same data, the KS null distribution changes (the Lilliefors correction):
plugging estimates in makes the test conservative.

### Contingency tables

For an $r \times c$ table with row totals $R_i$, column totals $C_j$ and total $N$, independence predicts
$E_{ij} = R_iC_j/N$. Pearson's $X^2 = \sum_{ij}(O_{ij} - E_{ij})^2/E_{ij}$ is approximately
$\chi^2_{(r-1)(c-1)}$: there are $rc - 1$ free cells and $(r - 1) + (c - 1)$ estimated margins.

Fisher's exact test conditions on both margins. For a 2×2 table with cells $a, b, c, d$, given the margins,

$$P(a) = \frac{\binom{a + b}{a}\binom{c + d}{c}}{\binom{N}{a + c}},$$

the hypergeometric distribution, and the $p$-value sums the probabilities of tables at least as extreme.
Conditioning on the margins removes the nuisance parameters (the overall recovery rate), which is why the
test is exact. It is conservative for discrete data, because only a few $p$-values are achievable.

### Going deeper

- **Rank-based estimation.** Inverting the Wilcoxon test gives the Hodges–Lehmann estimator of a shift,
  the median of all pairwise differences $x_i - y_j$, with a confidence interval from the $U$
  distribution.
- **Kruskal–Wallis and Friedman** extend rank tests to several groups and to blocked designs.
- **Conditional inference and permutation tests in regression**: permuting residuals (Freedman–Lane)
  tests one coefficient while keeping the others.
- **Conformal prediction** turns the exchangeability argument of the permutation proof into
  distribution-free prediction intervals: see [conformal prediction](/math/statistics/conformal-prediction/).

## 8. Pitfalls

- **"Nonparametric" is not "assumption-free".** Permutation tests need exchangeability under the null.
  With unequal variances, clustered data or time dependence, naive permuting gives the wrong level.
- **Mann–Whitney is not a test of medians.** It tests $P(X > Y) = 1/2$. Two distributions with equal
  medians but different shapes can give a significant result.
- **Ties.** Ranks with ties need midranks and a variance correction; with many ties use the exact
  permutation distribution of the midranks.
- **KS with estimated parameters.** Testing normality by plugging in $\bar x$ and $s$ and using KS
  tables is far too conservative. Use Lilliefors or Shapiro–Wilk.
- **χ² with small expected counts.** If many $E_j < 5$, merge cells or use an exact test.
- **Too few permutations.** With $B = 99$ the smallest possible $p$-value is 0.01, and at $p \approx 0.05$
  the Monte Carlo standard error is 0.022. Use at least 999, more for small $\alpha$.

## 9. Simulation

`sims/nonparametric_tests.py` recomputes every number above: the power table for the $t$-test,
Mann–Whitney and a permutation test of means under three distributions, the sizes under the null, the
lady-tasting-tea probabilities, the worked permutation and rank tests by full enumeration, Mendel's χ²,
KS critical values and power, the 2×2 table, the efficiency constants and the exercises' numbers. The
tour's first figure builds a permutation distribution shuffle by shuffle; the second shows the KS
statistic as the largest gap between an empirical CDF and the normal.

## 12. Connections

- These are tests in the sense of <Ref to="math/statistics/confidence-and-testing">confidence and
  testing</Ref>, with null distributions built from the data instead of a model.
- Exact null distributions are counts (<Ref to="math/probability/counting">counting</Ref>): binomial
  coefficients for permutations, the hypergeometric for Fisher's test.
- The <Ref to="math/statistics/bootstrap">bootstrap</Ref> is the other resampling method; it estimates
  sampling variability rather than a null distribution.
- Randomisation inference is the analysis that <Ref to="math/causal/experimental-design">design of
  experiments</Ref> makes possible.
- Exchangeability also powers [conformal prediction](/math/statistics/conformal-prediction/).

## Further reading

- Wasserman, *All of Statistics*, §10.5 and §10.8: permutation and χ² tests in a few pages.
- Lehmann, *Nonparametrics: Statistical Methods Based on Ranks*: the classic on rank tests, clear and
  example-driven.
- Good, *Permutation, Parametric and Bootstrap Tests of Hypotheses*: practical permutation tests for many
  designs.
- Fisher, *The Design of Experiments*, ch. II: the tea, and the argument for randomisation.
