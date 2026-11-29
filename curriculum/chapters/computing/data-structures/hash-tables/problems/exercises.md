# Exercises HSH: Hash tables

🟢 warm-up · 🟡 core · 🔴 stretch · 🟣 proof · 🔁 callback · 💻 code. Solutions at the bottom.

---

### HSH.1 🟢 Insert by hand
Insert 10, 22, 31, 4, 15, 28, 17, 88, 59 into a table of 11 slots with $h(k) = k \bmod 11$, (a) with chaining, (b) with linear probing. Which slots are full, and how many probes does each insertion take in (b)?

### HSH.2 🟢 Load factor arithmetic
A chained table has 1,000 slots and 2,500 keys. What is the expected cost of an unsuccessful search? At what point would a table that keeps $\alpha \le 0.75$ have resized, and to what size?

### HSH.3 🟢 Why tombstones
Using HSH.1(b), delete 22 by emptying its slot, then search for 88. What goes wrong? Repeat with a tombstone.

### HSH.4 🟡 Not universal
Show that the family $\{h_a(k) = ak \bmod m : 0 \le a < m\}$ with $m = 2^r$ is not universal, by finding two keys that collide with probability $\ge 1/2$.

### HSH.5 🟡 Expected number of colliding pairs
With $n$ keys and a universal family, show that the expected number of pairs $\{x, y\}$ with $h(x) = h(y)$ is at most $\binom n2/m$. How large must $m$ be for the expected number of collisions to be below $1/2$, and what does Markov's inequality then give?

### HSH.6 🟡 Perfect hashing, two levels
(Fredman, Komlós and Szemerédi.) Use HSH.5 to design a static table for $n$ keys with $O(n)$ expected space and worst-case $O(1)$ lookups: hash into $n$ slots, then give slot $j$ with $n_j$ keys its own collision-free table of $n_j^2$ slots. Show $\mathbb E\sum_j n_j^2 < 2n$.

### HSH.7 🟡 Probe counts from the formulas
For uniform probing and linear probing, find the largest $\alpha$ at which an unsuccessful search costs at most 4 probes on average.

### HSH.8 🟡 String hashing
Two distinct strings of length $L$ over bytes, hashed as $\sum_i s_ix^i \bmod p$ with $x$ uniform in $\mathbb Z_p$, collide with probability at most $L/p$. Prove it, and say how large $p$ should be for a billion-string table.

### HSH.9 🔴 Expected maximum chain is not constant
With $n$ keys hashed truly randomly into $n$ slots, show that $\Pr[\text{some slot has} \ge k \text{ keys}] \le n\binom nk n^{-k} \le n/k!$, and conclude that the maximum is $O(\log n/\log\log n)$ with probability at least $1 - 1/n$.

### HSH.10 🔴 Count distinct elements with a hash
How can a single pass over a stream, keeping only the smallest hash value seen, estimate the number of distinct items? Why does a hash help where sampling items doesn't?

### HSH.11 🟣 Universality of the matrix family
Keys are $r$-bit vectors and $m = 2^t$. $h_A(x) = Ax$ over $\mathbb F_2$ with $A$ a uniformly random $t\times r$ bit matrix. Prove that this family is universal.

### HSH.12 🟣 Successful search cost
Prove Theorem 3's successful-search bound in detail, including why searching for a key repeats exactly the probes made when it was inserted (assuming no deletions).

### HSH.13 🔁 Hashing versus sorting
(Callback to sorting and searching.) Give an $O(n)$ expected-time algorithm for element distinctness with hashing, and explain why it doesn't contradict the $\Omega(n\log n)$ comparison bound.

### HSH.14 💻 Build and break
Implement a chained table with $h(k) = k \bmod m$ for $m = 2^{10}$. Generate 10,000 keys that all collide and time the inserts. Then switch to a random Carter–Wegman hash and time the same keys.

---

## Solutions

<details><summary>HSH.1</summary>

Home slots: $10 \to 10$, $22 \to 0$, $31 \to 9$, $4 \to 4$, $15 \to 4$, $28 \to 6$, $17 \to 6$, $88 \to 0$, $59 \to 4$.
(a) Chains: slot 0: 22, 88; slot 4: 4, 15, 59; slot 6: 28, 17; slots 9, 10: 31, 10.
(b) 10 → 10 (1 probe); 22 → 0 (1); 31 → 9 (1); 4 → 4 (1); 15: 4 full → 5 (2); 28 → 6 (1); 17: 6 full → 7 (2); 88: 0 full → 1 (2); 59: 4, 5, 6, 7 full → 8 (5). Full slots: 0, 1, 4, 5, 6, 7, 8, 9, 10. The cluster 4–10 together with 0–1 (wrapping) is the clustering effect in miniature.
</details>

<details><summary>HSH.2</summary>

$\alpha = 2.5$, so an unsuccessful search scans 2.5 keys on average. A table that doubles when $\alpha > 0.75$, starting at 1,000 slots, would have resized at the 751st key to 2,000 slots, and at the 1,501st to 4,000. With 2,500 keys in 4,000 slots, $\alpha = 0.625$.
</details>

<details><summary>HSH.3</summary>

Emptying slot 0 (22) means a search for 88 (home 0) finds slot 0 empty and stops: "not found", though 88 is in slot 1. With a tombstone in slot 0, the search skips it, checks slot 1 and finds 88. An insert may reuse the tombstone's slot.
</details>

<details><summary>HSH.4</summary>

Take $x = 0$ and $y = 2^{r-1}$. Then $ay \bmod 2^r = a2^{r-1} \bmod 2^r$, which is 0 whenever $a$ is even, so $h_a(x) = h_a(y) = 0$ for half of all $a$: collision probability $1/2 \gg 1/m$. Multiplying by $a$ modulo a power of 2 never moves information from high bits to low bits.
</details>

<details><summary>HSH.5</summary>

Let $X$ count colliding pairs: $X = \sum_{\{x,y\}}\mathbf 1[h(x) = h(y)]$, so $\mathbb E X \le \binom n2/m$. With $m \ge n^2$, $\mathbb E X < 1/2$, and by Markov $\Pr[X \ge 1] < 1/2$: a random $h$ is collision-free with probability over $1/2$, so a few tries find a perfect hash for a fixed set. The catch is $n^2$ space, which HSH.6 avoids.
</details>

<details><summary>HSH.6</summary>

$\sum_j n_j^2 = \sum_j n_j + 2\sum_j\binom{n_j}2 = n + 2X$, with $X$ the number of colliding pairs at the first level. With $m = n$, $\mathbb E X \le \binom n2/n = (n-1)/2$, so $\mathbb E\sum_j n_j^2 \le n + (n - 1) < 2n$. By Markov, $\sum n_j^2 < 4n$ with probability over $1/2$; retry the first level until it holds. Then each second-level table, of size $n_j^2$, is collision-free with probability over $1/2$ by HSH.5; retry each until it is. Total space $O(n)$, and a lookup is two hash evaluations and one comparison in the worst case.
</details>

<details><summary>HSH.7</summary>

Uniform: $1/(1 - \alpha) \le 4 \iff \alpha \le 3/4$. Linear: $\tfrac12(1 + 1/(1 - \alpha)^2) \le 4 \iff (1-\alpha)^2 \ge 1/7 \iff \alpha \le 1 - 1/\sqrt7 \approx 0.622$. Linear probing needs a noticeably emptier table for the same cost, which it repays with better cache behaviour.
</details>

<details><summary>HSH.8</summary>

If $s \ne t$, their hashes are equal iff $P(x) = \sum_i(s_i - t_i)x^i \equiv 0 \pmod p$. $P$ is a non-zero polynomial of degree at most $L$ over the field $\mathbb Z_p$, so it has at most $L$ roots, and a uniform $x$ is a root with probability at most $L/p$.
For $10^9$ strings of length 1,000, there are about $5\times10^{17}$ pairs; to keep the expected number of colliding pairs below 1 you need $p \gtrsim 5\times10^{20}$, about 70 bits. With $p = 2^{61} - 1$ (a fast Mersenne prime) expect a few hundred collisions, harmless for a table that compares keys on a hash match, but not for a fingerprint used as identity.
</details>

<details><summary>HSH.9</summary>

A fixed slot gets at least $k$ keys only if some $k$-subset of keys all land there: at most $\binom nk n^{-k} \le \frac{n^k}{k!}n^{-k} = 1/k!$. A union bound over the $n$ slots gives $\le n/k!$. Choose $k$ with $k! \ge n^2$: since $\ln k! \approx k\ln k - k$, $k = \lceil 3\ln n/\ln\ln n\rceil$ suffices for large $n$, giving probability at most $1/n$ that any slot reaches $k$. So the maximum chain is $O(\log n/\log\log n)$ with high probability, and that is also the order of the expected maximum.
</details>

<details><summary>HSH.10</summary>

Hash each item to a uniform value in $(0, 1)$. Repeated items hash to the same value, so the minimum over the stream is the minimum of $D$ independent uniforms, where $D$ is the number of *distinct* items; its expectation is $1/(D + 1)$. So $1/\min - 1$ estimates $D$ (with high variance; averaging over several hash functions, or keeping the $k$ smallest values, fixes that). Sampling items can't work: a sample sees frequent items many times and can't tell how many rare ones it missed. The hash collapses duplicates for free. This is the idea behind HyperLogLog, in <a href="/computing/data-structures/probabilistic-data-structures/">probabilistic data structures</a>.
</details>

<details><summary>HSH.11</summary>

For $x \ne y$, $h_A(x) = h_A(y) \iff A(x - y) = 0 \iff Az = 0$ with $z = x \oplus y \ne 0$. Pick a coordinate $i$ with $z_i = 1$. Then $Az = A_{:,i} + \sum_{j\ne i}z_jA_{:,j}$, and conditional on all columns except column $i$, column $A_{:,i}$ is uniform over $\mathbb F_2^t$, so $Az$ is uniform and equals 0 with probability exactly $2^{-t} = 1/m$.
</details>

<details><summary>HSH.12</summary>

With no deletions, a key $k$ inserted as the $(i+1)$-th key was placed at the first empty slot of its probe sequence at that time. Slots only ever go from empty to full, so the slots before it in its sequence are still full and its own slot still holds $k$: a later search follows the same sequence and stops at exactly the same place, making the same number of probes. That number is the cost of an unsuccessful search at load $i/m$, at most $m/(m - i)$ in expectation by the first part of Theorem 3. Averaging over $i = 0..n-1$ and bounding the harmonic sum $\sum_{k = m-n+1}^m 1/k$ by $\int_{m-n}^m dx/x = \ln\frac m{m-n}$ gives $\frac1\alpha\ln\frac1{1-\alpha}$.
</details>

<details><summary>HSH.13</summary>

Insert each item into a hash table with a universal hash; before inserting, search for it, and report "not distinct" if found. $n$ operations at $O(1)$ expected each: $O(n)$ expected. The comparison lower bound applies to algorithms that learn about items only through comparisons $a_i < a_j$. A hash function computes with the bits of each key, which is outside that model, and the bound is for worst-case deterministic cost, not expected cost over a random hash.
</details>

<details><summary>HSH.14</summary>

```python
import random, time
class Table:
    def __init__(self, m, h): self.m, self.h, self.s = m, h, [[] for _ in range(m)]
    def insert(self, k):
        b = self.s[self.h(k) % self.m]
        if k not in b: b.append(k)
m = 1024
keys = [i * m for i in range(10000)]              # all congruent to 0 mod 1024
p = (1 << 61) - 1; a, b = random.randrange(1, p), random.randrange(p)
for name, h in (("k mod m", lambda k: k), ("random", lambda k: (a * k + b) % p)):
    t = Table(m, h); t0 = time.perf_counter()
    for k in keys: t.insert(k)
    print(name, f"{time.perf_counter() - t0:.2f} s")
```
With $k \bmod m$ every key goes to slot 0 and each insert scans the whole chain: about $n^2/2 = 5\times10^7$ comparisons, roughly a second in Python. With the random hash, the same keys spread out and the inserts take milliseconds. The keys are adversarial only for the fixed function.
</details>
