# Sequential tests and anytime-valid inference

A p-value from a <Ref to="math/statistics/likelihood-ratio-tests">likelihood-ratio test</Ref> comes with a promise: if the null hypothesis is true, it falls below
0.05 only 5% of the time. The promise assumes the sample size was fixed in advance. Real experiments are watched while they run: a trial's safety board meets
every few months, an online experiment's dashboard updates every minute. Watching and stopping when the result looks good breaks the promise badly. This chapter
shows how badly, and then builds tests that can be watched. They rest on one fact about <Ref to="math/probability/martingales">martingales</Ref>: a fair game
can't be beaten by choosing when to stop.

## 1. Hook: checking after every visitor

An online shop runs an <Ref to="math/causal/ab-testing">A/B test</Ref> in which the new page has no effect at all. An analyst computes the z-statistic after every
visitor and stops the first time $\lvert z\rvert > 1.96$, declaring a significant result.

- Checking once, at the end, the false-positive rate is 5%.
- Checking after each of the first 100 visitors, it is **37%**.
- After each of 1,000, **53%**; after each of 10,000, **66%**.
- Even 5 planned looks at 200, 400, …, 1,000 visitors give 14%.

With unlimited patience, the analyst is certain to find a "significant" difference that doesn't exist. Yet the same analyst, with the right test, could watch
continuously, stop whenever they like, and keep the false-positive rate below 5%. With a true effect, they would often stop much sooner than a fixed-sample test
allows.

## 2. Intuition: a random walk always wanders out

Under the null, the running sum $S_t = x_1 + \dots + x_t$ of standardised observations is a random walk, and $z_t = S_t/\sqrt t$. At any single $t$, $z_t$ is
$N(0, 1)$. But across all $t$ it is a process that keeps moving, and the law of the iterated logarithm says it reaches $\pm\sqrt{2\log\log t}$ infinitely often.
That grows without bound, so it passes 1.96, and every other fixed threshold, eventually. A boundary that is safe to watch must grow with time.

What should it grow like? Think of betting. Start with \$1 and repeatedly bet against the null hypothesis at fair odds (fair *if* the null is true). Your wealth is
then a nonnegative martingale under the null: it has mean 1 at every time, whatever betting strategy you use. Ville's inequality says the chance that it *ever*
reaches \$20 is at most $1/20$. So "reject when your wealth reaches $1/\alpha$" is a test you can monitor forever. A likelihood ratio is exactly such a wealth
process, and the boundaries it implies on the z-scale grow like $\sqrt{\log t}$.

## 3. Definitions

Data $x_1, x_2, \dots$ arrive in sequence, with $\mathcal F_t$ the information after $t$ of them.

- A **stopping time** $\tau$ is a random time whose occurrence by $t$ is decided by $x_1, \dots, x_t$.
- A **test martingale** for $H_0$ is a process $M_t \ge 0$ with $M_0 = 1$ that is a martingale (or supermartingale) under every distribution in $H_0$. More generally an
  **e-process** is a nonnegative process with $\mathbb E_P[M_\tau] \le 1$ for every stopping time $\tau$ and every $P \in H_0$.
- An **e-value** is a nonnegative statistic $E$ with $\mathbb E_P[E] \le 1$ for every $P \in H_0$.
- A **level-$\alpha$ sequential test** rejects at the first $t$ with $M_t \ge 1/\alpha$. An **anytime-valid p-value** is $p_t = 1/\max_{s \le t}M_s$.
- A **$(1 - \alpha)$ confidence sequence** for $\mu$ is a sequence of sets $C_t$ with $\mathbb P(\mu \in C_t \text{ for all } t \ge 1) \ge 1 - \alpha$.
- **Wald's SPRT** for simple $H_0: f_0$ against $H_1: f_1$ tracks $\ell_t = \sum_{i \le t}\log\frac{f_1(x_i)}{f_0(x_i)}$, rejects $H_0$ when $\ell_t \ge \log A$ and accepts it
  when $\ell_t \le \log B$, with

$$A = \frac{1 - \beta}\alpha, \qquad B = \frac\beta{1 - \alpha}.$$

## 4. Worked examples

### (a) The SPRT against a fixed test

Test $\mu = 0$ against $\mu = 0.5$ for $N(\mu, 1)$ data with $\alpha = \beta = 0.05$. The boundaries are $\log A = -\log B = \log 19 = 2.94$, and each observation adds
$0.5x_i - 0.125$ to $\ell_t$. Over 20,000 runs:

| true $\mu$ | P(reject $H_0$) | mean $n$ | median | 99th percentile |
|---|---|---|---|---|
| 0 | 0.035 | 24.1 | 19 | 86 |
| 0.25 | 0.497 | 42.1 | 32 | 167 |
| 0.5 | 0.963 | 24.4 | 20 | 86 |
| 1 | 1.000 | 8.9 | 8 | 21 |

The fixed-sample one-sided test with the same error rates needs $n = \big((1.645 + 1.645)/0.5\big)^2 = 44$. The SPRT uses 24 on average under either hypothesis,
45% less, and its error rates are below the targets. The price is a random sample size: occasionally it runs much longer, especially when the truth lies between
the hypotheses.

### (b) A mixture martingale you can watch forever

To test $\mu = 0$ against any $\mu \ne 0$, average the likelihood ratio $e^{\mu S_t - t\mu^2/2}$ over $\mu \sim N(0, \tau^2)$:

$$M_t = \int e^{\mu S_t - t\mu^2/2}\,\phi_\tau(\mu)\,d\mu = \frac1{\sqrt{1 + t\tau^2}}\exp\Big(\frac{\tau^2S_t^2}{2(1 + t\tau^2)}\Big).$$

With $\tau = 1$ and $\alpha = 0.05$, rejecting when $M_t \ge 20$ means rejecting when $\lvert z_t\rvert$ exceeds 3.04 at $t = 10$, 3.27 at $t = 100$, 3.59 at
$t = 1000$ and 3.90 at $t = 10{,}000$. Monitoring every observation up to 10,000 under the null, it rejects in **2.8%** of runs. With a true $\mu = 0.5$, $0.3$ or
$0.1$ it rejects in every run, with median stopping times 32, 96 and 1,024.

### (c) Confidence sequences

Inverting (b) gives, for each $t$, the interval of $\mu$ that the test wouldn't reject:

$$\bar x_t \pm \sqrt{\frac{(1 + t\tau^2)\big(\log(1 + t\tau^2) + 2\log(1/\alpha)\big)}{t^2\tau^2}}.$$

With $\mu = 0.3$ and 4,000 runs of length 10,000, this sequence contains $\mu$ at *every* time in 96.8% of runs. The ordinary 95% interval
$\bar x_t \pm 1.96/\sqrt t$, recomputed at each $t$, does so in only 34%. The confidence sequence is 1.67 times wider at $t = 100$ and 1.99 times at $t = 10{,}000$.

### (d) Group-sequential boundaries

If you only look $K$ times, you can afford a lower boundary. For $K = 5$ equally spaced looks at two-sided level 0.05:

- naive 1.96 at each look: actual level 0.142;
- **Pocock**: the same boundary $2.413$ at every look;
- **O'Brien–Fleming**: $4.56, 3.23, 2.63, 2.28, 2.04$, very strict early and close to 1.96 at the end.

O'Brien–Fleming is the usual choice in clinical trials: it stops early only for overwhelming evidence, and the final analysis is nearly the fixed-sample one.
**Alpha-spending** functions (Lan and DeMets) generalise both to looks at unplanned times.

## 5. Faded example

An SPRT for a defect rate: $H_0: p = 0.1$ against $H_1: p = 0.2$, with $\alpha = 0.01$ and $\beta = 0.1$.

1. $\log A = \log(0.9/0.01) = $ ___ ; $\log B = \log(0.1/0.99) = $ ___ . *(4.50; −2.29)*
2. A defective item adds $\log(0.2/0.1) = $ ___ to $\ell_t$, a good item $\log(0.8/0.9) = $ ___ . *(0.693; −0.118)*
3. Starting at 0, the fewest items that can reject $H_0$ is $\lceil 4.50/0.693\rceil = $ ___ , all defective. *(7)*
4. The fewest that can accept $H_0$ is $\lceil 2.29/0.118\rceil = $ ___ , all good. *(20)*
5. Under $H_0$, the expected increment is $0.1 \times 0.693 + 0.9 \times (-0.118) = $ ___ , so by Wald's identity the expected sample size is about
   $\frac{0.99 \times (-2.29) + 0.01 \times 4.50}{-0.037} \approx$ ___ . *(−0.037; 60)*

## 6. Quick checks

1. Why does checking a z-test after every observation eventually reject a true null? *(The law of the iterated logarithm: $\lvert z_t\rvert$ reaches $\sqrt{2\log\log t}$ infinitely often, which passes any fixed threshold.)*
2. What are the SPRT boundaries for error rates $\alpha$, $\beta$? *($A = (1 - \beta)/\alpha$, $B = \beta/(1 - \alpha)$ on the likelihood-ratio scale.)*
3. State Ville's inequality. *(For a nonnegative supermartingale with $M_0 = 1$, $\mathbb P(\sup_tM_t \ge 1/\alpha) \le \alpha$.)*
4. How do you combine e-values from independent experiments? *(Multiply them; the product is an e-value.)*
5. Why must a confidence sequence be wider than a fixed interval? *(It must cover at all times at once, and $\bar x_t$ wanders beyond $\pm c/\sqrt t$ infinitely often.)*

## 7. Theory

### Why peeking fails

Under $H_0$, $S_t$ is a sum of iid mean-0 variance-1 variables, and the law of the iterated logarithm gives $\limsup_t S_t/\sqrt{2t\log\log t} = 1$ almost surely.
So $\lvert z_t\rvert > c$ for some $t$ with probability 1, for every $c$: the false-positive probability of "stop when $\lvert z_t\rvert > 1.96$" tends to 1 as the horizon grows,
however slowly. The same argument shows that any boundary $c_t$ with $c_t/\sqrt{2\log\log t} \to \gamma < 1$ fails, so $\sqrt{2\log\log t}$ is the smallest possible growth.

### Ville's inequality

Let $M$ be a nonnegative supermartingale with $M_0 = 1$, and $\sigma = \inf\{t : M_t \ge 1/\alpha\}$. For any $T$, optional stopping at the bounded time
$\sigma \wedge T$ gives

$$1 \ge \mathbb E[M_{\sigma \wedge T}] \ge \frac1\alpha\,\mathbb P(\sigma \le T).$$

Let $T \to \infty$: $\mathbb P(\sup_tM_t \ge 1/\alpha) \le \alpha$. Rejecting at $\sigma$ is therefore a level-$\alpha$ test whatever stopping rule the experimenter uses on top,
including stopping for reasons that depend on the data. More generally, $\mathbb E[M_\tau] \le 1$ for every stopping time $\tau$, so $M_\tau$ is an e-value and Markov's
inequality gives $\mathbb P(M_\tau \ge 1/\alpha) \le \alpha$.

### Likelihood ratios are test martingales

If $x_i$ are iid with density $f_0$ under $H_0$, then $\Lambda_t = \prod_{i \le t}f_1(x_i)/f_0(x_i)$ satisfies $\mathbb E_0[\Lambda_t \mid \mathcal F_{t-1}] = \Lambda_{t-1}\int f_1 = \Lambda_{t-1}$.
So does any mixture $\int\Lambda_t^{(\theta)}\,\pi(d\theta)$, and any "plug-in" product $\prod_i f_{\hat\theta_{i-1}}(x_i)/f_0(x_i)$ that uses only past data to choose the
alternative. Under the alternative, $\frac1t\log\Lambda_t \to \operatorname{KL}(f_1\Vert f_0)$, so the martingale grows exponentially and the test rejects after about
$\log(1/\alpha)/\operatorname{KL}$ observations: the evidence rate is the Kullback–Leibler divergence.

### The SPRT's error rates and optimality

Let $N$ be the stopping time and $R$ the event of rejecting $H_0$. Changing measure from $H_1$ to $H_0$ on $R$,

$$\alpha' = \mathbb P_0(R) = \mathbb E_1\big[\Lambda_N^{-1};R\big] \le \frac1A\,\mathbb P_1(R) = \frac{1 - \beta'}A,$$

and similarly $\beta' \le B(1 - \alpha')$. With Wald's $A$ and $B$ these give $\alpha' + \beta' \le \alpha + \beta$ and approximately $\alpha' \le \alpha$, $\beta' \le \beta$;
the slack is the overshoot of $\ell_N$ beyond the boundary. Wald's identity $\mathbb E[\ell_N] = \mathbb E[N]\,\mathbb E[\ell_1]$, ignoring overshoot, gives the average sample
numbers

$$\mathbb E_0N \approx \frac{(1 - \alpha)\log B + \alpha\log A}{-\operatorname{KL}(f_0\Vert f_1)}, \qquad \mathbb E_1N \approx \frac{(1 - \beta)\log A + \beta\log B}{\operatorname{KL}(f_1\Vert f_0)},$$

21.2 for both in (a), against the simulated 24. Wald and Wolfowitz proved that no test with error rates at most those of the SPRT has a smaller expected sample size
under $H_0$ or under $H_1$.

### Confidence sequences and their width

If $M_t(\mu)$ is a test martingale for each hypothesised value $\mu$, then $C_t = \{\mu : M_t(\mu) < 1/\alpha\}$ is a confidence sequence, because the true $\mu$ is
excluded at some time only if $M(\mu)$ ever crosses $1/\alpha$. The normal mixture gives width of order $\sqrt{\log t/t}$. "Stitching" boundaries over
geometrically growing epochs reduces this to $\sqrt{\log\log t/t}$, the rate the law of the iterated logarithm says is necessary. Sub-Gaussian, bounded and
nonparametric versions exist (Howard et al.), so the method doesn't need normal data.

### E-values

E-values combine more freely than p-values. Products of e-values from independent (or sequentially conditionally valid) experiments are e-values, so evidence
accumulates across studies by multiplication; averages of arbitrary e-values are e-values. A p-value can be **calibrated** into an e-value, for instance
$E = \kappa p^{\kappa - 1}$ for $\kappa \in (0, 1)$, and an e-value into a p-value by $p = \min(1, 1/E)$. The cost is power: at a single fixed time, an e-value test at
level $\alpha$ is more conservative than the best fixed-sample test.

## 8. Pitfalls

- **Peeking at fixed-sample p-values**: the false-positive rate grows without bound with the number of looks; use a sequential method or don't look.
- **Treating a group-sequential design as anytime-valid**: its boundaries are valid only at the planned looks; extra looks need alpha spending.
- **Reporting the naive estimate after early stopping**: effects that stop a trial early are overestimates (stopping at a random high), so use bias-adjusted estimates.
- **Choosing $\tau$ after seeing the data**: the mixture must be fixed in advance; it only affects power, not validity, so choose it from the effect sizes you care about.
- **Expecting anytime-valid tests to be free**: at a fixed sample size they are less powerful than the fixed-sample test; their value is in flexible stopping.

## 9. Simulation

`sims/sequential.py` measures the false-positive rate of peeking for several horizons and look schedules, runs the SPRT and compares its sample size with the
fixed test, checks the mixture martingale's level under continuous monitoring and its stopping times, measures the uniform coverage of a confidence sequence and
of repeated intervals, and computes Pocock and O'Brien–Fleming boundaries. The tour's figures draw random walks of the z-statistic against the naive and
anytime-valid boundaries, and run the SPRT as you change the true effect and the error rates.

## 12. Connections

- Every test martingale is built from a <Ref to="math/statistics/likelihood-ratio-tests">likelihood ratio</Ref>; Ville's inequality is
  <Ref to="math/probability/martingales">optional stopping</Ref> for nonnegative martingales.
- Continuous monitoring is the norm in <Ref to="math/causal/ab-testing">A/B testing</Ref>.
- Mixture likelihood ratios are Bayes factors with the prior as mixing distribution ([Bayesian model comparison](/math/statistics/bayesian-model-comparison/));
  betting interpretations connect to [online learning](/ml/theory/).

## Further reading

- Ramdas, Grünwald, Vovk and Shafer, "Game-theoretic statistics and safe anytime-valid inference" (2023), for the modern theory.
- Jennison and Turnbull, *Group Sequential Methods with Applications to Clinical Trials*, for designs used in trials.
- Wald, "Sequential tests of statistical hypotheses" (1945), and Johari et al., "Always valid inference" (2022), for the origin and an industrial application.
