# Exercises DP: Dynamic programming

🟢 warm-up · 🟡 core · 🔴 stretch · 🟣 proof · 🔁 callback · 💻 code. Solutions at the bottom.

---

### DP.1 🟢 Counting the calls
Let $C(n)$ be the number of calls naive recursive `fib(n)` makes. Find a recurrence for $C(n)$, solve it in terms of Fibonacci numbers, and check $C(30) = 2{,}692{,}537$.

### DP.2 🟢 Sunday to Saturday
Fill the edit-distance table for *sunday* → *saturday* and give an optimal edit script.

### DP.3 🟢 LCS by hand
Find the length of a longest common subsequence of ABCBDAB and BDCABA, and one LCS.

### DP.4 🟢 Domino tilings
In how many ways can a $2 \times n$ strip be tiled with $1 \times 2$ dominoes? Give the recurrence and the value for $n = 10$.

### DP.5 🟡 Matrix chains
Multiplying a $p \times q$ by a $q \times r$ matrix costs $pqr$ scalar multiplications. For $A$ ($10 \times 30$), $B$ ($30 \times 5$), $C$ ($5 \times 60$), compare $(AB)C$ with $A(BC)$. Then give an $O(n^3)$ DP for the best parenthesisation of $n$ matrices.

### DP.6 🟡 Weighted interval scheduling
Intervals have start, finish and weight. Choose non-overlapping intervals of maximum total weight in $O(n\log n)$. Why doesn't the greedy earliest-finish rule work here?

### DP.7 🟡 Ways to make change
How many ways are there to make 100 cents from coins of 1, 5, 10 and 25 (order doesn't matter)? Give the DP and explain why the loop over coins must be the outer loop.

### DP.8 🟡 Unbounded knapsack
With unlimited copies of each item, write the recurrence over capacity alone. Then explain why, with a one-dimensional array, iterating capacity *upwards* solves the unbounded problem and *downwards* the 0/1 problem.

### DP.9 🔴 Travelling salesman in $O(n^2 2^n)$
Give the Held–Karp DP: subproblems indexed by a set of visited cities and the current city. Count the subproblems and the work per subproblem, and compare with $(n - 1)!$ for $n = 20$.

### DP.10 🔴 Alignment in linear space
Hirschberg's algorithm finds an optimal edit script in $O(mn)$ time and $O(m + n)$ space. Using the fact that one row of the table can be computed in linear space from either end, describe the divide-and-conquer and show its time is still $O(mn)$.

### DP.11 🟣 Patience sorting
Prove that the $O(n\log n)$ LIS algorithm of §7 is correct: $T$ stays strictly increasing, $T[k]$ is the smallest possible tail of an increasing subsequence of length $k + 1$, and $|T|$ is the LIS length.

### DP.12 🟣 The forward algorithm
For a hidden Markov model, prove that $\alpha_t(s) = B(s, o_t)\sum_q \alpha_{t-1}(q)A(q, s)$ with $\alpha_1(s) = \pi(s)B(s, o_1)$ computes $\alpha_t(s) = P(o_{1..t}, s_t = s)$, stating where the Markov and output-independence assumptions are used.

### DP.13 🔁 Shortest paths as DP
(Callback to graph search.) Show that shortest paths in a DAG are a DP over a topological order, and that Dijkstra's algorithm is a DP whose evaluation order is discovered on the fly. Why can't Dijkstra's order be fixed in advance?

### DP.14 💻 Spelling suggestions
Implement edit distance with traceback. Given a list of 10,000 words, suggest the closest words to a misspelling. Then speed it up by abandoning a row as soon as its minimum exceeds the best distance found so far, and measure the gain.

---

## Solutions

<details><summary>DP.1</summary>

$C(0) = C(1) = 1$ and $C(n) = 1 + C(n - 1) + C(n - 2)$. Then $C(n) + 1$ satisfies the Fibonacci recurrence with $C(0) + 1 = C(1) + 1 = 2$, so $C(n) + 1 = 2F_{n+1}$ and $C(n) = 2F_{n+1} - 1$. For $n = 30$: $2 \cdot 1{,}346{,}269 - 1 = 2{,}692{,}537$.
</details>

<details><summary>DP.2</summary>

The distance is 3: keep s, insert a, insert t, keep u, substitute n → r, keep d, a, y. (The table's last row ends in 3; one traceback gives exactly these steps.)
</details>

<details><summary>DP.3</summary>

Length 4; for example BCBA (B, C, B, A appear in that order in both). BDAB and BCAB also work: LCS is not unique.
</details>

<details><summary>DP.4</summary>

The left end is covered either by one vertical domino (leaving $2 \times (n - 1)$) or by two horizontal ones stacked (leaving $2 \times (n - 2)$): $T(n) = T(n - 1) + T(n - 2)$, $T(0) = T(1) = 1$, so $T(n) = F_{n+1}$ and $T(10) = 89$.
</details>

<details><summary>DP.5</summary>

$(AB)C$: $10 \cdot 30 \cdot 5 + 10 \cdot 5 \cdot 60 = 1500 + 3000 = 4500$. $A(BC)$: $30 \cdot 5 \cdot 60 + 10 \cdot 30 \cdot 60 = 9000 + 18000 = 27000$, six times more. With $A_i$ of size $p_{i-1} \times p_i$: $m[i][j] = \min_{i \le k < j} \bigl(m[i][k] + m[k+1][j] + p_{i-1}p_kp_j\bigr)$, $m[i][i] = 0$: the last multiplication splits the chain at some $k$. $O(n^2)$ subproblems, $O(n)$ choices each: $O(n^3)$, filled by increasing chain length.
</details>

<details><summary>DP.6</summary>

Sort by finish time; let $p(j)$ be the last interval finishing before $j$ starts (binary search). $\text{OPT}(j) = \max(\text{OPT}(j - 1),\ w_j + \text{OPT}(p(j)))$: either $j$ is out, or it is in and everything overlapping it is out. $O(n\log n)$ for sorting and the searches, $O(n)$ for the table. Greedy fails because one heavy interval can be worth more than many light ones: a weight-10 interval overlapping two disjoint weight-1 intervals that finish earlier.
</details>

<details><summary>DP.7</summary>

242. $W_c(x)$ = number of ways to make $x$ using only the first $c$ coin types: $W_c(x) = W_{c-1}(x) + W_c(x - v_c)$. In code: `w = [1] + [0]*100; for v in coins: for x in range(v, 101): w[x] += w[x - v]`. With coins outer, each multiset is counted once, in the order of coin types; with amounts outer, the loop counts ordered sequences ($1 + 5$ and $5 + 1$ separately). (With a 50-cent coin as well, 292.)
</details>

<details><summary>DP.8</summary>

$U(c) = \max\bigl(0, \max_{i : w_i \le c} U(c - w_i) + v_i\bigr)$. In the 1-D array version of the item-by-item update `K[c] = max(K[c], K[c - w] + v)`, going upwards reads `K[c - w]` *after* it has been updated for the same item, so the item can be used again: unbounded. Going downwards reads it before, the value from the previous item: each item at most once.
</details>

<details><summary>DP.9</summary>

$C(S, j)$ = cheapest path that starts at city 1, visits exactly the set $S \ni 1, j$, and ends at $j$. $C(\{1, j\}, j) = d(1, j)$ and $C(S, j) = \min_{i \in S \setminus\{1, j\}} C(S \setminus\{j\}, i) + d(i, j)$; the tour is $\min_j C(\text{all}, j) + d(j, 1)$. About $2^{n-1} \cdot n$ subproblems with $O(n)$ work each: $O(n^2 2^n)$. For $n = 20$: $20^2 \cdot 2^{20} \approx 4.2 \times 10^8$ against $19! \approx 1.2 \times 10^{17}$. Still exponential, as expected for an NP-hard problem, but feasible where brute force is hopeless.
</details>

<details><summary>DP.10</summary>

Split $a$ at its middle $i = m/2$. Compute the row $D[i][\cdot]$ of distances from $a_{1..i}$ to every prefix of $b$ (forward, linear space) and the distances from $a_{i+1..m}$ to every suffix of $b$ (backward). The optimal script passes through row $i$ at the column $j$ minimising their sum; recurse on $(a_{1..i}, b_{1..j})$ and $(a_{i+1..m}, b_{j+1..n})$. Time: the top level costs $cmn$, and the two subproblems have total area $(m/2)n$, so the costs are $cmn(1 + 1/2 + 1/4 + \dots) \le 2cmn$. Space is linear at every level.
</details>

<details><summary>DP.11</summary>

Invariant (after processing a prefix): for each $k < |T|$, $T[k]$ is the minimum tail over increasing subsequences of length $k + 1$, and none of length $|T| + 1$ exists. Such minimum tails are strictly increasing in $k$ (drop the last element of an optimal length-$(k + 2)$ subsequence to get a length-$(k + 1)$ one with a smaller tail). A new element $x$ extends a length-$(k+1)$ subsequence iff $T[k] < x$; so the longest it can end is $k^* + 1$ where $k^*$ is the first index with $T[k^*] \ge x$, and it gives a tail $x \le T[k^*]$ at length $k^* + 1$; no other $T$ entry can improve (for $k > k^*$, $x$ can only end subsequences of length $\le k^* + 1$). Replacing $T[k^*]$ by $x$ (or appending) restores the invariant. At the end the LIS is $|T|$.
</details>

<details><summary>DP.12</summary>

Induction on $t$. $P(o_{1..t}, s_t = s) = \sum_q P(o_{1..t-1}, s_{t-1} = q)\,P(s_t = s \mid s_{t-1} = q, o_{1..t-1})\,P(o_t \mid s_t = s, s_{t-1} = q, o_{1..t-1})$. The Markov property gives $P(s_t = s \mid s_{t-1} = q, o_{1..t-1}) = A(q, s)$, and output independence (each observation depends only on the current state) gives $P(o_t \mid \dots) = B(s, o_t)$. The first factor is $\alpha_{t-1}(q)$ by induction.
</details>

<details><summary>DP.13</summary>

In a DAG, $\delta(s, v) = \min_{(u, v)} \delta(s, u) + w(u, v)$, and every $u$ precedes $v$ topologically: a DP in that order (GS.5). In a general graph with non-negative weights the same recurrence holds, but the subproblem graph, "$\delta(s, v)$ depends on $\delta(s, u)$", has cycles. Dijkstra finds an order in which each value is final before use: increasing distance. That order depends on the distances themselves, so it can't be known before the computation; it is discovered by the priority queue.
</details>

<details><summary>DP.14</summary>

A typical result: the full table for every word costs $\sum |w| \cdot |q|$ cell updates, around $10^4 \cdot 8 \cdot 8 \approx 6 \times 10^5$; early abandoning (a row's minimum never decreases further down, so once it exceeds the best so far the word can't win) cuts this by a large factor once a good candidate is found. Sorting candidates by length difference first helps more, since $|\,|a| - |b|\,|$ is a lower bound on the distance. Real spell checkers add a trie or a BK-tree so most words are never compared.
</details>
