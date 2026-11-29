# Exercises — Causal inference basics

🟢 warm-up · 🟡 core · 🔴 stretch · 🟣 proof · 🔁 callback · 💻 simulate. Solutions at the bottom.

---

### CA.1 🟢 A table of potential outcomes
Four units have $(Y(0), Y(1)) = (5, 7), (3, 4), (8, 8), (2, 6)$. Find the ATE. If units 1 and 3 are treated
and 2 and 4 are not, what does the naive difference of observed means give, and why is it so far off?

### CA.2 🟢 Name the structure
In each graph, say whether $X$ and $Y$ are associated marginally and given $M$: (a) $X \to M \to Y$;
(b) $X \leftarrow M \to Y$; (c) $X \to M \leftarrow Y$.

### CA.3 🟢 Choose the adjustment set
The graph has $Z \to X$, $Z \to Y$, $X \to M \to Y$, $X \to Y$ and $X \to C \leftarrow Y$. Which of $\emptyset$, $\{Z\}$,
$\{Z, M\}$, $\{Z, C\}$ satisfy the backdoor criterion for the total effect of $X$ on $Y$?

### CA.4 🟡 Do versus see
Binary $Z$ with $P(Z = 1) = 0.4$ is the only confounder. $P(X = 1 \mid Z = 0) = 0.2$ and $P(X = 1 \mid Z = 1) = 0.9$.
$P(Y = 1 \mid X, Z)$ is 0.4, 0.5, 0.7, 0.8 for $(X, Z) = (0, 0), (1, 0), (0, 1), (1, 1)$. Compute
$P(Y = 1 \mid \mathrm{do}(X = x))$ and $P(Y = 1 \mid X = x)$ for $x = 0, 1$, and the two "effects".

### CA.5 🟡 Selection bias in numbers
In a job-training programme, the participants would have earned 30 (thousand) without training and earn
34 with it. Non-participants would have earned 38 without training. Find the naive difference, the ATT
and the selection bias. Does the programme help its participants?

### CA.6 🟡 IPW by hand
Six units with $(Z, X, Y)$: $(0, 1, 3), (0, 0, 1), (0, 0, 2), (1, 1, 6), (1, 1, 5), (1, 0, 4)$. Estimate the
propensity in each stratum, then compute the IPW and the stratified (standardised) estimates of the ATE.

### CA.7 🟡 M-bias
In the graph $X \leftarrow U_1 \to C \leftarrow U_2 \to Y$ with $X \to Y$ and $U_1, U_2$ unobserved, $C$ is a
pre-treatment covariate. Is the unadjusted comparison biased? Is the comparison adjusted for $C$?

### CA.8 🟡 Berkson's hospital
Two diseases occur independently, each in 10% of people. People with at least one are hospitalised.
Among hospital patients, find $P(B)$, $P(B \mid A)$ and $P(B \mid \text{not }A)$. What would a researcher
studying only hospital records conclude?

### CA.9 🟣 Randomisation
Prove the decomposition naive difference = ATT + selection bias, and prove that under
$X \perp (Y(0), Y(1))$ the naive difference equals the ATE.

### CA.10 🟣 Inverse-probability weighting
Prove $\mathbb E[XY/e(Z)] = \mathbb E[Y(1)]$ under consistency, conditional ignorability and positivity. Show that the
same weights make the weighted treated group have the population distribution of $Z$.

### CA.11 🟣 Explaining away, exactly
Let $X, Y$ be independent $N(0, 1)$ and $C = X + Y + \varepsilon$ with $\varepsilon \sim N(0, \sigma^2)$ independent. Compute
$\operatorname{Corr}(X, Y \mid C)$. What happens as $\sigma \to 0$ and as $\sigma \to \infty$?

### CA.12 🔴 Omitted-variable bias
Let $Y = \tau X + \beta Z + \varepsilon$ and $X = \gamma Z + \eta$ with $Z, \eta, \varepsilon$ independent, mean 0, and
$\operatorname{Var}Z = \operatorname{Var}\eta = 1$. Find the population slope of the regression of $Y$ on $X$ alone, and compare it
with $\tau$. When does the sign flip?

### CA.13 🔴 Sensitivity: the E-value
An observational study finds a risk ratio of 2 for an exposure. Compute the E-value $RR + \sqrt{RR(RR - 1)}$
and explain what it means. What is it for $RR = 9$, the smoking–lung cancer ratio Cornfield faced?

### CA.14 🔁 Two coins and a collider
Two fair coins are tossed independently. Given that at least one shows heads, find the probability that the
second shows heads, and the same probability given also that the first shows heads. Draw the graph and name
the collider.

### CA.15 💻 When regression adjustment fails
Simulate $Z \sim N(0, 1)$, $P(X = 1 \mid Z) = \sigma(1.5Z)$ and $Y = 2X + e^Z + \varepsilon$. Compare the naive difference,
linear regression of $Y$ on $X$ and $Z$, and IPW with the true propensity. Which are biased, and why?

---

## Solutions

<details><summary>CA.1</summary>

Effects $2, 1, 0, 4$, so ATE $= 1.75$. Observed: treated $Y(1)$ of units 1 and 3 is $7, 8$ (mean 7.5); controls'
$Y(0)$ of units 2 and 4 is $3, 2$ (mean 2.5). Naive difference 5.0. The treated units happen to have high
$Y(0)$ (5 and 8, mean 6.5) and the controls low $Y(0)$ (mean 2.5): a selection bias of 4.0 on top of an ATT
of 1.0.

</details>

<details><summary>CA.2</summary>

(a) Chain: associated marginally, independent given $M$. (b) Fork: associated marginally, independent
given $M$. (c) Collider: independent marginally, associated given $M$.

</details>

<details><summary>CA.3</summary>

The only backdoor path is $X \leftarrow Z \to Y$. $\emptyset$ fails (leaves it open). $\{Z\}$ works. $\{Z, M\}$ fails ($M$ is a
descendant of $X$, a mediator). $\{Z, C\}$ fails ($C$ is a descendant of $X$ and a collider; conditioning on it
opens $X \to C \leftarrow Y$).

</details>

<details><summary>CA.4</summary>

$P(Y = 1 \mid \mathrm{do}(1)) = 0.5(0.6) + 0.8(0.4) = 0.62$ and $P(Y = 1 \mid \mathrm{do}(0)) = 0.4(0.6) + 0.7(0.4) = 0.52$: effect
0.10. Observationally $P(X = 1) = 0.48$, $P(Z = 1 \mid X = 1) = 0.36/0.48 = 0.75$ and
$P(Z = 1 \mid X = 0) = 0.04/0.52 = 0.077$, so $P(Y = 1 \mid X = 1) = 0.5(0.25) + 0.8(0.75) = 0.725$ and
$P(Y = 1 \mid X = 0) = 0.4(0.923) + 0.7(0.077) = 0.423$: an apparent effect of 0.30, three times too big.

</details>

<details><summary>CA.5</summary>

Naive: $34 - 38 = -4$. ATT: $34 - 30 = +4$. Selection bias: $30 - 38 = -8$. The programme raises participants'
earnings by 4; it looks harmful only because it enrolled people with worse prospects.

</details>

<details><summary>CA.6</summary>

$e(0) = 1/3$, $e(1) = 2/3$. IPW: $\mathbb E[Y(1)] \approx \frac16\big(3 \cdot 3 + 6 \cdot \frac32 + 5 \cdot \frac32\big) = \frac16(9 + 16.5) = 4.25$ and
$\mathbb E[Y(0)] \approx \frac16\big(1 \cdot \frac32 + 2 \cdot \frac32 + 4 \cdot 3\big) = \frac16(4.5 + 12) = 2.75$: ATE 1.5. Stratified: in $Z = 0$,
$3 - 1.5 = 1.5$; in $Z = 1$, $5.5 - 4 = 1.5$; each stratum has weight $\frac12$, so ATE 1.5. The two agree, as they
must when the propensity is estimated by stratum frequencies.

</details>

<details><summary>CA.7</summary>

Unadjusted: the only non-causal path $X \leftarrow U_1 \to C \leftarrow U_2 \to Y$ is blocked at the collider $C$, so
there is no bias. Adjusting for $C$ opens it and creates bias. A pre-treatment variable is not automatically
safe to adjust for, though in practice M-bias is usually small.

</details>

<details><summary>CA.8</summary>

$P(\text{hospital}) = 1 - 0.9^2 = 0.19$. $P(B \mid H) = 0.1/0.19 = 0.53$. $P(B \mid A, H) = 0.1$ (given $A$ the patient is
hospitalised anyway). $P(B \mid \text{not }A, H) = 1$ (a patient without $A$ must have $B$). A researcher would find
the diseases strongly negatively associated, even concluding that $A$ protects against $B$. This is Berkson's
original 1946 point.

</details>

<details><summary>CA.9</summary>

By consistency, $\mathbb E[Y \mid X = 1] = \mathbb E[Y(1) \mid X = 1]$ and $\mathbb E[Y \mid X = 0] = \mathbb E[Y(0) \mid X = 0]$. Add and subtract
$\mathbb E[Y(0) \mid X = 1]$. Under independence, $\mathbb E[Y(x) \mid X = x'] = \mathbb E[Y(x)]$ for all $x, x'$, so the selection
bias is 0 and the ATT is $\mathbb E[Y(1)] - \mathbb E[Y(0)]$.

</details>

<details><summary>CA.10</summary>

See §7.2. For balance: $\mathbb E[X\,g(Z)/e(Z)] = \mathbb E\big[g(Z)\,\mathbb E[X \mid Z]/e(Z)\big] = \mathbb E g(Z)$ for every bounded $g$, so the
weighted treated units reproduce the population law of $Z$.

</details>

<details><summary>CA.11</summary>

$(X, Y, C)$ is Gaussian with $\operatorname{Var}C = 2 + \sigma^2$ and $\operatorname{Cov}(X, C) = \operatorname{Cov}(Y, C) = 1$. Conditional covariances:
$\operatorname{Cov}(X, Y \mid C) = 0 - \frac1{2 + \sigma^2}$ and $\operatorname{Var}(X \mid C) = 1 - \frac1{2 + \sigma^2}$. So
$\operatorname{Corr}(X, Y \mid C) = -\frac1{1 + \sigma^2}$. As $\sigma \to 0$ it tends to $-1$ ($C$ pins $X + Y$); as $\sigma \to \infty$, to 0.

</details>

<details><summary>CA.12</summary>

$\operatorname{Var}X = \gamma^2 + 1$ and $\operatorname{Cov}(X, Y) = \tau(\gamma^2 + 1) + \beta\gamma$, so the slope is
$\tau + \frac{\beta\gamma}{\gamma^2 + 1}$. The bias is $\beta\gamma/(\gamma^2 + 1)$, with the sign of $\beta\gamma$. The estimate has the
wrong sign when $\beta\gamma/(\gamma^2 + 1) < -\tau$ for $\tau > 0$: a confounder that raises treatment and lowers
the outcome, strongly enough.

</details>

<details><summary>CA.13</summary>

$2 + \sqrt2 = 3.41$: to explain away a risk ratio of 2, an unmeasured confounder would need a risk-ratio
association of at least 3.41 with both the exposure and the outcome. For $RR = 9$: $9 + \sqrt{72} = 17.5$.

</details>

<details><summary>CA.14</summary>

Given at least one head, the outcomes HH, HT, TH are equally likely, so $P(\text{second H}) = 2/3$. Given also that
the first is H, it is $\frac12$. The graph is $C_1 \to E \leftarrow C_2$ with $E$ = "at least one head", a collider:
conditioning on it makes the independent coins dependent.

</details>

<details><summary>CA.15</summary>

[`sims/causal_inference.py`](../sims/causal_inference.py): naive 3.60, linear regression 1.83, adding $Z^2$ still
1.82, IPW 2.01 and normalised IPW 2.03, against the truth 2. Regression adjusts correctly only if the outcome
model is right, and $e^Z$ is not linear in $Z$. IPW needs only the propensity model, which is correct here,
but its weights reach 100, so it is noisier. A doubly robust estimator combines the two.

</details>
