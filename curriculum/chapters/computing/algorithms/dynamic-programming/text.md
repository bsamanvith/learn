# Dynamic programming

The tour turned exponential recursions into tables. This text makes the method precise: what
optimal substructure and overlap mean, why memoisation and tables compute the same thing, how to
prove a recurrence correct, and how to read off running times. It then works the classic examples,
the sequence recurrences behind hidden Markov models, and Bellman's principle, which leads straight
into reinforcement learning.

Notation: strings $a = a_1\dots a_m$ and $b = b_1\dots b_n$, with prefixes $a_{1..i}$; $[P]$ is 1 if $P$
holds and 0 otherwise.

## 1. Hook: 2.7 million calls or 31

The two-line recursive Fibonacci makes 2,692,537 calls to compute $F_{30} = 832{,}040$, and the count
grows like $\varphi^n$ with $\varphi \approx 1.618$; $F_{60}$ would take hours. Yet there are only 31 distinct
questions in the computation of $F_{30}$. Cache the answers and it is instant. The same move, at larger
scale, aligns genomes, checks spelling, typesets paragraphs, decodes speech, parses sentences and
computes the value of every state in a Markov decision process.

## 2. Intuition: a ledger of answered questions

Imagine solving a problem by asking assistants smaller questions, who ask smaller questions in turn.
Without coordination, thousands of assistants independently work out the same sub-answers. Dynamic
programming adds a ledger: before working on a question, look it up; after answering, write it down.
Now each distinct question is answered once, and the total work is the size of the ledger times the
work per entry.

Two things must hold for this to help. The answer must be *assemblable* from answers to smaller
questions of the same kind, and the questions must *repeat*. The hard part is choosing which
questions to ask: "the edit distance between the first $i$ letters of one word and the first $j$ of
the other" works; "the edit distance between arbitrary substrings" works too but makes the ledger
larger than needed.

Where the picture misleads: it suggests DP is just caching. The real content is the recurrence, a
small theorem saying the optimum over exponentially many solutions decomposes into an optimum over a
few choices, each followed by an optimal solution of a subproblem. That has to be proved, and for
some problems it is false (§7).

## 3. Definitions

**Subproblem family.** A finite set $\mathcal{S}$ of instances, containing the original, with a value
$\text{OPT}(x)$ for each $x \in \mathcal{S}$.

**Recurrence.** For each $x \in \mathcal{S}$ either a base value or
$\text{OPT}(x) = \text{best}_{c \in C(x)} \; g\bigl(c, \text{OPT}(y_1(c)), \dots, \text{OPT}(y_k(c))\bigr)$, where
the *choices* $C(x)$ are finite and each $y_i(c)$ is a smaller subproblem.

**Subproblem graph.** The directed graph on $\mathcal{S}$ with an edge $x \to y$ whenever $y$ appears in
the recurrence for $x$. It must be acyclic for the recurrence to be well founded.

**Optimal substructure.** The recurrence is correct: some optimal solution of $x$ consists of a choice
$c$ followed by optimal solutions of the $y_i(c)$.

**Overlap.** The subproblem graph has many more paths than vertices, so naive recursion revisits
vertices.

**Memoisation (top down).** Recursion with a dictionary of computed values, checked on entry.
**Tabulation (bottom up).** Computing $\text{OPT}$ for all of $\mathcal{S}$ in a topological order of the
subproblem graph (dependencies first).

**Edit distance.** The minimum number of single-character insertions, deletions and substitutions
turning $a$ into $b$. **LCS.** The longest sequence that is a subsequence of both.

## 4. Worked examples

### (a) Edit distance: kitten → sitting

$D[i][0] = i$ (delete everything), $D[0][j] = j$ (insert everything), and for $i, j \ge 1$
$$D[i][j] = \min\bigl(D[i-1][j] + 1,\ D[i][j-1] + 1,\ D[i-1][j-1] + [a_i \ne b_j]\bigr).$$

| | ε | s | i | t | t | i | n | g |
|---|---|---|---|---|---|---|---|---|
| **ε** | 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 |
| **k** | 1 | 1 | 2 | 3 | 4 | 5 | 6 | 7 |
| **i** | 2 | 2 | 1 | 2 | 3 | 4 | 5 | 6 |
| **t** | 3 | 3 | 2 | 1 | 2 | 3 | 4 | 5 |
| **t** | 4 | 4 | 3 | 2 | 1 | 2 | 3 | 4 |
| **e** | 5 | 5 | 4 | 3 | 2 | 2 | 3 | 4 |
| **n** | 6 | 6 | 5 | 4 | 3 | 3 | 2 | 3 |

The answer is $D[6][7] = 3$. Trace back which term achieved each minimum. The corner came from its
left neighbour ($2 + 1$): insert g. Then six diagonal steps: n = n, e → i, t = t, t = t, i = i, k → s.
Edit script: substitute k → s, substitute e → i, insert g.

### (b) 0/1 knapsack

Items (weight, value): (1, 1), (3, 4), (4, 5), (5, 7); capacity 7. $K[i][c]$ is the best value from the
first $i$ items with capacity $c$: $K[i][c] = \max(K[i-1][c],\ K[i-1][c - w_i] + v_i)$, the second only if
$w_i \le c$.

| $i \backslash c$ | 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 |
|---|---|---|---|---|---|---|---|---|
| 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| 1 | 0 | 1 | 1 | 1 | 1 | 1 | 1 | 1 |
| 2 | 0 | 1 | 1 | 4 | 5 | 5 | 5 | 5 |
| 3 | 0 | 1 | 1 | 4 | 5 | 6 | 6 | 9 |
| 4 | 0 | 1 | 1 | 4 | 5 | 7 | 8 | 9 |

$K[4][7] = 9$. Recovery: $K[4][7] = K[3][7]$, so item 4 is not needed; $K[3][7] \ne K[2][7]$, so take
item 3 (weight 4) and continue from $K[2][3] = 4$, which differs from $K[1][3] = 1$: take item 2. Optimal
set: weights 3 and 4, value 9. The greedy rule "best value per unit weight first" takes the weight-5 item
(1.4 per unit) and then the weight-1 item, for 8.

### (c) Coin change

Coins $\{1, 3, 4\}$: the fewest coins making $x$ is $N(x) = 1 + \min_{c \le x} N(x - c)$, $N(0) = 0$. Then
$N(6) = 2$ ($3 + 3$), while greedy (largest coin first) uses $4 + 1 + 1$. For amounts up to 30, greedy is
wrong exactly at 6, 10, 14, …, 30. For US coins $\{1, 5, 10, 25\}$ the sim checks greedy is optimal for every
amount up to 500; whether greedy works depends on the coin system, and DP never does.

### (d) Longest increasing subsequence

For $3, 1, 4, 1, 5, 9, 2, 6, 5, 3, 5, 8, 9, 7, 9$ let $L[i]$ be the length of the longest strictly
increasing subsequence *ending at* position $i$: $L[i] = 1 + \max\{L[j] : j < i,\ x_j < x_i\}$ (or 1). The
values are $1, 1, 2, 1, 3, 4, 2, 4, 3, 3, 4, 5, 6, 5, 6$, so the LIS has length 6, for example
$1, 4, 5, 6, 8, 9$. "Ending at $i$" is the key choice of subproblem: "the LIS of the first $i$ elements"
doesn't have a usable recurrence, because extending it depends on its last element.

### (e) Viterbi on a two-state model

States Healthy (H) and Fever (F); start probabilities 0.6, 0.4; transitions H→H 0.7, H→F 0.3, F→H
0.4, F→F 0.6; emissions for (normal, cold, dizzy): H (0.5, 0.4, 0.1), F (0.1, 0.3, 0.6). Observations:
normal, cold, dizzy. $V_1(H) = 0.6 \cdot 0.5 = 0.3$, $V_1(F) = 0.4 \cdot 0.1 = 0.04$. Then
$V_2(H) = \max(0.3 \cdot 0.7, 0.04 \cdot 0.4)\cdot 0.4 = 0.084$, $V_2(F) = \max(0.3 \cdot 0.3, 0.04 \cdot 0.6)\cdot 0.3 = 0.027$,
$V_3(H) = \max(0.084 \cdot 0.7, 0.027 \cdot 0.4)\cdot 0.1 = 0.00588$,
$V_3(F) = \max(0.084 \cdot 0.3, 0.027 \cdot 0.6)\cdot 0.6 = 0.01512$. The best final state is F, and
following the argmaxes back: H, H, F, with probability 0.01512, which the sim confirms against all
eight sequences.

## 5. Faded example

Prove the edit-distance recurrence for $i, j \ge 1$. Take an optimal edit script from $a_{1..i}$ to $b_{1..j}$, and
look at what happens to the last characters. Line the edits up as an alignment: each column pairs a letter of
$a$ with a letter of $b$ (substitution or match), or a letter of $a$ with nothing (deletion), or nothing with a
letter of $b$ (insertion).

1. The last column of the alignment is one of three kinds: $a_i$ over $b_j$, $a_i$ over a gap, or a gap over $\underline{\quad}$.
2. Removing that column leaves an alignment of $a_{1..i-1}$ with $b_{1..j-1}$, of $a_{1..i-1}$ with $b_{1..j}$, or of $\underline{\quad}$, whose cost is the total cost minus $\underline{\quad}$, 1 or 1.
3. That remaining alignment must be optimal for its prefixes, because otherwise $\underline{\quad}$.
4. Hence $D[i][j]$ is the minimum of the three expressions, and conversely each expression is achievable, so equality holds.

<details><summary>Answers</summary>

1. $b_j$. 2. $a_{1..i}$ with $b_{1..j-1}$; $[a_i \ne b_j]$. 3. swapping in a cheaper alignment of the prefixes and keeping the last column would give a cheaper script for the whole, contradicting optimality. This "cut and paste" argument is the standard proof of optimal substructure.

</details>

## 6. Quick checks

1. How many subproblems does edit distance have, and how much work each? Total time and space?
2. You only need the edit distance, not the script. How much memory do you need?
3. Why is "longest simple path between two vertices" not solvable by the recurrence $\text{LP}(v) = \max_u \text{LP}(u) + w(u, v)$ in a general graph?
4. The Viterbi table holds products of many probabilities. What goes wrong numerically for long sequences, and the fix?

<details><summary>Answers</summary>

1. $(m+1)(n+1)$ subproblems, $O(1)$ each: $O(mn)$ time and space.
2. Two rows, $O(\min(m, n))$: each row depends only on the previous one. (Hirschberg's algorithm recovers the script too in linear space, by divide and conquer.)
3. The optimal path to $u$ might pass through $v$, so the pieces don't combine into a simple path: no optimal substructure. In a DAG it works, since paths are automatically simple.
4. Underflow to 0 after a few hundred steps. Work with log-probabilities: products become sums and max is unchanged.

</details>

## 7. Theory

### Memoisation and tabulation agree

**Theorem 1.** For a recurrence with an acyclic subproblem graph, memoised recursion and tabulation in
any topological order compute the same values; memoisation evaluates exactly the subproblems reachable
from the original. Each costs $O\bigl(\sum_{x} (1 + |C(x)| \cdot k)\bigr)$, that is, the number of
subproblems plus the total size of the recurrence's choices.

*Proof.* Both compute $\text{OPT}(x)$ from values of its successors, which are correct by induction along
the topological order (tabulation) or on the height of $x$ in the graph (memoisation, where a cache hit
returns a value computed earlier, by induction correct). Each subproblem's body runs once in each
scheme, so the costs are equal up to the $O(1)$ lookups. $\square$

So a DP's running time is read off the recurrence: edit distance $O(mn)$, knapsack $O(nW)$, LIS
$O(n^2)$, Viterbi $O(TS^2)$. Space is the size of the table, often reducible to the "frontier" that later
subproblems need.

### Proving a recurrence: cut and paste

The faded example is the template. Let $S$ be an optimal solution of $x$, and let $c$ be its first (or
last) decision. Removing $c$ leaves a solution $S'$ of $y(c)$. If $S'$ were not optimal for $y(c)$,
replacing it with a better one and putting $c$ back would improve $S$. So
$\text{OPT}(x) = \text{best}_c\, g(c, \text{OPT}(y(c)))$, provided **putting $c$ back is always allowed**:
the choice and the subproblem's solution don't interact. Longest simple paths fail exactly here
(Quick check 3).

### Knapsack is pseudo-polynomial

The 0/1 knapsack recurrence (example (b)) runs in $O(nW)$. The input size is $O(n\log(W + V))$ bits, so this
is exponential in the input size when $W$ is large. Knapsack is NP-hard, so no polynomial algorithm is
expected; DP gives a **pseudo-polynomial** one, polynomial in the numeric values. Swapping roles
(minimum weight for each total value) gives $O(nV)$, and rounding the values to multiples of
$\varepsilon v_{\max}/n$ turns that into a fully polynomial approximation scheme: value at least
$(1 - \varepsilon)\,\text{OPT}$ in $O(n^3/\varepsilon)$.

### LIS in $O(n\log n)$

Keep $T[k]$ = the smallest possible last element of an increasing subsequence of length $k + 1$ among
the elements seen so far. **Invariant:** $T$ is strictly increasing. A new element $x$ extends the longest
subsequence whose tail is $< x$; so find the first $T[k] \ge x$ by binary search and set $T[k] = x$ (or append
if none). This keeps $T$ increasing and the invariant true, and the LIS length is $|T|$ at the end:
$O(n\log n)$. (It is patience sorting: $T$ holds the top cards of the piles.)

### Sequences: Viterbi and forward

For a hidden Markov model with states $S$, transition matrix $A$, emission probabilities $B$ and initial
distribution $\pi$, the probability of a state path $s_1..s_T$ with the observations is
$\pi(s_1)B(s_1, o_1)\prod_{t \ge 2}A(s_{t-1}, s_t)B(s_t, o_t)$. The maximum over paths ending in state $s$ at
time $t$ satisfies
$$V_t(s) = B(s, o_t)\,\max_q V_{t-1}(q)A(q, s),$$
by cut and paste: the best path to $(t, s)$ ends with some $q \to s$, and its prefix must be the best path to
$(t - 1, q)$, because the factors after time $t - 1$ depend only on $q$. Replacing max with sum computes the
**forward** probabilities $\alpha_t(s) = P(o_{1..t}, s_t = s)$, whose total is the likelihood of the
observations. Both are $O(TS^2)$. CTC, the loss used to train speech recognisers without aligned
labels, is the forward algorithm on a small left-to-right model built from the target transcript.

### Bellman's principle and shortest paths

For a deterministic system with states $s$, actions $a$, costs $c(s, a)$ and successor $f(s, a)$,
the cost-to-go of an optimal policy satisfies the **Bellman equation**
$$V(s) = \min_a\bigl(c(s, a) + V(f(s, a))\bigr),\qquad V(\text{goal}) = 0.$$
Bellman's principle, "the remaining decisions must be optimal for the resulting state", is the cut and
paste argument. Shortest paths are this with vertices as states and edges as actions. When the graph is
a DAG, fill $V$ in reverse topological order. When it has cycles but no negative ones, iterate:
$V_k(s) = \min_a (c + V_{k-1}(f(s, a)))$ is the cheapest cost using at most $k$ steps, and
$n - 1$ iterations suffice. That is Bellman–Ford, a DP over "number of edges used", in $O(nm)$.
Floyd–Warshall is a DP over "which intermediate vertices are allowed": $d_k(i, j) =
\min(d_{k-1}(i, j),\ d_{k-1}(i, k) + d_{k-1}(k, j))$, all pairs in $O(n^3)$.

With random successors the equation becomes
$V(s) = \max_a\bigl(r(s, a) + \gamma\sum_{s'}P(s' \mid s, a)V(s')\bigr)$, which value iteration solves by
exactly this kind of repeated sweep: the starting point of reinforcement learning. The sim runs value
iteration on a 5 × 4 grid with walls; it converges in 5 sweeps to the shortest-path distances.

## 8. Pitfalls

- **Choosing subproblems that don't compose.** "LIS of the first $i$ elements" or "best route visiting a set of cities" without the current city: if the recurrence needs information the subproblem forgot, add it to the subproblem (ending at $i$; set plus last city).
- **Wrong fill order.** Bottom-up code that reads a cell before it is computed silently uses zeros. Check that every dependency precedes its user.
- **Unbounded memo keys.** Memoising on a mutable or huge argument (a whole list) wastes memory and can make lookups cost more than the computation. Key on indices.
- **Recursion depth.** Memoised recursion on $n = 10^5$ overflows Python's stack; tabulate.
- **Off-by-one in 0/1 knapsack with a 1-D array.** Iterating capacity upwards lets an item be used twice (that is the *unbounded* knapsack); iterate downwards.
- **Calling a pseudo-polynomial algorithm polynomial.** $O(nW)$ with $W = 2^{60}$ is hopeless.

## 9. Simulation

[`sims/dynamic_programming.py`](/computing/algorithms/dynamic-programming/sims/dynamic_programming/)
counts the 2,692,537 calls of naive $F_{30}$ against 31 memoised subproblems; prints the kitten/sitting
table and edit script; computes LCS lengths, including about $0.80n$ for random binary strings of
length 2000 (the Chvátal–Sankoff constant is about 0.8122; finite strings fall slightly short);
fills the knapsack table of §4(b) (9 against greedy's 8); finds the amounts where greedy coin change fails;
runs LIS both ways; checks Viterbi against brute force (H, H, F with probability 0.01512); and runs value
iteration on a small grid.

## 12. Connections

- **← <Ref to="computing/algorithms/complexity">complexity</Ref>:** DP is how exponential recursions become polynomial, and pseudo-polynomial is a complexity notion.
- **← <a href="/math/proof/induction/">induction and recursion</a>:** every DP correctness proof is an induction over the subproblem order.
- **→ <Ref to="rl/foundations/dynamic-programming">dynamic programming in RL</Ref>:** value iteration and policy iteration solve the stochastic Bellman equation.
- **→ <a href="/ml/probabilistic/hidden-markov-models/">hidden Markov models</a>:** Viterbi, forward and forward–backward are this chapter's recurrences.
- **→ <a href="/computing/algorithms/graph-search/">graph search</a>:** Bellman–Ford and DAG shortest paths are DP; Dijkstra is the case where a greedy order works.
- **→ <a href="/computing/algorithms/greedy-algorithms/">greedy algorithms</a>:** when one choice can be proved optimal in advance, no table is needed.

## Further reading

- Erickson, *Algorithms*, ch. 3: the clearest account of designing the recurrence first; free online.
- Kleinberg and Tardos, *Algorithm Design*, ch. 6: weighted interval scheduling, sequence alignment, knapsack, Bellman–Ford.
- Cormen, Leiserson, Rivest and Stein, *Introduction to Algorithms* (4th ed.), ch. 14.
- Bellman, *Dynamic Programming* (1957): the original, readable statement of the principle.
- Jurafsky and Martin, *Speech and Language Processing*, the HMM appendix: Viterbi and forward–backward in full.
