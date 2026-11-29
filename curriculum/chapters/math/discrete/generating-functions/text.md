# Combinatorics and generating functions

The tour counted change for a dollar by multiplying power series, solved Fibonacci by partial fractions, counted derangements and set partitions with exponential generating functions, computed an extinction probability from a probability generating function, and read growth rates off singularities. This text sets up the algebra properly and proves the main tools: the ring of formal power series, the correspondence between rational functions and linear recurrences, the exponential formula for labelled structures, the extinction theorem for branching processes, and the link between a function's nearest singularity and its coefficients' growth.

- **Ordinary generating functions.** Sums of structures add series and pairs of structures multiply them.
- **Recurrences.** A linear recurrence with constant coefficients is the same thing as a rational generating function, and partial fractions solve it.
- **Exponential generating functions.** Labelled structures use $x^n/n!$, and sets of components exponentiate.
- **Probability generating functions.** $\mathbb E[s^X]$ multiplies for independent sums and composes for branching.
- **Asymptotics.** The nearest singularity gives the exponential growth rate, and its type gives the correction.

Every number is checked by [`sims/genfun.py`](/math/discrete/generating-functions/sims/genfun/).

Notation: $[x^n]A(x)$ is the coefficient of $x^n$ in $A$. A *class* is a set of objects, each with a size, with finitely many objects of each size; $a_n$ is the number of size $n$. Counting basics such as $\binom nk$ are from <Ref to="math/probability/counting">counting</Ref>, and convergence of power series from <Ref to="math/calculus/sequences-and-series#power-series">power series</Ref>.

## 1. Hook: a counting problem that is really multiplication

To pay 100 cents with pennies, nickels, dimes, quarters and half-dollars you choose how many of each coin, and the amounts add. Encode "the amounts payable in nickels" as $1 + x^5 + x^{10} + \cdots = \frac1{1 - x^5}$. A choice of one term from each of the five series is a way to pay, and its exponent is the total, so multiplying the five series and reading off $[x^{100}]$ counts the ways. The answer is 292.

Nothing about this needed $x$ to be a number. The power series is a bookkeeping device: a sequence with an algebra attached, in which addition is "or" and multiplication is "and then".

## 2. Intuition: a clothesline

Wilf's image: a generating function is a clothesline on which we hang a sequence of numbers for display. The point of hanging them there is that operations on the line (multiply, differentiate, compose, take the reciprocal) correspond to combinatorial operations on what is being counted, and that the line, viewed as an analytic function, has a shape (its singularities) from which you can read off how big the numbers are without computing them.

## 3. Definition

A **formal power series** over $\mathbb Q$ (or $\mathbb C$) is a sequence $(a_n)_{n\ge0}$, written $A(x) = \sum_na_nx^n$. They add termwise and multiply by convolution:

$$(AB)(x) = \sum_n\Big(\sum_{k=0}^na_kb_{n-k}\Big)x^n.$$

Each coefficient of the product is a finite sum, so no convergence is needed. The **ordinary generating function** (OGF) of a class with counts $a_n$ is $\sum a_nx^n$; its **exponential generating function** (EGF) is $\sum a_n\frac{x^n}{n!}$. For a random variable $X$ on $\{0, 1, 2, \dots\}$, the **probability generating function** (PGF) is $G_X(s) = \mathbb E[s^X] = \sum_kP(X = k)s^k$.

The basic dictionary, which every computation below uses:

| series | coefficient of $x^n$ | counts |
|---|---|---|
| $\frac1{1 - x}$ | $1$ | one structure of each size |
| $\frac1{1 - cx}$ | $c^n$ | words of length $n$ over $c$ letters |
| $(1 + x)^m$ | $\binom mn$ | $n$-subsets of an $m$-set |
| $\frac1{(1 - x)^m}$ | $\binom{n + m - 1}{m - 1}$ | multisets of size $n$ from $m$ kinds |
| $e^x$ (EGF) | $1$ | one set of each size |
| $\frac1{1 - x}$ (EGF) | $n!$ | permutations (orderings) |

## 4. Worked examples

**(a) Change with 1, 2 and 5.** $A(x) = \frac1{(1 - x)(1 - x^2)(1 - x^5)}$. Computing coefficients is a loop: multiplying by $\frac1{1 - x^c}$ is the update $a_k \mathrel{+}= a_{k-c}$ for $k$ increasing. The simulation gives $a_{10} = 10$, $a_{100} = 541$, $a_{1000} = 50{,}401$, and confirms that $a_n = \operatorname{round}((n + 4)^2/20)$ for every $n \le 1000$. Section 7 explains the $n^2/20$: it comes from the triple pole at $x = 1$.

**(b) Fibonacci and Binet.** With $F_0 = 0$, $F_1 = 1$, $F_n = F_{n-1} + F_{n-2}$:

$$F(x) = \sum_{n\ge0}F_nx^n = x + \sum_{n\ge2}(F_{n-1} + F_{n-2})x^n = x + xF(x) + x^2F(x),$$

so $F(x) = \frac x{1 - x - x^2}$. The denominator factors as $(1 - \varphi x)(1 - \psi x)$ with $\varphi = \frac{1 + \sqrt5}2$, $\psi = \frac{1 - \sqrt5}2$, and partial fractions give $F(x) = \frac1{\sqrt5}\big(\frac1{1 - \varphi x} - \frac1{1 - \psi x}\big)$, hence Binet's formula $F_n = (\varphi^n - \psi^n)/\sqrt5$. Since $\lvert\psi\rvert < 1$, $F_n$ is $\varphi^n/\sqrt5$ rounded: $F_{30} = 832{,}040$ and $\varphi^{30}/\sqrt5 = 832{,}040.0000$.

**(c) A second-order recurrence.** $a_n = 5a_{n-1} - 6a_{n-2}$, $a_0 = 0$, $a_1 = 1$. The same steps give $A(x)(1 - 5x + 6x^2) = x$, so $A(x) = \frac x{(1 - 2x)(1 - 3x)} = \frac1{1 - 3x} - \frac1{1 - 2x}$ and $a_n = 3^n - 2^n$: $0, 1, 5, 19, 65, 211, \dots$, which the simulation matches to $n = 10$.

**(d) Catalan numbers.** A binary tree is empty or a root with a left and a right subtree, so its OGF by number of nodes satisfies $C(x) = 1 + xC(x)^2$. Solving the quadratic, and choosing the root that is finite at $x = 0$,

$$C(x) = \frac{1 - \sqrt{1 - 4x}}{2x}.$$

By the binomial series $\sqrt{1 - 4x} = 1 - 2\sum_{n\ge1}\frac1n\binom{2n - 2}{n - 1}x^n$, so $C_n = \frac1{n + 1}\binom{2n}n$: $1, 1, 2, 5, 14, 42, \dots$, $C_{10} = 16{,}796$. The same numbers count balanced parenthesisations, triangulations of an $(n + 2)$-gon and Dyck paths.

**(e) Derangements, an EGF.** A permutation of $[n]$ splits uniquely into its fixed points and a derangement of the rest. Choosing which $k$ points are fixed: $n! = \sum_k\binom nkD_{n-k}$. In EGFs that is $\frac1{1 - x} = e^x\hat D(x)$, so

$$\hat D(x) = \frac{e^{-x}}{1 - x},\qquad \frac{D_n}{n!} = \sum_{k=0}^n\frac{(-1)^k}{k!} \to \frac1e.$$

$D_{10} = 1{,}334{,}961$, and $D_{10}/10! = 0.3678794643$ against $1/e = 0.3678794412$; $D_n$ is $n!/e$ rounded. In 20,000 random permutations of 10, 36.4% had no fixed point.

**(f) Set partitions, Bell and Stirling numbers.** A partition of $[n]$ is a set of nonempty blocks, and a block is a nonempty set, with EGF $e^x - 1$. By the exponential formula (Theorem 3), partitions have EGF $\exp(e^x - 1)$, whose coefficients are the Bell numbers $1, 1, 2, 5, 15, 52, 203, 877, 4140, 21147, 115975$. Partitions into exactly $k$ blocks have EGF $(e^x - 1)^k/k!$, giving the Stirling numbers $S(n, k) = \frac1{k!}\sum_j(-1)^{k-j}\binom kjj^n$; for $n = 10$ they are $1, 511, 9330, 34105, 42525, 22827, 5880, 750, 45, 1$, summing to $B_{10}$. Involutions (permutations with only 1- and 2-cycles) have EGF $\exp(x + x^2/2)$: $1, 1, 2, 4, 10, 26, 76, 232, \dots$

**(g) Dice.** One die has PGF $\frac16(s + s^2 + \cdots + s^6)$. The total of three independent dice has PGF its cube. Expanding, 27 of the 216 outcomes total 10 and 25 total 9 (Galileo wrote a short note explaining exactly this to gamblers who had noticed that 10 beats 9). The mean is $G'(1) = 10.5$ and the variance $G''(1) + G'(1) - G'(1)^2 = 8.75$, three times a single die's $35/12$.

**(h) Extinction of a family name.** In a Galton–Watson process every individual independently has $\xi$ children, with PGF $G$. If $Z_n$ is the size of generation $n$ and $Z_0 = 1$, then $G_{Z_{n+1}} = G_{Z_n}\circ G$, so $G_{Z_n} = G^{\circ n}$ and $P(Z_n = 0) = G^{\circ n}(0)$. Theorem 4 shows the extinction probability is the smallest root of $q = G(q)$ in $[0, 1]$. For Poisson($m$) offspring, $G(s) = e^{m(s - 1)}$:

| mean offspring $m$ | $q$ from $q = G(q)$ | simulated (20,000 trees) |
|---|---|---|
| 0.8 | 1 | 1.0000 |
| 1.5 | 0.4172 | 0.4165 |
| 2.0 | 0.2032 | 0.2000 |

**(i) Partitions of an integer.** Parts of size $k$ can be used any number of times, so $\sum_np(n)x^n = \prod_{k\ge1}\frac1{1 - x^k}$. The loop of (a) with every coin size gives $p(100) = 190{,}569{,}292$ and $p(200) = 3{,}972{,}999{,}029{,}388$. Hardy and Ramanujan's leading term $\frac1{4n\sqrt3}e^{\pi\sqrt{2n/3}}$ gives ratios $0.873, 0.956, 0.969, 0.986$ at $n = 10, 100, 200, 1000$. Euler's identity, partitions into distinct parts equal partitions into odd parts, is the one-line computation

$$\prod_k(1 + x^k) = \prod_k\frac{1 - x^{2k}}{1 - x^k} = \prod_k\frac1{1 - x^{2k-1}},$$

since the numerators cancel the even factors of the denominator. Both counts are $1, 1, 2, 2, 3, 4, 5, 6, 8, 10, 12, 15$ for $n = 1, \dots, 12$, and agree to $n = 50$.

## 5. Faded example

Count the binary strings of length $n$ with no two consecutive 1s.

1. Such a string is empty, or "0" followed by a valid string, or "1" (and then "0" if anything follows) followed by a valid string, or the single string "1". Write the OGF $B(x)$: $B = 1 + xB + x + x^2B$, the four cases in order.
2. Solve: $B(x) = \frac{1 + x}{1 - x - x^2}$.
3. *You finish:* show that $b_n = F_{n+2}$, so the count for $n = 10$ is 144, and give the growth rate.

<details><summary>Solution</summary>

$\frac{1 + x}{1 - x - x^2} = \frac{F(x)}x + F(x)$, where $F(x) = \frac x{1 - x - x^2}$, so $b_n = F_{n+1} + F_n = F_{n+2}$; $b_{10} = F_{12} = 144$. The nearest singularity is $1/\varphi$, so $b_n$ grows like $\varphi^n$.

</details>

## 6. Quick checks

1. What is $[x^n]\frac1{(1 - x)^2}$, and what does it count?
2. Why does the formula $\frac1{1 - x - x^2}$ make sense as a formal series even though $\frac1{1 - x - x^2}$ blows up at $x = 0.618$?
3. Which has the larger coefficients for large $n$: $\frac1{1 - 3x}$ or $\frac1{(1 - 2x)^{10}}$?

<details><summary>Answers</summary>

1. $n + 1$: pairs $(i, j)$ with $i + j = n$, or multisets of size $n$ from 2 kinds.
2. A formal series with nonzero constant term has a formal inverse, computed coefficient by coefficient; convergence only matters when you use analysis to estimate coefficients.
3. $3^n$ wins: the second is $\binom{n + 9}9 2^n$, and $(3/2)^n$ beats any polynomial. Singularity at $1/3$ is nearer than at $1/2$.

</details>

## 7. Theory

### Theorem 1 (the ring of formal power series)

Formal power series form a commutative ring $\mathbb Q[[x]]$ without zero divisors. $A$ has a multiplicative inverse if and only if $a_0 \ne 0$. If $B$ has $b_0 = 0$, the composition $A(B(x))$ is defined. Formal differentiation obeys the usual product and chain rules.

*Proof.* Associativity and distributivity are identities among finite sums. If $AB = 1$, then $a_0b_0 = 1$, so $a_0 \ne 0$. Conversely, if $a_0 \ne 0$, solve $\sum_{k=0}^na_kb_{n-k} = [n = 0]$ recursively: $b_0 = 1/a_0$ and $b_n = -\frac1{a_0}\sum_{k=1}^na_kb_{n-k}$. If the lowest nonzero terms of $A$ and $B$ are $a_ix^i$ and $b_jx^j$, then $AB$ has $a_ib_jx^{i+j} \ne 0$, so there are no zero divisors. For composition, $B^k$ starts at $x^k$, so $[x^n]\sum_ka_kB^k$ involves only $k \le n$, a finite sum. The product rule $(AB)' = A'B + AB'$ is checked on monomials, $(x^{i+j})' = ix^{i+j-1} + jx^{i+j-1}$, and extends by linearity; the chain rule follows from the product rule for powers $B^k$ and linearity. $\square$

So every manipulation in section 4 (dividing by $1 - x - x^2$, square roots of series with constant term 1, exponentials of series with constant term 0) is legitimate without ever asking whether anything converges.

### Theorem 2 (rational functions and linear recurrences)

A sequence satisfies $a_n = c_1a_{n-1} + \cdots + c_da_{n-d}$ for all $n \ge d$ if and only if $A(x) = \frac{P(x)}{Q(x)}$ with $Q(x) = 1 - c_1x - \cdots - c_dx^d$ and $\deg P < d$. If $Q(x) = \prod_i(1 - \alpha_ix)^{m_i}$, then

$$a_n = \sum_i p_i(n)\alpha_i^n$$

with $p_i$ a polynomial of degree less than $m_i$.

*Proof.* $[x^n](Q(x)A(x)) = a_n - c_1a_{n-1} - \cdots - c_da_{n-d}$ (with $a_k = 0$ for $k < 0$). This is zero for all $n \ge d$ exactly when $QA$ is a polynomial of degree less than $d$. For the formula, partial fractions write $P/Q$ as a sum of terms $\frac{\beta}{(1 - \alpha_ix)^j}$ with $j \le m_i$, and $[x^n](1 - \alpha x)^{-j} = \binom{n + j - 1}{j - 1}\alpha^n$, a polynomial in $n$ of degree $j - 1$ times $\alpha^n$. $\square$

In example (a), $Q = (1 - x)(1 - x^2)(1 - x^5)$ has the root $x = 1$ three times, and the other roots are $-1$ and the nontrivial fifth roots of unity, each once. The triple pole contributes a quadratic polynomial in $n$; the others contribute bounded periodic terms. Expanding near $x = 1$, with $1 - x^2 = (1 - x)(1 + x)$ and $1 - x^5 = (1 - x)(1 + x + \cdots + x^4)$, the leading term is $\frac1{2\cdot5}(1 - x)^{-3}$, whose coefficients are $\frac1{10}\binom{n + 2}2 \approx \frac{n^2}{20}$. The periodic terms are small enough that rounding $(n + 4)^2/20$ absorbs them, which is the identity the simulation checks.

### Theorem 3 (the exponential formula)

Let a *component* class have EGF $\hat G(x) = \sum_{k\ge1}g_k\frac{x^k}{k!}$, with $g_k$ the number of components on a given $k$-element label set. The number of ways to partition $[n]$ into blocks and put a component on each block has EGF $\exp(\hat G(x))$. More generally, if the blocks of a structure on $[n]$ are labelled independently, $\hat C = \hat A\hat B$ counts ordered pairs of an $A$-structure and a $B$-structure on complementary label sets.

*Proof.* The product rule first: a pair on $[n]$ is a choice of the $k$-subset $S$ carrying the $A$-structure, then an $A$-structure on $S$ and a $B$-structure on $[n]\setminus S$, so $c_n = \sum_k\binom nka_kb_{n-k}$, and $\frac{c_n}{n!} = \sum_k\frac{a_k}{k!}\frac{b_{n-k}}{(n-k)!}$, which is $[x^n]\hat A\hat B$. By induction, $\hat G^k$ counts ordered $k$-tuples of components on disjoint nonempty label sets covering $[n]$. Each set of $k$ components corresponds to exactly $k!$ ordered tuples (the blocks are disjoint and nonempty, so the components are distinct), so sets of exactly $k$ components have EGF $\hat G^k/k!$. Summing over $k$ gives $\exp(\hat G)$. $\square$

Permutations are sets of cycles, and there are $(k - 1)!$ cycles on $k$ labels, so $\hat G = \sum\frac{x^k}k = -\log(1 - x)$ and $\exp\hat G = \frac1{1 - x}$. Removing the 1-cycles gives $\exp(-\log(1 - x) - x) = \frac{e^{-x}}{1 - x}$, example (e) again. Marking each cycle by a variable $u$ gives $\exp(-u\log(1 - x)) = (1 - x)^{-u}$, so the number of cycles $K_n$ of a uniformly random permutation has PGF $\frac{u(u + 1)\cdots(u + n - 1)}{n!}$, a product of independent Bernoulli($\frac1j$) PGFs. Hence $\mathbb EK_n = H_n = \sum_{j\le n}\frac1j$; for $n = 10$, $H_{10} = 2.929$ and the simulation's mean is 2.925.

### Theorem 4 (probability generating functions and extinction)

(i) $G_X$ determines the distribution, $G_X(1) = 1$, $\mathbb EX = G_X'(1^-)$, and $\operatorname{Var}X = G''(1) + G'(1) - G'(1)^2$ when finite. (ii) For independent $X, Y$, $G_{X+Y} = G_XG_Y$. (iii) For a Galton–Watson process with offspring PGF $G$ and $P(\xi = 1) < 1$, the extinction probability $q$ is the smallest root of $s = G(s)$ in $[0, 1]$, and $q = 1$ if and only if $\mathbb E\xi \le 1$.

*Proof.* (i) The coefficients of a power series are its Taylor coefficients at 0, and $G'(s) = \mathbb E[Xs^{X-1}]$, $G''(s) = \mathbb E[X(X - 1)s^{X-2}]$, with Abel's theorem (monotone convergence) at $s = 1$. (ii) $\mathbb E[s^{X+Y}] = \mathbb E[s^X]\mathbb E[s^Y]$ by independence. (iii) Conditioning on the first generation, $Z_{n+1}$ is a sum of $Z_1$ independent copies of $Z_n$, so $G_{Z_{n+1}}(s) = G(G_{Z_n}(s))$ and $q_n = P(Z_n = 0) = G^{\circ n}(0)$. The events $\{Z_n = 0\}$ increase, so $q = \lim q_n$, and by continuity $q = G(q)$. If $r \in [0, 1]$ is any fixed point, $q_0 = 0 \le r$, and $G$ is increasing, so $q_n = G(q_{n-1}) \le G(r) = r$ by induction; hence $q \le r$. Finally, $G$ is convex on $[0, 1]$ with $G(1) = 1$. If $G'(1) = \mathbb E\xi \le 1$ and $G$ is not the identity, then $G(s) > s$ on $[0, 1)$ (strictly convex, or linear with slope less than 1), so the only fixed point is 1. If $\mathbb E\xi > 1$, then $G(s) < s$ just below 1 while $G(0) \ge 0$, so there is a fixed point in $[0, 1)$. $\square$

### Theorem 5 (growth from the nearest singularity)

Let $A(x) = \sum a_nx^n$ have radius of convergence $\rho \in (0, \infty)$. Then $\limsup_n\lvert a_n\rvert^{1/n} = 1/\rho$ (Cauchy–Hadamard), and $\rho$ equals the distance from 0 to the nearest singularity of the analytic function $A$. If $a_n \ge 0$, then $x = \rho$ itself is a singularity (Pringsheim). Moreover:

- if $A$ is meromorphic on $\lvert x\rvert < R$ for some $R > \rho$ and its only singularity on $\lvert x\rvert = \rho$ is a pole of order $m$ at $\rho$ with $A(x) \sim c(1 - x/\rho)^{-m}$, then $a_n = c\frac{n^{m-1}}{(m - 1)!}\rho^{-n}(1 + O(1/n))$;
- (Flajolet–Odlyzko transfer) if $A(x) \sim c(1 - x/\rho)^{\alpha}$ near $\rho$, with $\alpha \notin \{0, 1, 2, \dots\}$ and $A$ analytic in a slightly larger indented disc, then $a_n \sim \frac{c}{\Gamma(-\alpha)}n^{-\alpha-1}\rho^{-n}$.

*Proof of the first two claims.* Cauchy–Hadamard: if $\lvert x\rvert < 1/\limsup\lvert a_n\rvert^{1/n}$, the terms $\lvert a_nx^n\rvert$ are eventually bounded by $r^n$ with $r < 1$, and if $\lvert x\rvert$ is larger they do not tend to 0. A power series is analytic inside its disc of convergence, so there is no singularity in $\lvert x\rvert < \rho$; and if there were none on $\lvert x\rvert = \rho$ either, $A$ would extend analytically to a slightly larger disc, whose Taylor series at 0 (the same coefficients) would converge there, contradicting the definition of $\rho$. For the pole case: subtract the principal part at $\rho$, which by Theorem 2's calculation has coefficients $c\binom{n + m - 1}{m - 1}\rho^{-n} + (\text{lower powers of } n)\rho^{-n}$. The remainder is analytic on a disc of radius $R' > \rho$, so its coefficients are $O(R'^{-n})$ by Cauchy–Hadamard, which is exponentially smaller. $\square$

The transfer theorem is proved by Cauchy's coefficient formula $a_n = \frac1{2\pi i}\oint\frac{A(x)}{x^{n+1}}dx$ on a contour that hugs the singularity (Flajolet and Sedgewick, ch. VI). It explains the Catalan asymptotics: $C(x) = \frac{1 - \sqrt{1 - 4x}}{2x}$ has $\rho = \frac14$ and $\alpha = \frac12$ with $c = -2$ near $x = \frac14$, and $\Gamma(-\frac12) = -2\sqrt\pi$, so

$$C_n \sim \frac{4^n}{n^{3/2}\sqrt\pi}.$$

The ratio of $C_n$ to this is $0.898$ at $n = 10$, $0.946$ at $n = 20$ and $0.989$ at $n = 100$. The next term of the expansion is $(1 - \frac9{8n})$, and with it the ratios are $1.012$, $1.003$ and $1.0001$.

The same square root appears in the simple random walk: the probability of being back at 0 at time $2n$ is $\binom{2n}n4^{-n}$, with OGF $\sum_n\binom{2n}n4^{-n}z^n = (1 - z)^{-1/2}$ (so $\rho = 1$ and $\alpha = -\frac12$), so it is $\sim\frac1{\sqrt{\pi n}}$: at $n = 1000$, $0.017839$ against $0.017841$.

Partitions are the exception that proves the rule. $\prod(1 - x^k)^{-1}$ has radius 1, but every root of unity is a singularity, so the unit circle is a natural boundary and no single singularity dominates. Coefficient growth is then subexponential but superpolynomial, and the Hardy–Ramanujan circle method, which sums contributions from all the roots of unity, gives $p(n) \sim \frac1{4n\sqrt3}e^{\pi\sqrt{2n/3}}$.

## 8. Pitfalls

- **Off-by-one in recurrences.** Multiply the recurrence by $x^n$ only for the $n$ where it holds, and add back the initial terms; forgetting the $x$ in $F(x) - x = \cdots$ shifts the whole sequence.
- **OGF where an EGF is needed.** If the objects carry labels and you combine them by distributing labels, you need EGFs; using OGFs undercounts by the $\binom nk$ factors. Unlabelled objects (integer partitions, coin change) use OGFs.
- **Assuming convergence matters.** Formal manipulations are valid whenever every coefficient is a finite computation (Theorem 1). Convergence matters only when you use analysis, as in Theorem 5.
- **Reading growth off the wrong singularity.** The singularity *nearest to 0* governs growth, and a singularity on the same circle at another angle (such as $-1$ for coins 1 and 2) adds periodic fluctuations, not a different rate.
- **Taking the wrong root.** $C(x) = 1 + xC^2$ has two solutions; only $\frac{1 - \sqrt{1 - 4x}}{2x}$ is a power series, because the other is $\sim\frac1x$ at 0.

## 9. Simulation

[`sims/genfun.py`](/math/discrete/generating-functions/sims/genfun/) checks:

- the coin counts by series multiplication, and the closed form for coins 1, 2 and 5;
- Fibonacci and Binet, and the recurrence $a_n = 5a_{n-1} - 6a_{n-2}$;
- Catalan numbers from $C = 1 + xC^2$, against the closed form and the transfer asymptotics;
- derangements, Bell numbers, involutions and Stirling numbers from EGFs, and the mean number of cycles;
- dice and branching-process extinction from PGFs, against 20,000 simulated trees;
- partition numbers against Hardy–Ramanujan, and Euler's distinct-equals-odd identity;
- growth rates of tribonacci compositions and random-walk returns.

## 12. Connections

- **← <Ref to="math/probability/counting">counting</Ref>:** binomial coefficients and the product rule are the dictionary's first entries.
- **← <Ref to="math/calculus/sequences-and-series#power-series">power series</Ref>:** the radius of convergence is the analytic side of section 7.
- **→ <a href="/math/discrete/probabilistic-method/">the probabilistic method</a>:** counting arguments and expectations of indicator sums.
- **→ <a href="/math/probability/markov-chains/">Markov chains</a>:** first-passage and return probabilities have generating functions, as in the random-walk example.
- **↔ <a href="/math/fourier/fourier-series/">Fourier series</a>:** a generating function evaluated on the unit circle is a Fourier series, and Cauchy's coefficient formula is the Fourier coefficient integral.

## Further reading

- Wilf, *generatingfunctionology*, ch. 1–4: the clothesline, recurrences, the exponential formula, with many exercises. Free online.
- Flajolet and Sedgewick, *Analytic Combinatorics*, Part A (symbolic method) and ch. IV–VI (singularity analysis). Free online.
- Graham, Knuth and Patashnik, *Concrete Mathematics*, ch. 7: generating functions with a computer scientist's eye.
