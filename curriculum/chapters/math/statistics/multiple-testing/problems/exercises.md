# Exercises — Multiple testing and false discovery rates

🟢 warm-up · 🟡 core · 🔴 stretch · 🟣 proof · 🔁 callback · 💻 code. Solutions at the bottom.

---

### MT.1 🟢 Counting false positives
A lab runs 200 independent tests, all of true nulls, at $\alpha = 0.01$. Find the expected number of
false positives, the probability of none, and the Bonferroni per-test level that makes the FWER 0.05.

### MT.2 🟢 Šidák
For $m$ independent tests, find the exact per-test level $a$ with $1 - (1 - a)^m = \alpha$. Compare it with
$\alpha/m$ for $m = 20$, $\alpha = 0.05$, and show $a \ge \alpha/m$ always.

### MT.3 🟡 Running the procedures
For $p$-values $0.003, 0.006, 0.011, 0.021, 0.044, 0.09, 0.31, 0.62$, find the rejections of Bonferroni,
Holm (both at 0.05) and BH (at $q = 0.05$ and $q = 0.1$). Give the BH adjusted $p$-values.

### MT.4 🟡 BH is not monotone in the obvious way
Give a set of $p$-values for which BH at $q = 0.05$ rejects a hypothesis with $p = 0.04$, and another set
in which it doesn't reject $p = 0.01$.

### MT.5 🟡 When everything is null
Show that if all $m$ hypotheses are null, BH at level $q$ has FWER exactly $q$ under independence. Why does
the simulation find only 3.5% when the test statistics are equicorrelated with $\rho = 0.8$?

### MT.6 🟡 Power of Bonferroni
A one-sided $z$-test of an effect with mean $\mu$ has power $\bar\Phi(z_{\alpha/m} - \mu)$ under Bonferroni.
For $\mu = 3$, compute the power for $m = 1, 10, 100, 1000, 10^6$.

### MT.7 🟡 Prior odds
In a field where 1 in 20 tested hypotheses is true, tests have power 0.5 at $\alpha = 0.05$. What fraction of
significant results are false? What power would bring it below 20%? Is that possible?

### MT.8 🟣 Holm controls the FWER
Prove that Holm's procedure controls the FWER at $\alpha$ under arbitrary dependence.

### MT.9 🟣 The BH proof
Fill in the step used in the proof: if $p_i \le qk/m$, then BH rejects $H_i$ with $R = k$ if and only if BH
applied with $p_i$ replaced by 0 makes exactly $k$ rejections.

### MT.10 🟣 FDR ≤ FWER
Prove $\mathrm{FDR} \le \mathrm{FWER}$ for any procedure, with equality when all nulls are true.

### MT.11 🟣 Optional stopping fails
Let $S_n$ be a simple symmetric random walk. Use the law of the iterated logarithm to show that the test
"reject if $|S_n|/\sqrt n > 1.96$ for some $n \le N$" has false-positive rate tending to 1 as $N \to \infty$.

### MT.12 🔴 Benjamini–Yekutieli
Show that $c_m = \sum_{i=1}^m 1/i$ makes BH at level $q/c_m$ valid under any dependence. (Hint: write
$\mathbb 1\{p_i \le qk/(mc_m)\}$ as a sum over the bins $((j-1)q/(mc_m), jq/(mc_m)]$ and bound
$\sum_k\frac1kP(\cdot)$ term by term.)

### MT.13 🔁 Empirical Bayes
In the two-group model, $p$-values are null with probability $\pi_0$ (uniform) and otherwise from a
density $f_1$. Show $P(\text{null} \mid p \le t) = \pi_0t/F(t)$ where $F$ is the mixture CDF, and explain
why BH replaces $\pi_0$ by 1 and $F$ by the empirical CDF.

### MT.14 💻 Storey's method
Implement BH and Storey's adaptive BH, $\hat\pi_0 = \#\{p_i > 1/2\}/(m/2)$ then BH at $q/\hat\pi_0$. On the
hook's screen ($m = 1000$, 100 effects of mean 3, $q = 0.1$) and on a screen with 500 effects, compare
discoveries and FDR over 400 replications.

---

## Solutions

<details><summary>MT.1</summary>

$\mathbb EV = 200 \times 0.01 = 2$. $P(V = 0) = 0.99^{200} = 0.134$. Bonferroni level $0.05/200 = 0.00025$.
</details>

<details><summary>MT.2</summary>

$a = 1 - (1 - \alpha)^{1/m}$; for $m = 20$, $a = 0.002561$ against $0.0025$. By Bernoulli's inequality
$(1 - \alpha/m)^m \ge 1 - \alpha$, so $1 - (1-\alpha)^{1/m} \ge \alpha/m$.
</details>

<details><summary>MT.3</summary>

Bonferroni ($0.00625$): 2. Holm thresholds $0.00625, 0.00714, 0.00833, 0.01, \dots$: $0.003$ ✓, $0.006$ ✓,
$0.011 > 0.00833$, stop: 2. BH $q = 0.05$, line $0.00625i$: $p_{(3)} = 0.011 \le 0.01875$,
$p_{(4)} = 0.021 \le 0.025$, $p_{(5)} = 0.044 > 0.03125$, later none: 4. BH $q = 0.1$, line $0.0125i$:
$p_{(5)} = 0.044 \le 0.0625$, $p_{(6)} = 0.09 > 0.075$: 5. Adjusted: $mp_{(i)}/i = 0.024, 0.024, 0.0293,
0.042, 0.0704, 0.12, 0.354, 0.62$, then running minima from the right: $0.024, 0.024, 0.0293, 0.042, 0.0704,
0.12, 0.354, 0.62$.
</details>

<details><summary>MT.4</summary>

Rejecting 0.04: twenty $p$-values all equal to 0.04 (each $\le 0.05 \cdot 20/20$). Not rejecting 0.01: one
$p$-value of 0.01 among 100 others all equal to 0.9 ($m = 101$; $0.01 > 0.05/101$).
</details>

<details><summary>MT.5</summary>

All null means $V = R$, so $\mathrm{FDR} = P(R \ge 1) = \mathrm{FWER}$, and the theorem gives $m_0q/m = q$.
Under strong positive correlation the $p$-values move together: most datasets have no small $p$-values at
all, and a few have many. The FDR bound still holds (BH is valid under positive dependence) but is now
conservative, so $P(R \ge 1)$ falls below $q$.
</details>

<details><summary>MT.6</summary>

One-sided $z_{\alpha/m}$: $1.645, 2.576, 3.291, 3.891, 5.327$; power $\bar\Phi(z - 3)$: $0.91, 0.66, 0.39,
0.19, 0.010$. The threshold grows only like $\sqrt{2\ln m}$, but for a fixed effect that is enough to take
the power from 91% to 1%.
</details>

<details><summary>MT.7</summary>

$R = 1/19$; PPV $= 0.5/19/(0.5/19 + 0.05) = 0.345$, so 65.5% of significant results are false. For PPV
$\ge 0.8$ we need $(1-\beta)/19 \ge 0.2$, i.e. power $\ge 3.8$: impossible. At $\alpha = 0.05$ this field can't
get its false fraction below $0.05/(0.05 + 1/19) = 48.7\%$ even with perfect power; it needs a smaller
$\alpha$ or better hypotheses.
</details>

<details><summary>MT.8</summary>

As in section 7: the first true null rejected, $H_{(j)}$, has $m - j + 1 \ge m_0$, so its $p$-value is at most
$\alpha/m_0$. Hence a false rejection implies $\min_{i \in I_0}p_i \le \alpha/m_0$, which by the union bound has
probability at most $m_0 \cdot \alpha/m_0 = \alpha$.
</details>

<details><summary>MT.9</summary>

BH rejects $k$ hypotheses iff $p_{(k)} \le qk/m$ and $p_{(j)} > qj/m$ for all $j > k$. Suppose $p_i \le qk/m$.
If BH with $p_i$ makes $R = k$ rejections, $p_i$ is among the $k$ smallest (it is at most $qk/m$ and nothing
beyond rank $k$ is below its line), so lowering it to 0 keeps the $k$-th order statistic at most $qk/m$ and
doesn't change any order statistic beyond rank $k$: $R^{(i)} = k$. Conversely, if $R^{(i)} = k$, restoring
$p_i \le qk/m$ keeps at least $k$ values at most $qk/m$ and changes nothing beyond rank $k$, so $R = k$ and
$H_i$ is rejected.
</details>

<details><summary>MT.10</summary>

If $V = 0$, $V/\max(R,1) = 0 = \mathbb 1\{V \ge 1\}$; if $V \ge 1$, $V/R \le 1$. Take expectations. When all
nulls are true $V = R$ and $V/\max(R, 1) = \mathbb 1\{R \ge 1\} = \mathbb 1\{V \ge 1\}$.
</details>

<details><summary>MT.11</summary>

The LIL says $\limsup_n S_n/\sqrt{2n\log\log n} = 1$ almost surely, so $S_n/\sqrt n > 1.96$ for infinitely many
$n$ almost surely. Hence $P(\exists n \le N : |S_n|/\sqrt n > 1.96) \to 1$.
</details>

<details><summary>MT.12</summary>

Let $c = q/(mc_m)$ and $A_{ij} = \{p_i \in ((j-1)c, jc]\}$. Then
$\mathbb E[\mathbb 1\{H_i \text{ rej}\}/R] = \sum_k\frac1k\sum_{j \le k}P(A_{ij}, R = k) \le \sum_j\frac1j\sum_{k \ge j}P(A_{ij}, R=k) \le \sum_j\frac1jP(A_{ij})$,
since $1/k \le 1/j$ for $k \ge j$. Each $P(A_{ij}) \le c$ and there are $m$ bins, so the bound is
$c\sum_{j=1}^m 1/j = q/m$. Summing over nulls: $\mathrm{FDR} \le m_0q/m$.
</details>

<details><summary>MT.13</summary>

$P(\text{null}, p \le t) = \pi_0t$ and $P(p \le t) = F(t)$; divide. BH uses $\pi_0 \le 1$ (conservative) and
estimates $F(t)$ by $R(t)/m$, giving $mt/R(t)$.
</details>

<details><summary>MT.14</summary>

With 100 effects $\hat\pi_0 \approx 0.92$, so adaptive BH runs at about $q = 0.109$: 70.7 discoveries
against 67.8, FDR 0.098 against 0.088. With 500 effects $\pi_0 = 0.5$; plain BH has FDR 0.049, half its
target, and finds 441. Storey's version runs near $q = 0.2$, restores an FDR of 0.097 and finds 506. (Our
run: seeds 1000–1399, `sims/multiple_testing.py`.)
</details>
