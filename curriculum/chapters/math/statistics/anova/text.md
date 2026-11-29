# Analysis of variance

Three fertilisers, five teaching methods, four machine settings crossed with two materials: whenever the predictors are
categories, the question "does the factor matter?" becomes "do the group means differ by more than the scatter within
groups would explain?". The analysis of variance answers it by splitting the total variation into a part between groups and a
part within them, and comparing the two. It is the <Ref to="math/statistics/linear-models">linear model</Ref> with indicator
predictors, organised around sums of squares, and it is how designed experiments
(<Ref to="math/causal/experimental-design">experimental design</Ref>) are analysed. A significant $F$ says only that *some*
means differ; deciding which ones, without fooling yourself by testing many pairs, needs a multiple-comparison procedure.

## 1. Hook: do the treatments work?

A classic dataset (Dobson 1983) records the dried weight of 30 plants: 10 controls and 10 under each of two treatments.

| group | mean weight |
|---|---|
| control | 5.03 |
| treatment 1 | 4.66 |
| treatment 2 | 5.53 |

Compare each treatment with the control by a two-sample $t$-test: $p = 0.19$ for treatment 1 and $p = 0.09$ for treatment 2.
Neither is significant at 5%. Yet the one-way ANOVA $F$-test of "all three means equal" gives $F = 4.85$ on 2 and 27 degrees
of freedom, $p = 0.016$.

Both are right. The groups do differ, but what differs is the two treatments from each other (difference 0.87, Tukey-adjusted
$p = 0.012$), not either from the control. And the opposite trap is worse: run every pairwise test at 5% on ten groups whose
means are all equal, and at least one comes out "significant" **61%** of the time.

## 2. Intuition: between and within

Plot the 30 weights in three columns. Each observation's deviation from the grand mean splits into two pieces:

$$y_{ij} - \bar y = (\bar y_i - \bar y) + (y_{ij} - \bar y_i):$$

how far its group mean is from the grand mean, plus how far it is from its group mean. Square and add: the cross terms vanish
(within each group the second piece sums to 0), so

$$\underbrace{\sum_{ij}(y_{ij} - \bar y)^2}_{\text{SST}} = \underbrace{\sum_in_i(\bar y_i - \bar y)^2}_{\text{SSB}} + \underbrace{\sum_{ij}(y_{ij} - \bar y_i)^2}_{\text{SSW}}.$$

If the true means are equal, the group means still scatter, but only as much as noise of variance $\sigma^2/n_i$ makes them.
SSW measures $\sigma^2$ directly. So compare them, each divided by its degrees of freedom: a ratio near 1 is what equal means
predict, a large ratio says the group means are more spread out than chance allows.

## 3. Definitions

**One-way model.** $y_{ij} = \mu_i + \varepsilon_{ij}$ for groups $i = 1, \dots, k$ and units $j = 1, \dots, n_i$, $N = \sum n_i$, with $\varepsilon_{ij}$ iid $N(0, \sigma^2)$.
Equivalently $\mu_i = \mu + \alpha_i$ with a constraint such as $\sum n_i\alpha_i = 0$ (effects) or $\alpha_1 = 0$ (treatment coding).

**ANOVA table.**

| source | SS | df | mean square | $F$ |
|---|---|---|---|---|
| between groups | SSB | $k - 1$ | MSB = SSB/$(k - 1)$ | MSB/MSW |
| within groups | SSW | $N - k$ | MSW = SSW/$(N - k)$ | |
| total | SST | $N - 1$ | | |

**F-test.** Under $H_0: \mu_1 = \dots = \mu_k$, $F = \mathrm{MSB}/\mathrm{MSW} \sim F_{k - 1, N - k}$. MSW is unbiased for $\sigma^2$ whatever the means; $\mathbb E\,\mathrm{MSB} = \sigma^2 + \sum n_i(\mu_i - \bar\mu)^2/(k - 1)$
with $\bar\mu = \sum n_i\mu_i/N$.

**Effect size.** $\eta^2 = \mathrm{SSB}/\mathrm{SST}$, the $R^2$ of the model.

**Two-way model with interaction.** For factors $A$ ($a$ levels) and $B$ ($b$ levels), $r$ replicates per cell,

$$y_{ijk} = \mu + \alpha_i + \beta_j + (\alpha\beta)_{ij} + \varepsilon_{ijk},$$

with effects summing to zero over each index. The **interaction** $(\alpha\beta)_{ij}$ is how much cell $(i, j)$ departs from additivity.

**Contrast.** A combination $\psi = \sum c_i\mu_i$ with $\sum c_i = 0$, estimated by $\sum c_i\bar y_i$ with variance $\sigma^2\sum c_i^2/n_i$.

**Family-wise error rate (FWER).** The probability of at least one false rejection among a family of tests.

**Tukey's HSD.** With equal group sizes $n$, declare $\mu_i \ne \mu_{i'}$ when

$$\lvert\bar y_i - \bar y_{i'}\rvert > q_{k, N - k}(1 - \alpha)\sqrt{\mathrm{MSW}/n},$$

where $q_{k, \nu}$ is the studentized range distribution: the law of $(\max_i Z_i - \min_i Z_i)/s$ for $k$ independent standard normals and an
independent $s^2 \sim \chi^2_\nu/\nu$.

## 4. Worked examples

### (a) The plant data

Group means 5.032, 4.661, 5.526; grand mean 5.073.

- $\mathrm{SSB} = 10\big[(5.032 - 5.073)^2 + (4.661 - 5.073)^2 + (5.526 - 5.073)^2\big] = 3.766$, on 2 df: MSB = 1.883.
- $\mathrm{SSW} = 10.492$ on 27 df: MSW = 0.389, so $\hat\sigma = 0.62$.
- $F = 1.883/0.389 = 4.85$. The 5% point of $F_{2, 27}$ is 3.35, and $p = 0.016$.
- $\eta^2 = 3.766/14.258 = 0.26$: the groups explain about a quarter of the variation.

### (b) The same thing as a regression

Code $x_1 = 1$ for treatment 1 and $x_2 = 1$ for treatment 2, and fit $y = \beta_0 + \beta_1x_1 + \beta_2x_2 + \varepsilon$. Least squares gives $\hat\beta_0 = 5.032$ (the
control mean), $\hat\beta_1 = -0.371$ and $\hat\beta_2 = 0.494$ (differences from control), with residual sum of squares 10.492 = SSW. The
$F$-test of $\beta_1 = \beta_2 = 0$ compares this model with the intercept-only model, whose residual sum of squares is SST:

$$F = \frac{(\mathrm{SST} - \mathrm{SSW})/2}{\mathrm{SSW}/27} = 4.85.$$

The individual $t$-tests of $\beta_1$ and $\beta_2$ are the treatment-versus-control comparisons, $p = 0.19$ and $0.09$.

### (c) Which pairs differ?

With $q_{3, 27}(0.95) = 3.506$ and $\sqrt{0.389/10} = 0.197$, Tukey's honestly significant difference is $3.506 \times 0.197 = 0.691$.

| comparison | difference | unadjusted $p$ | Bonferroni | Tukey |
|---|---|---|---|---|
| treatment 1 − control | −0.371 | 0.194 | 0.583 | 0.391 |
| treatment 2 − control | 0.494 | 0.088 | 0.263 | 0.198 |
| treatment 2 − treatment 1 | 0.865 | 0.0045 | 0.013 | 0.012 |

Only the two treatments differ by more than 0.691. Bonferroni multiplies each $p$ by 3 and is slightly more conservative than
Tukey, which uses the exact joint distribution of the three differences.

### (d) Two factors and an interaction

A simulated $2 \times 3$ experiment with 10 runs per cell has cell means

| | $B_1$ | $B_2$ | $B_3$ |
|---|---|---|---|
| $A_1$ | 9.50 | 14.34 | 17.09 |
| $A_2$ | 9.88 | 12.02 | 12.88 |

$B$ raises the response at both levels of $A$, but by much more under $A_1$: plotted against $B$, the two lines are not parallel. The
ANOVA gives $F_A = 9.70$ ($p = 0.003$), $F_B = 22.2$ ($p < 10^{-7}$) and $F_{AB} = 4.09$ on 2 and 54 df ($p = 0.022$). With a real interaction,
"the effect of $B$" has no single value: report the effect of $B$ at each level of $A$.

## 5. Faded example

Four diets, 6 animals each, give weight gains with group means 10, 12, 15, 11 (grand mean 12) and within-group sum of
squares 100.

1. SSB $= 6[(10 - 12)^2 + (12 - 12)^2 + (15 - 12)^2 + (11 - 12)^2] = $ ___ . *(84)*
2. Degrees of freedom: between ___ , within ___ . *(3, 20)*
3. MSB = ___ , MSW = ___ , $F = $ ___ . *(28, 5, 5.6)*
4. The 5% point of $F_{3, 20}$ is 3.10, so ___ . *(reject equal means; $p \approx 0.006$)*
5. With $q_{4, 20}(0.95) = 3.96$, the HSD is $3.96\sqrt{5/6} = $ ___ , so the pairs that differ are ___ . *(3.61; diet 3 against diets 1 and 4)*

## 6. Quick checks

1. Why do the cross terms vanish in SST = SSB + SSW? *(Within each group the deviations from the group mean sum to 0.)*
2. What does $F \approx 1$ suggest? *(The group means vary about as much as noise alone would make them.)*
3. With two groups, how is the ANOVA $F$ related to the pooled $t$-test? *($F = t^2$.)*
4. Ten groups, all pairwise tests at 5%, all means equal: chance of at least one false positive? *(About 0.61 in the simulation.)*
5. What does a significant interaction mean? *(The effect of one factor depends on the level of the other.)*

## 7. Theory

### The geometry of the F-test

In $\mathbb R^N$ let $V_0$ be the span of $\mathbf 1$ and $V$ the span of the $k$ group indicators, so $V_0 \subset V$. The fitted vector of the full model is
the projection $P_Vy$ (each $y_{ij}$ replaced by $\bar y_i$), of the null model $P_{V_0}y = \bar y\mathbf 1$. Then

$$y - P_{V_0}y = (P_V - P_{V_0})y + (I - P_V)y$$

is an orthogonal decomposition into subspaces of dimension $k - 1$ and $N - k$, and SSB and SSW are the squared lengths. By
Cochran's theorem, if $y \sim N(\mu, \sigma^2I)$ then $\lVert(I - P_V)y\rVert^2/\sigma^2 \sim \chi^2_{N - k}$ always, and under $H_0$ ($\mu \in V_0$) $\lVert(P_V - P_{V_0})y\rVert^2/\sigma^2 \sim \chi^2_{k - 1}$,
independently. Their scaled ratio is $F_{k - 1, N - k}$. Off the null, SSB$/\sigma^2$ is noncentral $\chi^2$ with noncentrality
$\lambda = \sum n_i(\mu_i - \bar\mu)^2/\sigma^2$, which gives the power: for three groups of $n$ with means $0, 0, \delta$ in units of $\sigma$, $\lambda = 2n\delta^2/3$,
and $\delta = 1$ needs $n = 20$ per group for 90% power.

This is the general nested-model $F$-test of the linear-models chapter; ANOVA is the case where the subspaces are spanned by indicators.

### Balanced factorial designs are orthogonal

In a two-way layout with $r$ replicates per cell, the subspaces for the grand mean, the $A$ main effects, the $B$ main effects and the
interaction are mutually orthogonal, of dimensions $1$, $a - 1$, $b - 1$ and $(a - 1)(b - 1)$. Then

$$\mathrm{SST} = \mathrm{SS}_A + \mathrm{SS}_B + \mathrm{SS}_{AB} + \mathrm{SSE},$$

$$\mathrm{SS}_A = br\sum_i(\bar y_{i\cdot\cdot} - \bar y)^2, \quad \mathrm{SS}_{AB} = r\sum_{ij}(\bar y_{ij\cdot} - \bar y_{i\cdot\cdot} - \bar y_{\cdot j\cdot} + \bar y)^2,$$

and each factor's sum of squares is the same whatever else is in the model. Orthogonality is what designed experiments buy.

**Unbalanced data.** With unequal cell counts the subspaces are no longer orthogonal, and "the sum of squares for $A$" depends
on what has been fitted first. *Type I* (sequential) sums of squares add terms in order; *Type II* tests each main effect after
the other main effects but ignoring the interaction; *Type III* tests each term after all others, which only makes sense with
sum-to-zero coding. They agree when the design is balanced. Choose the comparison of nested models you actually mean.

### Multiple comparisons

For $m$ tests each at level $\alpha$, Bonferroni's inequality gives $\mathrm{FWER} \le m\alpha$, so testing each at $\alpha/m$ controls it. This
holds for any dependence but is conservative when the tests are correlated, as pairwise comparisons sharing groups are.

Tukey's method is exact for all $\binom k2$ pairs in balanced designs: all pairwise differences fall within $\pm q\sqrt{\mathrm{MSW}/n}$
exactly when the range of the group means (centred at their true values) does, and the studentized range is the law of that
range. Simulating 20,000 null datasets with groups of 10: all pairwise 5% $t$-tests produce at least one false positive with
probability 0.12 ($k = 3$), 0.28 ($k = 5$) and 0.61 ($k = 10$); Tukey's procedure holds 0.05 in each case, as does the $F$-test.

**Scheffé's method** covers every contrast at once, including ones chosen after looking at the data: reject $\psi = 0$ when
$\hat\psi^2 > (k - 1)F_{k - 1, N - k}(1 - \alpha)\,\mathrm{MSW}\sum c_i^2/n_i$. Its link to the $F$-test is exact: the overall $F$-test rejects if and only if *some*
contrast is significant by Scheffé's criterion. For pairs only, Tukey is sharper; for comparing each treatment with one
control, Dunnett's method is.

### Assumptions and alternatives

ANOVA assumes independence, normal errors and equal variances. The $F$-test is robust to non-normality in balanced designs
with moderate $n$, but unequal variances with unequal group sizes distort its level: the small groups' variance matters most.
Welch's ANOVA allows unequal variances; the Kruskal–Wallis test replaces the data by ranks. Random-effects ANOVA, where
the groups are a sample from a population, estimates the between-group variance instead of testing fixed means
([mixed-effects models](/math/statistics/mixed-effects-models/)).

## 8. Pitfalls

- **Pairwise tests without adjustment**, or "fishing" for the comparison that works after a significant $F$.
- **Reading a non-significant pairwise test as "no difference"**, as in the hook: absence of evidence for each pair is not evidence
  of absence, and the $F$-test pools information across groups.
- **Interpreting main effects in the presence of an interaction.** Look at the interaction plot first.
- **Type I sums of squares in unbalanced designs**, where the answer depends on the order of the terms.
- **Pseudo-replication.** Measuring one plant five times is not five plants; the error term must match the unit that was
  randomised (split-plot designs have more than one).

## 9. Simulation

`sims/anova.py` computes the plant-data ANOVA table, refits it as a regression on dummies, gives the unadjusted,
Bonferroni and Tukey comparisons, simulates the family-wise error of pairwise testing for 3, 5 and 10 groups, fits the
two-way example with interaction, and computes the power table from the noncentral $F$. The tour's figures show the
between/within split and the $F$ distribution for one-way data you control, and the interaction plot and two-way ANOVA
table for a $2 \times 3$ design.

## 12. Connections

- ANOVA is a <Ref to="math/statistics/linear-models">linear model</Ref> with indicator predictors; its $F$-test is the nested-model test.
- Its main use is analysing randomised, blocked and factorial experiments
  (<Ref to="math/causal/experimental-design">experimental design</Ref>), where orthogonality comes from the design.
- With a random factor it becomes a variance-components model ([mixed-effects models](/math/statistics/mixed-effects-models/));
  with non-normal responses, analysis of deviance in a [GLM](/math/statistics/glms-in-practice/).
- Family-wise error control is one end of a spectrum whose other end is the false discovery rate
  ([multiple testing](/math/statistics/multiple-testing/)).

## Further reading

- Montgomery, *Design and Analysis of Experiments*, ch. 3–5.
- Seber and Lee, *Linear Regression Analysis*, ch. 8, for the linear-model theory.
- Scheffé, *The Analysis of Variance*, the classical treatment.
- Fisher, *Statistical Methods for Research Workers*, ch. 7, where it began.
