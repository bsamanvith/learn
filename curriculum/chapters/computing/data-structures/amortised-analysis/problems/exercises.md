# Exercises AMO: Amortised analysis

🟢 warm-up · 🟡 core · 🔴 stretch · 🟣 proof · 🔁 callback · 💻 code. Solutions at the bottom.

---

### AMO.1 🟢 Count to 100
How many bit flips do 100 increments of a binary counter from 0 cost in total? Check with $2n - s(n)$.

### AMO.2 🟢 Spot the amortised cost
With $\Phi$ = stack size, what is the amortised cost of `push`, `pop` and `multipop(k)` on a stack of size $s$?

### AMO.3 🟢 Prices for a tripling array
A dynamic array triples its capacity when full. What accounting fee per append is enough? Explain where each part of the fee goes.

### AMO.4 🟡 A counter with reset
Add `reset` (set all bits to 0) to the binary counter. Show that any sequence of $n$ increments and resets costs $O(n)$ if reset costs the number of 1 bits it clears. (Hint: the same potential.)

### AMO.5 🟡 Every 2^k-th operation is expensive
Operation $i$ costs $i$ if $i$ is a power of 2 and 1 otherwise. Find the amortised cost per operation by aggregate analysis.

### AMO.6 🟡 Potential for the two-stack queue
For the queue built from two stacks, find a potential that makes `enqueue` cost 3 amortised and `dequeue` cost 1 amortised (counting each stack push or pop as 1).

### AMO.7 🟡 Increment by more
A counter supports `add(2^j)`, which adds $2^j$ (flipping bits from position $j$ upwards with carries). Is it still $O(1)$ amortised with $\Phi$ = number of 1 bits?

### AMO.8 🟡 The half rule fails
Write out the costs of 8 operations of the *push, pop, pop, push* pattern for a table that doubles when full and halves as soon as it is below half full, starting full at capacity 16.

### AMO.9 🔴 Make an array shrink-proof with a different factor
A table grows by $\times2$ when full and shrinks by $\times\tfrac12$ when the load falls below $\beta$. For which $\beta$ are all operations $O(1)$ amortised? Find the amortised constant as a function of $\beta$.

### AMO.10 🔴 A ternary counter
A base-3 counter increments its last digit, carrying when a digit would reach 3. Cost = number of digits changed. Show the amortised cost is less than $3/2$, and find the exact total for $n = 3^k - 1$ increments.

### AMO.11 🟣 Accounting equals potential
Show that any valid accounting-method argument can be turned into a potential-method argument with the same amortised costs, and vice versa when $\Phi(D_0) = 0$ and $\Phi \ge 0$.

### AMO.12 🟣 A lower bound on amortised cost
Show that with increments and decrements on a $k$-bit counter, some sequence of $n$ operations costs $\Omega(nk)$, so no potential can give $o(k)$ amortised cost.

### AMO.13 🔁 Back to dynamic arrays
(Callback to arrays and lists.) Theorem 1 there bounded total work by $n(1 + r/(r-1))$. Derive the same bound with the potential $\Phi = \frac{r}{r-1}\,(n - C/r)$ for $n \ge C/r$, and check it is non-negative right after each resize.

### AMO.14 💻 Find the worst sequence
Write a program that searches all push/pop sequences of length 16 on the quarter-rule table (starting empty, capacity 1) for the one with the largest total cost. Compare its total with $3\cdot16$.

---

## Solutions

<details><summary>AMO.1</summary>

$\sum_i\lfloor100/2^i\rfloor = 100 + 50 + 25 + 12 + 6 + 3 + 1 = 197$. And $100 = 1100100_2$ has three 1s: $200 - 3 = 197$.
</details>

<details><summary>AMO.2</summary>

Push: $1 + 1 = 2$. Pop: $1 - 1 = 0$ (if the stack is non-empty). Multipop: actual $\min(k, s)$, $\Delta\Phi = -\min(k, s)$, amortised 0.
</details>

<details><summary>AMO.3</summary>

When tripling from capacity $C$, the items copied are the $C$ items present. Since the last resize (from $C/3$), only $2C/3$ new appends have happened, and they must pay for copying all $C$: $3/2$ each. So a fee of $1 + 3/2 = 2.5$ suffices: 1 for the write, 1.5 toward the next copy. This matches $1 + r/(r-1) = 1 + 3/2$.
</details>

<details><summary>AMO.4</summary>

Use $\Phi$ = number of 1 bits. Increment is 2 amortised as before. Reset clears $b$ ones at cost $b$ and $\Delta\Phi = -b$, so amortised 0. Total $\le 2n$. (If reset cost $k$ however many bits were set, $n$ resets would cost $nk$: the cost model matters.)
</details>

<details><summary>AMO.5</summary>

Among operations $1..n$, the powers of 2 cost $1 + 2 + 4 + \dots + 2^{\lfloor\log_2 n\rfloor} < 2n$, and the rest cost at most $n$. Total $< 3n$, amortised less than 3 per operation.
</details>

<details><summary>AMO.6</summary>

Let $\Phi = 2\cdot|\text{inbox}|$. Enqueue: 1 push, $\Delta\Phi = 2$, amortised 3. Dequeue without transfer: 1 pop, $\Delta\Phi = 0$, amortised 1. Dequeue with transfer of $m$ items: $2m$ moves plus 1 pop, $\Delta\Phi = -2m$, amortised 1.
</details>

<details><summary>AMO.7</summary>

Yes. `add(2^j)` clears a run of $t$ ones starting at position $j$ and sets one bit: actual $t + 1$, $\Delta\Phi = 1 - t$, amortised 2. Bits below $j$ are untouched. Overflow off the top only lowers $\Phi$.
</details>

<details><summary>AMO.8</summary>

Start: 16 items, capacity 16. Push: resize to 32, cost $16 + 1 = 17$. Pop: 16 items in 32, cost 1 (not below half). Pop: 15 in 32, below half, shrink to 16, cost $1 + 15 = 16$. Push: 16 in 16, cost 1. Then the pattern repeats: 17, 1, 16, 1. Eight operations cost $2(17 + 1 + 16 + 1) = 70$, about 9 per operation, and the per-operation cost grows with the table size.
</details>

<details><summary>AMO.9</summary>

Any $\beta < 1/2$ works. Right after a resize the table is half full. The next resize needs either $C/2$ pushes (to fill) or about $(1/2 - \beta)C$ pops (to drop below $\beta$). The resize copies at most $C$ items, spread over at least $\min(1/2, 1/2 - \beta)\,C = (1/2 - \beta)C$ operations, so each operation pays at most $1/(1/2 - \beta) = 2/(1 - 2\beta)$ for copying. Amortised cost $1 + 2/(1 - 2\beta)$: at $\beta = 1/4$ that's 5 by this crude count (Theorem 2's potential gets 3). As $\beta \to 1/2$ the bound blows up, matching AMO.8.
</details>

<details><summary>AMO.10</summary>

Digit $i$ changes whenever the count passes a multiple of $3^i$: $\lfloor n/3^i\rfloor$ times. Total $\sum_i\lfloor n/3^i\rfloor < n\sum_i 3^{-i} = 3n/2$. For $n = 3^k - 1$: $\sum_{i=0}^{k-1}\lfloor(3^k - 1)/3^i\rfloor = \sum_{i=0}^{k-1}(3^{k-i} - 1) = (3^{k+1} - 3)/2 - k$. Potential version: $\Phi = \tfrac12\cdot$(sum of digits) gives amortised $\le 3/2$.
</details>

<details><summary>AMO.11</summary>

Accounting to potential: let $\Phi(D_i)$ be the total credit stored after operation $i$. Then $\Phi(D_i) - \Phi(D_{i-1}) = \hat c_i - c_i$, which is the potential-method definition, $\Phi(D_0) = 0$, and $\Phi \ge 0$ because credit never goes negative.
Potential to accounting: charge fee $\hat c_i$ and think of $\Phi(D_i)$ as the bank balance. The balance after $i$ operations is $\sum_{j\le i}(\hat c_j - c_j) = \Phi(D_i) - \Phi(D_0) = \Phi(D_i) \ge 0$. The two methods are the same idea with different bookkeeping; the potential version needs no decision about where each coin sits.
</details>

<details><summary>AMO.12</summary>

Start at 0, increment $2^{k-1} - 1$ times to reach $011\dots1$ (cost $O(2^k)$, a fixed constant for fixed $k$; or start the analysis from that state). Then alternate increment ($011\dots1 \to 100\dots0$, $k$ flips) and decrement (back, $k$ flips). Each of the next $n$ operations costs $k$, so the total is $\Omega(nk)$. Any valid potential would bound this by $n\cdot a + \Phi_{\text{start}}$, forcing $a = \Omega(k)$.
</details>

<details><summary>AMO.13</summary>

Let $\Phi = \frac{r}{r-1}(n - C/r)$. Right after a resize to capacity $C$ we have $n \approx C/r + 1$, so $\Phi \approx \frac{r}{r-1} \ge 0$, and $\Phi$ grows until the next resize. A cheap append: $c = 1$, $\Delta\Phi = \frac{r}{r-1}$, amortised $1 + \frac{r}{r-1}$. An append at fullness ($n = C$): $c = C + 1$; before, $\Phi = \frac{r}{r-1}(C - C/r) = C$; after (capacity $rC$, size $C + 1$), $\Phi = \frac{r}{r-1}(C + 1 - C) = \frac{r}{r-1}$. Amortised $C + 1 + \frac{r}{r-1} - C = 1 + \frac{r}{r-1}$. Same constant as Theorem 1.
</details>

<details><summary>AMO.14</summary>

```python
from itertools import product
def cost(ops):
    n, C, t = 0, 1, 0
    for o in ops:
        if o:                       # push
            c = 1
            if n == C: c += n; C *= 2
            n += 1
        else:
            if n == 0: continue
            n -= 1; c = 1
            if C > 1 and 0 < n < C / 4: C //= 2; c += n
        t += c
    return t
best = max(product([1, 0], repeat=16), key=cost)
print(best, cost(best))
```
The search finds 34, for nine pushes, six pops and one push: the pushes cost $9 + (1 + 2 + 4 + 8) = 24$, the pops include one shrink from 16 to 8 slots (copying 3 items), and the total is well under $3\cdot16 = 48$. Short sequences can't build up enough potential for repeated resizes; the bound 3 per push is approached only by long runs of pushes ending just after a resize.
</details>
