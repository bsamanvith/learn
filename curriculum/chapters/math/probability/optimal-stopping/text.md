# Optimal stopping

Many decisions have the same shape. Things arrive one at a time: job candidates, offers on a house, the price
of a stock, the results of a clinical trial. At each step you either stop and take what is in front of you, or
continue and hope for better. Optimal stopping theory answers "when should I stop?" with one principle:
**stop when the reward now is at least the value of continuing**. The work is in computing that value. For a
finite horizon it is done backwards from the end, and the answer is a supermartingale called the Snell envelope.

This chapter covers:
- the secretary problem and Bruss's odds theorem;
- backward induction, the Snell envelope, and why the optimal rule exists;
- infinite-horizon problems with a waiting cost;
- prophet inequalities: how much an online decision-maker loses to one who sees the future;
- Wald's sequential probability ratio test, which stops a statistical test as soon as the evidence suffices;
- links to American options, bandits and dynamic programming.

## 1. Hook: hiring the best of 100

You will interview 100 candidates in random order. After each interview you must hire or reject on the spot,
and you only care about getting the single best one. Any fixed position gives the best candidate with
probability $\frac1{100}$.

Here is a better rule. Interview the first 37 and hire none of them. Then hire the first candidate who is better
than everyone seen so far. This hires the very best of the 100 with probability **0.3710**. For 1000 candidates
the best rule skips 368 and succeeds with probability 0.3682, and as $n \to \infty$ the skip fraction and the
success probability both tend to $1/e = 0.3679$. A constant chance of picking the best out of any number of
candidates is surprising at first.

## 2. Intuition: the value of waiting

At every step compare two numbers: what you get if you stop now, and what you expect to get if you continue
and then play optimally. The second number does not depend on what you see now (in the simplest
problems), but it shrinks as the end approaches. So early on you are picky, and later you settle.

At the last step continuing is worthless, so you stop. At the step before, you know exactly what continuing
is worth, so you can decide. Working backwards gives the value of continuing at every step. This is
**backward induction**, the same idea as dynamic programming and the Bellman equation.

## 3. Definitions

Let $(\mathcal F_n)_{n = 0}^N$ be a filtration (the information available at time $n$) and $Z_0, \dots, Z_N$ adapted,
integrable rewards. A **stopping time** is a random time $\tau \in \{0, \dots, N\}$ with $\{\tau = n\} \in \mathcal F_n$ for every
$n$: whether to stop at $n$ depends only on what has been seen up to $n$. The **optimal stopping problem** is

$$V^* = \sup_{\tau}\ \mathbb E\,Z_\tau,$$

the supremum over all stopping times. A stopping time attaining it is **optimal**.

The **Snell envelope** is defined by backward induction:

$$V_N = Z_N, \qquad V_n = \max\big(Z_n,\ \mathbb E[V_{n+1} \mid \mathcal F_n]\big) \quad (n < N).$$

$V_n$ is the value of the game for a player who has reached time $n$ without stopping. The term
$\mathbb E[V_{n+1} \mid \mathcal F_n]$ is the **continuation value**.

## 4. Worked examples

### Example 1: roll a die up to three times

You may roll a die up to three times and keep the last roll. With one roll left, the value is 3.5. With two
rolls left, keep the current roll if it beats 3.5, so keep 4, 5 or 6: the value is
$\frac16(4 + 5 + 6) + \frac12 \cdot 3.5 = 4.25$. With three rolls, keep only 5 or 6:
$\frac16(5 + 6) + \frac46 \cdot 4.25 = \frac{14}3 \approx 4.667$. With more rolls the values are 4.944, 5.130, 5.275, …, increasing
towards 6. The rule is a threshold that falls as the end approaches.

### Example 2: the secretary problem, exactly

Use the rule "skip $r - 1$, then take the first candidate who is best so far". The overall best is at position
$i$ with probability $\frac1n$. If $i < r$ we lose. If $i \ge r$, we take it if and only if we did not stop earlier, which
happens exactly when the best among the first $i - 1$ is among the first $r - 1$, with probability $\frac{r - 1}{i - 1}$. So

$$P_n(r) = \frac{r - 1}{n}\sum_{i = r}^{n}\frac1{i - 1}.$$

With $x = r/n$ the sum is a Riemann sum for $\int_x^1 dt/t$, so $P_n(r) \to -x\log x$, maximised at $x = 1/e$ with value $1/e$.
For $n = 10$ the best rule skips 3 and wins with probability 0.3987; for $n = 100$ it skips 37 and wins with
probability 0.3710 (a simulation of 200,000 runs gave 0.3724). With probability $\frac{37}{100}$ the best candidate is among
those skipped, and the rule ends up with nobody (or is forced to take the last).

### Example 3: selling a house with a waiting cost

Offers $X_1, X_2, \dots$ arrive i.i.d. uniform on $(0, 1)$, and each offer costs $c$ to wait for. Since the future looks
the same after every rejection, the optimal rule is a fixed threshold $v$: accept the first offer above $v$, and $v$ is
the value of the game. Waiting one more step is worth $\mathbb E\max(X, v) - c$, and at the threshold this equals $v$:

$$\mathbb E(X - v)^+ = c \quad\Longrightarrow\quad \frac{(1 - v)^2}2 = c, \qquad v = 1 - \sqrt{2c}.$$

With $c = 0.02$ the threshold is 0.8: you wait for 5 offers on average, pay 0.1 in waiting costs, and the accepted
offer averages 0.9, so the net value is 0.8, equal to the threshold.

### Example 4: a sequential test

Is a coin fair ($p = 0.5$) or biased ($p = 0.6$)? With error rates of 5% each way, the best test with a fixed number
of flips needs $n = 268$ and rejects fairness above 147 heads. Wald's test adds $\log(0.6/0.5) = 0.182$ for each head
and $\log(0.4/0.5) = -0.223$ for each tail, and stops when the total leaves $(-2.944, 2.944) = (\log\frac{0.05}{0.95}, \log\frac{0.95}{0.05})$.
In simulation it needed 135 flips on average when the coin was fair and 137 when it was biased, about half as
many, with error rates 4.4% and 4.7%.

## 5. Faded example

You may roll a die up to four times and keep the last roll.

1. With three rolls left the value is $\frac{14}3$ (Example 1). So on the first of four rolls, keep the roll if it is at least ____.
2. The value of the four-roll game is $\frac16(5 + 6) + \frac{4}{6}\cdot$ ____ $=$ ____.
3. Now suppose each further roll costs 0.3. With one roll left the value is 3.5; with two left, you reroll only if $3.5 - 0.3 >$ the current roll, so you keep ____ and above.

(Answers: 5, because $14/3 = 4.67$; $\frac{14}3$, so $\frac{11}6 + \frac{28}9 = 4.944$; keep 4 and above, since $3.2 > 3$: the value is
$\frac{4 + 5 + 6}6 + \frac36 \cdot 3.2 = 4.1$.)

## 6. Quick checks

1. Why must the rule in the secretary problem only ever stop at a candidate who is the best so far? *(Anyone else is certainly not the overall best.)*
2. In the Snell envelope, when does the optimal rule stop? *(The first time $Z_n \ge \mathbb E[V_{n+1}\mid\mathcal F_n]$, that is, $V_n = Z_n$.)*
3. Is $V_n$ a martingale? *(A supermartingale: $V_n \ge \mathbb E[V_{n+1}\mid\mathcal F_n]$. It is a martingale up to the optimal stopping time.)*
4. In Example 3, what happens to the threshold as $c \to 0$? *(It tends to 1: with free waiting you hold out for an offer near the maximum.)*
5. What does a prophet inequality compare? *(The best online stopping rule against the expected maximum, $\mathbb E\max_i X_i$, which only a player who sees all values in advance can achieve.)*

## 7. Theory

### 7.1 The Snell envelope

**Theorem.** Let $Z_0, \dots, Z_N$ be adapted and integrable, and $V$ the Snell envelope. Then

1. $V$ is the smallest supermartingale that dominates $Z$;
2. $\tau^* = \min\{n : V_n = Z_n\}$ is a stopping time, and the stopped process $V_{n \wedge \tau^*}$ is a martingale;
3. $\mathbb E Z_{\tau^*} = \mathbb E V_0 = \sup_\tau\mathbb E Z_\tau$, so $\tau^*$ is optimal.

*Proof.* (1) $V_n \ge \mathbb E[V_{n+1}\mid\mathcal F_n]$ and $V_n \ge Z_n$ by definition. If $U$ is another supermartingale with $U \ge Z$,
then $U_N \ge Z_N = V_N$, and if $U_{n+1} \ge V_{n+1}$ then $U_n \ge \max(Z_n, \mathbb E[U_{n+1}\mid\mathcal F_n]) \ge V_n$; induct backwards.

(2) $\tau^* \le N$ because $V_N = Z_N$. On $\{\tau^* > n\}$ we have $V_n > Z_n$, so $V_n = \mathbb E[V_{n+1}\mid\mathcal F_n]$. Hence
$V_{(n+1)\wedge\tau^*} - V_{n\wedge\tau^*} = \mathbf 1\{\tau^* > n\}(V_{n+1} - \mathbb E[V_{n+1}\mid\mathcal F_n])$, which has conditional mean 0.

(3) By (2), $\mathbb E Z_{\tau^*} = \mathbb E V_{\tau^*} = \mathbb E V_0$. For any stopping time $\tau$, optional stopping for the supermartingale $V$
gives $\mathbb E Z_\tau \le \mathbb E V_\tau \le \mathbb E V_0$. $\square$

There is also a largest optimal stopping time, $\min\{n : V_n = Z_n \text{ and } Z_n > \mathbb E[V_{n+1}\mid\mathcal F_n]\}$ (wait while indifferent).
When $(Z_n)$ is a function of a Markov chain, $Z_n = g(n, X_n)$, the envelope is too, $V_n = v(n, X_n)$, and the rule is
"stop when $X_n$ enters the **stopping region** $\{x : v(n, x) = g(n, x)\}$". In continuous time the boundary of that region
is a **free boundary**, as for the American put in the Black–Scholes model.

**American options.** An American option pays $g(S_n)$ if exercised at time $n$. Under the risk-neutral measure its
price is $\sup_\tau\mathbb E[e^{-r\tau}g(S_\tau)]$, the Snell envelope of the discounted payoff. On a binomial tree,
$V = \max(\text{exercise now}, \text{discounted expected value of the next node})$ at each node, computed backwards.

### 7.2 Monotone problems and the one-step look-ahead rule

The **one-step look-ahead** (OLA) rule stops as soon as stopping now is at least as good as continuing exactly one
more step and then stopping. Let $B_n = \{Z_n \ge \mathbb E[Z_{n+1}\mid\mathcal F_n]\}$. The problem is **monotone** if once in $B$ you
stay in $B$: $B_n \subseteq B_{n+1}$. In a monotone problem (and under integrability conditions for an infinite horizon) the OLA rule is optimal.
Example 3 is monotone with a cost: $B_n = \{X_n \ge v\}$, and the rule stops at the first offer above $v$.

### 7.3 The secretary problem and the odds theorem

Let $I_k = \mathbf 1\{\text{candidate } k \text{ is the best so far}\}$. For random arrival order, $I_1, \dots, I_n$ are *independent* with
$P(I_k = 1) = \frac1k$ (each of the first $k$ is equally likely to be the best of them, whatever their internal order).
Picking the overall best means stopping at the *last* $k$ with $I_k = 1$.

**Odds theorem (Bruss, 2000).** Let $I_1, \dots, I_n$ be independent indicators with $p_k = P(I_k = 1)$, and odds
$r_k = p_k/(1 - p_k)$. To maximise the probability of stopping on the last success, stop at the first success
from index $s$ on, where $s$ is the largest index with $\sum_{k \ge s}r_k \ge 1$. The win probability is
$\prod_{k \ge s}(1 - p_k)\sum_{k \ge s}r_k$.

*Why.* Starting from index $s$, the rule wins exactly when there is one success among $s, \dots, n$, which has
probability $\prod_{k \ge s}(1 - p_k)\sum_{k\ge s}r_k$. The problem is monotone in the sense of 7.2: stopping at a success at
time $k$ wins with probability $\prod_{j > k}(1 - p_j)$, and continuing one step and then taking the next success
wins with probability $\prod_{j > k}(1 - p_j)\sum_{j > k}r_j$; so OLA stops once the remaining odds sum to at most 1.

For the secretary problem $r_k = \frac1{k - 1}$, so $s$ is the largest index with $\sum_{k = s}^{n}\frac{1}{k - 1} \ge 1$, which is
$s \approx n/e$, and the win probability tends to $e^{-1} \cdot 1$. The same theorem handles unknown $n$ with known
probabilities, horizons of random length, and the "last success" problems of clinical trials.

**Variants.** If you see the actual values (i.i.d. uniform) rather than only ranks, the best rule uses thresholds
that fall towards the end, and wins with probability tending to 0.5802 (Gilbert and Mosteller, 1966); with
$n = 100$ a simulation gives 0.585. If you want to minimise the expected rank of the chosen candidate, the limit
value is about 3.87 (Chow, Moriguti, Robbins and Samuels, 1964).

### 7.4 Prophet inequalities

Let $X_1, \dots, X_n \ge 0$ be independent with known laws. A prophet sees all values and takes the largest, earning
$\mathbb E\max_iX_i$. The gambler must stop online.

**Theorem (Krengel–Sucheston; Samuel-Cahn's proof).** There is a stopping time with $\mathbb E X_\tau \ge \frac12\mathbb E\max_iX_i$. One such
rule is a single threshold: stop at the first $X_i \ge T$, where $P(\max_iX_i \ge T) = \frac12$.

*Proof.* Write $M = \max_iX_i$ and $q = P(\text{the rule stops}) = P(M \ge T) = \frac12$. If the rule stops at $i$ it earns
$T + (X_i - T)^+$. The rule reaches step $i$ without stopping with probability at least $1 - q$, independently of
$X_i$. So

$$\mathbb E X_\tau \ge qT + (1 - q)\sum_i\mathbb E(X_i - T)^+ \ge \tfrac12T + \tfrac12\,\mathbb E(M - T)^+ \ge \tfrac12\,\mathbb E M,$$

using $\sum_i(X_i - T)^+ \ge (M - T)^+$ and $T + (M - T)^+ \ge M$. $\square$

The constant $\frac12$ is tight: take $X_1 = 1$ and $X_2 = 1/\varepsilon$ with probability $\varepsilon$, else 0. The prophet earns
$2 - \varepsilon$; every online rule earns 1. For i.i.d. values the best constant is about 0.745. In five i.i.d. uniforms the
prophet earns $\frac56 = 0.833$, the optimal online rule 0.775 (ratio 0.93), and the median threshold 0.468 (ratio 0.56).
Prophet inequalities justify **posted prices** in mechanism design: a single well-chosen price extracts at least
half the welfare that a full auction would.

### 7.5 Sequential testing

Observe $Y_1, Y_2, \dots$ i.i.d. from $f_0$ (under $H_0$) or $f_1$ (under $H_1$), and let $\Lambda_n = \sum_{i \le n}\log\frac{f_1(Y_i)}{f_0(Y_i)}$. Wald's
**sequential probability ratio test** with boundaries $b < 0 < a$ stops at $N = \min\{n : \Lambda_n \notin (b, a)\}$, and
accepts $H_1$ if $\Lambda_N \ge a$.

**Error bounds.** Let $\alpha = P_0(\text{accept } H_1)$ and $\beta = P_1(\text{accept } H_0)$. On $\{\Lambda_N \ge a\}$ the likelihood ratio is at least
$e^a$, so changing measure, $1 - \beta = P_1(\Lambda_N \ge a) = \mathbb E_0[e^{\Lambda_N}\mathbf 1\{\Lambda_N \ge a\}] \ge e^a\alpha$. Similarly $\beta \le e^b(1 - \alpha)$.
So the choice

$$a = \log\frac{1 - \beta}{\alpha}, \qquad b = \log\frac{\beta}{1 - \alpha}$$

gives actual error rates $\alpha' \le \alpha/(1 - \beta)$ and $\beta' \le \beta/(1 - \alpha)$, with $\alpha' + \beta' \le \alpha + \beta$; in practice they come out slightly
below the targets. These boundaries do not depend on $f_0$ or $f_1$.

**Expected sample size.** $\Lambda_n$ is a random walk, so Wald's identity gives $\mathbb E_jN = \mathbb E_j\Lambda_N/\mathbb E_j[\log\frac{f_1}{f_0}(Y)]$. The
denominators are $-\mathrm{KL}(f_0\|f_1)$ and $\mathrm{KL}(f_1\|f_0)$. Ignoring overshoot,

$$\mathbb E_0N \approx \frac{(1 - \alpha)\lvert b\rvert - \alpha a}{\mathrm{KL}(f_0\,\|\,f_1)}, \qquad \mathbb E_1N \approx \frac{(1 - \beta)a - \beta\lvert b\rvert}{\mathrm{KL}(f_1\,\|\,f_0)}.$$

For the coin in Example 4 these give 130 and 132; the simulation, which includes overshoot, gave 135 and 137.

**Optimality (Wald and Wolfowitz, 1948).** Among all tests, sequential or not, with error rates at most $\alpha$ and $\beta$, the
SPRT minimises both $\mathbb E_0N$ and $\mathbb E_1N$. The proof embeds the problem in a Bayesian optimal stopping problem:
with a prior on the hypotheses and a cost per observation, the posterior is a Markov chain and the optimal
rule stops when the posterior leaves an interval, which is an SPRT.

Peeking at a fixed-sample test and stopping when $p < 0.05$ does *not* give a valid test: by the law of the
iterated logarithm, the $z$-statistic eventually crosses any fixed level. The SPRT, and more generally test
martingales and Ville's inequality, are the correct way to stop early; see
[sequential testing](/math/statistics/sequential-testing/).

### 7.6 Where stopping problems appear in learning

- **Reinforcement learning.** An MDP with actions "stop" and "continue" is an optimal stopping problem, and
  the Snell envelope is its value function; see <Ref to="rl/foundations/dynamic-programming">dynamic programming</Ref>.
- **Bandits.** The Gittins index of an arm is the value of a stopping problem: the largest fixed reward rate
  for which you would still be willing to play that arm for a while. Pulling the arm with the largest index
  is optimal for discounted Bayesian bandits.
- **Early stopping and adaptive computation.** Halting a training run, a search or a chain of reasoning when
  the expected gain from more computation falls below its cost is a stopping rule. Treating it as one gives
  thresholds with guarantees instead of ad-hoc patience parameters.

## 8. Pitfalls

- **Optimising the wrong objective.** The $1/e$ rule maximises the chance of the very best candidate. It is a
  poor rule for expected quality: it ends with nobody (or the last candidate) 37% of the time.
- **Assuming a stopping time can look ahead.** A rule like "stop at the maximum" is not a stopping time; the
  prophet's value is an upper bound, not something an online rule can reach.
- **Forgetting integrability in infinite horizon.** Optional stopping and the Snell envelope need conditions
  such as $\mathbb E\sup_n\lvert Z_n\rvert < \infty$. "Double until you win" is a stopping rule with positive expected profit only
  because it violates them.
- **Peeking at p-values.** Repeatedly testing and stopping at significance inflates the type I error towards 1.
  Use an SPRT, an alpha-spending plan, or an anytime-valid method.
- **Ignoring overshoot.** Wald's boundaries give error rates a little below the nominal ones and sample sizes a
  little above the approximations; for coarse steps the difference is noticeable.

## 9. Simulation

[`sims/optimal_stopping.py`](../sims/optimal_stopping.py) computes every number in this chapter: the exact
secretary probabilities and optimal cutoffs for $n = 5, 10, 100, 1000$ with a simulation check, the dice game by
backward induction, the house-selling threshold, the prophet inequality for uniform and exponential values,
the SPRT for a coin (error rates, sample sizes, Wald's approximations and the matching fixed-sample test), and
the full-information secretary problem.

## 12. Connections

- ← Stopping times, optional stopping and supermartingales: <Ref to="math/probability/martingales">martingales</Ref>.
- ← The continuation value is a conditional expectation: <Ref to="math/probability/conditional-probability">conditional probability</Ref>.
- → A two-action MDP solved by backward induction: <Ref to="rl/foundations/dynamic-programming">dynamic programming</Ref>.
- ↔ Stopping a test early, correctly: [sequential testing](/math/statistics/sequential-testing/).
- ↔ Gittins indices and the explore–exploit trade-off: [bandits](/rl/foundations/bandits/).
- ↔ Choosing among actions with costs and losses: [decision theory](/math/statistics/decision-theory/).

## Further reading

Ferguson's free notes *Optimal Stopping and Applications* are the best first source: short chapters with
exercises on everything here. His 1989 article "Who solved the secretary problem?" is a lively history.
Chow, Robbins and Siegmund, *Great Expectations*, is the classical theory, and Peskir and Shiryaev,
*Optimal Stopping and Free-Boundary Problems*, the modern one, including American options. Wald's 1945 paper
introduces the SPRT and is still readable.
