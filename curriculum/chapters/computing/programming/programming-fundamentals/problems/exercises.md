# Exercises PRG: Programming fundamentals

🟢 warm-up · 🟡 core · 🔴 stretch · 🟣 proof · 🔁 callback · 💻 code. Solutions at the bottom.

---

### PRG.1 🟢 Predict the output
```python
a = [1, 2]; b = a; a = a + [3]; b.append(4)
print(a, b)
```
Then change `a = a + [3]` to `a += [3]` and predict again.

### PRG.2 🟢 Truthiness
Evaluate: `[] or [0]`, `"" and 1/0`, `None or 0 or "x"`, `not []`, `bool("False")`.

### PRG.3 🟢 Scope
What does this print, and why?
```python
x = "global"
def f():
    print(x)
    x = "local"
f()
```

### PRG.4 🟢 Count the calls
How many calls does `fact(n)` (recursive, base case `n <= 1`) make, and how deep is its stack? Same questions for `fib(6)`.

### PRG.5 🟡 Invariants for a loop
Give an invariant and a decreasing measure that prove this function returns $\sum_{i<n} a_i$:
```python
def total(a):
    s, i = 0, 0
    while i < len(a):
        s += a[i]; i += 1
    return s
```

### PRG.6 🟡 Integer square root
Write `isqrt(n)` for $n \ge 0$ with a `while` loop that maintains $lo^2 \le n < hi^2$, halving the gap each iteration. Prove it correct and give its iteration count.

### PRG.7 🟡 The grid bug
Explain why `grid = [[0] * 3] * 3; grid[1][1] = 5` puts a 5 in every row, draw the objects and names, and fix it.

### PRG.8 🟡 Closures that count
Write `make_counter()` returning a function that returns 1, 2, 3, … on successive calls, using `nonlocal`. Why is `nonlocal` needed?

### PRG.9 🟡 Tower of Hanoi
Write the recursive solution moving $n$ discs from peg A to C. Prove by induction that it makes $2^n - 1$ moves, and that no solution makes fewer.

### PRG.10 🔴 Recursion to iteration
Rewrite `fib` iteratively in $O(n)$ time and $O(1)$ space, and state its loop invariant. Then explain how an explicit stack lets you convert *any* recursive function into a loop.

### PRG.11 🟣 Lamé's bound, sharpened
Using Theorem 3, show that Euclid's algorithm on $a > b \ge 1$ makes at most $\lfloor\log_\varphi b\rfloor + 1$ iterations, using $F_{k+1} \ge \varphi^{k-1}$.

### PRG.12 🟣 Ackermann terminates
$A(0, n) = n + 1$, $A(m + 1, 0) = A(m, 1)$, $A(m + 1, n + 1) = A(m, A(m + 1, n))$. Prove that this recursion terminates on all $m, n \ge 0$, by induction on the pair $(m, n)$ in lexicographic order.

### PRG.13 🔁 Binary search, proved
(Callback to sorting and search.) State the invariant of the half-open binary search loop `while lo < hi: mid = (lo + hi) // 2; if a[mid] < x: lo = mid + 1 else: hi = mid`, and use Theorem 1 to prove it returns the first index $i$ with `a[i] >= x`.

### PRG.14 💻 Measure the call tree
Instrument naive `fib` and memoised `fib` to count calls and record the maximum stack depth (pass the depth as a parameter). Tabulate $n = 5, 10, 20, 25$ and check the formulas from the text.

---

## Solutions

<details><summary>PRG.1</summary>

`a = a + [3]` builds a *new* list and rebinds `a`; `b` still names the old one. So `a = [1, 2, 3]`, `b = [1, 2, 4]`. With `a += [3]`, lists implement `+=` as in-place `extend`, so the shared list becomes `[1, 2, 3]`, then `b.append(4)` gives `[1, 2, 3, 4]` for both. `+=` rebinds for immutable types and mutates for mutable ones: one more reason to know which you have.
</details>

<details><summary>PRG.2</summary>

`[0]` (empty list is falsy; `[0]` is a non-empty list, truthy). `""` (falsy left operand; `1/0` never runs). `"x"`. `True`. `True` (any non-empty string is truthy).
</details>

<details><summary>PRG.3</summary>

`UnboundLocalError`. Because `x` is assigned in `f`, it is local to all of `f`, including the `print` line, which runs before the local `x` is bound. The global is never consulted.
</details>

<details><summary>PRG.4</summary>

`fact(n)`: $n$ calls for $n \ge 1$ (`fact(n)`, …, `fact(1)`), stack depth $n$. `fib(6)`: $2F_7 - 1 = 25$ calls, depth 6.
</details>

<details><summary>PRG.5</summary>

Invariant: $0 \le i \le n$ and $s = \sum_{j<i} a_j$. Initially $i = 0$, $s = 0$ (the empty sum). If it holds and $i < n$, after the body $s = \sum_{j<i}a_j + a_i = \sum_{j<i+1}a_j$ with the new $i$. Measure $n - i \ge 0$ decreases by 1. On exit $i = n$, so $s = \sum_{j<n}a_j$.
</details>

<details><summary>PRG.6</summary>

```python
def isqrt(n):
    lo, hi = 0, n + 1          # 0² ≤ n < (n+1)²
    while hi - lo > 1:
        mid = (lo + hi) // 2
        if mid * mid <= n: lo = mid
        else: hi = mid
    return lo
```
Invariant: $lo^2 \le n < hi^2$ and $lo < hi$. Each branch keeps it (by the test), and $mid$ is strictly between $lo$ and $hi$ when $hi - lo > 1$, so $hi - lo$ strictly decreases. On exit $hi = lo + 1$, so $lo^2 \le n < (lo + 1)^2$: $lo = \lfloor\sqrt n\rfloor$. The gap starts at $n + 1$ and at least halves (rounding up) each time, so there are about $\lceil\log_2(n + 1)\rceil$ iterations.
</details>

<details><summary>PRG.7</summary>

`[0] * 3` builds one row list. `[row] * 3` builds an outer list holding three references to that one row. All three names `grid[0]`, `grid[1]`, `grid[2]` are bound to the same object, so writing through one shows in all. Fix: `grid = [[0] * 3 for _ in range(3)]`, which evaluates `[0] * 3` three times and makes three rows.
</details>

<details><summary>PRG.8</summary>

```python
def make_counter():
    n = 0
    def tick():
        nonlocal n
        n += 1
        return n
    return tick
```
`n += 1` assigns to `n`, which would make `n` local to `tick` and fail with `UnboundLocalError` on the read. `nonlocal n` says the name refers to the enclosing function's variable, which the closure keeps alive after `make_counter` returns.
</details>

<details><summary>PRG.9</summary>

```python
def hanoi(n, a, b, c):          # move n discs from a to c using b
    if n == 0: return
    hanoi(n - 1, a, c, b); print(a, "->", c); hanoi(n - 1, b, a, c)
```
Moves: $M(0) = 0$, $M(n) = 2M(n - 1) + 1$, so $M(n) + 1 = 2(M(n-1) + 1)$ and $M(n) = 2^n - 1$. Lower bound: the largest disc must move at least once; when it first moves, the other $n - 1$ discs are all on the third peg, which took at least $L(n-1)$ moves; after its last move they must all be moved on top of it, at least $L(n-1)$ more. So $L(n) \ge 2L(n-1) + 1$, $L(0) = 0$, giving $L(n) \ge 2^n - 1$.
</details>

<details><summary>PRG.10</summary>

```python
def fib(n):
    a, b = 0, 1
    for _ in range(n): a, b = b, a + b
    return a
```
Invariant: after $k$ iterations, $a = F_k$, $b = F_{k+1}$. Exit at $k = n$ returns $F_n$.
General conversion: keep a list of pending frames, each holding the local variables and a "where to resume" marker. A call pushes a frame; a return pops one and hands the value to the frame below. The loop runs while the list is non-empty. That is exactly what the language runtime does with its call stack, so it always works, and it removes the recursion limit (the list lives on the heap).
</details>

<details><summary>PRG.11</summary>

If there are $k$ iterations, $b \ge F_{k+1} \ge \varphi^{k-1}$ (by induction: $F_2 = 1 = \varphi^0$, $F_3 = 2 \ge \varphi$, and $F_{k+2} = F_{k+1} + F_k \ge \varphi^{k-1} + \varphi^{k-2} = \varphi^{k-2}(\varphi + 1) = \varphi^k$, since $\varphi^2 = \varphi + 1$). So $k - 1 \le \log_\varphi b$, $k \le \lfloor\log_\varphi b\rfloor + 1$. For $b = 6765 = F_{20}$: $\log_\varphi 6765 \approx 18.3$, bound 19, and $\gcd(F_{21}, F_{20})$ takes exactly 19.
</details>

<details><summary>PRG.12</summary>

Order pairs lexicographically: $(m', n') < (m, n)$ iff $m' < m$, or $m' = m$ and $n' < n$. This is a well-order on $\mathbb N^2$. Claim: $A(m, n)$ terminates for every pair. Suppose not, and take the least pair $(m, n)$ where it fails. $m = 0$ terminates directly. $(m + 1, 0)$ calls $A(m, 1)$, a smaller pair, which terminates. $(m + 1, n + 1)$ first calls $A(m + 1, n)$, smaller, which terminates with some value $v$, then $A(m, v)$, smaller since $m < m + 1$ whatever $v$ is. Every call made is on a smaller pair, so all terminate, a contradiction. (Termination is certain, but $A(4, 2) = 2^{65536} - 3$: knowing that a recursion stops says nothing about when.)
</details>

<details><summary>PRG.13</summary>

Invariant, for sorted `a` of length $n$: $0 \le lo \le hi \le n$, every index $< lo$ has `a[i] < x`, and every index $\ge hi$ has `a[i] >= x`. Initially $lo = 0$, $hi = n$: both claims are vacuous. If `a[mid] < x`, all indices $\le mid$ have values $< x$ (sorted), so $lo = mid + 1$ keeps the invariant; otherwise all indices $\ge mid$ have values $\ge x$, so $hi = mid$ keeps it. Measure $hi - lo$ strictly decreases since $lo \le mid < hi$. On exit $lo = hi$, and the invariant says $lo$ is the first index with `a[i] >= x` ($n$ if none).
</details>

<details><summary>PRG.14</summary>

```python
from functools import lru_cache
def fib(n, d, st):
    st["calls"] += 1; st["depth"] = max(st["depth"], d)
    return n if n <= 1 else fib(n - 1, d + 1, st) + fib(n - 2, d + 1, st)
def memo_fib(n):
    st = {"calls": 0, "depth": 0}; memo = {}
    def f(n, d):
        st["calls"] += 1; st["depth"] = max(st["depth"], d)
        if n not in memo: memo[n] = n if n <= 1 else f(n - 1, d + 1) + f(n - 2, d + 1)
        return memo[n]
    f(n, 1); return st
for n in (5, 10, 20, 25):
    st = {"calls": 0, "depth": 0}; fib(n, 1, st); print(n, st, memo_fib(n))
```
Naive: calls 15, 177, 21,891, 242,785 ($= 2F_{n+1} - 1$), depth $n$. Memoised: $2n - 1$ calls (each `f(k)` for $k \ge 2$ calls two children, the second of which is a cache hit), $n + 1$ distinct values computed, depth $n$.
</details>
