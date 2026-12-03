# Inclusion–exclusion in action

The complement trick ($1 - P(\text{none})$) is great when "none" is easy. Sometimes "none" is just
as tangled as "at least one". Nobody gets their own hat back. No die face is missing. No number is
divisible by 2, 3 or 5. **Inclusion–exclusion** handles these: add, subtract the overlaps, add back the triple overlaps, and so on,
alternating until everything is counted exactly once.

## 1. Hook: the hat-check problem

$n$ guests check their hats. The attendant loses the tickets and hands the hats back in a uniformly random order.
What's the chance that **nobody** gets their own hat?

Two intuitions pull in opposite directions:
- More guests means more chances for someone to get lucky, so "nobody" should get rarer.
- More guests means each guest's chance of getting their own hat ($1/n$) shrinks, so "nobody" should get likelier.

Which wins? **Neither.** They cancel almost perfectly, and the answer settles at

$$
P(\text{no one gets their own hat}) \to \frac{1}{e} \approx 0.3679.
$$

It's 0.3679 for 10 guests, and for 10 billion guests it's 0.3679 again.

> 🎛 **Play:** [hat check](/curriculum/chapters/math/probability/inclusion-exclusion/scenes/hat-check.html). Shuffle hats for $n$ guests, run 20,000 nights,
> and watch $P(\text{no match})$ lock onto $1/e$ by $n \approx 6$.

## 2. Intuition: overcount, undercount, converge

> 🎛 **Play:** [area = probability](/curriculum/chapters/math/probability/axioms/scenes/venn-area.html) with **C** switched on.

For three events, start with $P(A) + P(B) + P(C)$. Each two-way overlap got counted twice, so
subtract $P(A\cap B) + P(A \cap C) + P(B \cap C)$. But now the centre, $A \cap B \cap C$, was added 3 times and subtracted 3 times.
It's gone completely. Add it back once:

$$
P(A \cup B \cup C) = \underbrace{P(A) + P(B) + P(C)}_{\text{singles}} - \underbrace{\big[P(AB) + P(AC) + P(BC)\big]}_{\text{pairs}} + \underbrace{P(ABC)}_{\text{triple}}.
$$

(Here $AB$ is short for $A \cap B$.) The partial sums swing above and below the truth, getting closer each time.

## 3. Definition: the inclusion–exclusion formula

**Theorem.** For events $A_1, \dots, A_n$:

$$
P\Big(\bigcup_{i=1}^n A_i\Big) = \sum_{i} P(A_i) - \sum_{i<j} P(A_i A_j) + \sum_{i<j<k} P(A_i A_j A_k) - \cdots + (-1)^{n+1} P(A_1 A_2 \cdots A_n).
$$

Compactly: $\displaystyle P\Big(\bigcup A_i\Big) = \sum_{k=1}^{n} (-1)^{k+1} S_k$, where $\displaystyle S_k = \sum_{i_1 < \cdots < i_k} P(A_{i_1} \cap \cdots \cap A_{i_k})$.

The **counting version**, for finite sets, is the same formula with $|\cdot|$ in place of $P$.

**When to reach for it:** when the events are **symmetric** (every $k$-fold intersection has the same probability), so that $S_k$ is just
$\binom nk \times$ (one intersection). That's what makes the hat problem tractable.

## 4. Worked examples

### (a) The hat check, solved

Let $A_i$ = "guest $i$ gets their own hat". We want $1 - P(A_1 \cup \cdots \cup A_n)$.

**One intersection.** If guests $i_1, \dots, i_k$ all get their own hats, the other $n - k$ hats can be in any order:

$$
P(A_{i_1} \cap \cdots \cap A_{i_k}) = \frac{(n-k)!}{n!}.
$$

**Sum over all $k$-subsets.** There are $\binom nk$ of them, so

$$
S_k = \binom{n}{k}\frac{(n-k)!}{n!} = \frac{n!}{k!\,(n-k)!}\cdot\frac{(n-k)!}{n!} = \frac{1}{k!}.
$$

*(Why so clean? The growing number of ways to choose $k$ guests exactly cancels their shrinking chance of all matching. That's the cancellation from the hook, made precise.)*

**Assemble:**

$$
P(\text{at least one match}) = 1 - \frac{1}{2!} + \frac{1}{3!} - \cdots + \frac{(-1)^{n+1}}{n!},
\qquad
P(\text{no match}) = \sum_{k=0}^{n}\frac{(-1)^k}{k!}.
$$

That's the Taylor series $e^x = \sum x^k/k!$ at $x = -1$, cut off after $n$ terms. So $P(\text{no match}) \to e^{-1}$.

**Derangements.** The number of permutations of $n$ with no fixed point is $D_n = n!\sum_{k=0}^n \frac{(-1)^k}{k!}$, which equals $n!/e$ rounded to the nearest integer:

| $n$ | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 |
|---|---|---|---|---|---|---|---|---|
| $D_n$ | 0 | 1 | 2 | 9 | 44 | 265 | 1854 | 14833 |
| $D_n/n!$ | 0 | 0.5 | 0.333 | 0.375 | 0.3667 | 0.3681 | 0.3679 | 0.3679 |

### (b) Numbers divisible by 2, 3 or 5

How many of $1, \dots, 100$ are divisible by 2, 3 or 5? Let $A_d$ = multiples of $d$, so $|A_d| = \lfloor 100/d \rfloor$.
A number divisible by both 2 and 3 is divisible by 6, and so on.

$$
|A_2 \cup A_3 \cup A_5| = (50 + 33 + 20) - (16 + 10 + 6) + 3 = 74.
$$

So **26** numbers up to 100 are divisible by none of 2, 3, 5. (They're 1 and the numbers whose prime factors are all 7 or larger.)

## 5. Faded example: is every face showing?

Roll a die 10 times. What's the chance all six faces appear at least once?

Let $M_j$ = "face $j$ never appears". We want $1 - P(M_1 \cup \cdots \cup M_6)$.

1. $P(M_j) = (5/6)^{10}$, because each roll avoids face $j$. More generally, $k$ specified faces all missing has probability $\left(\frac{6 - \underline{\ \ }}{6}\right)^{10}$.
2. There are $\binom{6}{\underline{\ \ }}$ ways to choose which $k$ faces are missing.
3. So

   $$P(\text{all faces appear}) = \sum_{k=0}^{6} (-1)^k \binom{6}{k}\left(\frac{6-k}{6}\right)^{10} = \underline{\quad}.$$

<details><summary>Check</summary>

1. $\left(\frac{6-k}{6}\right)^{10}$. 2. $\binom6k$. 3. $\approx 0.2718$.

So even with 10 rolls, about 73% of the time some face is missing. This is the start of the **coupon collector** problem ([indicator variables](/math/probability/random-variables/)).
The counting form, $\sum_j (-1)^j\binom nj (n-j)^k$, counts the functions from a $k$-set **onto** an $n$-set (surjections).
</details>

## 6. Quick checks

1. Write out inclusion–exclusion for 4 events. How many terms are there in each $S_k$?
2. 4 letters go into 4 addressed envelopes at random. What's the chance none is in the right envelope?
3. In a class, 50% take French, 40% Spanish, 30% German, 20% French and Spanish, 15% French and German, 10% Spanish and German, and 5% all three. What fraction take none of the three?

<details><summary>Answers</summary>

1. $S_1 - S_2 + S_3 - S_4$, with $\binom41, \binom42, \binom43, \binom44 = 4, 6, 4, 1$ terms (15 in total).
2. $D_4/4! = 9/24 = 0.375$.
3. At least one: $1.2 - 0.45 + 0.05 = 0.8$ (singles, then pairs, then the triple), so 20% take none.
</details>

## 7. Theory

### Why it works: every outcome counted exactly once

Take an outcome $\omega$ that lies in exactly $m \ge 1$ of the events. How many times does the right-hand side count it?

- In $S_1$: once for each event containing it, so $\binom m1$ times.
- In $S_2$: once for each *pair* of events both containing it, so $\binom m2$ times.
- In $S_k$: $\binom mk$ times. (That's zero for $k > m$.)

Net count:

$$\binom m1 - \binom m2 + \binom m3 - \cdots = 1 - \sum_{k=0}^{m}(-1)^k\binom mk = 1 - 0 = 1,$$


using the alternating-sum identity from [story proofs](/math/probability/story-proofs/). An outcome in **none** of the events ($m = 0$) is counted zero times.
So every outcome in the union is counted exactly once and everything else not at all, which is exactly $P(\bigcup A_i)$. ∎

**Indicator proof (one line).** $\mathbb{1}_{\bigcup A_i} = 1 - \prod_i (1 - \mathbb{1}_{A_i})$. Expand the product, and take [expectations](/math/probability/random-variables/).

### Bonferroni inequalities: stopping early

Truncating the alternating sum gives bounds that alternate around the truth:

$$
S_1 - S_2 \;\le\; P\Big(\bigcup A_i\Big) \;\le\; S_1, \qquad S_1 - S_2 \le P \le S_1 - S_2 + S_3, \quad \dots
$$

Stopping after a $+$ term overestimates, and stopping after a $-$ term underestimates. The union bound from [the probability axioms](/math/probability/axioms/) is the first of these.
For rare events, $S_1 - S_2$ is often enough.

### How fast does the hat problem converge?

The error from cutting off an alternating series with shrinking terms is at most the first omitted term:

$$
\left|\,P(\text{no match}) - \frac1e\,\right| \le \frac{1}{(n+1)!}.
$$

At $n = 6$ that's $\le 1/5040 \approx 0.0002$. This is why the widget's curve flattens almost immediately.

### Going deeper: the number of matches is (nearly) Poisson

The same method gives the probability that **exactly** $k$ guests get their own hats:

$$
P(\text{exactly } k \text{ matches}) = \frac{1}{k!}\sum_{j=0}^{n-k}\frac{(-1)^j}{j!} \;\longrightarrow\; \frac{e^{-1}}{k!}.
$$

(Choose the $k$ matched guests, then derange the rest: $\binom nk D_{n-k}/n!$.) The limit is the **Poisson distribution with mean 1** ([random variables](/math/probability/random-variables/)).
The widget's histogram shows it. Many weakly dependent rare events, approximately Poisson: that's a theme we return to often.

### Euler's totient

For $n$ with distinct prime factors $p_1, \dots, p_r$, the count of $1 \le m \le n$ sharing no factor with $n$ is

$$
\varphi(n) = n\prod_{i=1}^{r}\left(1 - \frac1{p_i}\right).
$$

Inclusion–exclusion over "divisible by $p_i$", exactly as in example (b), gives the expanded form of this product. For example, $\varphi(60) = 60 \cdot \frac12 \cdot \frac23 \cdot \frac45 = 16$.

## 8. Pitfalls

- **Sign slips.** The sign of $S_k$ is $(-1)^{k+1}$ for the union, and $(-1)^k$ for "none". Write out $k = 1, 2$ to check.
- **Using it when you don't need it.** If the events are independent, "none" is a product, $\prod (1 - P(A_i))$, which is much easier. Inclusion–exclusion earns its keep when events are **dependent but symmetric**.
- **Wrong intersection.** "Divisible by 4 and by 6" is divisible by 12 (the lcm), not by 24.
- **Truncating carelessly.** A partial sum isn't the answer, but by Bonferroni it is a bound. Say which kind.

## 9. Simulation

[`sims/derangements.py`](/math/probability/inclusion-exclusion/sims/derangements/) computes $D_n$ three ways (inclusion–exclusion, the recursion $D_n = (n-1)(D_{n-1} + D_{n-2})$, and brute force over permutations for small $n$),
simulates the match count against Poisson(1), and checks the all-faces-appear probability.

## 12. Connections

- ← The two-event formula $P(A \cup B) = P(A) + P(B) - P(A \cap B)$ and the union bound come from the <Ref to="math/probability/axioms">axioms</Ref>.
- ← Each term is a count from <Ref to="math/probability/counting">counting</Ref>, and the alternating binomial sum is proved in <Ref to="math/probability/story-proofs">story proofs</Ref>.
- → The number of matches is nearly Poisson: [Poisson processes](/math/probability/poisson-processes/).
- → Expected numbers of fixed points by linearity, with no inclusion–exclusion needed: [random variables](/math/probability/random-variables/).
- → Borel–Cantelli controls unions of infinitely many events: [modes of convergence](/math/probability/modes-of-convergence/).

## Further reading

- Blitzstein & Hwang, §1.6 (de Montmort's matching problem, which is the hat check, from 1708).
- Feller, Vol. 1, Ch. IV — combination of events, with many classical applications.
- Herbert Wilf, *generatingfunctionology* — derangements and much more by generating functions (free online from the author).
