# Exercises PN: Analytic number theory and the prime number theorem

🟢 warm-up · 🟡 core · 🔴 stretch · 🟣 proof · 🔁 callback · 💻 code. Solutions at the bottom.

---

### PN.1 🟢 Small counts
Compute $\pi(30)$, $\theta(30)$ and $\psi(30)$ (to two decimals), and check $\psi(30) = \theta(30) + \theta(30^{1/2}) + \theta(30^{1/3}) + \theta(30^{1/4})$.

### PN.2 🟢 The 300-digit estimate
Using $\pi(x) \approx x/\log x$, estimate how many primes have exactly 300 decimal digits, and the probability that a random odd 300-digit number is prime.

### PN.3 🟢 Euler's proof
Show that $\prod_{p\le x}(1 - 1/p)^{-1} \ge \sum_{n\le x}1/n > \log x$, and deduce that there are infinitely many primes and that $\sum_p 1/p$ diverges.

### PN.4 🟡 Middle binomial coefficients
Show that $\frac{4^n}{2n + 1} \le \binom{2n}n \le 4^n$, and that the exponent of $p$ in $\binom{2n}n$ is at most $\log_p(2n)$.

### PN.5 🟡 From $\theta$ to $\pi$
Assuming $\theta(x) \sim x$, prove $\pi(x) \sim x/\log x$ using partial summation, and show $\pi(x) - \mathrm{Li}(x) = \frac{\theta(x) - x}{\log x} + \int_2^x\frac{\theta(t) - t}{t\log^2t}dt + O(1)$.

### PN.6 🟡 The $n$th prime
Deduce $p_n \sim n\log n$ from the PNT. Is $p_n > n\log n$ for all $n \ge 1$? Check small cases.

### PN.7 🟡 Dirichlet series algebra
Show that $\zeta(s)^2 = \sum d(n)n^{-s}$, $\frac1{\zeta(s)} = \sum\mu(n)n^{-s}$ and $\frac{\zeta(s - 1)}{\zeta(s)} = \sum\varphi(n)n^{-s}$, where $d$ counts divisors and $\mu$ is the Möbius function.

### PN.8 🟡 Characters mod 8
List the four characters mod 8 and their values on $1, 3, 5, 7$. Which are real? Write $L(1, \chi)$ for each nonprincipal one as an alternating-type series.

### PN.9 🟣 No zeros on $\mathrm{Re}\,s = 1$, carefully
Fill in the orders of vanishing in Theorem 5: if $\zeta$ had a zero of order $m \ge 1$ at $1 + it$, show $|\zeta(\sigma)^3\zeta(\sigma + it)^4\zeta(\sigma + 2it)| = O((\sigma - 1)^{4m - 3})$.

### PN.10 🟣 $\zeta$ has a simple pole
Show that $\zeta(s) - \frac1{s - 1}$ extends holomorphically to $\mathrm{Re}\,s > 0$ and that its value at $s = 1$ is Euler's constant $\gamma$.

### PN.11 🟣 Primes $\equiv 3 \bmod 4$ without $L$-functions
Prove there are infinitely many primes $p \equiv 3 \pmod 4$ by a Euclid-style argument. Why does the same argument fail for $1 \bmod 4$, and how can you fix it with $n^2 + 1$?

### PN.12 🔴 Mertens' third theorem, roughly
From $\sum_{p\le x}\frac1p = \log\log x + M + o(1)$, show $\prod_{p\le x}(1 - 1/p) \asymp \frac1{\log x}$. (The exact constant is $e^{-\gamma}$.)

### PN.13 🔴 The class number formula for $-4$
Show $L(1, \chi_{-4}) = \frac\pi4$ by integrating $\frac1{1 + t^2}$, and compare with $\frac{2\pi h}{w\sqrt{|D|}}$ for $D = -4$, $h = 1$, $w = 4$.

### PN.14 🔁 Primes and cryptography
(Callback to <a href="/computing/security/public-key-crypto/">public-key cryptography</a>.) An RSA key needs two 1024-bit primes. Estimate the expected number of Miller–Rabin tests per prime if candidates are random odd 1024-bit numbers, and if they are first sieved by the primes below 1000.

### PN.15 💻 Explicit formula
Compute the first 10 zeros of $\zeta$ on the critical line from sign changes of Hardy's $Z(t)$, then plot $\psi(x)$ and the explicit formula with 10 and 30 pairs of zeros for $x \le 100$. Compare with [`sims/primes.py`](../sims/primes.py) and the scene in the tour.

---

## Solutions

<details><summary>PN.1</summary>

$\pi(30) = 10$. $\theta(30) = \log(2\cdot3\cdot5\cdot7\cdot11\cdot13\cdot17\cdot19\cdot23\cdot29) = \log 6469693230 \approx 22.59$. Prime powers $\le 30$: $4, 8, 16, 9, 27, 25$ add $\log2\cdot3 + \log3\cdot2 + \log5 \approx 2.08 + 2.20 + 1.61 = 5.89$, so $\psi(30) \approx 28.48$. And $30^{1/2} \approx 5.48$, $30^{1/3} \approx 3.11$, $30^{1/4} \approx 2.34$: $\theta(\sqrt{30}) = \log30 \approx 3.40$, $\theta(30^{1/3}) = \log6 \approx 1.79$, $\theta(30^{1/4}) = \log2 \approx 0.69$; total $5.89$. ✓
</details>

<details><summary>PN.2</summary>

$\pi(10^{300}) - \pi(10^{299}) \approx \frac{10^{300}}{690.8} - \frac{10^{299}}{688.5} \approx 10^{297}(1.448 - 0.145) \approx 1.3\times10^{297}$. A random number near $10^{300}$ is prime with probability $\approx 1/691$; restricting to odd numbers doubles it, $\approx 1/345$.
</details>

<details><summary>PN.3</summary>

$\prod_{p\le x}(1 - 1/p)^{-1} = \prod_{p\le x}\sum_k p^{-k} \ge \sum_{n\le x}1/n$, since every $n \le x$ factors into primes $\le x$. And $\sum_{n\le x}1/n > \int_1^{x}dt/t = \log x$. So the product is unbounded and there are infinitely many primes. Taking logs, $\sum_{p\le x}-\log(1 - 1/p) > \log\log x$, and $-\log(1 - 1/p) \le \frac1p + \frac1{p^2}$ (for $p \ge 2$), with $\sum1/p^2$ convergent, so $\sum_{p\le x}1/p > \log\log x - C$.
</details>

<details><summary>PN.4</summary>

$\binom{2n}n$ is the largest of the $2n + 1$ terms of $(1 + 1)^{2n} = 4^n$, so it is at least the average $\frac{4^n}{2n+1}$ and at most the sum. The exponent of $p$ is $\sum_{k\ge1}\left(\lfloor 2n/p^k\rfloor - 2\lfloor n/p^k\rfloor\right)$ (Legendre). Each bracket is 0 or 1 (since $\lfloor2y\rfloor - 2\lfloor y\rfloor \in \{0, 1\}$), and it is 0 once $p^k > 2n$. So the exponent is at most $\lfloor\log_p2n\rfloor$.
</details>

<details><summary>PN.5</summary>

Apply Lemma 4 with $a_p = \log p$ at primes, $f(t) = 1/\log t$, from 2: $\pi(x) = \frac{\theta(x)}{\log x} + \int_2^x\frac{\theta(t)}{t\log^2t}dt$. If $\theta(t) \le (1 + \epsilon)t$ for $t \ge t_0$, the integral is $O(t_0) + (1 + \epsilon)\int_2^x\frac{dt}{\log^2t} = o(x/\log x)$, so $\pi(x) \sim \theta(x)/\log x \sim x/\log x$. For the second formula, $\mathrm{Li}(x) = \frac x{\log x} - \frac2{\log2} + \int_2^x\frac{dt}{\log^2t}$ (integrate by parts) and subtract.
</details>

<details><summary>PN.6</summary>

$n = \pi(p_n) \sim p_n/\log p_n$. Taking logs, $\log n = \log p_n - \log\log p_n + o(1)$, so $\log n \sim \log p_n$, and then $p_n \sim n\log p_n \sim n\log n$. Rosser's theorem: $p_n > n\log n$ for all $n \ge 1$ (with $\log$ natural): $p_1 = 2 > 0$, $p_2 = 3 > 1.39$, $p_3 = 5 > 3.30$, $p_{10} = 29 > 23.0$. The asymptotic is approached from above, and $p_n \approx n(\log n + \log\log n - 1)$ is much better.
</details>

<details><summary>PN.7</summary>

Products of Dirichlet series are Dirichlet convolutions. $\zeta^2$: coefficient $\sum_{d\mid n}1\cdot1 = d(n)$. $\frac1\zeta = \prod_p(1 - p^{-s}) = \sum\mu(n)n^{-s}$, expanding the product: squarefree $n$ with sign $(-1)^{\#\text{primes}}$. $\frac{\zeta(s - 1)}{\zeta(s)}$: coefficients $\sum_{d\mid n}\mu(d)\frac nd = \varphi(n)$ (Möbius inversion of $\sum_{d\mid n}\varphi(d) = n$).
</details>

<details><summary>PN.8</summary>

$(\mathbb Z/8)^\times = \{1, 3, 5, 7\} \cong \mathbb Z/2\times\mathbb Z/2$, so all four characters are real: $\chi_0 = (1, 1, 1, 1)$; $\chi_{-4} = (1, -1, 1, -1)$ (depends on $n \bmod 4$); $\chi_8 = (1, -1, -1, 1)$; $\chi_{-8} = (1, 1, -1, -1)$, on $(1, 3, 5, 7)$. $L(1, \chi_{-4}) = 1 - \frac13 + \frac15 - \frac17 + \cdots = \frac\pi4$; $L(1, \chi_8) = 1 - \frac13 - \frac15 + \frac17 + \frac19 - \cdots = \frac{\log(1 + \sqrt2)}{\sqrt2}$; $L(1, \chi_{-8}) = 1 + \frac13 - \frac15 - \frac17 + \cdots = \frac\pi{2\sqrt2}$.
</details>

<details><summary>PN.9</summary>

$\zeta(\sigma) \sim \frac1{\sigma - 1}$, so $|\zeta(\sigma)|^3 \asymp (\sigma - 1)^{-3}$. A zero of order $m$ gives $|\zeta(\sigma + it)| \asymp (\sigma - 1)^m$, so the fourth power is $\asymp(\sigma - 1)^{4m}$. $\zeta(\sigma + 2it)$ is bounded near $\sigma = 1$ (holomorphic at $1 + 2it$; it might even vanish, which only helps). Product: $O((\sigma - 1)^{4m - 3}) \to 0$, but the product is $\ge 1$. So $m = 0$.
</details>

<details><summary>PN.10</summary>

For $\mathrm{Re}\,s > 1$: $\zeta(s) - \frac1{s - 1} = \sum_{n\ge1}\int_n^{n+1}(n^{-s} - t^{-s})dt$, and each term is bounded by $|s|n^{-\sigma-1}$ (mean value theorem), so the series converges locally uniformly on $\mathrm{Re}\,s > 0$ and defines a holomorphic function there. At $s = 1$: $\sum_n\left(\frac1n - \log\frac{n + 1}n\right) = \lim_N\left(\sum_{n\le N}\frac1n - \log(N + 1)\right) = \gamma$.
</details>

<details><summary>PN.11</summary>

Given primes $p_1, \ldots, p_k \equiv 3 \pmod 4$, let $N = 4p_1\cdots p_k - 1 \equiv 3 \pmod 4$. $N$ is odd, and if all its prime factors were $\equiv 1 \bmod 4$, so would be $N$. So some prime $q \equiv 3$ divides $N$, and $q \ne p_i$. For $1 \bmod 4$, products of $3 \bmod 4$ primes can be $1 \bmod 4$, so the argument fails. Fix: every odd prime dividing $n^2 + 1$ has $-1$ a square mod $p$, so $p \equiv 1 \pmod 4$. Take $N = (2p_1\cdots p_k)^2 + 1$.
</details>

<details><summary>PN.12</summary>

$-\log\prod_{p\le x}(1 - 1/p) = \sum_{p\le x}\frac1p + \sum_{p\le x}\sum_{k\ge2}\frac1{kp^k} = \log\log x + M + C + o(1)$, where $C = \sum_p\sum_{k\ge2}\frac1{kp^k} < \infty$. Exponentiate: $\prod_{p\le x}(1 - 1/p) = \frac{e^{-M-C+o(1)}}{\log x}$. (Mertens showed $M + C = \gamma$; the simulation finds $0.5614 \approx e^{-\gamma} = 0.5615$ at $x = 10^6$.)
</details>

<details><summary>PN.13</summary>

$\sum_{k=0}^{N-1}(-1)^kt^{2k} = \frac{1 - (-t^2)^N}{1 + t^2}$; integrate over $[0, 1]$: $\sum_{k<N}\frac{(-1)^k}{2k + 1} = \frac\pi4 - (-1)^N\int_0^1\frac{t^{2N}}{1 + t^2}dt$, and the last integral is $< \frac1{2N + 1}$. So $L(1, \chi_{-4}) = \frac\pi4$. Class number formula: $\frac{2\pi\cdot1}{4\cdot\sqrt4} = \frac\pi4$. ✓ ($w = 4$ units $\pm1, \pm i$ in $\mathbb Z[i]$.)
</details>

<details><summary>PN.14</summary>

Density of primes near $2^{1024}$: $1/\ln2^{1024} \approx 1/710$. Among odd numbers, $2/710 \approx 1/355$: about 355 candidates, each needing at least one Miller–Rabin test to reject (most composites fail the first). Sieving by primes $3 \le p < 1000$ leaves a fraction $\prod_{3\le p<1000}(1 - 1/p) \approx 2e^{-\gamma}/\ln1000 \approx 0.163$ (Mertens) of odd candidates, so about $355\times0.163 \approx 58$ Miller–Rabin tests per prime, plus a few extra rounds on the final prime to gain confidence.
</details>

<details><summary>PN.15</summary>

Use Euler–Maclaurin with about 60 explicit terms for $\zeta(\frac12 + it)$, $t \le 100$, and $\theta(t)$ from Stirling for $\log\Gamma$; bisect each sign change of $Z(t) = e^{i\theta(t)}\zeta(\frac12 + it)$. The first ten: 14.1347, 21.0220, 25.0109, 30.4249, 32.9351, 37.5862, 40.9187, 43.3271, 48.0052, 49.7738. With 10 pairs the curve follows the steps roughly with visible ringing; with 30 the jumps at 2, 3, 4, 5, 7, 8, 9 become sharp and the mean error on $[10, 100]$ drops to about 0.5.
</details>
