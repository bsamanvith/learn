# Exercises ARR: Arrays, linked lists, stacks and queues

🟢 warm-up · 🟡 core · 🔴 stretch · 🟣 proof · 🔁 callback · 💻 code. Solutions at the bottom.

---

### ARR.1 🟢 Addresses
An array of 4-byte integers starts at address 1000. Where is item 25? A 2-D array of $3\times 5$ doubles (8 bytes each) is stored row by row from address 0. Where is item $[2][3]$?

### ARR.2 🟢 Count the copies
A dynamic array starts at capacity 4 and doubles. How many item copies do 100 appends cause, and what is the final capacity?

### ARR.3 🟢 Trace the stack
Run the bracket matcher on `[ ( { } ) ] )`. At which symbol does it fail, and why?

### ARR.4 🟡 Reverse a list in place
Write an iterative function that reverses a singly linked list using $O(1)$ extra memory, and state the loop invariant.

### ARR.5 🟡 Queue from two stacks
Implement a queue with two stacks as described in the text. Show that any sequence of $n$ operations does at most $3n$ stack pushes and pops in total. Find a sequence where one dequeue costs $\Theta(n)$.

### ARR.6 🟡 The middle in one pass
Find the middle node of a singly linked list in one pass and $O(1)$ memory. What does your method return for even lengths?

### ARR.7 🟡 Evaluate postfix
Evaluate `3 4 + 2 * 7 -` with a stack. Then explain why postfix notation needs no parentheses.

### ARR.8 🟡 The sliding window maximum
Given an array and a window size $k$, output the maximum of every window of $k$ consecutive items in $O(n)$ total time. (Hint: a deque of indices whose values are decreasing.)

### ARR.9 🔴 Shrinking safely
A dynamic array doubles when full and halves when it becomes one quarter full. Show that alternating push and pop can't make it resize more than once every $\Omega(n)$ operations, where $n$ is the size at the last resize. Then show that halving at one half full allows $\Theta(n)$ resizes in $\Theta(n)$ operations.

### ARR.10 🔴 Intersecting lists
Two singly linked lists may merge at some node and share their tail. Find the first shared node in $O(m + n)$ time and $O(1)$ memory.

### ARR.11 🟣 Stack-sortable permutations
A permutation of $1..n$ arrives one item at a time; you may push items onto a single stack and pop them to the output. Prove that the output can be $1, 2, \dots, n$ if and only if the input has no three positions $i < j < k$ with $a_k < a_i < a_j$ (the pattern 2-3-1).

### ARR.12 🟣 Floyd's bound is tight
Show that for every $\mu \ge 0$ and $\lambda \ge 1$ there is a sequence where the tortoise and hare first meet at round $\lambda\lceil\mu/\lambda\rceil$ (or $\lambda$ if $\mu = 0$), and that this is never more than $\mu + \lambda$.

### ARR.13 🔁 Binary search on a linked list?
(Callback to sorting and searching.) Does binary search on a sorted *linked* list run in $O(\log n)$ time? How many comparisons and how many pointer hops does it use?

### ARR.14 💻 Find the growth factor
Using `sys.getsizeof`, record CPython's list capacity after each append up to 10,000 items. Estimate the growth factor from successive capacities, and check that the total number of copied items stays below a constant times $n$.

---

## Solutions

<details><summary>ARR.1</summary>

$1000 + 25\cdot4 = 1100$. Row-major: item $[i][j]$ is at $(5i + j)\cdot8$, so $[2][3]$ is at $(10 + 3)\cdot 8 = 104$. Iterating along rows visits consecutive addresses; iterating down columns jumps 40 bytes each step, which is why loop order matters for speed.
</details>

<details><summary>ARR.2</summary>

Resizes when full at sizes 4, 8, 16, 32, 64: copies $4 + 8 + 16 + 32 + 64 = 124$. Final capacity 128. Total work $100 + 124 = 224 < 3\cdot100$.
</details>

<details><summary>ARR.3</summary>

Stack: `[`, `[(`, `[({`, `[(` , `[`, empty. Then `)` tries to pop an empty stack: fail at the last symbol. The prefix `[({})]` was balanced; the final closer has no opener.
</details>

<details><summary>ARR.4</summary>

```python
def reverse(head):
    prev = None
    while head:                      # invariant: prev is the reversed list of the nodes already seen,
        nxt = head.next              # and head is the rest of the original list, in original order
        head.next = prev
        prev, head = head, nxt
    return prev
```
The invariant holds initially (nothing seen) and each step moves one node from the front of the remainder to the front of the reversed part. At exit the remainder is empty, so `prev` is the whole list reversed. Three pointers, $O(1)$ memory, $O(n)$ time.
</details>

<details><summary>ARR.5</summary>

Follow one item. It is pushed onto `inbox` once (its enqueue), popped from `inbox` at most once and pushed onto `outbox` at most once (during a transfer), and popped from `outbox` at most once (its dequeue). So each item causes at most 4 stack operations, and $n$ queue operations involve at most $n$ items: at most $4n$ stack operations, of which at most $n$ are the enqueues' own pushes, so at most $3n$ pushes and pops beyond them. Amortised $O(1)$ per queue operation.
Expensive case: enqueue $n - 1$ items, then dequeue once: it moves all $n - 1$ items, $\Theta(n)$. The next $n - 2$ dequeues are $O(1)$ each.
</details>

<details><summary>ARR.6</summary>

Tortoise and hare again: move `slow` one step and `fast` two until `fast` or `fast.next` is null. Then `slow` is at position $\lfloor n/2\rfloor$ (0-based), which for even $n$ is the second of the two middle nodes. Starting `fast` at `head.next` instead gives the first.
</details>

<details><summary>ARR.7</summary>

Push 3, push 4; `+` pops 4 and 3, pushes 7; push 2; `*` pops 2 and 7, pushes 14; push 7; `-` pops 7 and 14, pushes $14 - 7 = 7$. Result 7.
In postfix each operator applies to the two most recent values, so the order of operations is fixed by the order of symbols. There is exactly one way to parse it, so no parentheses or precedence rules are needed.
</details>

<details><summary>ARR.8</summary>

Keep a deque of indices, front to back, whose values are strictly decreasing. For each new index $i$: pop from the back every index whose value is $\le a[i]$ (they can never be a maximum again while $i$ is in the window), push $i$; pop from the front if it is $\le i - k$ (left the window). The front is the current window's maximum.
Each index is pushed once and popped at most once, so the total time is $O(n)$ even though one step can pop many: an amortised argument.
</details>

<details><summary>ARR.9</summary>

After any resize the array is exactly half full: size $n$, capacity $2n$ (after doubling from $n$ full) or size $n$, capacity $2n$ (after halving from capacity $4n$ at size $n$). The next resize is either a doubling at size $2n$ or a halving at size $n/2$, so at least $n/2$ operations must happen first. Each resize costs $O(n)$ copies, which are paid for by those $\ge n/2$ operations: amortised $O(1)$.
With halving as soon as the table is less than half full: fill to capacity $C$, then repeat *push, pop, pop, push*. The first push doubles to $2C$ (copy $C$); the second pop leaves $C - 1$ items in $2C$ slots and halves (copy $C - 1$); the two pushes refill to $C$ and the next push doubles again. Two copies of about $C$ items every four operations, so $\Theta(n)$ operations cost $\Theta(n^2)$.
</details>

<details><summary>ARR.10</summary>

Let $A$ have a private prefix of length $a$, $B$ one of length $b$, and the shared tail length $c$ (possibly 0). Walk pointer $p$ along $A$ and then continue along $B$; walk $q$ along $B$ and then along $A$, one step each per round. After $a + c + b$ steps, $p$ has done $A$ ($a + c$) and the private part of $B$ ($b$), so it stands on the first shared node; $q$ has done $b + c + a$ steps and stands on the same node. Before that they can't meet on a shared node, because each is still behind it. If $c = 0$, both reach null together after $a + b$ steps. Time $O(m + n)$, memory $O(1)$. (Alternatively: compute both lengths, advance the longer list's pointer by the difference, then walk both in step until they coincide.)
</details>

<details><summary>ARR.11</summary>

(⇒) Suppose $i < j < k$ with $a_k < a_i < a_j$. When $a_i$ arrives, the smaller $a_k$ hasn't, so $a_i$ can't be output yet and must be pushed. When $a_j$ arrives, $a_i$ is still waiting for $a_k$, so $a_j$ can't be output (it must come after $a_i$) and is pushed above $a_i$. Now $a_j$ sits above $a_i$ but must leave after it: impossible.
(⇐) Use the greedy strategy: push each arriving item, then pop to the output while the top of the stack is the next value wanted. Suppose it gets stuck: all input is read and the stack's top is not the wanted value $w$. Every value below $w$ has been output and $w$ has arrived, so $w$ is in the stack, not on top. Let $z$ be the item directly above $w$. Then $z > w$ (smaller values are all output) and $z$ arrived after $w$. When $z$ was pushed, $w$ was on top and was not popped, so some value $v < w$ had not yet been output. That $v$ was not below $w$ in the stack (it was output later, while $w$ was never popped), so it had not yet arrived: $v$ arrives after $z$. The arrival order $w, z, v$ with $v < w < z$ is a 2-3-1 pattern. So with no 2-3-1 pattern the greedy never gets stuck. These permutations are counted by the Catalan numbers (Knuth vol. 1, §2.2.1).
</details>

<details><summary>ARR.12</summary>

From the text's proof, the meeting round is the smallest $t \ge \max(\mu, 1)$ with $\lambda \mid t$, i.e. $\lambda\lceil\mu/\lambda\rceil$ (or $\lambda$ when $\mu = 0$). Every $\mu, \lambda$ are realised by the sequence $0, 1, \dots, \mu + \lambda - 1$ with the last node pointing back to node $\mu$. Since $\lambda\lceil\mu/\lambda\rceil < \mu + \lambda$, the meeting happens within $\mu + \lambda$ rounds, and for $\mu = 1$, $\lambda$ large it takes $\lambda$ rounds, so the bound is tight up to 1.
</details>

<details><summary>ARR.13</summary>

It uses $O(\log n)$ comparisons, but reaching each middle element means walking pointers. The first probe walks $n/2$ nodes, the next $n/4$, and so on: $\Theta(n)$ pointer hops in total. So the running time is $\Theta(n)$, no better than a linear scan, which would also need only $O(n)$ comparisons. Fast search needs random access (an array) or a structure built for it (a balanced search tree or a skip list).
</details>

<details><summary>ARR.14</summary>

```python
import sys
caps, last = [], None
lst = []
for i in range(10000):
    lst.append(i)
    c = (sys.getsizeof(lst) - sys.getsizeof([])) // 8
    if c != last: caps.append(c); last = c
print(caps[-5:], [caps[i+1] / caps[i] for i in range(len(caps) - 5, len(caps) - 1)])
```
The ratios approach about 1.125 (CPython grows by $n/8$ plus a small constant). With factor $r = 1.125$ Theorem 1 gives a total under $n(1 + r/(r-1)) = 10n$; counting copies (sum of capacities at the resizes) gives about $8.3n$ at $n = 10{,}000$, inside the bound. A small factor trades more copying for less wasted memory.
</details>
