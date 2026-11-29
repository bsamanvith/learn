# Modular arithmetic

The tour reduced huge powers to their last digit, inverted numbers on a clock, walked a line on a
torus to solve simultaneous congruences, and ran RSA on four-digit numbers. This text proves
what made each step work: congruence is compatible with arithmetic, units are exactly the
numbers coprime to $n$, Euler's theorem is Lagrange's theorem in disguise, the Chinese remainder
theorem is a ring isomorphism, and the unit group mod a prime is cyclic.

Notation: $n \ge 1$ is the modulus, $\mathbb Z/n$ (also written $\mathbb Z/n\mathbb Z$ or $\mathbb Z_n$) is the set of
residue classes, $[a]$ or just $a$ is the class of $a$. $(\mathbb Z/n)^\times$ is the set of units (classes with
a multiplicative inverse), $\varphi(n) = |(\mathbb Z/n)^\times|$, and $\operatorname{ord}_n(a)$ is the order of $a$ in it. $p$ is prime.

## 1. Hook: a secret over an open line

Alice and Bob have never met and can only talk on a line that Eve records. Can they agree on a
secret number that Eve can't work out? It sounds impossible: anything they say, Eve hears.

In 1976 Diffie and Hellman showed how. Fix a large prime $p$ and a number $g$, publicly. Alice picks
a secret $a$ and announces $A = g^a \bmod p$; Bob picks $b$ and announces $B = g^b \bmod p$. Then Alice
computes $B^a$ and Bob computes $A^b$, and both get $g^{ab} \bmod p$. Eve knows $p, g, A, B$; to get
$g^{ab}$ she seems to need $a$ from $g^a$, and nobody knows how to do that fast for well-chosen
$p$ of 2048 bits. With $p = 23$, $g = 5$, $a = 6$, $b = 15$: Alice sends 8, Bob sends 19, and both
arrive at 2 (the simulation checks it).

Three things have to be true for this to work: arithmetic mod $p$ must be well defined (§7,
Theorem 1), powers must be computable fast (Theorem 5), and the powers of $g$ should run through
many values before repeating, ideally all of them (Theorem 9). That is this chapter.

## 2. Intuition: a number line wrapped round a circle

Wrap the integer line round a circle of circumference $n$. Numbers that land on the same point are
*congruent*: they differ by a whole number of laps. Adding $b$ turns the circle by $b$ notches, and
multiplying by $a$ is "add $a$ to itself", so both make sense on the circle: where you land
doesn't depend on which lap you started from.

Division is where the circle differs from the line. Multiplying by $a$ sends the $n$ points to
$n$ points; if two collide (as $3\cdot0 \equiv 3\cdot4 \pmod{12}$), the map isn't reversible and $a$
has no inverse. Collisions happen exactly when $a$ shares a factor with $n$. If $n$ is prime there
are none, and the circle is a *field*: as good as $\mathbb Q$ for algebra, but finite.

Powers are where the finiteness bites. The units form a finite group, so the powers of a unit must
cycle, and the cycle length is constrained by the size of the group. That single observation is
Fermat's little theorem, Euler's theorem and the correctness of RSA.

## 3. Definition

**Congruence.** For $n \ge 1$, $a \equiv b \pmod n$ means $n \mid a - b$. The *residue class* of $a$ is
$[a] = \{a + kn : k \in \mathbb Z\}$, and $\mathbb Z/n = \{[0], [1], \ldots, [n-1]\}$.

**Operations.** $[a] + [b] = [a + b]$ and $[a][b] = [ab]$ (well defined by Theorem 1). With them
$\mathbb Z/n$ is a commutative ring with $0 = [0]$ and $1 = [1]$.

**Units and $\varphi$.** $[a]$ is a *unit* if $[a][x] = [1]$ for some $x$, the *inverse* $[a]^{-1}$.
$(\mathbb Z/n)^\times$ is the set of units; Euler's *totient* is $\varphi(n) = |(\mathbb Z/n)^\times|$.

**Order and primitive root.** For a unit $a$, $\operatorname{ord}_n(a)$ is the least $k \ge 1$ with $a^k \equiv 1$. A
*primitive root* mod $n$ is a unit of order $\varphi(n)$, so its powers are all the units.

**Discrete logarithm.** If $g$ is a primitive root mod $p$, every unit $y$ is $g^k$ for a unique
$k \in \{0, \ldots, p - 2\}$, written $k = \log_g y$.

## 4. Worked examples

### (a) Reducing as you go

The last digit of $7^{2026}$: mod 10 the powers of 7 are $7, 9, 3, 1, 7, \ldots$, period 4, and
$2026 \equiv 2 \pmod 4$, so $7^{2026} \equiv 7^2 \equiv 9$. Mod 11, $2^{10} = 1024 = 93\cdot11 + 1 \equiv 1$, as
Fermat predicts. Mod 9, $10 \equiv 1$, so $4567 \equiv 4 + 5 + 6 + 7 = 22 \equiv 4$ and $891 \equiv 8 + 9 + 1 \equiv 0$,
so $4567\cdot891$ must be $\equiv 0 \pmod 9$; indeed $4{,}069{,}197$ has digit sum 36.

### (b) An inverse and a linear congruence

$7^{-1} \bmod 26$: $26 = 3\cdot7 + 5$, $7 = 5 + 2$, $5 = 2\cdot2 + 1$, so
$1 = 5 - 2\cdot2 = 5 - 2(7 - 5) = 3\cdot5 - 2\cdot7 = 3(26 - 3\cdot7) - 2\cdot7 = 3\cdot26 - 11\cdot7$. Hence
$7^{-1} \equiv -11 \equiv 15$; check $7\cdot15 = 105 = 4\cdot26 + 1$.

$12x \equiv 6 \pmod{18}$: $\gcd(12, 18) = 6$ divides 6, so divide through: $2x \equiv 1 \pmod 3$, $x \equiv 2 \pmod 3$.
Mod 18 that is six solutions, $2, 5, 8, 11, 14, 17$ (Theorem 3). $12x \equiv 5 \pmod{18}$ has none.

### (c) Euler's $\varphi$

$\varphi(n)$ for $n = 1, \ldots, 12$ is $1, 1, 2, 2, 4, 2, 6, 4, 6, 4, 10, 4$. For $n = 36 = 2^2\cdot3^2$, Theorem 8 gives
$\varphi(36) = 36(1 - \tfrac12)(1 - \tfrac13) = 12$. Then $a^{12} \equiv 1 \pmod{36}$ for every $a$ coprime to 36.
Note $\varphi(12) = 4 \ne \varphi(2)\varphi(6) = 2$: $\varphi$ is multiplicative only on *coprime* arguments.

### (d) The Sunzi problem

$x \equiv 2 \pmod 3$, $x \equiv 3 \pmod 5$, $x \equiv 2 \pmod 7$, $M = 105$. Build numbers that are 1 for one
modulus and 0 for the others: $e_1 = 35\cdot(35^{-1} \bmod 3) = 35\cdot2 = 70$, $e_2 = 21\cdot(21^{-1} \bmod 5) = 21\cdot1 = 21$,
$e_3 = 15\cdot(15^{-1} \bmod 7) = 15\cdot1 = 15$. Then
$$
x \equiv 2\cdot70 + 3\cdot21 + 2\cdot15 = 233 \equiv 23 \pmod{105}.
$$
The $e_i$ are the idempotents of the CRT isomorphism: $e_1 \mapsto (1, 0, 0)$, and so on.

### (e) Primitive roots mod 13, and RSA

The powers of 2 mod 13 are $1, 2, 4, 8, 3, 6, 12, 11, 9, 5, 10, 7$: all twelve units, so 2 is a primitive
root, and $\log_2 11 = 7$. The primitive roots mod 13 are $2, 6, 7, 11$, which is $\varphi(12) = 4$ of them
(Theorem 9). By contrast 3 has order 3 mod 13. Mod 8 there is no primitive root at all: $3^2 \equiv 5^2 \equiv 7^2 \equiv 1$.

RSA with $p = 61$, $q = 53$: $n = 3233$, $\varphi(n) = 3120$, $e = 17$, and the extended Euclidean
algorithm gives $d = 2753$ ($17\cdot2753 = 46801 = 15\cdot3120 + 1$). Then $65^{17} \equiv 2790$ and
$2790^{2753} \equiv 65 \pmod{3233}$. The simulation checks decryption for every $m < 3233$.

## 5. Faded example

Solve $x \equiv 1 \pmod 4$, $x \equiv 2 \pmod 9$.

1. $\gcd(4, 9) = $ ______, so there is exactly one solution mod ______.
2. Write $x = 1 + 4t$. Then $1 + 4t \equiv 2 \pmod 9$, so $4t \equiv $ ______ $\pmod 9$.
3. $4^{-1} \bmod 9 = $ ______ (since $4\cdot$ ______ $= 28 \equiv 1$), so $t \equiv $ ______ and $x = $ ______.

<details><summary>Answers</summary>

1. 1; 36.
2. 1.
3. 7; 7; $t \equiv 7$; $x = 1 + 28 = 29$. Check: $29 = 7\cdot4 + 1 = 3\cdot9 + 2$.

</details>

## 6. Quick checks

1. Why can't $x^2 \equiv 2 \pmod 3$ have a solution?
2. What is $\varphi(p^k)$?
3. If $a^{12} \equiv 1 \pmod n$ and $a^{18} \equiv 1 \pmod n$, what can $\operatorname{ord}_n(a)$ be?
4. Compute $10! \bmod 11$.

<details><summary>Answers</summary>

1. Squares mod 3 are $0^2 = 0$, $1^2 = 1$, $2^2 = 4 \equiv 1$. Never 2.
2. $p^k - p^{k-1}$: the non-units are the $p^{k-1}$ multiples of $p$.
3. A divisor of $\gcd(12, 18) = 6$: $1, 2, 3$ or $6$ (Theorem 4).
4. $-1 \equiv 10$, by Wilson's theorem (Exercise MA.11).

</details>

## 7. Theory

**Theorem 1 (congruence is a ring congruence).** Congruence mod $n$ is an equivalence relation, and if
$a \equiv a'$ and $b \equiv b'$ then $a \pm b \equiv a' \pm b'$ and $ab \equiv a'b'$. Hence $\mathbb Z/n$ with the operations of §3
is a commutative ring with $n$ elements.

*Proof.* Reflexive ($n \mid 0$), symmetric ($n \mid x \Rightarrow n \mid -x$), transitive ($n \mid a - b$ and $n \mid b - c$ give
$n \mid a - c$). For the operations, $(a + b) - (a' + b') = (a - a') + (b - b')$ and $ab - a'b' = a(b - b') + (a - a')b'$
are sums of multiples of $n$. So the classes $[a + b]$, $[ab]$ don't depend on the representatives, and
every ring axiom holds in $\mathbb Z/n$ because it holds in $\mathbb Z$. Division with remainder shows the $n$
classes $[0], \ldots, [n-1]$ are distinct and exhaust $\mathbb Z$. ∎

In the language of <a href="/math/algebra/rings-and-ideals/">rings and ideals</a>, $\mathbb Z/n$ is the quotient ring $\mathbb Z/n\mathbb Z$.

**Theorem 2 (units).** $[a]$ is a unit in $\mathbb Z/n$ iff $\gcd(a, n) = 1$. In particular $\mathbb Z/n$ is a field iff $n$ is prime,
and $(\mathbb Z/n)^\times$ is an abelian group of order $\varphi(n)$.

*Proof.* If $\gcd(a, n) = 1$, <Ref to="math/number-theory/divisibility-and-primes#b-zouts-identity">Bézout</Ref> gives
$ax + ny = 1$, so $ax \equiv 1$. Conversely if $ax \equiv 1$ then $ax - 1 = ny$, and any common divisor of $a, n$
divides 1. For $n = p$ prime, every $a \not\equiv 0$ is coprime to $p$; for composite $n = rs$ with $1 < r, s < n$,
$[r][s] = [0]$, so $[r]$ is a zero divisor and can't be a unit. Products and inverses of units are units, so
$(\mathbb Z/n)^\times$ is a group. ∎

**Theorem 3 (linear congruences).** Let $d = \gcd(a, n)$. Then $ax \equiv b \pmod n$ is solvable iff $d \mid b$, and then it
has exactly $d$ solutions mod $n$, forming one class mod $n/d$.

*Proof.* $ax \equiv b$ iff $ax + ny = b$ for some $y$, which is solvable iff $d \mid b$
(<Ref to="math/number-theory/divisibility-and-primes#linear-diophantine">linear Diophantine equations</Ref>), with
$x = x_0 + (n/d)t$. These are $d$ distinct classes mod $n$ ($t = 0, \ldots, d - 1$). ∎

**Theorem 4 (orders).** For a unit $a$ mod $n$: $a^k \equiv 1$ iff $\operatorname{ord}_n(a) \mid k$; and $\operatorname{ord}_n(a^j) = \operatorname{ord}_n(a)/\gcd(j, \operatorname{ord}_n(a))$.

*Proof.* The first is Theorem 3 of <a href="/math/algebra/groups/">groups</a> (cyclic subgroups). For the second, let $m = \operatorname{ord}(a)$ and
$g = \gcd(j, m)$. $(a^j)^k = 1$ iff $m \mid jk$ iff $(m/g) \mid (j/g)k$ iff $(m/g) \mid k$, as $m/g$ and $j/g$ are coprime. ∎

**Theorem 5 (Euler, Fermat).** If $\gcd(a, n) = 1$ then $a^{\varphi(n)} \equiv 1 \pmod n$. For a prime $p$: $a^{p-1} \equiv 1$ if
$p \nmid a$, and $a^p \equiv a$ for all $a$.

*First proof (Lagrange).* $(\mathbb Z/n)^\times$ is a group of order $\varphi(n)$ (Theorem 2), so the order of $a$ divides
$\varphi(n)$ by <Ref to="math/algebra/groups#subgroups-and-lagrange">Lagrange's theorem</Ref>, and $a^{\varphi(n)} = 1$.

*Second proof (no group theory).* Let $u_1, \ldots, u_\varphi$ be the units. Multiplication by $a$ permutes them (it is
injective, since $a$ is invertible). So $\prod_i (au_i) \equiv \prod_i u_i$, i.e. $a^{\varphi(n)}U \equiv U$ with $U = \prod u_i$ a unit;
cancel $U$. For $a^p \equiv a$: true if $p \mid a$, and otherwise multiply $a^{p-1} \equiv 1$ by $a$. ∎

**Square-and-multiply.** To compute $a^k \bmod n$, write $k$ in binary, $k = \sum_i b_i2^i$. Compute
$a, a^2, a^4, \ldots, a^{2^L}$ by squaring ($L = \lfloor\log_2 k\rfloor$ squarings), and multiply together those with $b_i = 1$
(at most $L + 1$ products), reducing mod $n$ each time so no number exceeds $n^2$. Total at most
$2\log_2 k + 1$ multiplications. For $k = 10^6$ (20 binary digits, seven of them 1) the simulation's loop
uses 27. Without the reduction $3^{10^6}$ would have 477,122 digits.

**Theorem 6 (Chinese remainder theorem).** If $m_1, \ldots, m_r$ are pairwise coprime and $M = m_1\cdots m_r$, then
$$
\mathbb Z/M \to \mathbb Z/m_1 \times\cdots\times \mathbb Z/m_r, \qquad x \mapsto (x \bmod m_1, \ldots, x \bmod m_r)
$$
is a ring isomorphism. Equivalently, the system $x \equiv a_i \pmod{m_i}$ has exactly one solution mod $M$, namely
$x = \sum_i a_iM_iy_i$ with $M_i = M/m_i$ and $y_i = M_i^{-1} \bmod m_i$.

*Proof.* The map is well defined and respects $+$ and $\times$ (Theorem 1, coordinate by coordinate). It is
injective: if $x \equiv 0 \pmod{m_i}$ for every $i$ then each $m_i \mid x$, and since they are pairwise coprime,
$M \mid x$ (by unique factorisation, or by induction with Theorem 5 of the divisibility chapter). Both sides
have $M$ elements, so it is a bijection. The formula works because $M_i \equiv 0 \pmod{m_j}$ for $j \ne i$, and
$M_iy_i \equiv 1 \pmod{m_i}$ (it exists as $\gcd(M_i, m_i) = 1$). ∎

If the moduli are not coprime, the system $x \equiv a \pmod m$, $x \equiv b \pmod n$ is solvable iff
$a \equiv b \pmod{\gcd(m, n)}$, and then uniquely mod $\operatorname{lcm}(m, n)$ (Exercise MA.9). The pm-crt figure shows both cases.

**Theorem 7 (units split too).** For coprime $m, n$, the CRT isomorphism restricts to a group isomorphism
$(\mathbb Z/mn)^\times \cong (\mathbb Z/m)^\times \times (\mathbb Z/n)^\times$, so $\varphi(mn) = \varphi(m)\varphi(n)$.

*Proof.* A ring isomorphism sends units to units, and $(u, v)$ is a unit of the product iff both coordinates are. ∎

**Theorem 8 (a formula for $\varphi$).** $\varphi(n) = n\prod_{p \mid n}\left(1 - \frac1p\right)$, and $\sum_{d \mid n}\varphi(d) = n$.

*Proof.* $\varphi(p^k) = p^k - p^{k-1}$ (the non-units are the multiples of $p$), then multiply over the prime powers
using Theorem 7. For the sum: sort the $n$ fractions $\frac1n, \frac2n, \ldots, \frac nn$ by their reduced denominator $d$;
exactly $\varphi(d)$ of them reduce to $\frac ad$ with $\gcd(a, d) = 1$. ∎

**Theorem 9 (primitive roots mod $p$).** For a prime $p$, $(\mathbb Z/p)^\times$ is cyclic: there is a primitive root $g$, and
there are exactly $\varphi(p - 1)$ of them.

*Proof.* Two facts. (i) In the field $\mathbb Z/p$, a polynomial of degree $k \ge 1$ has at most $k$ roots (Lagrange's
theorem on polynomials: if $f(r) = 0$, divide to get $f(x) = (x - r)q(x)$, and since a field has no zero divisors
every other root is a root of $q$; induct). (ii) For each $d \mid p - 1$, let $\psi(d)$ be the number of units of
order exactly $d$. If $\psi(d) > 0$, take $a$ of order $d$: then $1, a, \ldots, a^{d-1}$ are $d$ distinct roots of $x^d - 1$, so
by (i) they are *all* its roots, and every element of order $d$ is among them. The powers $a^j$ of order $d$ are
those with $\gcd(j, d) = 1$ (Theorem 4), so $\psi(d) = \varphi(d)$. Thus $\psi(d) \in \{0, \varphi(d)\}$ for each $d$. But every
unit has some order $d \mid p - 1$, so
$$
\sum_{d \mid p-1}\psi(d) = p - 1 = \sum_{d \mid p-1}\varphi(d)
$$
by Theorem 8. Since $\psi(d) \le \varphi(d)$ termwise and the sums agree, $\psi(d) = \varphi(d)$ for every $d$; in
particular $\psi(p - 1) = \varphi(p - 1) \ge 1$. ∎

The proof is not constructive: there is no known formula for a primitive root. In practice one
tests small $g$, using that $g$ is a primitive root iff $g^{(p-1)/q} \not\equiv 1$ for every prime $q \mid p - 1$.

### Going deeper

**Which $n$ have primitive roots?** Exactly $n = 1, 2, 4, p^k$ and $2p^k$ for odd primes $p$ (Gauss). For other $n$,
CRT splits $(\mathbb Z/n)^\times$ into at least two factors of even order, and no element can have order
$\varphi(n)$; mod 8, every unit squares to 1. The universal exponent, the least $\lambda(n)$ with $a^{\lambda(n)} \equiv 1$
for all units, is Carmichael's function, and RSA can use it in place of $\varphi(n)$.

**Why RSA decrypts.** With $n = pq$ and $ed \equiv 1 \pmod{\varphi(n)}$, write $ed = 1 + k\varphi(n)$. Mod $p$: if $p \nmid m$,
$m^{ed} = m(m^{p-1})^{k(q-1)} \equiv m$ by Fermat; if $p \mid m$ both sides are 0. The same mod $q$, so by CRT
$m^{ed} \equiv m \pmod n$ for *every* $m$, coprime or not.

**Fermat's test and its liars.** If $a^{n-1} \not\equiv 1 \pmod n$ then $n$ is composite: $3^{340} \equiv 56 \pmod{341}$
proves 341 composite without factoring it. But $2^{340} \equiv 1 \pmod{341}$ although $341 = 11\cdot31$, and
$561 = 3\cdot11\cdot17$ fools *every* coprime base (a Carmichael number; there are infinitely many, Alford–Granville–Pomerance
1994). The Miller–Rabin test repairs this by also checking square roots of 1, and it is what software uses.

**Hardness.** The best known classical algorithms for factoring and for discrete logs mod $p$ (the number
field sieve) take time roughly $\exp(c(\ln N)^{1/3}(\ln\ln N)^{2/3})$, faster than exponential but slower than any
polynomial. Shor's quantum algorithm does both in polynomial time, which is why post-quantum schemes
are being deployed (<a href="/computing/quantum/shors-algorithm/">Shor's algorithm</a>).

## 8. Pitfalls

- **Dividing a congruence.** $2\cdot3 \equiv 2\cdot9 \pmod{12}$, but $3 \not\equiv 9$. You may cancel $a$ only if $\gcd(a, n) = 1$; in general $ab \equiv ac \pmod n$ gives $b \equiv c \pmod{n/\gcd(a, n)}$.
- **Reducing exponents mod $n$.** Exponents reduce mod $\varphi(n)$ (or the order), not mod $n$: $2^{13} \equiv 2^{1} \pmod{13}$ is true only because $13 \equiv 1 \pmod{12}$.
- **Fermat for composites.** $a^{n-1} \equiv 1$ does not prove $n$ prime (341, 561).
- **$\varphi$ is not completely multiplicative.** $\varphi(4) = 2 \ne \varphi(2)^2 = 1$.
- **Textbook RSA is not secure.** Without random padding, encrypting the same message twice gives the same ciphertext, and small messages can be recovered. Real systems use OAEP padding.

## 9. Simulation

[`sims/modular.py`](sims/modular.py) checks the congruence examples, inverses and the linear congruences
of §4(b), tabulates $\varphi$, counts the square-and-multiply steps for $3^{10^6} \bmod (10^9 + 7)$, verifies that 561
is a Carmichael number and that 2 is a Fermat liar for 341, checks Wilson's theorem, solves the Sunzi
system with CRT idempotents, lists primitive roots for several primes and checks the count $\varphi(p - 1)$,
runs the Diffie–Hellman example, and checks RSA decryption for every message mod 3233.

## 12. Connections

- ← <Ref to="math/number-theory/divisibility-and-primes">Divisibility and primes</Ref>: Bézout gives inverses; unique factorisation gives $\varphi$.
- ← <Ref to="math/algebra/groups">Groups</Ref>: Euler's theorem is Lagrange for $(\mathbb Z/n)^\times$; primitive roots say it is cyclic.
- → <Ref to="computing/security/public-key-crypto">Public-key cryptography</Ref>: RSA, Diffie–Hellman, and elliptic curves as a replacement group.
- → <Ref to="math/number-theory/quadratic-reciprocity">Quadratic reciprocity</Ref>: which residues are squares, via Euler's criterion $a^{(p-1)/2} \equiv \pm1$.
- → <a href="/math/algebra/fields-and-polynomials/">Fields and polynomials</a>: $\mathbb Z/p$ is the first finite field; there is one of every prime-power size.

### Further reading

- William Stein, *Elementary Number Theory*, ch. 2–3: congruences to RSA, with code to run.
- Ireland and Rosen, ch. 3–4: the structure of $(\mathbb Z/n)^\times$ in full.
- Boneh and Shoup, *A Graduate Course in Applied Cryptography*, ch. 10–11: the same ideas as they are actually used.
