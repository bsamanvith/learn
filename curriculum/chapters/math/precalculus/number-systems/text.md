# Number systems: from counting to the reals

The tour climbed from the counting numbers to the reals, proved that $\sqrt2$ is not a fraction, read a
decimal as a nest of intervals, and asked how well fractions approximate everything else. This text
states the axioms of the rationals and the reals, proves density, the irrationality of $\sqrt n$, the
equivalence "repeating decimal = fraction", the Archimedean property and the existence of $\sqrt2$ from
completeness, the triangle inequality and Dirichlet's approximation theorem, and sketches how the reals
are built.

Notation: $\mathbb N = \{0, 1, 2, \dots\}$, $\mathbb Z$ the integers, $\mathbb Q$ the rationals, $\mathbb R$ the reals.
$a \mid b$ means $a$ divides $b$. $\lfloor x\rfloor$ is the largest integer $\le x$ and $\{x\} = x - \lfloor x\rfloor \in [0, 1)$ the fractional part.

## 1. Hook: a length that no fraction measures

Take a unit square. Its diagonal has length $d$ with $d^2 = 1^2 + 1^2 = 2$. The Greeks assumed that any
two lengths are *commensurable*: both are whole multiples of some small common unit, so their ratio is a
fraction. The diagonal and the side are not. That discovery, in the 5th century BC, broke the
Pythagorean belief that "all is number" (whole numbers and their ratios), and it took until the 1870s
(Dedekind and Cantor) for mathematicians to say precisely what the number $d$ is.

The same question has a modern face. A computer stores $0.1$ as
$\frac{3602879701896397}{2^{55}}$, a fraction close to but not equal to $\frac1{10}$, so `0.1 + 0.2` prints
`0.30000000000000004`. Knowing which numbers a system can represent exactly, and how close it gets to the
rest, is the whole subject of floating point.

## 2. Intuition: filling gaps

Think of each system as a tool that answers some questions and not others.

- $\mathbb N$ answers $a + x = b$ only when $b \ge a$. Adding negatives gives $\mathbb Z$, where it always has the answer $x = b - a$.
- $\mathbb Z$ answers $ax = b$ only when $a \mid b$. Adding fractions gives $\mathbb Q$, where $ax = b$ with $a \ne 0$ always has $x = b/a$.
- $\mathbb Q$ answers $x^2 = 2$ never. Worse, the rationals below $\sqrt2$ have no largest member and the
  rationals above it have no smallest: there's a *hole* in $\mathbb Q$ exactly where $\sqrt2$ should be. $\mathbb R$ fills every hole.
- $\mathbb R$ answers $x^2 = -1$ never, because squares are $\ge 0$. Adding $i$ gives $\mathbb C$, where every polynomial has a root.

Two pictures carry most of the chapter. First, the rationals are *dense*: between any two numbers there's
a fraction, so on any drawing the rationals look like the whole line. Second, a real number is something
you can pin down to any accuracy you like, the way a decimal pins it down to within $10^{-k}$ after $k$
digits. Completeness says that if you can keep pinning, there is something there to be pinned.

The picture has limits. "Dense" doesn't mean "everything": the rationals are dense and still miss $\sqrt2$, and
in a precise sense (see §7, Going deeper) they are a vanishingly small part of the line.

## 3. Definition

**Field.** A set $F$ with operations $+$ and $\cdot$ is a *field* if both are associative and commutative,
multiplication distributes over addition, there are distinct elements $0$ and $1$ with $a + 0 = a$ and $a\cdot1 = a$,
every $a$ has an additive inverse $-a$, and every $a \ne 0$ has a multiplicative inverse $a^{-1}$.
$\mathbb Q$ is a field; $\mathbb Z$ is not ($2$ has no inverse).

**Rationals.** $\mathbb Q$ is the set of fractions $p/q$ with $p, q \in \mathbb Z$, $q \ne 0$, where $p/q = r/s$ means $ps = qr$.
$\frac pq + \frac rs = \frac{ps + qr}{qs}$ and $\frac pq\cdot\frac rs = \frac{pr}{qs}$. Every rational has a unique form in *lowest terms*: $q > 0$ and $\gcd(p, q) = 1$.

**Ordered field.** A field with a relation $<$ such that exactly one of $a < b$, $a = b$, $b < a$ holds, and
$a < b$ implies $a + c < b + c$, and $a < b$, $c > 0$ imply $ac < bc$.

**Absolute value.** $|x| = x$ if $x \ge 0$ and $-x$ otherwise. $|x - y|$ is the distance between $x$ and $y$.

**Upper bound, supremum.** $u$ is an *upper bound* of $A$ if $a \le u$ for all $a \in A$. $s$ is the *least upper bound*
(supremum, $\sup A$) if it is an upper bound and $s \le u$ for every upper bound $u$.

**The real numbers.** $\mathbb R$ is an ordered field with the **completeness axiom**: every nonempty subset of
$\mathbb R$ that is bounded above has a least upper bound in $\mathbb R$. (Such a field exists and is unique up to
relabelling; §7, Going deeper.) A real that is not rational is *irrational*.

**Decimal expansion.** $x = a_0.a_1a_2a_3\ldots$ with $a_0 \in \mathbb Z$ and digits $a_k \in \{0, \dots, 9\}$ means
$x = \sup_n\left(a_0 + \sum_{k=1}^na_k10^{-k}\right)$. It is *eventually periodic* if from some point the digits repeat a fixed block.

**Percentages and ratios.** $p\%$ means $\frac p{100}$. A change by $p\%$ multiplies by the factor $1 + \frac p{100}$. A ratio $a : b$ is the fraction $a/b$ (with $b \ne 0$).

## 4. Worked examples

### (a) Fraction arithmetic

$\frac13 + \frac14 = \frac{4 + 3}{12} = \frac7{12}$; $\frac23\cdot\frac94 = \frac{18}{12} = \frac32$; $\frac34 \div \frac56 = \frac34\cdot\frac65 = \frac{18}{20} = \frac9{10}$.

To compare $\frac5{8}$ and $\frac{7}{11}$, cross-multiply: $5\cdot11 = 55 < 56 = 7\cdot8$, so $\frac58 < \frac7{11}$.

### (b) Percentages compose by multiplying

- Up 20% then down 20%: $1.2 \times 0.8 = 0.96$, a net change of $-4\%$.
- Three years at $+10\%$: $1.1^3 = 1.331$, so $+33.1\%$.
- After 25% off a price is 60, so the original was $60/0.75 = 80$. ($60 \times 1.25 = 75$ is the classic wrong answer: 25% of 75 is not 15.)
- A change of $+x\%$ is undone by $-\frac{x}{100 + x}\cdot100\%$: $+25\%$ is undone by $-20\%$.

### (c) Decimals of fractions

Long division of $1$ by $7$ passes through the remainders $1, 3, 2, 6, 4, 5$ and then $1$ again, so
$\frac17 = 0.\overline{142857}$ with period $6$. The periods of $\frac1q$ for $q = 3, 7, 11, 13, 17, 41, 97$ are $1, 6, 2, 6, 16, 5, 96$.

Going back: if $x = 2.3\overline{45}$ then $1000x - 10x = 2345.\overline{45} - 23.\overline{45} = 2322$, so $x = \frac{2322}{990} = \frac{129}{55}$.

Also $0.1\overline6 = \frac1{10} + \frac6{90} = \frac16$, and $0.\overline9 = \frac99 = 1$.

### (d) $\sqrt2$ by bisection

The completeness axiom says $s = \sup\{x \in \mathbb R : x^2 < 2\}$ exists. To compute it, keep an interval
$[\ell, h]$ with $\ell^2 < 2 \le h^2$ and halve it. From $[1, 2]$, ten halvings give
$[1.4140625, 1.4150390625]$, width $2^{-10} = 0.000977$. Each halving is one more binary digit of $\sqrt2 = 1.41421356\ldots$

### (e) Near misses

The fractions $\frac11, \frac32, \frac75, \frac{17}{12}, \frac{41}{29}, \frac{99}{70}, \frac{239}{169}, \frac{577}{408}$ satisfy $p^2 - 2q^2 = \pm1$; for example $17^2 - 2\cdot12^2 = 289 - 288 = 1$.
Since $p^2 - 2q^2$ is a nonzero integer, it can't be smaller than $1$ in size, so these are as close as a
fraction can come to solving $p^2 = 2q^2$. The errors $|\sqrt2 - p/q|$ are $0.414$, $0.0858$, $0.0142$, $0.00245$, $0.000421$, … and $q^2|\sqrt2 - p/q| \to \frac1{2\sqrt2} = 0.354$.

### (f) Fractions close to $\pi$

$\pi = [3; 7, 15, 1, 292, 1, 1, \dots]$ as a continued fraction (§7). Its convergents are $3$, $\frac{22}7$, $\frac{333}{106}$, $\frac{355}{113}$, $\frac{103993}{33102}$,
with errors $0.142$, $0.00126$, $8.3\times10^{-5}$, $2.7\times10^{-7}$, $5.8\times10^{-10}$. Among all $q \le 1000$ the best is $\frac{355}{113}$, and exactly
16 denominators up to 1000 satisfy $|\pi - p/q| < 1/q^2$.

## 5. Faded example

Write $x = 0.2\overline{18}$ as a fraction in lowest terms.

1. The repeating block has length $\underline{\quad}$ and starts after $\underline{\quad}$ non-repeating digit(s).
2. Multiply by $10^{\underline{\quad}}$ and by $10^{\underline{\quad}}$ so the tails match, and subtract.
3. Simplify.

<details><summary>Check</summary>

1. Length $2$ (the block $18$), after $1$ digit.
2. $1000x = 218.\overline{18}$ and $10x = 2.\overline{18}$, so $990x = 216$.
3. $x = \frac{216}{990} = \frac{12}{55}$. Check: $12/55 = 0.21818\ldots$
</details>

## 6. Quick checks

1. Is $0$ a natural number here? Is $\frac{6}{4}$ in lowest terms?
2. Give a rational strictly between $\frac{1}{3}$ and $\frac{1}{2}$.
3. What is $\sup\{1 - \frac1n : n \ge 1\}$? Is it in the set?
4. A quantity rises 50% and then falls 50%. Net change?

<details><summary>Answers</summary>

1. Yes, $\mathbb N$ starts at $0$ in this book. No: $\frac64 = \frac32$.
2. $\frac{5}{12}$, their average (or $\frac25$).
3. $1$, and it is not in the set: a supremum need not be a maximum.
4. $1.5 \times 0.5 = 0.75$, so $-25\%$.
</details>

## 7. Theory

Throughout, we use the field and order axioms freely (for example $x^2 \ge 0$, and $0 < 1$).

**Theorem 1 (density of $\mathbb Q$ in itself).** If $a < b$ are rational, then $\frac{a + b}2$ is rational and $a < \frac{a + b}2 < b$.

*Proof.* $\mathbb Q$ is closed under $+$ and $\div 2$. From $a < b$, adding $a$ gives $2a < a + b$ and adding $b$ gives $a + b < 2b$; divide by $2 > 0$. $\square$

So between two rationals there are infinitely many (repeat the averaging).

**Lemma 2 (parity).** If $p^2$ is even, then $p$ is even.

*Proof.* Contrapositive: if $p = 2k + 1$ then $p^2 = 2(2k^2 + 2k) + 1$ is odd. $\square$

**Theorem 3 ($\sqrt2$ is irrational).** There are no integers $p, q$ with $q \ne 0$ and $p^2 = 2q^2$.

*Proof.* Suppose there are, and choose such a pair with $q > 0$ as small as possible. Then $p^2 = 2q^2$ is even, so $p = 2r$ by
Lemma 2, so $4r^2 = 2q^2$, so $q^2 = 2r^2$. Then $(q, r)$ is another solution, and $0 < r < q$ because
$r^2 = q^2/2 < q^2$. That contradicts the minimality of $q$. $\square$

(This "infinite descent" form avoids talking about lowest terms; it is the same proof.)

**Theorem 4 ($\sqrt n$).** Let $n \ge 1$ be an integer. If $\sqrt n$ is rational then $n$ is a perfect square.

*Proof.* Suppose $\sqrt n = p/q$ with $p, q > 0$ and $q$ as small as possible, so $p^2 = nq^2$. Let $m = \lfloor\sqrt n\rfloor$, so $m \le p/q < m + 1$. If $p/q = m$ we're done. Otherwise
$0 < p - mq < q$. Set $q' = p - mq$ and $p' = nq - mp$. Then
$$p'^2 - nq'^2 = n^2q^2 - 2nmpq + m^2p^2 - n(p^2 - 2mpq + m^2q^2) = (m^2 - n)(p^2 - nq^2) = 0,$$
so $\sqrt n = |p'|/q'$ with a smaller positive denominator $0 < q' < q$, contradicting the choice of $q$. Hence $p/q = m$ and $n = m^2$. $\square$

This proof needs no prime factorisation. (With unique factorisation it's one line: each prime appears in
$p^2$ and $q^2$ an even number of times, so it appears in $n = p^2/q^2$ an even number of times.)

**Theorem 5 (decimals of fractions).** A real number has an eventually periodic decimal expansion if and only if it is rational.

*Proof.* ($\Leftarrow$) Let $x = p/q$ with $q > 0$. Long division produces the digits from remainders $r_0, r_1, \dots \in \{0, \dots, q - 1\}$
by $r_{k+1} = 10r_k \bmod q$ and digit $a_{k+1} = \lfloor10r_k/q\rfloor$. Each remainder determines all later ones. Among $r_0, \dots, r_q$ (that's $q + 1$ values from a set of size $q$) two are equal, say
$r_i = r_j$ with $i < j$, and then the digits from position $i + 1$ repeat with period $j - i \le q$.

($\Rightarrow$) Suppose the digits after position $m$ repeat a block $b$ of length $\ell$, where $b$ read as an integer is $B$. Then
$$x = \frac{A}{10^m} + \frac{B}{10^m}\left(10^{-\ell} + 10^{-2\ell} + \cdots\right) = \frac{A}{10^m} + \frac{B}{10^m(10^\ell - 1)},$$
where $A$ is the integer formed by the digits up to position $m$, using the geometric series $\sum_{j\ge1}r^j = \frac{r}{1 - r}$ with $r = 10^{-\ell}$ (proved in
<a href="/math/precalculus/sequences-and-sums/">sequences and sums</a>). That is a rational. $\square$

Hence the decimals of $\sqrt2$ and $\pi$ never repeat, and the period of $\frac1q$ is at most $q - 1$ (remainder $0$ never appears when $\gcd(10, q) = 1$).

**Theorem 6 (Archimedean property).** For every real $x$ there is a natural number $n > x$. Hence for every $\varepsilon > 0$ there's $n$ with $\frac1n < \varepsilon$.

*Proof.* If not, $\mathbb N$ is bounded above by $x$, so by completeness $s = \sup\mathbb N$ exists. Then $s - 1$ is not an upper bound, so some $n > s - 1$,
and $n + 1 > s$ with $n + 1 \in \mathbb N$, a contradiction. For the second part apply the first to $1/\varepsilon$. $\square$

**Theorem 7 ($\mathbb Q$ is dense in $\mathbb R$).** If $a < b$ are real, there is a rational $r$ with $a < r < b$.

*Proof.* By Theorem 6 choose $n$ with $\frac1n < b - a$. Let $m$ be the least integer with $m > na$ (it exists by Theorem 6 applied to $\pm na$
and the well-ordering of $\mathbb N$). Then $m - 1 \le na$, so $\frac mn \le a + \frac1n < b$, and $\frac mn > a$. $\square$

The irrationals are dense too: $a - \sqrt2 < r < b - \sqrt2$ for some rational $r$, and $r + \sqrt2$ is irrational and lies in $(a, b)$.

**Theorem 8 ($\sqrt2$ exists in $\mathbb R$).** There is a real $s > 0$ with $s^2 = 2$.

*Proof.* Let $A = \{x > 0 : x^2 < 2\}$. It is nonempty ($1 \in A$) and bounded above by $2$ (if $x \ge 2$ then $x^2 \ge 4$). Let $s = \sup A$; then $1 \le s \le 2$.

- If $s^2 < 2$: for $0 < h < 1$, $(s + h)^2 = s^2 + 2sh + h^2 < s^2 + 5h$. Choosing $h < \frac{2 - s^2}5$ gives $s + h \in A$, so $s$ is not an upper bound. Contradiction.
- If $s^2 > 2$: for $0 < h < s$, $(s - h)^2 > s^2 - 2sh \ge s^2 - 4h$. Choosing $h < \frac{s^2 - 2}{4}$ gives $(s - h)^2 > 2$, so $s - h$ is an upper bound of $A$ (any $x \in A$ has $x^2 < 2 < (s - h)^2$, so $x < s - h$), smaller than $s$. Contradiction.

So $s^2 = 2$. $\square$

In $\mathbb Q$ the same set $A \cap \mathbb Q$ has no least upper bound, by Theorem 3 and the argument above. That is exactly what "$\mathbb Q$ is not complete" means.

**Theorem 9 (decimals converge).** Every decimal $a_0.a_1a_2\ldots$ names a unique real, and every real $x \ge 0$ has a decimal expansion.

*Proof.* The partial sums $s_n = a_0 + \sum_{k\le n}a_k10^{-k}$ increase and are bounded by $a_0 + 1$, so $\sup_ns_n$ exists by completeness. For existence,
take $a_0 = \lfloor x\rfloor$ and $a_k = \lfloor10^kx\rfloor - 10\lfloor10^{k-1}x\rfloor$. Then $s_n = \lfloor10^nx\rfloor/10^n$, so $x - 10^{-n} < s_n \le x$, and $\sup s_n = x$ by Theorem 6. $\square$

Expansions are unique except that a terminating decimal also has a form ending in $9$s: $0.5 = 0.4\overline9$, $1 = 0.\overline9$. Both name the same supremum.

**Theorem 10 (triangle inequality).** $|x + y| \le |x| + |y|$, and hence $\big||x| - |y|\big| \le |x - y|$.

*Proof.* $-|x| \le x \le |x|$ and $-|y| \le y \le |y|$; add: $-(|x| + |y|) \le x + y \le |x| + |y|$, which says $|x + y| \le |x| + |y|$.
For the second, $|x| = |(x - y) + y| \le |x - y| + |y|$, and swap $x$ and $y$. $\square$

**Theorem 11 (Dirichlet's approximation theorem).** For every real $x$ and integer $N \ge 1$ there are integers $p$ and $1 \le q \le N$ with $|qx - p| < \frac1N$.
Consequently, if $x$ is irrational there are infinitely many fractions with $\left|x - \frac pq\right| < \frac1{q^2}$.

*Proof.* The $N + 1$ numbers $\{0x\}, \{1x\}, \dots, \{Nx\}$ lie in $[0, 1)$. Cut $[0, 1)$ into $N$ intervals of length $\frac1N$. By the pigeonhole principle two of the numbers,
$\{ix\}$ and $\{jx\}$ with $i < j$, fall in the same interval, so $|\{jx\} - \{ix\}| < \frac1N$. Now $\{jx\} - \{ix\} = (j - i)x - (\lfloor jx\rfloor - \lfloor ix\rfloor)$, so $q = j - i$ and
$p = \lfloor jx\rfloor - \lfloor ix\rfloor$ work. Dividing by $q$: $|x - p/q| < \frac1{qN} \le \frac1{q^2}$.

If $x$ is irrational, $|x - p/q| > 0$ for each such fraction. Given finitely many, choose $N$ with $\frac1N$ smaller than all their errors $|qx - p|$; the
fraction the theorem now provides has $|qx - p| < \frac1N$, so it is new. $\square$

For $x = \sqrt2$ and $N = 10$ the pigeonhole pair gives $q = 5$, $p = 7$, $|5\sqrt2 - 7| = 0.0711 < 0.1$.

Rational $x = a/b$ is different: for $p/q \ne a/b$, $|x - p/q| = \frac{|aq - bp|}{bq} \ge \frac1{bq}$, so only finitely many $p/q$ beat $1/q^2$. Being approximable *too well* is a test of irrationality, and that's how Liouville built the first explicitly known transcendental numbers in 1844.

### Going deeper

**Continued fractions.** Write $x = a_0 + \cfrac1{x_1}$ with $a_0 = \lfloor x\rfloor$, then $x_1 = a_1 + \cfrac1{x_2}$ and so on: $x = [a_0; a_1, a_2, \dots]$. The process stops exactly when $x$ is rational (it is
Euclid's algorithm on $p$ and $q$). The convergents $p_k/q_k = [a_0; a_1, \dots, a_k]$ obey $p_k = a_kp_{k-1} + p_{k-2}$, $q_k = a_kq_{k-1} + q_{k-2}$, and
$$\left|x - \frac{p_k}{q_k}\right| < \frac1{q_kq_{k+1}} < \frac1{a_{k+1}q_k^2}.$$
A large term $a_{k+1}$ means an unusually good convergent: $\pi$'s $292$ is why $\frac{355}{113}$ is so good. The golden ratio $\varphi = [1; 1, 1, \dots]$ has
the smallest possible terms, and Hurwitz's theorem says $\frac1{\sqrt5q^2}$ is the best constant that works for every irrational, with $\varphi$ the worst case.
$\sqrt2 = [1; 2, 2, 2, \dots]$ and its convergents are the near misses of §4(e).

**Building $\mathbb R$.** Completeness is an axiom above, but the reals can be constructed from $\mathbb Q$.
*Dedekind cuts*: a real is a set $A \subset \mathbb Q$ that is nonempty, not all of $\mathbb Q$, closed downwards, and has no largest element ("the rationals below it"); $\sqrt2$ is
$\{r \in \mathbb Q : r < 0 \text{ or } r^2 < 2\}$. Order is inclusion and the supremum of a bounded family of cuts is their union, which makes completeness almost automatic.
*Cauchy sequences*: a real is an equivalence class of rational sequences whose terms get arbitrarily close to each other, two sequences being equivalent when their difference tends to $0$.
Any two complete ordered fields are isomorphic by a unique order-preserving bijection, so it doesn't matter which construction you use (Spivak, ch. 28–30).

**Countable and uncountable.** The rationals can be listed: arrange $p/q$ in a grid by $p$ and $q$ and walk the diagonals. The reals cannot:
given any list of reals in $[0, 1)$, change the $n$th digit of the $n$th number (to $5$ if it isn't $5$, to $4$ if it is) and you get a decimal on no row of the list. So almost every real is irrational, in the precise sense of <Ref to="math/proof/countability">countability</Ref>: $\mathbb Q$ has measure zero, so a random point of $[0, 1]$ is irrational with probability 1.

**Algebraic and transcendental.** $\sqrt2$ is *algebraic*: a root of the integer polynomial $x^2 - 2$. $\pi$ and $e$ are *transcendental*: roots of no such polynomial (Lindemann 1882, Hermite 1873). Since there are only countably many integer polynomials, each with finitely many roots, the algebraic numbers are countable too, and almost every real is transcendental.

## 8. Pitfalls

- **Adding percentages.** $+20\%$ then $-20\%$ is $-4\%$, not $0$. Multiply factors.
- **Taking a percentage of the wrong base.** "25% off gives 60" means $0.75\cdot\text{old} = 60$; the base is the old price.
- **"$0.999\ldots$ is just below 1."** A decimal is the supremum of its partial sums, and the supremum of $0.9, 0.99, 0.999, \dots$ is exactly $1$.
- **"Dense means everything."** The rationals are dense and still miss $\sqrt2$. Between any two rationals there are irrationals, and between any two irrationals there are rationals.
- **"The sum of irrationals is irrational."** $\sqrt2 + (-\sqrt2) = 0$. The sum of a rational and an irrational is irrational; the sum of two irrationals can be anything.
- **Floats are reals.** A double is one of $2^{64}$ bit patterns, each a dyadic fraction. Arithmetic rounds, so $(0.1 + 0.2) + 0.3 \ne 0.1 + (0.2 + 0.3)$ in floating point, and associativity fails.

## 9. Simulation

[`sims/number_systems.py`](sims/number_systems.py) recomputes every number in this text: the fraction and
percentage examples, the long division of $\frac17$ and the periods of $\frac1q$, the repeating-decimal
conversions, the Pell near misses $p^2 - 2q^2 = \pm1$, ten bisection steps for $\sqrt2$, the continued fractions
and convergents of $\sqrt2$, $\pi$, $e$ and $\varphi$ with their errors, the best fraction with $q \le 1000$, Dirichlet's
pigeonhole pair for $N = 10$, and the exact value of the float `0.1`.

## 12. Connections

- **← <Ref to="math/proof/logic-and-proof">logic and proof</Ref>:** the irrationality proofs are proofs by contradiction and by infinite descent; Theorem 6 uses a contrapositive.
- **→ <Ref to="math/calculus/limits-and-continuity">limits and continuity</Ref>:** completeness is the axiom behind every limit, the monotone convergence theorem and the intermediate value theorem; Theorem 8 is the intermediate value theorem in miniature.
- **→ <Ref to="computing/numerical/floating-point">floating point</Ref>:** a finite set of rationals standing in for $\mathbb R$, with a relative rounding error of about $10^{-16}$ in double precision.
- **→ <Ref to="math/proof/countability">countability</Ref>:** $\mathbb Q$ is countable and $\mathbb R$ is not.
- **→** <a href="/math/precalculus/algebra-and-equations/">algebra and equations</a> uses the field axioms as its rules of manipulation, and <a href="/math/complex/complex-numbers/">complex numbers</a> fill the last gap.

## Further reading

- **Courant and Robbins, *What Is Mathematics?*, ch. II.** The classic account of the number system: incommensurables, decimals, continued fractions and the reals, at just the right level.
- **Niven, *Numbers: Rational and Irrational*.** A short book on exactly this chapter's question, with irrationality proofs for $\pi$-related numbers and approximation theorems.
- **Spivak, *Calculus*, ch. 1, 8, 28–30.** The axioms, least upper bounds, and the construction and uniqueness of $\mathbb R$, fully rigorous.
- **Stewart, Redlin and Watson, *Precalculus*, §1.1–1.2.** For drill on fractions, exponents and the number line.
