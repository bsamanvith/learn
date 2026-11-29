# Greedy algorithms

The tour made locally best choices and saw some rules win and others lose. This text gives the two proof
patterns that separate them, "greedy stays ahead" and the exchange argument, applies them to interval
scheduling, scheduling with deadlines and Huffman coding, and then proves the theorem behind all of
it: greedy is optimal for every weight function exactly on matroids.

Notation: intervals $I_j = [s_j, f_j)$, half-open so that touching intervals don't overlap; for
codes, symbol frequencies $p_1, \dots, p_n$ summing to 1 and codeword lengths $\ell_i$; entropy
$H = -\sum_i p_i\log_2 p_i$.

## 1. Hook: rules that sound right

Ask a room of people how to fit the most meetings into one room and you will hear "start with the
earliest", "start with the shortest", "start with the one that clashes least". All three are wrong: the
sim runs them on 300 random sets of ten intervals and they find an optimum 207, 279 and 300 times out of 300,
and each has a hand-built input on which it fails. The fourth rule, "earliest finish", is optimal on
every input, and the difference is not visible from how plausible the rules sound. It is visible from
whether a proof exists. Greedy algorithms are where an algorithm designer learns to distrust intuition.

## 2. Intuition: never regret, or never fall behind

A greedy algorithm commits. Once it takes an interval, a codeword merge or an edge, the choice is final. For
that to be safe, the choice must be one that *some* optimal solution also makes, and after making it
the remaining problem must be the same kind of problem. Then, by induction, greedy is optimal.

There are two ways to see that a choice is safe. **Stay ahead:** measure progress after each step (for
intervals, "how early is the room free again"), and show greedy's progress is never behind any other
solution's. **Exchange:** take any optimal solution that disagrees with greedy's first choice and swap
in greedy's choice; if the result is still feasible and no worse, greedy's choice was safe.

Where the picture misleads: it suggests a local "best" choice is the natural one. The proofs show what
the right local criterion is, and it is often not the one that looks best (finish time, not length or
conflicts; least frequent pair, not most frequent symbol).

## 3. Definitions

**Greedy algorithm.** Builds a solution by repeatedly adding the element that is best according to a
fixed rule, among those that keep the partial solution feasible, and never removes an element.

**Interval scheduling.** Given intervals, find a largest subset of pairwise disjoint ones.

**Scheduling to minimise lateness.** Jobs with lengths $t_j$ and deadlines $d_j$ run back to back on one
machine; job $j$ finishing at $C_j$ has lateness $\max(0, C_j - d_j)$; minimise the maximum lateness.

**Prefix code.** An assignment of binary codewords to symbols in which no codeword is a prefix of
another, so a concatenation decodes uniquely left to right; equivalently, the leaves of a binary tree.
Its cost is $L = \sum_i p_i\ell_i$, the expected codeword length.

**Matroid.** A finite set $E$ with a family $\mathcal{I}$ of *independent* subsets such that
(i) $\emptyset \in \mathcal{I}$; (ii) subsets of independent sets are independent (hereditary);
(iii) if $A, B \in \mathcal{I}$ and $|A| < |B|$, some $x \in B \setminus A$ has $A \cup \{x\} \in \mathcal{I}$
(exchange). Maximal independent sets are **bases**.

## 4. Worked examples

### (a) Earliest finish, by hand

Intervals $[0, 10), [1, 3), [4, 6), [7, 9), [11, 13)$. Sorted by finish: $[1,3), [4,6), [7,9), [0,10), [11,13)$.
Take $[1, 3)$; $[4, 6)$ starts after 3, take it; $[7, 9)$, take it; $[0, 10)$ overlaps, skip; $[11, 13)$, take
it. Four intervals, the optimum. Earliest start takes $[0, 10)$ first, which blocks the middle three, and
ends with 2. This is "trap 1" in the figure.

### (b) Three counterexamples

- *Shortest first:* $[0, 5), [6, 11), [4, 7), [12, 14)$. Shortest is $[12, 14)$, then $[4, 7)$, which overlaps both long ones: 2 intervals, against 3 from $[0, 5), [6, 11), [12, 14)$.
- *Fewest conflicts:* a top row $[0,2), [3,5), [6,8), [9,11)$; a bridge $[4.5, 6.5)$ meeting only the middle two; three copies of $[1.5, 3.5)$ over the first gap and three of $[7.5, 9.5)$ over the last. The bridge has 2 conflicts, fewer than anything else, but taking it kills two of the four top intervals: the rule ends with 3 against the optimal 4.
- *Earliest start:* example (a).

### (c) Earliest deadline first

Jobs (length, deadline): (3, 6), (2, 8), (1, 9), (4, 9), (3, 14), (2, 15). In deadline order they finish at 3, 5,
6, 10, 13, 15, with lateness 0, 0, 0, 1, 0, 0: maximum 1. Trying all 720 orders confirms 1 is optimal. Doing
the shortest job first instead gives maximum lateness 6: the long job with the early deadline waits.

### (d) Huffman's algorithm

Frequencies a 45, b 13, c 12, d 16, e 9, f 5 (per cent). Merge the two smallest each time:
f + e = 14; c + b = 25; 14 + d = 30; 25 + 30 = 55; a + 55 = 100. Reading the tree: a = 0, c = 100, b = 101,
f = 1100, e = 1101, d = 111. Cost $L = 0.45 \cdot 1 + (0.13 + 0.12 + 0.16) \cdot 3 + (0.09 + 0.05) \cdot 4 = 2.24$
bits per symbol, against 3 for fixed length; the entropy is $H \approx 2.220$. A brute-force search over all
length assignments satisfying Kraft's inequality confirms 2.24 is optimal.

## 5. Faded example

Prove the earliest-deadline-first schedule minimises maximum lateness, by an exchange argument. An
*inversion* in a schedule is a pair of jobs $i, j$ with $d_i < d_j$ but $j$ scheduled before $i$.

1. A schedule with no inversions and no idle time has the jobs in $\underline{\quad}$ order (ties in any order), and all such schedules have the same maximum lateness.
2. If a schedule has an inversion, it has one between two $\underline{\quad}$ jobs.
3. Swapping those two jobs $j, i$ (now $i$ first) leaves every other job's finishing time $\underline{\quad}$, and $i$ now finishes earlier.
4. After the swap, $j$ finishes when $i$ used to, at time $C$, and its lateness $C - d_j$ is at most the old lateness of $i$, $C - d_i$, because $\underline{\quad}$.
5. So swapping removes one inversion without increasing the maximum lateness; repeating turns an optimal schedule into EDF.

<details><summary>Answers</summary>

1. deadline. 2. adjacent (in any sequence with an out-of-order pair, some adjacent pair is out of order). 3. unchanged. 4. $d_j > d_i$. So EDF's maximum lateness equals that of an optimal schedule.

</details>

## 6. Quick checks

1. Why is the fractional knapsack (you may take part of an item) solved by greedy, when 0/1 knapsack isn't?
2. In a Huffman code, can a symbol with a higher frequency get a longer codeword than a symbol with lower frequency?
3. Is "all subsets of size at most $k$" of a set a matroid? What does greedy do on it?
4. Interval *partitioning*: assign every interval to a room using as few rooms as possible. What is a lower bound on the number of rooms, and does greedy meet it?

<details><summary>Answers</summary>

1. Take items in decreasing value per unit weight, the last one fractionally. An exchange argument works because any amount of weight can be moved from a worse item to a better one. With whole items, a dense item can waste capacity that two others would fill (the DP chapter's 9 against 8).
2. No, in an optimal code: if $p_i > p_j$ but $\ell_i > \ell_j$, swapping their codewords lowers $L$ by $(p_i - p_j)(\ell_i - \ell_j) > 0$.
3. Yes, the *uniform matroid*: exchange holds since a smaller set can always take another element. Greedy picks the $k$ heaviest elements, which is optimal.
4. The *depth*, the largest number of intervals containing a common point. Processing intervals by start time and putting each into any room free at that time (a new one if none) uses exactly depth many rooms.

</details>

## 7. Theory

### Interval scheduling

**Theorem 1.** The earliest-finish greedy algorithm returns a maximum set of disjoint intervals, in
$O(n\log n)$ time.

*Proof.* Let greedy choose $g_1, \dots, g_k$ and let $o_1, \dots, o_m$ be any disjoint set, both sorted by
finish time. **Greedy stays ahead:** $f(g_r) \le f(o_r)$ for $r \le k$. For $r = 1$, $g_1$ has the earliest finish
of all. For $r > 1$, $o_r$ starts at or after $f(o_{r-1}) \ge f(g_{r-1})$, so $o_r$ is disjoint from
$g_1, \dots, g_{r-1}$ and was available at step $r$; greedy chose the earliest finisher available, so
$f(g_r) \le f(o_r)$. If $m > k$, then $o_{k+1}$ starts after $f(o_k) \ge f(g_k)$ and was available after step $k$,
contradicting that greedy stopped. So $k \ge m$. Time: sort by finish, then one pass keeping the last
finish time. $\square$

### Exchange arguments

The faded example is the template: define a measure of disagreement with greedy (inversions), show
that any optimal solution that disagrees can be modified to disagree less without getting worse, and
conclude that greedy's solution is optimal. It proves EDF scheduling (Theorem 2 below), the cut property
of minimum spanning trees, the fractional knapsack, and Huffman's algorithm.

**Theorem 2.** Earliest deadline first minimises the maximum lateness.

*Proof.* There is an optimal schedule with no idle time. Among optimal schedules without idle time, take
one with the fewest inversions. If it has any, it has an adjacent one, and swapping it does not increase
the maximum lateness (faded example) and reduces inversions, a contradiction. So some optimal schedule
has no inversions, and all inversion-free schedules have the same maximum lateness as EDF (jobs with
equal deadlines can be reordered without changing the maximum: the last of them finishes at the same
time). $\square$

### Huffman codes

**Kraft's inequality.** Lengths $\ell_1, \dots, \ell_n$ are those of some prefix code iff
$\sum_i 2^{-\ell_i} \le 1$. (A codeword of length $\ell$ at depth $\ell$ of the complete binary tree blocks a
$2^{-\ell}$ fraction of the leaves at maximum depth.)

**Theorem 3.** Huffman's algorithm produces a prefix code of minimum expected length.

*Proof.* Induction on $n$; $n = 2$ is clear. **Lemma A (exchange):** some optimal code has the two least
frequent symbols $x, y$ as sibling leaves at maximum depth. In an optimal tree every internal node has two
children (else shorten), so a deepest leaf has a sibling. Swap $x$ and $y$ into those two deepest positions:
since $p_x, p_y$ are the smallest frequencies and those positions are the deepest, each swap changes $L$ by
$(p_x - p_a)(\ell_a - \ell_x) \le 0$. **Lemma B:** replace $x, y$ by one symbol $z$ with $p_z = p_x + p_y$. Any
code for the reduced alphabet extends to the original by giving $z$'s leaf two children, and
$L = L' + p_x + p_y$. Conversely a code in which $x, y$ are siblings contracts to one for the reduced alphabet with
$L' = L - p_x - p_y$. Huffman's first merge is exactly this reduction, and by induction it then builds an optimal
reduced code; by Lemmas A and B, extending it gives an optimal code. $\square$

**Theorem 4.** The optimal expected length satisfies $H \le L < H + 1$.

*Proof.* Lower bound: by Kraft, $q_i = 2^{-\ell_i}/\sum_j 2^{-\ell_j}$ is a distribution, and
$L - H = \sum_i p_i\log_2(p_i/2^{-\ell_i}) = D(p\,\|\,q) - \log_2\sum_j 2^{-\ell_j} \ge 0$ by Gibbs' inequality and Kraft.
Upper bound: the lengths $\ell_i = \lceil -\log_2 p_i\rceil$ satisfy Kraft, and give
$L < \sum_i p_i(-\log_2 p_i + 1) = H + 1$. Huffman is at least as good. $\square$

On English letter frequencies the sim's Huffman code averages 4.206 bits per letter against an entropy of
4.177; coding pairs or longer blocks of symbols, or using arithmetic coding, closes the gap.

### Matroids: exactly where greedy works

The **greedy algorithm on a weighted family** $(E, \mathcal{I}, w)$ with $w \ge 0$: sort $E$ by decreasing weight;
start with $S = \emptyset$; add each element if $S$ stays independent.

**Theorem 5 (Rado 1957, Edmonds 1971).** Let $\mathcal{I}$ be a nonempty hereditary family on $E$. The greedy
algorithm finds a maximum-weight independent set for every weight function $w \ge 0$ iff $(E, \mathcal{I})$
is a matroid.

*Proof.* ($\Leftarrow$) Let greedy pick $g_1, g_2, \dots, g_k$ in order and let $o_1, \dots, o_m$ be an independent set
sorted by decreasing weight. By exchange all bases have the same size, and greedy returns a base, so we may take
$m \le k$. Claim: $w(g_r) \ge w(o_r)$ for each $r \le m$. If not, take the first $r$ with $w(g_r) < w(o_r)$. The sets
$\{g_1, \dots, g_{r-1}\}$ and $\{o_1, \dots, o_r\}$ are independent with sizes $r - 1 < r$, so some $o_j$, $j \le r$, can be
added to the first. Then $w(o_j) \ge w(o_r) > w(g_r)$, and $o_j$ was considered by greedy before $g_r$; when it was,
greedy's set was a subset of $\{g_1, \dots, g_{r-1}\}$, to which adding $o_j$ is independent (hereditary), so greedy
would have taken it. Contradiction. Summing, $w(G) \ge w(O)$.

($\Rightarrow$) Suppose exchange fails: $A, B \in \mathcal{I}$, $|A| < |B|$, and no $x \in B \setminus A$ extends $A$. Set
$w = 1 + \varepsilon$ on $A$, $w = 1$ on $B \setminus A$, and 0 elsewhere, with $\varepsilon$ small enough that
$|A|(1 + \varepsilon) < |B|$. Greedy takes all of $A$ first, then can add nothing from $B \setminus A$, so its weight is
at most $|A|(1 + \varepsilon) < |B| \le w(B)$: not optimal. $\square$

**Examples.** Forests of a graph (the *graphic matroid*): exchange holds because a forest with more edges has
fewer components, so some of its edges join two components of the smaller one. Greedy on the graphic matroid
with weights negated is Kruskal's minimum spanning tree algorithm. Linearly independent sets of vectors (the
*linear matroid*): exchange is the Steinitz exchange lemma from linear algebra. Matchings are not a matroid: in
the path $a\text{–}b\text{–}c\text{–}d$, $\{bc\}$ and $\{ab, cd\}$ violate exchange, and greedy with weights 3, 4, 3
finds 4 against 6. On 300 random graphs the sim finds greedy optimal for forests every time, and for matchings
only 184 times.

## 8. Pitfalls

- **Trusting a plausible rule.** Three of the four interval rules fail. Look for a counterexample before looking for a proof, and believe neither without the other.
- **Proving only that greedy is good, not that it is optimal.** "The first choice is the best possible first choice" is not a proof; you need that some optimal solution contains it and the remainder is the same problem.
- **Ties.** Proofs often need a consistent tie-breaking rule; with equal finish times or equal frequencies, check the argument still goes through.
- **Greedy coin change on arbitrary coins.** It is optimal for canonical systems like US coins, wrong for $\{1, 3, 4\}$, and deciding which systems are canonical is itself a nontrivial algorithm.
- **Confusing greedy with heuristic.** Greedy is often a decent heuristic for NP-hard problems (set cover gets within a factor $\ln n$), but then you need an approximation proof, not an optimality proof.

## 9. Simulation

[`sims/greedy.py`](/computing/algorithms/greedy-algorithms/sims/greedy/) runs the four interval rules on 300 random
sets of ten intervals against brute force (optimal 300, 207, 279 and 300 times), and on the three
counterexamples; checks earliest deadline first against all 720 orders of example (c); builds the Huffman code of
example (d) and checks it against all Kraft-feasible lengths, and builds one for English letters (4.206 bits
against entropy 4.177); and compares greedy with brute force for maximum-weight forests (always optimal) and
matchings (184 of 300).

## 12. Connections

- **← <Ref to="computing/algorithms/sorting-and-search">sorting</Ref>:** most greedy algorithms are "sort by the rule, then one pass", so they run in $O(n\log n)$.
- **← <Ref to="computing/data-structures/heaps-and-priority-queues">priority queues</Ref>:** Huffman's algorithm runs in $O(n\log n)$ with a heap of subtrees.
- **→ <Ref to="math/information/coding-and-compression">coding and compression</Ref>:** Huffman codes are optimal symbol codes, within one bit of entropy; arithmetic coding removes the bit.
- **→ <a href="/computing/algorithms/minimum-spanning-trees/">minimum spanning trees</a>:** Kruskal is greedy on the graphic matroid, and the cut property is an exchange argument.
- **→ <a href="/computing/algorithms/dynamic-programming/">dynamic programming</a>:** when no greedy choice is provably safe (0/1 knapsack, weighted intervals, coin change), DP tries all choices.
- **→ <a href="/computing/algorithms/approximation-algorithms/">approximation algorithms</a>:** greedy set cover and other greedy heuristics with provable ratios.

## Further reading

- Kleinberg and Tardos, *Algorithm Design*, ch. 4: the standard source for "greedy stays ahead" and exchange arguments.
- Cormen, Leiserson, Rivest and Stein, *Introduction to Algorithms* (4th ed.), ch. 15: activity selection, Huffman codes; matroids are in the 3rd edition's §16.4.
- Erickson, *Algorithms*, ch. 4: greedy algorithms with careful proofs; free online.
- Cover and Thomas, *Elements of Information Theory*, ch. 5: Kraft, Huffman and the entropy bound.
- Oxley, *Matroid Theory*: the full theory, for the curious.
