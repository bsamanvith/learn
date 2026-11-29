# Multiple testing and false discovery rates

A single test at level 5% is wrong 5% of the time when nothing is going on
(<Ref to="math/statistics/confidence-and-testing">confidence intervals and tests</Ref>). Run a thousand
tests and that 5% becomes fifty false positives, mixed in with whatever real effects there are and
indistinguishable from them. Genomics, brain imaging, A/B testing platforms and any analysis with many
outcomes face this every day. There are two ways to respond. Control the chance of making *any* false
positive (the family-wise error rate), or control the *fraction* of your discoveries that are false (the
false discovery rate). The first is strict and loses power fast as the number of tests grows. The second,
due to Benjamini and Hochberg, scales to millions of tests. The same arithmetic, applied to choices
researchers don't report, explains much of the replication crisis.

## 1. Hook: a thousand tests, a hundred real effects

A screen tests 1000 hypotheses. 900 are null; 100 have a real effect, a $z$-statistic with mean 3. Each
gives a two-sided $p$-value. Averaged over 400 such screens:

| rule | discoveries | false | true | false fraction |
|---|---|---|---|---|
| $p \le 0.05$, no correction | 129.6 | 44.3 | 85.3 | 34% |
| Bonferroni, $p \le 0.05/1000$ | 14.4 | 0.03 | 14.4 | 0.2% |
| Benjamini–Hochberg, $q = 0.1$ | 67.7 | 6.2 | 61.5 | 8.9% |

Without correction a third of the "discoveries" are noise. Bonferroni almost never makes a false
discovery (3% of screens have one), but finds only 14 of the 100 real effects. Benjamini–Hochberg finds
61, and about 9% of what it reports is false, just under the 10% it promised. Which of these you want
depends on what a false discovery costs.

## 2. Intuition: count the errors

Fix $m$ hypotheses, of which $m_0$ are true nulls. After testing, the outcomes fall into a table:

| | not rejected | rejected | total |
|---|---|---|---|
| null true | $U$ | $V$ | $m_0$ |
| null false | $T$ | $S$ | $m - m_0$ |
| total | $m - R$ | $R$ | $m$ |

$R$ is observed; $V$, the number of false discoveries, is not. Testing each hypothesis at level $\alpha$
makes $\mathbb E V = m_0\alpha$, by linearity of expectation over indicators
(<Ref to="math/probability/random-variables">random variables</Ref>). Two summaries of $V$ give the two
schools:

- **Family-wise error rate**: $\mathrm{FWER} = P(V \ge 1)$. Appropriate when one false claim is costly:
  a confirmatory clinical trial with several endpoints.
- **False discovery rate**: $\mathrm{FDR} = \mathbb E\big[V/\max(R, 1)\big]$, the expected false fraction
  among discoveries. Appropriate when discoveries are leads to follow up: a gene screen, a list of
  candidate features.

When every null is true, $V = R$, so $V/\max(R,1)$ is 1 if anything is rejected and 0 otherwise: the FDR
equals the FWER. When some effects are real, $V/R \le \mathbb 1\{V \ge 1\}$, so $\mathrm{FDR} \le
\mathrm{FWER}$ always. Controlling the FDR is the weaker demand, and it buys power.

## 3. Definitions

Let $p_{(1)} \le \dots \le p_{(m)}$ be the ordered $p$-values with hypotheses $H_{(1)}, \dots, H_{(m)}$.

- **Bonferroni**: reject $H_i$ if $p_i \le \alpha/m$.
- **Holm** (step-down): for $i = 1, 2, \dots$, reject $H_{(i)}$ while $p_{(i)} \le \alpha/(m - i + 1)$;
  stop at the first failure and accept the rest.
- **Benjamini–Hochberg** (step-up): let $k = \max\{i : p_{(i)} \le qi/m\}$ and reject
  $H_{(1)}, \dots, H_{(k)}$ (nothing if no such $i$).
- **Benjamini–Yekutieli**: BH run at level $q/c_m$ with $c_m = \sum_{i=1}^m 1/i \approx \ln m + 0.58$.
- **Adjusted $p$-value**: the smallest level at which the procedure would reject that hypothesis. For
  Bonferroni $\min(mp_i, 1)$; for BH $\tilde p_{(i)} = \min_{j \ge i}\min(mp_{(j)}/j, 1)$.
- **Weak control** means the error rate is bounded when all nulls are true; **strong control** means it is
  bounded whatever subset of nulls is true. Bonferroni, Holm and BH (for the FDR) all give strong control.

A picture fixes BH: plot $p_{(i)}$ against $i$ and draw the line through the origin with slope $q/m$.
BH rejects everything up to the *last* point below the line, even if some earlier points are above it.
Bonferroni is the horizontal line at height $\alpha/m$.

## 4. Worked examples

### (a) Ten $p$-values, three procedures

The ten ordered $p$-values are
$0.0002, 0.0009, 0.0041, 0.0098, 0.013, 0.021, 0.036, 0.29, 0.51, 0.84$, with $\alpha = q = 0.05$.

- *Bonferroni* compares each with $0.005$: three are below, so it rejects 3.
- *Holm* compares $p_{(i)}$ with $0.05/(11 - i)$: $0.0002 \le 0.005$, $0.0009 \le 0.0056$,
  $0.0041 \le 0.0063$, then $0.0098 > 0.0071$, stop. It rejects 3.
- *BH* compares $p_{(i)}$ with $0.005i$: $0.005, 0.010, 0.015, 0.020, 0.025, 0.030, 0.035, \dots$ The
  sixth, $0.021 \le 0.030$, is below the line; the seventh, $0.036 > 0.035$, is just above, and nothing
  later comes back below. So $k = 6$ and BH rejects 6.

The BH adjusted $p$-values are $0.002, 0.0045, 0.014, 0.025, 0.026, 0.035, 0.051, 0.36, 0.57, 0.84$:
the first six are below 0.05.

### (b) The hook screen, by theory

A non-null $z$ has mean 3. Unadjusted, it is rejected when $|z| > 1.96$, with probability
$\Phi(1.04) + \Phi(-4.96) = 0.851$, so about 85 true discoveries and $900 \times 0.05 = 45$ false ones.
Bonferroni needs $|z| > \Phi^{-1}(1 - 0.05/2000) = 4.06$, which a mean-3 statistic reaches with probability
$0.146$. BH sits between: its threshold adapts to how many small $p$-values there are, landing here at
roughly $p \le 0.007$, or $|z| > 2.7$. Theory (section 7) says its FDR is exactly $m_0q/m = 0.9 \times 0.1 = 0.09$,
which is what the simulation found.

### (c) How many tests make a false positive likely

For $m$ independent true nulls at level $\alpha$, $P(V \ge 1) = 1 - (1 - \alpha)^m$: 0.05 for one test,
0.40 for 10, 0.64 for 20, 0.99 for 100. Twenty jelly-bean colours tested for a link with acne will turn
up a "significant" colour about two times in three.

## 5. Faded example

Eight $p$-values: $0.001, 0.008, 0.012, 0.030, 0.041, 0.060, 0.20, 0.70$.

1. BH at $q = 0.1$: the line is $0.0125i$, i.e. $0.0125, 0.025, 0.0375, 0.05, \dots$ Which is the largest
   $i$ with $p_{(i)}$ below the line? How many are rejected?
2. Holm at $\alpha = 0.05$: the first threshold is $0.05/8 = 0.00625$ and the second $0.05/7 = \dots$
   How many are rejected?
3. Bonferroni at 0.05: $\dots$
4. Why can BH reject $H_{(4)}$ here even though it is the fourth smallest of eight and $0.030 > 0.05/8$?

<details><summary>Answers</summary>

1. Line values $0.0125, 0.025, 0.0375, 0.05, 0.0625, 0.075, 0.0875, 0.1$. $p_{(6)} = 0.060 \le 0.075$, and
   $p_{(7)} = 0.20 > 0.0875$, $p_{(8)} = 0.70 > 0.1$. So $k = 6$: six rejections.
2. $0.001 \le 0.00625$; $0.008 > 0.00714$, stop. One rejection.
3. Only $0.001 \le 0.00625$: one rejection.
4. BH's threshold grows with rank: having many small $p$-values is itself evidence that some effects are
   real, so each is judged against a looser bar. The FDR guarantee is about the fraction of the list, not
   about each item.
</details>

## 6. Quick checks

1. You test 50 true nulls independently at 5%. Expected false positives? Chance of at least one?
2. State the BH procedure.
3. Why is the FDR never larger than the FWER?
4. When all nulls are true, how do FDR and FWER compare?
5. What does peeking at a running experiment do to its false-positive rate?

<details><summary>Answers</summary>

1. $2.5$; $1 - 0.95^{50} = 0.92$.
2. Order the $p$-values, find the largest $i$ with $p_{(i)} \le qi/m$, and reject the $i$ smallest.
3. $V/\max(R,1) \le \mathbb 1\{V \ge 1\}$ pointwise; take expectations.
4. They are equal, since then $V = R$.
5. It inflates it: each look is another chance to cross the threshold. Ten looks at a 5% test give
   about 19%.
</details>

## 7. Theory

### Bonferroni and Holm control the FWER

**Bonferroni.** With $I_0$ the set of true nulls, by the union bound
$P(V \ge 1) = P\big(\bigcup_{i \in I_0}\{p_i \le \alpha/m\}\big) \le m_0\alpha/m \le \alpha$. No
independence is needed; the only assumption is that each null $p$-value is valid,
$P(p_i \le t) \le t$.

For independent tests, Šidák's per-test level $1 - (1-\alpha)^{1/m}$ is exact, and only slightly
larger than $\alpha/m$ (0.002561 against 0.0025 for $m = 20$). Bonferroni's slack is small; its cost is
that $\alpha/m$ is tiny for large $m$, not that the bound is loose.

**Holm.** Suppose Holm makes a false rejection, and let $H_{(j)}$ be the first true null it rejects.
All hypotheses rejected before it are false nulls, so $j - 1 \le m - m_0$, i.e. $m - j + 1 \ge m_0$. It
was rejected because $p_{(j)} \le \alpha/(m - j + 1) \le \alpha/m_0$. So a false rejection implies
$\min_{i \in I_0}p_i \le \alpha/m_0$, which has probability at most $\alpha$ by the union bound. Holm
rejects everything Bonferroni does (its first threshold is $\alpha/m$, and the others are larger), so it is
uniformly more powerful, at the same guarantee. There is no reason to use plain Bonferroni except
simplicity.

### Benjamini–Hochberg controls the FDR

**Theorem** (Benjamini and Hochberg 1995). If the null $p$-values are independent and uniform, and
independent of the non-null ones, then BH at level $q$ has $\mathrm{FDR} = m_0q/m \le q$.

*Proof.* Write $V/\max(R,1) = \sum_{i \in I_0}\mathbb 1\{H_i \text{ rejected}\}/\max(R,1)$. Fix a null
$i$, and let $R^{(i)}$ be the number of rejections BH makes when $p_i$ is replaced by 0. This depends only
on the other $p$-values, so it is independent of $p_i$. The key fact about step-up procedures: if $p_i \le
qk/m$ then $H_i$ is rejected and $R = k$ exactly when $R^{(i)} = k$. (Lowering a rejected $p$-value to 0
changes neither the set of points below the line nor the last one.) So

$$\mathbb E\Big[\frac{\mathbb 1\{H_i \text{ rejected}\}}{\max(R,1)}\Big] = \sum_{k=1}^m\frac1kP\Big(p_i \le \frac{qk}{m},\ R^{(i)} = k\Big) = \sum_{k=1}^m\frac1k\cdot\frac{qk}{m}P(R^{(i)} = k) = \frac qm.$$

Summing over the $m_0$ nulls gives $m_0q/m$. $\square$

Two consequences. First, BH is conservative by the factor $\pi_0 = m_0/m$; estimating $\pi_0$ and running
BH at $q/\hat\pi_0$ (Storey's method) recovers power when many effects are real. Null $p$-values are
uniform, so the fraction above $\lambda$ estimates $\pi_0(1 - \lambda)$: $\hat\pi_0 = \#\{p_i > \lambda\}/(m(1 - \lambda))$.
Second, the proof used independence only through $R^{(i)}$ being independent of $p_i$. Benjamini and
Yekutieli (2001) showed the same bound holds under *positive regression dependence* (roughly, test
statistics that are positively correlated, the common case in practice), and that under arbitrary
dependence BH at level $q/c_m$ is valid, at the cost of a factor $\ln m$ in the level.

### BH as an empirical-Bayes estimate

Reject all $p_i \le t$. The expected number of false rejections is $m_0t \le mt$, and the observed number
of rejections is $R(t)$. So $\widehat{\mathrm{Fdr}}(t) = mt/R(t)$ estimates the false fraction. Choosing
the largest $t$ with $\widehat{\mathrm{Fdr}}(t) \le q$ is exactly BH: at $t = p_{(k)}$, $R(t) = k$ and the
condition reads $p_{(k)} \le qk/m$. In a two-group model where each $p$-value is null with probability
$\pi_0$ and otherwise drawn from an alternative density, $P(\text{null} \mid p \le t) = \pi_0t/F(t)$, which
is what $mt/R(t)$ estimates. Efron's *local* false discovery rate $\mathrm{fdr}(z) = \pi_0f_0(z)/f(z)$ is
the posterior probability that a single case is null, estimated by fitting $f$ to all $m$ statistics:
borrowing strength across many tests in the style of
[empirical Bayes](/math/statistics/empirical-bayes/).

### Hidden multiplicity and the replication crisis

Multiple testing doesn't need a thousand genes. It happens whenever a reported $p$-value is the best of
several the analyst could have reported.

- **Optional stopping.** Test after every batch of data and stop as soon as $p < 0.05$. Under the null the
  $z$-statistic is a scaled random walk, and a random walk eventually crosses any fixed boundary (by the
  law of the iterated logarithm). With 10 equally spaced looks the false-positive rate is 19%; with 100,
  37%. Group-sequential boundaries and anytime-valid methods, covered in
  [sequential tests](/math/statistics/sequential-testing/), fix this.
- **The garden of forking paths.** Several outcome measures, optional covariates, outlier rules and
  subgroups give many analyses of the same data. Even with correlation 0.5 between them, the best of 8
  is significant 25% of the time under the null. Simmons, Nelson and Simonsohn (2011) showed four common
  choices together give 61%. The analyst need not try them all: choosing the analysis after seeing the
  data has the same effect (Gelman and Loken's point).
- **Low power and low prior odds.** If a fraction $\pi$ of tested hypotheses are true, with prior odds
  $R = \pi/(1 - \pi)$, power $1 - \beta$ and level $\alpha$, the chance a significant result is real is

$$\mathrm{PPV} = \frac{(1 - \beta)R}{(1 - \beta)R + \alpha}.$$

With $R = 0.1$ (one in eleven hypotheses true) and power 0.8 it is 0.62; with power 0.2 it is 0.29.
  This is Ioannidis's argument that most published findings can be false even with no misconduct. It is
  Bayes' theorem, and $1 - \mathrm{PPV}$ is the FDR of "publish when $p < 0.05$".
- **Selective reporting.** A literature that publishes only significant results is a BH procedure with no
  denominator: nobody knows $m$.

The remedies follow: preregister the hypotheses and the analysis (fixing the family before seeing the
data), report all tests run, correct for the family you did run, and replicate.

### Going deeper

- **Closed testing** (Marcus, Peritz and Gabriel 1976): reject $H_i$ if every intersection hypothesis
  containing it is rejected by a level-$\alpha$ test. Every FWER-controlling procedure is a shortcut of
  one; Holm is closed testing with Bonferroni local tests.
- **Westfall–Young** permutation methods estimate the distribution of $\min_ip_i$ under the joint null,
  using the real correlation between tests, and so beat Bonferroni when tests are dependent.
- **Knockoffs** (Barber and Candès 2015) control the FDR for variable selection in regression, by building
  fake copies of each predictor that mimic its correlations.
- **Online FDR** (alpha-investing, LORD) controls FDR when hypotheses arrive one at a time, as in a stream
  of A/B tests (<Ref to="math/causal/ab-testing">A/B testing</Ref>).
- **e-values** and the e-BH procedure give FDR control under arbitrary dependence without the $\ln m$
  penalty, and combine naturally with optional stopping.

## 8. Pitfalls

- **Correcting within the wrong family.** The family is what you tested, not what you reported. Ten
  analyses with one reported still need correcting for ten.
- **Reading BH's $q$ as a per-hypothesis error.** A 10% FDR is a property of the list. A particular
  discovery near the cut-off can have a much higher chance of being null (its local fdr).
- **Bonferroni for screening.** With $10^6$ tests, $\alpha/m = 5 \times 10^{-8}$ (the genome-wide
  significance level) finds only huge effects. If discoveries will be followed up, control the FDR.
- **Running BH on a pre-filtered list.** Filtering on the outcome (keep the 100 smallest $p$-values, then
  run BH with $m = 100$) breaks the guarantee. Filtering on something independent of the null $p$-values,
  like overall expression level, is fine.
- **Treating "not significant after correction" as "no effect".** Correction trades power for error
  control; the effect may be real and the study too small.

## 9. Simulation

`sims/multiple_testing.py` recomputes every number above: the 1000-test screen under no correction,
Bonferroni, Holm, BH and BY over 400 replications, the worked and faded examples (with adjusted
$p$-values), the optional-stopping false-positive rates for 1 to 100 looks, the forking-paths rates for
correlated analyses, the PPV table, Šidák's level, BH's behaviour under strong positive dependence, and
Storey's $\hat\pi_0$. The tour's first figure runs a live screen with the BH line and Bonferroni threshold;
the second draws null random walks and counts how often peeking crosses the boundary.

## 12. Connections

- Every procedure here is built from single tests and $p$-values
  (<Ref to="math/statistics/confidence-and-testing">confidence and testing</Ref>).
- $\mathbb E V = m_0\alpha$ and the BH proof are linearity of expectation over indicator variables
  (<Ref to="math/probability/random-variables">random variables</Ref>).
- BH's estimate $mt/R(t)$ and the local fdr are [empirical Bayes](/math/statistics/empirical-bayes/).
- Peeking is the problem that [sequential tests](/math/statistics/sequential-testing/) solve.
- Online experiments combine all of these (<Ref to="math/causal/ab-testing">A/B testing</Ref>).

## Further reading

- Wasserman, *All of Statistics*, §10.7: the short version.
- Efron, *Large-Scale Inference*, ch. 1–5: FDR as empirical Bayes, local fdr, and many real examples.
- Benjamini and Hochberg (1995): short, readable and one of the most cited papers in statistics.
- Simmons, Nelson and Simonsohn (2011), and Ioannidis (2005): the replication crisis in two papers.
