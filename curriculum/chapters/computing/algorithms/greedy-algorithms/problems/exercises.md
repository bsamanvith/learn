# Exercises GR: Greedy algorithms

🟢 warm-up · 🟡 core · 🔴 stretch · 🟣 proof · 🔁 callback · 💻 code. Solutions at the bottom.

---

### GR.1 🟢 Book the room
Intervals: $[1,4), [3,5), [0,6), [5,7), [3,9), [5,9), [6,10), [8,11), [8,12), [2,14), [12,16)$. Run earliest finish and list the chosen intervals.

### GR.2 🟢 A Huffman code by hand
Build a Huffman code for A 0.4, B 0.2, C 0.2, D 0.1, E 0.1. Give its expected length and compare with the entropy. Is the code unique?

### GR.3 🟢 Making change
Pay 63 cents greedily with US coins (1, 5, 10, 25). Then find the smallest amount at which greedy fails for coins 1, 3, 4, and for coins 1, 10, 25.

### GR.4 🟡 How many rooms?
Interval partitioning: assign every interval to a room, overlapping intervals in different rooms, using the fewest rooms. Prove that processing by start time and reusing any free room uses exactly as many rooms as the depth (the maximum number of intervals through one point).

### GR.5 🟡 Fractional knapsack
Items can be taken in fractions. Prove that taking items in decreasing value per unit weight, the last one partly, is optimal.

### GR.6 🟡 Average completion time
Jobs with lengths $t_j$ run back to back. Show that shortest job first minimises the sum of completion times $\sum_j C_j$, by an exchange argument.

### GR.7 🟡 Another correct rule
Show that "latest start time first", taking intervals from the right end of the time line, is also optimal for interval scheduling.

### GR.8 🟡 Greedy set cover
Given a universe and a family of subsets, greedy set cover repeatedly takes the set covering the most uncovered elements. Give an instance where greedy uses 3 sets but 2 suffice. (Greedy is within a factor $H_n \le 1 + \ln n$ of optimal; that is the best possible polynomial-time ratio unless P = NP.)

### GR.9 🔴 Ternary Huffman
Generalise Huffman's algorithm to ternary codes (alphabet $\{0, 1, 2\}$). Why must you sometimes add a dummy symbol of frequency 0 first, and how many?

### GR.10 🔴 Scheduling with profits
Unit-length jobs each have a deadline and a profit; a job earns its profit only if it finishes by its deadline. Show that the sets of jobs that can all meet their deadlines form a matroid, and conclude that greedy by profit is optimal.

### GR.11 🟣 Forests form a matroid
Prove the exchange property for forests: if $A$ and $B$ are acyclic edge sets in a graph with $|A| < |B|$, some edge of $B \setminus A$ can be added to $A$ without creating a cycle.

### GR.12 🟣 Bases have equal size
Prove that in a matroid all maximal independent sets have the same size, and show that this fails for matchings.

### GR.13 🔁 Weights break the greedy rule
(Callback to dynamic programming.) Give weighted intervals on which earliest finish is not optimal for maximum total weight, and solve the instance with the DP of exercise DP.6.

### GR.14 💻 Compress a book
Implement Huffman encoding and decoding over bytes. Compress a public-domain book: compare bits per byte with the byte entropy, and the file size with a general-purpose compressor. Why does the general compressor win by so much?

---

## Solutions

<details><summary>GR.1</summary>

By finish time: $[1,4)$ taken; $[3,5)$ overlaps; $[0,6)$ overlaps; $[5,7)$ taken; $[3,9), [5,9)$ overlap; $[6,10)$ overlaps; $[8,11)$ taken; $[8,12)$ overlaps; $[2,14)$ overlaps; $[12,16)$ taken. Four intervals, $[1,4), [5,7), [8,11), [12,16)$, which brute force confirms is optimal.
</details>

<details><summary>GR.2</summary>

Merge D + E = 0.2; now three items of 0.2 and A 0.4. Merge two of the 0.2s, say B + C = 0.4; then (D + E) 0.2 with one 0.4, giving 0.6; then with the last 0.4. One result: A 11, B 00, C 01, D 100, E 101, with $L = 0.4 \cdot 2 + 0.2 \cdot 2 + 0.2 \cdot 2 + 0.1 \cdot 3 + 0.1 \cdot 3 = 2.2$. Other tie-breaks give lengths 1, 2, 3, 4, 4 (A = 0 and so on), also $L = 2.2$: the code is not unique, but all Huffman codes have the same, optimal, expected length. Entropy $\approx 2.122$.
</details>

<details><summary>GR.3</summary>

$63 = 25 + 25 + 10 + 1 + 1 + 1$: six coins, optimal. Coins 1, 3, 4: 6 ($4 + 1 + 1$ against $3 + 3$). Coins 1, 10, 25: 30 (greedy $25 + 5 \times 1$, six coins, against $3 \times 10$).
</details>

<details><summary>GR.4</summary>

Any algorithm needs at least depth $d$ rooms, since $d$ intervals share a point. The greedy uses at most $d$: when it opens a new room for interval $I$, every existing room is busy at $I$'s start time $s$, so those intervals all contain $s$ (they started no later than $s$, in start order, and haven't finished), and with $I$ that makes (rooms) intervals through the point $s$; hence rooms $\le d$.
</details>

<details><summary>GR.5</summary>

Let greedy's solution be $g$ and an optimal one $o$, as fractions $g_i, o_i \in [0, 1]$, items sorted by density $v_i/w_i$ decreasing. If $o \ne g$, take the first $i$ with $o_i \ne g_i$; since greedy takes as much as possible, $o_i < g_i$, and $o$ uses its spare weight on some later item $j$ with $o_j > 0$. Moving weight $\varepsilon$ from $j$ to $i$ keeps the total weight and changes the value by $\varepsilon(v_i/w_i - v_j/w_j) \ge 0$. Repeating turns $o$ into $g$ without loss, so $g$ is optimal.
</details>

<details><summary>GR.6</summary>

If a longer job $j$ immediately precedes a shorter job $i$, swapping them leaves all other completion times unchanged; $i$ now finishes $t_j$ earlier and $j$ finishes $t_i$ later than $i$ did, a net change of $t_i - t_j < 0$. So any schedule not in shortest-first order can be strictly improved, and the shortest-first order is optimal.
</details>

<details><summary>GR.7</summary>

Reverse time: map each interval $[s, f)$ to $[-f, -s)$. Disjointness is preserved, and latest start becomes earliest finish, which is optimal by Theorem 1.
</details>

<details><summary>GR.8</summary>

Universe $\{1, \dots, 6\}$; sets $A = \{1, 2, 3\}$, $B = \{4, 5, 6\}$, $C = \{1, 2, 4, 5\}$. Greedy takes $C$ (4 new elements), then needs both $A$ (for 3) and $B$ (for 6): 3 sets. Optimal: $A$ and $B$.
</details>

<details><summary>GR.9</summary>

Merge the three least frequent items each time. Each merge reduces the count by 2, so the process ends at exactly one tree only if $n$ is odd; otherwise the last merge has only two children and wastes a short codeword at the top. Add one dummy symbol of frequency 0 when $n$ is even. (For a $D$-ary code, add dummies until $n \equiv 1 \pmod{D - 1}$.) The optimality proof is the same with the $D$ least frequent symbols as siblings at maximum depth.
</details>

<details><summary>GR.10</summary>

A set is feasible iff, for every $t$, at most $t$ of its jobs have deadline $\le t$ (schedule in deadline order). Hereditary: removing jobs can't violate this. Exchange: if $|A| < |B|$ and both feasible, let $t$ be the largest time such that $A$ has at least as many jobs with deadline $\le t$ as $B$ does ($t = 0$ if none). Then $B$ has more jobs with deadlines after $t$, so some job $x \in B \setminus A$ has deadline $> t$; adding it to $A$ keeps every count of jobs with deadline $\le t'$ at most $t'$: for $t' \le t$ the counts don't change, and for $t' > t$, $A$'s count is below $B$'s, so $A \cup \{x\}$ has at most $B$'s count $\le t'$. By Rado–Edmonds, greedy by profit is optimal.
</details>

<details><summary>GR.11</summary>

A forest with $k$ edges on $n$ vertices has $n - k$ components. $B$ has more edges than $A$, so fewer components; the components of $B$ cannot all lie inside components of $A$ (else $B$ would have at least as many components as $A$). So some edge of $B$ joins two different components of $A$; it is not in $A$, and adding it to $A$ creates no cycle.
</details>

<details><summary>GR.12</summary>

If $A$ and $B$ are maximal and $|A| < |B|$, exchange gives $x \in B \setminus A$ with $A \cup \{x\}$ independent, contradicting maximality of $A$. For matchings, in the path $a\text{–}b\text{–}c\text{–}d$ both $\{bc\}$ (size 1) and $\{ab, cd\}$ (size 2) are maximal.
</details>

<details><summary>GR.13</summary>

Intervals $[0, 2)$ weight 1, $[1, 4)$ weight 10, $[3, 5)$ weight 1. Earliest finish takes $[0, 2)$ then $[3, 5)$: weight 2. The DP with intervals sorted by finish: $\text{OPT}(1) = 1$; for $[1, 4)$, $p = 0$, $\text{OPT}(2) = \max(1, 10) = 10$; for $[3, 5)$, $p = 1$, $\text{OPT}(3) = \max(10, 1 + 1) = 10$. Optimal weight 10, the middle interval alone.
</details>

<details><summary>GR.14</summary>

On English text, byte-level Huffman reaches about 4.5 bits per byte, within a fraction of a bit of the byte entropy, a saving of roughly 40%. General compressors (DEFLATE, used by gzip, is LZ77 followed by Huffman) do much better, often around 2.5 to 3 bits per byte, because they exploit repeated *strings* and context, not just single-byte frequencies: the entropy of a byte in context is far lower than that of a byte on its own.
</details>
