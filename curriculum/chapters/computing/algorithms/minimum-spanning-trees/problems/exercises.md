# Exercises MST: Minimum spanning trees

🟢 warm-up · 🟡 core · 🔴 stretch · 🟣 proof · 🔁 callback · 💻 code. Solutions at the bottom.

---

### MST.1 🟢 Kruskal by hand
Edges: AB 6, AC 1, AD 5, BC 5, BE 3, CD 5, CE 6, CF 4, DF 2, EF 6. Run Kruskal, saying for each edge whether it is taken or skipped, and give the MST weight.

### MST.2 🟢 Prim by hand
Run Prim on the graph of MST.1 from A, giving the order in which edges join the tree. Do you get the same tree?

### MST.3 🟢 How many trees?
How many spanning trees does the complete graph $K_4$ have? (Cayley's formula says $K_n$ has $n^{n-2}$.) Why can't an algorithm try them all for $n = 30$?

### MST.4 🟡 The bottleneck
A *bottleneck* spanning tree minimises its heaviest edge. Show that every MST is a bottleneck spanning tree, and that the converse fails.

### MST.5 🟡 Two weights
All edge weights are 1 or 2. Find an MST in $O(n + m)$ without sorting or heaps.

### MST.6 🟡 A new edge
You have an MST $T$, and a new edge $e = uv$ of weight $w$ is added to the graph. Update the MST in $O(n)$.

### MST.7 🟡 Second-best
Show that some second-best spanning tree differs from an MST $T$ by exactly one swap ($T + e - f$), and give an $O(n^2)$ algorithm to find it (assume $m = O(n^2)$).

### MST.8 🟡 Reverse delete
Start with all edges; consider them in decreasing order of weight and delete each one whose removal keeps the graph connected. Prove this returns an MST.

### MST.9 🔴 Borůvka's rounds
Show that one Borůvka round at least halves the number of components, and explain why ties must be broken consistently (for example by edge index) to avoid creating a cycle. What is the total running time?

### MST.10 🔴 Christofides
Sketch why adding a minimum-weight perfect matching on the odd-degree vertices of the MST, taking an Euler tour and shortcutting, gives a tour at most $\tfrac32$ times optimal for metric TSP.

### MST.11 🟣 Equal-weight multisets
Prove that any two MSTs of a graph have the same number of edges of each weight. (Hint: Kruskal with different tie-breaks, and the components after all edges of weight $\le c$.)

### MST.12 🟣 Every MST is a Kruskal tree
Prove that for every MST $T$ there is an order of breaking ties among equal weights for which Kruskal returns exactly $T$.

### MST.13 🔁 Kruskal and union–find
(Callback to union–find.) With edges already sorted, what does Kruskal cost with naive linking and no compression, with union by rank, and with both heuristics? Give a graph and an edge order on which naive linking costs $\Theta(n^2)$.

### MST.14 💻 Array against heap
Implement Prim with a binary heap and with an unsorted array of keys. Time both on random complete graphs ($m = n(n-1)/2$) and on random graphs with $m = 4n$, for $n$ from $10^3$ to $10^4$. Where does each win?

---

## Solutions

<details><summary>MST.1</summary>

In weight order: AC 1 take; DF 2 take; BE 3 take; CF 4 take (joins $\{A, C\}$ and $\{D, F\}$); then the three 5s: AD skip (A and D are connected through C, F), BC take (joins $\{B, E\}$), CD skip. Five edges for six vertices, done: weight $1 + 2 + 3 + 4 + 5 = 15$. The 6s are never needed.
</details>

<details><summary>MST.2</summary>

From A: AC 1 (lightest from A); from $\{A, C\}$ the lightest is CF 4; from $\{A, C, F\}$, DF 2; then the lightest leaving $\{A, C, D, F\}$ is BC 5 (AB 6, CE 6, EF 6 are heavier; AD and CD now stay inside); then BE 3. Same five edges, in a different order, weight 15. The weights are not distinct (three 5s), but this tree happens to be the only MST: the alternatives at weight 5 would close cycles.
</details>

<details><summary>MST.3</summary>

$4^{4-2} = 16$: the 12 paths (orderings of the 4 vertices, up to reversal: $4!/2$) and the 4 stars. For $n = 30$ there are $30^{28} \approx 2.3 \times 10^{41}$ spanning trees, far beyond enumeration.
</details>

<details><summary>MST.4</summary>

Let $T$ be an MST with heaviest edge $e$, and suppose some spanning tree $B$ has all its edges lighter than $w(e)$. Removing $e$ splits $T$ into two sides, a cut; $B$ crosses it with some edge $f$, $w(f) < w(e)$, and $T - e + f$ is a lighter spanning tree, a contradiction. The converse fails: take edges $ab$ 1, $bc$ 2, $ac$ 2 and a bridge $cd$ 10. Every spanning tree contains $cd$, so every one is a bottleneck tree with value 10, but $\{bc, ac, cd\}$ weighs 14 against the MST's 13.
</details>

<details><summary>MST.5</summary>

Find the connected components of the graph of weight-1 edges with BFS, keeping a BFS forest: it has $n - c$ edges for $c$ components. Then treat each component as a vertex and find a spanning forest of the weight-2 edges between components with another BFS (or union–find). By the cut property (every weight-1 edge that joins two trees is light), this is an MST. $O(n + m)$. The same idea works for any constant number of distinct weights.
</details>

<details><summary>MST.6</summary>

$T + e$ has exactly one cycle: $e$ plus the tree path from $u$ to $v$. Find that path by DFS in $T$ ($O(n)$), find its heaviest edge $f$ (counting $e$), and remove it. By the cycle property the heaviest edge on this cycle can be dropped, and every other cycle of the new graph is unaffected: the cycle property says the result is an MST of the new graph. (Formally: the MST of $G + e$ is an MST of $T + e$, since edges outside $T$ were already excluded by cycles in $G$.)
</details>

<details><summary>MST.7</summary>

Let $T'$ be a second-best spanning tree (lightest among trees $\ne T$) with as few edges outside $T$ as possible, and take any $e \in T \setminus T'$. Removing $e$ from $T$ gives a cut, its fundamental cut; $e$ is light for it (otherwise swapping would lighten $T$). The cycle in $T' + e$ crosses this cut at $e$ and at some other edge $f \in T'$; $f \notin T$, since $e$ is the only edge of $T$ crossing the cut. So $w(e) \le w(f)$, and $T'' = T' + e - f$ is a spanning tree with $w(T'') \le w(T')$. If $T'' = T$, then $T' = T - e + f$: one swap. Otherwise $T''$ is also second-best and has one fewer edge outside $T$, contradicting the choice of $T'$. Algorithm: for every pair $u, v$, compute $\max(u, v)$, the heaviest edge on their tree path, by a DFS from each vertex ($O(n^2)$ in total); the second-best weight is $w(T) + \min_{uv \notin T}\bigl(w(uv) - \max(u, v)\bigr)$.
</details>

<details><summary>MST.8</summary>

Invariant: the remaining edge set $R$ contains an MST. Suppose $e$ is deleted. Then $R - e$ is connected, so $e$ lies on a cycle $C \subseteq R$. Every edge of $C$ heavier than $e$ was considered earlier and kept, so it was a bridge then; but $C$ was already present, so it wasn't. Hence $e$ is a heaviest edge of $C$. Let $T^* \subseteq R$ be an MST. If $e \in T^*$, removing it splits $T^*$ into a cut, which $C - e$ crosses at some $f$ with $w(f) \le w(e)$; then $T^* - e + f \subseteq R - e$ is a spanning tree no heavier, so an MST. At the end, every remaining edge was a bridge when considered, and deleting other edges only creates more bridges, so $R$ is acyclic and connected: a spanning tree containing an MST, hence an MST.
</details>

<details><summary>MST.9</summary>

Each component adds one edge to another component, so in the merge graph every component has degree at least 1; connected groups have at least 2 components, so the count at least halves. With ties, components $X$, $Y$, $Z$ might pick $XY$, $YZ$, $ZX$ all of equal weight: a cycle. Breaking ties by index makes all weights effectively distinct, and then the chosen edges are all in the unique MST, so no cycle. Each round scans all edges once: $O(m)$ per round, $O(m\log n)$ total.
</details>

<details><summary>MST.10</summary>

The MST costs at most OPT. The odd-degree vertices of the MST are even in number; the optimal tour shortcut to visit only them costs at most OPT (triangle inequality), and it splits into two perfect matchings on them, so the cheaper matching costs at most OPT/2. MST plus matching has all degrees even, so it has an Euler tour of cost at most $\tfrac32$OPT, and shortcutting repeated vertices doesn't increase it.
</details>

<details><summary>MST.11</summary>

Fix a weight $c$ and let $G_{\le c}$ be the graph of edges of weight at most $c$. Every MST $T$ restricted to edges of weight $\le c$ is a spanning forest of $G_{\le c}$: if two vertices are joined in $G_{\le c}$ but not by $T$'s edges of weight $\le c$, some edge of $G_{\le c}$ crosses between $T$'s pieces, and swapping it for a heavier edge on the corresponding tree path would lighten $T$. A spanning forest of a fixed graph has $n - (\text{number of components of } G_{\le c})$ edges, the same for every MST. Taking differences over consecutive weights $c$ gives the same count for each weight.
</details>

<details><summary>MST.12</summary>

Order each group of equal-weight edges with $T$'s edges first. Claim: Kruskal then accepts exactly $T$'s edges. By MST.11's argument, after processing all edges of weight $< c$, Kruskal's forest has the same components as $T$'s edges of weight $< c$. Within weight $c$, $T$'s edges come first; each joins two different components (else $T$ would have a cycle), so it is accepted. Afterwards the components equal those of $G_{\le c}$ (MST.11), so every other weight-$c$ edge closes a cycle and is rejected. Induction on $c$.
</details>

<details><summary>MST.13</summary>

Kruskal does $2m$ finds and $n - 1$ unions. With both heuristics: $O(m\,\alpha(n))$, so with pre-sorted edges Kruskal is essentially linear. Union by rank alone: $O(m\log n)$. Naive linking (`parent[find(a)] = find(b)`) without compression: a find can cost $\Theta(n)$. Example: a path $1\text{–}2\text{–}\cdots\text{–}n$ whose edges come first in the order $(1, 2), (2, 3), \dots$; each union links the current root $i$ under $i + 1$, building the parent chain $1 \to 2 \to \dots \to n$. Then $\Theta(n)$ heavier edges $(1, j)$ each start a find at vertex 1 that walks the whole chain: $\Theta(n^2)$ in total.
</details>

<details><summary>MST.14</summary>

On complete graphs the array version wins clearly, often by a large factor at $n = 10^4$ ($5 \times 10^7$ edges): it does $O(n^2)$ simple work while the heap version adds a $\log n$ factor on up to $m$ pushes. On sparse graphs ($m = 4n$) the heap version wins, since the array version still pays $\Theta(n^2)$ for the extractions. The crossover is around $m \approx n^2/\log n$.
</details>
