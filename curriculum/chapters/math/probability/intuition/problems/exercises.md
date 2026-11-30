# Exercises — Your intuition is broken

🟢 warm-up · 🟡 core · 🔴 stretch · 🟣 proof · 🔁 callback · 💻 simulate. Solutions at the bottom.

---

### 1 🟢 Name the trap
For each, name the intuition failure from the chapter: linear thinking about pairs, ignoring how information was produced, ignoring base rates, expecting randomness to look even, or treating unequal cases as equal.
**(a)** "This lottery number hasn't come up in months, so it's due."
**(b)** "Only 30 people at the party, so a shared birthday would be a big coincidence."
**(c)** "The airport scanner is 99% accurate and it flagged him, so he's 99% likely to be carrying something."
**(d)** "Two coins: either both heads, both tails, or one of each. So P(one of each) = 1/3."

### 2 🟢 Error bars
A simulation estimates a probability as 0.42. Using $\pm 1/\sqrt N$, give the range for **(a)** $N = 400$, **(b)** $N = 10{,}000$, **(c)** $N = 1{,}000{,}000$.

### 3 🟢 Test the extremes
Three people propose formulas for $P(\text{some shared birthday among } n \text{ people})$:
**(a)** $n/365$  **(b)** $n(n-1)/730$  **(c)** $1 - (364/365)^{n(n-1)/2}$.
Use extreme values of $n$ to rule out as many as you can. Which survives? (It's actually a very good approximation.)

### 4 🟡 Spot the fake
One of these was made by real coin flips, the other by a person "trying to be random":

```
A: HTHHTHTTHTHHTHTTHTHTHHTHTTHTHT
B: HHTTTTHTHHHHHTTHTTTHHTHTTTHHHT
```

Count the **switches** (positions where the next flip differs) and the **longest run** in each. In 30 fair flips, the expected number of switches is 14.5, and the longest run is usually 4 or more. Which is the fake?

### 5 🟡 The ignorant host
Monty doesn't know where the prize is. After you pick door 1, he opens one of doors 2 and 3 at random. It happens to show no prize.
By listing the equally likely (prize location, door opened) cases and crossing out the ones where the prize was revealed, show that switching now wins with probability ½.

### 6 🟡 Natural frequencies
Redo puzzle 5 (1% prevalence, 90% detection, 9% false positives) by imagining **10,000 people**. How many are sick? How many of those test positive? How many healthy people test positive? What fraction of all positives are sick?

### 7 🟡 De Méré's second bet
De Méré also bet even money on getting **at least one double-six in 24 rolls of two dice**, and he found he slowly lost.
**(a)** Find the exact probability. (Hint: first find the chance of *no* double-six.)
**(b)** Roughly how many simulated trials would you need to be confident the answer is below ½?

### 8 🔴 Why streaks are common
In 100 fair flips, call position $i$ a **run start** if a run of at least 6 heads begins there: flips $i$ to $i+5$ are all heads, and flip $i-1$ is tails (or $i = 1$).
**(a)** Find $P(\text{position } i \text{ is a run start})$ for $i = 1$ and for $2 \le i \le 95$.
**(b)** Find the expected number of run starts. *(Expected value of a count = sum of the probabilities. See [expectation](/math/probability/random-variables/).)*
**(c)** Explain why this is an **upper bound** on $P(\text{at least one run of 6})$, and compare it with the true 0.546.

### 9 🟣 Pigeonholes
Prove that if $n > d$ people each have a birthday among $d$ days, at least two share a birthday. Then explain why the
birthday probability formula $1 - \frac{d(d-1)\cdots(d-n+1)}{d^n}$ automatically equals 1 when $n > d$.

### 10 🔁 Galileo's gamblers *(revisit [three meanings of probability](/math/probability/meanings/) and [the history of chance](/math/probability/history/))*
Totals of 9 and 10 with three dice have probabilities $25/216 \approx 0.116$ and $27/216 = 0.125$. Roughly how many rolls would
gamblers need before the difference showed up reliably in their frequencies? What does this suggest about how much they played?

### 11 💻 Fixed points
Simulate the average number of cards left in their original position after a random shuffle, for decks of size 5, 52 and 1000.
Then guess the exact answer.

### 12 🟡 Four doors, two hosts

A prize is equally likely behind any of four doors. You pick door 1. A host who knows the prize location always opens two unchosen doors without prizes. You can switch to the remaining door. What is your chance of winning by switching? Now suppose the host opens a uniformly random pair of unchosen doors and both happen to be empty. Find the chance of winning by switching in those games.

### 13 🔴 The longest run in five flips

Let $L$ be the longest run of heads in five independent fair flips. Take $L=0$ for five tails. Predict whether $E[L]$ exceeds two. Then count, for each $k$ from 1 to 5, how many of the 32 sequences have $L\ge k$. How do those counts give $E[L]$?

---

## Solutions

<details><summary>1</summary>

**(a)** Expecting randomness to look even. This is the gambler's fallacy: the draw has no memory.
**(b)** Linear thinking about pairs. 30 people make 435 pairs, and P(shared birthday) ≈ 71%.
**(c)** Ignoring base rates. If very few passengers carry anything, most alarms are false.
**(d)** Treating unequal cases as equal. "One of each" covers HT and TH, so it has probability 1/2.
</details>

<details><summary>2</summary>

**(a)** ±0.05, so 0.37 to 0.47. **(b)** ±0.01, so 0.41 to 0.43. **(c)** ±0.001, so 0.419 to 0.421.
</details>

<details><summary>3</summary>

- **(a)** gives $366/365 > 1$ at $n = 366$. **Wrong.** (It's already silly at $n = 200$: 0.55, when the true value is essentially 1.)
- **(b)** gives $28 \cdot 27/730 \approx 1.04 > 1$ at $n = 28$. **Wrong.**
- **(c)** is 0 at $n = 1$, always lies between 0 and 1, and tends to 1 as $n$ grows. **Survives.**

(c) treats each of the $\binom n2$ pairs as an independent chance of a match with probability $1/365$. The pairs aren't
truly independent, but it is very close: at $n = 23$ it gives 0.500 against the exact 0.507. The [counting chapter](/math/probability/counting/) gives the exact calculation.
</details>

<details><summary>4</summary>

- **A:** 23 switches, longest run 2.
- **B:** 13 switches, longest run 5.

**A is the fake.** It switches far more than the expected 14.5 and has no run longer than 2, which is very unusual in 30 real flips.
People asked to "be random" alternate too often because runs *feel* non-random. B looks like real flips.
</details>

<details><summary>5</summary>

You picked door 1. The prize is behind door 1, 2 or 3 (⅓ each), and Monty opens door 2 or 3 (½ each). That's 6 equally likely cases, each with probability 1/6:

| Prize | Opened | Revealed prize? | Switching wins? |
|---|---|---|---|
| 1 | 2 | no | no |
| 1 | 3 | no | no |
| 2 | 2 | **yes** — crossed out | |
| 2 | 3 | no | yes |
| 3 | 2 | no | yes |
| 3 | 3 | **yes** — crossed out | |

Of the 4 surviving equally likely cases, switching wins 2: **½**.
Compare the knowing host. He can't open the prize door, so the "prize 2" case always becomes "opens 3", with probability ⅓ rather than ⅙.
That shift is what produces ⅔.
</details>

<details><summary>6</summary>

- Sick: 1% of 10,000 = **100**. Positive among them: 90% = **90**.
- Healthy: **9,900**. Positive among them: 9% = **891**.
- All positives: $90 + 891 = 981$. Sick among them: $90/981 \approx$ **9.2%**.

The test is good, but healthy people outnumber sick ones 99 to 1, so their false positives swamp the true ones.
Imagining a population of people ("natural frequencies") makes [Bayes’ rule](/math/probability/conditional-probability/) almost obvious.
</details>

<details><summary>7</summary>

**(a)** One roll of two dice is a double-six with probability $1/36$. No double-six in 24 independent rolls has probability $(35/36)^{24}$. So
$P(\text{at least one}) = 1 - (35/36)^{24} \approx 1 - 0.5086 = \mathbf{0.4914}$.

**(b)** The gap from ½ is 0.0086. For the estimate's error bar to sit clearly below ½, we need roughly $1/\sqrt N \lesssim 0.004$, so
$N \gtrsim 60{,}000$ trials. That de Méré noticed he was losing is either a sign of a *lot* of gambling, or (more likely)
that he had reasoned his way to suspecting it.
</details>

<details><summary>8</summary>

**(a)** $i = 1$: flips 1 to 6 all heads, probability $(1/2)^6 = 1/64$.
For $2 \le i \le 95$: flip $i-1$ is tails **and** flips $i$ to $i+5$ are heads, probability $(1/2)^7 = 1/128$.

**(b)** $\dfrac{1}{64} + \dfrac{94}{128} = 0.0156 + 0.7344 = 0.75$.

**(c)** Whenever there's at least one run, there's at least one run start, so $P(\text{at least one run}) = P(\#\text{starts} \ge 1)$.
For a count $X \ge 0$ that takes whole-number values, $P(X \ge 1) \le E[X]$, because $E[X] = \sum_k k\,P(X = k) \ge \sum_{k \ge 1} P(X = k)$.
So $P \le 0.75$. The true value, 0.546, is smaller because runs sometimes come several to a sequence.
Still, an expected 0.75 runs of six heads should make it clear that seeing one is not a surprise.
</details>

<details><summary>9</summary>

**Pigeonhole:** if all $n$ people had different birthdays, we'd need $n$ different days. But only $d < n$ days exist. Contradiction. ∎

**The formula:** the product $d(d-1)\cdots(d-n+1)$ has $n$ factors, counting down from $d$. If $n > d$, one factor is $d - d = 0$,
so the product is 0 and $P = 1 - 0 = 1$. The formula "knows" the pigeonhole principle: there's no way to give $n$ people
distinct days, so the count of ways is 0.
</details>

<details><summary>10</summary>

The difference is $0.125 - 0.116 \approx 0.009$. Each frequency needs an error of roughly a third of that, about 0.003, to separate them reliably.
That takes $N \approx 1/0.003^2 \approx 100{,}000$ rolls. Even a fraction of that is thousands of evenings of dice.
The story is probably more about gamblers *noticing over generations*, or reasoning it out, than about one person's tally. Either way it's a nice demonstration of how slow $1/\sqrt N$ is.
</details>

<details><summary>11</summary>

```python
import random
for n in (5, 52, 1000):
    T, total = 20_000, 0
    for _ in range(T):
        p = list(range(n)); random.shuffle(p)
        total += sum(p[i] == i for i in range(n))
    print(n, total / T)
```

All three come out ≈ 1.00. **The exact answer is 1 for every $n$.** Each card is in its original spot with probability $1/n$,
and there are $n$ cards, so $n \cdot \frac1n = 1$. This works even though the events depend on one another. That's [linearity of expectation](/math/probability/random-variables/),
probably the most useful trick in probability.
</details>

<details><summary>12</summary>

With the knowing host, a switch wins whenever door 1 was wrong, with probability **$3/4$**. With the random host, there are $4\binom32=12$ equally likely (prize, opened pair) outcomes. If door 1 has the prize, all three pairs are empty. For each of the three other prize locations, exactly one pair is empty. Six games survive equally often, and switching wins three of them, so its conditional success rate is **$1/2$**.
</details>

<details><summary>13</summary>

For $k=1$, every string except TTTTT qualifies. For $k=2$, there are 13 strings with no adjacent heads: the count for length $n$ is the sum of the counts for lengths $n-1$ and $n-2$, since a valid string ends in T or TH (equivalently, begins with T or HT). The counts start at 1 and 2 for lengths zero and one. For $k=3$, group strings by the **first** triple’s starting position: four begin with HHH, two with THHH, and two have THHH in positions 2 through 5. For $k=4$, HHHHT, THHHH and HHHHH qualify. For $k=5$, only HHHHH qualifies.

The counts are $31,19,8,3,1$. A string with longest run $r$ contributes once to each of the first $r$ counts. Thus $E[L]=(31+19+8+3+1)/32=\mathbf{31/16}$, just below two.
</details>
