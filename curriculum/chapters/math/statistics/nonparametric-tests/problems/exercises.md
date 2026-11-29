# Exercises — Nonparametric and permutation tests

🟢 warm-up · 🟡 core · 🔴 stretch · 🟣 proof · 🔁 callback · 💻 code. Solutions at the bottom.

---

### NP.1 🟢 Tea again
In the lady-tasting-tea design (8 cups, 4 milk-first), find the null distribution of the number of
milk-first cups she identifies correctly. What is the $p$-value if she gets 3 right?

### NP.2 🟢 Counting relabellings
How many relabellings are there for groups of sizes 10 and 10? Of 5 and 20? What is the smallest possible
one-sided exact $p$-value in each case?

### NP.3 🟢 Signed ranks
Compute $W^+$ and the exact one-sided $p$-value for the differences $1.8, -0.4, 2.6, 0.9, 3.1, -1.2, 1.5, 2.2$.

### NP.4 🟡 Mann–Whitney by hand
For $x = (3.1, 4.7, 5.2)$ and $y = (1.9, 2.8, 3.5, 4.1)$, compute $U$, list its exact null distribution's upper tail,
and find the one-sided $p$-value.

### NP.5 🟡 $U$ and the probability of superiority
Show that $\mathbb E[U]/(n_1n_2) = P(X > Y)$ in general, and compute it when $X \sim N(\delta, 1)$ and
$Y \sim N(0, 1)$ for $\delta = 0.5$ and $1$.

### NP.6 🟡 A fair die?
120 rolls give counts $14, 27, 22, 16, 18, 23$ for faces 1 to 6. Compute $X^2$ and its $p$-value.

### NP.7 🟡 A 2×2 table
Treated: 12 of 15 recovered. Control: 5 of 15. Compute the expected counts, $X^2$, and the hypergeometric
probability of the observed table given the margins.

### NP.8 🟡 Same mean, different spread
Two groups have equal means and medians but standard deviations 1 and 4. Explain why a permutation test of
the difference in means does not have exact level 5%, and what would help.

### NP.9 🟣 Exactness
Prove that the Monte Carlo permutation $p$-value $(1 + \#\{T^*_b \ge T\})/(B + 1)$ satisfies
$P(p \le \alpha) \le \alpha$ under the null.

### NP.10 🟣 Variance of $U$
Derive $\operatorname{Var}U = n_1n_2(n_1 + n_2 + 1)/12$ under the null.

### NP.11 🟣 KS is distribution-free
Show that for continuous $F_0$, $\sup_x\lvert F_n(x) - F_0(x)\rvert$ has the same distribution as the KS statistic of
a uniform sample.

### NP.12 🔴 The efficiency of the Wilcoxon test
Using $\mathrm{ARE} = 12\sigma^2(\int f^2)^2$, compute it for the normal, the uniform, the Laplace and the
logistic distributions.

### NP.13 🔁 Bootstrap or permutation?
A colleague wants a $p$-value for "the two groups have the same mean" and a 95% interval for the
difference. Which resampling method fits which task, and why?

### NP.14 💻 Power study
Simulate two groups of 15 with a shift of 1 under normal, 10%-contaminated (sd 5) and $t_2$ data. Compare the
power of the $t$-test, Mann–Whitney and a permutation test of the difference in means. How many permutations
do you need for the Monte Carlo error to be negligible?

---

## Solutions

<details><summary>NP.1</summary>

The number right $K$ is hypergeometric: $P(K = k) = \binom4k\binom4{4-k}/70$, i.e. $1, 16, 36, 16, 1$ out of 70
for $k = 0, \dots, 4$. $P(K \ge 3) = 17/70 = 0.24$: three right is not evidence.
</details>

<details><summary>NP.2</summary>

$\binom{20}{10} = 184{,}756$, smallest $p = 1/184{,}756 \approx 5 \times 10^{-6}$. $\binom{25}{5} = 53{,}130$,
smallest $p \approx 1.9 \times 10^{-5}$.
</details>

<details><summary>NP.3</summary>

Ranks of $\lvert d\rvert$: $5, 1, 7, 2, 8, 3, 4, 6$. $W^+ = 36 - 1 - 3 = 32$. Seven of the 256 sign patterns give
$W^+ \ge 32$ (the all-positive one, the four that negate rank 1, 2, 3 or 4, and those that negate ranks
$\{1, 2\}$ or $\{1, 3\}$), so $p = 7/256 = 0.027$.
</details>

<details><summary>NP.4</summary>

Pairs with $x > y$: $3.1$ beats $1.9, 2.8$ (2); $4.7$ beats all 4; $5.2$ beats all 4: $U = 10$ of 12.
There are $\binom73 = 35$ subsets. $U = 12$ has 1 subset, $U = 11$ has 1, $U = 10$ has 2, so
$P(U \ge 10) = 4/35 = 0.114$.
</details>

<details><summary>NP.5</summary>

$\mathbb EU = \sum_{i,j}P(X_i > Y_j) = n_1n_2P(X > Y)$. For normals, $X - Y \sim N(\delta, 2)$, so
$P(X > Y) = \Phi(\delta/\sqrt2)$: $0.638$ for $\delta = 0.5$ and $0.760$ for $\delta = 1$.
</details>

<details><summary>NP.6</summary>

Expected 20 each. $X^2 = (36 + 49 + 4 + 16 + 4 + 9)/20 = 5.9$ on 5 degrees of freedom, $p = 0.32$: no evidence
against fairness.
</details>

<details><summary>NP.7</summary>

Margins: 15, 15; 17 recovered, 13 not. Expected $8.5, 6.5$ in each row. $X^2 = 2 \times 3.5^2(1/8.5 + 1/6.5)
= 6.65$. $P(a = 12) = \binom{15}{12}\binom{15}{5}/\binom{30}{17} = 455 \times 3003/119{,}759{,}850 = 0.0114$.
</details>

<details><summary>NP.8</summary>

The null "equal means" doesn't make the observations exchangeable: a value from the sd-4 group is more
likely to be extreme, so relabelling changes the distribution, and with unequal group sizes the level can
be far from 5%. Permuting a studentised statistic (Welch's $t$) is asymptotically valid; otherwise use a
bootstrap or Welch's test.
</details>

<details><summary>NP.9</summary>

Under the null, $T, T^*_1, \dots, T^*_B$ are exchangeable, so the rank of $T$ among them (ties broken against
us) is uniform on $\{1, \dots, B + 1\}$. $p \le \alpha$ requires $T$ to be among the top $\lfloor\alpha(B+1)\rfloor$,
which has probability $\lfloor\alpha(B+1)\rfloor/(B+1) \le \alpha$.
</details>

<details><summary>NP.10</summary>

With $I_{ij} = \mathbb 1\{x_i > y_j\}$: $\operatorname{Var}I_{ij} = 1/4$. Pairs sharing $x_i$:
$P(x_i > y_j, x_i > y_k) = 1/3$, covariance $1/12$; there are $n_1n_2(n_2 - 1)$ ordered such pairs. Pairs
sharing $y_j$: also $1/12$, $n_2n_1(n_1 - 1)$ of them. Disjoint pairs are independent. Total:
$n_1n_2/4 + n_1n_2(n_1 + n_2 - 2)/12 = n_1n_2(n_1 + n_2 + 1)/12$.
</details>

<details><summary>NP.11</summary>

Let $U_i = F_0(X_i)$, uniform. Since $F_0$ is continuous and nondecreasing, $X_i \le x \iff U_i \le F_0(x)$ (up to
null events), so $F_n(x) = G_n(F_0(x))$ with $G_n$ the empirical CDF of the $U_i$. Then
$\sup_x\lvert G_n(F_0(x)) - F_0(x)\rvert = \sup_{u \in (0,1)}\lvert G_n(u) - u\rvert$, since $F_0$ takes every value in $(0, 1)$.
</details>

<details><summary>NP.12</summary>

Normal: $3/\pi = 0.955$. Uniform on $[0, 1]$: $\sigma^2 = 1/12$, $\int f^2 = 1$: ARE $= 1$. Laplace
($f = \frac12e^{-\lvert x\rvert}$): $\sigma^2 = 2$, $\int f^2 = 1/4$: $12 \times 2/16 = 1.5$. Logistic: $\sigma^2 = \pi^2/3$,
$\int f^2 = 1/6$: $12(\pi^2/3)/36 = \pi^2/9 = 1.097$.
</details>

<details><summary>NP.13</summary>

A permutation test answers the testing question, building the null distribution by relabelling. It is
exact under exchangeability. The bootstrap answers the interval question, resampling within each group to
mimic sampling variability. Neither is right for the other job: permutation draws are made under the null,
so their spread is not the sampling variability of the observed difference.
</details>

<details><summary>NP.14</summary>

From `sims/nonparametric_tests.py`: normal $0.75$ ($t$), $0.71$ (MW), $0.74$ (permutation); contaminated
$0.41, 0.58, 0.42$; $t_2$: $0.28, 0.42$. The permutation test of means tracks the $t$-test, since it uses the same
statistic; what helps under heavy tails is a robust statistic, such as ranks. The Monte Carlo SE at
$p = 0.05$ is $\sqrt{0.05 \times 0.95/B}$: 0.007 at $B = 999$, 0.002 at $B = 9999$.
</details>
