# Exercises RA: Randomised algorithms

🟢 warm-up · 🟡 core · 🔴 stretch · 🟣 proof · 🔁 callback · 💻 code. Solutions at the bottom.

---

### RA.1 🟢 Who meets whom
In randomised quicksort on 10 distinct keys, what is the probability that the 2nd and 5th smallest are compared? What is the expected number of comparisons involving the smallest key?

### RA.2 🟢 Karger on a square
Run Karger's algorithm on the 4-cycle. What is the probability of each possible output? Compare with the bound $1/\binom{n}{2}$.

### RA.3 🟢 Miller–Rabin by hand
Test $n = 221$ with the bases $a = 174$ and $a = 137$, showing the sequence $a^{d}, a^{2d}, \dots$ for $220 = 2^2 \cdot 55$. Which base is a witness?

### RA.4 🟡 Find an *a*
An array of length $n$ is half $a$s and half $b$s. Give a Las Vegas algorithm that finds an $a$ with 2 probes in expectation, and a Monte Carlo one with $k$ probes. What does a deterministic algorithm need in the worst case?

### RA.5 🟡 Seven eighths
Each clause of a 3-CNF formula has three distinct variables. Show that a uniformly random assignment satisfies $7m/8$ of the $m$ clauses in expectation, that some assignment satisfies at least that many, and that you can find one with $O(m)$ random trials in expectation.

### RA.6 🟡 Freivalds over a bigger set
In Freivalds' test, draw $x$ uniformly from $\mathbb{F}_q^n$ instead of $\{0, 1\}^n$. Show the error drops to $1/q$ per round.

### RA.7 🟡 Random binary search trees
Insert a uniformly random permutation of $n$ keys into an unbalanced binary search tree. Show that the expected total depth of the nodes equals randomised quicksort's expected number of comparisons, and conclude that the average depth is about $2\ln n$.

### RA.8 🟡 Counting minimum cuts
Show that the $n$-cycle has exactly $\binom{n}{2}$ minimum cuts and that the complete graph $K_n$ ($n \ge 4$) has exactly $n$.

### RA.9 🔴 Karger–Stein
Show that contracting from $n$ down to $t = \lceil 1 + n/\sqrt2\rceil$ vertices preserves a fixed minimum cut with probability at least $1/2$. Then solve $p_k = p_{k-1} - p_{k-1}^2/4$, $p_0 = 1$, to show $p_k \ge 1/(k + 1)$, and conclude that recursive contraction succeeds with probability $\Omega(1/\log n)$.

### RA.10 🔴 Schwartz–Zippel
Prove that a nonzero polynomial $P$ of total degree $d$ in $n$ variables over a field vanishes at a uniformly random point of $S^n$ with probability at most $d/|S|$. Use it to test whether two $n \times n$ symbolic determinants are equal.

### RA.11 🟣 Quickselect in at most $4n$
Randomised quickselect looks for the element of rank $k$. Show that the elements of ranks $i < j$ are compared with probability $2/(\max(j, k) - \min(i, k) + 1)$, and sum to prove the expected number of comparisons is at most $4n$.

### RA.12 🟣 Near-minimum cuts
Let $2\alpha \ge 2$ be an integer. Show that a graph with minimum cut $\lambda$ has at most $n^{2\alpha}$ cuts of size at most $\alpha\lambda$. (Hint: contract down to $2\alpha$ vertices, then output a random cut of what is left.)

### RA.13 🔁 Universal hashing
(Callback to hash tables.) A family $H$ of functions $U \to \{0, \dots, m - 1\}$ is *universal* if $\Pr_h[h(x) = h(y)] \le 1/m$ for all $x \ne y$. Show that with chaining and $h$ drawn from a universal family, the expected cost of a lookup is $O(1 + n/m)$ for any set of $n$ keys. Then prove that $h_{a,b}(x) = ((ax + b) \bmod p) \bmod m$, with $p$ a prime larger than every key, $a \in \{1, \dots, p - 1\}$ and $b \in \{0, \dots, p - 1\}$, is universal.

### RA.14 💻 Primes and cuts in practice
Implement Miller–Rabin and use it to find the first prime above $10^{100}$; count how many candidates you tested, and compare with the prime number theorem's $\ln(10^{100}) \approx 230$ gap. Then implement Karger and Karger–Stein and compare their success rates and running times on two dense clusters of 50 vertices joined by 3 edges.

---

## Solutions

<details><summary>RA.1</summary>

$2/(5 - 2 + 1) = 1/2$. The smallest key $z_1$ meets $z_j$ with probability $2/j$, so the expected number is $\sum_{j=2}^{10} 2/j = 2(H_{10} - 1) \approx 3.86$.
</details>

<details><summary>RA.2</summary>

Every pair of the cycle's 4 edges is a minimum cut (size 2), and every run returns one: contracting one edge of the 4-cycle leaves a triangle, contracting one of its edges leaves two vertices joined by the two remaining edges, and the two edges never contracted are the cut. They are the last two edges of a uniformly random ordering, so each of the $\binom42 = 6$ pairs comes out with probability exactly $1/6 = 1/\binom{n}{2}$: the bound is tight.
</details>

<details><summary>RA.3</summary>

For $a = 174$: $174^{55} \equiv 47$ and $47^2 \equiv 220 \equiv -1 \pmod{221}$: the chain hits $-1$, so 174 is a strong liar. For $a = 137$: $137^{55} \equiv 188$, $188^2 \equiv 205$, and $137^{220} \equiv 205^2 \equiv 35 \ne 1$: already Fermat's test fails, so 137 is a witness and $221 = 13 \cdot 17$ is composite. The sim finds only 6 strong liars for 221: $1, 21, 47, 174, 200, 220$.
</details>

<details><summary>RA.4</summary>

Las Vegas: probe uniformly random positions until you see an $a$; the number of probes is geometric with $p = 1/2$, mean 2. Monte Carlo: probe $k$ random positions and give up if none is an $a$; it fails with probability $2^{-k}$. A deterministic algorithm can be forced to probe $n/2 + 1$ positions: an adversary answers $b$ to the first $n/2$.
</details>

<details><summary>RA.5</summary>

A clause on three distinct variables is false for exactly one of its 8 local assignments, so it is satisfied with probability $7/8$; by linearity the expected number satisfied is $7m/8$. A random variable takes a value at least its mean with positive probability, so some assignment satisfies $\ge 7m/8$. To find one, let $p = \Pr[X \ge 7m/8]$ and let $m_0$ be the largest integer below $7m/8$, so $7m/8 - m_0 \ge 1/8$. Then $7m/8 = \mathbb{E}[X] \le (1 - p)m_0 + pm \le m_0 + pm$, so $p \ge 1/(8m)$, and repeating until success takes at most $8m$ trials in expectation. (Håstad: beating $7/8$ is NP-hard.)
</details>

<details><summary>RA.6</summary>

As in Theorem 9, pick $d_{ij} \ne 0$ and condition on all coordinates but $x_j$. $(Dx)_i = d_{ij}x_j + c$ is a nonconstant linear function of $x_j$, which has exactly one root in $\mathbb{F}_q$, so $\Pr[(Dx)_i = 0] = 1/q$.
</details>

<details><summary>RA.7</summary>

Key $z_j$ is an ancestor of $z_i$ exactly when $z_j$ is inserted first among the keys with ranks between $i$ and $j$ (inclusive): probability $1/(|i - j| + 1)$, the same "first among an interval" argument. Total depth $= \sum_{i \ne j} 1/(|i - j| + 1) = \sum_{i < j} 2/(j - i + 1) = 2(n + 1)H_n - 4n$. Equivalently, inserting a key compares it with each of its ancestors, and the comparisons are the same as quicksort's with the first key of each subarray as pivot. Average depth: $(2(n + 1)H_n - 4n)/n \approx 2\ln n$.
</details>

<details><summary>RA.8</summary>

Cycle: a cut must cross the cycle an even, nonzero number of times, so at least 2; any 2 edges split it into two arcs, a cut of size 2, and different pairs give different cuts: $\binom n2$. $K_n$: a side with $k$ vertices cuts $k(n - k)$ edges, which for $1 \le k \le n - 1$ is minimised only at $k = 1$ or $n - 1$, with value $n - 1$ (for $2 \le k \le n - 2$, $k(n - k) \ge 2(n - 2) > n - 1$ when $n \ge 4$). So the minimum cuts are the $n$ single vertices.
</details>

<details><summary>RA.9</summary>

Survival from $n$ to $t$ vertices: $\prod_{j=t+1}^{n}(1 - 2/j) = \frac{t(t - 1)}{n(n - 1)}$, and $t(t - 1) \ge (n/\sqrt2 + 1)(n/\sqrt2) \ge n^2/2 \ge n(n - 1)/2$. Each branch then succeeds with probability at least $\tfrac12 p$, where $p$ is the success probability one level down, and the two branches are independent: $P \ge 1 - (1 - p/2)^2 = p - p^2/4$. The map $p \mapsto p - p^2/4$ is increasing on $[0, 2]$, so by induction from $p_{k-1} \ge 1/k$: $p_k \ge 1/k - 1/(4k^2) \ge 1/(k + 1)$, since $\frac{1}{k(k + 1)} \ge \frac{1}{4k^2}$ iff $4k \ge k + 1$. The depth is $\log_{\sqrt2} n = 2\log_2 n$, so the success probability is at least $1/(2\log_2 n + 1)$.
</details>

<details><summary>RA.10</summary>

Induction on $n$. For $n = 1$, a nonzero polynomial of degree $d$ has at most $d$ roots. For $n > 1$ write $P = \sum_{i=0}^{k} x_1^i Q_i(x_2, \dots, x_n)$ with $Q_k \ne 0$ of degree at most $d - k$. By induction $\Pr[Q_k(r_2, \dots) = 0] \le (d - k)/|S|$; if $Q_k(r_2, \dots) \ne 0$, $P$ is a nonzero degree-$k$ polynomial in $x_1$, zero with probability at most $k/|S|$. Union: $d/|S|$. For determinants: substitute random values from a set of size $\ge 100n$ for the symbols and compare the two numeric determinants in $O(n^3)$; the difference has degree at most $n$, so equal values when the polynomials differ have probability at most $1/100$.
</details>

<details><summary>RA.11</summary>

Quickselect compares $z_i$ and $z_j$ only while both are in the current subarray, which also contains $z_k$; they are compared iff the first pivot among the ranks from $\min(i, k)$ to $\max(j, k)$ is $z_i$ or $z_j$ (any other pivot there separates them, or discards them with $z_k$ elsewhere). Summing $2/(\max(j, k) - \min(i, k) + 1)$: pairs with $k \le i < j$ give $\sum_{j > k} 2(j - k)/(j - k + 1) \le 2(n - k)$; pairs with $i < j \le k$ give at most $2(k - 1)$ likewise; pairs with $i < k < j$ have length $L = j - i + 1 \ge 3$, at most $L - 2$ pairs per length, contributing $\le \sum_L 2(L - 2)/L \le 2n$. Total $\le 2(n - k) + 2(k - 1) + 2n < 4n$.
</details>

<details><summary>RA.12</summary>

Let $r = 2\alpha$ and fix a cut $C$ of size at most $\alpha\lambda$. With $j$ super-vertices left the graph has at least $j\lambda/2$ edges, so a contraction hits $C$ with probability at most $\alpha\lambda/(j\lambda/2) = r/j$. Contracting down to $r$ vertices keeps $C$ with probability at least $\prod_{j=r+1}^{n}\frac{j - r}{j} = \frac{r!\,(n - r)!}{n!} = 1/\binom{n}{r}$. Then output one of the $2^{r-1} - 1$ cuts of the $r$ super-vertices uniformly: $C$ comes out with probability at least $1/\bigl(\binom{n}{r}2^{r-1}\bigr)$. These events are disjoint for different cuts, so there are at most $\binom{n}{r}2^{r-1} \le \frac{n^r}{r!}2^{r-1} \le n^r = n^{2\alpha}$ such cuts.
</details>

<details><summary>RA.13</summary>

A lookup of $x$ walks the chain of $h(x)$, whose expected length is at most $1 + \sum_{y \ne x} \Pr[h(y) = h(x)] \le 1 + n/m$ by linearity. Universality of $h_{a,b}$: fix $x \ne y$ in $\{0, \dots, p - 1\}$. The map $(a, b) \mapsto (r, s) = (ax + b, ay + b) \bmod p$ is a bijection from the $p(p - 1)$ pairs with $a \ne 0$ onto the pairs with $r \ne s$ (solve $a = (r - s)(x - y)^{-1}$, $b = r - ax$). A collision means $r \equiv s \pmod m$; for each $r$, at most $\lceil p/m\rceil - 1 \le (p - 1)/m$ values $s \ne r$ qualify. So the probability is at most $p \cdot \frac{p - 1}{m} / (p(p - 1)) = 1/m$.
</details>

<details><summary>RA.14</summary>

What to expect: testing only odd candidates, a typical search above $10^{100}$ checks on the order of $\ln(10^{100})/2 \approx 115$ odd numbers, most rejected by the first Miller–Rabin round (or by trial division by small primes, which is worth adding first); the whole search takes milliseconds in Python. Plain Karger on 100 vertices needs thousands of runs for high confidence; Karger–Stein succeeds in a constant fraction of a few dozen recursive runs and wins clearly once $n$ is in the hundreds.
</details>
