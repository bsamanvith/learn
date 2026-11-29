# Exercises DP: Divisibility, primes and the Euclidean algorithm

🟢 warm-up · 🟡 core · 🔴 stretch · 🟣 proof · 🔁 callback · 💻 code. Solutions at the bottom.

---

### DP.1 🟢 By hand
Find $\gcd(252, 198)$ and integers $x, y$ with $252x + 198y = \gcd(252, 198)$.

### DP.2 🟢 Factor and compare
Factor 4620 and 1386 into primes, and read off their gcd and lcm.

### DP.3 🟢 Stamps
With only 5-cent and 7-cent stamps, which postages can you make exactly? Find the largest you can't.

### DP.4 🟡 All solutions
Find all integer solutions of $35x + 56y = 21$, and the solution with the smallest positive $x$.

### DP.5 🟡 Consecutive numbers
Prove that $\gcd(n, n + 1) = 1$, and find $\gcd(n^2 + 1, n + 1)$ for every $n$.

### DP.6 🟡 Square roots
Prove that if $n$ is not a perfect square then $\sqrt n$ is irrational, using unique factorisation.

### DP.7 🟡 Divisors
If $n = p_1^{e_1}\cdots p_k^{e_k}$, show that $n$ has $(e_1 + 1)\cdots(e_k + 1)$ positive divisors, and that their sum is $\prod_i \frac{p_i^{e_i + 1} - 1}{p_i - 1}$. Find the number and sum of the divisors of 360.

### DP.8 🟡 Legendre's formula
Prove that the exponent of $p$ in $n!$ is $\sum_{k \ge 1}\lfloor n/p^k\rfloor$. How many zeros does $1000!$ end in?

### DP.9 🟣 Primes 3 mod 4
Prove that there are infinitely many primes $\equiv 3 \pmod 4$. (Consider $4p_1\cdots p_k - 1$.)

### DP.10 🟣 Fermat numbers are coprime
Let $F_n = 2^{2^n} + 1$. Show that $F_0F_1\cdots F_{n-1} = F_n - 2$, and deduce that distinct Fermat numbers are coprime. Why does this give another proof of Theorem 9?

### DP.11 🟣 gcd of Fibonacci numbers
Prove that $\gcd(F_m, F_n) = F_{\gcd(m, n)}$. (Use $F_{m+n} = F_{m+1}F_n + F_mF_{n-1}$ and the Euclidean algorithm on the indices.)

### DP.12 🔴 Mersenne numbers
Show that if $2^n - 1$ is prime then $n$ is prime, and that $\gcd(2^a - 1, 2^b - 1) = 2^{\gcd(a, b)} - 1$.

### DP.13 🔴 No polynomial gives only primes
Show that a nonconstant polynomial $f$ with integer coefficients cannot take prime values at every positive integer. (If $f(1) = p$, look at $f(1 + kp)$.)

### DP.14 🔁 Groups from gcds *(callback to groups)*
Show that $\langle k\rangle = \langle\gcd(k, n)\rangle$ in $\mathbb Z_n$ using Bézout, and deduce that $\mathbb Z_n$ has exactly $\varphi(n)$ generators.

### DP.15 💻 Extended Euclid and the average step count
Implement the extended Euclidean algorithm. For $N = 10^3, 10^4, 10^5, 10^6$, compute the average number of steps over random pairs below $N$ and plot it against $\ln N$. Fit a line and compare its slope with $12\ln2/\pi^2 \approx 0.843$.

## Solutions

<details><summary>DP.1</summary>

$252 = 1\cdot198 + 54$, $198 = 3\cdot54 + 36$, $54 = 1\cdot36 + 18$, $36 = 2\cdot18$. So $\gcd = 18$. Backwards: $18 = 54 - 36 = 54 - (198 - 3\cdot54) = 4\cdot54 - 198 = 4(252 - 198) - 198 = 4\cdot252 - 5\cdot198$. Check: $1008 - 990 = 18$.

</details>

<details><summary>DP.2</summary>

$4620 = 2^2\cdot3\cdot5\cdot7\cdot11$ and $1386 = 2\cdot3^2\cdot7\cdot11$. $\gcd = 2\cdot3\cdot7\cdot11 = 462$, $\operatorname{lcm} = 2^2\cdot3^2\cdot5\cdot7\cdot11 = 13860$. Check: $462\cdot13860 = 6403320 = 4620\cdot1386$.

</details>

<details><summary>DP.3</summary>

Every $n \ge 24$ is $5i + 7j$ with $i, j \ge 0$: $24 = 5\cdot2 + 7\cdot2$, $25 = 5\cdot5$, $26 = 5 + 7\cdot3$, $27 = 5\cdot4 + 7$, $28 = 7\cdot4$, and then add 5s. 23 is not: $23 - 7j \in \{23, 16, 9, 2\}$, none a multiple of 5. In general the largest non-representable number for coprime $a, b$ is $ab - a - b$ (Sylvester, 1884); here $35 - 12 = 23$.

</details>

<details><summary>DP.4</summary>

$\gcd(35, 56) = 7$ and $7 \mid 21$. Divide by 7: $5x + 8y = 3$. $8 = 5 + 3$, $5 = 3 + 2$, $3 = 2 + 1$, so $1 = 3 - 2 = 3 - (5 - 3) = 2\cdot 3 - 5 = 2(8 - 5) - 5 = 2\cdot8 - 3\cdot5$. Times 3: $x_0 = -9$, $y_0 = 6$. All solutions: $x = -9 + 8t$, $y = 6 - 5t$. Smallest positive $x$: $t = 2$, $(x, y) = (7, -4)$: $245 - 224 = 21$ ✓.

</details>

<details><summary>DP.5</summary>

A common divisor divides $(n + 1) - n = 1$. For the second, $n^2 + 1 = (n + 1)(n - 1) + 2$, so $\gcd(n^2 + 1, n + 1) = \gcd(n + 1, 2)$: 2 if $n$ is odd, 1 if $n$ is even.

</details>

<details><summary>DP.6</summary>

If $\sqrt n = a/b$ then $nb^2 = a^2$. In $a^2$ and $b^2$ every prime appears to an even power, so $v_p(n) = v_p(a^2) - v_p(b^2)$ is even for every $p$, which makes $n$ a perfect square.

</details>

<details><summary>DP.7</summary>

A divisor is $\prod p_i^{f_i}$ with $0 \le f_i \le e_i$ (Corollary 8's criterion), giving $\prod(e_i + 1)$ choices. The sum factors as $\prod_i(1 + p_i + \cdots + p_i^{e_i})$ by distributivity, and each factor is a geometric sum. $360 = 2^3\cdot3^2\cdot5$: $4\cdot3\cdot2 = 24$ divisors, sum $15\cdot13\cdot6 = 1170$.

</details>

<details><summary>DP.8</summary>

$v_p(n!) = \sum_{m \le n}v_p(m)$, and $v_p(m) = \#\{k \ge 1 : p^k \mid m\}$. Swapping the sums, $\sum_k\#\{m \le n : p^k \mid m\} = \sum_k\lfloor n/p^k\rfloor$. For $1000!$ and $p = 5$: $200 + 40 + 8 + 1 = 249$ zeros (there are more 2s).

</details>

<details><summary>DP.9</summary>

Suppose $p_1, \ldots, p_k$ are all the primes $\equiv 3 \pmod 4$, and let $N = 4p_1\cdots p_k - 1 \equiv 3 \pmod 4$. $N$ is odd. If all its prime factors were $\equiv 1 \pmod 4$, so would be their product $N$. So some prime $q \equiv 3 \pmod 4$ divides $N$; it isn't any $p_i$ (else $q \mid 1$). Contradiction. (The same trick fails for $1 \bmod 4$; that case needs quadratic residues, and the general statement is Dirichlet's theorem.)

</details>

<details><summary>DP.10</summary>

Induction on $n$: $F_0 = 3 = F_1 - 2$, and if $F_0\cdots F_{n-1} = F_n - 2$ then $F_0\cdots F_n = (F_n - 2)F_n = (2^{2^n} - 1)(2^{2^n} + 1) = 2^{2^{n+1}} - 1 = F_{n+1} - 2$. So if $d \mid F_m$ and $d \mid F_n$ with $m < n$ then $d \mid F_n - F_0\cdots F_{n-1} = 2$, and $F_n$ is odd, so $d = 1$. Infinitely many pairwise coprime numbers each have a prime factor, all different: infinitely many primes (Pólya's proof).

</details>

<details><summary>DP.11</summary>

From the addition formula, $\gcd(F_{m+n}, F_n) = \gcd(F_{m+1}F_n + F_mF_{n-1}, F_n) = \gcd(F_mF_{n-1}, F_n) = \gcd(F_m, F_n)$, using $\gcd(F_{n-1}, F_n) = 1$ (consecutive Fibonacci numbers are coprime, by the Euclidean algorithm itself). So $\gcd(F_a, F_b) = \gcd(F_{a-b}, F_b)$: the indices undergo the subtractive Euclidean algorithm and end at $\gcd(F_{\gcd(m, n)}, F_0) = F_{\gcd(m, n)}$.

</details>

<details><summary>DP.12</summary>

If $n = ab$ with $1 < a, b$ then $2^a - 1$ divides $2^{ab} - 1 = (2^a)^b - 1$ (as $x - 1 \mid x^b - 1$) and $1 < 2^a - 1 < 2^n - 1$. For the gcd: $2^a - 1 = 2^{a-b}(2^b - 1) + (2^{a-b} - 1)$, so $\gcd(2^a - 1, 2^b - 1) = \gcd(2^{a-b} - 1, 2^b - 1)$, and the exponents run the Euclidean algorithm.

</details>

<details><summary>DP.13</summary>

Let $f(1) = p$ (if $f(1)$ is not prime we are done). For any $k$, $f(1 + kp) \equiv f(1) \equiv 0 \pmod p$, because $(1 + kp)^j \equiv 1 \pmod p$. So if $f(1 + kp)$ is prime it equals $\pm p$. But a nonconstant polynomial takes each value only finitely often, so for some $k$, $f(1 + kp)$ is a multiple of $p$ other than $\pm p$: composite (or 0).

</details>

<details><summary>DP.14</summary>

$d = \gcd(k, n)$ divides $k$, so $k \in \langle d\rangle$ and $\langle k\rangle \subseteq \langle d\rangle$. By Bézout $d = kx + ny \equiv kx \pmod n$, so $d \in \langle k\rangle$. Hence $\langle k\rangle = \mathbb Z_n$ iff $\langle d\rangle = \mathbb Z_n$ iff $d = 1$: the generators are the $\varphi(n)$ residues coprime to $n$.

</details>

<details><summary>DP.15</summary>

See `ext_gcd` and `euclid_steps` in `sims/divisibility.py`. The averages come out near $5.4, 7.4, 9.3, 11.2$: a straight line in $\ln N$ with slope close to $0.84$ (the intercept is slightly negative, Porter's correction term).

</details>
