# Complexity and big-O

The tour compared two programs by counting their steps and keeping the fastest-growing term. This
text makes that precise. It defines the asymptotic notations with their quantifiers, fixes the
machine model that says what a "step" is, separates the three meanings of "running time", and
proves the master theorem for divide-and-conquer recurrences.

Throughout, $f, g$ are functions from the positive integers to the non-negative reals, and $\log$
without a base means $\log_2$.

## 1. Hook: the program that looked slower

Program A takes $100\,n\log_2 n$ steps, program B takes $n^2$. On a machine doing $10^9$ simple
steps a second:

| $n$ | A: $100\,n\log_2 n$ | B: $n^2$ |
|---|---|---|
| $10$ | 3.3 µs | 0.1 µs |
| $10^3$ | 1.0 ms | 1.0 ms |
| $10^6$ | 2.0 s | 17 min |
| $10^9$ | 50 min | 32 years |

B wins on small inputs and A wins on everything after $n = 997$. Every claim in this chapter is
about that second regime: what happens as $n$ grows, which is where the time actually goes.

## 2. Intuition: dominance, and why constants are dropped

If $f(n)/g(n) \to 0$, then for *any* constant $c$ the function $c\,f$ eventually falls below $g$
and stays there. Constants change *where* the crossover is, never *whether* it happens. That is
the reason to drop them. A second reason is that they aren't properties of the algorithm: the same
algorithm compiled differently, or run on a different machine, changes every constant by a factor
of 2 or 10, but it doesn't change $n^2$ into $n\log n$.

The picture has limits, and a working programmer meets them daily:

- **Constants matter below the crossover.** Library sorts switch to insertion sort for subarrays
  of about 16 items, because its tiny constant beats merge sort's there.
- **Some asymptotic winners never win.** An algorithm whose crossover is at $n = 10^{30}$ is a
  theorem, not a tool (see the fun facts).
- **The model hides memory.** Two algorithms with the same count can differ by a large factor in
  time because one reads memory in order and the other jumps around (§3).

## 3. Definition: notation, model and cost

**Asymptotic notation.** For $f, g \ge 0$:

$$
\begin{aligned}
f = O(g) &\iff \exists\, c > 0,\ n_0\ \ \forall n \ge n_0:\ f(n) \le c\,g(n), \\
f = \Omega(g) &\iff \exists\, c > 0,\ n_0\ \ \forall n \ge n_0:\ f(n) \ge c\,g(n), \\
f = \Theta(g) &\iff f = O(g) \text{ and } f = \Omega(g), \\
f = o(g) &\iff \forall\, c > 0\ \ \exists\, n_0\ \ \forall n \ge n_0:\ f(n) \le c\,g(n), \\
f = \omega(g) &\iff g = o(f).
\end{aligned}
$$

The "$=$" is a convention: $O(g)$ is a *set* of functions and $f = O(g)$ means $f \in O(g)$. It is
not symmetric: $n = O(n^2)$ but $n^2 \ne O(n)$. When $g(n) > 0$ eventually, $f = o(g)$ is the same
as $f(n)/g(n) \to 0$.

**The word-RAM model.** Memory is an array of words of $w$ bits, with $w \ge \log_2 n$ so that a
word can hold an index into the input. Each of these costs one unit: an arithmetic or bitwise
operation on words, a comparison, a read or write of one word at a computed address, and a jump.
The **running time** of an algorithm on an input is the number of units it uses. The requirement
$w = O(\log n)$, or at least that words are not unboundedly large, stops the model from cheating: a
machine with unbounded words could add two $n$-digit numbers in one step.

**Three kinds of running time.** Let $t(x)$ be the cost on input $x$ and $|x|$ its size.

- *Worst case:* $T(n) = \max_{|x| = n} t(x)$. A bound on $T$ is a guarantee for every input.
- *Average case* under a distribution $D_n$ on inputs of size $n$: $\bar T(n) = \mathbb E_{x\sim D_n}\, t(x)$.
- *Expected* (for a randomised algorithm with random bits $r$): $T_{\mathbb E}(n) = \max_{|x| = n} \mathbb E_r\, t(x, r)$. The
  maximum is over inputs, the expectation over the algorithm's own coins. This is a worst-case
  guarantee about an average over coins, which is why it is much stronger than average case.

## 4. Worked examples

### (a) A polynomial, with explicit constants

$f(n) = 3n^2 + 10n + 7$. For $n \ge 10$ we have $10n \le n^2$ and $7 \le n^2$, so
$3n^2 \le f(n) \le 5n^2$. Hence $f = \Theta(n^2)$ with $c = 5$, $n_0 = 10$ for the upper bound and
$c = 3$, $n_0 = 1$ for the lower bound. In general a polynomial of degree $k$ with positive leading
coefficient is $\Theta(n^k)$.

### (b) $\log n! = \Theta(n\log n)$

Upper: $n! \le n^n$, so $\log n! \le n\log n$. Lower: the largest $\lceil n/2\rceil$ factors of $n!$
are each at least $n/2$, so $n! \ge (n/2)^{n/2}$ and $\log n! \ge \tfrac n2\log\tfrac n2 = \tfrac n2\log n - \tfrac n2$,
which is at least $\tfrac14 n\log n$ once $\log n \ge 2$, i.e. $n \ge 4$. This is the number behind
the sorting lower bound in the next chapter. (Stirling gives the sharper $\log n! = n\log n - n\log e + O(\log n)$.)

### (c) Counting loops

```python
count = 0
for i in range(n):            # n iterations
    for j in range(i + 1, n): # n - 1 - i iterations
        count += 1            # runs sum_{i=0}^{n-1} (n-1-i) = n(n-1)/2 times
```

The inner body runs $\sum_{i=0}^{n-1}(n-1-i) = n(n-1)/2 = \Theta(n^2)$ times: once for each pair
$i < j$.

```python
i = 1
while i <= n:   # runs for i = 1, 2, 4, ..., 2^k <= n
    i *= 2
```

This loop runs $\lfloor\log_2 n\rfloor + 1 = \Theta(\log n)$ times.

```python
for i in range(1, n + 1):
    for j in range(0, n, i):  # ceil(n / i) iterations
        ...
```

The body runs $\sum_{i=1}^n \lceil n/i\rceil$ times, between $nH_n$ and $nH_n + n$, where
$H_n = \sum_{i \le n} 1/i$ is the harmonic number. Since $\ln(n+1) \le H_n \le 1 + \ln n$, the
total is $\Theta(n\log n)$. (This is the cost of the sieve-like loop "for each $i$, touch every
$i$-th item".) For $n = 1000$ the simulation counts 8,053 iterations, between $nH_n \approx 7{,}485$
and $nH_n + n \approx 8{,}485$.

### (d) Merge sort's recurrence, unrolled

$T(1) = 1$ and $T(n) = 2T(n/2) + n$ for $n$ a power of 2. Unrolling $k$ times,
$T(n) = 2^kT(n/2^k) + kn$. Taking $k = \log_2 n$ gives $T(n) = n + n\log_2 n$. For
$n = 1024$: $T = 1024 + 10\cdot 1024 = 11{,}264$, which the simulation confirms by running the recurrence.

## 5. Faded example

Solve $T(n) = 3T(n/4) + n$ with $T(1) = 1$, for $n$ a power of 4, by a recursion tree.

1. Level $i$ has $\underline{\quad}$ subproblems, each of size $\underline{\quad}$.
2. So level $i$ does $\underline{\quad}$ work, a geometric series with ratio $\underline{\quad}$.
3. The series is dominated by $\underline{\quad}$, so $T(n) = \Theta(\underline{\quad})$.
4. Which case of the master theorem is this?

<details><summary>Answers</summary>

1. $3^i$ subproblems of size $n/4^i$.
2. $3^i\cdot n/4^i = n(3/4)^i$, ratio $3/4$.
3. The root: $\sum_i n(3/4)^i \le 4n$, and the leaves contribute $3^{\log_4 n} = n^{\log_4 3} \approx n^{0.79} = o(n)$. So $T(n) = \Theta(n)$.
4. Case 3: $\log_4 3 \approx 0.79 < c = 1$.

</details>

## 6. Quick checks

1. Is $n\log n = O(n^{1.01})$?
2. Why is $O(\log_2 n)$ the same set as $O(\log_{10} n)$?
3. What is wrong with "the algorithm is $O(n^2)$, so it is slow"?
4. Solve $T(n) = 2T(n/2) + 1$.

<details><summary>Answers</summary>

1. Yes: $\log n = o(n^{0.01})$ (Lemma 2 below), so $n\log n = o(n^{1.01})$.
2. $\log_2 n = (\log_2 10)\log_{10} n$, a constant multiple, and big-O absorbs constants.
3. $O$ is only an upper bound. A linear-time algorithm is also $O(n^2)$. Say $\Theta(n^2)$, and say which case.
4. $e = \log_2 2 = 1 > c = 0$: case 1, $\Theta(n)$. (A tree with $n$ leaves and constant work per node has $2n - 1$ nodes.)

</details>

## 7. Theory: comparing growth, and the master theorem

**Lemma 1 (limit test).** Suppose $g(n) > 0$ for large $n$ and $L = \lim f(n)/g(n)$ exists in $[0, \infty]$.
If $L = 0$ then $f = o(g)$, hence $f = O(g)$. If $0 < L < \infty$ then $f = \Theta(g)$. If $L = \infty$ then $f = \omega(g)$.

*Proof.* If $0 < L < \infty$, take $\varepsilon = L/2$: for large $n$, $L/2 \le f(n)/g(n) \le 3L/2$,
which gives both bounds with $c = 3L/2$ and $c = L/2$. If $L = 0$, for every $c > 0$ eventually
$f(n)/g(n) \le c$, which is the definition of $o$. The case $L = \infty$ is the same with $f$ and $g$ swapped. $\blacksquare$

The converse fails: $f(n) = (2 + \sin n)\,n$ is $\Theta(n)$ but $f(n)/n$ has no limit. Big-O is about
bounds, not limits.

**Lemma 2 (the ladder).** For constants $k > 0$, $\varepsilon > 0$ and $c > 1$:
$(\log n)^k = o(n^\varepsilon)$ and $n^k = o(c^n)$.

*Proof.* For the second, put $u_n = n^k/c^n$. Then $u_{n+1}/u_n = (1 + 1/n)^k/c \to 1/c < 1$, so
for large $n$ the ratio is below $r = (1 + 1/c)/2 < 1$ and $u_n \le C r^n \to 0$. For the first,
substitute $n = 2^m$: $(\log n)^k/n^\varepsilon = m^k/(2^\varepsilon)^m$, which tends to 0 by the
second part with $c = 2^\varepsilon > 1$. $\blacksquare$

So every polylogarithm is beaten by every polynomial, and every polynomial by every exponential,
however the constants are chosen. This is the ladder from the tour.

**Theorem 3 (master theorem, polynomial form).** Let $a \ge 1$, $b \ge 2$ be integers, $c \ge 0$,
and let $T$ satisfy $T(1) = \Theta(1)$ and $T(n) = aT(n/b) + f(n)$ for $n$ a power of $b$, where
$f(n) = \Theta(n^c)$. Put $e = \log_b a$. Then

$$
T(n) = \begin{cases} \Theta(n^e) & e > c,\\ \Theta(n^c\log n) & e = c,\\ \Theta(n^c) & e < c.\end{cases}
$$

*Proof.* Let $n = b^m$. Unrolling the recurrence $m$ times (by induction on $j$,
$T(n) = a^jT(n/b^j) + \sum_{i<j}a^if(n/b^i)$) gives

$$
T(n) = a^m\,T(1) + \sum_{i=0}^{m-1} a^i f\!\left(\frac{n}{b^i}\right).
$$

The first term is $\Theta(a^m) = \Theta(a^{\log_b n}) = \Theta(n^{\log_b a}) = \Theta(n^e)$, using
$a^{\log_b n} = n^{\log_b a}$ (take $\log_b$ of both sides). For the sum, $f = \Theta(n^c)$ gives
constants $0 < c_1 \le c_2$ with $c_1 x^c \le f(x) \le c_2x^c$ for all $x \ge 1$ (adjusting the
constants to cover the finitely many small $x$). So the sum lies between $c_1S$ and $c_2S$, where

$$
S = \sum_{i=0}^{m-1} a^i\Big(\frac{n}{b^i}\Big)^c = n^c\sum_{i=0}^{m-1} r^i, \qquad r = \frac{a}{b^c}.
$$

Note $r > 1 \iff a > b^c \iff e > c$. Three cases:

- $r < 1$ ($e < c$): $1 \le \sum_{i<m} r^i \le 1/(1-r)$, so $S = \Theta(n^c)$. The leaves give $n^e = o(n^c)$, so $T = \Theta(n^c)$.
- $r = 1$ ($e = c$): $\sum_{i<m} r^i = m = \log_b n$, so $S = n^c\log_b n$, and $T = \Theta(n^c\log n)$ since the leaves give only $n^e = n^c$.
- $r > 1$ ($e > c$): $\sum_{i<m}r^i = (r^m - 1)/(r - 1) = \Theta(r^m)$, and $n^cr^m = n^c\,a^m/b^{cm} = n^c\,n^e/n^c = n^e$. So $S = \Theta(n^e)$, matching the leaves, and $T = \Theta(n^e)$. $\blacksquare$

The proof is the recursion tree with a calculator: level $i$ does $n^c r^i$ work, and the theorem
says which end of a geometric series is heaviest.

**Corollary (some famous recurrences).**

| Algorithm | Recurrence | $e$ vs $c$ | Solution |
|---|---|---|---|
| Binary search | $T(n/2) + 1$ | $0 = 0$ | $\Theta(\log n)$ |
| Merge sort | $2T(n/2) + n$ | $1 = 1$ | $\Theta(n\log n)$ |
| Karatsuba multiplication | $3T(n/2) + n$ | $1.585 > 1$ | $\Theta(n^{\log_2 3})$ |
| Strassen matrix multiplication | $7T(n/2) + n^2$ | $2.807 > 2$ | $\Theta(n^{\log_2 7})$ |
| Median of medians (simplified) | $T(n/5) + T(7n/10) + n$ | not of this form | $\Theta(n)$, by Akra–Bazzi |

### The substitution method, and its classic trap

To prove $T(n) = 2T(\lfloor n/2\rfloor) + n$ satisfies $T(n) \le Cn\log n$ for $n \ge 2$, assume it for smaller
arguments: $T(n) \le 2C\lfloor n/2\rfloor\log\lfloor n/2\rfloor + n \le Cn(\log n - 1) + n = Cn\log n - (C - 1)n \le Cn\log n$
for $C \ge 1$. Base cases $n = 2, 3$ hold for $C$ large enough. This is <Ref to="math/proof/induction">strong induction</Ref>.

The trap: "prove" $T(n) = O(n)$ by assuming $T(k) \le Ck$ and writing $T(n) \le 2C(n/2) + n = Cn + n = O(n)$.
The induction hypothesis was $T(n) \le Cn$ with the *same* $C$, and $Cn + n$ is not $\le Cn$. Inside
an induction, never write $O(\cdot)$; write the constant.

### Going deeper: floors, ceilings and Akra–Bazzi

Real recurrences have $\lfloor n/2\rfloor$ and $\lceil n/2\rceil$, and $n$ is rarely a power of $b$.
If $T$ is non-decreasing, sandwiching $n$ between consecutive powers $b^m \le n < b^{m+1}$ shows that the
three solutions still hold for all $n$, since each is a function whose value changes by at most a
constant factor between $b^m$ and $b^{m+1}$. The general master theorem allows any $f$: case 1 needs
$f = O(n^{e - \varepsilon})$, case 2 $f = \Theta(n^e)$ (with $f = \Theta(n^e\log^k n)$ giving $\Theta(n^e\log^{k+1}n)$),
and case 3 needs $f = \Omega(n^{e+\varepsilon})$ plus the regularity condition $af(n/b) \le \kappa f(n)$ for some $\kappa < 1$.

For unequal splits, the **Akra–Bazzi theorem** (1998) handles $T(n) = \sum_i a_iT(b_in) + f(n)$ with
$0 < b_i < 1$: let $p$ solve $\sum_i a_ib_i^p = 1$; then
$T(n) = \Theta\big(n^p\big(1 + \int_1^n f(u)/u^{p+1}\,du\big)\big)$. For median of medians,
$(1/5)^p + (7/10)^p = 1$ gives $p \approx 0.84 < 1$, and the integral of $u/u^{1+p}$ grows like $n^{1-p}$, so $T = \Theta(n)$.

### Going deeper: why polynomial time is the right notion of "efficient"

The **Cobham–Edmonds thesis** identifies feasible computation with polynomial time. Two facts
support it. First, closure: if $A$ runs in time $p(n)$ and calls a subroutine $B$ of time $q(n)$ on
inputs of size at most $p(n)$, the total is at most $p(n)\,q(p(n))$, still a polynomial. Second,
robustness: a single-tape Turing machine, a multi-tape one and a word-RAM simulate each other with
polynomial overhead (quadratic for multi-tape to single-tape), so P is the same class in every model.
Exponential time has neither property: one extra bit of input can double the running time. The
precise statements are in <a href="/computing/theory/complexity-classes/">complexity classes</a>.

## 8. Pitfalls

- **Reading $O$ as $\Theta$.** "Insertion sort is $O(n^2)$" is true and also true of a linear algorithm. Give tight bounds, and say which case (worst, average, expected) they describe.
- **$O$ inside an induction.** See the trap above. Constants must be named and fixed before the induction starts.
- **Summing $n$ big-Os.** $\sum_{i=1}^n O(1)$ is $O(n)$ only if one constant works for every term. $\sum_{i=1}^n O(i)$ written as "$n$ terms of $O(n)$" is fine; "$n$ terms of $O(1)$" when each term is really $\Theta(i)$ is not.
- **Unit cost for huge numbers.** Computing $n!$ by $n$ multiplications is not $O(n)$: the numbers have $\Theta(n\log n)$ bits, and the word-RAM charges by the word.
- **Exponential bases.** $\log_2 n$ and $\log_{10}n$ are interchangeable inside $O$; $2^n$ and $3^n$ are not.
- **Forgetting the memory hierarchy.** Equal step counts can mean very different times. Cache misses are the usual reason (see the simulation).

## 9. Simulation

[`sims/complexity.py`](/computing/algorithms/complexity/sims/complexity/) finds the crossovers of
$c\,n\log_2 n$ and $n^2$ for $c = 10, 100, 1000$ (59, 997 and 13,747), checks the bounds on
$\log n!$, counts the iterations of the three loops in §4(c), runs the recurrences of the corollary
table exactly for powers of the base and prints $T(n)/g(n)$ to show it settles to a constant, and
times summing an array in order and in a random order.

## 12. Connections

- **← <Ref to="math/proof/induction">induction</Ref>:** unrolling a recurrence and the substitution method are both inductions on $n$.
- **← <Ref to="math/calculus/asymptotics">asymptotics</Ref>:** the same $O$, $o$ and $\Theta$, used for limits instead of running times.
- **→ <a href="/computing/algorithms/sorting-and-search/">sorting and searching</a>:** $\log n! = \Theta(n\log n)$ becomes a lower bound for every comparison sort.
- **→ <a href="/computing/data-structures/amortised-analysis/">amortised analysis</a>:** the cost of a sequence of operations rather than one.
- **→ <a href="/computing/algorithms/divide-and-conquer/">divide and conquer</a>:** Karatsuba, Strassen, closest pair and the FFT, each solved by Theorem 3.
- **→ <a href="/computing/theory/np-completeness/">NP-completeness</a>:** the problems with no known polynomial algorithm.

## Further reading

- Erickson, *Algorithms*, appendix II: recursion trees done carefully, with many solved recurrences. Free online.
- Cormen, Leiserson, Rivest and Stein, *Introduction to Algorithms*, ch. 3–4: the definitions, the general master theorem and its proof with floors and ceilings.
- Roughgarden, *Algorithms Illuminated*, Part 1, ch. 4: the master theorem's three cases as "the tree's work goes up, stays flat, or goes down".
- Knuth, "Big Omicron and Big Omega and Big Theta" (SIGACT News, 1976): two pages on why the notation is what it is.
