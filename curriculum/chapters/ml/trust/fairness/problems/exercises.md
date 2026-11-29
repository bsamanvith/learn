# Exercises — Fairness in machine learning

🟢 warm-up · 🟡 core · 🔴 stretch · 🟣 proof · 🔁 callback · 💻 code. Solutions at the bottom.

---

### 1 🟢 Group metrics
In group A (1,000 people, 300 positives) a classifier selects 280, of whom 240 are positive. In group B (1,000 people, 500 positives) it selects 500, of whom 440 are positive. Compute selection rate, TPR, FPR and PPV in each group. Which criteria hold approximately?

### 2 🟢 Name the criterion
Which criterion is each? **(a)** "Of people who would repay, the same share in each group gets a loan." **(b)** "The same share of each group gets a loan." **(c)** "A predicted 20% default risk means 20% in every group."

### 3 🟢 The identity
A group has base rate 0.2, PPV 0.6 and FNR 0.25. Compute its FPR.

### 4 🟡 Reweighing
In a dataset, 60% are in group A; 40% of A and 20% of B are positive. Compute the reweighing weights $w(a, y) = P(a)P(y)/P(a, y)$ for the four cells, and check that the weighted data have $A \perp Y$.

### 5 🟡 Parity can be cheap and wrong
Construct a classifier that satisfies demographic parity exactly while being perfectly accurate on group A and no better than chance on group B.

### 6 🟡 Thresholds for equal opportunity
Two groups have the same score distribution given $Y$ but different base rates. Show that a single threshold on $P(Y = 1 \mid x)$ (the calibrated score) gives *unequal* TPRs, while a single threshold on the likelihood ratio $p(x \mid Y = 1)/p(x \mid Y = 0)$ gives equal TPR and FPR. (Hint: the calibrated score depends on the base rate.)

### 7 🟡 Separation in ROC space
Explain why the equalised-odds rules achievable by post-processing a score correspond to points in the intersection of the groups' ROC regions (the areas under their ROC curves, including randomised mixtures). Which point does the accuracy-optimal rule pick?

### 8 🟣 Contraction
Prove part (a) of the proposition: if $Y \perp A \mid R$ and $R \perp A$, then $Y \perp A$. Work with discrete variables.

### 9 🟣 Chouldechova's identity
Prove the identity from the definitions of TPR, FPR and PPV.

### 10 🟣 KMR
Reproduce the proof of the Kleinberg–Mullainathan–Raghavan theorem, and draw the two lines $(1 - p_t)x + p_ty = p_t$ for $p_1 = 0.3$ and $p_2 = 0.5$.

### 11 🔴 Approximate impossibility
In the KMR setting, suppose the negative-class averages differ by at most $\varepsilon$ and the positive-class averages are equal. Show that $|x_1 - x_2| \le \varepsilon$ forces $1 - y \le \varepsilon\frac{(1 - p_1)(1 - p_2)}{|p_1 - p_2|}$ (up to the exact constant). Interpret.

### 12 🔴 A feedback loop
A lender gives loans only to applicants with predicted repayment probability above 0.7, observes repayment only for them, and retrains on those outcomes. Explain how a group whose scores start too low can stay underestimated forever. What kind of data collection would break the loop?

### 13 🔁 Base rates
In [evaluating classifiers](/ml/classical/evaluating-classifiers/) you saw that PPV depends on the base rate at fixed TPR and FPR. Use that to explain, without the identity, why equal TPR and FPR across groups with different base rates give unequal PPV.

### 14 💻 Post-processing
In `code/fairness.py`, give group B a *less* informative score (separation 0.8 instead of 1.2), so the groups' ROC curves differ. Find the equal-opportunity thresholds at TPR 0.8. Are the FPRs still equal? What would a randomised rule have to do to achieve full equalised odds?

---

## Solutions

<details><summary>1</summary>

A: selection 0.28, TPR $240/300 = 0.80$, FPR $40/700 = 0.057$, PPV $240/280 = 0.857$. B: selection 0.50, TPR $440/500 = 0.88$, FPR $60/500 = 0.12$, PPV $0.88$. PPV is close (sufficiency approximately); TPR and FPR differ (separation fails); selection differs (independence fails).
</details>

<details><summary>2</summary>

**(a)** Equal opportunity (equal TPR). **(b)** Demographic parity. **(c)** Calibration within groups (sufficiency).
</details>

<details><summary>3</summary>

$\frac{0.2}{0.8}\cdot\frac{0.4}{0.6}\cdot0.75 = 0.25 \times 0.667 \times 0.75 = 0.125$.
</details>

<details><summary>4</summary>

$P(A) = 0.6$, $P(B) = 0.4$, $P(Y = 1) = 0.6 \times 0.4 + 0.4 \times 0.2 = 0.32$. Joint: $(A, 1) = 0.24$, $(A, 0) = 0.36$, $(B, 1) = 0.08$, $(B, 0) = 0.32$. Weights: $(A, 1)$: $0.6 \times 0.32/0.24 = 0.8$; $(A, 0)$: $0.6 \times 0.68/0.36 = 1.133$; $(B, 1)$: $0.4 \times 0.32/0.08 = 1.6$; $(B, 0)$: $0.4 \times 0.68/0.32 = 0.85$. Weighted joint = $P(a)P(y)$ in each cell, so $A \perp Y$.
</details>

<details><summary>5</summary>

Suppose group A has base rate 0.4. In A predict $\hat Y = Y$ (selection 0.4, perfect). In B predict $\hat Y = 1$ for a uniformly random 40% of people, ignoring their features. Selection rates match exactly; B's predictions are pure chance.
</details>

<details><summary>6</summary>

With likelihood ratio $\Lambda(x)$, the calibrated score in a group with base rate $p$ is $\frac{p\Lambda}{p\Lambda + 1 - p}$, an increasing function of $\Lambda$ that depends on $p$. A threshold $t$ on the score is a threshold $\Lambda \ge \frac{t(1 - p)}{p(1 - t)}$, which is lower for the group with higher $p$, so that group gets higher TPR and FPR. A threshold on $\Lambda$ itself is the same cut in $x$-space for both groups, and since $p(x \mid Y)$ is the same, TPR and FPR match. This is the code's example: equal TPR needed thresholds 0.50 and 0.70 on the score.
</details>

<details><summary>7</summary>

A (possibly randomised) rule for group $a$ achieves some (FPR, TPR) pair; with thresholds and randomisation, the achievable pairs are exactly the convex region under that group's ROC curve (above the diagonal). Equalised odds requires the same pair in both groups, so it must lie in the intersection of the regions. Accuracy is linear in (FPR, TPR) within each group, so the optimum over the convex intersection is at a vertex, found by a linear program (Hardt et al., 2016).
</details>

<details><summary>8</summary>

$P(Y = y, A = a) = \sum_rP(Y = y \mid R = r, A = a)P(R = r \mid A = a)P(A = a) = \sum_rP(Y = y \mid R = r)P(R = r)P(A = a)$, using sufficiency in the first factor and independence in the second. The sum is $P(Y = y)$, so $P(Y = y, A = a) = P(Y = y)P(A = a)$.
</details>

<details><summary>9</summary>

As fractions of the group: TP $= p\,\mathrm{TPR}$, FP $= (1 - p)\mathrm{FPR}$. $\mathrm{PPV} = \frac{\mathrm{TP}}{\mathrm{TP} + \mathrm{FP}}$ gives $\mathrm{FP} = \mathrm{TP}\frac{1 - \mathrm{PPV}}{\mathrm{PPV}}$, i.e. $(1 - p)\mathrm{FPR} = p\,\mathrm{TPR}\frac{1 - \mathrm{PPV}}{\mathrm{PPV}}$. Divide by $1 - p$ and write TPR $= 1 - $ FNR.
</details>

<details><summary>10</summary>

See the rigour section. The lines are $y = 1 - \frac{1 - p}{p}x$: for $p = 0.3$, $y = 1 - 2.33x$; for $p = 0.5$, $y = 1 - x$. Both pass through $(0, 1)$, and nowhere else do they meet.
</details>

<details><summary>11</summary>

From $(1 - p_t)x_t = p_t(1 - y)$ we get $x_t = \frac{p_t}{1 - p_t}(1 - y)$. Then $|x_1 - x_2| = (1 - y)\Bigl|\frac{p_1}{1 - p_1} - \frac{p_2}{1 - p_2}\Bigr| = (1 - y)\frac{|p_1 - p_2|}{(1 - p_1)(1 - p_2)}$. If this is at most $\varepsilon$ then $1 - y \le \varepsilon\frac{(1 - p_1)(1 - p_2)}{|p_1 - p_2|}$. So near-balance with different base rates forces the positives' average score near 1: the score must be nearly perfect on positives. The closer the base rates, the weaker the constraint.
</details>

<details><summary>12</summary>

If the group's scores start below 0.7, few of its members get loans, so few repayment outcomes are observed for it. The retrained model sees little evidence against its pessimism (and the few observed are the highest-scoring members), so the estimate never corrects. This is selective labels: outcomes are observed only for the selected. Breaking the loop needs exploration: approve a random sample below the threshold (like a bandit), or use outside data, to observe what would have happened.
</details>

<details><summary>13</summary>

$\mathrm{PPV} = \frac{p\,\mathrm{TPR}}{p\,\mathrm{TPR} + (1 - p)\mathrm{FPR}}$. With TPR and FPR fixed, this is increasing in $p$, so the group with the higher base rate gets the higher PPV.
</details>

<details><summary>14</summary>

With different ROC curves, equal TPR no longer gives equal FPR: the less informative group needs a lower threshold to reach TPR 0.8 and pays with a higher FPR. Full equalised odds needs a point both groups can reach; the better-informed group must be pushed onto a worse (FPR, TPR) point, by randomising between two thresholds, which deliberately throws away some of its accuracy.
</details>
