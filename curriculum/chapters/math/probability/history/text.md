# A short history of chance

People have gambled with dice for at least 5,000 years. Yet the mathematics of chance is
younger than the telescope. For most of history, nobody thought randomness had rules. This
chapter is the story of how that changed, told through the problems that forced it to.

## 1. Hook: the interrupted game (1654)

Two gamblers each put 32 gold coins into a pot. They agree that whoever first wins **three**
rounds of a fair game takes all 64. Then, at **2–1**, the game has to stop.

**How should they split the pot?**

- "Split it evenly." That's unfair to the leader, who was clearly ahead.
- "Split it 2 : 1, by the score." Then a lead of 2–1 would be worth exactly as much as 20–10 in a first-to-21 game. That can't be right either.
- "The leader takes it all." That's unfair to the trailer, who could still win.

This is the **problem of points**. It had been argued about for 150 years. In 1654 the Chevalier
de Méré, a gambler, brought it to Blaise Pascal, and Pascal wrote to Pierre de Fermat. Their
letters that summer are usually counted as the birth of probability theory.

> 🎛 **Play:** [problem of points widget](/curriculum/chapters/math/probability/history/scenes/problem-of-points.html). Click any score
> and see the fair split, calculated two ways.

## 2. Intuition: split by *what could still happen*

Pascal and Fermat's key move was to stop looking at the past (the score) and look at the
**future**: what are the leader's chances of winning, if the game went on?

At 2–1 in a first-to-3 game:
- The leader, A, needs **1** more win. The trailer, B, needs **2**.
- If A wins the next round, A wins. Probability ½.
- If B wins it, it's 2–2, and the round after that decides everything, half and half.

So A wins with probability $\frac12 + \frac12 \cdot \frac12 = \frac34$. **A should get ¾ of the
pot (48 coins), and B ¼ (16 coins).** That's exactly the split Pascal gave in his letter.

## 3. Definition: the fair share is the expected payoff

The principle hiding in that answer was written down by **Christiaan Huygens** in 1657, in the
first printed book on probability:

> If a game gives you payoff $x_1$ with probability $p_1$, $x_2$ with probability $p_2$, and so on,
> then its fair value is $p_1 x_1 + p_2 x_2 + \cdots$.

Today we call this the **expected value**. For the interrupted game, A's fair share is
$\frac34 \cdot 64 + \frac14 \cdot 0 = 48$. The chapter on [random variables and expectation](/math/probability/random-variables/) develops this idea.

## 4. Worked example: two methods, one answer

**Problem.** First to 3 wins, the score is 2–1, rounds are fair. Find A's probability of winning.

**Fermat's method: pretend every round gets played.** The game is certainly over within
$1 + 2 - 1 = 2$ more rounds, because by then someone has won. Fermat's idea is to imagine that
**both** of those rounds are played even if the first one settles it. The four equally likely
ways the two rounds can go are:

| Rounds | AA | AB | BA | BB |
|---|---|---|---|---|
| Winner | A | A | A | B |

A wins in 3 of 4, so $P(A) = 3/4$.

> *Why is playing "extra" rounds allowed?* Once someone has won, more rounds can't change who
> won. Adding them doesn't change the answer, and it makes every listed outcome equally likely.
> That second part is the whole point. (Proof below.)

**Pascal's method: work backwards.** Let $v(a, b)$ be A's chance of winning from score $a$–$b$.
- At the finish: $v(3, b) = 1$ and $v(a, 3) = 0$.
- From any other score, the next round goes to A or to B with probability ½ each, so
  $v(a, b) = \tfrac12\, v(a+1, b) + \tfrac12\, v(a, b+1)$.
- So $v(2,2) = \tfrac12 \cdot 1 + \tfrac12 \cdot 0 = \tfrac12$, and
  $v(2,1) = \tfrac12 \cdot 1 + \tfrac12 \cdot v(2,2) = \tfrac34$.

Fermat uses [counting](/math/probability/counting/). Pascal [conditions on the next step](/math/probability/conditional-probability/), a technique called first-step analysis that we’ll use again in [Markov chains](/math/probability/markov-chains/).

## 5. Faded example

**Problem.** First to 3, score **1–0** to A, fair rounds.

1. A needs $\underline{\quad}$ more wins and B needs $\underline{\quad}$, so the game ends within $\underline{\quad}$ rounds.
2. Fermat: there are $2^{\underline{\ \ }} = \underline{\quad}$ equally likely strings. A wins if the string has at least $\underline{\quad}$ A's.
3. Count those strings: $\binom{4}{2} + \binom{4}{3} + \binom{4}{4} = \underline{\quad}$.
4. So $P(A) = \underline{\quad}$.

<details><summary>Check</summary>

1. 2, 3, and $2 + 3 - 1 = 4$ rounds. 2. $2^4 = 16$ strings, at least 2 A's. 3. $6 + 4 + 1 = 11$. 4. $11/16 \approx 0.69$.

Pascal's check: $v(1,0) = \frac12 v(2,0) + \frac12 v(1,1) = \frac12 \cdot \frac78 + \frac12 \cdot \frac12 = \frac{11}{16}$. ✓
(Find $v(2,0) = 7/8$ in the widget, or as $1 - (\frac12)^3$: B would need to win 3 in a row.)
</details>

## 6. Quick checks

1. First to 2, score 1–0, fair rounds. What is A's fair share of a 100-coin pot?
2. Why is "split by the current score" a bad rule? Give a score where it is obviously unfair.
3. Who wrote the first printed book on probability, and what idea did it introduce?

<details><summary>Answers</summary>

1. A needs 1 and B needs 2. B must win twice in a row, with probability ¼, so A gets 75.
2. At 1–0, the score rule gives A the whole pot, even though B could easily come back.
3. Huygens (1657): expected value as the fair price of a gamble.
</details>

## 7. Theory

### The general problem of points

Suppose A needs $i$ more wins and B needs $j$, and A wins each round independently with
probability $p$. The game is decided within $m = i + j - 1$ rounds.

**Claim (Fermat's fiction).** A wins the real game **if and only if** A wins at least $i$ of
$m$ imagined rounds.

*Proof.* In $m$ rounds, A wins some number $k$ and B wins $m - k$.
- If $k \ge i$: then $m - k \le j - 1 < j$, so B never reaches $j$ wins in these rounds. A reaches $i$ first.
- If $k < i$, so $k \le i - 1$: then $m - k \ge j$, so B reaches $j$ wins, while A never reaches $i$. B wins.

The extra rounds after the real finish don't change who got there first. ∎

So, using [the rule for counting sequences](/math/probability/counting/),

$$
P(\text{A wins}) = \sum_{k=i}^{i+j-1} \binom{i+j-1}{k}\, p^k (1-p)^{i+j-1-k}.
$$

Pascal's recursion $v = p \cdot v_{\text{right}} + (1-p)\cdot v_{\text{up}}$ gives the same numbers.
Each square of the widget's grid is the weighted average of its two neighbours. [Why the two methods agree](/math/probability/history/#p-9) asks
you to show the two methods must agree.

### Galileo and the three dice (c. 1620)

Gamblers in Florence noticed that with three dice, a total of **10** came up a bit more often than
**9**. That was puzzling, since each total can be split into exactly six patterns:

| Sum 9 | 1+2+6 | 1+3+5 | 1+4+4 | 2+2+5 | 2+3+4 | 3+3+3 |
|---|---|---|---|---|---|---|
| orderings | 6 | 6 | 3 | 3 | 6 | 1 |

| Sum 10 | 1+3+6 | 1+4+5 | 2+2+6 | 2+3+5 | 2+4+4 | 3+3+4 |
|---|---|---|---|---|---|---|
| orderings | 6 | 6 | 3 | 6 | 3 | 3 |

Galileo saw that the **patterns** aren't equally likely, but the **ordered triples** are. There are
$6^3 = 216$ ordered triples: 25 give a 9 and 27 give a 10. So $P(9) = 25/216 \approx 0.116$ and
$P(10) = 27/216 = 0.125$. The gamblers had noticed a difference of less than 1%. That's a lot of dice.

### A timeline

| Year | Who | What |
|---|---|---|
| c. 1560 | Gerolamo Cardano | *Liber de Ludo Aleae*, the first systematic analysis of dice. A gambler himself, he also wrote on cheating. |
| c. 1620 | Galileo | Three dice: count ordered outcomes. |
| 1654 | Pascal & Fermat | Problem of points: counting and backward induction. |
| 1657 | Huygens | *De Ratiociniis in Ludo Aleae*: expected value. |
| 1713 | Jacob Bernoulli | *Ars Conjectandi*: the first **law of large numbers**. Frequencies really do settle. |
| 1733 | Abraham de Moivre | The bell curve as an approximation to coin-flip counts, an early **central limit theorem**. |
| 1763 | Thomas Bayes (published by Richard Price) | Reasoning from effects back to causes: **Bayes' rule**. |
| 1812–14 | Pierre-Simon Laplace | *Théorie analytique des probabilités*, which pulls it all together. Probability as "common sense reduced to calculation". |
| 1889 | Joseph Bertrand | *Calcul des probabilités*: paradoxes showing "random" needs a precise definition. |
| 1900 | David Hilbert | His 6th problem asks for axioms for probability (and physics). |
| 1933 | Andrey Kolmogorov | *Grundbegriffe*: probability built on measure theory. The modern foundation ([the probability axioms](/math/probability/axioms/) and [measure theory](/math/probability/measure-theory/)). |
| 1946–53 | Ulam, von Neumann, Metropolis | **Monte Carlo** methods at Los Alamos: answer probability questions by simulating. |
| 1948 | Claude Shannon | Information theory: [entropy](/math/information/entropy-and-kl/) as the measure of uncertainty. |

## 8. Pitfall: d'Alembert's three cases

Jean d'Alembert, a great mathematician, wrote in 1754 that the chance of **at least one head in
two tosses** is 2/3. His reasoning: there are three cases. Heads on the first toss (so stop),
tails then heads, or tails then tails. Two of the three contain a head.

The mistake is the same one as [Leibniz's](/math/probability/meanings/#p-5) and the gamblers' before Galileo: **the cases
aren't equally likely.** "Heads on the first toss" covers two equally likely outcomes, HH and HT.
List all four (HH, HT, TH, TT), and three contain a head: $3/4$.

> **Lesson:** before you count, make sure what you are counting is equally likely. Labelling
> everything (first toss, second toss; red die, blue die) usually fixes it.

## 9. Simulation

[`sims/problem_of_points.py`](/math/probability/history/sims/problem_of_points/) solves the problem three ways:
Fermat's count, Pascal's recursion, and brute-force simulation. It checks that they agree, and
also checks Galileo's 25 versus 27.

## 12. Connections

- **Before:** the fair price of a gamble is the betting view from <Ref to="math/probability/meanings">the meanings of probability</Ref>.
- **Counting:** Fermat's method grows into [counting](/math/probability/counting/), and Galileo's lesson ("order matters") is the first rule of [sample spaces](/math/probability/sample-spaces/).
- **First-step analysis:** Pascal's recursion becomes conditioning on the next step, and then [Markov chains](/math/probability/markov-chains/).
- **Expected value:** Huygens' fair price returns in [random variables](/math/probability/random-variables/).
- **Bernoulli and de Moivre:** their theorems are the law of large numbers and the central limit theorem of the [limit theorems](/math/probability/limit-theorems/) chapter.
- **Kolmogorov:** the 1933 foundation is [measure theory](/math/probability/measure-theory/).

## Further reading

- Keith Devlin, *The Unfinished Game* — the whole Pascal–Fermat story, built around their letters.
- Ian Hacking, *The Emergence of Probability* — why it took until the 1650s.
- Stephen Stigler, *The History of Statistics* — Bernoulli to Galton.
