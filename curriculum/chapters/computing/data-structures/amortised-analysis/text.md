# Amortised analysis

The tour met three ways to show that a sequence of operations is cheap even when single operations
are not. This text states each method as a theorem, proves the classic examples with all the
arithmetic, analyses a table that both grows and shrinks, and sketches how the same idea gives
splay trees and union–find their famous bounds.

Throughout, a data structure starts in state $D_0$ and undergoes operations $1, \dots, n$; operation
$i$ has **actual cost** $c_i$ and leaves state $D_i$.

## 1. Hook: two kinds of "on average"

"Appending to a Python list is $O(1)$ on average." There are two very different things this could mean.

- *Expected* $O(1)$: there is randomness somewhere (in the input or the algorithm), and the mean over it is constant. A specific unlucky run can be slow throughout.
- *Amortised* $O(1)$: there is no randomness. For **every** sequence of $n$ appends, the total is $O(n)$. Individual appends can be slow, but slowness must be paid for by many fast ones before it.

The second is a worst-case guarantee, just about totals instead of single steps. That is what
amortised analysis proves.

## 2. Intuition: prepaying

Think of each operation as paying a fixed **fee** $\hat c$, whatever it actually costs. Cheap
operations overpay and the surplus goes into a bank; expensive ones withdraw. If the bank never
goes into debt, the fees cover all the costs, so $\sum c_i \le \sum\hat c_i$.

The three methods differ only in bookkeeping. *Aggregate*: no bank, just add up. *Accounting*: the
bank is distributed, coins sitting on particular items. *Potential*: the bank is one number
computed from the state, $\Phi(D)$. The potential method is the most flexible because $\Phi$ is a
function of the state alone: you never have to track who paid for what.

The intuition's limit: a bank that's always solvent says nothing about *when* the expensive step
comes. A system with a deadline per operation needs a different guarantee.

## 3. Definition: the three methods

**Aggregate.** If every sequence of $n$ operations costs at most $T(n)$, the amortised cost per
operation is $T(n)/n$.

**Accounting.** Assign each operation type a fee $\hat c_i$. The **credit** after $i$ operations is
$\sum_{j\le i}(\hat c_j - c_j)$. If the credit is $\ge 0$ after every prefix of every sequence, then
$\sum_{j\le n}c_j \le \sum_{j\le n}\hat c_j$.

**Potential.** Choose $\Phi$ mapping states to reals. The **amortised cost** of operation $i$ is

$$
\hat c_i = c_i + \Phi(D_i) - \Phi(D_{i-1}).
$$

**Theorem 1.** For every sequence, $\sum_{i=1}^n c_i = \sum_{i=1}^n\hat c_i - \Phi(D_n) + \Phi(D_0)$.
Hence if $\Phi(D_i) \ge \Phi(D_0)$ for all $i$, then $\sum c_i \le \sum\hat c_i$.

*Proof.* $\sum_i\hat c_i = \sum_i c_i + \sum_i(\Phi(D_i) - \Phi(D_{i-1}))$ and the second sum
telescopes to $\Phi(D_n) - \Phi(D_0)$. $\blacksquare$

The usual set-up is $\Phi(D_0) = 0$ and $\Phi \ge 0$. The accounting method is the special case
where $\Phi$ is the total stored credit.

## 4. Worked examples

### (a) The binary counter, three ways

A $k$-bit counter $A[0..k-1]$ (bit 0 least significant) starts at 0. `increment` scans from bit 0,
clearing 1s until it finds a 0, which it sets. Cost = number of bits flipped.

*Aggregate.* Bit $i$ flips when the count passes a multiple of $2^i$, so $\lfloor n/2^i\rfloor$ times
in $n$ increments. Total $\sum_{i\ge0}\lfloor n/2^i\rfloor = 2n - s(n) < 2n$, where $s(n)$ is the
number of 1s in $n$'s binary form. For $n = 1000$ ($1111101000_2$, six 1s): $2000 - 6 = 1994$ flips,
the tour's number.

*Accounting.* Fee 2. Setting a bit to 1 uses 1 and leaves 1 on the bit. Every 1 bit always carries
1 credit, which pays for clearing it. Credit = number of 1 bits $\ge 0$.

*Potential.* $\Phi$ = number of 1 bits. An increment that clears $t$ bits and sets one has $c = t + 1$
and $\Delta\Phi = 1 - t$, so $\hat c = 2$. (If the counter overflows, all $k$ bits clear and none is set: $\hat c = k - k = 0$.)

### (b) The multipop stack

Operations: `push` (cost 1), `pop` (cost 1) and `multipop(k)`, which pops $\min(k, s)$ items from a
stack of size $s$ (cost $\min(k, s)$). One multipop can cost $n$. With $\Phi$ = stack size:
push has $\hat c = 1 + 1 = 2$, pop $1 - 1 = 0$, multipop $\min(k, s) - \min(k, s) = 0$. So $n$
operations cost at most $2n$. (Aggregate view: each item is popped at most once per push.)

### (c) The doubling array with the potential method

Let $n$ be the size and $C$ the capacity, with $\Phi = 2n - C$ once the first item is in. After
a resize from $C$ to $2C$ the size is $C + 1$, so $\Phi = 2$; at fullness $\Phi = C$. A cheap
append: $c = 1$, $\Delta\Phi = 2$, $\hat c = 3$. An append that resizes from capacity $C = n$:
$c = n + 1$ (copy $n$, write 1), $\Phi$ goes from $2n - n = n$ to $2(n+1) - 2n = 2$, so
$\hat c = n + 1 + 2 - n = 3$. Every append costs 3 amortised: the tour's figure shows this as a flat
line of orange dots.

## 5. Faded example

A stack supports `push` and `clear-half`, which pops $\lceil s/2\rceil$ items from a stack of
size $s$ at cost $\lceil s/2\rceil$. Use $\Phi = \underline{\quad}\cdot s$ to show every operation has
amortised cost at most $\underline{\quad}$.

1. Push: $c = 1$, $\Delta\Phi = \underline{\quad}$, so $\hat c = \underline{\quad}$.
2. Clear-half: $c = \lceil s/2\rceil$, $\Delta\Phi = \underline{\quad}$, so $\hat c = \underline{\quad}$.

<details><summary>Answers</summary>

Take $\Phi = s$ (factor 1). Push: $\Delta\Phi = 1$, $\hat c = 2$. Clear-half: $\Delta\Phi = -\lceil s/2\rceil$, $\hat c = 0$. So $n$ operations cost at most $2n$. (Any factor $\ge 1$ works; factor 1 gives the tightest bound.)

</details>

## 6. Quick checks

1. If $\Phi$ can become negative, what can go wrong?
2. With $\Phi$ = number of 1 bits, what is the amortised cost of a counter increment?
3. Why can't you add a `decrement` to the binary counter and keep $O(1)$ amortised?
4. Is the amortised cost of an operation ever larger than its actual cost?

<details><summary>Answers</summary>

1. Theorem 1 gives $\sum c = \sum\hat c - \Phi_n + \Phi_0$; if $\Phi_n < \Phi_0$, the actual total exceeds the amortised total, so the amortised bounds are no longer upper bounds.
2. Exactly 2 (except on overflow, where it is 0).
3. Alternating increment and decrement at $2^{k-1} - 1 \leftrightarrow 2^{k-1}$ flips all $k$ bits every time.
4. Yes, whenever it raises $\Phi$: the cheap operations overpay, which is the point.

</details>

## 7. Theory

### A dynamic table that grows and shrinks

Let the table hold $n$ items in capacity $C$, with load $\alpha = n/C$. **Push**: if $n = C$, move
to capacity $2C$ (copy $n$), then write. **Pop**: remove the last item; if now $n < C/4$, move to
capacity $C/2$ (copy $n$). Costs: 1 per write or removal, plus 1 per copied item.

**Theorem 2.** With
$$
\Phi = \begin{cases} 2n - C & \text{if } \alpha \ge 1/2,\\ C/2 - n & \text{if } \alpha < 1/2,\end{cases}
$$
every push has amortised cost at most 3 and every pop at most 2. Hence any sequence of $m$
operations on an initially empty table costs at most $3m + O(1)$.

*Proof.* $\Phi \ge 0$ in both branches, and $\Phi$ is 0 when the table is exactly half full.
Write $\Delta$ for the change in $\Phi$.

*Push without resize.* If $\alpha \ge 1/2$ before, it stays $\ge 1/2$ and $\Delta = 2$, so
$\hat c = 3$. If $\alpha < 1/2$ before, and $\alpha < 1/2$ after, $\Delta = -1$ and $\hat c = 0$; if
the push brings the table to exactly half full ($n = C/2 - 1$ before), $\Phi$ goes from $C/2 - (C/2 - 1) = 1$ to $0$, so $\hat c = 1 - 1 = 0$.

*Push with resize* ($n = C$ before): $c = C + 1$; $\Phi$ goes from $2C - C = C$ to
$2(C + 1) - 2C = 2$. So $\hat c = C + 1 + 2 - C = 3$.

*Pop without resize.* If $\alpha \ge 1/2$ after, $\Delta = -2$ and $\hat c = -1$. If $\alpha < 1/2$
after but was $\ge 1/2$ before (so $n = C/2$ before), $\Phi$ goes from $0$ to $C/2 - (C/2 - 1) = 1$, so $\hat c = 2$. If both are $< 1/2$, $\Delta = +1$ and $\hat c = 2$.

*Pop with resize*: after removing, $n < C/4$, i.e. $n = C/4 - 1$ (sizes move by one). Cost
$c = 1 + n$. Before, $\Phi = C/2 - (n + 1) = C/4$; after, with capacity $C/2$ and load just under
$1/2$, $\Phi = C/4 - n = 1$. So $\hat c = 1 + n + 1 - C/4 = 1 + (C/4 - 1) + 1 - C/4 = 1$.

The maximum over all cases is 3 for push and 2 for pop. If the empty table starts with capacity 1,
$\Phi_0 = 1/2$, and Theorem 1 gives total $\le 3m + 1/2$. $\blacksquare$

**Why a quarter, not a half.** With shrinking as soon as $\alpha < 1/2$, start from a full table
of capacity $C$ and repeat *push, pop, pop, push*: the first push resizes to $2C$ (copy $C$), the
second pop leaves $C - 1$ items in $2C$ slots and shrinks back to $C$ (copy $C - 1$), and the next
two pushes refill it, the second one resizing again. Two resizes of about $C = \Theta(n)$ copies
every four operations, so $m$ such operations cost $\Theta(mn)$ and no potential can make them
$O(1)$ amortised. The gap between
the grow threshold (1) and the shrink threshold (1/4) is what lets potential build up between resizes.

### Where amortised bounds stop

Amortised costs compose: if a procedure performs $k$ operations of amortised cost $a$ on a fresh
structure, it costs at most $ka + \Phi_0$. They do *not* give per-operation guarantees, and they can
fail under persistence: if you keep old versions of a structure and operate on an old version
repeatedly (as purely functional code can), you may replay the same expensive step many times and
spend the same credit twice. Okasaki's lazy evaluation trick restores amortised bounds for such
"persistent" use.

### Going deeper: splay trees

A splay tree is a binary search tree that, after accessing key $x$, rotates $x$ to the root by a
sequence of *zig-zig* and *zig-zag* double rotations (and one final single rotation). Let
$s(v)$ be the number of nodes in $v$'s subtree, $r(v) = \log_2 s(v)$ its **rank**, and
$\Phi = \sum_v r(v)$.

**Access lemma (Sleator–Tarjan).** Splaying node $x$ in a tree with root $t$ has amortised cost at
most $3(r(t) - r(x)) + 1 \le 3\log_2 n + 1$ rotations.

*Proof sketch.* Each double rotation at $x$ with parent $y$ and grandparent $z$ costs 2 and changes
only the ranks of $x, y, z$. Using $r'(x) = r(z)$ and the concavity of $\log$ (for $a + b \le c$,
$\log a + \log b \le 2\log c - 2$), one shows its amortised cost is at most $3(r'(x) - r(x))$. These
telescope along the path to the root; the one single rotation adds at most $1 + 3(\cdot)$. $\blacksquare$

So $m$ accesses on an $n$-node splay tree cost $O((m + n)\log n)$ in total, though no balance
information is stored and one access can take $\Theta(n)$. The full proof is in Tarjan's paper and
Erickson's notes.

### Going deeper: union–find

Union–find keeps a forest; `find(x)` walks to the root and `union` links two roots. With **union by
rank** (attach the shorter tree under the taller) and **path compression** (point every node on a
find path directly at the root), $m$ operations on $n$ elements take $O(m\,\alpha(n))$ time
(Tarjan, 1975), and this is optimal for pointer-based structures. The proof is a delicate potential
argument that assigns each node a level and an index based on how far its rank lags behind its
parent's; see <a href="/computing/data-structures/union-find/">union–find</a>.

## 8. Pitfalls

- **Amortised is not expected.** No randomness is involved, and the bound holds for every sequence.
- **Amortised is not per-operation.** A single operation can be $\Theta(n)$. Interactive and real-time code may need de-amortised structures (resize incrementally, a few items per operation).
- **Negative potential.** If $\Phi$ can dip below $\Phi_0$, Theorem 1 no longer bounds the actual total.
- **Sequences that start mid-way.** Amortised bounds assume you started from $D_0$. Starting from an arbitrary state, add $\Phi(\text{start})$ to the bound.
- **Mixing operations that break the potential.** The counter with decrement, or a table that shrinks at half full, look harmless and are $\Theta(n)$ per operation.

## 9. Simulation

[`sims/amortised.py`](/computing/data-structures/amortised-analysis/sims/amortised/) counts flips
for $n$ increments and compares with $2n - s(n)$, runs random push/multipop sequences and checks
that the total is at most twice the number of pushes, plays random and adversarial push/pop
sequences on the grow-at-full, shrink-at-quarter table and reports the largest amortised cost of
each operation under Theorem 2's potential (3 and 2), and shows the half-full shrinking rule
costing $\Theta(n)$ per operation.

## 12. Connections

- **← <Ref to="computing/data-structures/arrays-and-lists#arrays-and-dynamic-arrays">dynamic arrays</Ref>:** the first example, now proved three ways.
- **→ <a href="/computing/data-structures/hash-tables/">hash tables</a>:** resizing at a load-factor threshold, amortised the same way.
- **→ <a href="/computing/data-structures/union-find/">union–find</a>:** the inverse-Ackermann bound.
- **→ <a href="/computing/data-structures/trees-and-search-trees/">trees and search trees</a>:** splay trees beside the balanced trees with worst-case guarantees.
- **→ <a href="/computing/algorithms/minimum-spanning-trees/">minimum spanning trees</a>:** Kruskal's algorithm runs in near-linear time thanks to union–find, and Dijkstra's best bound uses Fibonacci heaps, an amortised structure.

## Further reading

- Cormen, Leiserson, Rivest and Stein, *Introduction to Algorithms*, ch. 16 (17 in the 3rd edition): the three methods with the counter, multipop and dynamic tables.
- Tarjan, "Amortized computational complexity" (1985): eleven pages that named the method; very readable.
- Erickson, *Algorithms*, notes on amortised analysis and on splay trees: the full access-lemma proof.
- Okasaki, *Purely Functional Data Structures* (1998), ch. 5–6: what happens to amortisation when old versions are kept.
