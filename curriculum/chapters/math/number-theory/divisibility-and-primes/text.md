# Divisibility, primes and the Euclidean algorithm

The tour cut squares from rectangles and found the gcd, ran the steps backwards to solve
$84x + 30y = 6$, and used that to see why factorisation into primes is unique. This text proves
all of it from the well-ordering of the positive integers, bounds the running time of the
algorithm, solves every linear Diophantine equation, and proves that there are infinitely many
primes in three different ways, one of which already shows how they thin out.

Notation: all letters are integers unless said otherwise. $a \mid b$ ("$a$ divides $b$") means
$b = ak$ for some integer $k$. $p$ always denotes a prime. $\pi(x)$ is the number of primes $\le x$.
$F_n$ are the Fibonacci numbers, $F_1 = F_2 = 1$.

## 1. Hook: a 2,300-year-old algorithm in your browser

Every time your browser opens an HTTPS connection, it computes modular inverses of numbers with
hundreds of digits. It does not factor anything: factoring numbers that size is believed to be
infeasible. It runs the extended Euclidean algorithm, described in Euclid's *Elements*
(Book VII, Propositions 1–2) around 300 BC, which finishes in a few hundred steps however large the
numbers are. Two questions:

1. Why does an algorithm that never factors find the greatest common *divisor*?
2. Why is it so fast? Halving the numbers each step would take $\log_2$ steps; is that the truth?

The answers are Theorem 1 and Theorem 3. Along the way the same algorithm proves that every
integer factors into primes in only one way, a fact that is so familiar it is easy to miss that it
needs a proof (§8 has a number system where it fails).

## 2. Intuition: gcds are about what you can build

Think of $a$ and $b$ as lengths of two measuring rods. With them you can mark off any length
$ax + by$, adding rods ($x, y > 0$) or taking them away ($x, y < 0$). Which lengths can you make?

- Every length you can make is a multiple of any common divisor of $a$ and $b$, in particular of the greatest one, $d$.
- Conversely you can make $d$ itself, and so every multiple of $d$.

So the set of buildable lengths is exactly $d\mathbb Z$. The Euclidean algorithm is the efficient way
to find the smallest buildable length: replace the longer rod by what is left after taking off the
shorter one as many times as fits. The buildable set doesn't change, and the rods get shorter.

Unique factorisation follows from this picture. If a prime $p$ shares no factor with $a$, the rods
$p$ and $a$ can build length 1, and multiplying everything by $b$ shows that $p \mid ab$ forces $p \mid b$.

## 3. Definition

**Division with remainder.** For $a \in \mathbb Z$ and $b \ge 1$ there are unique $q, r$ with
$a = qb + r$ and $0 \le r < b$ (Theorem 0). We write $r = a \bmod b$.

**Greatest common divisor.** For $a, b$ not both 0, $\gcd(a, b)$ is the largest integer dividing both.
Set $\gcd(0, 0) = 0$. $a$ and $b$ are *coprime* if $\gcd(a, b) = 1$. The *least common multiple*
$\operatorname{lcm}(a, b)$ is the smallest positive common multiple (for $a, b \ne 0$).

**Prime.** An integer $p > 1$ is *prime* if its only positive divisors are 1 and $p$; an integer
$n > 1$ that is not prime is *composite*.

**Euclidean algorithm.** Given $a \ge b \ge 1$, set $r_0 = a$, $r_1 = b$ and, while $r_i \ne 0$,
$r_{i-1} = q_ir_i + r_{i+1}$ with $0 \le r_{i+1} < r_i$. It stops at the first $r_{n+1} = 0$; the output
is $r_n$, and $n$ is the number of division steps.

**Well-ordering principle.** Every nonempty set of positive integers has a least element. This is
equivalent to induction (<Ref to="math/proof/induction">induction</Ref>), and it is the engine of
every proof below.

## 4. Worked examples

### (a) The tour's pair, both directions

$$
\begin{aligned}
84 &= 2\cdot 30 + 24\\
30 &= 1\cdot 24 + 6\\
24 &= 4\cdot 6 + 0
\end{aligned}
$$

Three steps, $\gcd(84, 30) = 6$. Backwards: $6 = 30 - 24 = 30 - (84 - 2\cdot30) = 3\cdot30 - 1\cdot84$.
So $x = -1$, $y = 3$. The simulation checks this, and checks over a box of $(x, y)$ that the smallest
positive value of $84x + 30y$ is indeed 6.

### (b) The slowest inputs

$(89, 55)$ takes nine steps, and every quotient is 1 except the last:
$89 = 1\cdot55 + 34$, $55 = 1\cdot34 + 21$, …, $3 = 1\cdot2 + 1$, $2 = 2\cdot1 + 0$. The remainders run
down the Fibonacci numbers. That is the worst case (Theorem 3): $(F_{n+2}, F_{n+1})$ takes $n$ steps,
and anything taking $n$ steps has $b \ge F_{n+1}$. For $(121393, 75025) = (F_{26}, F_{25})$ it is 24 steps.
On random pairs below $10^6$ the simulation finds an average of 11.2 steps.

### (c) A Diophantine equation

Solve $12x + 42y = 30$. $\gcd(12, 42)$: $42 = 3\cdot12 + 6$, $12 = 2\cdot6$, so 6, and
$6 = 42 - 3\cdot 12 = 12\cdot(-3) + 42\cdot1$. Since $30 = 5\cdot6$, $(x_0, y_0) = (-15, 5)$. By Theorem 6 the
general solution is $x = -15 + 7t$, $y = 5 - 2t$; at $t = 2$ it is $(-1, 1)$: $-12 + 42 = 30$ ✓.
$12x + 42y = 20$ has none, since $6 \nmid 20$.

### (d) Factorisations, gcd and lcm

$360 = 2^3\cdot3^2\cdot5$ and $84 = 2^2\cdot3\cdot7$. Taking the smaller exponent of each prime gives
$\gcd = 2^2\cdot3 = 12$, the larger gives $\operatorname{lcm} = 2^3\cdot3^2\cdot5\cdot7 = 2520$, and
$12\cdot2520 = 30240 = 360\cdot84$ (Corollary 8). The simulation factors a few more:
$1001 = 7\cdot11\cdot13$, $2^{10} - 1 = 3\cdot11\cdot31$ and $600851475143 = 71\cdot839\cdot1471\cdot6857$.

## 5. Faded example

Find $\gcd(1071, 462)$ and integers $x, y$ with $1071x + 462y = \gcd$.

1. $1071 = 2\cdot 462 + $ ______.
2. $462 = 3\cdot$ ______ $+ 21$, and $147 = $ ______ $\cdot 21 + 0$. So the gcd is ______.
3. Backwards: $21 = 462 - 3\cdot147 = 462 - 3\cdot(1071 - 2\cdot462) = $ ______ $\cdot 462 - $ ______ $\cdot 1071$.

<details><summary>Answers</summary>

1. 147.
2. 147; 7; 21.
3. $7\cdot462 - 3\cdot1071 = 3234 - 3213 = 21$. So $x = -3$, $y = 7$.

</details>

## 6. Quick checks

1. Why is $\gcd(a, b) = \gcd(a - b, b)$?
2. If $\gcd(a, b) = 1$ and $a \mid bc$, what can you conclude?
3. Is $n^2 + n + 41$ prime for every $n \ge 0$?
4. How many zeros does $100!$ end in?

<details><summary>Answers</summary>

1. Any common divisor of $a$ and $b$ divides $a - b$, and any common divisor of $a - b$ and $b$ divides $a = (a - b) + b$; the two pairs have the same common divisors.
2. $a \mid c$ (Theorem 5, the general form of Euclid's lemma).
3. No: $n = 40$ gives $40^2 + 40 + 41 = 41^2$. (It is prime for $n = 0, \ldots, 39$, Euler's famous near miss.)
4. The exponent of 5 in $100!$: $\lfloor100/5\rfloor + \lfloor100/25\rfloor = 24$ (there are more 2s than 5s).

</details>

## 7. Theory

**Theorem 0 (division).** For $a \in \mathbb Z$ and $b \ge 1$ there are unique $q, r$ with $a = qb + r$, $0 \le r < b$.

*Proof.* The set $\{a - qb : q \in \mathbb Z\} \cap \{0, 1, 2, \ldots\}$ is nonempty (take $q = -|a|$). Its least element
$r = a - qb$ (well-ordering, applied to $r + 1$) satisfies $r < b$, else $r - b \ge 0$ would be smaller. If
$qb + r = q'b + r'$ with both remainders in $[0, b)$, then $b \mid r - r'$ and $|r - r'| < b$, so $r = r'$, $q = q'$. ∎

**Theorem 1 (the Euclidean algorithm is correct).** If $a = qb + r$ then $\gcd(a, b) = \gcd(b, r)$. Hence the
algorithm terminates, and its output $r_n$ is $\gcd(a, b)$.

*Proof.* If $d \mid a$ and $d \mid b$ then $d \mid a - qb = r$; if $d \mid b$ and $d \mid r$ then $d \mid qb + r = a$. The pairs
$(a, b)$ and $(b, r)$ have the same common divisors, so the same greatest one. The remainders strictly
decrease and are $\ge 0$, so some $r_{n+1} = 0$, and then $\gcd(a, b) = \gcd(r_n, 0) = r_n$. ∎

**Theorem 2 (Bézout).** For $a, b$ not both 0, $\gcd(a, b)$ is the least positive element of
$S = \{ax + by : x, y \in \mathbb Z\}$, and $S = \gcd(a, b)\mathbb Z$. Every common divisor of $a$ and $b$ divides $\gcd(a, b)$.

*Proof.* $S$ contains $a^2 + b^2 > 0$, so it has a least positive element $d = ax_0 + by_0$. Divide $a$ by $d$:
$a = qd + r$ with $0 \le r < d$. Then $r = a - q(ax_0 + by_0) = a(1 - qx_0) + b(-qy_0) \in S$, and $r < d$, so $r = 0$:
$d \mid a$. Likewise $d \mid b$. Any common divisor $c$ of $a, b$ divides $ax_0 + by_0 = d$, so $c \le d$. Hence $d$ is the
gcd, and the last claim holds. Finally every element of $S$ is a multiple of $d$ (as $d \mid a, b$) and every
multiple $kd = a(kx_0) + b(ky_0)$ is in $S$. ∎

The proof is not constructive, but the algorithm is: if each remainder is written as a combination
$r_i = ax_i + by_i$ (true for $r_0 = a$, $r_1 = b$), then $r_{i+1} = r_{i-1} - q_ir_i$ gives
$x_{i+1} = x_{i-1} - q_ix_i$ and $y_{i+1} = y_{i-1} - q_iy_i$. This is the *extended* Euclidean algorithm,
coded in the simulation.

**Theorem 3 (Lamé, 1844).** If the algorithm on $a > b \ge 1$ takes $n$ steps, then $b \ge F_{n+1}$ and $a \ge F_{n+2}$.
Consequently $n \le 1 + \log_\varphi b$, where $\varphi = (1 + \sqrt5)/2$: at most about $4.8$ steps per decimal digit of $b$.

*Proof.* By induction from the end. The last step is $r_{n-1} = q_nr_n$ with $r_n \ge 1$ and $q_n \ge 2$ (as $r_{n-1} > r_n$),
so $r_n \ge 1 = F_2$ and $r_{n-1} \ge 2 = F_3$. Going up, $r_{i-1} = q_ir_i + r_{i+1} \ge r_i + r_{i+1}$, so if
$r_{i+1} \ge F_{n-i+1}$ and $r_i \ge F_{n-i+2}$ then $r_{i-1} \ge F_{n-i+3}$. At $i = 1$: $b = r_1 \ge F_{n+1}$, $a = r_0 \ge F_{n+2}$.
For the bound, $F_{m} \ge \varphi^{m-2}$ (induction, using $\varphi^2 = \varphi + 1$), so $b \ge \varphi^{n-1}$. Since
$\log_\varphi 10 \approx 4.785$, the number of steps is at most about $4.8$ times the digits of $b$, plus one. ∎

The average is much smaller: for random $b$ up to $N$, about $\frac{12\ln 2}{\pi^2}\ln N \approx 0.843\ln N$
steps (Heilbronn, Porter, 1969–75). For $N = 10^6$ that is $11.6$, against $11.2$ measured.

**Theorem 4 (Euclid's lemma).** If $p$ is prime and $p \mid ab$, then $p \mid a$ or $p \mid b$.

*Proof.* Suppose $p \nmid a$. The only positive divisors of $p$ are 1 and $p$, so $\gcd(p, a) = 1$, and by Bézout
$px + ay = 1$. Multiply by $b$: $b = p(bx) + (ab)y$. Both terms are multiples of $p$, so $p \mid b$. ∎

By induction, if $p \mid a_1a_2\cdots a_k$ then $p$ divides some $a_i$.

**Theorem 5 (Gauss's lemma for integers).** If $a \mid bc$ and $\gcd(a, b) = 1$ then $a \mid c$.

*Proof.* $ax + by = 1$, so $c = acx + (bc)y$, and $a$ divides both terms. ∎

**Theorem 6 (linear Diophantine equations).** Let $a, b$ not both 0 and $d = \gcd(a, b)$. The equation
$ax + by = c$ has an integer solution iff $d \mid c$. If $(x_0, y_0)$ is one, all solutions are
$$
x = x_0 + \frac bd\,t, \qquad y = y_0 - \frac ad\,t, \qquad t \in \mathbb Z.
$$

*Proof.* Solvability is $c \in S = d\mathbb Z$ (Theorem 2). The given pairs are solutions by substitution.
Conversely if $ax + by = c = ax_0 + by_0$ then $a(x - x_0) = -b(y - y_0)$; divide by $d$:
$a'(x - x_0) = -b'(y - y_0)$ with $a' = a/d$, $b' = b/d$ coprime. Then $b' \mid a'(x - x_0)$, so by Theorem 5
$b' \mid x - x_0$, say $x - x_0 = b't$, and then $y - y_0 = -a't$. ∎

**Theorem 7 (fundamental theorem of arithmetic).** Every integer $n > 1$ can be written as a product of
primes $n = p_1p_2\cdots p_k$, and this is unique up to the order of the factors.

*Proof.* *Existence*, by strong induction on $n$. If $n$ is prime we are done. Otherwise $n = ab$ with
$1 < a, b < n$, and by the induction hypothesis $a$ and $b$ are products of primes, so $n$ is too.

*Uniqueness*, by induction on $k$. Suppose $p_1\cdots p_k = q_1\cdots q_l$ with all factors prime. Then
$p_1$ divides $q_1\cdots q_l$, so by Euclid's lemma $p_1 \mid q_j$ for some $j$, and as $q_j$ is prime, $p_1 = q_j$.
Cancel it from both sides and apply the induction hypothesis to the remaining products (if one side
becomes empty, it equals 1, and so must the other, since a product of primes is $> 1$). ∎

Grouping equal primes gives the *canonical form* $n = \prod_p p^{v_p(n)}$, where $v_p(n) \ge 0$ is the exponent
of $p$ in $n$ (0 for all but finitely many $p$). Then $a \mid b$ iff $v_p(a) \le v_p(b)$ for all $p$.

**Corollary 8.** $\gcd(a, b) = \prod_p p^{\min(v_p(a), v_p(b))}$, $\operatorname{lcm}(a, b) = \prod_p p^{\max(v_p(a), v_p(b))}$,
and $\gcd(a, b)\operatorname{lcm}(a, b) = ab$ for $a, b \ge 1$.

*Proof.* A number divides both iff each exponent is at most both, and the largest such is the min; similarly
for the lcm. Finally $\min(x, y) + \max(x, y) = x + y$. ∎

**Theorem 9 (Euclid, Elements IX.20).** There are infinitely many primes.

*Proof.* Let $p_1, \ldots, p_k$ be any finite list of primes and $N = p_1\cdots p_k + 1$. $N > 1$ has a prime factor $q$
(Theorem 7). If $q = p_i$ then $q \mid N - p_1\cdots p_k = 1$, impossible. So $q$ is a prime not on the list. ∎

**Theorem 10 (Euler, 1737).** $\sum_p 1/p$ diverges. In particular there are infinitely many primes, and
they are denser than the squares (as $\sum 1/n^2$ converges).

*Proof.* Let $P(x) = \prod_{p \le x}(1 - 1/p)^{-1}$. Expanding each factor as a geometric series
$1 + 1/p + 1/p^2 + \cdots$ and multiplying out, unique factorisation says every $n \le x$ appears exactly once
as a product of prime powers with $p \le x$, so $P(x) \ge \sum_{n \le x}1/n \ge \ln x$. Then using
$-\ln(1 - t) \le t + t^2$ for $0 \le t \le \frac12$,
$$
\ln\ln x \le \ln P(x) = \sum_{p \le x} -\ln(1 - 1/p) \le \sum_{p \le x}\frac1p + \sum_p \frac1{p^2},
$$
and the last sum is less than $\sum_{n \ge 2} 1/n^2 < 1$. So $\sum_{p \le x}1/p \ge \ln\ln x - 1 \to \infty$. ∎

Mertens (1874) sharpened this to $\sum_{p \le x}1/p = \ln\ln x + M + o(1)$ with $M \approx 0.2615$; at $x = 10^7$
the simulation finds $3.0414$ on both sides.

### Going deeper

**Gaps and the prime number theorem.** For every $n$, the numbers $(n+1)! + 2, \ldots, (n+1)! + (n+1)$ are
all composite ($j$ divides $(n+1)! + j$), so there are arbitrarily long gaps. Yet on average primes are
regular: the **prime number theorem** (Hadamard and de la Vallée Poussin, 1896) says
$$
\pi(x) \sim \frac{x}{\ln x}, \qquad\text{and better,}\qquad \pi(x) \sim \operatorname{Li}(x) = \int_2^x\frac{dt}{\ln t}.
$$
The simulation's table: $\pi(10^7) = 664{,}579$ against $x/\ln x \approx 620{,}421$ (ratio $1.07$, creeping to 1 like
$1 + 1/\ln x$). The proof needs complex analysis, the zeros of the Riemann zeta function
$\zeta(s) = \sum n^{-s} = \prod_p(1 - p^{-s})^{-1}$; Euler's product above is its first appearance
(<a href="/math/number-theory/analytic-number-theory/">analytic number theory</a>).

**Where unique factorisation fails.** In the multiplicatively closed set $H = \{1, 5, 9, 13, \ldots\}$ of numbers
$\equiv 1 \pmod 4$, call $h > 1$ irreducible if it is not a product of two smaller elements of $H$. Then 9, 21
and 49 are irreducible in $H$, and $441 = 9\cdot49 = 21\cdot21$: two different factorisations. Existence still holds
(the same induction), but uniqueness used Bézout, which needs subtraction, and $H$ has none. The same failure
happens in genuine number rings: in $\mathbb Z[\sqrt{-5}]$, $6 = 2\cdot3 = (1 + \sqrt{-5})(1 - \sqrt{-5})$. Repairing it
with ideals is the origin of modern algebra (<a href="/math/algebra/rings-and-ideals/">rings and ideals</a>).

**Open problems.** Are there infinitely many twin primes $p, p + 2$ (58,980 pairs below $10^7$)? Is every even
number $> 2$ a sum of two primes (Goldbach)? Both are open. Zhang (2013) proved that infinitely many pairs of primes are at most 70 million apart,
and Maynard and the Polymath project brought that down to 246.

## 8. Pitfalls

- **"$\gcd = 1$ means one of them is prime."** $\gcd(8, 15) = 1$ and neither is prime. Coprime is a relation between two numbers.
- **Unique factorisation is not obvious.** It fails in $\{1, 5, 9, \ldots\}$ and in $\mathbb Z[\sqrt{-5}]$. Any argument that uses it must go through Euclid's lemma, which needs Bézout.
- **Euclid's numbers needn't be prime.** $2\cdot3\cdot5\cdot7\cdot11\cdot13 + 1 = 30031 = 59\cdot509$. The proof only uses that their prime factors are new.
- **Negative remainders.** In code, `-7 % 3` is $2$ in Python but $-1$ in C and JavaScript. Number theory always takes $0 \le r < b$.
- **The Bézout coefficients aren't unique.** $84\cdot(-1) + 30\cdot3 = 6 = 84\cdot4 + 30\cdot(-11)$. Theorem 6 lists all of them.

## 9. Simulation

[`sims/divisibility.py`](sims/divisibility.py) runs the Euclidean algorithm on the examples and on 20,000
random pairs (average steps against the Heilbronn–Porter constant), checks Lamé's bound on Fibonacci
pairs, solves the Diophantine examples and the two-coin Frobenius number $ab - a - b$, factors the
numbers in §4(d), shows two factorisations of 441 in $\{1, 5, 9, \ldots\}$, sieves up to $10^7$ for the
$\pi(x)$ table, factors Euclid's numbers, finds the largest prime gap and the twin-prime count, and
checks Mertens' estimate for $\sum 1/p$.

## 12. Connections

- ← <Ref to="math/proof/induction">Induction</Ref>: well-ordering and strong induction prove every theorem here.
- → <Ref to="math/number-theory/modular-arithmetic">Modular arithmetic</Ref>: Bézout says $a$ has an inverse mod $n$ iff $\gcd(a, n) = 1$.
- → <Ref to="math/algebra/rings-and-ideals">Rings and ideals</Ref>: $\mathbb Z$ is a Euclidean domain; $S = d\mathbb Z$ is the statement that every ideal of $\mathbb Z$ is principal.
- → <a href="/math/number-theory/analytic-number-theory/">Analytic number theory</a>: Euler's product becomes the zeta function, and the prime number theorem.
- → <a href="/computing/security/public-key-crypto/">Public-key cryptography</a>: RSA keys are products of two large primes, and their security rests on factoring being hard while gcds are easy.

### Further reading

- William Stein, *Elementary Number Theory*, ch. 1: free, short, with code.
- Hardy and Wright, *An Introduction to the Theory of Numbers*, ch. 1–2 and 22: the classic, including several more proofs of Theorem 9.
- Knuth, *The Art of Computer Programming* vol. 2, §4.5.3: everything about the running time of Euclid's algorithm.
