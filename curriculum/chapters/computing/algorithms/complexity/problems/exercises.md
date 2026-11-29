# Exercises CPX: Complexity and big-O

🟢 warm-up · 🟡 core · 🔴 stretch · 🟣 proof · 🔁 callback · 💻 code. Solutions at the bottom.

---

### CPX.1 🟢 Constants by hand
Show $5n^3 - 2n^2 + 40 = \Theta(n^3)$ by giving explicit $c$ and $n_0$ for each bound.

### CPX.2 🟢 True or false
Decide each: (a) $n^2 = O(n^3)$; (b) $n^3 = O(n^2)$; (c) $2^{n+5} = \Theta(2^n)$; (d) $\ln n = \Theta(\log_2 n)$; (e) $n! = O(n^n)$; (f) $(\log n)^{100} = o(n^{0.01})$.

### CPX.3 🟢 Count the loop
How many times does the body run, exactly, as a function of $n$?
```python
for i in range(n):
    for j in range(i):
        for k in range(j):
            body()
```

### CPX.4 🟡 The halving loop
`i = n; while i > 0: i //= 2` runs how many times? Prove your answer for every $n \ge 1$.

### CPX.5 🟡 Master theorem drill
Solve: (a) $T(n) = 8T(n/2) + n^2$; (b) $T(n) = 2T(n/4) + \sqrt n$; (c) $T(n) = 3T(n/3) + n^2$; (d) $T(n) = T(n/2) + n$; (e) $T(n) = 16T(n/4) + n^2$.

### CPX.6 🟡 Not a master recurrence
Solve $T(n) = T(n-1) + n$ and $T(n) = 2T(n-1) + 1$, with $T(0) = 0$. Why doesn't the master theorem apply?

### CPX.7 🟡 Change of variable
Solve $T(n) = 2T(\sqrt n) + \log n$. (Substitute $n = 2^m$ and $S(m) = T(2^m)$.)

### CPX.8 🟡 Doubling the machine
An algorithm runs in time $f(n)$, and in one hour you can solve inputs up to size $N$. You buy a machine twice as fast. What size can you solve in an hour if $f(n) = n$, $n^2$, $n^3$, $2^n$, $n\log n$ (roughly)?

### CPX.9 🔴 Which is bigger?
Order by growth, with a proof for each adjacent pair: $n^{\log n}$, $(\log n)^n$, $2^{\sqrt n}$, $n^{10}$, $(\sqrt 2)^{\log n}$.

### CPX.10 🔴 The ratio is not 1, but close
For $T(n) = 2T(n/2) + n/\log n$, show $T(n) = \Theta(n\log\log n)$ (for $n$ a power of 2). Why does the polynomial form of the master theorem not cover it?

### CPX.11 🟣 Big-O is transitive and absorbs sums
Prove: if $f = O(g)$ and $g = O(h)$ then $f = O(h)$; and if $f_1 = O(g)$ and $f_2 = O(g)$ then $f_1 + f_2 = O(g)$. Then show $\max(f, g) = \Theta(f + g)$ for non-negative $f, g$.

### CPX.12 🟣 No limit, still $\Theta$
Give $f, g > 0$ with $f = \Theta(g)$ but $\lim f/g$ not existing, and $f, g$ with neither $f = O(g)$ nor $g = O(f)$.

### CPX.13 🔁 Induction for a recurrence
(Callback to induction.) $T(1) = 1$, $T(n) = T(\lfloor n/2\rfloor) + T(\lceil n/2\rceil) + 1$. Guess $T(n)$ exactly from small values and prove it by strong induction.

### CPX.14 💻 Measure an exponent
Write a function that times `sorted` on random lists of length $n = 2^{12}, \dots, 2^{22}$ and estimates the exponent $k$ in "time $\approx Cn^k$" from a log-log fit. Then do the same for the loop in CPX.3. Explain why the first slope comes out a little above 1.

---

## Solutions

<details><summary>CPX.1</summary>

Upper: $5n^3 - 2n^2 + 40 \le 5n^3 + 40 \le 6n^3$ once $n^3 \ge 40$, i.e. $n \ge 4$. So $c = 6$, $n_0 = 4$.
Lower: we need $5n^3 - 2n^2 + 40 \ge c n^3$. Since $2n^2 \le n^3$ for $n \ge 2$, the left side is at least $4n^3$ for $n \ge 2$. So $c = 4$, $n_0 = 2$.
There is no single right answer; any valid pair works. The point is that constants exist.
</details>

<details><summary>CPX.2</summary>

(a) True ($c = 1$). (b) False: $n^3/n^2 = n$ is unbounded. (c) True: $2^{n+5} = 32\cdot2^n$. (d) True: $\ln n = (\ln 2)\log_2 n$. (e) True: $n! = \prod_{i\le n} i \le n^n$. (f) True, by Lemma 2 of the text; but only for astronomically large $n$ (the crossover is near $n = 2^{174{,}000}$), which is a reminder that asymptotic statements say nothing about where they start.
</details>

<details><summary>CPX.3</summary>

The body runs once for each triple $k < j < i$ with $i < n$, i.e. for each 3-element subset of $\{0, \dots, n-1\}$: $\binom n3 = n(n-1)(n-2)/6$ times. Summing $\sum_i\sum_{j<i} j = \sum_i \binom i2 = \binom n3$ (hockey stick) gives the same thing. So $\Theta(n^3)$ with constant $1/6$.
</details>

<details><summary>CPX.4</summary>

**Answer:** $\lfloor\log_2 n\rfloor + 1$ times.

Write $n$ in binary with $L$ digits, so $2^{L-1} \le n < 2^L$ and $L = \lfloor\log_2 n\rfloor + 1$. The step $i \mapsto \lfloor i/2\rfloor$ deletes the last binary digit. The loop body runs once per digit until none is left, so $L$ times. Formally: by strong induction, the count $c(n)$ satisfies $c(0) = 0$ and $c(n) = 1 + c(\lfloor n/2\rfloor)$, and $\lfloor\log_2\lfloor n/2\rfloor\rfloor = \lfloor\log_2 n\rfloor - 1$ for $n \ge 2$.
</details>

<details><summary>CPX.5</summary>

(a) $e = \log_2 8 = 3 > 2$: $\Theta(n^3)$. (b) $e = \log_4 2 = 1/2 = c$: $\Theta(\sqrt n\log n)$. (c) $e = 1 < 2$: $\Theta(n^2)$. (d) $e = 0 < 1$: $\Theta(n)$ (the work $n + n/2 + n/4 + \dots \le 2n$). (e) $e = \log_4 16 = 2 = c$: $\Theta(n^2\log n)$.
</details>

<details><summary>CPX.6</summary>

$T(n) = T(n-1) + n$ gives $T(n) = n(n+1)/2 = \Theta(n^2)$ (it's insertion sort's worst case). $T(n) = 2T(n-1) + 1$ gives $T(n) = 2^n - 1$ (check: $2(2^{n-1} - 1) + 1 = 2^n - 1$); this is the Towers of Hanoi.
The master theorem needs subproblems of size $n/b$, a constant fraction. Here the size only drops by 1, so the tree has depth $n$, not $\log n$.
</details>

<details><summary>CPX.7</summary>

With $n = 2^m$, $\sqrt n = 2^{m/2}$ and $\log n = m$, so $S(m) = 2S(m/2) + m$. That is merge sort's recurrence: $S(m) = \Theta(m\log m)$. So $T(n) = \Theta(\log n\cdot\log\log n)$.
</details>

<details><summary>CPX.8</summary>

You now do $2f(N)$ work in an hour, so the new size $N'$ solves $f(N') = 2f(N)$.
$n$: $N' = 2N$. $n^2$: $N' = \sqrt2 N \approx 1.41N$. $n^3$: $N' = 2^{1/3}N \approx 1.26N$. $2^n$: $N' = N + 1$. $n\log n$: slightly less than $2N$ (since $2N\log 2N = 2N\log N + 2N$, the answer is about $2N(1 - 1/\log N)$).
This is the practical meaning of "exponential doesn't scale": hardware progress barely helps.
</details>

<details><summary>CPX.9</summary>

Take logarithms (base 2), since $\log$ is increasing and $f = o(g)$ follows from $\log g - \log f \to \infty$:
$\log(\sqrt2)^{\log n} = \tfrac12\log n$; $\log n^{10} = 10\log n$; $\log 2^{\sqrt n} = \sqrt n$; $\log n^{\log n} = (\log n)^2$; $\log(\log n)^n = n\log\log n$.
Order of the logs: $\tfrac12\log n < 10\log n \ll (\log n)^2 \ll \sqrt n \ll n\log\log n$, and each difference tends to infinity. So
$$(\sqrt2)^{\log n} = \sqrt n \ll n^{10} \ll n^{\log n} \ll 2^{\sqrt n} \ll (\log n)^n.$$
Careful: a difference of logs tending to a constant would only give $\Theta$, so check that the differences diverge. Here they do.
</details>

<details><summary>CPX.10</summary>

With $n = 2^m$, level $i$ has $2^i$ subproblems of size $2^{m-i}$, each costing $2^{m-i}/(m-i)$, so the level costs $n/(m-i)$. Summing over $i = 0, \dots, m-1$: $n\sum_{j=1}^m 1/j = nH_m = \Theta(n\log m) = \Theta(n\log\log n)$. The leaves add $n$.
$f(n) = n/\log n$ is not $\Theta(n^c)$ for any $c$: it is $o(n)$ but $\omega(n^{1-\varepsilon})$ for every $\varepsilon > 0$, so it falls in the gap between case 1 and case 2 of even the general master theorem.
</details>

<details><summary>CPX.11</summary>

Transitivity: $f \le c_1g$ for $n \ge n_1$ and $g \le c_2h$ for $n \ge n_2$, so $f \le c_1c_2h$ for $n \ge \max(n_1, n_2)$.
Sums: $f_1 \le c_1g$, $f_2 \le c_2g$ eventually, so $f_1 + f_2 \le (c_1 + c_2)g$.
Max: $\tfrac12(f + g) \le \max(f, g) \le f + g$ pointwise, since the max is at least the average and at most the sum of non-negative numbers. So $\max(f, g) = \Theta(f + g)$ with constants $\tfrac12$ and $1$.
</details>

<details><summary>CPX.12</summary>

$f(n) = (2 + (-1)^n)n$, $g(n) = n$: $n \le f \le 3n$, so $f = \Theta(g)$, but $f/g$ alternates between 1 and 3.
For incomparable functions take $f(n) = n$ and $g(n) = n^{1 + (-1)^n}$, which is $1$ for odd $n$ and $n^2$ for even $n$. Then $f/g = n$ on odd $n$ (unbounded, so $f \ne O(g)$) and $g/f = n$ on even $n$ (so $g \ne O(f)$). Big-O is not a total order.
</details>

<details><summary>CPX.13</summary>

Values: $T(1) = 1$, $T(2) = 3$, $T(3) = T(1) + T(2) + 1 = 5$, $T(4) = 7$. Guess $T(n) = 2n - 1$.
Proof by strong induction: true for $n = 1$. For $n \ge 2$, both $\lfloor n/2\rfloor$ and $\lceil n/2\rceil$ are smaller than $n$ and at least 1, so by hypothesis $T(n) = (2\lfloor n/2\rfloor - 1) + (2\lceil n/2\rceil - 1) + 1 = 2(\lfloor n/2\rfloor + \lceil n/2\rceil) - 1 = 2n - 1$.
Interpretation: a binary tree with $n$ leaves in which every internal node has two children has $n - 1$ internal nodes.
</details>

<details><summary>CPX.14</summary>

```python
import time, random, numpy as np
def slope(f, ns, reps=3):
    ts = []
    for n in ns:
        x = [random.random() for _ in range(n)]
        t = time.perf_counter()
        for _ in range(reps): f(x)
        ts.append((time.perf_counter() - t) / reps)
    return np.polyfit(np.log(ns), np.log(ts), 1)[0]
print(slope(sorted, [2**k for k in range(12, 23, 2)]))   # about 1.05 to 1.15
```
For CPX.3's triple loop use $n = 40, 80, 160, 320$ and the slope comes out near 3.
`sorted` is $\Theta(n\log n)$, and on a log-log plot $\log(n\log n) = \log n + \log\log n$ has local slope $1 + 1/\ln n$, which is about $1.07$ at $n = 2^{20}$. Cache effects for large lists push it up a little more. A measured slope is a local derivative, not an asymptotic exponent.
</details>
