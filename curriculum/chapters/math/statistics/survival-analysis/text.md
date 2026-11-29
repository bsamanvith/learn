# Survival analysis

How long until a patient relapses, a machine fails, a customer cancels, a loan defaults? Time-to-event data have one
feature that breaks ordinary methods: the study ends, or people drop out, before everyone's event has happened. For those
subjects we know only that the event time is *longer than* what we saw. This is censoring. It is information, not missing
data, and the way to use it correctly is to write the <Ref to="math/statistics/likelihood">likelihood</Ref> in terms of the
hazard, the event rate among those still at risk. That one idea gives the Kaplan–Meier curve, the log-rank test and the
Cox model, which estimates how covariates change the hazard without saying anything about its shape over time.

## 1. Hook: a leukaemia trial

In 1963 Freireich and colleagues tested the drug 6-mercaptopurine (6-MP) for keeping children with acute leukaemia in
remission. 21 children got 6-MP and 21 a placebo, and the trial recorded weeks until relapse:

| | weeks of remission (+ = still in remission when last seen) |
|---|---|
| 6-MP | 6, 6, 6, 6+, 7, 9+, 10, 10+, 11+, 13, 16, 17+, 19+, 20+, 22, 23, 25+, 32+, 32+, 34+, 35+ |
| placebo | 1, 1, 2, 2, 3, 4, 4, 5, 5, 8, 8, 8, 8, 11, 11, 12, 12, 15, 17, 22, 23 |

Every placebo child relapsed; 12 of the 21 on 6-MP were still in remission when last seen. How long does remission last on
6-MP? Average the 21 numbers and you get 17.1 weeks, but the twelve "+" times aren't relapse times. Average only the nine
real relapses and you get 12.1 weeks, which is worse: it keeps the children who relapsed early and throws away those
who did well. Both answers are biased downwards, and nothing in the raw table tells you by how much.

The Kaplan–Meier estimate gives the 6-MP group a **median remission of 23 weeks**, against 8 for placebo, and the Cox model
puts the relapse rate on 6-MP at **0.22 times** the placebo rate (95% CI 0.10 to 0.49).

## 2. Intuition: survive one step at a time

To survive 10 weeks you must survive week 1, then week 2 given week 1, and so on. Each of those conditional probabilities
can be estimated from the people **still at risk** at that time, and a censored subject counts in every risk set up to the
moment they leave. After that they contribute nothing, which is right: we don't know what happened to them.

At week 6, 21 children on 6-MP were at risk and 3 relapsed, so the chance of getting past week 6 is $18/21$. One child was
censored at 6, so 17 were at risk at week 7, when one relapsed: $16/17$. Multiplying the steps,

$$\hat S(7) = \frac{18}{21}\cdot\frac{16}{17} = 0.807.$$

That product is the Kaplan–Meier estimator. Its natural partner is the **hazard**: the rate of events among those at
risk. Censoring removes people from the denominator without adding events to the numerator, so a hazard estimated
moment by moment is unaffected by who was censored earlier, provided censoring is unrelated to prognosis.

## 3. Definitions

Let $T \ge 0$ be the event time, with density $f$.

- **Survival function**: $S(t) = P(T > t)$.
- **Hazard**: $h(t) = \lim_{\Delta \to 0}P(t \le T < t + \Delta \mid T \ge t)/\Delta = f(t)/S(t)$.
- **Cumulative hazard**: $H(t) = \int_0^th(u)\,du$. Since $h = -\frac{d}{dt}\log S$,

$$S(t) = \exp\big(-H(t)\big).$$

- **Right censoring.** Subject $i$ has event time $T_i$ and censoring time $C_i$. We observe $t_i = \min(T_i, C_i)$ and
  $\delta_i = \mathbf 1\{T_i \le C_i\}$. Censoring is **non-informative** (independent) if $C_i$ is independent of $T_i$, given covariates.
- **Censored likelihood.** Under independent censoring, with $C$'s distribution free of the parameters,

$$L(\theta) = \prod_i f_\theta(t_i)^{\delta_i}S_\theta(t_i)^{1 - \delta_i} = \prod_i h_\theta(t_i)^{\delta_i}\exp\big(-H_\theta(t_i)\big).$$

- **Kaplan–Meier estimator.** At the distinct event times $t_{(1)} < t_{(2)} < \dots$, with $n_j$ at risk and $d_j$ events,

$$\hat S(t) = \prod_{t_{(j)} \le t}\Big(1 - \frac{d_j}{n_j}\Big), \qquad \widehat{\operatorname{Var}}\,\hat S(t) = \hat S(t)^2\sum_{t_{(j)} \le t}\frac{d_j}{n_j(n_j - d_j)}\ \text{(Greenwood)}.$$

- **Nelson–Aalen estimator**: $\hat H(t) = \sum_{t_{(j)} \le t}d_j/n_j$.
- **Cox proportional hazards model**: $h(t \mid x) = h_0(t)\exp(\beta^\top x)$, with $h_0$ unspecified. $e^{\beta_k}$ is the **hazard
  ratio** for a unit increase in $x_k$.
- **Partial likelihood** (no tied event times; $R_i$ is the risk set at $t_i$):

$$L_P(\beta) = \prod_{i:\,\delta_i = 1}\frac{\exp(\beta^\top x_i)}{\sum_{j \in R_i}\exp(\beta^\top x_j)}.$$

## 4. Worked examples

### (a) Kaplan–Meier for 6-MP

| week $t_{(j)}$ | at risk $n_j$ | relapses $d_j$ | $\hat S(t)$ | Greenwood SE |
|---|---|---|---|---|
| 6 | 21 | 3 | 0.857 | 0.076 |
| 7 | 17 | 1 | 0.807 | 0.087 |
| 10 | 15 | 1 | 0.753 | 0.096 |
| 13 | 12 | 1 | 0.690 | 0.107 |
| 16 | 11 | 1 | 0.627 | 0.114 |
| 22 | 7 | 1 | 0.538 | 0.128 |
| 23 | 6 | 1 | 0.448 | 0.135 |

The risk set shrinks by censoring as well as by relapse: from 15 at week 10 to 12 at week 13, because one child relapsed
at 10 and two were censored at 10 and 11. The curve first drops below 0.5 at week 23, the median. It never reaches 0,
because the longest times are censored; the mean survival time is not estimable without assumptions, but the
**restricted mean** up to 23 weeks, the area under $\hat S$, is 17.9 weeks.

For the proportion relapsed by week 10, Kaplan–Meier gives $1 - 0.753 = 0.247$. Dropping the three children censored by
week 10 gives 0.278; treating them as relapses gives 0.381.

### (b) A parametric fit

If the hazard is constant, $h(t) = \lambda$, then $\log L = d\log\lambda - \lambda\sum_it_i$ with $d = \sum\delta_i$, so

$$\hat\lambda = \frac{d}{\sum_it_i} = \frac{\text{events}}{\text{total time at risk}}.$$

For 6-MP, $\hat\lambda = 9/359 = 0.025$ relapses per week, mean remission $1/\hat\lambda = 39.9$ weeks; for placebo $21/182 = 0.115$, mean 8.7
weeks. Censored subjects add to the denominator (time at risk) but not to the numerator. The ratio of rates, 0.22, is close
to the Cox estimate below.

### (c) The log-rank test

At each event time, the $n_j$ children at risk split into $n_{1j}$ on 6-MP and the rest. If the drug did nothing, the $d_j$ relapses
would fall on the 6-MP group hypergeometrically, with mean $d_jn_{1j}/n_j$. Summing over all event times:

$$O_1 = 9, \qquad E_1 = \sum_j\frac{d_jn_{1j}}{n_j} = 19.25, \qquad V = \sum_j\frac{d_jn_{1j}(n_j - n_{1j})(n_j - d_j)}{n_j^2(n_j - 1)} = 6.26,$$

$$\chi^2 = \frac{(O_1 - E_1)^2}{V} = 16.8, \qquad p = 4 \times 10^{-5}.$$

### (d) The Cox model

With one covariate, $x = 1$ for 6-MP, maximising the partial likelihood (Breslow's handling of ties) gives $\hat\beta = -1.51$ with
standard error 0.41, so the hazard ratio is $e^{-1.51} = 0.22$ (95% CI 0.10 to 0.49). On 6-MP, at every moment, the relapse
rate among children still in remission is about a fifth of the placebo rate. Efron's more accurate tie correction gives
$\hat\beta = -1.57$, HR 0.21. The three large-sample tests of $\beta = 0$ are LR 15.2, Wald 13.6 and score 15.9.

## 5. Faded example

The placebo group has no censoring. Estimate $S(4)$.

1. At week 1, 21 at risk and 2 relapses: factor $19/21$.
2. At week 2, ___ at risk and 2 relapses: factor ___ . *(19, 17/19)*
3. At week 3, ___ at risk and 1 relapse. *(17, factor 16/17)*
4. At week 4, ___ at risk and 2 relapses. *(16, factor 14/16)*
5. $\hat S(4) = $ ___ , which equals the plain proportion $14/21$ because nobody was censored. *(0.667)*
6. The Nelson–Aalen estimate up to week 8 is $\hat H(8) = 0.861$, so $e^{-\hat H(8)} = $ ___ , against the Kaplan–Meier $\hat S(8) = 0.381$. *(0.423; the two agree when the steps $d_j/n_j$ are small)*

## 6. Quick checks

1. A subject is censored at 10 weeks. What does that observation contribute to the likelihood? *($S(10)$, the probability of
   surviving past 10.)*
2. If $h(t) = 0.1$ per week, what is $S(5)$ and the median? *($e^{-0.5} = 0.607$; $\log 2/0.1 = 6.93$ weeks.)*
3. When does Kaplan–Meier reduce to the empirical survival function? *(When nothing is censored.)*
4. What does a Cox coefficient of $-1.5$ for treatment mean? *(The hazard on treatment is $e^{-1.5} = 0.22$ times the control
   hazard at every time.)*
5. What does the Cox model assume about the baseline hazard? *(Nothing; only that covariates multiply it by a constant.)*

## 7. Theory

### Kaplan–Meier as a nonparametric MLE

Restrict $S$ to distributions that put mass only at the observed event times, with discrete hazard $h_j = P(T = t_{(j)} \mid T \ge t_{(j)})$.
A subject who has the event at $t_{(j)}$ contributes $h_j\prod_{k < j}(1 - h_k)$, and one censored in $[t_{(j)}, t_{(j + 1)})$ contributes $\prod_{k \le j}(1 - h_k)$.
Collecting terms,

$$L = \prod_jh_j^{d_j}(1 - h_j)^{n_j - d_j},$$

a product of binomial likelihoods, maximised at $\hat h_j = d_j/n_j$. Since $S(t) = \prod_{t_{(j)} \le t}(1 - h_j)$, the MLE of $S$ is Kaplan–Meier.
Greenwood's formula is the delta method: $\log\hat S = \sum\log(1 - \hat h_j)$, with the $\hat h_j$ asymptotically independent
with variances $h_j(1 - h_j)/n_j$, giving $\operatorname{Var}\log\hat S \approx \sum d_j/(n_j(n_j - d_j))$.

### Partial likelihood

Condition on the event times and on the history up to each one. Given that someone in $R_i$ has the event at $t_i$, the
probability it is subject $i$ is

$$\frac{h_0(t_i)e^{\beta^\top x_i}}{\sum_{j \in R_i}h_0(t_i)e^{\beta^\top x_j}} = \frac{e^{\beta^\top x_i}}{\sum_{j \in R_i}e^{\beta^\top x_j}}.$$

The baseline hazard cancels. The product of these terms over events is $L_P$. It is not a likelihood in the usual sense,
since the terms are not independent, but its score is a sum of martingale differences: writing $\bar x(\beta, t)$ for the
$e^{\beta^\top x}$-weighted mean of $x$ over the risk set,

$$U(\beta) = \sum_{i:\,\delta_i = 1}\big(x_i - \bar x(\beta, t_i)\big), \qquad \mathcal I(\beta) = \sum_{i:\,\delta_i = 1}\operatorname{Var}_{\beta, R_i}(x).$$

Each term has conditional mean 0 given the past, so a martingale central limit theorem gives $\hat\beta \approx N(\beta, \mathcal I(\hat\beta)^{-1})$,
exactly as for an ordinary MLE (Andersen and Gill 1982). Partial likelihood loses little efficiency compared with a correct
parametric model, and nothing has to be assumed about $h_0$.

**The log-rank test is a score test.** With one binary covariate, $\bar x(0, t_i) = n_{1}(t_i)/n(t_i)$ is the share of the risk set on
treatment, so $U(0) = O_1 - E_1$ and $\mathcal I(0) = \sum n_1n_0/n^2$. Without ties, $U(0)^2/\mathcal I(0)$ is the log-rank statistic.

**Ties.** With $d$ events at the same time, the exact term sums over all ways they could have been ordered. Breslow's
approximation uses the full risk set in each of the $d$ denominators; Efron's removes a growing fraction of the tied subjects.
They differ noticeably only when ties are many, as in the leukaemia data.

**Baseline.** Once $\hat\beta$ is known, Breslow's estimator $\hat H_0(t) = \sum_{t_i \le t}d_i/\sum_{j \in R_i}e^{\hat\beta^\top x_j}$ generalises Nelson–Aalen, and
$\hat S(t \mid x) = \exp(-\hat H_0(t)e^{\hat\beta^\top x})$.

### Counting processes

Let $N_i(t) = \mathbf 1\{t_i \le t, \delta_i = 1\}$ and $Y_i(t) = \mathbf 1\{t_i \ge t\}$ (at risk). Then

$$M_i(t) = N_i(t) - \int_0^tY_i(u)h(u \mid x_i)\,du$$

is a martingale: counts minus their compensator. Nelson–Aalen is $\int dN/Y$, and its error is a stochastic integral of $M$, which is how
its variance and asymptotic normality are proved. The same machinery handles left truncation (delayed entry, when subjects
join the risk set late), time-varying covariates and recurrent events, by changing $Y_i$ and $N_i$ (Aalen, Borgan and Gjessing).

### Going deeper

- **Checking proportional hazards.** Plot $\log(-\log\hat S)$ against $\log t$ per group: proportional hazards give parallel
  curves. Schoenfeld residuals, $x_i - \bar x(\hat\beta, t_i)$ at each event, should show no trend in time.
- **Piecewise-exponential models.** Split time into intervals with constant baseline hazard: the likelihood is then that of a
  Poisson <Ref to="math/statistics/glms-in-practice">GLM</Ref> for event counts with log exposure as an offset, and the Cox model is its limit
  as the intervals shrink.
- **Accelerated failure time models**: $\log T = \beta^\top x + \sigma\varepsilon$, where covariates stretch time rather than multiply the
  hazard. The Weibull family is the only one that is both AFT and proportional hazards.
- **Competing risks**: when relapse and death are alternative events, $1 - \hat S$ for one cause overstates its probability; use the
  cumulative incidence function (Aalen–Johansen).
- **Frailty**: a random effect $u$ multiplying the hazard, $h_0(t)u\,e^{\beta^\top x}$, for clustered or recurrent events
  ([mixed-effects models](/math/statistics/mixed-effects-models/)). Even unshared frailty makes population hazard ratios drift towards 1
  over time, because the frail die first.

## 8. Pitfalls

- **Dropping censored subjects or treating them as events.** Both bias every summary; in a simulation with 45% censoring and a
  true hazard ratio of 0.5 under a Weibull model, the ratio of mean event times among the uncensored is 1.25, against a
  true ratio of mean survival times of 1.59. The Cox estimate is unbiased (mean log HR $-0.699$, true $-0.693$) and its
  intervals cover 94.6%.
- **Informative censoring.** If sicker patients drop out, the remaining risk set looks healthier than it is. No method fixes this
  without modelling the dropout.
- **Immortal time bias.** Classifying patients by something that happens after time 0 (say, receiving a transplant) credits the
  treated group with the waiting time during which they had to survive to be treated. Use time-varying covariates.
- **Reading the tail of Kaplan–Meier.** With few subjects at risk, the last steps are large and noisy; report numbers at risk under
  the plot.
- **Assuming proportional hazards** when curves cross. A single hazard ratio then averages effects of opposite sign.

## 9. Simulation

`sims/survival_analysis.py` computes, from scratch, the Kaplan–Meier tables with Greenwood standard errors, the naive
summaries, the exponential fit, Nelson–Aalen, the log-rank test and the Cox model by Newton's method with Breslow and Efron
ties, and then checks the Cox model against 2,000 simulated trials with Weibull event times and uniform censoring. The tour's
figures build the Kaplan–Meier curve for the trial with its risk sets, and fit a Cox model to simulated trials as the
hazard ratio and the censoring change.

## 12. Connections

- The censored-data <Ref to="math/statistics/likelihood">likelihood</Ref> mixes densities and survival probabilities; partial
  likelihood is a profile likelihood with an infinite-dimensional nuisance parameter $h_0$.
- Cox regression is read like a <Ref to="math/statistics/glms-in-practice">GLM</Ref>, with log hazard ratios as coefficients and
  deviance residuals for diagnostics.
- The same model appears as churn and time-to-conversion in product analytics, and as reliability in engineering, where
  Weibull fits are standard.

## Further reading

- Kalbfleisch and Prentice, *The Statistical Analysis of Failure Time Data*, ch. 1–5.
- Aalen, Borgan and Gjessing, *Survival and Event History Analysis*: the counting-process view.
- Kaplan and Meier (1958); Cox (1972) with its discussion; Cox (1975), "Partial likelihood".
