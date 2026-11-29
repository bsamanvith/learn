# Exercises MA: Modular arithmetic

🟢 warm-up · 🟡 core · 🔴 stretch · 🟣 proof · 🔁 callback · 💻 code. Solutions at the bottom.

---

### MA.1 🟢 Last digits
Find the last digit of $3^{2026}$ and the last two digits of $7^{100}$.

### MA.2 🟢 Inverses
Find $11^{-1} \bmod 30$, and say why $15^{-1} \bmod 30$ doesn't exist.

### MA.3 🟢 Divisibility by 11
Show that a number is divisible by 11 iff the alternating sum of its digits is. Is 918,082 divisible by 11?

### MA.4 🟡 A linear congruence
Find all solutions of $21x \equiv 14 \pmod{35}$.

### MA.5 🟡 Euler by hand
Compute $\varphi(100)$ and use it to find $3^{2026} \bmod 100$.

### MA.6 🟡 Three moduli
Find the smallest positive $x$ with $x \equiv 1 \pmod 3$, $x \equiv 2 \pmod 4$, $x \equiv 3 \pmod 5$.

### MA.7 🟡 Squares mod 8
Show that every odd square is $\equiv 1 \pmod 8$, and deduce that no number $\equiv 7 \pmod 8$ is a sum of three squares.

### MA.8 🟡 Primitive roots
Find all primitive roots mod 11 and mod 17. Check that there are $\varphi(10)$ and $\varphi(16)$ of them.

### MA.9 🟣 CRT without coprimality
Prove that $x \equiv a \pmod m$, $x \equiv b \pmod n$ is solvable iff $a \equiv b \pmod{\gcd(m, n)}$, and that the solution is then unique mod $\operatorname{lcm}(m, n)$.

### MA.10 🟣 Square roots of 1
Prove that if $p$ is an odd prime, $x^2 \equiv 1 \pmod p$ has only the solutions $x \equiv \pm1$, but $x^2 \equiv 1 \pmod{15}$ has four. Relate this to CRT.

### MA.11 🟣 Wilson's theorem
Prove that $(p - 1)! \equiv -1 \pmod p$ for every prime $p$, and that $(n - 1)! \equiv 0 \pmod n$ for composite $n > 4$.

### MA.12 🔴 Euler's criterion
Let $p$ be an odd prime and $g$ a primitive root. Show that $a$ is a square mod $p$ iff $\log_g a$ is even iff $a^{(p-1)/2} \equiv 1$. Is 3 a square mod 13?

### MA.13 🔴 Breaking toy RSA
You intercept $c = 1394$ sent with the public key $(n, e) = (2537, 13)$. Factor $n$, find $d$, and read the message.

### MA.14 🔁 Units form a group *(callback to groups)*
Show that $(\mathbb Z/n)^\times$ is a group, list $(\mathbb Z/15)^\times$, find the order of each element, and decide which group of order 8 it is ($\mathbb Z_8$, $\mathbb Z_4 \times \mathbb Z_2$, $\mathbb Z_2^3$, $D_4$ or $Q_8$).

### MA.15 💻 Miller–Rabin
Implement the Miller–Rabin test: write $n - 1 = 2^sd$ with $d$ odd, and call $a$ a witness if $a^d \not\equiv 1$ and $a^{2^rd} \not\equiv -1$ for all $r < s$. Show that every composite $n < 3{,}215{,}031{,}751$ has a witness among $a \in \{2, 3, 5, 7\}$ by testing all Carmichael numbers below $10^6$, and find the largest prime below $2^{64}$.

## Solutions

<details><summary>MA.1</summary>

Mod 10, $3^k$ cycles $3, 9, 7, 1$ with period 4, and $2026 \equiv 2$, so 9. Mod 100, $7^4 = 2401 \equiv 1$, so $7^{100} = (7^4)^{25} \equiv 1$: last two digits 01.

</details>

<details><summary>MA.2</summary>

$30 = 2\cdot11 + 8$, $11 = 8 + 3$, $8 = 2\cdot3 + 2$, $3 = 2 + 1$. Back-substituting, $1 = 3 - 2 = 3 - (8 - 2\cdot 3) = 3\cdot3 - 8 = 3(11 - 8) - 8 = 3\cdot 11 - 4\cdot8 = 3\cdot11 - 4(30 - 2\cdot11) = 11\cdot11 - 4\cdot30$. So $11^{-1} \equiv 11$ ($121 = 4\cdot30 + 1$). $\gcd(15, 30) = 15 \ne 1$.

</details>

<details><summary>MA.3</summary>

$10 \equiv -1 \pmod{11}$, so $\sum d_k10^k \equiv \sum d_k(-1)^k$. For 918082 (digits from the right 2, 8, 0, 8, 1, 9): $2 - 8 + 0 - 8 + 1 - 9 = -22$, divisible by 11. Indeed $918082 = 11\cdot83462$.

</details>

<details><summary>MA.4</summary>

$\gcd(21, 35) = 7$ divides 14. Divide by 7: $3x \equiv 2 \pmod 5$, $3^{-1} = 2$, $x \equiv 4 \pmod 5$. Mod 35: $x \in \{4, 9, 14, 19, 24, 29, 34\}$, seven solutions.

</details>

<details><summary>MA.5</summary>

$\varphi(100) = 100\cdot\frac12\cdot\frac45 = 40$. $2026 = 50\cdot40 + 26$, so $3^{2026} \equiv 3^{26}$. $3^5 = 243 \equiv 43$, $3^{10} \equiv 43^2 = 1849 \equiv 49$, $3^{20} \equiv 49^2 = 2401 \equiv 1$. (So the order is 20.) Then $3^{26} \equiv 3^6 = 729 \equiv 29$.

</details>

<details><summary>MA.6</summary>

Mod 4 and mod 5: $x \equiv 2 \pmod 4$ and $x \equiv 3 \pmod 5$ give $x \in \{18, 38, \ldots\}$, i.e. $x \equiv 18 \pmod{20}$. Then mod 3: $18 \equiv 0$, $38 \equiv 2$, $58 \equiv 1$. So $x = 58$.

</details>

<details><summary>MA.7</summary>

$(2k + 1)^2 = 4k(k + 1) + 1$, and $k(k + 1)$ is even, so $\equiv 1 \pmod 8$. Squares mod 8 are $0, 1, 4$. Sums of three of them: any combination of $\{0, 1, 4\}$ thrice gives $0, 1, 2, 3, 4, 5, 6$ mod 8 (e.g. $4 + 1 + 1 = 6$), never 7. (Legendre's three-square theorem says these, times powers of 4, are the only exceptions.)

</details>

<details><summary>MA.8</summary>

Mod 11: $p - 1 = 10$, primes 2 and 5. $g$ is primitive iff $g^2 \not\equiv 1$ and $g^5 \not\equiv 1$. That gives $2, 6, 7, 8$: four $= \varphi(10)$. Mod 17: $p - 1 = 16$, so $g$ is primitive iff $g^8 \equiv -1$, i.e. $g$ is not a square. The squares mod 17 are $1, 2, 4, 8, 9, 13, 15, 16$, so the primitive roots are $3, 5, 6, 7, 10, 11, 12, 14$: eight $= \varphi(16)$.

</details>

<details><summary>MA.9</summary>

Let $d = \gcd(m, n)$. A solution satisfies $x \equiv a$ and $x \equiv b \pmod d$, so $a \equiv b \pmod d$ is necessary. If it holds, $x = a + mt$ with $mt \equiv b - a \pmod n$, which is solvable since $d \mid b - a$ (Theorem 3), with $t$ unique mod $n/d$. Then $x = a + mt$ is unique mod $m\cdot n/d = \operatorname{lcm}(m, n)$.

</details>

<details><summary>MA.10</summary>

$p \mid (x - 1)(x + 1)$, so $p \mid x - 1$ or $p \mid x + 1$ (Euclid's lemma); for odd $p$ these differ. Mod 15, CRT pairs a choice of $\pm1$ mod 3 with $\pm 1$ mod 5: four solutions, $1, 4, 11, 14$. In general the number of square roots of 1 mod an odd $n$ is $2^k$, with $k$ the number of distinct prime factors, and a nontrivial one ($\ne\pm1$) factors $n$ via $\gcd(x - 1, n)$: this is how Miller–Rabin and Shor's algorithm find factors.

</details>

<details><summary>MA.11</summary>

In $(\mathbb Z/p)^\times$ pair each $a$ with $a^{-1}$. The only self-inverse elements are $\pm1$ (MA.10, or $p = 2$ directly). So the product of all units is $1\cdot(-1)\cdot\prod(\text{pairs}) = -1$. For composite $n = ab$ with $1 < a < b < n$, both $a$ and $b$ appear in $(n - 1)!$. If $n = a^2$ with $a > 2$, then $a$ and $2a$ both appear ($2a < n$), giving $2a^2 = 2n$. ($n = 4$: $3! = 6 \equiv 2$.)

</details>

<details><summary>MA.12</summary>

Squares are $g^{2j}$, which are exactly the elements with even log. $a = g^k$ has $a^{(p-1)/2} = g^{k(p-1)/2}$, which is 1 iff $(p - 1) \mid k(p - 1)/2$ iff $k$ is even (and otherwise it is the unique element of order 2, $-1$). For 3 mod 13: $3^6 = 729 = 56\cdot13 + 1 \equiv 1$, so yes; indeed $4^2 = 16 \equiv 3$.

</details>

<details><summary>MA.13</summary>

$\sqrt{2537} \approx 50.4$; trial division finds $2537 = 43\cdot59$. $\varphi = 42\cdot58 = 2436$, $d = 13^{-1} \bmod 2436 = 937$ ($13\cdot937 = 12181 = 5\cdot2436 + 1$). Then $m = 1394^{937} \bmod 2537$; computed by square-and-multiply it is 2179. Re-encrypting, $2179^{13} \equiv 1394$ ✓. (Real moduli have 600+ digits, so the first step is the one that fails.)

</details>

<details><summary>MA.14</summary>

Closure: if $\gcd(a, n) = \gcd(b, n) = 1$ then $\gcd(ab, n) = 1$; inverses exist by Theorem 2; associativity and identity are inherited. $(\mathbb Z/15)^\times = \{1, 2, 4, 7, 8, 11, 13, 14\}$. Orders: $1$: 1; $4, 11, 14$: 2; $2, 7, 8, 13$: 4. It is abelian with no element of order 8 and three of order 2: $\mathbb Z_4 \times \mathbb Z_2$, matching CRT, $(\mathbb Z/3)^\times \times (\mathbb Z/5)^\times \cong \mathbb Z_2 \times \mathbb Z_4$.

</details>

<details><summary>MA.15</summary>

A sketch: `def is_sprp(n, a): d, s = n - 1, 0; while d % 2 == 0: d, s = d // 2, s + 1; x = pow(a, d, n); if x in (1, n - 1): return True; for _ in range(s - 1): x = x * x % n; if x == n - 1: return True; return False`. Every Carmichael number below $10^6$ (561, 1105, 1729, …, 43 in all) fails for some base in $\{2, 3, 5, 7\}$. Testing downward from $2^{64}$ with a deterministic base set (the first 12 primes suffice below $3.3\times10^{24}$) gives $2^{64} - 59 = 18446744073709551557$.

</details>
