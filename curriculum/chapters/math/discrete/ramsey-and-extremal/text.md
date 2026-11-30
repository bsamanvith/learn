# How much room can disorder have?

## 1. Hook — try to avoid a triangle

Place five dots at the corners of a pentagon. Draw the five sides in one colour and its five diagonals in another. Trace either colour alone and you get a cycle of length five. Neither contains a triangle. A sixth dot changes what is possible, regardless of how you colour its edges.

We use the language of <Ref to="math/discrete/graph-theory">simple undirected graphs</Ref>. A clique is a vertex set in which every pair is adjacent. In an edge colouring of a complete graph, “red clique” refers to a clique in the graph consisting of the red edges.

## 2. Theory — the sixth vertex

If $m$ objects are placed into $b$ boxes, some box contains at least $\lceil m/b\rceil$ objects. Otherwise the total falls short of $m$. At one vertex of $K_6$ the five incident edges split into two colour classes. At least three share a colour, say red. Look only at their three far endpoints. A red edge among them closes a red triangle through the original vertex. In its absence all three edges are blue, producing a blue triangle. Exchanging colour names covers the other case.

The Ramsey number $R(s,t)$ is the least $N$ for which every red–blue colouring of $K_N$ contains a red $K_s$ or a blue $K_t$. The sixth-vertex proof gives the upper bound and the pentagon gives the lower bound. Together they establish $R(3,3)=6$.

**Faded example.** Put $A=R(s-1,t)$ and $B=R(s,t-1)$. At a vertex of $K_{A+B}$, suppose fewer than $A$ neighbours are red. How many blue neighbours remain? At least $(A+B-1)-(A-1)=B$. Among them a red $K_s$ finishes the argument, or a blue $K_{t-1}$ extends through the original vertex. The red-neighbour branch works with colours reversed. Hence $R(s,t)\le A+B$. Iterating from $R(2,t)=t$ gives $R(s,t)\le\binom{s+t-2}{s-1}$ by Pascal's identity. The recurrence proves an upper bound, and may count many more vertices than necessary.

## 3. Worked example — count every colouring

The script **sims/extremal.py** indexes each edge by a bit. One mask thus records all red edges. For each triple, intersect its three-edge mask with the colouring. A zero intersection means all blue, a full intersection all red. Exhausting the masks on five vertices finds 12 triangle-free colourings among 1,024. On six vertices it finds none among 32,768. In fact, the *minimum* number of monochromatic triangles on six vertices is two. The six-vertex proof above only required one.

**Quick check.** Why exactly 12 on five vertices? Any vertex with three neighbours of one colour would force a triangle by the same argument. Thus every red degree equals two, and a simple triangle-free 2-regular graph on five vertices must be a five-cycle. It has $5!/(2\cdot5)=12$ distinct labelled realisations.

## 4. Theory — the extremal edge count

Change the question. Given $n$ vertices and only one graph, how many edges fit if a $K_{r+1}$ is forbidden? The balanced complete $r$-partite graph $T_r(n)$ splits the vertices into $r$ groups whose sizes differ by at most one. It includes every edge across groups and none within. A clique takes at most one vertex per group. If group sizes are $s_i$, the edge count is $\big(n^2-\sum_i s_i^2\big)/2$. Moving a vertex from size $a$ to size $b$ when $a\ge b+2$ decreases the sum of squares by $2(a-b-1)$ and increases the edge count.

**Turán's theorem.** Among all $K_{r+1}$-free graphs the maximum is $e(T_r(n))$. Balancing proves optimality among complete multipartite candidates. To see why this also bounds *all* graphs, induct on $r$ and, for fixed $r$, on $n$. For $r=1$ there are no edges, and for $n\le r$ a complete graph is allowed. If no $K_r$ is present, the induction bound for $r-1$ parts suffices (splitting a part can only add edges). Otherwise remove a clique of size $r$. Each outside vertex touches at most $r-1$ members of the clique, so the number removed is at most $\binom r2+(r-1)(n-r)$. What remains is $K_{r+1}$-free. In $T_r(n)$, removing one vertex per part attains exactly that count and leaves $T_r(n-r)$. The induction bounds agree.

For eight vertices and three parts the sizes are $3,3,2$, giving $3\cdot3+3\cdot2+3\cdot2=21$ edges. A twenty-second edge in **any** eight-vertex graph forces a four-clique. For two parts this becomes Mantel's bound $\lfloor n^2/4\rfloor$ for triangle-free graphs.

## 5. Connections — density in an interval

For $A\subseteq\{1,\ldots,N\}$, a $k$-term progression is $a,a+d,\ldots,a+(k-1)d$ with integer $d>0$. Let $r_k(N)$ be the largest size of a subset without one. Szemerédi proved that for fixed $k\ge3$, $r_k(N)/N\to0$. Equivalently, given $k$ and $\delta>0$, there is a cutoff $N_0(k,\delta)$ after which every subset of size at least $\delta N$ contains a progression.

The script enumerates subsets and rejects each that contains a three-term progression mask. At $N=12$, a maximum witness is $\{1,2,4,8,9,11\}$; its density is one half. That finite example is compatible with the limit. A positive density in arbitrarily long intervals would contradict it. For a fixed finite colouring of a long interval, the largest colour class has density at least the reciprocal of the number of colours. Applying the theorem there yields a monochromatic progression.

**Pitfall.** Density of edges alone cannot force a *blue* clique when all edges are red. Ramsey theory allows either colour's target. Turán's theorem concerns one graph and a precise forbidden clique. Keeping the quantifiers in view tells you which counterexample to look for.
