# Exercises AN: Algebraic number theory

🟢 warm-up · 🟡 core · 🔴 stretch · 🟣 proof · 🔁 callback · 💻 code. Solutions at the bottom.

---

### AN.1 🟢 Rings of integers
Find $\mathcal O_K$ and the discriminant for $K = \mathbb Q(\sqrt{-11})$, $\mathbb Q(\sqrt6)$ and $\mathbb Q(\sqrt{13})$.

### AN.2 🟢 Irreducible elements
Show that $3$ and $1 + \sqrt{-5}$ are irreducible in $\mathbb Z[\sqrt{-5}]$, and that $3$ is not prime there.

### AN.3 🟢 Gaussian primes
Factor 5, 13 and 21 into primes in $\mathbb Z[i]$.

### AN.4 🟡 Splitting in $\mathbb Q(\sqrt{-7})$
How do 2, 3, 5, 7 and 11 factor in $\mathcal O_{\mathbb Q(\sqrt{-7})}$?

### AN.5 🟡 A square that is principal
Show directly that $(2, 1 + \sqrt{-5})^2 = (2)$.

### AN.6 🟡 Class number of $-56$
List the reduced forms of discriminant $-56$ and find $h(-56)$.

### AN.7 🟡 A unit of norm $-1$
Find the fundamental unit of $\mathcal O_{\mathbb Q(\sqrt{13})}$, and the smallest solution of $x^2 - 13y^2 = -1$.

### AN.8 🟡 Minkowski for $\mathbb Q(\sqrt{-6})$
Use Minkowski's bound to compute the class group of $\mathbb Q(\sqrt{-6})$.

### AN.9 🟣 Norms and units
Prove that $N$ is multiplicative on $\mathbb Q(\sqrt d)$ and that $\alpha \in \mathcal O_K$ is a unit iff $N(\alpha) = \pm1$.

### AN.10 🟣 Two squares
Prove that $\mathbb Z[i]$ is Euclidean and deduce that every prime $p \equiv 1 \pmod 4$ is a sum of two squares.

### AN.11 🔴 Bachet's equation
Using unique factorisation in $\mathbb Z[\sqrt{-2}]$, find all integer solutions of $x^2 + 2 = y^3$.

### AN.12 🔁 Splitting and reciprocity
Show that an odd prime $p \ne 3$ splits in $\mathbb Q(\sqrt{-3})$ iff $p \equiv 1 \pmod 3$. (Use [Quadratic reciprocity](/math/number-theory/quadratic-reciprocity/).)

### AN.13 🟣 Order three
In $\mathbb Q(\sqrt{-23})$ with $\omega = \frac{1 + \sqrt{-23}}2$, show that $\mathfrak p = (2, \omega)$ has order exactly 3 in the class group.

### AN.14 💻 Class numbers by machine
Compute $h(D)$ for all fundamental discriminants $-1000 < D < 0$ by counting reduced forms, find those with $h = 1$, and check the analytic formula $h(D) = -\frac1{|D|}\sum_{a=1}^{|D|}(\frac Da)a$ for $D < -4$.

### AN.15 🟡 Euler's polynomial
Show that if a prime $q$ divides $n^2 + n + 41$ then $q$ splits or ramifies in $\mathbb Q(\sqrt{-163})$, and deduce from $h(-163) = 1$ that $n^2 + n + 41$ is prime for $0 \le n \le 39$.

---

## Solutions

<details><summary>AN.1</summary>

$-11 \equiv 1 \pmod 4$: $\mathbb Z[\frac{1 + \sqrt{-11}}2]$, $D = -11$. $6 \equiv 2 \pmod 4$: $\mathbb Z[\sqrt6]$, $D = 24$. $13 \equiv 1 \pmod 4$: $\mathbb Z[\frac{1 + \sqrt{13}}2]$, $D = 13$.
</details>

<details><summary>AN.2</summary>

$N(3) = 9$ and $N(1 + \sqrt{-5}) = 6$; a nontrivial factorisation needs a factor of norm 3 or 2, but $a^2 + 5b^2 \notin \{2, 3\}$. So both are irreducible. $3$ divides $6 = (1 + \sqrt{-5})(1 - \sqrt{-5})$ but neither factor
($\frac{1 \pm \sqrt{-5}}3 \notin \mathbb Z[\sqrt{-5}]$), so 3 is not prime.
</details>

<details><summary>AN.3</summary>

$5 = (2 + i)(2 - i)$, $13 = (3 + 2i)(3 - 2i)$, and $21 = 3\cdot7$ with 3 and 7 inert (both $\equiv 3 \pmod 4$), so $21 = 3\cdot7$ is already the factorisation into Gaussian primes.
</details>

<details><summary>AN.4</summary>

$\omega^2 - \omega + 2 = 0$. Mod 2: $x(x - 1)$, split: $(2) = (\omega)(\overline\omega)$. Mod 3: discriminant $-7 \equiv 2$, not a square: inert. Mod 5: $-7 \equiv 3$, not a square: inert. Mod 7: ramified, $(7) = (\sqrt{-7})^2$.
Mod 11: $-7 \equiv 4 = 2^2$: split. (The class number is 1, so every prime ideal is principal: $11 = N(a + b\omega)$ with $a^2 + ab + 2b^2 = 11$, e.g. $a = 1$, $b = 2$.)
</details>

<details><summary>AN.5</summary>

$(2, 1 + \sqrt{-5})^2 = (4, 2 + 2\sqrt{-5}, (1 + \sqrt{-5})^2) = (4, 2 + 2\sqrt{-5}, -4 + 2\sqrt{-5})$. All three generators are divisible by 2, so the product is inside $(2)$; and $2 = (2 + 2\sqrt{-5}) - (-4 + 2\sqrt{-5}) - 4$
is in it, so it equals $(2)$.
</details>

<details><summary>AN.6</summary>

$a \le \sqrt{56/3} < 4.4$. $a = 1$: $b = 0$, $c = 14$. $a = 2$: $b \in \{0, 2\}$, $b^2 + 56$ divisible by 8 needs $b = 0$: $(2, 0, 7)$. $a = 3$: $b^2 \equiv -56 \equiv 4 \pmod{12}$: $b = \pm2$, $c = 5$: $(3, \pm2, 5)$. $a = 4$: $b^2 + 56 \equiv 0 \pmod{16}$ with $|b| \le 4$: $b = \pm4$ gives $c = 4.5$, no.
Four forms: $h(-56) = 4$, and the class group is $\mathbb Z/4$ ($(3, \pm2, 5)$ are inverse classes of order 4, $(2, 0, 7)$ has order 2).
</details>

<details><summary>AN.7</summary>

With $\omega = \frac{1 + \sqrt{13}}2$, $N(a + b\omega) = a^2 + ab - 3b^2$; $1 + \omega = \frac{3 + \sqrt{13}}2$ has norm $1 + 1 - 3 = -1$, and it is the fundamental unit. In $\mathbb Z[\sqrt{13}]$, $\varepsilon^3 = 18 + 5\sqrt{13}$ is the first power
with integer coordinates, so $18^2 - 13\cdot5^2 = 324 - 325 = -1$ is the smallest solution.
</details>

<details><summary>AN.8</summary>

$D = -24$, $M = \frac2\pi\sqrt{24} \approx 3.12$: check primes above 2 and 3. Both ramify: $\mathfrak p_2 = (2, \sqrt{-6})$, $\mathfrak p_3 = (3, \sqrt{-6})$, with $\mathfrak p_2^2 = (2)$ and $\mathfrak p_3^2 = (3)$. Neither is principal ($a^2 + 6b^2 \ne 2, 3$).
And $\mathfrak p_2\mathfrak p_3 = (\sqrt{-6})$ (norm 6), so $[\mathfrak p_3] = [\mathfrak p_2]^{-1} = [\mathfrak p_2]$. So $\mathrm{Cl} = \{1, [\mathfrak p_2]\} \cong \mathbb Z/2$.
</details>

<details><summary>AN.9</summary>

$N(\alpha) = \alpha\sigma(\alpha)$ with $\sigma$ the nontrivial automorphism, a ring homomorphism, so $N(\alpha\beta) = \alpha\beta\sigma(\alpha)\sigma(\beta) = N(\alpha)N(\beta)$. If $\alpha\beta = 1$ in $\mathcal O_K$, then $N(\alpha)N(\beta) = 1$ in $\mathbb Z$, so $N(\alpha) = \pm1$.
Conversely if $N(\alpha) = \pm1$ then $\alpha\cdot(\pm\sigma(\alpha)) = 1$ with $\sigma(\alpha) \in \mathcal O_K$.
</details>

<details><summary>AN.10</summary>

For $\alpha, \beta \in \mathbb Z[i]$, $\beta \ne 0$, round $\alpha/\beta \in \mathbb Q(i)$ to the nearest Gaussian integer $q$; then $|\alpha/\beta - q|^2 \le \frac14 + \frac14 = \frac12$, so $r = \alpha - q\beta$ has $N(r) \le \frac12N(\beta) < N(\beta)$. Euclidean, so a PID and a UFD.
If $p \equiv 1 \pmod 4$, $-1$ is a square mod $p$: $p \mid m^2 + 1 = (m + i)(m - i)$ but divides neither factor, so $p$ is not prime in $\mathbb Z[i]$; write $p = \pi\rho$ with non-units, so $N(\pi)N(\rho) = p^2$ and $N(\pi) = p$. With $\pi = x + iy$, $p = x^2 + y^2$.
</details>

<details><summary>AN.11</summary>

$\mathbb Z[\sqrt{-2}]$ is Euclidean (the rounding error has norm $\le \frac14 + \frac24 = \frac34 < 1$), so a UFD, with units $\pm1$. If $x^2 + 2 = y^3$ then $x$ is odd (else $y^3 \equiv 2 \pmod 4$, impossible), and $x + \sqrt{-2}$, $x - \sqrt{-2}$ are coprime:
a common prime factor divides $2\sqrt{-2} = -(\sqrt{-2})^3$, so it is $\sqrt{-2}$, which would make $x^2 + 2$ even. So $x + \sqrt{-2} = (a + b\sqrt{-2})^3 = a^3 - 6ab^2 + (3a^2b - 2b^3)\sqrt{-2}$ (units are cubes). Then $1 = b(3a^2 - 2b^2)$, so $b = \pm1$ and $3a^2 - 2 = \pm1$: $b = 1$, $a = \pm1$.
$x = a^3 - 6a = \mp5$. Solutions: $(x, y) = (\pm5, 3)$.
</details>

<details><summary>AN.12</summary>

$p$ splits iff $(\frac{-3}p) = 1$. By reciprocity, $(\frac{-3}p) = (\frac{-1}p)(\frac3p) = (-1)^{\frac{p-1}2}\cdot(-1)^{\frac{p-1}2}(\frac p3) = (\frac p3)$, which is 1 iff $p \equiv 1 \pmod 3$.
</details>

<details><summary>AN.13</summary>

$N(\mathfrak p) = 2$, and $a^2 + ab + 6b^2 = 2$ has no integer solutions ($= (a + \frac b2)^2 + \frac{23}4b^2$, which is $\ge \frac{23}4$ if $b \ne 0$, and $a^2 = 2$ is impossible). So $\mathfrak p$ is not principal; neither is $\mathfrak p^2$ (norm 4: $a^2 + ab + 6b^2 = 4$ forces $b = 0$, $a = \pm2$,
but $(2) = \mathfrak p\overline{\mathfrak p} \ne \mathfrak p^2$). $\mathfrak p$ is the kernel of $\mathcal O_K \to \mathbb F_2$, $\omega \mapsto 0$, so $a + b\omega \in \mathfrak p$ iff $a$ is even. $\alpha = \omega - 2$ lies in $\mathfrak p$ and has norm $4 - 2 + 6 = 8$, so $(\alpha)$ is a product of three primes above 2; $\alpha \notin \overline{\mathfrak p}$ (the kernel of $\omega \mapsto 1$, and $-2 + 1$ is odd), so $(\alpha) = \mathfrak p^3$. Hence $[\mathfrak p]$ has order 3, and $h = 3$ gives $\mathrm{Cl} = \langle[\mathfrak p]\rangle \cong \mathbb Z/3$.
</details>

<details><summary>AN.14</summary>

See [`sims/algnt.py`](../sims/algnt.py). The discriminants with $h = 1$ are $-3, -4, -7, -8, -11, -19, -43, -67, -163$, and no others exist (Heegner–Baker–Stark). The analytic formula agrees with the count for every $D$ tested.
</details>

<details><summary>AN.15</summary>

$4(n^2 + n + 41) = (2n + 1)^2 + 163$, so $q \mid n^2 + n + 41$ with $q$ odd gives $-163 \equiv (2n + 1)^2 \pmod q$: $-163$ is a square mod $q$, so $q$ splits or ramifies; $q = 2$ never divides $n^2 + n + 41$ (it is odd). If $n \le 39$ and $n^2 + n + 41$ were composite, it would have a prime factor $q \le \sqrt{39^2 + 39 + 41} = \sqrt{1601} < 41$. That $q$ splits or ramifies, so there is a prime ideal of norm $q$, principal because $h(-163) = 1$: $q = a^2 + ab + 41b^2$ with $\omega = \frac{1 + \sqrt{-163}}2$. Then $b \ne 0$ ($q$ is not a square), and $a^2 + ab + 41b^2 = (a + \frac b2)^2 + \frac{163}4b^2 \ge 40.75$, so $q \ge 41$: a contradiction. So $n^2 + n + 41$ is prime.
</details>
