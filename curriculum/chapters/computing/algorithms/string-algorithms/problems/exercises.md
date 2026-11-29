# Exercises STR: String algorithms

🟢 warm-up · 🟡 core · 🔴 stretch · 🟣 proof · 🔁 callback · 💻 code. Solutions at the bottom.

---

### STR.1 🟢 A failure function
Compute $\pi$ for $P = \texttt{AABAACAABAA}$, explaining $\pi[6]$ and $\pi[11]$.

### STR.2 🟢 KMP by hand
Run KMP for $P = \texttt{ABABAC}$ on $T = \texttt{ABABABACABABABAC}$. Where are the matches, and how many comparisons are made? Compare with the naive method.

### STR.3 🟢 An edit distance
Find the edit distance from $\texttt{SUNDAY}$ to $\texttt{SATURDAY}$ and an optimal edit script.

### STR.4 🟡 Periods from borders
A string $x$ of length $n$ has *period* $r$ if $x_i = x_{i+r}$ for all $1 \le i \le n - r$. Show that $r$ is a period iff $x$ has a border of length $n - r$, so the shortest period is $n - \pi[n]$. Find it for $\texttt{ABCABCAB}$ and $\texttt{ABAABAAB}$.

### STR.5 🟡 Rotations
Decide in $O(n)$ time whether $y$ is a cyclic rotation of $x$ (for example $\texttt{CABAB}$ of $\texttt{ABCAB}$).

### STR.6 🟡 Longest repeated substring
Using rolling hashes and binary search on the length, find the longest substring that occurs at least twice in a text of length $n$ in $O(n\log n)$ expected time. Why is binary search valid?

### STR.7 🟡 Longest common subsequence
Show that if only insertions and deletions are allowed, the distance between $a$ and $b$ is $|a| + |b| - 2\,\mathrm{LCS}(a, b)$. Compute it for $\texttt{ABCBDAB}$ and $\texttt{BDCABA}$.

### STR.8 🟡 An NFA by hand
Build Thompson's NFA for $(\texttt a \mid \texttt b)^*\texttt{abb}$ and simulate it on $\texttt{aabb}$, listing the set of states after each character.

### STR.9 🔴 Many patterns at once
Sketch Aho–Corasick: a trie of all patterns with failure links generalising $\pi$, and output links. Argue that the search takes $O(n + \text{occ})$ after building the automaton in $O(\sum m_i)$ (for a constant-size alphabet).

### STR.10 🔴 When strings are close
Show how to decide whether the edit distance is at most $k$ in $O(kn)$ time for strings of length about $n$, and how to find the distance $d$ in $O(dn)$ without knowing it in advance.

### STR.11 🟣 Two periods
Prove the weak periodicity lemma: if $p$ and $q$ are periods of $x$ and $p + q \le |x|$, then $\gcd(p, q)$ is a period of $x$.

### STR.12 🟣 Neighbouring cells
Prove that adjacent entries of the edit distance table differ by at most 1: $|D[i][j] - D[i-1][j]| \le 1$ and $|D[i][j] - D[i][j-1]| \le 1$, and that $D[i][j] - D[i-1][j-1] \in \{0, 1\}$.

### STR.13 🔁 KMP as an automaton
(Callback to automata and regular languages.) Build the string-matching DFA for $P = \texttt{ABAB}$ over $\{\texttt A, \texttt B\}$, with states $0$–$4$ and $\delta(q, c)$ the length of the longest prefix of $P$ that is a suffix of $P_q c$. How do its transitions relate to $\pi$?

### STR.14 💻 Search in practice
Implement naive search, KMP and Rabin–Karp. Time them and Python's `str.find` on (i) a 10 MB random text over 4 letters with a 20-letter pattern, (ii) $\texttt{A}^{10^6}$ with $\texttt{A}^{999}\texttt{B}$. Then time Python's `re.fullmatch` on $(\texttt{a?})^k\texttt{a}^k$ against $\texttt{a}^k$ for $k = 15, 20, 25$.

---

## Solutions

<details><summary>STR.1</summary>

$\pi = 0, 1, 0, 1, 2, 0, 1, 2, 3, 4, 5$. $\pi[6] = 0$: $P_6 = \texttt{AABAAC}$ ends in $\texttt C$, which appears nowhere else, so only the empty border. $\pi[11] = 5$: $P_{11} = \texttt{AABAACAABAA}$ starts and ends with $\texttt{AABAA}$; a border of length 6 would need $p_6 = \texttt C$ to equal $p_{11} = \texttt A$.
</details>

<details><summary>STR.2</summary>

$\pi = 0, 0, 1, 2, 3, 0$. KMP matches $\texttt{ABABA}$, fails on $t_6 = \texttt B$ against $\texttt C$, falls back to $q = \pi[5] = 3$ (keeping $\texttt{ABA}$), and continues; matches are found at shifts 2 and 10 (text positions 3–8 and 11–16). KMP makes 18 comparisons; the naive method makes 35.
</details>

<details><summary>STR.3</summary>

3: keep S, insert A and T, keep U, substitute N→R, keep DAY. ($\texttt{S--UNDAY}$ over $\texttt{SATURDAY}$.) It can't be 2: the length grows by 2, so two insertions would be needed and then $\texttt{SUNDAY}$ would have to be a subsequence of $\texttt{SATURDAY}$, which it isn't (no N).
</details>

<details><summary>STR.4</summary>

$x$ has period $r$ iff $x_1 \dots x_{n-r} = x_{r+1} \dots x_n$, i.e. the prefix of length $n - r$ equals the suffix of length $n - r$: a border (proper when $r \ge 1$). Longest border gives shortest period: $n - \pi[n]$. $\texttt{ABCABCAB}$: $\pi[8] = 5$, period 3. $\texttt{ABAABAAB}$: $\pi[8] = 5$, period 3.
</details>

<details><summary>STR.5</summary>

$y$ is a rotation of $x$ iff $|x| = |y|$ and $y$ occurs in $xx$: a rotation $x_{k+1} \dots x_n x_1 \dots x_k$ is exactly the substring of $xx$ starting at position $k + 1$. One KMP search, $O(n)$. $\texttt{CABAB}$ occurs in $\texttt{ABCABABCAB}$ at position 3.
</details>

<details><summary>STR.6</summary>

If some substring of length $L$ repeats, so does its prefix of length $L - 1$: the property is monotone, so binary search over $L \in [0, n]$ is valid. For a fixed $L$, hash all $n - L + 1$ windows by rolling and put them in a hash table; on equal hashes compare the strings (or accept a small Monte Carlo error with a 61-bit modulus). Each test is $O(n)$ expected, and there are $O(\log n)$ tests. Suffix arrays with LCP do it deterministically in $O(n)$ or $O(n\log n)$.
</details>

<details><summary>STR.7</summary>

An insert/delete script keeps some characters of $a$ in order, and they must match a subsequence of $b$: so the kept characters form a common subsequence, and the cost is $(|a| - k) + (|b| - k)$ with $k$ the number kept; minimise by keeping an LCS. $\mathrm{LCS}(\texttt{ABCBDAB}, \texttt{BDCABA}) = 4$ (for example $\texttt{BCBA}$), so the distance is $7 + 6 - 8 = 5$.
</details>

<details><summary>STR.8</summary>

Thompson's construction gives a star around a two-way union, followed by a chain for $\texttt{abb}$. Collapsing $\varepsilon$-moves, the reachable state sets correspond to "how much of $\texttt{abb}$ has just been seen": start $\{0\}$ (loop state, ready to start $\texttt{abb}$); after $\texttt a$: $\{0, 1\}$ ($\texttt a$ seen); after $\texttt a$: $\{0, 1\}$; after $\texttt b$: $\{0, 2\}$ ($\texttt{ab}$); after $\texttt b$: $\{0, 3\}$, containing the accepting state: $\texttt{aabb}$ matches. The full Thompson NFA has 14 states, two for each of the five characters and two each for the union and the star, within the bound $2m$ for the expression's 10 symbols and operators (counting the three concatenations).
</details>

<details><summary>STR.9</summary>

Build a trie of the patterns. The failure link of a node for string $u$ points to the node of the longest proper suffix of $u$ that is in the trie, computed by BFS exactly like $\pi$ (follow the parent's failure links until a child with the right letter exists). An output link points to the nearest node along the failure chain that ends a pattern. Searching, each text character follows one trie edge or failure links; as in KMP, depth rises by at most 1 per character and each failure link lowers it, so $O(n)$ steps in total, plus $O(1)$ per reported occurrence via output links. Building is $O(\sum m_i)$ by the same amortisation per pattern.
</details>

<details><summary>STR.10</summary>

If the distance is at most $k$, an optimal path through the table never leaves the band $|i - j| \le k$ (each step off the diagonal costs at least 1). Fill only those $(2k + 1)$ cells per row, treating cells outside as $\infty$: $O(kn)$. If the band's corner value is at most $k$ it is exact; otherwise the distance exceeds $k$. Unknown $d$: try $k = 1, 2, 4, \dots$ until the test succeeds; the costs form a geometric series, $O(dn)$ in total.
</details>

<details><summary>STR.11</summary>

Say $p > q$. We show $p - q$ is a period. Take $i$ with $1 \le i \le n - (p - q)$. If $i + p \le n$: $x_i = x_{i+p} = x_{i+p-q}$ (periods $p$, then $q$ backwards). If $i + p > n$, then $i > n - p \ge q$, so $i - q \ge 1$ and $x_i = x_{i-q} = x_{i-q+p}$ (period $q$ backwards, then $p$ forwards, valid since $i - q + p \le n$). Now $(p - q) + q \le n$, so we can repeat with the pair $(p - q, q)$: this is Euclid's algorithm, ending at $\gcd(p, q)$. (Fine and Wilf sharpen the condition to $p + q - \gcd(p, q) \le n$.)
</details>

<details><summary>STR.12</summary>

$D[i][j] \le D[i-1][j] + 1$ (delete $a_i$). Conversely, from an optimal script for $(a_1 \dots a_i, b_1 \dots b_j)$, look at its alignment: removing $a_i$'s column, or turning the column where $a_i$ meets some $b_k$ into an insertion of $b_k$, gives a script for $(a_1 \dots a_{i-1}, b_1 \dots b_j)$ costing at most 1 more, so $D[i-1][j] \le D[i][j] + 1$. Symmetrically for $j$. For the diagonal, $D[i][j] \le D[i-1][j-1] + 1$ by the recurrence. For $D[i-1][j-1] \le D[i][j]$, take an optimal alignment of the longer prefixes. If its last column is $\binom{a_i}{b_j}$, drop it (saving $[a_i \ne b_j] \ge 0$). Otherwise, say $a_i$ sits in a final column $\binom{a_i}{-}$ and $b_j$ in an earlier one. Drop $\binom{a_i}{-}$ (saving 1), and either drop $\binom{-}{b_j}$ (saving 1 more) or turn $\binom{a_k}{b_j}$ into $\binom{a_k}{-}$ (costing at most 1). Either way we get an alignment of $a_1 \dots a_{i-1}$ with $b_1 \dots b_{j-1}$ that costs no more. The case where $b_j$ is last is symmetric. With integer values, $D[i][j] - D[i-1][j-1] \in \{0, 1\}$.
</details>

<details><summary>STR.13</summary>

$\delta(0, \texttt A) = 1$, $\delta(0, \texttt B) = 0$; $\delta(1, \texttt B) = 2$, $\delta(1, \texttt A) = 1$; $\delta(2, \texttt A) = 3$, $\delta(2, \texttt B) = 0$; $\delta(3, \texttt B) = 4$, $\delta(3, \texttt A) = 1$; $\delta(4, \texttt A) = 3$, $\delta(4, \texttt B) = 0$ (after a match continue from the border $\texttt{AB}$). In general $\delta(q, c) = q + 1$ if $p_{q+1} = c$, else $\delta(\pi[q], c)$ (and $\delta(0, c) = 0$ for a non-matching $c$): the DFA is KMP with the failure chain precomputed per letter.
</details>

<details><summary>STR.14</summary>

What to expect: on random DNA all three linear methods are fast, naive is fine (mismatches come after one or two characters), and `str.find` is one to two orders of magnitude faster than anything in pure Python because it is C with Boyer–Moore–Horspool-style skips. On $\texttt{A}^{10^6}$ against $\texttt{A}^{999}\texttt{B}$ the naive method does about $10^9$ comparisons and is hopeless in Python, KMP about $2 \times 10^6$; recent CPython versions use the two-way algorithm for long needles and stay linear. `re.fullmatch` takes about twice as long for each extra $k$, so $k = 25$ is already many seconds.
</details>
