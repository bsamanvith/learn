# Exercises — Describing data: summaries and plots

🟢 warm-up · 🟡 core · 🔴 stretch · 🟣 proof · 🔁 callback · 💻 code. Solutions at the bottom.

---

### DS.1 🟢 Shifts and scales
Data $x_1, \dots, x_n$ are converted from Celsius to Fahrenheit, $y_i = 1.8x_i + 32$. Express the mean, median, SD, IQR and MAD of the $y$'s in terms of those of the $x$'s. What happens to the correlation of temperature with another variable?

### DS.2 🟢 Response times
For the data 2, 3, 3, 4, 5, 7, 9, 30, compute the mean, median, SD, Q1, Q3, IQR and MAD, and say which points a box plot flags.

### DS.3 🟢 Which summary?
For each, say whether you'd report the mean or the median, and why: (a) household income in a city; (b) the number of tokens per document in a pretraining corpus, to budget compute; (c) the typical length of a document, for a reader; (d) heights of adults.

### DS.4 🟡 One more point
A sample of $n$ points has mean $\bar x_n$ and variance $s_n^2$. A new point $x_{n+1}$ arrives. Find $\bar x_{n+1}$ and $s_{n+1}^2$ in terms of $\bar x_n$, $s_n^2$ and $x_{n+1}$. (This is Welford's online update.)

### DS.5 🟡 The median minimises
Prove directly that if $n$ is odd, $g(c) = \sum_i |x_i - c|$ has the unique minimiser $x_{((n+1)/2)}$. What is the set of minimisers when $n$ is even?

### DS.6 🟡 MAD for a Gaussian
Show that for $X \sim N(\mu, \sigma^2)$ the population MAD is $\sigma\,\Phi^{-1}(0.75) \approx 0.674\sigma$ and the IQR is $\approx 1.349\sigma$. Hence explain the constant 1.4826.

### DS.7 🟡 How often does the box plot flag Gaussian data?
For $N(0, 1)$, find the fences $Q_3 + 1.5\,$IQR and $Q_1 - 1.5\,$IQR and the probability of landing outside them. In a sample of 1,000 Gaussian points, how many points do you expect to be flagged?

### DS.8 🟣 Cauchy–Schwarz and correlation
Prove $|r| \le 1$ without quoting Cauchy–Schwarz, by expanding $\sum_i (\tilde u_i \pm \tilde v_i)^2 \ge 0$ where $\tilde u, \tilde v$ are the standardised centred vectors. When is there equality?

### DS.9 🟡 Combining groups
Group 1 has 30 points with mean 10 and SD 2; group 2 has 10 points with mean 14 and SD 3. Find the mean and SD of all 40 points together.

### DS.10 🟣 The empirical CDF at one point
For fixed $x$, find the mean and variance of $\hat F_n(x)$, and show that $\sqrt n(\hat F_n(x) - F(x)) \to N(0, F(x)(1-F(x)))$. Where is this standard error largest?

### DS.11 🟣 When Simpson can happen
Two arms, A and B, are compared in groups $g = 1, \dots, G$ with rates $p_{A,g} > p_{B,g}$ for every $g$. Show that there exist mixes $w_A, w_B$ (probability vectors over groups) with $\sum_g w_{A,g} p_{A,g} < \sum_g w_{B,g} p_{B,g}$ if and only if $\min_g p_{A,g} < \max_g p_{B,g}$. Show that equal mixes can never reverse the comparison.

### DS.12 🔴 Restriction of range
$(X, Y)$ is bivariate normal with standard margins and correlation 0.8. Find the correlation of $X$ and $Y$ among cases with $X > 1$. (You may use $\operatorname{Var}(X \mid X > 1) \approx 0.199$.) What does this say about validating a selection test on the people it selected?

### DS.13 🔁 The mean as an expectation
Show that the sample mean and the $\frac1n$-variance are the mean and variance of the empirical distribution $\hat P_n$, a random variable taking each value $x_i$ with probability $1/n$. Which familiar property of variance gives the identity $\frac1n\sum x_i^2 - \bar x^2 = \frac1n\sum (x_i - \bar x)^2$?

### DS.14 💻 Same stats, different graphs
Write a short program that starts from any 2D dataset and repeatedly nudges one random point, keeping the move only if the means, SDs and correlation are unchanged to two decimals and the point gets closer to a target shape (say a circle). Run it on Anscombe I. (This is the Matejka–Fitzmaurice algorithm.)

---

## Solutions

<details><summary>DS.1</summary>

Mean, median: $1.8(\cdot) + 32$. SD, IQR, MAD: multiplied by 1.8 (shifts cancel in differences). Correlation with any other variable is unchanged, because $r$ is computed from standardised values and a positive affine map leaves the standardised values alone. (A negative scale would flip its sign.)

</details>

<details><summary>DS.2</summary>

Mean 7.875, median 4.5, SD 9.23, Q1 3, Q3 7.5, IQR 4.5, MAD 2 (worked in the faded example). The fences are $3 - 6.75 = -3.75$ and $7.5 + 6.75 = 14.25$, so only 30 is flagged.

</details>

<details><summary>DS.3</summary>

(a) Median: income is right-skewed, and the typical household is what readers want. (b) Mean: total compute is $n \times$ mean, so the mean is the decision-relevant number, outliers included. (c) Median. (d) Either: heights are close to symmetric, so mean and median nearly agree; the mean is more efficient.

</details>

<details><summary>DS.4</summary>

$\bar x_{n+1} = \bar x_n + (x_{n+1} - \bar x_n)/(n+1)$. For the sum of squares $M_n = (n-1)s_n^2$: $M_{n+1} = M_n + (x_{n+1} - \bar x_n)(x_{n+1} - \bar x_{n+1})$, so $s_{n+1}^2 = M_{n+1}/n$. Proof: $M_{n+1} = \sum_{i \le n+1}(x_i - \bar x_{n+1})^2$; by the decomposition in Proposition 1, $\sum_{i\le n}(x_i - \bar x_{n+1})^2 = M_n + n(\bar x_n - \bar x_{n+1})^2$, and $\bar x_n - \bar x_{n+1} = -(x_{n+1} - \bar x_n)/(n+1)$, $x_{n+1} - \bar x_{n+1} = n(x_{n+1} - \bar x_n)/(n+1)$. Adding gives $M_n + \frac{n}{(n+1)^2}d^2 + \frac{n^2}{(n+1)^2}d^2 = M_n + \frac{n}{n+1}d^2$ with $d = x_{n+1} - \bar x_n$, which equals $d \cdot \frac{n}{n+1}d$. This update is numerically stable, unlike $\sum x^2 - n\bar x^2$.

</details>

<details><summary>DS.5</summary>

Let $m = x_{((n+1)/2)}$. For $c < m$ not a data point, at least $(n+1)/2$ points are $> c$ and at most $(n-1)/2$ are $< c$, so the slope $\#\{x_i < c\} - \#\{x_i > c\} \le -1$; similarly the slope is $\ge 1$ for $c > m$. A continuous piecewise linear function with negative slope left of $m$ and positive slope right of it has its unique minimum at $m$. For even $n$ the slope is zero exactly on $(x_{(n/2)}, x_{(n/2+1)})$, so every point of $[x_{(n/2)}, x_{(n/2+1)}]$ minimises.

</details>

<details><summary>DS.6</summary>

The median of $X$ is $\mu$, and $|X - \mu|$ has median $d$ with $P(|X - \mu| \le d) = 2\Phi(d/\sigma) - 1 = \tfrac12$, so $d = \sigma\Phi^{-1}(0.75) = 0.6745\sigma$. The quartiles are $\mu \pm 0.6745\sigma$, so IQR $= 1.349\sigma$. Hence $\sigma = \mathrm{MAD}/0.6745 = 1.4826\,\mathrm{MAD}$, which makes $1.4826\,\mathrm{MAD}$ a consistent robust estimate of $\sigma$ for Gaussian data.

</details>

<details><summary>DS.7</summary>

$Q_3 = 0.6745$, IQR $= 1.349$, so the fences are $\pm(0.6745 + 2.0235) = \pm 2.698$. $P(|Z| > 2.698) = 2(1 - \Phi(2.698)) = 0.0070$. Out of 1,000 Gaussian points about 7 are flagged, though nothing is wrong with them.

</details>

<details><summary>DS.8</summary>

Let $\tilde u = u/\|u\|$, $\tilde v = v/\|v\|$, so $r = \sum_i \tilde u_i \tilde v_i$ and $\sum \tilde u_i^2 = \sum \tilde v_i^2 = 1$. Then $0 \le \sum(\tilde u_i \pm \tilde v_i)^2 = 2 \pm 2r$, so $-1 \le r \le 1$. Equality $r = 1$ needs $\tilde u = \tilde v$, i.e. $v = (\|v\|/\|u\|)u$: the points lie on a line of positive slope. $r = -1$ needs $\tilde u = -\tilde v$.

</details>

<details><summary>DS.9</summary>

Mean $(30 \cdot 10 + 10 \cdot 14)/40 = 11$. Total sum of squares about 11: within-group $29 \cdot 4 + 9 \cdot 9 = 197$, between-group $30 \cdot 1^2 + 10 \cdot 3^2 = 120$, total 317. SD $= \sqrt{317/39} = 2.85$. This "within + between" split is the start of <a href="/math/statistics/anova/">ANOVA</a>.

</details>

<details><summary>DS.10</summary>

$n\hat F_n(x) = \sum_i \mathbf 1\{X_i \le x\} \sim \mathrm{Bin}(n, F(x))$, so $\mathbb E\hat F_n(x) = F(x)$ and $\operatorname{Var}\hat F_n(x) = F(x)(1-F(x))/n$. The indicators are i.i.d. with finite variance, so the CLT gives the limit. The standard error $\sqrt{F(1-F)/n}$ is largest at the median ($F = 1/2$) and goes to 0 in the tails, although the *relative* error $\sqrt{(1-F)/(nF)}$ blows up in the left tail.

</details>

<details><summary>DS.11</summary>

The pooled rate of an arm is a convex combination of its group rates, so $\hat p_A \in [\min_g p_{A,g}, \max_g p_{A,g}]$ and $\hat p_B \in [\min_g p_{B,g}, \max_g p_{B,g}]$, and every value in these ranges is attained. A reversal is possible iff some attainable $\hat p_A$ is below some attainable $\hat p_B$, i.e. iff $\min_g p_{A,g} < \max_g p_{B,g}$. With equal mixes $w$, $\hat p_A - \hat p_B = \sum_g w_g(p_{A,g} - p_{B,g}) > 0$. In the kidney-stone data $\min p_A = 0.730 < \max p_B = 0.867$.

</details>

<details><summary>DS.12</summary>

Write $Y = 0.8X + 0.6Z$ with $Z$ independent of $X$. Given $X > 1$, $\operatorname{Cov}(X, Y) = 0.8v$ and $\operatorname{Var} Y = 0.64v + 0.36$, where $v = \operatorname{Var}(X \mid X > 1) = 0.199$. So $r = 0.8v/\sqrt{v(0.64v + 0.36)} = \sqrt{0.64v/(0.64v + 0.36)} = 0.511$. Simulated: 0.511. A test that correlates 0.8 with performance in the whole population looks much weaker among the people it admitted, because selection removed most of the variation in $X$.

</details>

<details><summary>DS.13</summary>

$\mathbb E_{\hat P_n} X = \sum_i x_i \cdot \frac1n = \bar x$ and $\operatorname{Var}_{\hat P_n} X = \sum_i \frac1n (x_i - \bar x)^2$. The identity is $\operatorname{Var} X = \mathbb E X^2 - (\mathbb E X)^2$ applied to $\hat P_n$. (In floating point, the left side can lose all precision when $\bar x$ is large relative to the spread; use DS.4.)

</details>

<details><summary>DS.14</summary>

```python
import numpy as np
rng = np.random.default_rng(0)
x = np.array([10, 8, 13, 9, 11, 14, 6, 4, 12, 7, 5], float)
y = np.array([8.04, 6.95, 7.58, 8.81, 8.33, 9.96, 7.24, 4.26, 10.84, 4.82, 5.68])
stats = lambda x, y: np.round([x.mean(), y.mean(), x.std(), y.std(), np.corrcoef(x, y)[0, 1]], 2)
target = lambda x, y: np.abs(np.hypot(x - 9, y - 7.5) - 3).sum()   # distance to a circle
s0 = stats(x, y)
for it in range(200_000):
    i = rng.integers(len(x)); nx, ny = x.copy(), y.copy()
    nx[i] += rng.normal(0, 0.05); ny[i] += rng.normal(0, 0.05)
    if (stats(nx, ny) == s0).all() and (target(nx, ny) < target(x, y) or rng.random() < 0.01):
        x, y = nx, ny
print(stats(x, y), target(x, y))
```

The summaries stay fixed to two decimals while the points arrange themselves near the circle. With only 11 points the circle is rough; Matejka and Fitzmaurice used 142 points and simulated annealing on the acceptance rule.

</details>
