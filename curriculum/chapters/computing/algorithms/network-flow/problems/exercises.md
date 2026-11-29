# Exercises NF: Network flow and bipartite matching

🟢 warm-up · 🟡 core · 🔴 stretch · 🟣 proof · 🔁 callback · 💻 code. Solutions at the bottom.

---

### NF.1 🟢 Edmonds–Karp by hand
Edges: $sa$ 10, $sb$ 5, $ab$ 15, $at$ 5, $bt$ 10. Run Edmonds–Karp (BFS, neighbours in alphabetical order), giving each augmenting path and its bottleneck, and the final flow on every edge.

### NF.2 🟢 Which cut?
For the network of NF.1, which minimum cut does the residual BFS return? Find a second minimum cut. Is the maximum flow unique?

### NF.3 🟢 Matching and its certificate
Left vertices 1–4, right vertices $a$–$d$; 1 is adjacent to $a, b$; 2 to $a$; 3 to $a, b$; 4 to $b, c, d$. Find a maximum matching, a vertex cover of the same size, and a set $A$ violating Hall's condition.

### NF.4 🟡 Capacities on vertices
Some problems limit how much flow may pass *through* a vertex. Reduce max flow with vertex capacities $c(v)$ to ordinary max flow, and use it to find the maximum number of vertex-disjoint $s$–$t$ paths.

### NF.5 🟡 Project selection
Projects $A$ (+10), $B$ (+6), $C$ (−8), $D$ (−5). $A$ needs $C$; $B$ needs $C$ and $D$. Build the network, find the minimum cut, and the best set of projects.

### NF.6 🟡 Capacity scaling
Augment only along paths of bottleneck at least $\Delta$, starting from the largest power of 2 not above the largest capacity $C$, and halve $\Delta$ when none is left. Show each phase makes at most $2m$ augmentations and conclude $O(m^2\log C)$ time.

### NF.7 🟡 One edge changes
You have a maximum flow. The capacity of one edge goes up by 1; then, separately, the capacity of one edge goes down by 1. Update the maximum flow in $O(m)$ time in each case.

### NF.8 🟡 Flow decomposition
Show that every flow can be written as a sum of at most $m$ flows, each along a single $s$–$t$ path or a single cycle. Deduce that an integral flow of value $k$ in a network with unit capacities gives $k$ edge-disjoint $s$–$t$ paths.

### NF.9 🔴 Is the team eliminated?
Team $D$ has 76 wins and 4 games left. $A$ has 78 wins, $B$ 77, $C$ 77, and among them they still play $A$–$B$ 3 times, $A$–$C$ 3 times and $B$–$C$ 3 times (their games against $D$ count as $D$'s). No team is ahead of $D$'s best case of 80. Use a flow network to decide whether $D$ can still finish with at least as many wins as everybody, and give a certificate.

### NF.10 🔴 Global minimum cut by flows
The edge connectivity $\lambda(G)$ of an undirected graph is the fewest edges whose removal disconnects it. Compute it with $n - 1$ max-flow computations, and explain why $n - 1$ suffice rather than $\binom{n}{2}$.

### NF.11 🟣 Regular bipartite graphs
Prove with Hall's theorem that every $k$-regular bipartite graph ($k \ge 1$) has a perfect matching, and deduce that its edges can be coloured with $k$ colours so that edges sharing a vertex differ.

### NF.12 🟣 Dilworth from König
A *chain* in a finite partial order is a totally ordered subset and an *antichain* a set of pairwise incomparable elements. Prove Dilworth's theorem: the minimum number of chains covering the order equals the maximum size of an antichain. (Hint: a bipartite graph with two copies of the elements, and König.)

### NF.13 🔁 Fattest paths
(Callback to graph search.) Instead of shortest paths, always augment along a path of largest bottleneck. Find it with a variant of Dijkstra's algorithm, and show that with integer capacities this makes $O(m\log|f^*|)$ augmentations.

### NF.14 💻 Edmonds–Karp against Dinic
Implement Edmonds–Karp and Dinic's algorithm (BFS levels, then blocking flows by DFS with a current-edge pointer). Time them on random bipartite matching instances with $n = 1000$ to $10\,000$ per side and average degree 5, and on random dense networks. Compare the number of BFS phases with the $2\sqrt{n}$ bound for unit networks.

---

## Solutions

<details><summary>NF.1</summary>

BFS from $s$ visits $a$, $b$, then $t$ from $a$: path $s \to a \to t$, bottleneck $\min(10, 5) = 5$. Next $at$ is full; BFS reaches $t$ from $b$: $s \to b \to t$, bottleneck $\min(5, 10) = 5$. Now $sb$ is full; the only path is $s \to a \to b \to t$, bottleneck $\min(5, 15, 5) = 5$. Then $sa$ and $sb$ are both full: stop. Flows: $sa$ 10/10, $sb$ 5/5, $ab$ 5/15, $at$ 5/5, $bt$ 10/10; value 15.
</details>

<details><summary>NF.2</summary>

Both edges out of $s$ are saturated, so BFS reaches nothing and returns $S = \{s\}$, capacity $10 + 5 = 15$. Another minimum cut is $S = \{s, a, b\}$: edges $at$ 5 and $bt$ 10, total 15. ($\{s, a\}$ costs $5 + 15 + 5 = 25$ and $\{s, b\}$ costs $10 + 10 = 20$.) The flow is unique here: $sa$, $sb$, $at$ and $bt$ must all be saturated for value 15, and then conservation at $a$ forces $ab = 5$.
</details>

<details><summary>NF.3</summary>

Vertices 1, 2 and 3 only reach $a$ and $b$, so at most two of them are matched: $A = \{1, 2, 3\}$ has $N(A) = \{a, b\}$, and the maximum is 3, for example $1b$, $2a$, $4c$. Cover of size 3: $\{a, b, 4\}$ (every edge of 1, 2, 3 ends in $a$ or $b$, and every edge of 4 touches 4). By König these certify each other.
</details>

<details><summary>NF.4</summary>

Split each vertex $v$ into $v_{\text{in}}$ and $v_{\text{out}}$ joined by an edge of capacity $c(v)$; edges into $v$ go to $v_{\text{in}}$, edges out leave $v_{\text{out}}$. Flows and cuts correspond one to one. For vertex-disjoint paths give every inner vertex capacity 1 (and every edge capacity 1): an integral flow of value $k$ decomposes (NF.8) into $k$ paths using each vertex at most once, and a minimum cut is a smallest separating vertex set (Menger's vertex version).
</details>

<details><summary>NF.5</summary>

Edges $s \to A$ 10, $s \to B$ 6, $C \to t$ 8, $D \to t$ 5, and $A \to C$, $B \to C$, $B \to D$ of capacity $\infty$. Positive total $P = 16$. Closed sets and their profits: $\emptyset$ 0, $\{C\}$ −8, $\{D\}$ −5, $\{C, D\}$ −13, $\{A, C\}$ 2, $\{A, C, D\}$ −3, $\{B, C, D\}$ −7, $\{A, B, C, D\}$ 3. The best is all four, profit 3; its cut pays $8 + 5 = 13 = 16 - 3$, and no finite cut is smaller. A maximum flow of 13: $sA$ 8, $AC$ 8, $Ct$ 8, $sB$ 5, $BD$ 5, $Dt$ 5, which saturates both edges into $t$.
</details>

<details><summary>NF.6</summary>

Within the phase for $\Delta$, every augmentation adds at least $\Delta$. At the end of the previous phase (for $2\Delta$) no path had bottleneck $\ge 2\Delta$, so the cut $S$ reachable using residual edges of capacity $\ge 2\Delta$ has every crossing residual edge below $2\Delta$: at most $m$ such edges, so the remaining flow is below $2m\Delta$, and the phase does at most $2m$ augmentations. There are $\lfloor\log_2 C\rfloor + 1$ phases, each augmentation $O(m)$: $O(m^2\log C)$, polynomial in the input size.
</details>

<details><summary>NF.7</summary>

Increase: the minimum cut capacity rises by at most 1, so the flow does too; one BFS in the new residual graph finds the one augmenting path if it exists, $O(m)$. Decrease on $(u, v)$: if $f(u, v) \le c(u, v) - 1$ nothing changes. Otherwise $f(u, v) = c(u, v)$; find a path $s \leadsto u$ and $v \leadsto t$ through edges carrying positive flow (they exist by conservation; cancel a cycle if you meet one), and lower the flow by 1 along $s \leadsto u \to v \leadsto t$. The value drops to $|f| - 1$, which may be below the new maximum by at most 1, so one more BFS augmentation finishes. $O(m)$.
</details>

<details><summary>NF.8</summary>

While $f$ has an edge with positive flow, follow positive-flow edges forwards from $s$ (if $|f| > 0$) or from any such edge: by conservation you can always continue until you reach $t$ or repeat a vertex. That gives a path or a cycle; subtract its minimum flow along it. At least one edge drops to 0 each time, so there are at most $m$ pieces. In a unit network with integral $f$, each piece carries exactly 1 and uses an edge only once, and the pieces have disjoint edges; the $k$ path pieces (cycles add no value) are edge-disjoint $s$–$t$ paths.
</details>

<details><summary>NF.9</summary>

Assume $D$ wins all 4, reaching 80. Then $A$ may win at most 2 more, $B$ and $C$ at most 3 each. Network: $s \to$ each pair-node with capacity its number of games (3, 3, 3); pair $\to$ its two teams with capacity $\infty$; team $\to t$ with capacity 2, 3, 3. $D$ survives iff the max flow is 9, all games assigned. But the cut $\{s$, all pair nodes, all teams$\}$ has capacity $2 + 3 + 3 = 8 < 9$: eliminated. Certificate: $A$, $B$, $C$ together have $78 + 77 + 77 = 232$ wins and will win all 9 games among them, 241 in total, so one of them ends with at least $\lceil 241/3\rceil = 81 > 80$.
</details>

<details><summary>NF.10</summary>

Replace each undirected edge by two arcs of capacity 1. Fix any vertex $v_1$. A global minimum cut $(S, V \setminus S)$ separates $v_1$ from some vertex $u$, and then it is also a minimum $v_1$–$u$ cut. So $\lambda(G) = \min_{u \ne v_1} \text{maxflow}(v_1, u)$: $n - 1$ flow computations, not one per pair. Each is at most $\delta_{\min} \le 2m/n$ augmentations of $O(m)$, giving $O(m^2)$ overall. Karger's randomised contraction (next chapter) avoids flows entirely.
</details>

<details><summary>NF.11</summary>

Let the sides be $L$, $R$. Counting edges, $k|L| = k|R|$, so $|L| = |R|$. For $A \subseteq L$, the $k|A|$ edges leaving $A$ all end in $N(A)$, which receives at most $k|N(A)|$ edges in total: $k|A| \le k|N(A)|$. Hall gives a matching saturating $L$, which is perfect. Remove it: the rest is $(k-1)$-regular bipartite, so induction peels off $k$ perfect matchings, one per colour.
</details>

<details><summary>NF.12</summary>

Make a bipartite graph with left copy $x^-$ and right copy $x^+$ of each element, and an edge $x^- y^+$ whenever $x < y$. A matching $M$ links each element to at most one successor and predecessor, so it splits the elements into $n - |M|$ chains (follow the links); conversely any chain cover with $c$ chains gives a matching of size $n - c$. So the minimum number of chains is $n - \nu$, with $\nu$ the maximum matching. By König there is a cover $C$ of size $\nu$. Let $A$ be the elements with neither copy in $C$: $|A| \ge n - |C| = n - \nu$. If $x < y$ were both in $A$, the edge $x^- y^+$ would be uncovered, so $A$ is an antichain. An antichain meets each chain at most once, so antichain $\le$ chains, and here they are equal.
</details>

<details><summary>NF.13</summary>

Widest path: run Dijkstra with key $b(v) = $ best bottleneck to $v$, extracting the *largest* key and relaxing $b(w) \leftarrow \max(b(w), \min(b(v), c_f(v, w)))$; correctness follows by the same exchange argument as Dijkstra, since bottlenecks only shrink along a path. By NF.8 the residual maximum flow $|f^*| - |f|$ decomposes into at most $m$ paths, so one of them, hence the widest path, has bottleneck at least $(|f^*| - |f|)/m$. Each augmentation shrinks the remaining flow by a factor $1 - 1/m$, so after $m\ln|f^*|$ augmentations less than 1 remains, which with integers means 0. Total $O(m\log|f^*|)$ augmentations of $O(m\log n)$ each.
</details>

<details><summary>NF.14</summary>

What to expect: on matching instances Dinic needs a handful of phases (well below $2\sqrt{n}$, about 10 for $n = 10^4$) and runs one to two orders of magnitude faster than Edmonds–Karp, whose augmentations each add one unit and cost a full BFS. On small dense networks with large capacities the gap is smaller, since both need few augmentations. Hopcroft–Karp is exactly Dinic on the unit bipartite network, $O(m\sqrt{n})$.
</details>
