# Exercises — The bootstrap

🟢 warm-up · 🟡 core · 🔴 stretch · 🟣 proof · 🔁 callback · 💻 simulate. Solutions at the bottom.

---

### BS.1 🟢 Who gets left out
For $n = 10$, find the probability that a given point is absent from a bootstrap sample, and the
expected number of distinct points in the sample.

### BS.2 🟢 How many resamples are there?
How many different bootstrap samples are possible as multisets, for $n = 3$ and $n = 10$? Why does
the ideal bootstrap still need Monte Carlo for $n = 20$?

### BS.3 🟢 Bootstrap by hand
For the data $(1, 2, 6)$, find the exact bootstrap distribution of the median and the exact bootstrap
variance of the mean.

### BS.4 🟡 Bias correction
Let $\hat\sigma^2 = \frac1n\sum(x_i - \bar x)^2$. Show that $\mathbb E^*[\hat\sigma^{2*}] = \frac{n-1}{n}\hat\sigma^2$,
so the bootstrap bias estimate is $-\hat\sigma^2/n$. What is the bias-corrected estimate
$2\hat\theta - \bar\theta^*$, and how does it compare with the unbiased $s^2$?

### BS.5 🟡 Intervals for a correlation
For the law-school data, $r = 0.776$ with bootstrap standard error 0.132. Explain why the normal
interval $r \pm 1.96\,\widehat{\operatorname{se}}$ is a poor choice, and why the percentile interval
$[0.46, 0.96]$ is lopsided.

### BS.6 🟡 Out of bag
In bagging with $B$ trees, roughly how many trees is each training point out of bag for? Why is the
out-of-bag error slightly pessimistic as an estimate of the bagged model's test error?

### BS.7 🟡 Resample the right unit
A study measures blood pressure 5 times on each of 30 patients and reports the mean. Describe a
correct bootstrap for its standard error, and explain what goes wrong if you resample the 150
measurements.

### BS.8 🟡 Percentile against basic
Derive the basic interval from the approximation "$\hat\theta^* - \hat\theta$ is distributed like
$\hat\theta - \theta$". When do the basic and percentile intervals coincide? Which one does the
simulation favour for skewed data, and why?

### BS.9 🔴 A block bootstrap
Simulate an AR(1) series $x_t = 0.7x_{t-1} + \varepsilon_t$ of length 200. Compare the i.i.d. bootstrap
standard error of $\bar x$ with a moving-block bootstrap (blocks of 20) and with the asymptotic value
$\sqrt{\frac{1}{n}\cdot\frac{1}{1 - \phi^2}\cdot\frac{1 + \phi}{1 - \phi}}$.

### BS.10 🟣 The Poisson limit
Show that the number of times point $i$ appears in a bootstrap sample is Binomial($n$, $1/n$), which
converges to Poisson(1). Deduce the limits $1/e$ and $1 - 1/e$.

### BS.11 🟣 The maximum fails
For $X_i$ i.i.d. Uniform$(0, \theta)$, show $n(\theta - \max_iX_i)/\theta \to \text{Exp}(1)$ in distribution,
and that $P^*(\max_jX^*_j = \max_iX_i) \to 1 - 1/e$. Conclude that the bootstrap distribution of
$n(\hat\theta - \hat\theta^*)$ can't converge to the right limit.

### BS.12 🔴 The jackknife fails for the median
For $n = 2m$ distinct points, show that the leave-one-out medians take only two values. What does this
do to the jackknife standard error?

### BS.13 🟣 Means, exactly
Prove that the ideal bootstrap variance of $\bar x$ is $\hat\sigma^2/n$, and that the jackknife variance
of $\bar x$ is exactly $s^2/n$.

### BS.14 🔁 Coverage
Using <a href="/math/statistics/confidence-and-testing/">confidence intervals and tests</a>, explain why
a nominal 95% interval for the mean of 10 exponential observations covers less than 95% of the time,
whether it is the $t$ interval or a bootstrap percentile interval. Which way does skewness push the
errors?

### BS.15 💻 Interval shoot-out
Reproduce the coverage table in section 7 for exponential data at $n = 10$ and $40$, and add the BCa
interval. Does BCa fix the small-sample problem?

---

## Solutions

<details><summary>BS.1</summary>

$(0.9)^{10} = 0.349$. The expected number of distinct points is $10(1 - 0.9^{10}) = 6.51$.

</details>

<details><summary>BS.2</summary>

Multisets of size $n$ from $n$ items: $\binom{2n-1}{n}$. That is 10 for $n = 3$ and 92,378 for $n = 10$.
For $n = 20$ it is $\binom{39}{20} \approx 6.9 \times 10^{10}$, each with a different multinomial weight, so
exhaustive enumeration is impractical.

</details>

<details><summary>BS.3</summary>

The median of 3 draws is 1 if at least two draws are 1: $3\cdot\frac19\cdot\frac23 + \frac1{27} = \frac7{27}$.
By symmetry $P(6) = \frac7{27}$, so $P(2) = \frac{13}{27}$. The bootstrap variance of the mean is
$\hat\sigma^2/3$ with $\hat\sigma^2 = (4 + 1 + 9)/3 = 14/3$, so $14/9 = 1.56$.

</details>

<details><summary>BS.4</summary>

Under $\hat F_n$, the resample is i.i.d. with variance $\hat\sigma^2$, and the plug-in variance of an
i.i.d. sample has expectation $\frac{n-1}{n}$ times the true variance. The bias estimate is
$\frac{n-1}{n}\hat\sigma^2 - \hat\sigma^2 = -\hat\sigma^2/n$, and the corrected estimate is
$\frac{n+1}{n}\hat\sigma^2$. The unbiased estimate is $\frac{n}{n-1}\hat\sigma^2$. They agree to first
order in $1/n$: bootstrap bias correction removes the leading bias term, not all of it.

</details>

<details><summary>BS.5</summary>

The sampling distribution of $r$ near 1 is skewed to the left, because $r$ can't exceed 1. A symmetric
interval ignores that and here reaches 1.04. The percentile interval follows the shape of the
bootstrap distribution, which has a long left tail and is squeezed against 1 on the right. Fisher's
$z = \operatorname{artanh}r$ transformation makes the distribution nearly normal, and the percentile
interval automatically respects any such transformation.

</details>

<details><summary>BS.6</summary>

About $B/e = 0.368B$ trees. Each out-of-bag prediction averages only those trees, fewer than the full
ensemble, and each was trained on only about 63% of the distinct points, so it is a little worse than
the full bagged model.

</details>

<details><summary>BS.7</summary>

Resample patients with replacement, keeping all 5 measurements of each chosen patient, and recompute
the mean. Resampling the 150 measurements treats them as independent, ignoring that measurements on
the same patient are correlated. The effective sample size is nearer 30 than 150, so the error bar
would be too small.

</details>

<details><summary>BS.8</summary>

If $\hat\theta - \theta$ has quantiles $q_p - \hat\theta$, then $P(q_\alpha - \hat\theta \le \hat\theta - \theta \le q_{1-\alpha} - \hat\theta) \approx 1 - 2\alpha$,
which rearranges to $[2\hat\theta - q_{1-\alpha}, 2\hat\theta - q_\alpha]$. The two coincide when the
bootstrap distribution is symmetric about $\hat\theta$. For skewed data the percentile interval did
better (0.867 against 0.840 at $n = 10$). The basic interval reflects the skewness to the wrong side,
while the percentile interval keeps it, which is correct when a monotone transformation would make the
statistic symmetric.

</details>

<details><summary>BS.9</summary>

With the seed in [`sims/bootstrap.py`](../sims/bootstrap.py): i.i.d. bootstrap 0.097, moving blocks
0.217, asymptotic 0.236. The i.i.d. bootstrap misses the factor $\sqrt{(1 + \phi)/(1 - \phi)} = 2.4$ from
positive autocorrelation. The block bootstrap is still a little low, because blocks of 20 cut some
correlation at their boundaries.

</details>

<details><summary>BS.10</summary>

Each of the $n$ draws picks point $i$ with probability $1/n$, independently: Binomial($n$, $1/n$). Its pmf
at $k$ is $\binom nk n^{-k}(1 - 1/n)^{n-k} \to e^{-1}/k!$. So $P(\text{absent}) \to e^{-1}$, and the
expected fraction of points present tends to $1 - e^{-1}$.

</details>

<details><summary>BS.11</summary>

$P(n(\theta - \max X_i)/\theta > t) = (1 - t/n)^n \to e^{-t}$. In the bootstrap, the maximum is
reproduced unless every draw misses the largest point: probability $1 - (1 - 1/n)^n \to 1 - 1/e$. So
the bootstrap law of $n(\hat\theta - \hat\theta^*)$ has an atom of about 0.632 at 0, but the limit
Exp(1) has no atoms.

</details>

<details><summary>BS.12</summary>

Sort the points. Removing any of the bottom $m$ leaves $x_{(m+1)}$ as the median of the remaining
$2m - 1$; removing any of the top $m$ leaves $x_{(m)}$. So the jackknife standard error is
$\sqrt{\frac{n-1}{n}\cdot n\cdot\frac14(x_{(m+1)} - x_{(m)})^2} \approx \frac{\sqrt n}{2}|x_{(m+1)} - x_{(m)}|$,
which depends on a single gap. It is inconsistent: its ratio to the true standard error converges to a
random variable, not 1 (Efron 1982).

</details>

<details><summary>BS.13</summary>

The resample mean is an average of $n$ i.i.d. draws with variance $\hat\sigma^2$: variance
$\hat\sigma^2/n$. For the jackknife, $\bar x_{(i)} = (n\bar x - x_i)/(n-1)$, so
$\bar x_{(i)} - \bar x_{(\cdot)} = -(x_i - \bar x)/(n-1)$, and
$\frac{n-1}{n}\sum_i\frac{(x_i - \bar x)^2}{(n-1)^2} = \frac{s^2}{n}$.

</details>

<details><summary>BS.14</summary>

The mean of exponential data is right-skewed, and the sample mean and standard deviation are
positively correlated. A sample that happens to lack large values has a low mean *and* a small
spread, so its interval is short and sits too far left: it misses the true mean on the high side. A
sample with a large value has a wide interval that still covers. So the misses pile up on one side,
and the total coverage falls below 95%. Both effects shrink like $n^{-1/2}$. At $n = 10$ the $t$
interval covered 91% and the percentile interval 87%; the percentile interval is also too narrow by
the factor $\sqrt{(n-1)/n}$ from the plug-in variance.

</details>

<details><summary>BS.15</summary>

In [`sims/bootstrap.py`](../sims/bootstrap.py), BCa covers 0.869 at $n = 10$ and 0.924 at $n = 40$, about
the same as the percentile interval and below the bootstrap-$t$ (0.940, 0.946). BCa corrects the
skewness of the percentile interval but not its narrowness at small $n$. The bootstrap-$t$, which
studentises each resample, handles both.

</details>
