# Divide and conquer and recurrences

The tour split problems in half and priced the result with the master theorem. This text states the
pattern and its correctness argument, proves the master theorem from the recursion tree, and works
through the four classic algorithms: Karatsuba and Strassen (fewer subproblems), closest pair (a clever
combine step) and median of medians (a clever divide step), with the recurrences solved exactly.

Notation: $T(n)$ is the worst-case cost on inputs of size $n$; $\log$ without a base is $\log_2$;
$n^{\log_b a}$ is the **critical exponent** of $T(n) = aT(n/b) + f(n)$.

## 1. Hook: Kolmogorov's conjecture

In 1960 Andrey Kolmogorov, one of the great mathematicians of the century, ran a seminar in Moscow
whose starting point was his conjecture that multiplying two $n$-digit numbers needs on the order of
$n^2$ digit operations, as the school method does. Within a week a 23-year-old student, Anatoly
Karatsuba, found a method using about $n^{1.585}$. It rests on one line of algebra and the observation
that a recursive algorithm's cost is governed by *how many* subproblems it makes. Sixty years later the
same reasoning, pushed through the fast Fourier transform, reached $O(n\log n)$.

## 2. Intuition: the recursion tree

Draw the calls as a tree: the root is the whole problem, its $a$ children the subproblems of size
$n/b$, and so on down to constant-size leaves. Write at each node the non-recursive work it does
(dividing and combining). The total cost is the sum over the whole tree.

Level $k$ has $a^k$ nodes each doing $f(n/b^k)$ work. Three things can happen as you go down. The
per-level work can *shrink* geometrically: the root dominates, and the total is about $f(n)$. It can
*stay level*: every one of the $\log_b n$ levels costs the same, and you pay a log factor. Or it can
*grow* geometrically: the leaves dominate, and there are $a^{\log_b n} = n^{\log_b a}$ of them. The
master theorem is this trichotomy made precise.

Where the picture misleads: it suggests that splitting is what makes algorithms fast. Splitting alone
does nothing; $4T(n/2) + n$ is as slow as the school method. The speed comes from needing fewer
subproblems (Karatsuba), a cheap combine step (closest pair), or a split that guarantees progress
(median of medians).

## 3. Definitions

**Divide-and-conquer algorithm.** On an instance of size $n \le n_0$, solve directly; otherwise
*divide* it into instances of sizes $n_1, \dots, n_a < n$, *conquer* them recursively, and *combine*
their solutions.

**Recurrence.** An equation such as $T(n) = aT(n/b) + f(n)$ for $n > n_0$ and $T(n) = \Theta(1)$ for
$n \le n_0$, with $a \ge 1$, $b > 1$. Floors and ceilings in $n/b$ don't change the asymptotic solution
(CLRS §4.6), and we ignore them.

**Polynomially smaller.** $f(n) = O(n^{c - \varepsilon})$ for some $\varepsilon > 0$, where
$c = \log_b a$; polynomially larger: $f(n) = \Omega(n^{c + \varepsilon})$.

**Selection.** Given $n$ distinct numbers and $k$, find the $k$-th smallest; the median is
$k = \lceil n/2\rceil$.

## 4. Worked examples

### (a) Three recurrences by the tree

$T(n) = 2T(n/2) + n$: level $k$ costs $2^k \cdot n/2^k = n$, for $\log n + 1$ levels: $\Theta(n\log n)$.
$T(n) = 3T(n/2) + n$: level $k$ costs $(3/2)^k n$, growing; the last level, $k = \log n$, costs
$3^{\log n} = n^{\log 3}$, and the geometric sum is within a factor 3 of it: $\Theta(n^{\log 3})$. The sim
evaluates the recurrence exactly and finds $T(n)/n^{\log 3} \to 3.000$. $T(n) = 2T(n/2) + n^2$:
level $k$ costs $n^2/2^k$, shrinking; the total is at most $2n^2$: $\Theta(n^2)$.

### (b) Karatsuba on 1234 × 5678

Split at $m = 2$: $a = 12$, $b = 34$, $c = 56$, $d = 78$. Then $ac = 672$, $bd = 2652$, and
$(a + b)(c + d) = 46 \cdot 134 = 6164$, so $ad + bc = 6164 - 672 - 2652 = 2840$. The product is
$672 \cdot 10^4 + 2840 \cdot 10^2 + 2652 = 7{,}006{,}652$. Three two-digit multiplications instead of
four; recursively, each of them uses three one-digit ones.

### (c) Strassen's seven products

For $\left(\begin{smallmatrix} A & B \\ C & D\end{smallmatrix}\right)\left(\begin{smallmatrix} E & F \\ G & H\end{smallmatrix}\right)$
(blocks or numbers), let
$P_1 = A(F - H)$, $P_2 = (A + B)H$, $P_3 = (C + D)E$, $P_4 = D(G - E)$, $P_5 = (A + D)(E + H)$,
$P_6 = (B - D)(G + H)$, $P_7 = (A - C)(E + F)$. Then the product is
$$\begin{pmatrix} P_5 + P_4 - P_2 + P_6 & P_1 + P_2 \\ P_3 + P_4 & P_1 + P_5 - P_3 - P_7\end{pmatrix}.$$
Check the top-right: $P_1 + P_2 = AF - AH + AH + BH = AF + BH$. With
$\left(\begin{smallmatrix}1&2\\3&4\end{smallmatrix}\right)\left(\begin{smallmatrix}5&6\\7&8\end{smallmatrix}\right)$ all seven give
$\left(\begin{smallmatrix}19&22\\43&50\end{smallmatrix}\right)$. The formulas never use commutativity, so they apply
to blocks, giving $T(n) = 7T(n/2) + 18(n/2)^2$, which is $\Theta(n^{\log 7})$.

### (d) Counting inversions

An inversion of a list is a pair $i < j$ with $x_i > x_j$; there can be $\binom{n}{2}$ of them, but they can be
counted in $O(n\log n)$. Sort and count each half recursively; then, while merging, whenever an element
of the right half is output before $r$ remaining elements of the left half, it forms exactly $r$
inversions with them. For $2, 4, 1, 3, 5$: the left half $2, 4$ has 0, the right half $1, 3, 5$ has 0,
and merging outputs 1 before $\{2, 4\}$ (2 inversions) and 3 before $\{4\}$ (1): 3 in total. This is how
rankings are compared (Kendall's tau).

## 5. Faded example

Show that the median-of-medians pivot discards many elements. Split the $n$ elements into $\lceil n/5\rceil$
groups of 5, take each group's median, and let $p$ be the median of those medians.

1. At least half of the group medians, that is at least $\underline{\quad}$ of them, are $\ge p$.
2. Each such group (except possibly $p$'s own and a final short group) contains at least $\underline{\quad}$ elements $\ge p$: its median and the two above it.
3. So at least $3\bigl(\tfrac{1}{2}\lceil n/5\rceil - 2\bigr) \ge \underline{\quad}$ elements are $\ge p$, and by symmetry as many are $\le p$.
4. Hence the recursive call after partitioning has size at most $n - (3n/10 - 6) = \underline{\quad}$.

<details><summary>Answers</summary>

1. $\lceil \tfrac{1}{2}\lceil n/5\rceil\rceil$. 2. 3. 3. $3n/10 - 6$. 4. $7n/10 + 6$. The recurrence is $T(n) \le T(\lceil n/5\rceil) + T(7n/10 + 6) + O(n)$, and since $1/5 + 7/10 < 1$ the sizes shrink geometrically in total: $T(n) = O(n)$ (Theorem 3).

</details>

## 6. Quick checks

1. Solve $T(n) = 9T(n/3) + n$ and $T(n) = T(2n/3) + 1$.
2. Why is Karatsuba not used for 10-digit numbers?
3. Mergesort's merge does at most $n - 1$ comparisons. Why is $T(n) = 2T(n/2) + n - 1$ still $\Theta(n\log n)$ and not less?
4. Does the master theorem solve $T(n) = 2T(n/2) + n/\log n$?

<details><summary>Answers</summary>

1. $\log_3 9 = 2 > 1$: $\Theta(n^2)$. $a = 1$, $b = 3/2$, $\log_b a = 0$, $f = 1 = \Theta(n^0)$: $\Theta(\log n)$.
2. The extra additions and bookkeeping cost more than the saved multiplication below a threshold (dozens of machine words in practice), so libraries switch to the school method for small sizes.
3. Every level of the recursion tree still costs about $n$; the constant changes, the shape doesn't. (The sim counts $0.92\,n\log n$ comparisons at $n = 2^{16}$.)
4. No: $n/\log n$ is smaller than $n^{\log_2 2} = n$, but not *polynomially* smaller. The tree gives level $k$ cost $n/(\log n - k)$, summing to $n\,H_{\log n} = \Theta(n\log\log n)$.

</details>

## 7. Theory

### The pattern is correct by induction

For a divide-and-conquer algorithm, correctness is **strong induction on size**: the base case is
checked directly; if the recursive calls return correct answers on the smaller instances (induction
hypothesis), the combine step must produce a correct answer for the whole. For mergesort the combine
step's correctness is the merge invariant: the output so far is the smallest elements of both halves,
in order. The cost is then a recurrence.

### The master theorem

**Theorem 1.** Let $a \ge 1$, $b > 1$, $c = \log_b a$, and $T(n) = aT(n/b) + f(n)$, $T(1) = \Theta(1)$.
1. If $f(n) = O(n^{c - \varepsilon})$ for some $\varepsilon > 0$, then $T(n) = \Theta(n^c)$.
2. If $f(n) = \Theta(n^c\log^k n)$ with $k \ge 0$, then $T(n) = \Theta(n^c\log^{k+1} n)$.
3. If $f(n) = \Omega(n^{c + \varepsilon})$ for some $\varepsilon > 0$, and $af(n/b) \le \gamma f(n)$ for some $\gamma < 1$ and large $n$, then $T(n) = \Theta(f(n))$.

*Proof (for $n$ a power of $b$).* Unrolling, with $L = \log_b n$ levels,
$$T(n) = \Theta(n^c) + \sum_{i=0}^{L-1} a^i f(n/b^i),$$
the first term being the $a^L = n^c$ leaves. *Case 1:* $a^if(n/b^i) \le Ca^i(n/b^i)^{c-\varepsilon} = Cn^{c-\varepsilon}(b^{\varepsilon})^i$,
since $a/b^c = 1$. The sum is geometric with ratio $b^\varepsilon > 1$, dominated by its last term,
$O(n^{c-\varepsilon}b^{\varepsilon L}) = O(n^c)$. *Case 2:* level $i$ costs
$a^i\, \Theta\bigl((n/b^i)^c \log^k(n/b^i)\bigr) = \Theta\bigl(n^c (L - i)^k \log^k b\bigr)$, and
$\sum_{j=1}^{L} j^k = \Theta(L^{k+1})$, giving $\Theta(n^c\log^{k+1} n)$. *Case 3:* by the regularity
condition $a^if(n/b^i) \le \gamma^i f(n)$, so the sum is at most $f(n)/(1 - \gamma)$; it is at least its
first term $f(n)$, and $f(n) = \Omega(n^{c+\varepsilon})$ beats the leaves. $\square$

There are gaps between the cases, such as $f(n) = n^c/\log n$ (quick check 4). The **Akra–Bazzi theorem**
covers those and unequal splits: for $T(n) = \sum_i a_iT(b_in) + f(n)$, let $p$ solve
$\sum_i a_ib_i^p = 1$; then $T(n) = \Theta\bigl(n^p(1 + \int_1^n f(u)/u^{p+1}\,du)\bigr)$.

### Fewer subproblems: Karatsuba and Strassen

**Theorem 2.** Karatsuba's algorithm multiplies two $n$-digit numbers in $\Theta(n^{\log 3})$ digit
operations, and Strassen's multiplies two $n \times n$ matrices in $\Theta(n^{\log 7})$ arithmetic operations.

*Proof.* Karatsuba: three products of numbers with at most $\lceil n/2\rceil + 1$ digits ($a + b$ may carry),
plus $O(n)$ additions, shifts and subtractions: $T(n) = 3T(n/2 + 1) + O(n)$, which is case 1 with
$c = \log 3 \approx 1.585$ (the $+1$ doesn't change the solution). Correctness is the identity
$ad + bc = (a + b)(c + d) - ac - bd$. Strassen: seven products of $n/2$ blocks and 18 additions of
$n/2 \times n/2$ blocks: $T(n) = 7T(n/2) + \Theta(n^2)$, case 1 with $c = \log 7 \approx 2.807$. Correctness:
expand each of the four formulas of example (c). $\square$

The sim counts 86,371 digit products for two 1024-digit numbers against $1024^2 = 1{,}048{,}576$; the ratio
to $n^{\log 3} = 59{,}049$ is about 1.5 because of the carries. Toom–Cook splits into $k$ parts and uses
$2k - 1$ products, $\Theta(n^{\log_k(2k-1)})$; FFT-based methods reach $O(n\log n)$ (Harvey and van der
Hoeven, 2019). For matrices the exponent $\omega$ of the best known algorithm is now below 2.372, but
only Strassen-like methods are practical.

### A cheap combine step: closest pair

**Theorem 3.** The closest pair among $n$ points in the plane can be found in $O(n\log n)$ time.

*Proof.* Sort the points by $x$ once. Recursively: split at the median $x$-coordinate $\ell$, solve
both halves, and let $\delta$ be the smaller of the two answers. A pair closer than $\delta$ must have one
point on each side, both within $\delta$ of the line: in the strip $|x - \ell| < \delta$. Take the strip's
points sorted by $y$ (the recursion can return its points merged by $y$, keeping each level $O(n)$).
**Claim:** if $p, q$ in the strip have $|p - q| < \delta$, then $q$ is among the next 7 strip points after
$p$ in $y$-order. Indeed both lie in the $2\delta \times \delta$ rectangle above $p$'s height. Cut it into
eight $\delta/2 \times \delta/2$ squares, four on each side of the line; each square lies within one side,
where all points are at least $\delta$ apart, and a square's diameter is $\delta/\sqrt{2} < \delta$, so it
holds at most one point. Hence at most 8 points, including $p$, are in the rectangle. Checking each
strip point against the next 7 costs $O(n)$, so $T(n) = 2T(n/2) + O(n) = O(n\log n)$. $\square$

The constant 7 is a worst case; on random points the sim never needed more than 2 checks per
strip point, and about 1.4 distance computations per point overall, against $(n - 1)/2$ for brute force.

### A guaranteed split: selection in linear time

**Theorem 4 (Blum, Floyd, Pratt, Rivest, Tarjan 1973).** The $k$-th smallest of $n$ elements can be found
with $O(n)$ comparisons in the worst case.

*Proof.* By the faded example, the median-of-medians pivot leaves a recursive problem of size at most
$7n/10 + 6$, and finding the pivot is a recursive call on $\lceil n/5\rceil$ medians. So
$T(n) \le T(n/5 + 1) + T(7n/10 + 6) + an$. Guess $T(n) \le cn$; substituting gives
$T(n) \le c(n/5 + 1) + c(7n/10 + 6) + an = cn - (cn/10 - 7c - an)$, which is at most $cn$ when
$c \ge 20a$ and $n \ge 140$; smaller $n$ go into the base case. $\square$

The general principle: if the subproblem sizes add up to at most $\theta n$ with $\theta < 1$, the recursion
tree's levels shrink geometrically and the root's linear work dominates. Groups of 3 would give sizes
$n/3$ and $2n/3$, adding to $n$: $\Theta(n\log n)$, which is why the groups have five. In practice
randomised quickselect (random pivot) is faster, about $3.4n$ expected comparisons for the median
against the sim's roughly $8n$ for median of medians, but it has a quadratic worst case.

## 8. Pitfalls

- **Recursing all the way down.** Base cases of size 1 make Karatsuba, Strassen and even mergesort slower than simple methods; real implementations switch below a threshold.
- **Forgetting the combine step's cost.** Closest pair with a fresh sort of the strip at each level is $T(n) = 2T(n/2) + O(n\log n) = O(n\log^2 n)$: correct, but not the claimed bound.
- **Unbalanced splits.** Quicksort with the first element as pivot on sorted input gives $T(n) = T(n - 1) + n = \Theta(n^2)$; the analysis assumed halves.
- **Misapplying the master theorem**: to $T(n) = 2T(n/2) + n/\log n$ (a gap), or to recurrences with unequal splits like $T(n/5) + T(7n/10)$ (use Akra–Bazzi or a direct guess).
- **Numerical stability.** Strassen's extra additions and subtractions lose more floating-point accuracy than the classical method, which matters for ill-conditioned matrices.

## 9. Simulation

[`sims/divide_and_conquer.py`](/computing/algorithms/divide-and-conquer/sims/divide_and_conquer/)
counts mergesort comparisons ($0.92\,n\log n$ at $n = 2^{16}$); evaluates six recurrences exactly at
$n = 2^{10}, 2^{20}, 2^{30}$ and compares them with the master theorem's answer; runs Karatsuba on 64- to
1024-digit numbers counting digit products; checks Strassen's formulas; runs the closest-pair algorithm up
to $10^5$ points against brute force; and compares median of medians with randomised quickselect.

## 12. Connections

- **← <Ref to="computing/algorithms/sorting-and-search">sorting and search</Ref>:** mergesort, quicksort and binary search are the first examples, and $n\log n$ the benchmark.
- **← <Ref to="math/proof/induction">induction</Ref>:** correctness by strong induction, recurrences by substitution.
- **→ <a href="/math/fourier/dft-and-fft/">the FFT</a>:** the most important divide-and-conquer algorithm, $T(n) = 2T(n/2) + O(n)$.
- **→ <a href="/computing/algorithms/dynamic-programming/">dynamic programming</a>:** when subproblems overlap; Hirschberg's linear-space alignment combines both.
- **→ <a href="/computing/algorithms/parallel-algorithms/">parallel algorithms</a>:** independent subproblems run in parallel, and the recursion tree's depth is the span.

## Further reading

- Cormen, Leiserson, Rivest and Stein, *Introduction to Algorithms* (4th ed.), ch. 4 (recurrences, Strassen, master theorem with full proof) and ch. 9 (selection).
- Kleinberg and Tardos, *Algorithm Design*, ch. 5: inversions, closest pair, integer multiplication, FFT.
- Roughgarden, *Algorithms Illuminated*, Part 1: Karatsuba, the master method and linear-time selection, with lecture videos.
- Erickson, *Algorithms*, ch. 1: recursion, and the appendix on solving recurrences.
