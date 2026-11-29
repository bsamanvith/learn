# Describing data: summaries and plots

Descriptive statistics answers the first question anyone asks of a dataset: what does it look like?
The answer comes in two kinds. **Summaries** are single numbers: a centre (mean, median), a spread
(standard deviation, interquartile range), a measure of association (correlation). **Plots** show
the distribution itself. This chapter defines the standard summaries precisely, proves what each one
optimises, and shows when each one misleads: under outliers, under nonlinearity, and under
aggregation (Simpson's paradox). The lesson that runs through it is Anscombe's. Summaries compress,
and you can't tell from the compressed version what was lost.

## 1. Hook: the average salary

A startup has ten employees. Nine earn (in thousands) 42, 45, 48, 50, 52, 55, 58, 60 and 65; the
founder earns 400. The mean salary is $875/10 = 87.5$. Nine people earn less than that, most of them
far less. The median, the average of the 5th and 6th values, is $(52 + 55)/2 = 53.5$.

Neither number is wrong. The mean answers "if the payroll were split equally, what would each person
get?". The median answers "what does the person in the middle earn?". When someone quotes "the
average" of a skewed quantity (salaries, house prices, file sizes, response latencies, token counts
per document), ask which one they mean, and why.

## 2. Intuition: summaries are compressions of the empirical distribution

Put a weight of $1/n$ on each data point. That defines a probability distribution, the **empirical
distribution** $\hat P_n$, and every descriptive statistic is a property of it: the sample mean is
its expectation, the sample median its median, the sample quantiles its quantiles. So everything you
learned about <Ref to="math/probability/random-variables">random variables</Ref> (expectation,
variance, quantiles, the CDF) applies directly, with the data playing the role of the outcomes.

A summary keeps one feature of $\hat P_n$ and throws the rest away. The mean keeps the balance point;
it's sensitive to every point's exact value, especially far ones. The median keeps the middle; it
ignores how far the extreme points are. A plot throws away much less. That's why the advice "plot
first" isn't aesthetic. It's the only way to check that the summary you're about to report describes
the data.

## 3. Definitions

Let $x_1, \dots, x_n$ be real numbers and $x_{(1)} \le \dots \le x_{(n)}$ the same numbers sorted
(the **order statistics**).

- **Mean** $\bar x = \frac1n \sum_i x_i$. **Median**: $x_{((n+1)/2)}$ if $n$ is odd, and the average
  of $x_{(n/2)}$ and $x_{(n/2+1)}$ if $n$ is even.
- **Sample variance** $s^2 = \frac{1}{n-1}\sum_i (x_i - \bar x)^2$; the **standard deviation** is $s$.
- The **empirical CDF** is $\hat F_n(x) = \frac1n \#\{i : x_i \le x\}$. The **$p$-quantile** is a
  value where $\hat F_n$ crosses $p$. Software interpolates between order statistics in several
  slightly different ways; this chapter uses the common rule $q(p) = x_{(1 + h)}$ with
  $h = (n-1)p$, interpolating linearly (NumPy's default, and R's type 7).
- **Quartiles** $Q_1 = q(0.25)$, $Q_3 = q(0.75)$; the **interquartile range** IQR $= Q_3 - Q_1$.
- **Median absolute deviation** MAD $= \operatorname{median}_i |x_i - \operatorname{median}(x)|$.
  For Gaussian data $1.4826 \cdot \mathrm{MAD}$ estimates $\sigma$.
- A **box plot** draws a box from $Q_1$ to $Q_3$ with a line at the median, whiskers to the most
  extreme points within $1.5\,$IQR of the box, and each point beyond the whiskers individually.
- For pairs $(x_i, y_i)$: **covariance** $s_{xy} = \frac{1}{n-1}\sum_i (x_i - \bar x)(y_i - \bar y)$;
  **Pearson correlation** $r = s_{xy}/(s_x s_y)$; **Spearman's ρ** is Pearson's $r$ computed on the
  ranks of the $x$'s and the ranks of the $y$'s (ties get their average rank).
- The **breakdown point** of a summary is the smallest fraction of the data that, replaced by
  arbitrary values, can move the summary arbitrarily far.

## 4. Worked examples

### (a) Salaries, with and without the founder

| | mean | median | SD | IQR | MAD |
|---|---|---|---|---|---|
| all ten | 87.5 | 53.5 | 110.0 | 11.0 | 6.0 |
| without the founder | 52.8 | 52 | 7.4 | 10.0 | 6.0 |

One value moved the mean by 35 and multiplied the SD by 15. The median moved by 1.5, the IQR by 1,
the MAD not at all. The quartiles of all ten are $Q_1 = 48.5$ and $Q_3 = 59.5$ (with $h = 9p$:
$Q_1$ sits a quarter of the way from 48 to 50, $Q_3$ three-quarters of the way from 58 to 60). The
upper fence is $59.5 + 1.5 \times 11 = 76$, so the box plot flags 400 as an outlier, and nothing
else. A 10% trimmed mean (drop the top and bottom value, average the rest) is 54.1. Drag the founder
in the tour's first figure to see all five summaries move.

### (b) Anscombe's quartet

Anscombe's four datasets of eleven points each have, to two or three decimals:

| | I | II | III | IV |
|---|---|---|---|---|
| mean $x$, var $x$ | 9, 11 | 9, 11 | 9, 11 | 9, 11 |
| mean $y$, var $y$ | 7.50, 4.13 | 7.50, 4.13 | 7.50, 4.12 | 7.50, 4.12 |
| $r$ | 0.816 | 0.816 | 0.816 | 0.817 |
| least-squares line | $3.00 + 0.500x$ | same | same | same |
| Spearman ρ | 0.818 | 0.691 | 0.991 | 0.500 |

Dataset I is the noisy line the summaries describe. II is a perfect parabola. III is a perfect line
($\rho = 0.991$, almost 1) with one point lifted off it. In IV, ten points share $x = 8$ and one sits
at $x = 19$: remove that one point and the correlation is undefined. Spearman's ρ, the only rank-based
row, is the only row that differs. It's a hint, not a fix: the fix is the plot.

### (c) Simpson's paradox in a medical study

Charig and colleagues (1986) compared open surgery (A) and percutaneous nephrolithotomy (B) for
kidney stones:

| | A: open | B: keyhole |
|---|---|---|
| small stones | 81/87 = 93.1% | 234/270 = 86.7% |
| large stones | 192/263 = 73.0% | 55/80 = 68.8% |
| all | 273/350 = 78.0% | 289/350 = 82.6% |

A wins in both groups and loses overall. The pooled rate is a weighted average,
$\hat p_A = (1 - w_A)\,0.931 + w_A\,0.730$ with $w_A = 263/350 = 0.751$ the share of A's patients
with large stones, while $w_B = 80/350 = 0.229$. A was given most of the hard cases. If both arms had
the overall case mix ($357/700$ small, $343/700$ large), A's rate would be 83.3% and B's 77.9%: A
wins again. The standardised comparison is right *here* because stone size affects both the choice
of treatment and the outcome. Section 7 explains why no rule based on the table alone can tell you
which comparison to trust.

## 5. Faded example

Eight response times (ms): 2, 3, 3, 4, 5, 7, 9, 30.

1. Mean: $63/8 = 7.875$. Median: average of the 4th and 5th values, $(4 + 5)/2 = 4.5$.
2. Quartiles with $h = 7p$: $Q_1$ is at position $1 + 1.75$, between $x_{(2)} = 3$ and
   $x_{(3)} = 3$, so $Q_1 = 3$. $Q_3$ is at $1 + 5.25$, a quarter of the way from $x_{(6)} = 7$ to
   $x_{(7)} = 9$, so $Q_3 = \_\_\_$.
3. IQR $= \_\_\_$; upper fence $= Q_3 + 1.5\,\text{IQR} = \_\_\_$. Is 30 flagged?
4. Your turn: the MAD. (Absolute deviations from 4.5: 2.5, 1.5, 1.5, 0.5, 0.5, 2.5, 4.5, 25.5.)

<details><summary>Answers</summary>

2: $Q_3 = 7.5$. 3: IQR $= 4.5$, fence $= 14.25$, so 30 is flagged. 4: sorted deviations 0.5, 0.5,
1.5, 1.5, 2.5, 2.5, 4.5, 25.5; the median is $(1.5 + 2.5)/2 = 2$.

</details>

## 6. Quick checks

1. You add a constant $c$ to every data point. What happens to the mean, median, SD and IQR? And if you multiply by $c > 0$?
2. What's the breakdown point of the mean? Of the median?
3. When is Pearson's $r$ exactly 1?
4. Two variables have $r = 0$. Are they independent?
5. Give the formula behind "the pooled rate is a weighted average of the group rates".

<details><summary>Answers</summary>

1. Shift: mean and median shift by $c$, SD and IQR unchanged. Scale: all four multiply by $c$.
2. Mean: $1/n$, since one point suffices. Median: you must replace at least half the points, so about one half.
3. When all points lie on a line with positive slope (and not all $x$ equal).
4. No. $r = 0$ rules out a linear trend, not dependence; $y = x^2$ on a symmetric range has $r = 0$.
5. $\hat p = \sum_g w_g \hat p_g$, with $w_g$ the fraction of that arm's cases in group $g$.

</details>

## 7. Theory

### What the mean and the median optimise

**Proposition 1.** $\bar x$ is the unique minimiser of $f(c) = \sum_i (x_i - c)^2$, and any median
minimises $g(c) = \sum_i |x_i - c|$.

*Proof.* $f(c) = \sum_i (x_i - \bar x)^2 + n(\bar x - c)^2$, because the cross term
$2(\bar x - c)\sum_i (x_i - \bar x)$ vanishes. So $f$ is minimised exactly at $c = \bar x$. For $g$:
on an interval containing no data point, $g$ is linear with slope
$\#\{x_i < c\} - \#\{x_i > c\}$. The slope is negative while fewer than half the points lie below
$c$ and positive once more than half do, so $g$ is minimised where the count crosses $n/2$, which is
the set of medians (an interval when $n$ is even, a point when $n$ is odd). $\square$

The decomposition $f(c) = \sum (x_i - \bar x)^2 + n(\bar x - c)^2$ is the one-dimensional case of
the Pythagorean picture behind least squares: $\bar x \mathbf 1$ is the projection of $x$ onto the
constant vectors.

**Proposition 2 (breakdown).** Replace $k$ of the $n$ points by arbitrary values. If $k \ge 1$, the
mean can be made arbitrarily large. If $k < n/2$, the median stays between $x_{(1)}$ and $x_{(n)}$ of
the original data.

*Proof.* The mean is linear in each point, so sending one point to infinity sends it to infinity.
For the median: with fewer than $n/2$ points replaced, more than half the points are still original,
so at least one original point lies at or above the median and at least one at or below it; hence
the median lies in $[x_{(1)}, x_{(n)}]$. $\square$

The SD inherits the mean's breakdown point $1/n$, and the IQR has breakdown point $1/4$ (corrupt a
quarter of the points and you can move $Q_3$). The MAD, a median of distances to a median, has one
half. The price of robustness is efficiency: for Gaussian data the median's variance is about
$\pi/2 \approx 1.57$ times the mean's (see <a href="/math/statistics/m-estimation-and-robustness/">M-estimation
and robustness</a>).

### The $n - 1$

**Proposition 3.** If $X_1, \dots, X_n$ are uncorrelated with common mean $\mu$ and variance
$\sigma^2$, then $\mathbb E\sum_i (X_i - \bar X)^2 = (n-1)\sigma^2$.

*Proof.* Apply the decomposition in Proposition 1 with $c = \mu$:
$\sum_i (X_i - \mu)^2 = \sum_i (X_i - \bar X)^2 + n(\bar X - \mu)^2$. Take expectations. The left
side is $n\sigma^2$, and $\mathbb E\,n(\bar X - \mu)^2 = n\operatorname{Var}\bar X = n \cdot
\sigma^2/n = \sigma^2$. So $\mathbb E\sum (X_i - \bar X)^2 = n\sigma^2 - \sigma^2$. $\square$

Unbiased doesn't mean best: $s^2$ is unbiased for $\sigma^2$, but $s$ is biased for $\sigma$ (by
Jensen, $\mathbb E s \le \sqrt{\mathbb E s^2} = \sigma$), and for Gaussian data dividing by $n + 1$
gives a smaller mean squared error than dividing by $n - 1$. That trade-off is the subject of
<a href="/math/statistics/point-estimation/">point estimation</a>.

### The empirical CDF converges uniformly

For each fixed $x$, $n\hat F_n(x)$ is a Binomial$(n, F(x))$ count, so by the law of large numbers
$\hat F_n(x) \to F(x)$ almost surely, with standard error $\sqrt{F(x)(1-F(x))/n}$. Much more is true.

**Theorem (Glivenko–Cantelli).** If $X_1, X_2, \dots$ are i.i.d. with CDF $F$, then
$\sup_x |\hat F_n(x) - F(x)| \to 0$ almost surely.

*Proof sketch.* Fix $k$ and pick points $-\infty = t_0 < t_1 < \dots < t_k = \infty$ with
$F(t_j^-) - F(t_{j-1}) \le 1/k$ (possible because $F$ is monotone; jumps larger than $1/k$ become
grid points). At the finitely many points $t_j$ and left limits $t_j^-$, the strong law gives
convergence almost surely. Between grid points, monotonicity of both $\hat F_n$ and $F$ sandwiches
the error: $\sup_x |\hat F_n - F| \le \max_j \max(|\hat F_n(t_j) - F(t_j)|, |\hat F_n(t_j^-) -
F(t_j^-)|) + 1/k$. Let $n \to \infty$, then $k \to \infty$. $\square$

**Theorem (Dvoretzky–Kiefer–Wolfowitz, with Massart's constant).** For every $n$ and $\varepsilon > 0$,
$P\big(\sup_x |\hat F_n(x) - F(x)| > \varepsilon\big) \le 2e^{-2n\varepsilon^2}$.

We don't prove it here; the constant 2 is Massart's (1990) and is sharp. It's a
<a href="/math/probability/concentration/">concentration inequality</a> for the whole function at
once, and it has the same form as Hoeffding's bound for one point. Setting the right side to
$\alpha$ gives a confidence band $\hat F_n \pm \sqrt{\log(2/\alpha)/(2n)}$ valid for every $F$. For
$\varepsilon = 0.05$, $\alpha = 0.05$ you need $n \ge \log 40/(2 \cdot 0.0025) = 737.8$.

### Correlation

**Proposition 4.** $-1 \le r \le 1$, and $|r| = 1$ if and only if the points $(x_i, y_i)$ lie on a
non-horizontal, non-vertical line.

*Proof.* Let $u_i = x_i - \bar x$ and $v_i = y_i - \bar y$ (assume neither is identically zero). Then
$r = \langle u, v\rangle / (\|u\|\,\|v\|)$, the cosine of the angle between the centred vectors in
$\mathbb R^n$. Cauchy–Schwarz gives $|r| \le 1$, with equality if and only if $v = \lambda u$ for
some $\lambda \ne 0$, that is $y_i - \bar y = \lambda(x_i - \bar x)$ for all $i$. $\square$

Two consequences. First, $r$ is unchanged by shifting or positively rescaling either variable, and
the least-squares slope is $r\,s_y/s_x$. Second, $r$ sees only the linear part. On 21 equally spaced
points $t \in [-1, 1]$, $r(t, t^2) = 0$ exactly, because $\sum_i t_i^3 = 0$ by symmetry. On $[0, 1]$
the same parabola has $r = 0.966$ and Spearman $\rho = 1$: rank correlation is 1 for every strictly
increasing relationship, since ranks don't change under increasing maps.

### Aggregation and Simpson's paradox

Write the pooled rate of arm $a$ as $\hat p_a = \sum_g w_{a,g}\,\hat p_{a,g}$ with $w_{a,g}$ the
fraction of $a$'s cases in group $g$. The comparison $\hat p_A - \hat p_B$ mixes two things: the
group-wise differences $\hat p_{A,g} - \hat p_{B,g}$, and the difference in mixes $w_{A,g} - w_{B,g}$.
If $w_{A,\cdot} = w_{B,\cdot}$ (as in a randomised trial, in expectation), pooling preserves the
direction of every group comparison. If not, anything can happen: for any group rates with
$\hat p_{A,g} > \hat p_{B,g}$ in every group, there are mixes that make $\hat p_A < \hat p_B$
if and only if $\min_g \hat p_{A,g} < \max_g \hat p_{B,g}$ (put A's cases in its worst group and
B's in its best; exercise DS.11). Here $0.730 < 0.867$, and the tour's sliders let you find the mixes.

Whether to compare within groups or pooled is not a statistical question. If the grouping variable
(stone size) affects which treatment was chosen *and* the outcome, it's a confounder, and you
should compare within groups. If instead it's caused by the treatment (say, a side effect measured
after treatment), then conditioning on it is wrong, and the pooled comparison is the right one. The
same table can arise from both stories. This is the starting point of
<a href="/math/statistics/causal-inference/">causal inference</a> and
<a href="/math/causal/causal-graphs/">causal graphs</a>.

### Going deeper

- **Influence functions.** The effect of adding a point at $x$ to a large sample is, to first order,
  $\frac1n \mathrm{IF}(x)$. For the mean $\mathrm{IF}(x) = x - \mu$, unbounded; for the median
  $\mathrm{IF}(x) = \operatorname{sign}(x - m)/(2f(m))$, bounded. Bounded influence is the design
  principle of robust statistics (Huber and Ronchetti, ch. 1–3).
- **Quantile estimation.** The sample $p$-quantile is asymptotically normal with variance
  $p(1-p)/(n f(q_p)^2)$, which blows up where the density is small, the tails. That's why the 99th
  percentile of a latency distribution needs far more data than the median.
- **Choosing a histogram's bin width.** Too narrow is noisy, too wide hides structure. Minimising the
  integrated squared error gives bin width $\propto n^{-1/3}$ (Freedman–Diaconis uses
  $2\,\mathrm{IQR}\,n^{-1/3}$). Kernel density estimates replace bins by bumps, with bandwidth
  $\propto n^{-1/5}$; see <a href="/math/statistics/density-estimation/">density estimation</a>.

## 8. Pitfalls

- **"The average" of a skewed quantity.** Report the median (and maybe the mean) for salaries,
  prices, latencies and document lengths, and say which you used.
- **Deleting outliers to make the summary nicer.** An outlier is either an error (fix or drop it,
  and say so) or the most interesting point in the data. The box plot's 1.5 IQR rule flags points
  to look at, not points to delete; for Gaussian data it flags about 0.7% of points anyway.
- **Reading $r$ as strength of dependence.** $r = 0.3$ can hide a strong nonlinear relationship,
  and $r = 0.8$ can come from one high-leverage point (Anscombe IV). Restricting the range also
  shrinks $r$: if $r = 0.8$ for a bivariate normal, the correlation among cases with $x > 1$ is only
  0.51 (exercise DS.12). Admissions tests that "don't predict" success among admitted students are
  a classic instance.
- **Correlation across groups vs. within them.** Countries that consume more chocolate win more Nobel
  prizes per capita. Aggregate correlations say little about individuals (the ecological fallacy).
- **Pooling tables.** Before adding up a two-way table across groups, check that the groups have
  similar mixes, or standardise.

## 9. Simulation

[`sims/descriptive_statistics.py`](sims/descriptive_statistics.py) recomputes every number above:
- the salary summaries, the fence and the trimmed mean;
- the minimisers of the squared and absolute losses, by grid search;
- the bias of dividing by $n$ (0.80 for $n = 5$) over 200,000 samples;
- the DKW sample size and a simulation of the sup-error at $n = 738$ (it exceeds 0.05 about 5% of
  the time, so the bound is nearly tight);
- Anscombe's table and the Spearman row;
- $r(t, t^2)$ on symmetric and one-sided ranges;
- the kidney-stone table and its standardised rates, and the exercise numbers.

## 12. Connections

- ← Every summary is a functional of the empirical distribution, a
  <Ref to="math/probability/random-variables">random variable</Ref> with mass $1/n$ on each point.
  The <Ref to="math/probability/limit-theorems">law of large numbers</Ref> is why these summaries
  settle down as $n$ grows.
- → <Ref to="computing/data-science/exploratory-data-analysis">Exploratory data analysis</Ref> is
  this chapter applied to a real table, in order. <a href="/math/statistics/sampling-distributions/">Sampling
  distributions</a> ask how much each summary would change on a new sample.
- → Robustness becomes a theory in <a href="/math/statistics/m-estimation-and-robustness/">M-estimation</a>;
  the Simpson reversal becomes a theory in <a href="/math/causal/causal-graphs/">causal graphs</a>.

## Further reading

- Wasserman, *All of Statistics*, ch. 7: the empirical CDF, plug-in estimators and the DKW band.
- Tufte, *The Visual Display of Quantitative Information*, ch. 1–2: Anscombe's quartet and the case
  for graphics.
- Gelman, Hill and Vehtari, *Regression and Other Stories*, ch. 2: looking at real data before modelling.
- Huber and Ronchetti, *Robust Statistics*, ch. 1: breakdown and influence, for the D3 view.
