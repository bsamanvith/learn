# Exercises: Arithmetic and geometric sequences, and sigma notation

🟢 warm-up · 🟡 core · 🔴 stretch · 🟣 proof · 🔁 callback · 💻 code. Solutions at the bottom.

---

### SQ.1 🟢 Find the sequence
An arithmetic sequence has 5th term $17$ and 12th term $38$. Find $a_1$, $d$ and the sum of the first 30 terms.

### SQ.2 🟢 Multiples of 3 or 5
Add all the natural numbers below 1000 that are multiples of 3 or of 5.

### SQ.3 🟢 Alternating geometric
Evaluate $\sum_{k=1}^{8}5\cdot(-2)^{k-1}$.

### SQ.4 🟢 Decimals to fractions
Write $0.1\overline{2} = 0.1222\ldots$ and $2.\overline{714285}$ as fractions.

### SQ.5 🟡 Odd squares
Find $\sum_{k=1}^n(2k - 1)^2$ in closed form, using linearity and the known sums.

### SQ.6 🟡 Telescoping fractions
Find $\sum_{k=1}^n\frac1{k(k + 1)}$ and $\sum_{k=1}^n\frac1{k(k + 2)}$, and their limits as $n \to \infty$.

### SQ.7 🟡 Koch snowflake
Start with an equilateral triangle of area $A$ and perimeter $p$. At each stage, every edge has its middle third replaced by two sides of an outward equilateral triangle. Find the perimeter after $n$ stages, and the limiting area.

### SQ.8 🟡 Car loan
Find the monthly payment on £15,000 borrowed at 6% a year (0.5% a month) over 5 years, and the total interest paid.

### SQ.9 🟡 Achilles and the tortoise
Achilles runs at 10 m/s, the tortoise at 1 m/s with a 100 m head start. Add up Zeno's infinitely many catch-up times and check against the time from solving $10t = 100 + t$.

### SQ.10 🟡 Choosing γ
(a) For which $\gamma$ is a reward 20 steps away worth exactly half a reward now? (b) What is the discounted return of the rewards $1, 0, 1, 0, \ldots$?

### SQ.11 🟣 A factorial telescope
Prove that $\sum_{k=1}^nk\cdot k! = (n + 1)! - 1$.

### SQ.12 🟣 The harmonic series diverges
Prove that $\sum_{k=1}^{2^m}\frac1k \ge 1 + \frac m2$, and deduce that $\sum\frac1k$ diverges although its terms tend to $0$.

### SQ.13 🔴 Waiting for a head
A coin lands heads with probability $p \in (0, 1]$. The number of tosses $N$ up to and including the first head has $P(N = k) = (1 - p)^{k-1}p$. Show the probabilities add to $1$ and that $E[N] = \sum_kkP(N = k) = \frac1p$.

### SQ.14 🔁 Sums of squares by interpolation
Assuming $\sum_{k=1}^nk^2$ is a polynomial in $n$ of degree $3$, find it by fitting the values at $n = 0, 1, 2, 3$ (see <a href="/math/precalculus/polynomials/">polynomials</a>, interpolation).

### SQ.15 💻 Value of a Markov reward process
A three-state chain moves by $P = \begin{pmatrix}0.5 & 0.5 & 0\\0 & 0.5 & 0.5\\0.5 & 0 & 0.5\end{pmatrix}$ and pays $R = (1, 0, -1)$ in each state. With $\gamma = 0.9$, compute the value $V = \sum_k\gamma^kP^kR$ by summing the series and by solving $(I - \gamma P)V = R$. How many terms does the series need for six-digit accuracy in the worst case?

---

## Solutions

<details><summary>SQ.1</summary>

$7d = 38 - 17 = 21$, so $d = 3$ and $a_1 = 17 - 4\cdot3 = 5$. $a_{30} = 5 + 29\cdot3 = 92$, and $S_{30} = 15(5 + 92) = 1455$.
</details>

<details><summary>SQ.2</summary>

Multiples of 3 below 1000: $3 + 6 + \cdots + 999 = 3\cdot\frac{333\cdot334}2 = 166833$. Of 5: $5\cdot\frac{199\cdot200}2 = 99500$. Of 15 (counted twice): $15\cdot\frac{66\cdot67}2 = 33165$. Total $166833 + 99500 - 33165 = 233168$.
</details>

<details><summary>SQ.3</summary>

$a = 5$, $r = -2$, $n = 8$: $5\cdot\frac{1 - 256}{1 + 2} = -425$.
</details>

<details><summary>SQ.4</summary>

$0.1\overline2 = \frac1{10} + \frac2{100}\cdot\frac1{1 - 1/10} = \frac1{10} + \frac2{90} = \frac{11}{90}$. $0.\overline{714285} = \frac{714285}{999999} = \frac57$, so $2.\overline{714285} = \frac{19}7$.
</details>

<details><summary>SQ.5</summary>

$\sum(4k^2 - 4k + 1) = \frac{4n(n + 1)(2n + 1)}6 - 2n(n + 1) + n = \frac{n(2n - 1)(2n + 1)}3 = \frac{n(4n^2 - 1)}3$. Check: $n = 2$ gives $1 + 9 = 10 = \frac{2\cdot15}3$.
</details>

<details><summary>SQ.6</summary>

$\frac1{k(k + 1)} = \frac1k - \frac1{k + 1}$ telescopes to $1 - \frac1{n + 1} \to 1$. $\frac1{k(k + 2)} = \frac12\left(\frac1k - \frac1{k + 2}\right)$ leaves the first two and last two: $\frac12\left(1 + \frac12 - \frac1{n + 1} - \frac1{n + 2}\right) \to \frac34$.
</details>

<details><summary>SQ.7</summary>

Each stage multiplies the number of edges by 4 and divides their length by 3, so the perimeter is $p\left(\frac43\right)^n \to \infty$. Stage $n$ adds $3\cdot4^{n-1}$ triangles, each of area $\frac A{9^n}$, so the area is $A\left(1 + \sum_{n\ge1}\frac{3\cdot4^{n-1}}{9^n}\right) = A\left(1 + \frac{1/3}{1 - 4/9}\right) = \frac85A$. Finite area, infinite perimeter.
</details>

<details><summary>SQ.8</summary>

$P = \frac{15000\cdot0.005}{1 - 1.005^{-60}} = £289.99$. Total paid $60P = £17{,}399.52$, so interest $£2{,}399.52$.
</details>

<details><summary>SQ.9</summary>

Achilles takes 10 s to reach the tortoise's start; it has moved 10 m, which takes him 1 s; then 1 m, 0.1 s; and so on. Total $10 + 1 + 0.1 + \cdots = \frac{10}{1 - 0.1} = \frac{100}9 = 11.1$ s, the same as $10t = 100 + t$, $t = \frac{100}9$.
</details>

<details><summary>SQ.10</summary>

(a) $\gamma^{20} = \frac12$, $\gamma = 2^{-1/20} = 0.9659$. (b) $\sum_j\gamma^{2j} = \frac1{1 - \gamma^2}$; for $\gamma = 0.9$ that's $5.26$, a bit more than half of $10$, because the rewards come at the even steps, including step 0.
</details>

<details><summary>SQ.11</summary>

$k\cdot k! = (k + 1)! - k!$, so the sum telescopes to $(n + 1)! - 1!$. (For $n = 5$: $1 + 4 + 18 + 96 + 600 = 719 = 6! - 1$.)
</details>

<details><summary>SQ.12</summary>

Group the terms after the first in blocks $\frac1{2^{j-1} + 1} + \cdots + \frac1{2^j}$ for $j = 1, \ldots, m$. Block $j$ has $2^{j-1}$ terms, each at least $\frac1{2^j}$, so it is at least $\frac12$. Hence $\sum_{k=1}^{2^m}\frac1k \ge 1 + \frac m2$, which is unbounded, and since the partial sums increase they tend to $\infty$. So "terms tend to 0" doesn't imply convergence.
</details>

<details><summary>SQ.13</summary>

With $q = 1 - p$, $\sum_{k\ge1}q^{k-1}p = \frac p{1 - q} = 1$ (if $p = 1$, only $k = 1$ counts). $E[N] = p\sum_{k\ge1}kq^{k-1} = \frac pq\sum_kkq^k = \frac pq\cdot\frac q{(1 - q)^2} = \frac1p$ by Theorem 7. So a fair coin takes 2 tosses on average and a 1-in-6 event takes 6 tries.
</details>

<details><summary>SQ.14</summary>

Values $0, 1, 5, 14$ at $n = 0, 1, 2, 3$. With $P(n) = an^3 + bn^2 + cn$ (since $P(0) = 0$): $a + b + c = 1$, $8a + 4b + 2c = 5$, $27a + 9b + 3c = 14$. Solving, $a = \frac13$, $b = \frac12$, $c = \frac16$: $P(n) = \frac{2n^3 + 3n^2 + n}6 = \frac{n(n + 1)(2n + 1)}6$. The leading coefficient $\frac13$ matches $\int_0^nx^2dx = \frac{n^3}3$.
</details>

<details><summary>SQ.15</summary>

$V \approx (1.3289, -0.5980, -0.7309)$, from both methods ([`sims/sequences.py`](../sims/sequences.py)). Since $\|P^kR\|_\infty \le \|R\|_\infty = 1$ (a stochastic matrix averages), the tail after $n$ terms is at most $\frac{\gamma^n}{1 - \gamma} = 10\cdot0.9^n$, which is below $10^{-6}$ once $n \ge 153$. (Here the error happens to fall much faster, because $R$ averages to zero under the chain's stationary distribution.)
</details>
