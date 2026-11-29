# Arrays, linked lists, stacks and queues

The tour compared the two ways of laying out a sequence: one block of memory, or nodes joined by
pointers. This text states the operations each supports and proves their costs, including the
amortised bound for dynamic arrays and the lower bound showing that additive growth is quadratic.
It then builds stacks, queues and deques on top, proves the bracket-matching algorithm correct, and
ends with Floyd's cycle-finding algorithm, a classic piece of pointer reasoning.

## 1. Hook: a million items and one insert

`lst.append(x)` on a Python list of a million items takes tens of nanoseconds. `lst.insert(0, x)`
on the same list takes hundreds of microseconds, thousands of times longer. `collections.deque`
does `appendleft` as fast as `append`. Three sequences, the same contents, wildly different costs.
The difference is entirely in where the items sit in memory, and it is the subject of this chapter.

## 2. Intuition: addresses versus directions

An **array** is like a street with numbered houses of equal width: house $i$ is at
$\text{start} + i\cdot\text{width}$, and you can walk straight there. Adding a house in the middle
means moving every house after it.

A **linked list** is a treasure hunt: each note says where the next one is. Adding a note after the
one in your hand is trivial (rewrite two notes), but finding the 500th note means reading 499 notes
first.

The picture misleads in one way. It suggests the linked list's $O(1)$ insert makes it the better
choice for frequent inserts. But "insert in the middle" includes *finding* the middle, which is
$O(n)$ for both, and the array's $O(n)$ is a fast sequential `memmove` while the list's is a slow
pointer chase (§7, locality).

## 3. Definition: the structures and their costs

A **static array** of capacity $C$ is a block of $C\cdot s$ bytes for items of size $s$; item $i$
is at address $b + is$ (<Ref to="computing/programming/memory-and-c#pointers-and-arrays">pointer arithmetic</Ref>).

A **dynamic array** stores a static array `data` of capacity $C$ together with a size $n \le C$.
`append(x)`: if $n = C$, allocate capacity $rC$ (with $r > 1$; take $r = 2$ unless stated), copy the
$n$ items, free the old block; then write `data[n] = x` and increment $n$.

A **singly linked list** is a pointer `head` to a node, each node holding an item and a pointer
`next` (null at the end). A **doubly linked list** adds `prev`. A sentinel node, a dummy that is
always present, removes the special cases at the ends.

A **stack** supports `push(x)`, `pop()` (remove and return the most recently pushed item) and
`peek()`. A **queue** supports `enqueue(x)` and `dequeue()` (remove and return the least recently
added item). A **deque** supports push and pop at both ends.

A **ring buffer** of capacity $C$ is an array `buf[0..C-1]` with indices `head` and `size`; the
item at logical position $j$ is `buf[(head + j) mod C]`.

| Operation | static/dynamic array | singly linked list | doubly linked list | ring buffer |
|---|---|---|---|---|
| read or write item $i$ | $O(1)$ | $O(i)$ | $O(\min(i, n-i))$ with a tail pointer | $O(1)$ |
| push/pop at the back | $O(1)$ amortised | $O(1)$ push with a tail pointer; pop $O(n)$ | $O(1)$ | $O(1)$ amortised |
| push/pop at the front | $O(n)$ | $O(1)$ | $O(1)$ | $O(1)$ amortised |
| insert/delete next to a held node | $O(n)$ | $O(1)$ insert after; delete after | $O(1)$ | $O(n)$ |
| search for a value | $O(n)$ | $O(n)$ | $O(n)$ | $O(n)$ |
| extra memory per item | none (up to a factor $r$ slack) | one pointer | two pointers | slack as for arrays |

## 4. Worked examples

### (a) Doubling, counted

Start with capacity 1 and append 9 items. Resizes happen when appending items 2, 3, 5 and 9, at
sizes 1, 2, 4 and 8, copying $1 + 2 + 4 + 8 = 15$ items. Together with the 9 writes that is 24
units of work, $24/9 \approx 2.67$ per append, under the bound of 3. Capacity ends at 16. The
tour's figure shows exactly these numbers when you press Append nine times.

### (b) Growing by 4

Same appends with capacity growing by 4 slots, starting from 1: resizes at sizes 1, 5, 9, 13, …. For $n$ appends the
copies are $1 + 5 + 9 + \dots$, an arithmetic series with about $n/4$ terms averaging $n/2$, so about
$n^2/8$. At $n = 400$ that is about 20,000 copies against fewer than 800 with doubling.

### (c) Bracket matching

Input `{ ( [ ] ) [ ] }`. Stack after each symbol: `{`, `{(`, `{([`, `{(` (matched `]`), `{` (matched `)`),
`{[`, `{` (matched `]`), empty (matched `}`). The stack is empty at the end and every pop matched: balanced.

### (d) A ring buffer wrapping around

Capacity 4, starting empty with head 0. Enqueue 1, 2, 3 (slots 0, 1, 2), dequeue twice (head moves
to 2, size 1), enqueue 4, 5 (slots $(2 + 1) \bmod 4 = 3$ and $(2 + 2) \bmod 4 = 0$). The buffer is
`[5, _, 3, 4]` with head 2 and size 3: logical order 3, 4, 5, stored across the end of the array.

## 5. Faded example

A dynamic array grows by a factor $r = 3$ starting from capacity 1. Bound the total work of $n$ appends.

1. Resizes happen at sizes $1, 3, 9, \dots, 3^k$, where $3^k$ is the largest power of 3 that is $\underline{\quad}$.
2. The copies total $1 + 3 + \dots + 3^k = \underline{\quad} < \underline{\quad}\cdot n$.
3. So the total work is less than $\underline{\quad}\cdot n$, and the wasted capacity can be up to $\underline{\quad}$ of the array.

<details><summary>Answers</summary>

1. Less than $n$ (a resize happens when appending item $3^j + 1$, so only sizes below $n$ count).
2. $(3^{k+1} - 1)/2 < \tfrac32\cdot 3^k < \tfrac32 n$.
3. $n + \tfrac32n = 2.5n$. Just after a resize the array is one third full, so up to two thirds wasted. The general formula is total $< n(1 + r/(r-1))$ with up to a fraction $1 - 1/r$ unused: bigger factors copy less and waste more.

</details>

## 6. Quick checks

1. Why can't an array simply grow in place?
2. What is the worst-case cost of one `append` on a dynamic array, and the amortised cost?
3. Why does a singly linked list make `pop` at the back $O(n)$ even with a tail pointer?
4. In a ring buffer of capacity 8 with head 5 and size 6, which slot does the next back push use?

<details><summary>Answers</summary>

1. The memory just after it may belong to something else; the allocator gave you exactly a block of that size.
2. Worst case $\Theta(n)$ (a resize copies everything); amortised $O(1)$, at most 3 units with doubling.
3. After removing the last node you need the new last node, which is found only by walking from the head (no `prev` pointers).
4. $(5 + 6) \bmod 8 = 3$.

</details>

## 7. Theory

### Dynamic arrays

**Theorem 1.** A dynamic array that starts at capacity 1 and, when full, multiplies its capacity
by a factor of at least $r > 1$ (rounding up), performs fewer than $n\big(1 + \frac{r}{r-1}\big)$
units of work (writes plus copies) over any sequence of $n$ appends. If the factor is exactly $r$,
the capacity is at most about $r$ times the size. For $r = 2$: fewer than $3n$ units, and at most
half the capacity is ever wasted.

*Proof.* Capacities grow as $c_0 = 1 < c_1 < c_2 < \dots$ with $c_{j+1} \ge rc_j$, and a
resize from $c_j$ copies $c_j$ items. Resizes happen only when the array is full, so the resizes
that occur during $n$ appends copy $c_j$ items only for $c_j < n$. Let $c_m$ be the largest such
capacity. Since $c_j \le c_m/r^{m-j}$ (reading the growth backwards),

$$
\sum_{j \le m} c_j \le c_m\sum_{i\ge0} r^{-i} = c_m\frac{r}{r-1} < n\frac{r}{r-1}.
$$

Adding $n$ writes gives the bound. Right after a resize the size is $c_j + 1$ and the capacity is
about $rc_j$, so the capacity-to-size ratio is below $r$, and it only improves until the next resize. $\blacksquare$

**Theorem 2 (additive growth is quadratic).** If instead the capacity grows by a constant $k$ at
each resize, $n$ appends cost $\Theta(n^2/k)$.

*Proof.* Resizes happen at sizes $c_0, c_0 + k, c_0 + 2k, \dots$ up to $n$, so there are
$m = \lfloor(n - c_0)/k\rfloor + 1$ of them, copying $\sum_{j<m}(c_0 + jk) \ge k\binom m2 \approx n^2/(2k)$
items, and at most $n\cdot m = O(n^2/k)$. $\blacksquare$

**Shrinking.** To give memory back when items are popped, halve the capacity when the array
becomes *one quarter* full, not one half. Shrinking as soon as it is below half full lets a short
repeating pattern of pushes and pops around the boundary resize every other operation, $\Theta(n)$ each. With the quarter rule every
operation is amortised $O(1)$; the proof uses the potential method of the
<a href="/computing/data-structures/amortised-analysis/">next chapter</a>.

### Linked lists: what is $O(1)$ and what isn't

**Splicing.** Inserting node $v$ after node $u$ is `v.next = u.next; u.next = v`: two writes, and no
other node changes. Deleting the node after $u$ is `u.next = u.next.next`. In a doubly linked list,
deleting $u$ itself is `u.prev.next = u.next; u.next.prev = u.prev`. These are $O(1)$ because a list
has no positions to maintain: "position" is just who points to whom.

**Floyd's cycle detection.** A singly linked structure in which `next` is a function on finitely
many nodes must eventually cycle, but where?

**Theorem 3 (tortoise and hare).** Start pointers $T$ and $H$ at the head; move $T$ one step and
$H$ two steps per round. If the list ends, $H$ reaches null. If it has a cycle of length
$\lambda \ge 1$ starting after $\mu$ steps, $T$ and $H$ meet within $\mu + \lambda$ rounds. Then
resetting $T$ to the head and moving both one step per round, they meet exactly at the start of the
cycle, after $\mu$ more rounds. This uses $O(1)$ memory.

*Proof.* Write $x_i$ for the node $i$ steps from the head. After $t$ rounds $T = x_t$ and
$H = x_{2t}$. For $i, j \ge \mu$, $x_i = x_j$ iff $\lambda \mid (j - i)$. So $T$ and $H$ meet at
round $t$ iff $t \ge \mu$ and $\lambda \mid t$, and the first such $t$ is the smallest multiple of
$\lambda$ that is at least $\mu$, which is at most $\mu + \lambda - 1$ (or $\lambda$ if $\mu = 0$).
At the meeting $t = q\lambda$ for an integer $q$. Now put a pointer at $x_0$ and another at $x_t$
and advance both by one: after $\mu$ steps they are at $x_\mu$ and $x_{t+\mu}$, and $t + \mu - \mu = q\lambda$
is a multiple of $\lambda$, so these are the same node, the cycle's start. Before that, one is on the
tail (not in the cycle) and the other in the cycle, so they can't meet earlier. $\blacksquare$

The same algorithm finds repeated values of any function iterated from a seed, which is how
Pollard's rho factoring method finds factors and how a pseudo-random generator's period is measured.

### Locality

The word-RAM model of <Ref to="computing/algorithms/complexity">complexity</Ref> charges every
memory access the same. Real hardware moves memory in **cache lines** (64 bytes on most CPUs), keeps
recently used lines in small fast caches, and prefetches lines ahead of a sequential scan. Two
consequences, both measured in the simulation:

- **Sequential beats scattered.** Summing an array reads each line once and the prefetcher hides the
  latency. Walking a linked list whose nodes are scattered pays a cache miss per node, and since
  each address is known only after the previous node arrives, the misses can't overlap.
- **Moving memory is cheap per byte.** Shifting a million 8-byte items with `memmove` streams 8 MB
  at memory bandwidth, about a third of a millisecond on a typical machine. That is the
  `insert(0, x)` cost in the hook: real, but $O(n)$ with a small constant.

### Stacks and queues

**Theorem 4 (bracket matching).** The algorithm that pushes each opener and, at each closer, pops
and checks that the popped opener matches, accepting iff no check fails and the stack ends empty,
accepts exactly the balanced strings.

*Proof.* Balanced strings are generated by $S \to \varepsilon \mid SS \mid (S) \mid [S] \mid \{S\}$.
(⇐) By induction on this definition: the algorithm, started with any stack $\sigma$, processes a
balanced string and returns to $\sigma$ without failing; for $(S)$ it pushes `(`, processes $S$
returning to that stack, then pops the `(` and matches it. (⇒) By induction on length: if the
algorithm accepts $w \ne \varepsilon$, the first symbol is an opener $o$ (a closer would pop an
empty stack). Let $c$ be the closer that pops $o$; the part between them is processed starting and
ending with the same stack (everything pushed inside was popped inside), so it is accepted on its
own and balanced by induction, and $o$ matches $c$. The rest after $c$ is likewise accepted and
balanced. So $w = (S)S'$ is balanced. $\blacksquare$

The stack is the minimal memory that works: the algorithm needs to know the sequence of unclosed
openers, in order, and only ever looks at the last. Recognising balanced brackets is beyond any
finite-memory machine, which is the first example in
<a href="/computing/theory/context-free-grammars/">context-free grammars</a>.

### Going deeper: a queue from two stacks, and the KV cache

A queue can be built from two stacks: push to `inbox`; to dequeue, if `outbox` is empty, pop every
item of `inbox` and push it onto `outbox` (reversing the order), then pop `outbox`. A single
dequeue can cost $\Theta(n)$, but each item is moved from `inbox` to `outbox` at most once, so $n$
operations cost $O(n)$ in total: amortised $O(1)$. This is how purely functional languages build
queues.

The same trade-offs reappear inside a language model server. Generating a token appends one key
and one value vector per layer to the <Ref to="ml/llm/efficiency#kv">KV cache</Ref>, an append-only
dynamic array. Preallocating it for the maximum length wastes memory for short requests, and
growing it by copying stalls the GPU, so systems such as vLLM store it in fixed-size blocks found
through a block table: an array of pointers to arrays, the same compromise as `collections.deque`.

## 8. Pitfalls

- **"Linked lists are better for inserts."** Only if you already hold the position. Finding it is $O(n)$ and slow.
- **Keeping a pointer into a dynamic array.** A resize moves every item, so pointers or references into the old block dangle. (C++ iterator invalidation; in C, use-after-free.)
- **Shrinking at half full.** A few pushes and pops around the boundary then resize every other operation; shrink at a quarter.
- **Ring buffer full versus empty.** With only `head` and `tail` indices, `head == tail` means both. Store `size`, or leave one slot unused.
- **Using a list as a queue in Python.** `lst.pop(0)` is $O(n)$; use `collections.deque`.
- **Recursion depth.** The call stack is a stack of fixed size (Python's default limit is 1,000 frames); deep recursion over a linked list overflows it. Iterate instead.

## 9. Simulation

[`sims/arrays_and_lists.py`](/computing/data-structures/arrays-and-lists/sims/arrays_and_lists/) counts the
work of doubling, ×1.5 and +4 growth (reproducing §4(a) and (b) and Theorem 1's bounds), prints
CPython's real list capacities, times `append`, `insert(0, x)` and `deque.appendleft` on a million
items, compares summing a NumPy array with walking a shuffled linked list, runs bracket matching on
examples, and checks Floyd's algorithm against brute force on random functions.

## 12. Connections

- **← <Ref to="computing/programming/memory-and-c#pointers-and-arrays">pointers and arrays</Ref>:** an array index is an address computation.
- **← <Ref to="computing/algorithms/complexity">complexity</Ref>:** worst-case versus amortised costs.
- **→ <a href="/computing/data-structures/amortised-analysis/">amortised analysis</a>:** the potential method, and dynamic arrays that also shrink.
- **→ <a href="/computing/data-structures/hash-tables/">hash tables</a>:** an array of buckets, resized by doubling.
- **→ <a href="/computing/algorithms/graph-search/">graph search</a>:** a queue gives breadth-first search, a stack depth-first.
- **→ <Ref to="ml/llm/efficiency#kv">the KV cache</Ref>:** an append-only array per request, paged in blocks.

## Further reading

- Sedgewick and Wayne, *Algorithms*, §1.3: stacks and queues as resizing arrays and as linked lists, with code and the quarter-full shrinking rule.
- Cormen, Leiserson, Rivest and Stein, *Introduction to Algorithms*, ch. 10 and §16.4: the elementary structures and dynamic tables with full proofs.
- Ulrich Drepper, "What every programmer should know about memory" (2007), §3 and §6: caches, lines and prefetching, the reason behind §7's locality.
- Knuth, *The Art of Computer Programming*, vol. 1, §2.2: sequential and linked allocation in depth, including Floyd's algorithm as an exercise (§3.1, ex. 6 in vol. 2).
