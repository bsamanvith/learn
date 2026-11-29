# Exercises — Analysis of variance

🟢 warm-up · 🟡 core · 🔴 stretch · 🟣 proof · 🔁 callback · 💻 code. Solutions at the bottom.

---

### AN.1 🟢 Fill in the table
A one-way ANOVA on 5 groups of 8 has SSB = 40 and SST = 180. Complete the table and find $F$.

### AN.2 🟢 Critical values
For the plant data ($k = 3$, $N = 30$), what is the 5% critical value of $F$, and is $F = 4.85$ beyond it?

### AN.3 🟢 Two groups
Show that for two groups the ANOVA $F$ equals the square of the pooled two-sample $t$ statistic.

### AN.4 🟡 Expected mean squares
Derive $\mathbb E\,\mathrm{MSW} = \sigma^2$ and $\mathbb E\,\mathrm{MSB} = \sigma^2 + \sum n_i(\mu_i - \bar\mu)^2/(k - 1)$.

### AN.5 🟡 Codings
Fit the plant data with sum-to-zero coding ($\sum\alpha_i = 0$). What are $\hat\mu$ and $\hat\alpha_i$? Does the $F$-test change?

### AN.6 🟡 Bonferroni versus Tukey
With 6 groups, how many pairwise comparisons are there, and what per-test level does Bonferroni use for FWER 0.05? Why is
Tukey's procedure less conservative?

### AN.7 🟡 Reading an interaction
In the $2 \times 3$ example, compute the effect of moving from $B_1$ to $B_3$ at each level of $A$, and the interaction contrast
$(\mu_{13} - \mu_{11}) - (\mu_{23} - \mu_{21})$.

### AN.8 🟡 Power
Three groups of $n$ with means $0, 0, \delta$ (in units of $\sigma$). Show that the noncentrality is $\lambda = 2n\delta^2/3$, and find how many per group give
90% power at $\delta = 1$.

### AN.9 🟣 Cochran's theorem in action
Show that $(P_V - P_{V_0})$ and $(I - P_V)$ are orthogonal projections of ranks $k - 1$ and $N - k$, and deduce that SSB and SSW are independent
and, under $H_0$, $\sigma^2\chi^2$ with those degrees of freedom.

### AN.10 🟣 Scheffé and the F-test
Show that $\max_c\hat\psi_c^2/(\mathrm{MSW}\sum c_i^2/n_i)$ over contrasts equals $(k - 1)F$, and conclude that the $F$-test rejects exactly when some contrast is
Scheffé-significant.

### AN.11 🟡 Unbalanced
Construct a $2 \times 2$ table with unequal cell counts where the $A$ sum of squares fitted first differs from the $A$ sum of squares
fitted after $B$. Why does this happen?

### AN.12 🔴 Unequal variances
Simulate three groups with sizes 5, 10, 30 and sds 3, 1, 1, all with mean 0. What is the actual level of the 5% $F$-test? Repeat
with the sds reversed (1, 1, 3). Explain the direction of each error.

### AN.13 🔁 Regression view
Write the two-way model with interaction as a regression on dummies for a $2 \times 3$ design. How many columns does $X$ have, and
which nested-model comparison tests the interaction?

### AN.14 💻 Family-wise error
Simulate the family-wise error of all pairwise 5% $t$-tests among $k$ equal groups of 10 for $k = 3, 5, 10$, and compare with
Tukey's procedure.

---

## Solutions

<details><summary>AN.1</summary>

SSW $= 140$. df: between 4, within 35, total 39. MSB $= 10$, MSW $= 4$, $F = 2.5$ ($p = 0.06$).
</details>

<details><summary>AN.2</summary>

$F_{2, 27}(0.95) = 3.35$; $4.85 > 3.35$, so equal means are rejected at 5% ($p = 0.016$).
</details>

<details><summary>AN.3</summary>

With $k = 2$, $\mathrm{SSB} = \frac{n_1n_2}{N}(\bar y_1 - \bar y_2)^2$ and MSW $= s_p^2$. So $F = (\bar y_1 - \bar y_2)^2/\big(s_p^2(1/n_1 + 1/n_2)\big) = t^2$.
</details>

<details><summary>AN.4</summary>

$\mathbb E\sum_j(y_{ij} - \bar y_i)^2 = (n_i - 1)\sigma^2$; summing gives $(N - k)\sigma^2$. For SSB, write $\bar y_i = \mu_i + \bar\varepsilon_i$; then
$\mathbb E\sum n_i(\bar y_i - \bar y)^2 = \sum n_i(\mu_i - \bar\mu)^2 + \mathbb E\sum n_i(\bar\varepsilon_i - \bar\varepsilon)^2 = \sum n_i(\mu_i - \bar\mu)^2 + (k - 1)\sigma^2$.
</details>

<details><summary>AN.5</summary>

$\hat\mu = (5.032 + 4.661 + 5.526)/3 = 5.073$ and $\hat\alpha = (-0.041, -0.412, 0.453)$. The fitted values, residuals and $F$ are unchanged: only
the meaning of the coefficients changes.
</details>

<details><summary>AN.6</summary>

15 pairs, each at $0.05/15 = 0.0033$. Bonferroni ignores the positive dependence among comparisons that share groups;
Tukey uses their exact joint distribution through the range.
</details>

<details><summary>AN.7</summary>

At $A_1$: $17.09 - 9.50 = 7.59$; at $A_2$: $12.88 - 9.88 = 3.00$. The contrast is $4.59$, with standard error $\sqrt{4 \times 6.51/10} = 1.61$, so $t = 2.85$.
</details>

<details><summary>AN.8</summary>

$\bar\mu = \delta/3$, so $\sum n(\mu_i - \bar\mu)^2 = n(\delta^2/9 + \delta^2/9 + 4\delta^2/9) = 2n\delta^2/3$. Power from the noncentral $F_{2, 3n - 3}$: 0.58 at $n = 10$,
0.90 at $n = 20$.
</details>

<details><summary>AN.9</summary>

$P_V - P_{V_0}$ is the projection onto $V \ominus V_0$ (since $V_0 \subset V$), of dimension $k - 1$; $I - P_V$ projects onto $V^\perp$, of dimension $N - k$; the two
ranges are orthogonal. For $y \sim N(\mu, \sigma^2I)$, projections onto orthogonal subspaces are independent Gaussian vectors, and
$\lVert Py\rVert^2/\sigma^2 \sim \chi^2_{\operatorname{rank}P}$ when $P\mu = 0$, which holds for $I - P_V$ always and for $P_V - P_{V_0}$ under $H_0$.
</details>

<details><summary>AN.10</summary>

Substitute $d_i = c_i/\sqrt{n_i}$ and $u_i = \sqrt{n_i}(\bar y_i - \bar y)$. Since $\sum c_i = 0$, $\hat\psi = \sum c_i(\bar y_i - \bar y) = d^\top u$. By Cauchy–Schwarz,
$\hat\psi^2/\sum c_i^2/n_i = (d^\top u)^2/\lVert d\rVert^2 \le \lVert u\rVert^2 = \mathrm{SSB}$, with equality at $c_i \propto n_i(\bar y_i - \bar y)$, a valid contrast. So the maximum
over contrasts is $\mathrm{SSB}/\mathrm{MSW} = (k - 1)F$, and $(k - 1)F > (k - 1)F_{\text{crit}}$ exactly when the best contrast passes Scheffé's threshold.
</details>

<details><summary>AN.11</summary>

Example: cells $(A_1B_1, A_1B_2, A_2B_1, A_2B_2)$ with counts $(9, 1, 1, 9)$ and means $(0, 10, 0, 10)$: only $B$ matters. Fitted first, $A$
picks up the $B$ effect because $A_2$ is mostly $B_2$, giving a large SS; fitted after $B$, $A$ has SS 0. The columns for $A$ and $B$
are correlated, so their contributions overlap.
</details>

<details><summary>AN.12</summary>

With the large variance in the small group, MSW (dominated by the big groups) underestimates the variability of the small
group's mean and the level rises far above 5% (0.28 in a simulation). With the large variance in the big group, MSW is inflated
and the test becomes very conservative (0.002). Welch's ANOVA fixes both.
</details>

<details><summary>AN.13</summary>

Columns: intercept, 1 for $A_2$, 2 for $B_2$ and $B_3$, 2 for the products $A_2B_2$ and $A_2B_3$: 6 columns, one per cell. The interaction is
tested by comparing this model with the additive one (4 columns), an $F$-test on 2 and $N - 6$ df.
</details>

<details><summary>AN.14</summary>

`sims/anova.py`: any pairwise $t$ significant with probability 0.120, 0.277 and 0.609 for $k = 3, 5, 10$; Tukey 0.051, 0.051 and 0.050.
</details>
