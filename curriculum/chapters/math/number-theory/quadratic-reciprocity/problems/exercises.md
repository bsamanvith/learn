# Exercises QR: Quadratic residues and reciprocity

🟢 warm-up · 🟡 core · 🔴 stretch · 🟣 proof · 🔁 callback · 💻 code. Solutions at the bottom.

---

### QR.1 🟢 Lists
List the quadratic residues mod 17 and mod 19. Is $-1$ among them? Is 2?

### QR.2 🟢 Euler's criterion
Use Euler's criterion to decide whether 3 is a square mod 31, computing $3^{15} \bmod 31$ by repeated squaring.

### QR.3 🟢 Symbols
Compute $\left(\frac{10}{31}\right)$, $\left(\frac{-2}{43}\right)$ and $\left(\frac{17}{101}\right)$.

### QR.4 🟡 Which primes?
Find, in terms of $p$ modulo a fixed number, the primes for which (a) 5 is a square; (b) $-2$ is a square; (c) 6 is a square.

### QR.5 🟡 Jacobi
Compute $\left(\frac{2023}{4007}\right)$ (4007 is prime) by the Jacobi algorithm, never factoring.

### QR.6 🟡 Solving a quadratic
Solve $x^2 + 3x + 7 \equiv 0 \pmod{37}$, or show there is no solution. *(Complete the square.)*

### QR.7 🟡 Gauss's lemma
Use Gauss's lemma to compute $\left(\frac 3{17}\right)$ and $\left(\frac 7{11}\right)$, listing the multiples.

### QR.8 🟣 Product of residues
Show that the product of the quadratic residues in $\{1, \ldots, p-1\}$ is $\equiv (-1)^{(p+1)/2} \pmod p$.

### QR.9 🟣 Infinitely many primes
Show there are infinitely many primes $\equiv 1 \pmod 8$. *(Hint: prime divisors of $x^4 + 1$.)* Also show there are infinitely many $\equiv 1 \pmod 3$.

### QR.10 🟣 Consecutive residues
Show that for every prime $p \ge 7$ there are two consecutive nonzero residues mod $p$ that are both quadratic residues.

### QR.11 🟣 Euler liars are a subgroup
Prove that for odd composite squarefree $n$ the Euler liars form a proper subgroup of $\mathbb Z_n^\times$.

### QR.12 🔴 Counting points on a conic
Show that $\sum_{x=0}^{p-1}\left(\frac{x^2 + 1}p\right) = -1$ and deduce how many solutions $y^2 \equiv x^2 + 1 \pmod p$ has.

### QR.13 🔴 Fermat numbers
Pépin's test: $F_k = 2^{2^k} + 1$ ($k \ge 1$) is prime iff $3^{(F_k - 1)/2} \equiv -1 \pmod{F_k}$. Prove the "only if" direction using reciprocity.

### QR.14 🔁 Two squares
Using $\left(\frac{-1}p\right)$ and the Gaussian integers (rings chapter), explain why $p = a^2 + b^2$ has a solution exactly for $p = 2$ and $p \equiv 1 \pmod 4$.

### QR.15 💻 Liars
Write a program that, for odd composite $n < 10^4$, counts Fermat, Euler and strong liars. Which $n$ achieve the maximum ratio of strong liars to $\varphi(n)$? Find the Carmichael numbers in that range.

---

## Solutions

<details><summary>QR.1</summary>

Mod 17: $1, 2, 4, 8, 9, 13, 15, 16$: both $-1 = 16$ and 2 are residues ($17 \equiv 1 \pmod 8$). Mod 19: $1, 4, 5, 6, 7, 9, 11, 16, 17$: neither $18$ nor 2 ($19 \equiv 3 \pmod 8$).
</details>

<details><summary>QR.2</summary>

$3^2 = 9$, $3^4 = 81 \equiv 19$, $3^8 \equiv 361 \equiv 20$, so $3^{15} = 3^8\cdot3^4\cdot3^2\cdot3 \equiv 20\cdot19\cdot9\cdot3 = 10260 \equiv 30 \equiv -1$. Not a square. (Reciprocity: $\left(\frac3{31}\right) = -\left(\frac{31}3\right) = -\left(\frac13\right) = -1$.)
</details>

<details><summary>QR.3</summary>

$\left(\frac{10}{31}\right) = \left(\frac2{31}\right)\left(\frac5{31}\right) = (+1)\left(\frac{31}5\right) = \left(\frac15\right) = 1$ ($31 \equiv 7 \pmod 8$). $\left(\frac{-2}{43}\right) = \left(\frac{-1}{43}\right)\left(\frac2{43}\right) = (-1)(-1) = 1$ ($43 \equiv 3 \pmod 8$). $\left(\frac{17}{101}\right) = \left(\frac{101}{17}\right) = \left(\frac{16}{17}\right) = 1$.
</details>

<details><summary>QR.4</summary>

(a) $\left(\frac5p\right) = \left(\frac p5\right)$: $p \equiv \pm1 \pmod 5$. (b) $\left(\frac{-2}p\right) = 1$ iff $p \equiv 1, 3 \pmod 8$. (c) $\left(\frac6p\right) = \left(\frac2p\right)\left(\frac3p\right)$: $p \equiv \pm1, \pm5 \pmod{24}$.
</details>

<details><summary>QR.5</summary>

$4007 \equiv 3$ and $2023 \equiv 3 \pmod 4$: $\left(\frac{2023}{4007}\right) = -\left(\frac{4007}{2023}\right) = -\left(\frac{1984}{2023}\right)$. $1984 = 2^6\cdot31$, so $= -\left(\frac{31}{2023}\right)$; both $\equiv 3 \pmod 4$: $= \left(\frac{2023}{31}\right) = \left(\frac{8}{31}\right) = \left(\frac2{31}\right)^3 = 1$. So 2023 is a square mod 4007.
</details>

<details><summary>QR.6</summary>

Multiply by 4: $(2x + 3)^2 \equiv 9 - 28 = -19 \equiv 18 \pmod{37}$. $\left(\frac{18}{37}\right) = \left(\frac2{37}\right) = -1$ ($37 \equiv 5 \pmod 8$). No solution.
</details>

<details><summary>QR.7</summary>

$p = 17$, $a = 3$: $3, 6, 9, 12, 15, 18, 21, 24 \equiv 3, 6, 9, 12, 15, 1, 4, 7$; above $8.5$: $9, 12, 15$, so $\mu = 3$ and $\left(\frac3{17}\right) = -1$. $p = 11$, $a = 7$: $7, 14, 21, 28, 35 \equiv 7, 3, 10, 6, 2$; above 5.5: $7, 10, 6$, so $\mu = 3$ and $\left(\frac7{11}\right) = -1$.
</details>

<details><summary>QR.8</summary>

The residues are $g^0, g^2, \ldots, g^{p-3}$, with product $g^{2(0 + 1 + \cdots + (h-1))} = g^{h(h-1)} = (g^h)^{h-1} = (-1)^{h-1} = (-1)^{(p+1)/2}$ (as $(p-3)/2$ and $(p+1)/2$ have the same parity).
</details>

<details><summary>QR.9</summary>

If $p \mid x^4 + 1$ with $p$ odd, then $x^8 \equiv 1$ and $x^4 \equiv -1$, so $x$ has order 8 and $8 \mid p - 1$. Given primes $p_1, \ldots, p_k \equiv 1 \pmod 8$, a prime factor of $(2p_1\cdots p_k)^4 + 1$ is a new one. For $1 \bmod 3$, given such primes $p_1, \ldots, p_k$, the number $(2p_1\cdots p_k)^2 + 3$ is odd and not divisible by 3 (or by any $p_i$), and its prime factors $p$ have $-3$ a square, so $p \equiv 1 \pmod 3$ by worked example (e).
</details>

<details><summary>QR.10</summary>

If 2 is a residue, take 1, 2. If 5 is, take 4, 5. If neither, then $10 = 2\cdot5$ is a residue (non × non), so take 9, 10. All are $< p$ once $p \ge 11$; check $p = 7$ directly: residues $1, 2, 4$, so $1, 2$.
</details>

<details><summary>QR.11</summary>

Both sides of $a^{(n-1)/2} \equiv \left(\frac an\right)$ are multiplicative in $a$, so liars form a subgroup. Write $n = pm$, $p \nmid m$, $m > 1$. By CRT choose $a$ a non-residue mod $p$ and $a \equiv 1 \pmod m$. Then $\left(\frac an\right) = -1$, but $a^{(n-1)/2} \equiv 1 \pmod m$, so $a^{(n-1)/2} \not\equiv -1 \pmod n$. So $a$ is not a liar.
</details>

<details><summary>QR.12</summary>

$\#\{(x,y): y^2 = x^2 + 1\} = \sum_x(1 + \left(\frac{x^2+1}p\right))$. Directly, $(y - x)(y + x) = 1$: put $u = y - x$, any $u \ne 0$, $y + x = u^{-1}$; that is $p - 1$ solutions. So $p + \sum = p - 1$ and $\sum = -1$.
</details>

<details><summary>QR.13</summary>

If $F_k$ is prime, it is $\equiv 1 \pmod 4$ and $\equiv 2 \pmod 3$ ($2^{2^k} \equiv 1 \pmod 3$). So $\left(\frac3{F_k}\right) = \left(\frac{F_k}3\right) = \left(\frac23\right) = -1$, and Euler's criterion gives $3^{(F_k - 1)/2} \equiv -1$.
</details>

<details><summary>QR.14</summary>

If $p \equiv 1 \pmod 4$, $-1 \equiv n^2$, so $p \mid (n + i)(n - i)$ but divides neither factor; in the UFD $\mathbb Z[i]$, $p$ is not prime, so $p = \alpha\bar\alpha$ and $p = a^2 + b^2$. If $p \equiv 3 \pmod 4$, squares are $0, 1 \bmod 4$, so $a^2 + b^2 \not\equiv 3$. And $2 = 1 + 1$.
</details>

<details><summary>QR.15</summary>

The bound $\tfrac14$ (for $n > 9$) is attained in this range exactly by $15, 91, 703, 1891, 8911$: for instance 15 has the 2 strong liars $\pm1$ out of 8 units, and $91 = 7\cdot13$ has 18 of 72. Most of these are $(2m+1)(4m+1)$ with both factors prime ($3\cdot5$, $7\cdot13$, $19\cdot37$, $31\cdot61$); 8911 is a Carmichael number. Carmichael numbers below $10^4$: 561, 1105, 1729, 2465, 2821, 6601, 8911.
</details>
