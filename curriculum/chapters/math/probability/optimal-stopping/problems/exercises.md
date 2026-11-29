# Exercises — Optimal stopping

🟢 warm-up · 🟡 core · 🔴 stretch · 🟣 proof · 🔁 callback · 💻 simulate. Solutions at the bottom.

---

### OP.1 🟢 Three candidates
In the secretary problem with $n = 3$, list the rules "skip $r - 1$, then take the first best-so-far" for $r = 1, 2, 3$
and their success probabilities by enumerating the 6 orders. Which is best?

### OP.2 🟢 A ten-sided die
You may roll a fair die with faces $1, \dots, 10$ up to twice and keep the last roll. What is the optimal rule and the
value of the game?

### OP.3 🟢 A costly wait
Offers are i.i.d. uniform on $(0, 1)$ and each costs $c = 0.08$ to wait for. Find the optimal threshold, the
expected number of offers you will see, and the value of the game.

### OP.4 🟡 The $1/e$ limit
Show that $P_n(r) = \frac{r - 1}n\sum_{i = r}^n\frac1{i - 1}$ tends to $-x\log x$ when $r/n \to x \in (0, 1)$, and find the maximiser and the
maximum.

### OP.5 🟡 Summing the odds
Use the odds theorem to find the optimal secretary rule for $n = 10$, and check it against $P_{10}(r)$.

### OP.6 🟡 The prophet's tight example
$X_1 = 1$, and $X_2 = 1/\varepsilon$ with probability $\varepsilon$, otherwise 0. Compute $\mathbb E\max(X_1, X_2)$ and show that every stopping
rule earns exactly 1. Why is no rule better?

### OP.7 🟡 A sequential test for a normal mean
Observations are $N(\theta, 1)$, and you test $\theta = 0$ against $\theta = 1$ with $\alpha = \beta = 0.01$. Write the SPRT, compute Wald's
approximation to $\mathbb E_0N$, and compare with the fixed sample size needed by the best fixed-$n$ test.

### OP.8 🟡 An American put
A stock starts at 100 and moves up by 10% or down by 10% in each of two periods; the interest rate is 2% per
period. Price a European and an American put with strike 100 by backward induction under the risk-neutral
probability $q = (1.02 - 0.9)/(1.1 - 0.9)$. Where is early exercise optimal?

### OP.9 🟣 Relative ranks are independent
For a uniformly random order of $n$ distinct values, let $I_k = 1$ if the $k$-th value is the largest of the first $k$. Show
that $I_1, \dots, I_n$ are independent with $P(I_k = 1) = \frac1k$.

### OP.10 🟣 Wald's bounds
For the SPRT with boundaries $b < 0 < a$, prove $\alpha \le e^{-a}(1 - \beta)$ and $\beta \le e^b(1 - \alpha)$, assuming the test stops with
probability 1 under both hypotheses.

### OP.11 🟣 A second proof of the prophet inequality
Let $M = \max_iX_i$ with $X_i \ge 0$ independent, and use the threshold $T = \frac12\mathbb E M$. Show that the rule "stop at the first
$X_i \ge T$" earns at least $T$.

### OP.12 🔴 Discounting instead of a cost
Offers are i.i.d. uniform on $(0, 1)$ and there is no cost, but a reward received after $k$ rejections is multiplied
by $\beta^k$. Find the optimal threshold as a function of $\beta$, and evaluate it at $\beta = 0.9$.

### OP.13 🔁 No free lunch from stopping
A gambler bets 1 on each fair coin flip and may stop at any time before $N = 100$. Show that every stopping rule has
expected profit 0. What changes if the gambler may play forever and stops the first time he is ahead? (See
[martingales](/math/probability/martingales/).)

### OP.14 🔁 Stopping a random walk
A symmetric random walk on $\{0, 1, \dots, 5\}$ is absorbed at 0 and 5. If you stop at $x$ you receive $g(x)$, with
$g = (0, 1, 4, 2, 3, 0)$. Show that the value function is the smallest concave function above $g$, compute it, and
give the stopping region.

### OP.15 💻 The whole curve
Simulate the secretary rule for $n = 100$ and every cutoff, compare with $P_{100}(r)$, and estimate the expected and
median rank of the candidate hired under the optimal rule (taking the last candidate if nobody qualifies).
What does this say about the rule as a hiring policy?

---

## Solutions

<details><summary>OP.1</summary>

$r = 1$ takes the first candidate and $r = 3$ the last: each wins with probability $\frac13$. For $r = 2$, write each order as
the ranks in arrival order (1 = best) and take the first candidate better than the first one:
123 and 132 never find anyone better than the first, so the rule falls through and loses; 213, 231 and 312 take
the best; 321 takes rank 2 and loses. So $\frac36 = \frac12$, matching $P_3(2) = \frac13(1 + \frac12) = \frac12$. Skipping one is best.

</details>

<details><summary>OP.2</summary>

With one roll left the value is 5.5, so keep the first roll if it is 6 or more. The value is
$\frac{6 + 7 + 8 + 9 + 10}{10} + \frac5{10}\cdot5.5 = 4 + 2.75 = 6.75$.

</details>

<details><summary>OP.3</summary>

$(1 - v)^2/2 = 0.08$ gives $v = 0.6$. You accept with probability 0.4 per offer, so you see $1/0.4 = 2.5$ offers on
average. The value is $v = 0.6$: the accepted offer averages 0.8, minus $2.5 \times 0.08 = 0.2$.

</details>

<details><summary>OP.4</summary>

$\sum_{i = r}^n\frac1{i - 1} = \sum_{j = r - 1}^{n - 1}\frac1j = \log\frac{n - 1}{r - 2} + o(1) \to \log\frac1x$, and $\frac{r - 1}n \to x$. So $P_n(r) \to -x\log x$. Its
derivative $-\log x - 1$ vanishes at $x = 1/e$, where the value is $\frac1e\log e = \frac1e$.

</details>

<details><summary>OP.5</summary>

$p_k = \frac1k$, so $r_k = \frac{1}{k - 1}$ ($r_1 = 0$). From the end: $\sum_{k = 5}^{10}r_k = \frac14 + \dots + \frac19 = 0.996 < 1$, and adding $r_4 = \frac13$ gives
1.329. So $s = 4$: skip 3 and take the first best-so-far from candidate 4 on. The win probability is
$\prod_{k = 4}^{10}(1 - \frac1k)\cdot1.329 = \frac3{10}\cdot1.329 = 0.3987 = P_{10}(4)$, the maximum of $P_{10}$.

</details>

<details><summary>OP.6</summary>

$\mathbb E\max = (1 - \varepsilon)\cdot1 + \varepsilon\cdot\frac1\varepsilon = 2 - \varepsilon$. A rule either stops at $X_1$, earning 1, or continues and earns
$\mathbb E X_2 = 1$; a rule may randomise, but every mixture also earns 1. At time 1 the gambler knows nothing about $X_2$
beyond its mean, so the prophet's advantage, knowing whether the jackpot comes, cannot be matched.

</details>

<details><summary>OP.7</summary>

$\log\frac{f_1}{f_0}(y) = y - \frac12$, so $\Lambda_n = S_n - n/2$. Stop when $\Lambda_n \ge a = \log 99 = 4.595$ (accept $\theta = 1$) or $\Lambda_n \le -4.595$.
$\mathrm{KL}(f_0\|f_1) = \frac12$, so $\mathbb E_0N \approx \frac{0.99 \times 4.595 - 0.01 \times 4.595}{0.5} = 9.0$. The fixed test rejects when $\bar Y_n > \frac12$ and needs
$\frac{\sqrt n}{2} \ge z_{0.01} = 2.326$, so $n \ge 21.6$, that is $n = 22$. The SPRT uses about 40% of the data on average.

</details>

<details><summary>OP.8</summary>

$q = 0.6$. Final prices 121, 99, 81 with put payoffs 0, 1, 19. European: at the up node $(0.6 \cdot 0 + 0.4 \cdot 1)/1.02 = 0.392$,
at the down node $(0.6 \cdot 1 + 0.4 \cdot 19)/1.02 = 8.04$, and at the start $(0.6 \cdot 0.392 + 0.4 \cdot 8.04)/1.02 = 3.38$.
American: at the down node (price 90) exercising pays 10 > 8.04, so exercise; at the up node continue (0.392).
At the start $\max\big(0, (0.6 \cdot 0.392 + 0.4 \cdot 10)/1.02\big) = 4.15$. The early-exercise premium is 0.77, and the stopping
region is the down node: there the interest on the strike received early is worth more than waiting.

</details>

<details><summary>OP.9</summary>

The relative order of the first $k$ values is uniform over $k!$ orders and independent of how the $(k+1)$-th value
ranks among the first $k + 1$ (the $(k+1)$-th value's rank among the first $k+1$ is uniform on $\{1, \dots, k + 1\}$ whatever
the relative order of the first $k$). By induction the relative ranks $R_1, \dots, R_n$ (where $R_k$ is the rank of the
$k$-th value among the first $k$) are independent, $R_k$ uniform on $\{1, \dots, k\}$. Since $I_k = \mathbf 1\{R_k = 1\}$, the $I_k$ are
independent with $P(I_k = 1) = \frac1k$.

</details>

<details><summary>OP.10</summary>

Let $A = \{\Lambda_N \ge a\}$. Since $e^{\Lambda_N}$ is the likelihood ratio of the first $N$ observations and $N$ is a stopping
time, $P_1(A) = \mathbb E_0[e^{\Lambda_N}\mathbf 1_A]$ (decompose by $\{N = n\}$, on which this is the change of measure for $n$
observations). On $A$, $e^{\Lambda_N} \ge e^a$, so $1 - \beta = P_1(A) \ge e^aP_0(A) = e^a\alpha$. Likewise, on $A^c = \{\Lambda_N \le b\}$,
$\beta = P_1(A^c) = \mathbb E_0[e^{\Lambda_N}\mathbf 1_{A^c}] \le e^b(1 - \alpha)$.

</details>

<details><summary>OP.11</summary>

Let $q = P(M \ge T)$, the probability the rule stops. As in §7.4, $\mathbb E X_\tau \ge qT + (1 - q)\sum_i\mathbb E(X_i - T)^+$, because the rule
reaches step $i$ with probability at least $1 - q$, independently of $X_i$. Now $\sum_i\mathbb E(X_i - T)^+ \ge \mathbb E(M - T)^+ \ge \mathbb E M - T = T$.
So $\mathbb E X_\tau \ge qT + (1 - q)T = T = \frac12\mathbb E M$. This version needs only $\mathbb E M$, not the law of $M$.

</details>

<details><summary>OP.12</summary>

The future looks the same after each rejection, so the rule is a threshold $v$ equal to the value: $v = \beta\,\mathbb E\max(X, v)$.
With $\mathbb E\max(X, v) = \frac{1 + v^2}2$, $\beta v^2 - 2v + \beta = 0$ and $v = \frac{1 - \sqrt{1 - \beta^2}}{\beta}$. At $\beta = 0.9$, $v = 0.627$.

</details>

<details><summary>OP.13</summary>

The fortune $S_n$ is a martingale and $\tau \wedge 100$ is a bounded stopping time, so optional stopping gives $\mathbb E S_{\tau \wedge 100} = 0$.
Playing forever and stopping at $\tau = \min\{n : S_n = 1\}$ gives $S_\tau = 1$ almost surely (the walk is recurrent), but
$\tau$ is unbounded, $\mathbb E\tau = \infty$, and $S_{n\wedge\tau}$ is not uniformly integrable: the gambler needs unbounded credit.

</details>

<details><summary>OP.14</summary>

The value $v$ satisfies $v(x) = \max\big(g(x), \frac{v(x - 1) + v(x + 1)}2\big)$ inside, with $v = g$ at the absorbing ends. So $v \ge g$ and $v$ is
concave (midpoint-concave on the integers): an excessive function for the walk. Conversely, any concave $u \ge g$ is a
supermartingale along the walk above $g$, so $u \ge v$ by the Snell envelope theorem. The concave majorant of the
points $(0, 0), (1, 1), (2, 4), (3, 2), (4, 3), (5, 0)$ is $v = (0, 2, 4, 3.5, 3, 0)$. Stop where $v = g$: at 2 and 4 (and the ends).
From 1 you continue and reach 2 before 0 with probability $\frac12$, and $\frac12 \cdot 4 = 2$.

</details>

<details><summary>OP.15</summary>

The simulated curve matches $P_{100}(r)$ to within sampling error, peaking at $r = 38$ with 0.371. Under that rule, with the
last candidate taken when nobody qualifies, the median rank of the hire is 2 but the mean rank is about 20: in
37% of runs the best was among those skipped, and then the rule falls through to the last candidate, whose rank is
uniform. Good for "the best or nothing", poor for average quality.

</details>
