# Arithmetic and geometric sequences, and sigma notation

The tour paired first and last terms to add an arithmetic sequence, shifted and subtracted to add a geometric one, let the number of terms run to infinity, telescoped its way to $\sum k^2$, and discounted a stream of rewards. This text states and proves those formulas: the arithmetic and geometric sums, convergence of the geometric series exactly when $|r| < 1$, the rules for manipulating $\sum$, closed forms for sums of powers and for $\sum kr^k$, and the annuity formula behind loans and discounted returns.

Notation: $\sum_{k=m}^n a_k = a_m + a_{m+1} + \cdots + a_n$, and the empty sum ($n < m$) is $0$. $\mathbb N = \{1, 2, 3, \ldots\}$.

## 1. Hook: two kinds of growth

Some quantities grow by adding: a salary rising £1,000 a year, the seats in each row of a theatre, the steps of a loop that does one more thing each time. Others grow by multiplying: money at interest, a population, the number of possible passwords as you add a character. The first kind gives arithmetic sequences; the second gives geometric ones.

Their sums are the most useful closed forms in elementary mathematics. A nested loop that does $1 + 2 + \cdots + n$ operations takes $\frac{n(n + 1)}2$ steps, which is why it's "quadratic". A mortgage payment is the solution of a geometric sum. And when a reinforcement-learning agent values the future, it weights rewards by $1, \gamma, \gamma^2, \ldots$, so every value it computes is a geometric-weighted sum whose finiteness rests on one fact: $\sum\gamma^k = \frac1{1 - \gamma}$ for $|\gamma| < 1$.

## 2. Intuition: pair, shift, cancel

**Pair first with last.** In an arithmetic sequence, going one step in from each end adds $d$ to one term and takes $d$ from the other, so every pair $a_k + a_{n+1-k}$ has the same total $a_1 + a_n$. Writing the sum forwards and backwards and adding gives $n$ copies of $a_1 + a_n$, twice the sum. The sum is $n$ times the average of the first and last terms.

**Shift and subtract.** Multiplying a geometric sum by $r$ moves each term to the next position. The original and shifted sums share all but their first and last terms, so their difference is just $a - ar^n$.

**Infinite sums are limits.** "$1 + \frac12 + \frac14 + \cdots = 2$" means the partial sums $2 - \frac1{2^{n-1}}$ get as close to $2$ as you like. When the ratio is at least 1 in size, the terms don't shrink and nothing settles.

**Telescoping is cancellation in a chain.** A sum of differences $b_2 - b_1 + b_3 - b_2 + \cdots$ collapses to last minus first. Many sums that look hard are differences in disguise.

## 3. Definition

**Sequence.** A function from $\mathbb N$ (or $\{0, 1, 2, \ldots\}$) to $\mathbb R$, written $(a_k)$.

**Arithmetic sequence.** $a_{k+1} = a_k + d$ for a fixed *common difference* $d$; equivalently $a_k = a_1 + (k - 1)d$.

**Geometric sequence.** $a_{k+1} = ra_k$ for a fixed *common ratio* $r$; equivalently $a_k = ar^{k-1}$ (or $ar^k$, indexing from $0$).

**Partial sum, series.** For a sequence $(a_k)_{k\ge0}$, the partial sums are $S_n = \sum_{k=0}^{n-1}a_k$. The *series* $\sum_{k=0}^\infty a_k$ *converges* to $S$ if $S_n \to S$, that is, for every $\varepsilon > 0$ there is an $N$ with $|S_n - S| < \varepsilon$ for all $n \ge N$. Otherwise it *diverges*.

**Discounted return.** For rewards $r_0, r_1, \ldots$ and a discount factor $\gamma \in [0, 1)$, $G = \sum_{k=0}^\infty\gamma^kr_k$.

## 4. Worked examples

### (a) Arithmetic sums

$1 + 2 + \cdots + 100 = \frac{100}2\cdot101 = 5050$. The odd numbers $1 + 3 + \cdots + (2n - 1) = \frac n2(1 + 2n - 1) = n^2$. For $3, 7, 11, \ldots$: $a_{20} = 79$, and $\sum_{k=1}^{20}a_k = 820$.

How many terms of $3, 7, 11, \ldots$ add up to more than $1000$? $\frac n2(2\cdot3 + (n - 1)4) = 2n^2 + n > 1000$, so $n \ge 23$ ($2\cdot22^2 + 22 = 990$, $2\cdot23^2 + 23 = 1081$).

### (b) Geometric sums

$1 + 2 + \cdots + 2^{29} = 2^{30} - 1 = 1{,}073{,}741{,}823$. $\sum_{k=0}^93\cdot2^k = 3069$. $1 + \frac13 + \frac19 + \cdots + \frac1{3^{9}} = \frac{1 - 3^{-10}}{1 - 1/3} = 1.499975$, already within $3\times10^{-5}$ of the infinite sum $\frac32$.

### (c) Infinite geometric series

| series | $a$ | $r$ | sum |
|---|---|---|---|
| $1 + \frac12 + \frac14 + \cdots$ | $1$ | $\frac12$ | $2$ |
| $0.333\ldots = \frac3{10} + \frac3{100} + \cdots$ | $\frac3{10}$ | $\frac1{10}$ | $\frac13$ |
| $0.\overline{36}$ | $\frac{36}{100}$ | $\frac1{100}$ | $\frac4{11}$ |
| $1 - \frac12 + \frac14 - \cdots$ | $1$ | $-\frac12$ | $\frac23$ |
| $1 - 1 + 1 - \cdots$ | $1$ | $-1$ | diverges |

A ball dropped from 10 m rebounding to 60% of each height travels $10 + 2(6 + 3.6 + \cdots) = 10 + \frac{2\cdot6}{1 - 0.6} = 40$ m.

### (d) Loans and savings

Borrow $L$ at interest $i$ per period and repay $P$ at the end of each of $n$ periods. The loan is repaid when the payments, each discounted back to today, are worth $L$:
$$L = \sum_{k=1}^n\frac P{(1 + i)^k} = P\,\frac{1 - (1 + i)^{-n}}i, \qquad P = \frac{Li}{1 - (1 + i)^{-n}}.$$
For $L = £200{,}000$, $i = 0.05/12$, $n = 300$: $P = £1{,}169.18$, and the total repaid is $£350{,}754$. Saving £100 a month at 4% a year for 30 years builds $100\frac{(1 + i)^{360} - 1}i = £69{,}405$ with $i = 0.04/12$.

### (e) Discounted returns

With $\gamma = 0.9$: a reward of $1$ every step is worth $\frac1{0.1} = 10$; a single reward at step 20 is worth $0.9^{20} = 0.1216$; reward $1$ for the first 10 steps only is worth $\frac{1 - 0.9^{10}}{0.1} = 6.513$. With $\gamma = 0.99$ the constant stream is worth $100$.

## 5. Faded example

Find $\sum_{k=1}^n k(k + 1)$ in closed form.

1. Expand: $\sum k(k + 1) = \sum k^2 + \underline{\quad}$.
2. Substitute the known sums: $\frac{n(n + 1)(2n + 1)}6 + \underline{\quad}$.
3. Factor out $\frac{n(n + 1)}6$ and simplify.

<details><summary>Check</summary>

1. $\sum k^2 + \sum k$, by linearity.
2. $\frac{n(n + 1)(2n + 1)}6 + \frac{n(n + 1)}2$.
3. $\frac{n(n + 1)}6(2n + 1 + 3) = \frac{n(n + 1)(n + 2)}3$. Check at $n = 3$: $2 + 6 + 12 = 20 = \frac{3\cdot4\cdot5}3$. (It also telescopes directly: $k(k + 1) = \frac13[k(k + 1)(k + 2) - (k - 1)k(k + 1)]$.)
</details>

## 6. Quick checks

1. What is the 50th term of $2, 5, 8, \ldots$?
2. Is $2, 6, 18, 54$ arithmetic, geometric, or neither?
3. What is $\sum_{k=0}^\infty\left(\frac23\right)^k$?
4. Rewrite $\sum_{k=3}^{10}k^2$ with the index starting at $0$.

<details><summary>Answers</summary>

1. $2 + 49\cdot3 = 149$.
2. Geometric, ratio $3$.
3. $\frac1{1 - 2/3} = 3$.
4. $\sum_{j=0}^{7}(j + 3)^2$.
</details>

## 7. Theory

**Theorem 1 (arithmetic sum).** If $a_k = a_1 + (k - 1)d$, then $\sum_{k=1}^na_k = \frac n2(a_1 + a_n) = na_1 + \frac{n(n - 1)}2d$.

*Proof.* Let $S$ be the sum. Writing it in reverse order, $S = \sum_{k=1}^na_{n+1-k}$. Adding term by term, $2S = \sum_{k=1}^n(a_k + a_{n+1-k})$, and each bracket is $2a_1 + (k - 1 + n - k)d = a_1 + a_n$. So $2S = n(a_1 + a_n)$. $\square$

In particular $\sum_{k=1}^nk = \frac{n(n + 1)}2$, the $n$th *triangular number*.

**Theorem 2 (geometric sum).** For $r \ne 1$ and $n \ge 0$, $\sum_{k=0}^{n-1}ar^k = a\frac{1 - r^n}{1 - r}$. For $r = 1$ the sum is $na$.

*Proof.* Let $S = \sum_{k=0}^{n-1}ar^k$. Then $rS = \sum_{k=1}^nar^k$, and $S - rS = ar^0 - ar^n$ because every other term appears in both. Divide by $1 - r \ne 0$. $\square$

Equivalently $x^n - 1 = (x - 1)(x^{n-1} + \cdots + x + 1)$, the factorisation behind it; more generally $x^n - y^n = (x - y)\sum_{k=0}^{n-1}x^ky^{n-1-k}$.

**Lemma 3.** If $|r| < 1$ then $r^n \to 0$. If $|r| > 1$ then $|r|^n \to \infty$.

*Proof.* If $|r| > 1$, write $|r| = 1 + h$ with $h > 0$. By Bernoulli's inequality $(1 + h)^n \ge 1 + nh$ (induction: $(1 + h)^{n+1} \ge (1 + nh)(1 + h) \ge 1 + (n + 1)h$), which exceeds any bound once $n$ is large. If $0 < |r| < 1$, then $1/|r| > 1$, so $|r|^{-n} \to \infty$ and $|r^n| = 1/|r|^{-n} \to 0$. The case $r = 0$ is trivial. $\square$

**Theorem 4 (geometric series).** For $a \ne 0$, $\sum_{k=0}^\infty ar^k$ converges if and only if $|r| < 1$, and then its sum is $\frac a{1 - r}$.

*Proof.* If $|r| < 1$, Theorem 2 gives $S_n - \frac a{1 - r} = -\frac{ar^n}{1 - r}$, which tends to $0$ by Lemma 3. If $|r| \ge 1$, the terms $|ar^k| \ge |a| > 0$ don't tend to $0$. But if $S_n \to S$ then $a_n = S_{n+1} - S_n \to S - S = 0$. So the series diverges. $\square$

The proof gives the error too: stopping after $n$ terms leaves $\frac{|a||r|^n}{1 - |r|}$. That's *linear* (or geometric) convergence: each extra term multiplies the error by $|r|$, a fixed number of correct digits per $\log_{10}(1/|r|)$ terms. Iterative algorithms whose error shrinks by a constant factor each step converge "geometrically" for exactly this reason.

**Theorem 5 (manipulating sums).** For finite sums:
1. $\sum_k(\alpha a_k + \beta b_k) = \alpha\sum_ka_k + \beta\sum_kb_k$ (linearity);
2. $\sum_{k=m}^na_k = \sum_{j=m+p}^{n+p}a_{j-p}$ (shift);
3. $\sum_{k=m}^n(b_{k+1} - b_k) = b_{n+1} - b_m$ (telescoping);
4. $\sum_{i=1}^m\sum_{j=1}^na_{ij} = \sum_{j=1}^n\sum_{i=1}^ma_{ij}$ (interchange).

*Proof.* (1) and (4) are the commutative and associative laws applied to finitely many terms (the double sum adds every entry of an $m \times n$ table, by rows or by columns). (2) renames $k = j - p$. (3) by induction on $n$: for $n = m$ it reads $b_{m+1} - b_m$; adding the next term $b_{n+2} - b_{n+1}$ to $b_{n+1} - b_m$ gives $b_{n+2} - b_m$. $\square$

Interchange can fail for infinite double sums that don't converge absolutely; for those see <Ref to="math/calculus/sequences-and-series">sequences and series</Ref>.

**Theorem 6 (sums of powers).**
$$\sum_{k=1}^nk^2 = \frac{n(n + 1)(2n + 1)}6, \qquad \sum_{k=1}^nk^3 = \left(\frac{n(n + 1)}2\right)^2.$$

*Proof.* Telescope $(k + 1)^3 - k^3 = 3k^2 + 3k + 1$ over $k = 1, \ldots, n$: $(n + 1)^3 - 1 = 3\sum k^2 + \frac{3n(n + 1)}2 + n$. Solving, $\sum k^2 = \frac{2(n + 1)^3 - 2 - 3n(n + 1) - 2n}6 = \frac{(n + 1)(2(n + 1)^2 - 3n - 2)}6 = \frac{(n + 1)n(2n + 1)}6$. For cubes, telescope $(k + 1)^4 - k^4 = 4k^3 + 6k^2 + 4k + 1$ the same way, or check by induction: the claim holds for $n = 1$, and $\left(\frac{n(n + 1)}2\right)^2 + (n + 1)^3 = \frac{(n + 1)^2(n^2 + 4n + 4)}4 = \left(\frac{(n + 1)(n + 2)}2\right)^2$. $\square$

The pattern: $\sum_{k=1}^nk^p$ is a polynomial in $n$ of degree $p + 1$ with leading term $\frac{n^{p+1}}{p + 1}$, the discrete shadow of $\int_0^nx^p\,dx$.

**Theorem 7 (arithmetic-geometric sums).** For $r \ne 1$,
$$\sum_{k=0}^{n-1}kr^k = \frac{r - nr^n + (n - 1)r^{n+1}}{(1 - r)^2}, \qquad\text{and for } |r| < 1, \quad \sum_{k=0}^\infty kr^k = \frac r{(1 - r)^2}.$$

*Proof.* Let $T = \sum_{k=0}^{n-1}kr^k$. Then $T - rT = \sum_{k=1}^{n-1}r^k - (n - 1)r^n = \frac{r - r^n}{1 - r} - (n - 1)r^n$ by shift-and-subtract. Divide by $1 - r$ and simplify. For the limit, $nr^n \to 0$ when $|r| < 1$ (since $|r|^n \le \frac{c}{n^2}$ eventually, by the binomial bound $(1 + h)^n \ge \binom n2h^2$). $\square$

With $r = \frac12$, $\sum k2^{-k} = 2$: the expected number of tails before the first head in fair coin tosses is $\sum k2^{-(k+1)} = 1$.

**Theorem 8 (annuity).** A payment $P$ at the end of each of $n$ periods, discounted at rate $i > 0$ per period, is worth $P\frac{1 - (1 + i)^{-n}}i$ today, and $\frac Pi$ if it continues for ever (a *perpetuity*).

*Proof.* The value is $\sum_{k=1}^nPv^k$ with $v = \frac1{1 + i} \in (0, 1)$. By Theorem 2 this is $Pv\frac{1 - v^n}{1 - v}$, and $\frac v{1 - v} = \frac1i$. As $n \to \infty$, $v^n \to 0$. $\square$

In reinforcement learning the same sum appears with $\gamma$ for $v$: a constant reward $c$ forever has return $\frac c{1 - \gamma}$, and any rewards bounded by $R$ give $|G| \le \frac R{1 - \gamma}$. That bound is why discounted values are finite, and why $\frac1{1 - \gamma}$ is called the *effective horizon*.

### Going deeper

**Linear recurrences.** The recurrence $x_{k+1} = ax_k + b$ (a loan balance, a value estimate under a fixed policy) has the fixed point $x^* = \frac b{1 - a}$ when $a \ne 1$, and $x_k - x^* = a^k(x_0 - x^*)$. So $x_k \to x^*$ geometrically when $|a| < 1$. Unrolled, $x_k = a^kx_0 + b\sum_{j<k}a^j$, the geometric sum again. The <Ref to="rl/foundations/mdps-and-bellman">Bellman equation</Ref> $V = R + \gamma PV$ is the matrix version: $V = \sum_k(\gamma P)^kR = (I - \gamma P)^{-1}R$, a geometric series of matrices that converges because $\gamma < 1$.

**Not every series with shrinking terms converges.** The harmonic series $\sum\frac1k$ has terms tending to $0$ but diverges: $\frac13 + \frac14 > \frac12$, $\frac15 + \cdots + \frac18 > \frac12$, and so on, so $\sum_{k=1}^{2^m}\frac1k \ge 1 + \frac m2$. Its partial sums grow like $\ln n$ ($H_{100} = 5.19$, $H_{10^6} = 14.39$). Meanwhile $\sum\frac1{k^2}$ converges (to $\frac{\pi^2}6$, Euler's Basel problem). Comparing with geometric series and with integrals is how you tell them apart.

**Summation by parts.** The discrete analogue of integration by parts: $\sum_{k=m}^na_k(b_{k+1} - b_k) = a_{n+1}b_{n+1} - a_mb_m - \sum_{k=m}^n b_{k+1}(a_{k+1} - a_k)$. Theorem 7 is a special case. Graham, Knuth and Patashnik develop this "finite calculus" fully.

## 8. Pitfalls

- **Counting terms.** From $a_m$ to $a_n$ there are $n - m + 1$ terms, not $n - m$. $\sum_{k=3}^{10}$ has 8 terms.
- **Exponent off by one.** $\sum_{k=0}^{n-1}r^k$ ends at $r^{n-1}$ and equals $\frac{1 - r^n}{1 - r}$; starting at $k = 1$ instead gives $\frac{r - r^{n+1}}{1 - r}$. Write out the first and last terms before using a formula.
- **Using $\frac a{1 - r}$ when $|r| \ge 1$.** Plugging $r = 2$ gives $1 + 2 + 4 + \cdots = -1$, which is false for real sums (though it has a meaning in the 2-adic numbers).
- **Terms tending to zero isn't enough.** $\frac1k \to 0$ but $\sum\frac1k$ diverges. Terms tending to zero is necessary for convergence, not sufficient.
- **Rearranging infinite sums.** Linearity and interchange are safe for finite sums and absolutely convergent series. For $1 - \frac12 + \frac13 - \cdots$ a rearrangement can change the sum.

## 9. Simulation

[`sims/sequences.py`](sims/sequences.py) checks every number in this chapter: Gauss's sum, the arithmetic example and its 23-term threshold, the pennies and chessboard, the geometric partial sum and the infinite sums in the table, the bouncing ball, $\sum k^2$, $\sum k^3$ and $\sum k(k + 1)$ against brute force, the arithmetic-geometric formula, the loan and savings figures, the discounted returns, the harmonic numbers, and the Bellman fixed point for a small Markov chain against its geometric series.

## 12. Connections

- **← <Ref to="math/precalculus/algebra-and-equations">algebra</Ref>:** solving $S - rS = a - ar^n$ for $S$ is one linear equation.
- **← <a href="/math/precalculus/exponentials-and-logarithms/">exponentials</a>:** $r^n$ is an exponential in $n$; how many terms for a given accuracy is a logarithm.
- **→ <Ref to="math/calculus/sequences-and-series">sequences and series</Ref>:** limits made rigorous, and the ratio and comparison tests, both measured against geometric series.
- **→ <Ref to="rl/foundations/mdps-and-bellman">MDPs and the Bellman equation</Ref>:** returns are discounted sums; the value of a policy is a geometric series of matrices.
- **→** <a href="/math/proof/induction/">induction</a> proves sum formulas once you've guessed them.

## Further reading

- **Stewart, Redlin and Watson, *Precalculus*, ch. 12.** Sequences, sigma notation, arithmetic and geometric sums, annuities and induction.
- **Graham, Knuth and Patashnik, *Concrete Mathematics*, ch. 2.** The best treatment of sums anywhere: perturbation, telescoping, finite calculus and swapping orders.
- **Sutton and Barto, *Reinforcement Learning: An Introduction*, §3.3.** Where these sums become returns.
