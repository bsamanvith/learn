# Change-point detection

A machine drifts out of tune, a server starts leaking memory, an epidemic takes off, a market changes regime. In each case a series that was behaving one way
starts behaving another, and the questions are **when** and, if you are watching live, **how fast can you tell**. Online detection raises an alarm as soon as the
evidence is strong enough, trading delay against false alarms. Offline segmentation looks back over a whole series and splits it into stretches that each look
homogeneous. Both are built from <Ref to="math/statistics/likelihood-ratio-tests">likelihood ratios</Ref>, and both are workhorses of
<Ref to="ml/classical/anomaly-detection">anomaly detection</Ref> in streams.

## 1. Hook: a small shift

A process produces standard normal measurements. At some unknown time its mean moves up by one standard deviation. You may raise an alarm whenever you like,
but you are allowed only one false alarm every 500 steps on average.

The obvious rule is the **control chart**: alarm when a measurement exceeds 2.88 (the threshold that gives one false alarm per 500). After the shift, it takes on
average **33** steps to fire. The alternative, **CUSUM**, keeps a running score $S_t = \max(0, S_{t-1} + x_t - 0.5)$ and alarms when $S_t > 4.38$. Its false alarm rate is
the same, one per 504 steps in 1,500 simulations, but after the shift it fires in **9.3** steps on average.

The control chart looks at one point at a time and throws the rest away. A one-standard-deviation shift hardly ever produces a single extreme point, but it makes
every point a little larger, and CUSUM adds those small pieces of evidence up.

## 2. Intuition: a score with a floor

Think of CUSUM as a gambler betting that the change has happened. Each new point either supports the change ($x_t > 0.5$, a win) or doesn't (a loss). Before the
change the bets lose on average, so the score drifts down; the floor at 0 stops it sinking so far that a real change would take ages to show. After the change
the bets win on average, the score climbs steadily, and it crosses the threshold. The **threshold** sets how many false alarms you tolerate; the **reference value**
$k = 0.5$ is halfway between the old mean and the shift you most want to catch.

Offline the problem is different: the whole series is in front of you. Any set of change points splits it into segments; fit each segment's mean, and add up the
squared errors. More change points always fit better, so charge a fixed **penalty** per change point and choose the set with the smallest total. That is a search over
$2^{n-1}$ subsets, but dynamic programming solves it exactly.

## 3. Definitions

**Online.** Data arrive one at a time with density $f_0$ before an unknown change time $\nu$ and $f_1$ after. A **detection rule** is a stopping time $T$.

- The **average run length** to false alarm is $\text{ARL}_0 = E_\infty T$ (no change ever).
- **Lorden's worst-case delay** is $\bar D(T) = \sup_\nu\operatorname{ess\,sup}E_\nu[(T - \nu + 1)^+ \mid x_1, \dots, x_{\nu-1}]$; for CUSUM it equals the delay when the change is at
  time 1, $\text{ARL}_1 = E_1T$.
- **CUSUM** (Page): with $\ell_t = \log(f_1(x_t)/f_0(x_t))$, $S_0 = 0$, $S_t = \max(0, S_{t-1} + \ell_t)$, and $T = \min\{t : S_t > h\}$. For $N(0, 1)$ against $N(\delta, 1)$,
  $\ell_t = \delta(x_t - \delta/2)$, so after rescaling $S_t = \max(0, S_{t-1} + x_t - k)$ with $k = \delta/2$.
- The **Shewhart chart** alarms at the first $x_t > c$.

**Offline.** Given $x_1, \dots, x_n$ and a segment cost $C(x_{a+1:b})$, typically twice the negative maximised log-likelihood, a segmentation $0 = \tau_0 < \tau_1 < \dots < \tau_K < \tau_{K+1} = n$
minimises

$$\sum_{i=0}^{K}C(x_{\tau_i+1:\tau_{i+1}}) + \beta K.$$

For a change in mean with known unit variance, $C(x_{a+1:b}) = \sum_{t=a+1}^b(x_t - \bar x_{a+1:b})^2$, and $\beta = 2\log n$ is the BIC-like default.

**Bayesian online.** The **run length** $r_t$ is the time since the last change. With a **hazard** $H$ (probability of a change at each step) and a model in which
segments are independent with parameters drawn from a prior, BOCPD computes $P(r_t \mid x_{1:t})$.

## 4. Worked examples

### (a) Run lengths

With both schemes tuned to $\text{ARL}_0 = 500$ (Shewhart $c = 2.878$, CUSUM $k = 0.5$, $h = 4.381$ from Siegmund's approximation; simulated $\text{ARL}_0 = 504 \pm 13$):

| shift $\delta$ | Shewhart $\text{ARL}_1$ | CUSUM $\text{ARL}_1$ (Siegmund) | $\log\text{ARL}_0/(\delta^2/2)$ |
|---|---|---|---|
| 0.5 | 114.9 | 30.4 (30.8) | 49.7 |
| 1 | 33.1 | 9.3 (9.1) | 12.4 |
| 2 | 5.3 | 3.6 (3.5) | 3.1 |

CUSUM wins by a factor of four for small shifts; for large shifts a single point already says enough and the two are close. The last column is the asymptotic
optimal delay, $\log\text{ARL}_0/\operatorname{KL}(f_1\Vert f_0)$, which is approached only as $\text{ARL}_0 \to \infty$ (and CUSUM tuned for $\delta = 1$ is not optimal for $\delta = 0.5$).

When the change happens at time 200 rather than at the start, both schemes raise a false alarm first in about a third of the runs ($1 - e^{-200/500} = 33\%$). In the
rest, CUSUM's delay has median 7 and mean 8.2; Shewhart's has median 22 and mean 31.7.

### (b) Exact segmentation

Five segments with means $0, 1.5, 0.5, 2, -0.5$ and changes at 100, 180, 260 and 400, $n = 500$, unit noise, penalty $\beta = 2\log500 = 12.4$. Optimal partitioning finds
exactly $\{100, 180, 260, 400\}$, using 124,750 segment-cost evaluations. PELT finds the same set with 31,163. Over 200 data sets, PELT finds exactly four change
points 94% of the time, and 93.6% of the true changes are located within 5 steps.

### (c) Where greedy fails

Binary segmentation splits at the best single change, then recurses. On the data above it does as well as PELT (92.5% within 5 steps). But put a short bump
of height 1.5 on $[240, 260)$ in 500 points of noise. The best **single** split of the whole series is weak, because a 20-point bump barely changes the mean of either
half, so binary segmentation usually stops at once: it finds both ends in **1%** of 200 data sets. PELT, which considers pairs of changes jointly, finds both in
**85%**. Wild binary segmentation fixes the greedy method by searching random sub-intervals.

### (d) The run-length posterior

Run BOCPD (Gaussian mean, known unit variance, prior $N(0, 2^2)$ for each segment's mean, hazard 1/100) on 150 points with mean 0 followed by 100 with mean 2. Just
before the change, $P(r_t \le 10) = 0.04$. Three points after it the most probable run length is 3 and $P(r_t \le 10) = 0.71$; six points after, 0.99. The posterior says not
only that something changed but when.

## 5. Faded example

CUSUM with $k = 0.5$ and $h = 3$ on the data $0.2, 1.1, 0.4, 1.8, 1.4, 0.9$.

1. $S_1 = \max(0, 0 + 0.2 - 0.5) = $ ___ . *(0)*
2. $S_2 = \max(0, 0 + 1.1 - 0.5) = $ ___ , $S_3 = \max(0, 0.6 + 0.4 - 0.5) = $ ___ . *(0.6; 0.5)*
3. $S_4 = 0.5 + 1.3 = $ ___ , $S_5 = 1.8 + 0.9 = $ ___ . *(1.8; 2.7)*
4. $S_6 = 2.7 + 0.4 = $ ___ , which exceeds $h$: alarm at $t = $ ___ . *(3.1; 6)*
5. The most likely change time is just after the last time $S$ was 0, i.e. after $t = $ ___ . *(1)*

## 6. Quick checks

1. Why does CUSUM detect small shifts faster than a control chart with the same false alarm rate? *(It accumulates evidence from many points instead of waiting for one extreme point.)*
2. What does the threshold $h$ control? *(The in-control average run length: larger $h$, fewer false alarms, longer delays.)*
3. What does the penalty $\beta$ control in offline segmentation? *(The number of change points: each must reduce the cost by more than $\beta$.)*
4. Why is binary segmentation not exact? *(It adds one change at a time greedily, so it can miss changes that only help in pairs, like a short bump.)*
5. What is the run length in BOCPD? *(The time since the most recent change point.)*

## 7. Theory

### CUSUM as repeated SPRTs

$S_t = \max(0, S_{t-1} + \ell_t)$ equals $\max_{1 \le j \le t+1}\sum_{i=j}^t\ell_i$: the log-likelihood ratio for "the change happened at $j$" maximised over $j$. So $T$ is the
first time some **generalised likelihood ratio** for a change exceeds $e^h$. Equivalently, CUSUM runs a one-sided SPRT, restarts it whenever it would accept $H_0$,
and stops when one rejects.

Under $H_0$, $e^{S_t}$ restarted at each zero is a non-negative supermartingale-like process, and a renewal argument gives $\text{ARL}_0 \ge e^h$. Siegmund's
corrected Brownian approximation for the Gaussian case, with drift $m = \delta' - k$ per step under mean $\delta'$ and $b = h + 1.166$,

$$E T \approx \frac{e^{-2mb} + 2mb - 1}{2m^2},$$

is accurate to a few percent, as the table in §4(a) shows.

### Optimality

**Lorden (1971)**: for any rule with $\text{ARL}_0 \ge \gamma$, $\bar D(T) \ge (1 + o(1))\log\gamma/\operatorname{KL}(f_1\Vert f_0)$ as $\gamma \to \infty$, and CUSUM attains it. **Moustakides
(1986)** proved more: CUSUM exactly minimises $\bar D$ among all rules with $\text{ARL}_0 \ge \gamma$, for every $\gamma$. The bound is the sequential analogue of Stein's lemma:
to tell $f_1$ from $f_0$ with false-alarm odds $1/\gamma$ you need about $\log\gamma$ nats of evidence, and each post-change observation supplies $\operatorname{KL}(f_1\Vert f_0)$ nats on
average.

When the post-change distribution is unknown, replace $\ell_t$ by a mixture over shifts or maximise over $\delta$ (the generalised likelihood ratio CUSUM), at a
small cost in delay, or run several CUSUMs with different $k$. The **Shiryaev–Roberts** statistic $R_t = (1 + R_{t-1})e^{\ell_t}$ sums rather than maximises over change
times; it is the limit of Shiryaev's Bayes-optimal rule as changes become rare, and it minimises the stationary average delay.

### Optimal partitioning and PELT

Let $F(t)$ be the minimal penalised cost of $x_{1:t}$, $F(0) = -\beta$. Conditioning on the last change point,

$$F(t) = \min_{0 \le s < t}\big[F(s) + C(x_{s+1:t}) + \beta\big],$$

which gives the optimum in $O(n^2)$ cost evaluations (each $O(1)$ with cumulative sums).

**PELT's pruning.** Suppose costs satisfy $C(x_{s+1:t}) + C(x_{t+1:T}) \le C(x_{s+1:T})$ (adding a change never hurts, true for negative log-likelihoods). If at time $t$

$$F(s) + C(x_{s+1:t}) \ge F(t),$$

then $s$ can never be the optimal last change before any $T > t$: for every $T$, $F(s) + C(x_{s+1:T}) + \beta \ge F(s) + C(x_{s+1:t}) + C(x_{t+1:T}) + \beta \ge F(t) + C(x_{t+1:T}) + \beta$, so $t$ is at
least as good. Discarding such $s$ keeps the algorithm exact. If change points keep occurring at a linear rate, the candidate set stays bounded in expectation
and the cost is $O(n)$; in the simulations, evaluations per point grew only from 74 to 96 as $n$ went from 500 to 2,000, while optimal partitioning's doubled each time.

**Choosing $\beta$.** For a change in mean of Gaussian data, $\beta = 2\log n$ (BIC counts one location and one mean per change) is consistent in the number of
changes. The **CROPS** algorithm computes the optimal segmentations for all $\beta$ in a range at once, so you can look for a range where the number of changes is stable.

### Binary segmentation

Split at $\arg\max_t\big[C(x_{1:n}) - C(x_{1:t}) - C(x_{t+1:n})\big]$ if the gain exceeds $\beta$, and recurse on both sides. It costs $O(n\log n)$ and is consistent when
segments are long, but a short segment in the middle of a long stretch gives a small gain at every single split. Wild binary segmentation draws many random
sub-intervals, so some contain only the short segment and its surroundings, where the gain is large.

### BOCPD

With $\pi_t(r) = P(r_t = r, x_{1:t})$ and predictive $p(x_t \mid r_{t-1}, x^{(r)})$ from the data in the current run,

$$\pi_t(r + 1) = \pi_{t-1}(r)\,p(x_t \mid r, x^{(r)})(1 - H), \qquad \pi_t(0) = \sum_r\pi_{t-1}(r)\,p(x_t \mid r, x^{(r)})\,H,$$

and normalising gives $P(r_t \mid x_{1:t})$. With conjugate models the predictive for each run length is a closed-form update of sufficient statistics. The cost is $O(t)$
per step; pruning run lengths with negligible mass makes it constant.

## 8. Pitfalls

- **Autocorrelation**: CUSUM's run lengths assume independent data; positively correlated noise causes far more false alarms. Model the series (e.g. AR) and monitor the residuals.
- **Unknown pre-change parameters**: estimating the in-control mean and variance from a short sample changes the ARL substantially; use a long reference period.
- **Penalty by default**: $2\log n$ assumes the model is right; with heavy tails or dependence it finds too many changes. Check a range of penalties.
- **Greedy methods and short segments**: binary segmentation misses short bumps.
- **Changes in variance mistaken for changes in mean**, and vice versa: choose a cost that matches the change you care about.
- **Multiple streams**: monitoring 1,000 sensors at $\text{ARL}_0 = 500$ each gives two false alarms per step.

## 9. Simulation

`sims/changepoint.py` computes Shewhart and CUSUM run lengths by simulation and by Siegmund's approximation, measures delays after a change at time 200,
runs optimal partitioning, PELT and binary segmentation on piecewise-constant data, demonstrates the short-bump failure of binary segmentation and PELT's
near-linear cost, and runs BOCPD on a two-change series. The tour's first figure runs CUSUM and the control chart live on a stream with a shift; the second
segments a series as you change the penalty.

## 12. Connections

- CUSUM is a <Ref to="math/statistics/likelihood-ratio-tests">likelihood-ratio test</Ref> repeated at every possible change time, and it is close kin to Wald's
  [sequential tests](/math/statistics/sequential-testing/).
- Monitoring streams for changes is a central task of <Ref to="ml/classical/anomaly-detection">anomaly detection</Ref>.
- BOCPD is exact filtering in a hidden Markov model whose state is the run length; compare the [Kalman filter](/math/statistics/kalman-filter/).
- The offline penalty plays the role of the information criteria in [model selection](/math/statistics/model-selection/).

## Further reading

- Basseville and Nikiforov, *Detection of Abrupt Changes*, ch. 2 and 5.
- Killick, Fearnhead and Eckley, "Optimal detection of changepoints with a linear computational cost".
- Adams and MacKay, "Bayesian online changepoint detection".
