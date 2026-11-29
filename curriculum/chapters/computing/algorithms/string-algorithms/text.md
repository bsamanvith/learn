# String algorithms

The tour searched with KMP and rolling hashes, compared strings by dynamic programming, and matched regular
expressions with an NFA. This text proves the border structure behind KMP and its $2n$ bound, bounds
Rabin–Karp's collision probability, derives edit distance, global and local alignment and Hirschberg's
linear-space trick, and analyses Thompson's construction against backtracking.

Notation: an alphabet $\Sigma$; a text $T = t_1 \dots t_n$ and a pattern $P = p_1 \dots p_m$; $P_q = p_1 \dots p_q$ is the
prefix of length $q$ ($P_0$ is empty); $x \sqsupset y$ means $x$ is a suffix of $y$. A pattern **occurs at shift $s$** if
$t_{s+1} \dots t_{s+m} = P$.

## 1. Hook: a 4-gigabyte haystack

The human genome is about 3.1 billion letters. A sequencing machine produces millions of short reads that must
be located in it, allowing for a few errors; a plagiarism detector compares a submission with millions of
documents; `grep` scans gigabytes of logs for a regular expression; and a version-control system shows the
smallest set of edits between two files. A quadratic method is useless at this scale, and a method that is fast
"usually" can be knocked over by one bad input: in 2019 a single regular expression took down a large part of
Cloudflare's network for 27 minutes. String algorithms are where worst-case guarantees pay their rent.

## 2. Intuition: never forget what you've read

The naive matcher's waste is amnesia. After matching nine characters and failing on the tenth, it shifts the
pattern by one and rereads eight of them, although it already knows exactly what they are. KMP keeps that
knowledge in one number, how much of the pattern is still lined up, and a table that says how much remains
lined up after a mismatch. Rabin–Karp forgets in a different, cheaper way: it summarises each window in one
number and only looks closer when the summaries agree. Edit distance and alignment remember the best answer
for every pair of prefixes, and the regex simulation remembers every state the automaton could be in rather
than gambling on one.

Where the picture misleads: "KMP never rereads the text" suggests each character is compared once. It can be
compared several times (after a mismatch the same character is tried against shorter borders), but the total is
still at most $2n$, by an amortised argument.

## 3. Definitions

**Border.** A string $w$ is a border of $x$ if it is a proper prefix ($w \ne x$) and a suffix of $x$. The empty string is a border
of every nonempty string.

**Failure function.** $\pi[q] = $ the length of the longest border of $P_q$, for $1 \le q \le m$.

**Rolling hash.** For a prime $p$ and base $b \in \{0, \dots, p - 1\}$, with characters coded as integers in $[0, p)$:
$h(x_1 \dots x_m) = \sum_{i=1}^m x_i b^{m-i} \bmod p$.

**Edit distance** (Levenshtein). The minimum number of single-character insertions, deletions and substitutions
turning $a$ into $b$.

**Alignment.** A way of writing $a$ and $b$ one above the other with gaps (`-`) inserted, no column being two gaps.
With a score $\sigma(x, y)$ per column and gap score $g < 0$, a **global alignment** maximises the total over all of
$a$ and $b$; a **local alignment** maximises it over all pairs of substrings.

**Regular expression.** Built from $\varnothing$, $\varepsilon$ and single characters by union $r \mid s$, concatenation $rs$ and
Kleene star $r^*$; $r?$ abbreviates $r \mid \varepsilon$ and $r^+$ abbreviates $rr^*$.

## 4. Worked examples

### (a) A failure function

For $P = \texttt{ABABCABAB}$: $\pi[1] = 0$. $\texttt{AB}$: no border but the empty one, 0. $\texttt{ABA}$: border $\texttt{A}$, 1.
$\texttt{ABAB}$: $\texttt{AB}$, 2. $\texttt{ABABC}$: nothing ends in $\texttt C$ at the start, 0. Then $\texttt{A}$, $\texttt{AB}$,
$\texttt{ABA}$, $\texttt{ABAB}$ extend one at a time: 1, 2, 3, 4. So $\pi = 0, 0, 1, 2, 0, 1, 2, 3, 4$. Computing $\pi[5]$ shows
the method: the longest border of $P_4$ is $\texttt{AB}$, and $p_3 = \texttt A \ne \texttt C$; the next border of $P_4$ is
$\texttt{AB}$'s longest border, empty, and $p_1 = \texttt A \ne \texttt C$; so $\pi[5] = 0$.

### (b) KMP on the worst case for the naive method

$T = \texttt{A}^{21}\texttt{B}$, $P = \texttt{AAAAAB}$, $\pi = 0, 1, 2, 3, 4, 0$. After five $\texttt A$s KMP compares $t_6 = \texttt A$ with
$p_6 = \texttt B$ and fails; it falls back to $q = \pi[5] = 4$ and compares $t_6$ with $p_5 = \texttt A$: success, so $q = 5$ again.
Every later text character costs exactly two comparisons until the final $\texttt B$, which matches. Total 38,
against 102 for the naive method. On $\texttt{A}^{10000}$ and $\texttt{A}^{99}\texttt{B}$ the counts are 19,901 and 990,100.

### (c) Rabin–Karp with decimal digits

Text $2359023141526739921$, pattern $31415$, base 10, $p = 13$. $31415 \bmod 13 = 7$. The first window is
$23590 \equiv 8$; the next is $((8 - 2 \cdot 10^4)\cdot 10 + 2) \bmod 13 = 9$, which is indeed $35902 \bmod 13$. Hash 7 appears twice, at
shift 6 ($31415$, a match) and shift 12 ($67399$, a **spurious hit**, rejected by comparing digits).

### (d) A global alignment

$a = \texttt{GATTACAGATTACA}$, $b = \texttt{GACTATAGTTACA}$, with match $+1$, mismatch $-1$, gap $-2$:

```
GATTACAGATTACA
GACTATAG-TTACA
```

Eleven matches, two mismatches and one gap: $11 - 2 - 2 = 7$, the optimum. The local alignment of
$\texttt{TTTTTGATTACATTTTT}$ and $\texttt{CCCCGATTACACCCC}$ is the shared $\texttt{GATTACA}$, score 7, while their best global
alignment scores $-5$ because it must account for the unrelated flanks.

## 5. Faded example

Prove that every border of $P_q$ is one of $P_{\pi[q]}, P_{\pi[\pi[q]]}, \dots$, down to the empty string.

1. $P_{\pi[q]}$ is a border of $P_q$ by definition, and it is the $\underline{\quad}$ one.
2. Let $w$ be any border of $P_q$ shorter than $\pi[q]$. Both $w$ and $P_{\pi[q]}$ are suffixes of $P_q$, so $w$ is a suffix of $\underline{\quad}$.
3. $w$ is also a prefix of $P_{\pi[q]}$, since both are prefixes of $P$. So $w$ is a border of $\underline{\quad}$.
4. By induction on length, $w$ appears in the chain $\pi[\pi[q]], \pi[\pi[\pi[q]]], \dots$, because $\underline{\quad}$.

<details><summary>Answers</summary>

1. longest. 2. $P_{\pi[q]}$ (the shorter of two suffixes of the same string is a suffix of the longer). 3. $P_{\pi[q]}$, as it is shorter than it. 4. the claim applied to $P_{\pi[q]}$ (a shorter prefix) lists all its borders as its own chain, which is the tail of $P_q$'s chain.

</details>

## 6. Quick checks

1. What is the failure function of $\texttt{ABCABDABCABC}$?
2. How many times can KMP compare the same text character? Give a bound in terms of $m$.
3. Why does Rabin–Karp choose the base at random rather than fixing $b = 256$?
4. Is edit distance a metric? Is the alignment score with match $+1$, mismatch $-1$, gap $-2$?

<details><summary>Answers</summary>

1. $0, 0, 0, 1, 2, 0, 1, 2, 3, 4, 5, 3$.
2. One character can be compared up to $q + 1 \le m$ times, once per border tried: with $P = \texttt{AAAAB}$ and text $\texttt{AAAAC}$, the $\texttt C$ is compared against $p_5, p_4, p_3, p_2, p_1$. But that needed four cheap successes first, and the total is at most $2n$.
3. With a fixed base and modulus an adversary can choose texts with many colliding windows; with a random base, collisions between two fixed distinct strings have probability at most $(m - 1)/p$ whatever the input.
4. Edit distance is a metric: zero only for equal strings, symmetric (each operation has an inverse of the same cost), and the triangle inequality holds by composing edit scripts. The score is a similarity, not a distance; $-\text{score}$ is not a metric (it is negative for equal strings).

</details>

## 7. Theory

### Borders and the failure function

**Lemma 1.** The borders of $P_q$ are exactly $P_{\pi[q]}, P_{\pi^{(2)}[q]}, \dots, P_0$, where $\pi^{(k)}$ is $\pi$ iterated $k$ times.

*Proof.* The faded example, with the converse that each $P_{\pi^{(k)}[q]}$ is a border: a border of a border is a border. $\square$

**Lemma 2.** For $1 \le q < m$: $\pi[q + 1] = k + 1$, where $k$ is the length of the longest border of $P_q$ with $p_{k+1} = p_{q+1}$; if there
is none, $\pi[q + 1] = 0$. In particular $\pi[q + 1] \le \pi[q] + 1$.

*Proof.* A nonempty border of $P_{q+1}$ has the form $P_{k+1}$ with $P_k$ a border of $P_q$ and $p_{k+1} = p_{q+1}$; conversely any such
$k$ gives a border $P_{k+1}$. Take the longest. $\square$

So the failure function is computed by trying the borders of $P_q$ from longest to shortest (Lemma 1), exactly as
KMP's search does but with the pattern as text:

```
π[1] = 0; k = 0
for q = 2..m:
    while k > 0 and p[k+1] ≠ p[q]: k = π[k]
    if p[k+1] = p[q]: k = k + 1
    π[q] = k
```

**Theorem 3.** This loop computes $\pi$ in $O(m)$ time, with fewer than $2m$ character comparisons.

*Proof.* Correctness is Lemma 2, with $k = \pi[q - 1]$ entering iteration $q$ and Lemma 1 enumerating the candidates. For
the time, $k$ rises by at most 1 per iteration, at most $m - 1$ in total; each failed comparison inside the `while`
lowers $k$ by at least 1 and $k \ge 0$, so there are at most $m - 1$ of them; plus at most one final comparison per
iteration. $\square$

### KMP

KMP runs the same loop over the text: keep $q$; for each $t_i$, while $q > 0$ and $p_{q+1} \ne t_i$ set $q = \pi[q]$; if
$p_{q+1} = t_i$ increment $q$; if $q = m$ report shift $i - m$ and set $q = \pi[m]$.

**Theorem 4.** After processing $t_i$ (before the reset on a match), $q$ equals the length of the longest prefix of $P$ that is a
suffix of $T_i = t_1 \dots t_i$. Hence KMP reports exactly the occurrences of $P$.

*Proof.* Induction on $i$. Let $\sigma(i)$ denote that length. A prefix $P_{j+1}$ is a suffix of $T_{i}$ iff $P_j$ is a suffix of $T_{i-1}$ and
$p_{j+1} = t_i$. Every prefix of $P$ that is a suffix of $T_{i-1}$ is a suffix of $P_{\sigma(i-1)}$, hence (being also a prefix of $P$) a border
of $P_{\sigma(i-1)}$ or $P_{\sigma(i-1)}$ itself. By Lemma 1 the loop tries exactly these, from longest to shortest, and stops at the first
that extends by $t_i$: so it finds $\sigma(i)$. The reset after a match replaces $q = m$ by $\pi[m]$, the longest proper prefix of $P$ that is
a suffix of $T_i$, which is what the next step needs since $P_{m+1}$ does not exist. $\square$

**Theorem 5.** KMP makes at most $2n$ character comparisons in the search, so with preprocessing it runs in $O(n + m)$.

*Proof.* Each comparison either succeeds (then $i$ advances), or fails with $q = 0$ (then $i$ advances), or fails with $q > 0$ (then $q$
decreases). The first two kinds number at most $n$. Since $q$ increases only on successes, at most $n$ times by 1, and never goes
below 0, decreases number at most $n$. $\square$

**The automaton view.** Define a DFA with states $0, \dots, m$ and $\delta(q, c) = $ the longest prefix of $P$ that is a suffix of
$P_q c$. It reads each text character once, but its table has $(m + 1)|\Sigma|$ entries. KMP's failure function is a compressed
version of it, using $O(m)$ space whatever the alphabet. The same border idea underlies the Z-algorithm, and Aho–Corasick
extends it to a trie of many patterns, searching for all of them in $O(n + \sum m_i + \text{occ})$.

**Boyer–Moore** compares from the right end of the pattern and, on a mismatch with a character that doesn't occur in $P$,
shifts by $m$. On natural text it often reads only about $n/m$ characters, which is why it (or a variant such as
Horspool's) is what `grep` and many `memmem` implementations use.

### Rabin–Karp

**Lemma 6.** For distinct strings $x, y \in [0, p)^m$, if $b$ is uniform in $\{0, \dots, p - 1\}$ then
$\Pr[h(x) = h(y)] \le (m - 1)/p$.

*Proof.* $h(x) - h(y) = Q(b) \bmod p$ with $Q(z) = \sum_i (x_i - y_i) z^{m-i}$, a polynomial over $\mathbb{F}_p$ of degree at most $m - 1$. It is not
the zero polynomial, since some $x_i \ne y_i$ and the coefficients are below $p$ in absolute value. A nonzero polynomial of degree
$d$ over a field has at most $d$ roots. $\square$

**Theorem 7.** Rabin–Karp with a random base takes $O(n + m + m \cdot \text{occ} + nm^2/p)$ expected time, where occ is the number of
occurrences; with $p \ge nm$ this is $O(n + m(\text{occ} + 1))$. Skipping the verification gives a Monte Carlo algorithm with false
positive probability at most $nm/p$.

*Proof.* Hashing $P$ and the first window costs $O(m)$; each roll costs $O(1)$ arithmetic on numbers below $p^2$. Each true occurrence
costs $O(m)$ to verify. Each of the at most $n$ other windows collides with probability at most $m/p$ by Lemma 6, costing $O(m)$
when it does; linearity of expectation gives $nm^2/p$. The union bound over windows gives the Monte Carlo error. $\square$

Collision bounds that depend only on the coins, not on the input, are what make rolling hashes safe against adversaries. They
also power substring equality tests in $O(1)$ after $O(n)$ preprocessing (store prefix hashes), the longest repeated substring
by binary search, and plagiarism detection by fingerprinting all $k$-grams (Broder's *shingling*).

### Edit distance and alignment

**Theorem 8.** For strings $a$ (length $n$) and $b$ (length $m$), let $D[i][j]$ be the edit distance between $a_1 \dots a_i$ and $b_1 \dots b_j$. Then
$D[i][0] = i$, $D[0][j] = j$ and, for $i, j \ge 1$,

$$
D[i][j] = \min\bigl(D[i-1][j] + 1,\ D[i][j-1] + 1,\ D[i-1][j-1] + [a_i \ne b_j]\bigr).
$$

It is computed in $O(nm)$ time, and an optimal edit script is recovered by tracing back the choices.

*Proof.* An edit script corresponds to an alignment (deletions are columns $\binom{a_i}{-}$, insertions $\binom{-}{b_j}$, substitutions and copies
$\binom{a_i}{b_j}$) and its cost counts the columns other than equal pairs. The last column of an optimal alignment of the two prefixes is one
of these three kinds; removing it leaves an alignment of the shorter prefixes, which must itself be optimal (otherwise replace it
and improve the whole). Conversely each term of the minimum is achievable. $\square$

Global alignment (Needleman–Wunsch) is the same recurrence with $\max$, score $\sigma(a_i, b_j)$ on the diagonal and $g$ for gaps, and
$S[i][0] = ig$, $S[0][j] = jg$. **Local alignment** (Smith–Waterman) adds a fourth option, 0, meaning "start a fresh alignment here",
initialises the borders to 0, and takes the maximum over the whole table: $L[i][j]$ is then the best score of an alignment of a
suffix of $a_1 \dots a_i$ with a suffix of $b_1 \dots b_j$, and every pair of substrings ends somewhere. Affine gap penalties (open $+$ extend)
need three tables (Gotoh), still $O(nm)$.

**Theorem 9 (Hirschberg 1975).** An optimal global alignment can be found in $O(nm)$ time and $O(n + m)$ space.

*Proof.* The score alone needs only two rows. Let $i^* = \lfloor n/2\rfloor$. Compute the last row of the forward table for $a_1 \dots a_{i^*}$ against all
prefixes of $b$, and the last row of the table for the reversed strings $a_n \dots a_{i^* + 1}$ against all reversed suffixes of $b$. An optimal
alignment crosses from row $i^*$ to row $i^* + 1$ at some column split $j^*$, and its score is $F(j^*) + B(j^*)$; so take $j^*$ maximising the sum.
Recurse on $(a_1 \dots a_{i^*}, b_1 \dots b_{j^*})$ and $(a_{i^*+1} \dots a_n, b_{j^*+1} \dots b_m)$. The work is $nm$ at the top, then problems of total area
$i^* j^* + (n - i^*)(m - j^*) \le nm/2$, and so on: at most $2nm$ in total. The space is linear at every level. $\square$

**Lower bounds.** The Four Russians technique gives $O(nm/\log n)$ for edit distance. Backurs and Indyk (2015) showed that an
$O(n^{2-\varepsilon})$ algorithm for any $\varepsilon > 0$ would refute the Strong Exponential Time Hypothesis (that CNF-SAT on $N$ variables needs
$2^{(1 - o(1))N}$ time), so the quadratic table is essentially optimal. In practice one bounds the distance by $k$ and fills only a diagonal
band of width $2k + 1$: $O(k\min(n, m))$.

### Regular expressions

**Theorem 10 (Thompson 1968).** A regular expression with $m$ symbols and operators can be converted in $O(m)$ time into an NFA with
$\varepsilon$-moves having at most $2m$ states, one start and one accepting state, and at most two transitions out of each state.

*Proof.* Structural induction. A character $c$ gives two states joined by $c$. For $rs$ link $r$'s accepting state to $s$'s start by $\varepsilon$. For
$r \mid s$ add a new start with $\varepsilon$-moves to both starts and a new accept reached by $\varepsilon$ from both accepts. For $r^*$ add a new start and
accept, with $\varepsilon$-moves start $\to$ $r$'s start, start $\to$ accept, $r$'s accept $\to$ $r$'s start and $r$'s accept $\to$ accept. Each step adds at most two
states and keeps the out-degree at most two. $\square$

**Theorem 11.** Whether the NFA $N$ (with $s \le 2m$ states) matches text $T$ can be decided in $O(nm)$ time.

*Proof.* Maintain $S_i$, the set of states reachable from the start by reading $t_1 \dots t_i$ (with $\varepsilon$-moves). $S_0$ is the $\varepsilon$-closure of the start;
$S_i$ is the $\varepsilon$-closure of the $t_i$-successors of $S_{i-1}$. Each step is a graph search over at most $s$ states and $2s$ edges: $O(m)$. $T$ matches iff
the accepting state is in $S_n$. (To find a match anywhere, add the start state to every $S_i$.) $\square$

**Why backtracking blows up.** A backtracking matcher follows one path through the NFA and, on failure, returns to the last choice.
On $(\texttt{a?})^k\texttt{a}^k$ and the text $\texttt{a}^k$, it first lets every $\texttt{a?}$ consume an $\texttt a$ and then fails, and must try the
combinations of skipped optionals one by one; the sim counts 143, 7167, 311,295 and 12,582,911 calls for $k = 5, 10, 15, 20$, roughly
doubling per unit of $k$, while the NFA simulation needs $(k + 1)^2$ state visits. Converting the NFA to a DFA by the subset construction
gives $O(n)$ matching but can need $2^{\Theta(m)}$ states; RE2 and Rust's regex build DFA states lazily and cache them.

**Beyond regular.** Backreferences such as $\texttt{(a+)}\backslash\texttt{1}$ describe non-regular languages, and matching regexes with
backreferences is NP-complete (Aho 1990). Engines that support them backtrack, which is why they cannot promise linear time.

## 8. Pitfalls

- **Off-by-one in the failure function.** Indexing from 0 or from 1, and whether $\pi$ is defined for the length or the last index, is the commonest bug. Test on $\texttt{AAAA}$ and $\texttt{ABAB}$.
- **Rolling hash with a fixed, known base and modulus.** Fine for trusted data; exploitable for adversarial input. Draw the base at random (or use two moduli).
- **Overflow.** $h \cdot b + c$ must not overflow before the reduction: with 64-bit integers use $p < 2^{31}$, or 128-bit arithmetic for $p = 2^{61} - 1$.
- **Forgetting the verification** after a hash match: that turns Las Vegas into Monte Carlo.
- **Quadratic memory for long alignments.** Two $10^5$-letter sequences need $10^{10}$ cells; use Hirschberg, or banding when the distance is small.
- **Backtracking regexes on untrusted input.** Nested or adjacent quantifiers like `(a+)+` or `(a|a)*` can take exponential time. Use an automaton-based engine, or limit the input.

## 9. Simulation

[`sims/string_algorithms.py`](/computing/algorithms/string-algorithms/sims/string_algorithms/) counts naive against KMP comparisons
on the tour's three examples (29 against 23, 102 against 38, 45 against 29) and confirms the failure functions; finds KMP below
$1.54\,n$ comparisons on 300 random texts; runs Rabin–Karp on 100,000 random DNA letters with four primes (968, 10, 0 and 0 spurious
hits, close to the expected $(n - m + 1)/p$); computes the edit distance from $\texttt{INTENTION}$ to $\texttt{EXECUTION}$ (5) and the
global and local alignments of §4(d), checking the linear-space score; and counts backtracking calls against NFA state visits on
$(\texttt{a?})^k\texttt{a}^k$.

## 12. Connections

- **← <Ref to="computing/algorithms/dynamic-programming">dynamic programming</Ref>:** edit distance and alignment are the textbook two-dimensional tables.
- **← <Ref to="computing/data-structures/hash-tables">hash tables</Ref>:** polynomial hashing and collision bounds.
- **← <Ref to="computing/theory/automata-and-regular-languages">automata and regular languages</Ref>:** Kleene's theorem guarantees every regex has an NFA; Thompson's construction is the efficient version.
- **→ <a href="/computing/data-structures/strings-and-tries/">strings and tries</a>:** suffix arrays and trees answer many pattern queries on one fixed text after preprocessing.
- **→ <a href="/computing/algorithms/randomised-algorithms/">randomised algorithms</a>:** Rabin–Karp is a fingerprinting Monte Carlo/Las Vegas pair.
- **→ <a href="/ml/llm/language-modelling/">tokenisation</a>:** byte-pair encoding and tries for vocabulary lookup are string algorithms at the heart of language models.

## Further reading

- Cormen, Leiserson, Rivest and Stein, *Introduction to Algorithms* (4th ed.), ch. 32.
- Gusfield, *Algorithms on Strings, Trees, and Sequences* (1997): matching and alignment with biology in view.
- Sedgewick and Wayne, *Algorithms* (4th ed.), §5.3–5.4: KMP as a DFA and an NFA regex engine in code.
- Russ Cox, "Regular expression matching can be simple and fast" (2007).
- Knuth, Morris and Pratt, "Fast pattern matching in strings" (1977).
