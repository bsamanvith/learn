# Exercises CG: Computational geometry

🟢 warm-up · 🟡 core · 🔴 stretch · 🟣 proof · 🔁 callback · 💻 code. Solutions at the bottom.

---

### CG.1 🟢 Turns and areas
For $a = (1, 1)$, $b = (5, 2)$, $c = (3, 6)$ compute $\operatorname{orient}(a, b, c)$, say which way the path turns, and give the triangle's area. Then compute the area of the polygon $(0,0), (4,0), (4,3), (2,5), (0,3)$ with the shoelace formula.

### CG.2 🟢 A hull by hand
Run the monotone chain on $(0,0), (2,2), (1,4), (3,1), (4,4), (5,0), (2,5), (6,3)$. Which points are on the hull?

### CG.3 🟢 Counting triangles
A set of 12 points has 5 on its convex hull. How many triangles and edges does every triangulation have? How many Voronoi vertices does the Voronoi diagram have (general position)?

### CG.4 🟡 Point in polygon
Decide whether a point $q$ lies inside a simple (possibly non-convex) polygon with $n$ edges in $O(n)$ time, using a ray from $q$. What goes wrong when the ray passes through a vertex, and how do you fix it?

### CG.5 🟡 Largest distance
The *diameter* of a point set is the largest distance between two of its points. Show that it is attained by two hull vertices, and compute it in $O(n\log n)$ with rotating calipers.

### CG.6 🟡 Rectangle union
Compute the area of the union of $n$ axis-parallel rectangles in $O(n^2)$ by a sweep line, and say how a segment tree brings it to $O(n\log n)$.

### CG.7 🟡 Smallest angle
For the four points $(0,0), (4,0), (5,2), (0,1)$, which diagonal does the Delaunay triangulation use? Check with the in-circle test and compare the smallest angles of the two triangulations.

### CG.8 🟡 Nearest neighbour graph
Show that if $q$ is the nearest neighbour of $p$, then $pq$ is a Delaunay edge. Conclude that all nearest neighbours can be found in $O(n\log n)$.

### CG.9 🔴 Chan's algorithm
Work out the details of Chan's $O(n\log h)$ hull algorithm: groups of size $m$, Graham scan per group, wrapping with binary search per group, and the squaring sequence of guesses $m = 2^{2^t}$. Why squaring rather than doubling?

### CG.10 🔴 Randomised incremental Delaunay
Insert sites in random order into a Delaunay triangulation, fixing it by flips. Use backwards analysis to show the expected number of triangles created by the $i$-th insertion is at most 6.

### CG.11 🟣 Euclidean MST in Delaunay
Prove that every edge of a Euclidean minimum spanning tree of $P$ is an edge of the Delaunay triangulation. (Hint: the circle with the edge as diameter.)

### CG.12 🟣 The k-d tree bound
Prove $Q(n) \le 2 + 2Q(n/4)$ for the number of k-d tree regions a vertical line can cross, solve it, and show it is tight for some point sets.

### CG.13 🔁 Closest pair, by sweep
(Callback to divide and conquer.) Find the closest pair of points by sweeping left to right with a balanced BST of the points within the current best distance $\delta$ of the sweep line, ordered by $y$. Show each new point needs to be compared with $O(1)$ others and the total time is $O(n\log n)$.

### CG.14 💻 Robustness, measured
Implement the orientation test in floating point and with Python's `fractions.Fraction`. Reproduce the grid experiment of §7 at full $256 \times 256$ resolution and draw the signs as an image. Then run your monotone chain on 1000 nearly collinear points with floating-point and exact predicates and compare the outputs.

---

## Solutions

<details><summary>CG.1</summary>

$\operatorname{orient} = (5 - 1)(6 - 1) - (2 - 1)(3 - 1) = 20 - 2 = 18 > 0$: a left turn, area 9. Shoelace for the pentagon: $\tfrac12|\sum (x_i y_{i+1} - x_{i+1}y_i)| = \tfrac12|0 + 12 + (20 - 6) + (6 - 0) + 0| = \tfrac12 \cdot 32 = 16$. (Check: the $4 \times 3$ rectangle plus a triangle of base 4 and height 2: $12 + 4 = 16$.)
</details>

<details><summary>CG.2</summary>

Sorted: $(0,0), (1,4), (2,2), (2,5), (3,1), (4,4), (5,0), (6,3)$. Lower hull: $(0,0), (5,0), (6,3)$. Upper hull, right to left: $(6,3), (2,5), (1,4), (0,0)$; the point $(4,4)$ is popped because $(6,3), (4,4), (2,5)$ are collinear ($\operatorname{orient} = (-2)(2) - (1)(-4) = 0$), and the chain keeps only strict left turns. Hull vertices: $(0,0), (5,0), (6,3), (2,5), (1,4)$; $(4,4)$ lies on the edge from $(6,3)$ to $(2,5)$, and $(2,2)$ and $(3,1)$ are inside. Whether to report collinear boundary points is a convention to choose explicitly.
</details>

<details><summary>CG.3</summary>

Triangles $2 \cdot 12 - 5 - 2 = 17$, edges $3 \cdot 12 - 5 - 3 = 28$. Voronoi vertices correspond to Delaunay triangles: 17 (with no four sites cocircular).
</details>

<details><summary>CG.4</summary>

Shoot a horizontal ray from $q$ to the right and count the edges it crosses; $q$ is inside iff the count is odd (each crossing switches inside and outside, and far away is outside). Each edge test is $O(1)$ with orientation tests. If the ray passes exactly through a vertex, counting both incident edges or neither would be wrong when the polygon crosses the ray there; the standard fix counts an edge only if one endpoint is strictly above the ray and the other on or below it (half-open rule), which counts a pass-through vertex once and a touching vertex zero or two times.
</details>

<details><summary>CG.5</summary>

For a farthest pair $p, q$: if $p$ were not a hull vertex, it lies inside the hull, and the farthest point of the hull from $q$ is a vertex (distance to $q$ is convex, so it is maximised at a vertex), giving a longer pair. Rotating calipers: compute the hull ($O(n\log n)$), then rotate two parallel supporting lines around it; the farthest pair is among the $O(h)$ *antipodal* pairs touched by the lines, enumerated in one pass in $O(h)$.
</details>

<details><summary>CG.6</summary>

Sweep a vertical line over the $2n$ left and right edges. Between consecutive events the covered length $L$ of the sweep line is constant, so the area is $\sum L \cdot \Delta x$. Recomputing $L$ from the active intervals at each event costs $O(n)$ (after sorting the $y$-coordinates once), $O(n^2)$ in total. A segment tree over the $2n$ $y$-coordinates storing, per node, a cover count and the covered length below it supports interval insert and delete and reports $L$ in $O(\log n)$: $O(n\log n)$ total.
</details>

<details><summary>CG.7</summary>

Quadrilateral $a = (0,0)$, $b = (4,0)$, $c = (5,2)$, $d = (0,1)$. Diagonal $ac$ gives triangles $abc$ and $acd$; diagonal $bd$ gives $abd$ and $bcd$. In-circle test for $d$ against the counter-clockwise $abc$: rows $(0 - 0, 0 - 1, 0 + 1) = (0, -1, 1)$, $(4, -1, 16 + 1) = (4, -1, 17)$, $(5, 1, 25 + 1) = (5, 1, 26)$; determinant $0 \cdot(-26 - 17) - (-1)(104 - 85) + 1 \cdot(4 + 5) = 19 + 9 = 28 > 0$, so $d$ is inside the circle through $a, b, c$: $ac$ is not locally Delaunay, and the Delaunay triangulation uses $bd$. Its smallest angle is about $14.0°$ (at $b$ in triangle $abd$), against about $10.5°$ for the $ac$ triangulation (at $c$ in triangle $acd$), as the max-min angle property predicts.
</details>

<details><summary>CG.8</summary>

The circle with diameter $pq$ (or the circle centred at $p$ of radius $|pq|$ shrunk towards $p$) contains no other site: any site $s$ inside it would be closer to $p$ than $q$ is. A circle through $p$ and $q$ with no site inside implies $pq$ is a Delaunay edge (the empty-circle characterisation for edges). So build the Delaunay triangulation in $O(n\log n)$, and for each site scan its incident edges: total $O(n)$ more, since there are $O(n)$ edges.
</details>

<details><summary>CG.9</summary>

For a guess $m$: split into $\lceil n/m\rceil$ groups, Graham scan each ($O(m\log m)$ each, $O(n\log m)$ total). Gift-wrap: from the current hull vertex, find in each group the point of tangency by binary search on that group's hull ($O(\log m)$), and take the best of the $\lceil n/m\rceil$ candidates: $O((n/m)\log m)$ per step. Stop with failure after $m$ steps: total $O(n\log m)$. With $m = 2^{2^t}$, the first success has $m < h^2$, so $\log m < 2\log h$, and the costs $\sum_t n\,2^t$ sum to $O(n\log h)$. With doubling, there would be $\log h$ rounds each costing up to $n\log h$, giving $n\log^2 h$.
</details>

<details><summary>CG.10</summary>

Fix the set $S_i$ of the first $i$ sites; the triangulation $\mathrm{DT}(S_i)$ doesn't depend on the order. The triangles created when inserting the $i$-th site are exactly those of $\mathrm{DT}(S_i)$ incident to it. Running time backwards, the $i$-th site is a uniformly random element of $S_i$, so the expected number is the average degree in $\mathrm{DT}(S_i)$, which is $2E/i \le 2(3i - 6)/i < 6$. (Point location adds $O(\log n)$ expected per insertion with a history DAG or conflict lists.)
</details>

<details><summary>CG.11</summary>

Let $pq$ be an MST edge, and let $D$ be the closed disk with diameter $pq$. If some site $s$ were in $D$ (other than $p, q$), then $|ps| < |pq|$ and $|qs| < |pq|$ (angle $psq \ge 90°$). Removing $pq$ splits the MST into two parts; $s$ is in one of them, say $q$'s, and then the edge $ps$ crosses the cut and is lighter than $pq$, contradicting the cut property's converse (the MST would improve by the swap). So $D$ contains no other sites, and a circle through $p$ and $q$ with no site inside makes $pq$ a Delaunay edge (shrink it slightly while keeping $p, q$ on it). So the MST is computed from the $O(n)$ Delaunay edges by Kruskal in $O(n\log n)$.
</details>

<details><summary>CG.12</summary>

A node's region is split by a vertical line (at even depth), then each child by a horizontal line. A vertical query line $\ell$ meets at most one side of the vertical split, unless it coincides; so it meets at most one child region, which is then split horizontally into two grandchildren, both of which $\ell$ may cross. Counting the node and its children as $O(1)$, $Q(n) \le 2 + 2Q(n/4)$, and unrolling, $Q(n) = O(2^{\log_4 n}) = O(\sqrt n)$. Tight: for a $\sqrt n \times \sqrt n$ grid of points, a vertical line between two columns crosses $\Theta(\sqrt n)$ cells.
</details>

<details><summary>CG.13</summary>

Sort by $x$. Maintain $\delta$ (best distance so far) and a BST of points with $x \ge x_{\text{current}} - \delta$, keyed by $y$, deleting points from the left as the sweep passes. For a new point $p$, query the BST for $y \in [p_y - \delta, p_y + \delta]$: these points lie in a $\delta \times 2\delta$ rectangle in which any two are at least $\delta$ apart, so there are at most 6 (pack the rectangle into six $\tfrac\delta2 \times \tfrac{2\delta}{3}$ boxes, each of diameter below $\delta$). Update $\delta$, insert $p$. Each point is inserted and deleted once and causes $O(1)$ comparisons and $O(\log n)$ tree work: $O(n\log n)$.
</details>

<details><summary>CG.14</summary>

What to expect: the sign image is not a clean split by the line but a noisy band of wrong answers several ulps wide, with lattice-like structure. On nearly collinear inputs the floating-point hull can contain reflex vertices, miss extreme points, or (in less careful implementations) loop forever, while the exact version is always correct; with `Fraction` it is perhaps 50–100 times slower, which is why adaptive predicates only fall back to exact arithmetic when needed.
</details>
