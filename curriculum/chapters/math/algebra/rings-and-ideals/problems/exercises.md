# Exercises RI: Rings, ideals and factorisation

🟢 warm-up · 🟡 core · 🔴 stretch · 🟣 proof · 🔁 callback · 💻 code. Solutions at the bottom.

---

### RI.1 🟢 Units and zero divisors
List the units, zero divisors and idempotents of $\mathbb Z_{10}$ and of $\mathbb Z_2 \times \mathbb Z_2$.

### RI.2 🟢 Ideal or not?
Which are ideals? (a) the even integers in $\mathbb Z$; (b) $\mathbb Z$ in $\mathbb Z[i]$; (c) the polynomials with constant term 0 in $\mathbb Z[x]$; (d) the polynomials of degree $\le 2$ in $\mathbb R[x]$.

### RI.3 🟢 Generators in $\mathbb Z$
Show that $(12, 18) = (6)$ and $(12) \cap (18) = (36)$ in $\mathbb Z$. What are $(a, b)$ and $(a) \cap (b)$ in general?

### RI.4 🟡 Quotients of $\mathbb Z[x]$
Identify $\mathbb Z[x]/(x - 3)$, $\mathbb Z[x]/(2, x)$ and $\mathbb Z[x]/(x^2)$. Which ideals are prime? Maximal?

### RI.5 🟡 A field with 8 elements
Show that $x^3 + x + 1$ is irreducible over $\mathbb F_2$, and that $\alpha = x + (x^3+x+1)$ has multiplicative order 7 in $\mathbb F_2[x]/(x^3 + x + 1)$.

### RI.6 🟡 Gaussian gcd
Find $\gcd(7 + i, 5 - 5i)$ in $\mathbb Z[i]$ with the Euclidean algorithm, and factor both into Gaussian primes.

### RI.7 🟡 Factor in $\mathbb Z[i]$
Factor 65, 2 and $3 + 4i$ into Gaussian primes. In how many ways is 65 a sum of two squares?

### RI.8 🟣 Fields have two ideals
Prove that a commutative ring is a field iff its only ideals are $0$ and $R$. Deduce that every ring homomorphism out of a field is injective.

### RI.9 🟣 Counting residues
Prove $|\mathbb Z[i]/(n)| = n^2$ for a positive integer $n$, and then $|\mathbb Z[i]/(\beta)| = N(\beta)$ for all $\beta \ne 0$ (hint: $(\beta) \supseteq (N(\beta))$, and use the index of $(\bar\beta)$-multiplication).

### RI.10 🟣 Nilradical
Show that the nilpotent elements of a commutative ring form an ideal, and that $R/\operatorname{nil}(R)$ has no nonzero nilpotents.

### RI.11 🟣 Primes of $\mathbb Z \times \mathbb Z$
Find all prime ideals of $\mathbb Z \times \mathbb Z$. (Use the idempotents $(1,0)$ and $(0,1)$.)

### RI.12 🔴 $\mathbb Z[\sqrt{-3}]$ is not a UFD
Show that $4 = 2\cdot2 = (1 + \sqrt{-3})(1 - \sqrt{-3})$ are two factorisations into irreducibles in $\mathbb Z[\sqrt{-3}]$. Why does this not contradict $\mathbb Z[\omega]$, $\omega = (-1 + \sqrt{-3})/2$, being Euclidean?

### RI.13 🔴 Ideals in $\mathbb Z[\sqrt{-5}]$
With $P = (2, 1 + \sqrt{-5})$, show $P \ne R$, that $P$ is not principal, and that $P^2 = (2)$.

### RI.14 🔁 Fermat little via rings
(Callback to <a href="/math/number-theory/modular-arithmetic/">modular arithmetic</a>.) Using that $\mathbb F_p^\times$ is a group of order $p - 1$, prove that $x^p - x = \prod_{a \in \mathbb F_p}(x - a)$ in $\mathbb F_p[x]$, and deduce Wilson's theorem $(p-1)! \equiv -1 \pmod p$.

### RI.15 💻 Factorisation search
Use the functions in `sims/rings.py` to find the smallest positive integer with two different factorisations into irreducibles in $\mathbb Z[\sqrt{-6}]$, and the smallest such example in $\mathbb Z[\sqrt{-5}]$ other than 6.

---

## Solutions

<details><summary>RI.1</summary>

$\mathbb Z_{10}$: units 1, 3, 7, 9; zero divisors 2, 4, 5, 6, 8; idempotents 0, 1, 5, 6. $\mathbb Z_2 \times \mathbb Z_2$: unit $(1,1)$; zero divisors $(1,0), (0,1)$; every element is idempotent.

</details>

<details><summary>RI.2</summary>

(a) Yes. (b) No: $i\cdot 1 = i \notin \mathbb Z$. (c) Yes, it is $(x)$. (d) No: not closed under multiplication by $x$.

</details>

<details><summary>RI.3</summary>

$6 = 18 - 12 \in (12, 18)$ and 6 divides both, so $(12, 18) = (6)$. Common multiples of 12 and 18 are multiples of 36. In general $(a, b) = (\gcd(a,b))$ and $(a) \cap (b) = (\operatorname{lcm}(a, b))$.

</details>

<details><summary>RI.4</summary>

Evaluation at 3 gives $\mathbb Z[x]/(x - 3) \cong \mathbb Z$: prime, not maximal. $\mathbb Z[x]/(2, x) \cong \mathbb F_2$: maximal. $\mathbb Z[x]/(x^2)$ is $\{a + bx\}$ with $x^2 = 0$: $x$ is a nonzero nilpotent, so not a domain; $(x^2)$ is not prime.

</details>

<details><summary>RI.5</summary>

A cubic is irreducible iff it has no root: $f(0) = 1$, $f(1) = 1$. The field has $2^3 = 8$ elements, so the multiplicative group has order 7, prime; $\alpha \ne 1$, so its order is 7.

</details>

<details><summary>RI.6</summary>

$(7+i)/(5-5i) = (7+i)(5+5i)/50 = 0.6 + 0.8i$, so $q = 1 + i$ and $r = 7 + i - (1+i)(5-5i) = -3 + i$. Then $(5-5i)/(-3+i) = (5-5i)(-3-i)/10 = -2 + i$ exactly, so the gcd is $-3 + i$ (an associate of $1 + 3i$), of norm 10. Factorisations: $7 + i = -i(1+i)(2+i)^2$ and $5 - 5i = (1-i)(2+i)(2-i)$; since $1 - i = -i(1+i)$, the common part is $(1+i)(2+i) = 1 + 3i$.

</details>

<details><summary>RI.7</summary>

$65 = 5\cdot13 = (2+i)(2-i)(3+2i)(3-2i)$. $2 = -i(1+i)^2$. $3 + 4i = (2 + i)^2$, norm 25. Sums of two squares: group the four primes into a conjugate pair $\alpha\bar\alpha$: $(2+i)(3+2i) = 4 + 7i$ gives $65 = 16 + 49$; $(2+i)(3 - 2i) = 8 - i$ gives $65 = 64 + 1$. Two essentially different ways.

</details>

<details><summary>RI.8</summary>

In a field, a nonzero ideal contains a unit, hence 1, hence everything. Conversely if the only ideals are $0, R$, then for $a \ne 0$, $(a) = R \ni 1$, so $a$ is a unit. A ring homomorphism's kernel is an ideal not containing 1, so it is 0.

</details>

<details><summary>RI.9</summary>

$\mathbb Z[i]/(n) \cong (\mathbb Z/n)^2$ via $a + bi \mapsto (a \bmod n, b \bmod n)$: $n^2$ elements. For $\beta$ with $N = \beta\bar\beta$: $(N) \subseteq (\beta) \subseteq \mathbb Z[i]$, and multiplication by $\bar\beta$ maps $\mathbb Z[i]/(\beta)$ bijectively onto $(\bar\beta)/(N)$. So $N^2 = [\mathbb Z[i] : (N)] = [\mathbb Z[i] : (\bar\beta)][(\bar\beta) : (N)] = [\mathbb Z[i]:(\bar\beta)]\,[\mathbb Z[i]:(\beta)]$, and by conjugation symmetry the two indices are equal, each $N$.

</details>

<details><summary>RI.10</summary>

If $a^m = 0$ and $b^n = 0$, then $(a+b)^{m+n-1} = 0$ by the binomial theorem (each term has $a^i$ with $i \ge m$ or $b^j$ with $j \ge n$), and $(ra)^m = 0$. If $a^k \in \operatorname{nil}(R)$ then $(a^k)^n = 0$, so $a \in \operatorname{nil}(R)$.

</details>

<details><summary>RI.11</summary>

Since $(1,0)(0,1) = 0 \in P$, $P$ contains $(1,0)$ or $(0,1)$. If $(0,1) \in P$, then $P \supseteq 0 \times \mathbb Z$ and $P = I \times \mathbb Z$ with $(\mathbb Z \times \mathbb Z)/P \cong \mathbb Z/I$ a domain: $I = 0$ or $(p)$. So the primes are $0 \times \mathbb Z$, $p\mathbb Z \times \mathbb Z$, $\mathbb Z \times 0$, $\mathbb Z \times p\mathbb Z$.

</details>

<details><summary>RI.12</summary>

Norms: $N(2) = 4$, $N(1 \pm \sqrt{-3}) = 4$; a proper factor would have norm 2, and $x^2 + 3y^2 = 2$ is impossible. Units are $\pm 1$, and $2 \ne \pm(1 \pm \sqrt{-3})$. In the bigger ring $\mathbb Z[\omega]$ the extra unit $\omega$ makes $1 + \sqrt{-3} = -2\omega^2$, so the two factorisations agree there: $\mathbb Z[\sqrt{-3}]$ is a smaller, non-integrally-closed ring.

</details>

<details><summary>RI.13</summary>

Every element $x + y\sqrt{-5}$ of $P$ has $x + y$ even: true for 2 and $1 + \sqrt{-5}$, preserved by sums, and by multiplication by $\sqrt{-5}$ (which sends $x + y\sqrt{-5}$ to $-5y + x\sqrt{-5}$) and so by any ring element. Since $1 + 0$ is odd, $1 \notin P$. If $P = (\gamma)$, then $N(\gamma)$ divides $N(2) = 4$ and $N(1+\sqrt{-5}) = 6$, so $N(\gamma) \in \{1, 2\}$; 2 is impossible and 1 makes $P = R$. $P^2$ contains $4$, $2 + 2\sqrt{-5}$, $-4 + 2\sqrt{-5}$, hence $6 = (2+2\sqrt{-5}) - (-4+2\sqrt{-5})$ and $2 = 6 - 4$; and every generator is a multiple of 2. So $P^2 = (2)$.

</details>

<details><summary>RI.14</summary>

Every $a \in \mathbb F_p$ is a root of $x^p - x$ (Fermat for $a \ne 0$, trivially for 0), so the $p$ distinct factors $x - a$ divide it, and degrees match. Divide by $x$: $x^{p-1} - 1 = \prod_{a \ne 0}(x - a)$; set $x = 0$: $-1 = (-1)^{p-1}(p-1)!$, and $(-1)^{p-1} = 1$ for odd $p$ (and $-1 = 1$ for $p = 2$).

</details>

<details><summary>RI.15</summary>

In $\mathbb Z[\sqrt{-6}]$: $6 = 2\cdot 3 = -\sqrt{-6}\cdot\sqrt{-6}$, so 6 already works (and $2, 3, \sqrt{-6}$ are irreducible: no element has norm 2 or 3). In $\mathbb Z[\sqrt{-5}]$: $9 = 3\cdot3 = (2 + \sqrt{-5})(2 - \sqrt{-5})$, and also $14 = 2\cdot7 = (3+\sqrt{-5})(3-\sqrt{-5})$ and $21 = 3\cdot 7 = (1+2\sqrt{-5})(1-2\sqrt{-5}) = (4+\sqrt{-5})(4-\sqrt{-5})$, three factorisations.

</details>
