# Randomised algorithms

The tour met the two kinds of randomised algorithm and three examples. This text makes the models precise,
proves the exact expected cost of randomised quicksort and a high-probability bound, proves Karger's success
probability and its corollary on the number of minimum cuts, proves that Miller–Rabin errs with probability at
most $1/2$ per round (and states Rabin's $1/4$), and adds Freivalds' matrix check, amplification, and the
limits of randomness.

Notation: $n$ is the input size; $\Pr$ and $\mathbb{E}$ are over the algorithm's own coin flips only, never over
the input. "With high probability" (w.h.p.) means with probability at least $1 - n^{-c}$ for a constant $c \ge 1$.
$H_n = \sum_{k=1}^n 1/k = \ln n + O(1)$.

## 1. Hook: the adversary can't see your coins

Deterministic quicksort with the first element as pivot is fast on typical data and quadratic on sorted
data, and once that is known, anyone can send you sorted data. This is not hypothetical: in 2003 Crosby and
Wallach showed that crafted inputs could make the hash tables inside programs such as Perl and the Bro intrusion
detector degrade into linear chains, and in 2011 the same attack took down web frameworks in PHP, Java, Python and
Ruby with a few kilobytes of form data. Perl, Python and Ruby fixed it the same way: choose the hash function at
random when the program starts. An adversary who doesn't know your coin flips cannot construct a bad input,
because no input is bad for most coin flips.

## 2. Intuition: random choices are usually good choices

Many algorithms need a "good" choice: a pivot near the middle, an edge outside the minimum cut, a number that
exposes a composite. Finding a provably good one deterministically can be hard; but if a large fraction of
choices are good, picking at random finds one with constant probability, and trying a few times finds one
almost surely. The analysis then rests on one tool more than any other, **linearity of expectation**: write
the cost as a sum of simple indicator variables, even dependent ones, and add up their probabilities.

Where the picture misleads: "random" does not mean "average case". An average-case analysis assumes the
*input* is random, which an adversary or an unlucky user can violate. A randomised algorithm's guarantee holds
for *every* input; only the algorithm's own coins are averaged over.

## 3. Definitions

**Randomised algorithm.** An algorithm that may read independent uniformly random bits. For a fixed input,
its running time and output are random variables.

**Las Vegas.** The output is always correct; the running time $T$ is random. We bound $\mathbb{E}[T]$ for the worst input.

**Monte Carlo.** The running time is bounded deterministically; the output is wrong with probability at most
$\varepsilon$ on every input. **One-sided error**: errors happen only on one kind of input (Miller–Rabin never rejects
a prime). **Two-sided error**: errors may go either way, with $\varepsilon < 1/2$ bounded away from $1/2$.

**Complexity classes.** ZPP (Las Vegas, expected polynomial time), RP (one-sided Monte Carlo), BPP (two-sided,
$\varepsilon \le 1/3$). P $\subseteq$ ZPP $=$ RP $\cap$ coRP $\subseteq$ BPP.

**Global minimum cut.** For an undirected connected multigraph, a partition of $V$ into two nonempty parts
minimising the number of crossing edges; that number $\lambda(G)$ is the edge connectivity.

**Contraction.** Contracting edge $uv$ merges $u$ and $v$ into one vertex, keeps parallel edges, and deletes the
loops formed by edges between $u$ and $v$.

**Strong liar.** For odd $n$ with $n - 1 = 2^s d$, $d$ odd, a base $a$ with $1 \le a < n$ is a strong liar if
$a^d \equiv 1$ or $a^{2^i d} \equiv -1 \pmod n$ for some $0 \le i < s$; otherwise $a$ is a **witness**.

## 4. Worked examples

### (a) Quicksort on four elements

With $z_1 < z_2 < z_3 < z_4$, neighbours ($j - i = 1$) are always compared, pairs at distance 2 with probability
$2/3$, and $z_1, z_4$ with probability $1/2$. Expected comparisons: $3 \cdot 1 + 2 \cdot \tfrac23 + 1 \cdot \tfrac12 = \tfrac{29}{6} \approx 4.83$,
and indeed $2(n + 1)H_n - 4n = 10 \cdot \tfrac{25}{12} - 16 = \tfrac{29}{6}$. The minimum is 4: a first pivot $z_2$ or $z_3$ costs 3 and leaves one side of size 1 and one of size 2, which costs 1 more. The
maximum is 6: an end element as pivot every time, $3 + 2 + 1$.

### (b) Karger on a square with a diagonal

Vertices $a, b, c, d$ with edges $ab, bc, cd, da, ac$. The minimum cuts are $\{b\}$ and $\{d\}$, each cutting 2 edges.
Running the contraction over all $5!$ edge orders, $\{b\}$ comes out with probability $3/10$ and $\{d\}$ with $3/10$,
so a minimum cut with probability $3/5$, against the guaranteed $1/\binom42 = 1/6$ for each. The other $2/5$ of
runs return cuts of size 3.

### (c) Miller–Rabin on 561

$561 - 1 = 560 = 2^4 \cdot 35$. For $a = 2$: $2^{35} \equiv 263$, then squaring gives $166, 67, 1, 1$. The sequence reaches 1
from 67, which is a square root of 1 other than $\pm 1$. That is impossible modulo a prime, so 561 is
composite, and in fact $\gcd(67 - 1, 561) = 33$ and $\gcd(67 + 1, 561) = 17$ expose factors. Fermat's test with $a = 2$
would have seen only $2^{560} \equiv 1$ and passed. Of the 560 bases, 320 are Fermat liars and only 10 are strong
liars: $1, 50, 101, 103, 256, 305, 458, 460, 511, 560$.

## 5. Faded example

Prove that Karger's contraction returns a fixed minimum cut $C$, with $|C| = k$, with probability at least
$2/(n(n - 1))$.

1. While $C$ survives, every super-vertex has degree at least $k$, because $\underline{\quad}$.
2. So when $j$ super-vertices remain, the multigraph has at least $\underline{\quad}$ edges.
3. Given that $C$ has survived so far, the next contraction destroys it with probability at most $\underline{\quad}$.
4. Contractions run from $j = n$ down to $j = 3$, so $\Pr[C \text{ survives}] \ge \prod_{j=3}^{n}(1 - 2/j) = \underline{\quad}$.

<details><summary>Answers</summary>

1. its edges to the rest form a cut of the original graph (a super-vertex is a set of original vertices), and every cut has at least $k$ edges. 2. $jk/2$, by summing degrees. 3. $k/(jk/2) = 2/j$. 4. $\frac{2}{n(n - 1)}$: the product $\prod_{j=3}^n \frac{j - 2}{j}$ telescopes, since the numerators $1 \cdots (n - 2)$ cancel against the denominators $3 \cdots n$ except $1 \cdot 2$ and $(n - 1)n$.

</details>

## 6. Quick checks

1. A Las Vegas algorithm has expected running time $T$. Turn it into a Monte Carlo algorithm with running time $2T$. What is its error?
2. Randomised quickselect expects $O(n)$ comparisons. Why can't you just run randomised quicksort and claim $O(n)$?
3. If Karger's algorithm finds the minimum cut with probability $p$, how many independent runs make the failure probability at most $\delta$?
4. Why does Miller–Rabin choose $a$ at random rather than trying $a = 2, 3, 5, \dots$ in order?

<details><summary>Answers</summary>

1. Stop after $2T$ steps and output "don't know" (or anything). By Markov's inequality $\Pr[\text{time} > 2T] \le 1/2$, so the error is at most $1/2$ (and repeating $k$ times gives $2^{-k}$).
2. Quicksort's expected cost is $\Theta(n\log n)$ on every input; quickselect recurses into only one side, so its sizes form a geometrically shrinking sequence in expectation.
3. $\lceil\ln(1/\delta)/p\rceil$ runs suffice, since $(1 - p)^t \le e^{-pt}$.
4. For a fixed list of small bases, composites that fool all of them exist (3215031751 fools 2, 3, 5 and 7), and an adversary can supply one. A random base is a witness with probability at least $3/4$ for *every* odd composite. (Fixed bases are fine for bounded $n$: the first 12 primes suffice below $3.3 \times 10^{24}$.)

</details>

## 7. Theory

### Randomised quicksort

**Theorem 1.** On any input of $n$ distinct keys, randomised quicksort makes exactly $2(n + 1)H_n - 4n$ comparisons in
expectation.

*Proof.* Let $X_{ij}$ indicate that $z_i$ and $z_j$ ($i < j$) are compared. Comparisons are only with the pivot, which is then
excluded from both sides, so each pair is compared at most once and the total is $\sum_{i<j} X_{ij}$. Consider
$Z_{ij} = \{z_i, \dots, z_j\}$. Until some element of $Z_{ij}$ is chosen as a pivot, all of $Z_{ij}$ lies in the same subarray
(pivots outside it don't separate it). The first pivot from $Z_{ij}$ is uniform over its $j - i + 1$ elements (each pivot is
uniform over its subarray, which contains all of $Z_{ij}$). If it is $z_i$ or $z_j$ they are compared; otherwise they are
separated forever. So $\mathbb{E}[X_{ij}] = 2/(j - i + 1)$ and, with $k = j - i + 1$,

$$
\mathbb{E}\Bigl[\sum_{i<j} X_{ij}\Bigr] = \sum_{k=2}^{n} (n - k + 1)\frac{2}{k} = 2(n + 1)\sum_{k=2}^n \frac1k - 2(n - 1) = 2(n + 1)(H_n - 1) - 2n + 2 = 2(n + 1)H_n - 4n. \ \square
$$

Expectation alone allows rare slow runs; in fact they are very rare.

**Theorem 2.** With probability at least $1 - 1/n^2$, randomised quicksort makes at most $24\,n\ln n$ comparisons.

*Proof.* Fix an element $x$ and follow the subarrays containing it. Call a level *good* if its pivot lies in the middle half
of the current subarray; this has probability at least $1/2$ independently of the past, and after a good level $x$'s
subarray has at most $3/4$ of its size. So after $\log_{4/3} n < 3.48\ln n$ good levels $x$ is alone. In $L = 24\ln n$
levels the number of good ones stochastically dominates a Binomial$(L, 1/2)$ with mean $\mu = 12\ln n$, and by the
Chernoff bound $\Pr[X \le (1 - \delta)\mu] \le e^{-\delta^2\mu/2}$ with $1 - \delta = 0.29$, the chance of fewer than $3.48\ln n$
good levels is at most $e^{-0.25 \cdot 12\ln n} = n^{-3}$. By a union bound, with probability at least $1 - n^{-2}$ every element
is at depth at most $24\ln n$. Each element is compared once per level it takes part in (with that level's pivot), so the
total is at most $24\,n\ln n$. $\square$

### Las Vegas, Monte Carlo and amplification

**Proposition 3.**
1. A Las Vegas algorithm with expected time $T$, stopped after $cT$ steps, is a Monte Carlo algorithm that fails with probability at most $1/c$ (Markov's inequality).
2. A Monte Carlo algorithm with running time $T$ and success probability $p$, whose answers can be verified in time $V$, gives a Las Vegas algorithm with expected time $(T + V)/p$: repeat until verified (a geometric number of trials).
3. *One-sided error* $\varepsilon$: $k$ independent runs, answering "yes" if any run does, err with probability at most $\varepsilon^k$.
4. *Two-sided error* $\varepsilon = 1/2 - \gamma$: the majority of $k$ runs errs with probability at most $e^{-2\gamma^2 k}$ (Hoeffding), so $O(\log(1/\delta)/\gamma^2)$ runs give error $\delta$.

*Proof.* (1) and (2) are as stated. (3): independence. (4): the majority errs only if at most $k/2$ runs are correct,
while the expected number correct is $(1/2 + \gamma)k$; Hoeffding bounds that deviation by $e^{-2\gamma^2k}$. $\square$

### Karger's minimum cut

**Theorem 4 (Karger 1993).** For any fixed minimum cut $C$, the contraction algorithm returns $C$ with probability at
least $1/\binom{n}{2}$.

*Proof.* The faded example: the algorithm returns $C$ exactly when no edge of $C$ is ever contracted. $\square$

**Corollary 5.** A connected graph on $n$ vertices has at most $\binom{n}{2}$ minimum cuts.

*Proof.* The events "the algorithm returns $C$" for different minimum cuts $C$ are disjoint, and each has probability at
least $1/\binom{n}{2}$; probabilities sum to at most 1. The cycle $C_n$ shows this is tight: any two of its $n$ edges form a
minimum cut, $\binom{n}{2}$ in all. $\square$

**Implementation and running time.** Contracting a uniformly random remaining edge, $n - 2$ times, has the same
distribution as taking a uniformly random ordering of the original edges and processing it like Kruskal's algorithm
(skip an edge whose ends are already merged, which is a loop), stopping at two components. With union–find one run
costs $O(m\,\alpha(n))$ after an $O(m)$ shuffle. Repeating $\binom{n}{2}\ln n$ times and keeping the best cut fails with
probability at most $(1 - 1/\binom{n}{2})^{\binom{n}{2}\ln n} \le e^{-\ln n} = 1/n$, in $O(n^2 m\log n)$ total time.

**Karger–Stein.** Most of the failure risk is in the last contractions, when few vertices remain. So contract only
down to $\lceil 1 + n/\sqrt2\rceil$ vertices (a cut survives with probability about $1/2$), make two independent copies,
and recurse on each. The success probability satisfies $P(n) \ge 1 - (1 - \tfrac12 P(n/\sqrt2))^2$, which solves to
$\Omega(1/\log n)$, and the time satisfies $T(n) = 2T(n/\sqrt2) + O(n^2) = O(n^2\log n)$. With $O(\log^2 n)$ repetitions:
$O(n^2\log^3 n)$ for a w.h.p. correct minimum cut, against $n - 1$ maximum flows for the deterministic approach.

### Primality testing

**Lemma 6.** If $p$ is an odd prime and $x^2 \equiv 1 \pmod p$, then $x \equiv \pm 1 \pmod p$.

*Proof.* $p \mid (x - 1)(x + 1)$, and $p$ is prime, so it divides one of the factors. $\square$

**Theorem 7.** If $n$ is an odd prime, every $a \in \{1, \dots, n - 1\}$ is a strong liar.

*Proof.* By Fermat, $a^{2^s d} = a^{n-1} \equiv 1$. Walk down the sequence $a^{2^s d}, a^{2^{s-1}d}, \dots, a^d$: each term is a square root of
the one after it. Either all terms are 1, so $a^d \equiv 1$, or there is a last term that is 1 whose predecessor (its square
root) is not 1; by Lemma 6 that predecessor is $-1$, of the form $a^{2^i d}$ with $i < s$. $\square$

**Theorem 8.** If $n$ is an odd composite, at most $(n - 1)/2$ bases are strong liars. (Rabin and Monier proved the sharper
bound $(n - 1)/4$; the sim finds the worst case below 3000 to be $n = 9$, with exactly a quarter.)

*Proof.* Liars are coprime to $n$ (if $g = \gcd(a, n) > 1$ then $a^{n-1} \not\equiv 1$, since $g$ divides $a^{n-1}$ but not 1), so they lie in the
group $\mathbb{Z}_n^*$ of size $\varphi(n) \le n - 1$. It suffices to put them inside a proper subgroup, which has at most half of the
group's elements (Lagrange).

*Case $n = p^e$, $e \ge 2$.* Every strong liar is a Fermat liar, $a^{n-1} \equiv 1$. The group $\mathbb{Z}_{p^e}^*$ is cyclic of order
$p^{e-1}(p - 1)$, so the solutions of $a^{n-1} = 1$ number $\gcd(n - 1, p^{e-1}(p - 1))$, which equals $\gcd(p^e - 1, p - 1) = p - 1$ (as $p \nmid p^e - 1$ and $p - 1 \mid p^e - 1$).
Their fraction is $(p - 1)/(p^e - 1) \le 1/(p + 1) \le 1/4$.

*Case $n = n_1 n_2$ with $\gcd(n_1, n_2) = 1$, $n_1, n_2 > 1$.* Let $j$ be the largest index $< s$ such that some liar $v$ has
$v^{2^j d} \equiv -1$; it exists since $a = -1$ has $(-1)^d = -1$ ($d$ odd). Let $e = 2^j d$ and
$B = \{x \in \mathbb{Z}_n^* : x^e \equiv \pm 1 \pmod n\}$, a subgroup (closed under products, and finite). Every liar $a$ is in $B$: if
$a^d \equiv 1$ then $a^e \equiv 1$; if $a^{2^i d} \equiv -1$ then $i \le j$ by maximality, and $a^e \equiv -1$ or $1$. To see $B$ is proper, take by
the Chinese remainder theorem $w \equiv v \pmod{n_1}$ and $w \equiv 1 \pmod{n_2}$. Then $w \in \mathbb{Z}_n^*$, $w^e \equiv -1 \pmod{n_1}$ and
$w^e \equiv 1 \pmod{n_2}$. So $w^e \not\equiv 1 \pmod n$ (look mod $n_1 \ge 3$) and $w^e \not\equiv -1 \pmod n$ (look mod $n_2 \ge 3$): $w \notin B$. $\square$

Every odd composite falls into one of the two cases, so $k$ independent random bases all lie with probability at most
$2^{-k}$ by Theorem 8, and $4^{-k}$ by Rabin's bound. Each round is one modular exponentiation, $O(\log n)$
multiplications of $O(\log n)$-bit numbers: $O(k\log^3 n)$ bit operations with school multiplication. Assuming the
generalised Riemann hypothesis, testing every $a \le 2\ln^2 n$ is a deterministic test (Miller 1976); unconditionally,
AKS (2002) is deterministic polynomial, but much slower in practice.

### Verifying a matrix product

**Theorem 9 (Freivalds 1977).** Let $A, B, C$ be $n \times n$ matrices over a field with $AB \ne C$, and let $x \in \{0, 1\}^n$ be
uniform. Then $\Pr[A(Bx) = Cx] \le 1/2$. Each test costs $O(n^2)$.

*Proof.* Let $D = AB - C \ne 0$, with $d_{ij} \ne 0$. $(Dx)_i = d_{ij}x_j + \sum_{l \ne j} d_{il}x_l$. Condition on all $x_l$, $l \ne j$ (the
*principle of deferred decisions*): the sum is fixed, and at most one of the two values of $x_j$ makes $(Dx)_i = 0$.
So $\Pr[Dx = 0] \le \Pr[(Dx)_i = 0] \le 1/2$. $\square$

Twenty rounds check a product in $O(n^2)$ time with error below $10^{-6}$, while computing it costs $O(n^{2.37})$ at best.
The same idea, with $x$ drawn from a large set $S$, is the Schwartz–Zippel lemma: a nonzero polynomial of degree $d$
vanishes at a uniform point of $S^n$ with probability at most $d/|S|$. It underlies polynomial identity testing, one
of the problems in BPP not known to be in P.

### What randomness can't do

**Yao's principle.** The expected cost of the best randomised algorithm on its worst input is at least the expected cost
of the best deterministic algorithm on any fixed input distribution. This is how lower bounds for randomised
algorithms are proved: choose a hard distribution. For example, any comparison-based randomised sorting algorithm
still needs $\Omega(n\log n)$ expected comparisons on some input.

**Derandomisation.** It is widely conjectured that BPP $=$ P: under plausible circuit lower bounds, pseudorandom
generators can replace the coins (Impagliazzo and Wigderson 1997). Primality, once the flagship of randomised
algorithms, was derandomised by AKS. The <a href="/computing/theory/pseudorandomness/">pseudorandomness</a>
chapter takes this up.

## 8. Pitfalls

- **Randomising the input instead of the algorithm.** Shuffling once and running deterministic quicksort is fine, but "the data is probably random" is an assumption, not a guarantee.
- **Weak or predictable randomness.** A hash seed from the clock, or `rand()` with a fixed seed, gives an adversary the coins. Use the system's cryptographic source for anything exposed to attackers.
- **Repeating with correlated runs.** Amplification needs independent trials; rerunning with the same seed repeats the same answer.
- **Confusing expected and high-probability bounds.** An $O(n\log n)$ expectation allows rare slow runs; Theorem 2 is the stronger statement.
- **Fermat's test on its own.** Carmichael numbers fool it for every coprime base. Use Miller–Rabin.
- **Fixed bases for large $n$.** Deterministic base sets are proven only up to certain bounds; beyond them use random bases.

## 9. Simulation

[`sims/randomised.py`](/computing/algorithms/randomised-algorithms/sims/randomised/) runs randomised quicksort for
$n = 100, 1000, 10\,000$ (means within 1% of $2(n + 1)H_n - 4n$; the worst of 30 runs at $n = 10^4$ is only 9% above
the mean, against 499,500 comparisons for a first-element pivot on sorted input of 1000); runs Karger on a
12-vertex graph of two clusters (minimum cut 2 found in 52% of runs, against the guarantee 1.5%) and checks on the
10-cycle that each of its 45 minimum cuts appears with probability $1/45$; counts Fermat and strong liars (561: 320
against 10; the worst fraction below 3000 is exactly $1/4$, at $n = 9$); tests $2^{89} - 1$ (prime) and
$(2^{61} - 1)(2^{31} - 1)$ (composite); and catches a single wrong entry in a $60 \times 60$ product with Freivalds' test
in 50% of single rounds.

## 12. Connections

- **← <Ref to="computing/algorithms/sorting-and-search">sorting and search</Ref>:** quicksort and quickselect, whose worst cases randomness defuses.
- **← <Ref to="math/probability/random-variables">random variables</Ref>:** indicators, linearity of expectation and Markov's inequality do almost all the work; <a href="/math/probability/concentration/">concentration</a> supplies Chernoff and Hoeffding.
- **← <Ref to="math/number-theory/modular-arithmetic">modular arithmetic</Ref>:** Fermat's little theorem, fast exponentiation and the Chinese remainder theorem behind Miller–Rabin.
- **→ <a href="/computing/data-structures/hash-tables/">hash tables</a> and <a href="/computing/data-structures/probabilistic-data-structures/">probabilistic data structures</a>:** universal hashing, Bloom filters and sketches are randomised algorithms with Monte Carlo guarantees.
- **→ <a href="/computing/algorithms/network-flow/">network flow</a>:** the deterministic route to minimum cuts, one $s$–$t$ cut at a time.
- **→ <a href="/computing/theory/pseudorandomness/">pseudorandomness</a>:** whether BPP $=$ P, and how to stretch a few random bits into many.

## Further reading

- Motwani and Raghavan, *Randomized Algorithms* (1995): the standard reference.
- Mitzenmacher and Upfal, *Probability and Computing* (2nd ed., 2017), ch. 1–4: a gentler route with Chernoff bounds.
- Kleinberg and Tardos, *Algorithm Design*, ch. 13.
- Karger, "Global min-cuts in RNC" (1993) and Karger and Stein, "A new approach to the minimum cut problem" (1996).
- Rabin, "Probabilistic algorithm for testing primality" (1980).
