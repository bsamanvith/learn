# Empirical processes

The law of large numbers says that one average, $\frac1n\sum f(X_i)$, converges to its mean. Statistics and machine learning constantly need more: that **all** the
averages in some class converge at once. Estimating a whole distribution function, testing whether data come from a given distribution, and bounding how much
a fitted classifier's training error flatters it are all questions about the worst average in a class. The empirical process is the tool for them. It needs
<Ref to="math/probability/concentration">concentration inequalities</Ref> to control each average, a <Ref to="math/probability/brownian-motion">Brownian bridge</Ref> to
describe the fluctuations, and one new idea, **symmetrisation**, which is the origin of the <Ref to="ml/theory/rademacher">Rademacher bounds</Ref> of learning theory.

## 1. Hook: the whole distribution from 738 points

How many independent draws do you need to know a distribution's CDF to within 0.05, **everywhere at once**, with 95% confidence?

For one point, say the median, the central limit theorem says 384 draws. For every point simultaneously you might fear infinitely many, since there are
infinitely many points. The Dvoretzky–Kiefer–Wolfowitz inequality says **738** are enough, whatever the distribution, and the bound is sharp: in 20,000
simulations with 738 uniform draws, the largest gap between the empirical and true CDF exceeded 0.05 in 4.8% of them.

Twice the sample buys the whole curve rather than one point. The reason is that the values of the empirical CDF at different points are strongly tied
together: they are all built from the same sorted sample, and a function that is monotone can only wander so far.

## 2. Intuition: the worst of many averages

For a fixed function $f$, the average $P_nf = \frac1n\sum f(X_i)$ misses $Pf = Ef(X)$ by about $\sigma_f/\sqrt n$. Now take a whole class $\mathcal F$ and ask for the
**worst** miss, $\sup_{f \in \mathcal F}\lvert P_nf - Pf\rvert$.

- If $\mathcal F$ is small, say the indicators of half-lines $(-\infty, t]$, the worst miss is still of order $1/\sqrt n$: these functions are so closely related that
  missing badly at one $t$ means missing at the neighbouring ones too, and the effective number of different functions is small.
- If $\mathcal F$ is enormous, say the indicators of all finite sets, the worst miss never shrinks. The sample itself is a finite set: its empirical
  frequency is 1 and its true probability (for a continuous distribution) is 0.

Learning theory lives between the two: a classifier chosen to fit the data is the worst case in its class, so its training error is optimistic by about the
worst miss. Richer classes fit better and generalise worse, and the right measure of "richness" decides the rate.

## 3. Definitions

Let $X_1, \dots, X_n$ be i.i.d. with law $P$, and $P_n = \frac1n\sum\delta_{X_i}$ the empirical measure.

- The **empirical CDF** is $F_n(x) = P_n(-\infty, x] = \frac1n\#\{i : X_i \le x\}$.
- For a class $\mathcal F$ of functions, the **empirical process** is $\mathbb G_nf = \sqrt n(P_nf - Pf)$, $f \in \mathcal F$; write $\lVert P_n - P\rVert_{\mathcal F} = \sup_{f \in \mathcal F}\lvert P_nf - Pf\rvert$.
- $\mathcal F$ is **Glivenko–Cantelli** if $\lVert P_n - P\rVert_{\mathcal F} \to 0$ almost surely, and **Donsker** if $\mathbb G_n$ converges in distribution in $\ell^\infty(\mathcal F)$ to a
  tight Gaussian process (a $P$-Brownian bridge) with covariance $\operatorname{Cov}(f(X), g(X))$.
- A class of sets **shatters** $\{x_1, \dots, x_k\}$ if it picks out all $2^k$ subsets; the **VC dimension** is the largest $k$ that can be shattered.
- The **Rademacher complexity** is $\mathcal R_n(\mathcal F) = E\sup_{f \in \mathcal F}\big\lvert\frac1n\sum_i\sigma_if(X_i)\big\rvert$, with i.i.d. signs $\sigma_i = \pm1$ independent of the data.
- A **Brownian bridge** is $B(t) = W(t) - tW(1)$ on $[0, 1]$, a Gaussian process with covariance $s \wedge t - st$.

## 4. Worked examples

### (a) DKW in action

DKW with Massart's constant: $P(\sup_x\lvert F_n(x) - F(x)\rvert > \varepsilon) \le 2e^{-2n\varepsilon^2}$. Setting the right side to 0.05 with $\varepsilon = 0.05$ gives
$n = \lceil\log40/(2 \times 0.0025)\rceil = 738$. The bound is essentially exact here: the asymptotic Kolmogorov probability $P(\sup\lvert B\rvert > 0.05\sqrt{738} = 1.358)$ is
0.0499, and the simulated probability 0.048. At the same $n$, a single point is far more accurate: $P(\lvert F_n(\frac12) - \frac12\rvert > 0.05) = 0.007$.

### (b) Donsker's limit, quickly

The quantiles of $\sqrt n\sup\lvert F_n - F\rvert$ in 20,000 simulations:

| $n$ | median | 95% | 99% |
|---|---|---|---|
| 10 | 0.784 | 1.307 | 1.558 |
| 100 | 0.813 | 1.344 | 1.625 |
| 1,000 | 0.825 | 1.347 | 1.618 |
| limit $\sup\lvert B\rvert$ | 0.828 | 1.358 | 1.628 |

The Kolmogorov–Smirnov test uses the limit row, and it is already accurate at $n = 100$. Because $F_n - F$ only depends on the data through $F(X_i)$, which are
uniform, this holds for every continuous $F$: the test is **distribution-free**.

### (c) Bigger classes, bigger worst cases

For uniform data, the mean worst miss:

| $n$ | half-lines | intervals | finite sets |
|---|---|---|---|
| 100 | 0.087 | 0.120 | 1 |
| 1,000 | 0.028 | 0.039 | 1 |
| 10,000 | 0.0084 | 0.0126 | 1 |

Half-lines (VC dimension 1) and intervals (VC dimension 2) both shrink like $1/\sqrt n$, with $\sqrt n \times$ the worst miss settling near 0.87 and 1.25. Finite sets have
infinite VC dimension and never converge.

### (d) Symmetrisation, checked

Replace the data by random signs: for half-lines, $\mathcal R_n = E\max_k\lvert\frac1n\sum_{i \le k}\sigma_i\rvert$, the largest excursion of a random walk; for intervals, its range. Measured:
$\sqrt n\,\mathcal R_n$ is 1.19–1.25 for half-lines and 1.50–1.59 for intervals, approaching $E\sup_{[0,1]}\lvert W\rvert = \sqrt{\pi/2} = 1.253$ and $E(\max W - \min W) = 2\sqrt{2/\pi} = 1.596$.
The symmetrisation inequality $E\lVert P_n - P\rVert_{\mathcal F} \le 2\mathcal R_n$ holds with room to spare (0.087 against 0.243 at $n = 100$). Massart's finite-class lemma, using only
that half-lines pick out $n + 1$ patterns, gives $\mathcal R_n \le \sqrt{2\log(2(n + 1))/n} = 0.33, 0.12, 0.045$: right rate up to a $\sqrt{\log n}$.

## 5. Faded example

You want the CDF of a waiting time to within $\pm0.02$ everywhere, with probability 99%.

1. DKW: $2e^{-2n\varepsilon^2} \le 0.01$ means $n \ge \log(200)/(2\varepsilon^2)$. With $\varepsilon = 0.02$, $\log200 = $ ___ . *(5.30)*
2. So $n \ge 5.30/(2 \times 0.0004) = $ ___ . *(6,623)*
3. With $n = 2{,}000$ instead, the band you can afford is $\varepsilon = \sqrt{\log200/(2 \times 2000)} = $ ___ . *(0.036)*
4. The resulting band $[F_n - \varepsilon, F_n + \varepsilon]$, clipped to $[0, 1]$, is a ___ confidence band for $F$. *(99% simultaneous)*
5. For a median-only interval at the same confidence, $n \approx 2.576^2 \times 0.25/0.02^2 = $ ___ . *(4,147)*

## 6. Quick checks

1. What does Glivenko–Cantelli say? *(The empirical CDF converges to the true CDF uniformly, almost surely.)*
2. What is the limit of $\sqrt n(F_n - F)$ for uniform data? *(A Brownian bridge.)*
3. Why does uniform convergence fail for the indicators of all finite sets? *(The sample is a finite set with empirical mass 1 and true mass 0.)*
4. What is the VC dimension of intervals on the line? *(2.)*
5. What does symmetrisation bound $E\lVert P_n - P\rVert_{\mathcal F}$ by? *(Twice the Rademacher complexity.)*

## 7. Theory

### Glivenko–Cantelli

**Theorem.** $\sup_x\lvert F_n(x) - F(x)\rvert \to 0$ almost surely, for any $F$.

*Proof.* Fix $\varepsilon > 0$ and choose points $-\infty = t_0 < t_1 < \dots < t_k = \infty$ with $F(t_j-) - F(t_{j-1}) \le \varepsilon$ (possible because $F$ is monotone and bounded; jumps
larger than $\varepsilon$ become their own points). By the strong law, $F_n(t_j) \to F(t_j)$ and $F_n(t_j-) \to F(t_j-)$ for all $j$ simultaneously, almost surely. For $t_{j-1} \le x < t_j$,
monotonicity gives $F_n(x) - F(x) \le F_n(t_j-) - F(t_{j-1}) \le F_n(t_j-) - F(t_j-) + \varepsilon$ and similarly from below. So $\limsup\sup_x\lvert F_n - F\rvert \le \varepsilon$. These finitely many
"brackets" are the prototype of **bracketing entropy**: a class is Glivenko–Cantelli if it can be covered by finitely many $\varepsilon$-brackets for every $\varepsilon$.

### DKW

Dvoretzky, Kiefer and Wolfowitz (1956) proved $P(\sqrt n\sup\lvert F_n - F\rvert > \lambda) \le Ce^{-2\lambda^2}$ for an unspecified $C$; Massart (1990) showed $C = 2$ works for all $n$
(when $e^{-2\lambda^2} \le \frac12$), which matches the leading term of the Kolmogorov limit $P(\sup\lvert B\rvert > \lambda) = 2\sum_{k \ge 1}(-1)^{k-1}e^{-2k^2\lambda^2}$.

### Donsker's theorem

For uniform data, $\mathbb U_n(t) = \sqrt n(F_n(t) - t)$ has mean 0 and covariance $s \wedge t - st$, the Brownian bridge's, and its finite-dimensional distributions converge by the
multivariate CLT. Tightness in the Skorokhod space needs control of the modulus of continuity, from moment bounds on increments. For general continuous $F$,
$\sqrt n(F_n - F) = \mathbb U_n\circ F$ in distribution, which gives convergence to $B\circ F$, and by the continuous mapping theorem $\sqrt n\sup\lvert F_n - F\rvert \to \sup_{[0,1]}\lvert B\rvert$. The same
argument gives the limits of Cramér–von Mises and Anderson–Darling statistics, as integrals of $B^2$.

For a class $\mathcal F$, Donsker means $\mathbb G_n \rightsquigarrow \mathbb G$ in $\ell^\infty(\mathcal F)$. Sufficient: a **uniform entropy** condition
$\int_0^1\sup_Q\sqrt{\log N(\varepsilon\lVert F\rVert_{Q,2}, \mathcal F, L_2(Q))}\,d\varepsilon < \infty$, satisfied by VC classes, or a **bracketing** condition $\int_0^1\sqrt{\log N_{[\,]}(\varepsilon, \mathcal F, L_2(P))}\,d\varepsilon < \infty$.
Donsker classes are what make the delta method work for functionals of $F$ (quantiles, trimmed means, the bootstrap).

### Symmetrisation

**Lemma.** $E\lVert P_n - P\rVert_{\mathcal F} \le 2E\big\lVert\frac1n\sum\sigma_if(X_i)\big\rVert_{\mathcal F}$.

*Proof.* Let $X'_1, \dots, X'_n$ be an independent copy (a **ghost sample**). Since $Pf = E'\frac1n\sum f(X'_i)$, Jensen gives
$E\sup_f\lvert\frac1n\sum(f(X_i) - Pf)\rvert \le EE'\sup_f\lvert\frac1n\sum(f(X_i) - f(X'_i))\rvert$. Each difference $f(X_i) - f(X'_i)$ is symmetric, and swapping $X_i$ with $X'_i$ doesn't change
the joint law, so multiplying the $i$-th term by an independent sign $\sigma_i$ doesn't change the expectation. Then split by the triangle inequality into two Rademacher
averages, each equal in law to $\frac1n\sum\sigma_if(X_i)$.

The point is that, conditionally on the data, $\frac1n\sum\sigma_if(X_i)$ depends on $f$ only through the vector $(f(X_1), \dots, f(X_n))$. If the class produces at most $N$
different vectors in $\{0, 1\}^n$, Hoeffding plus a union bound (**Massart's lemma**) give $E_\sigma\max \le \sqrt{2\log(2N)/n}$. The **Sauer–Shelah lemma** says a class of VC
dimension $d$ produces at most $\sum_{i \le d}\binom ni \le (en/d)^d$ patterns, so

$$E\lVert P_n - P\rVert_{\mathcal F} \le 2\sqrt{\frac{2d\log(en/d) + 2\log 2}{n}}.$$

**Chaining** (Dudley's entropy integral) removes the $\log n$: $\mathcal R_n \lesssim \frac1{\sqrt n}\int_0^1\sqrt{\log N(\varepsilon)}\,d\varepsilon \lesssim \sqrt{d/n}$.

### Concentration of the supremum

$Z = \lVert P_n - P\rVert_{\mathcal F}$ for functions with values in $[0, 1]$ changes by at most $1/n$ when one $X_i$ changes, so McDiarmid's bounded-differences inequality gives
$P(Z \ge EZ + t) \le e^{-2nt^2}$. Combined with the symmetrisation bound on $EZ$, this is the standard **uniform deviation bound**: with probability $1 - \delta$,
$\sup_f\lvert P_nf - Pf\rvert \le 2\mathcal R_n(\mathcal F) + \sqrt{\log(1/\delta)/(2n)}$. Talagrand's inequality sharpens it using the variance of the class.

## 8. Pitfalls

- **Pointwise for uniform**: a pointwise confidence interval at each $x$ is not a confidence band; the band needs the supremum's distribution.
- **Estimated parameters in KS tests**: plugging a fitted mean and variance into the KS test makes it conservative; use Lilliefors' tables or a parametric bootstrap.
- **Discrete $F$**: the KS limit is for continuous $F$; with ties the test is conservative.
- **VC dimension of parametric classes**: it is not the number of parameters in general ($\{x \mapsto \mathbf 1\{\sin(\theta x) > 0\}\}$ has one parameter and infinite VC dimension).
- **Bounds versus rates**: VC bounds are worst-case over distributions and loose by constants; they explain rates and dependence on complexity, not exact numbers.

## 9. Simulation

`sims/empirical.py` checks the DKW sample size and the Kolmogorov limit, the convergence of $\sqrt n D_n$ to the Kolmogorov distribution, the worst deviations over
half-lines, intervals and finite sets, the Rademacher complexities of half-lines and intervals with their Brownian limits, and Massart's bound. The tour's figures show
an empirical CDF inside its DKW band with the rescaled process looking like a Brownian bridge, and compare worst-case deviations across classes as $n$ grows.

## 12. Connections

- Each average is controlled by <Ref to="math/probability/concentration">Hoeffding's inequality</Ref>, and the supremum by bounded differences; the limit is a
  <Ref to="math/probability/brownian-motion">Brownian bridge</Ref>.
- Symmetrisation and Massart's lemma are exactly the steps of <Ref to="ml/theory/rademacher">Rademacher generalisation bounds</Ref>.
- The Kolmogorov–Smirnov test is the classic application; see [nonparametric tests](/math/statistics/nonparametric-tests/).
- Donsker classes justify the [bootstrap](/math/statistics/bootstrap/) and the delta method for functionals of the distribution.

## Further reading

- van der Vaart, *Asymptotic Statistics*, ch. 19.
- Wainwright, *High-Dimensional Statistics*, ch. 4–5.
- van der Vaart and Wellner, *Weak Convergence and Empirical Processes*, for the full theory.
