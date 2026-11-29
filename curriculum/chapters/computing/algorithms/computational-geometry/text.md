# Computational geometry

The tour built hulls, sweeps, Voronoi diagrams and k-d trees from the orientation test. This text proves the
orientation and segment-crossing criteria, the correctness and $\Theta(n\log n)$ complexity of convex hulls, the
sweep-line invariant, the size and characterisations of Delaunay triangulations (via Euler's formula, the empty
circle, edge flips and the lifting map), and the $O(\sqrt n + k)$ bound for k-d tree range queries, and explains
why floating-point geometry needs care.

Notation: points $p = (p_x, p_y) \in \mathbb{R}^2$; $n$ input points, $h$ of them on the convex hull. We assume **general
position** unless stated (no three points collinear, no four cocircular, distinct $x$-coordinates); real code must
handle the degenerate cases, usually by symbolic perturbation.

## 1. Hook: where is the nearest hospital?

An ambulance service wants, for every address in a city, the nearest hospital. A ride-hailing app needs the nearest
free car to each request, updated every second. A video game needs to know, sixty times a second, which of
thousands of objects collide. A chip designer needs every pair of crossing wires on a layout with millions of them.
Doing any of this pair by pair is quadratic, and quadratic is hopeless at this scale. Computational geometry
turns these into $O(n\log n)$ preprocessing and logarithmic queries, using the plane's structure: nearby things
interact, far things don't, and a line swept across the plane meets things in order.

## 2. Intuition: let the geometry do the pruning

Every algorithm here exploits *order* that the plane provides for free. Sorting points by $x$ turns hull-building into
a single left-to-right pass in which a point that makes a right turn can never be on the hull again. A sweep line
reduces a two-dimensional question to a one-dimensional ordered list in which only neighbours matter. Voronoi
cells partition the plane so that "nearest site" becomes "which cell am I in". A k-d tree halves the candidate set
with each comparison, and discards whole regions that are too far away to matter.

Where the picture misleads: the pictures are drawn with exact real numbers. Computers use floating point, and a
test like "is this point left of that line?" can return the wrong answer for nearly collinear points; algorithms that
make inconsistent decisions can crash or produce non-convex "hulls". Exactness is part of the algorithm, not a detail.

## 3. Definitions

**Orientation.** $\operatorname{orient}(a, b, c) = \det\begin{pmatrix} b_x - a_x & c_x - a_x \\ b_y - a_y & c_y - a_y\end{pmatrix}$; it is positive if $a, b, c$ make a left
(counter-clockwise) turn, negative for a right turn, zero if collinear, and its absolute value is twice the area of
triangle $abc$.

**Convex hull.** $\operatorname{conv}(P)$ is the smallest convex set containing $P$; for finite $P$ it is a convex polygon whose vertices are points
of $P$. Output: the vertices in counter-clockwise order.

**Sweep line.** A vertical line moving left to right; the **status** is the ordered sequence of objects it currently crosses,
and **events** are the $x$-coordinates where the status changes.

**Voronoi diagram.** For sites $P$, the cell of $p$ is $V(p) = \{x : |x - p| \le |x - q| \ \forall q \in P\}$.

**Triangulation.** A maximal set of non-crossing segments between points of $P$; it subdivides $\operatorname{conv}(P)$ into triangles.
**Delaunay triangulation** $\mathrm{DT}(P)$: the triangulation in which no point of $P$ lies strictly inside the circumcircle of any triangle.

**k-d tree.** A binary tree whose root splits $P$ at the median $x$-coordinate, whose children split their halves at the median
$y$-coordinate, alternating with depth.

## 4. Worked examples

### (a) One orientation test

$a = (0, 0)$, $b = (4, 1)$, $c = (1, 3)$: $\operatorname{orient} = 4 \cdot 3 - 1 \cdot 1 = 11 > 0$, so $c$ is to the left of the directed line $ab$, and triangle $abc$ has
area $5.5$.

### (b) Monotone chain on six points

Points $(0,0), (1,2), (2,1), (3,3), (4,0), (5,2)$, already sorted by $x$. **Lower hull**, keeping left turns: start $(0,0), (1,2)$. Adding
$(2,1)$: $\operatorname{orient}((0,0),(1,2),(2,1)) = -3$, a right turn, pop $(1,2)$. Adding $(3,3)$: $\operatorname{orient}((0,0),(2,1),(3,3)) = 3$, keep. Adding $(4,0)$:
$\operatorname{orient}((2,1),(3,3),(4,0)) = -5$, pop $(3,3)$; $\operatorname{orient}((0,0),(2,1),(4,0)) = -4$, pop $(2,1)$. Adding $(5,2)$: $8$, keep. Lower hull $(0,0), (4,0), (5,2)$.
**Upper hull**, right to left: $(5,2), (4,0)$, then $(3,3)$ pops $(4,0)$; $(2,1)$ is kept for now; $(1,2)$ pops $(2,1)$; $(0,0)$ is kept. Upper hull
$(5,2), (3,3), (1,2), (0,0)$. Joined: $(0,0), (4,0), (5,2), (3,3), (1,2)$, with $(2,1)$ inside, after 10 orientation tests.

### (c) Counting a Delaunay triangulation

Ten random points with 6 on the hull: Theorem 6 predicts $2 \cdot 10 - 6 - 2 = 12$ triangles and $3 \cdot 10 - 6 - 3 = 21$ edges, and the sim's
brute-force empty-circle search finds exactly these. Every triangulation of the same points has the same counts; Delaunay is
distinguished by which 12 triangles it chooses.

### (d) A k-d tree range query

With $10^5$ uniform points, a $0.1 \times 0.1$ query square contains about 1000 points; the sim's k-d tree visits 1182 nodes to report
them, close to $\sqrt n + k \approx 1320$, while a linear scan visits all $10^5$.

## 5. Faded example

Prove that two segments $ab$ and $cd$, in general position (no three of the endpoints collinear), cross if and only if
$\operatorname{orient}(a, b, c)$ and $\operatorname{orient}(a, b, d)$ have opposite signs and $\operatorname{orient}(c, d, a)$ and $\operatorname{orient}(c, d, b)$ have opposite signs.

1. The first condition says $c$ and $d$ lie on $\underline{\quad}$ of the line through $a$ and $b$, so segment $cd$ meets that line at a single point $x$.
2. The second condition says the same for $a$, $b$ and the line through $c, d$, so segment $ab$ meets line $cd$ at a single point $y$.
3. The lines $ab$ and $cd$ are not parallel (else $\underline{\quad}$), so they meet in exactly one point, and $x = y$.
4. That point lies on both segments, so they cross. Conversely, if they cross at a point $z$, then $c$ and $d$ are on opposite sides of line $ab$ because $\underline{\quad}$.

<details><summary>Answers</summary>

1. opposite sides. 3. $c$ and $d$ would be on the same side of line $ab$ (or on it). Both $x$ and $y$ lie on line $ab$ and on line $cd$. 4. $z$ is strictly between $c$ and $d$ on segment $cd$ (general position rules out $z$ being an endpoint) and lies on line $ab$, which segment $cd$ therefore crosses; symmetrically for $a, b$.

</details>

## 6. Quick checks

1. Given the hull vertices in order, how do you test whether a query point is inside in $O(\log h)$?
2. Points arrive already sorted by $x$. How fast can you compute the hull?
3. How many Voronoi cells are unbounded?
4. Why is a k-d tree with median splits balanced, and what is its depth?

<details><summary>Answers</summary>

1. Fan the hull into triangles from vertex $v_0$; binary search on the orientation of the query against the rays $v_0v_i$ to find the wedge, then one orientation test against the edge $v_iv_{i+1}$.
2. $O(n)$: the monotone chain's two passes are linear once sorted.
3. Exactly the cells of the $h$ hull vertices: a site's cell is unbounded iff some direction makes it the farthest along that direction, i.e. iff it is a hull vertex.
4. Each split puts half the points (to within one) on each side, so depth $\lceil\log_2(n + 1)\rceil$.

</details>

## 7. Theory

### Orientation and its exactness

Expanding the determinant, $\operatorname{orient}(a, b, c)$ is twice the signed area of triangle $abc$ (the shoelace formula), positive when the
vertices are counter-clockwise. With integer coordinates of $b$ bits it is an exact integer of about $2b + 1$ bits. In floating point it is
computed with rounding errors and can return the wrong sign when the true value is tiny: the sim evaluates it for $(12, 12)$, $(24, 24)$ and
a $64 \times 64$ grid of points within 64 units in the last place of $(0.5, 0.5)$, and 1330 of the 4096 signs are wrong (Kettner et al.'s
"classroom example"). Shewchuk's adaptive predicates compute the sign exactly, falling back to extended precision only when the fast
estimate is too close to 0.

### Convex hulls

**Theorem 1.** Andrew's monotone chain computes the convex hull in $O(n\log n)$ time, of which the hull passes take $O(n)$ with at most $4n$
orientation tests.

*Proof.* Sort by $x$ (ties by $y$). The lower pass maintains the invariant: after processing $p_1, \dots, p_i$, the stack holds the lower hull of
$\{p_1, \dots, p_i\}$ from left to right. Adding $p_{i+1}$, the rightmost point, it must be on the new lower hull (it has the largest $x$). A stacked
point $q$ with predecessor $r$ stays on the lower hull iff $r, q, p_{i+1}$ turn left; if they don't, $q$ lies on or above segment $rp_{i+1}$ and is not a
lower-hull vertex, and once popped it never returns. Pops stop at the first left turn, and by convexity of the previous lower hull all earlier
turns are still left. The upper pass is symmetric, and the two chains share their endpoints. Each point is pushed once and popped at most
once per pass, and each test either pops or ends the loop: at most $2n$ tests per pass. $\square$

Graham's scan is the same idea, sorting by angle around the lowest point instead of by $x$.

**Theorem 2.** Any algorithm that outputs the hull vertices in order needs $\Omega(n\log n)$ time in the algebraic decision tree model.

*Proof.* Given numbers $x_1, \dots, x_n$, form points $(x_i, x_i^2)$ on the parabola $y = x^2$, which is strictly convex, so every point is a hull vertex.
Reading the hull counter-clockwise from the leftmost point lists the $x_i$ in increasing order. So sorting reduces to hulls with $O(n)$ extra work,
and sorting needs $\Omega(n\log n)$ in that model (Ben-Or; for comparisons, the information-theoretic bound). $\square$

**Gift wrapping** (Jarvis march) starts at the lowest point and, from each hull vertex, scans all points for the one such that all others are to its left:
$O(n)$ per hull vertex, $O(nh)$ total. **Chan's algorithm** guesses $h^* = 2^{2^t}$, splits the points into groups of size $h^*$, computes each group's hull
by Graham scan, and gift-wraps over the groups using $O(\log h^*)$ binary searches per group per step, giving up after $h^*$ steps; the guesses
cost a geometric series dominated by the last, $O(n\log h)$, which is optimal.

**Expected hull size.** For $n$ uniform points in a convex polygon with $r$ vertices, $\mathbb{E}[h] = \tfrac{2r}{3}\ln n + O(1)$, so $\tfrac83\ln n$ for a square;
in a disk it is $\Theta(n^{1/3})$, about $3.38\,n^{1/3}$ (Rényi and Sulanke). The sim's averages match both. So on random data gift wrapping is often
competitive, and hulls are small.

### Sweep lines

**Theorem 3 (Shamos and Hoey 1976).** Whether any two of $n$ segments intersect can be decided in $O(n\log n)$ time.

*Proof.* Events are the $2n$ endpoints, sorted by $x$. The status is a balanced search tree of the segments cut by the sweep line, ordered by
the $y$-coordinate of the cut (comparisons are orientation tests). At a left endpoint insert the segment and test it against its new neighbours above
and below; at a right endpoint delete it and test the two segments that become adjacent. Stop at the first intersection found.

If the algorithm reports an intersection, there is one. Conversely, suppose some pair intersects, and let $p$ be the leftmost intersection point,
of segments $s$ and $t$. Just to the left of $p$, no segment lies between $s$ and $t$ in the status: such a segment would have to end before $p$ (then
look at the moment after it ends) or reach $p$'s neighbourhood between them and so cross $s$ or $t$ at or before $p$, contradicting the choice of $p$
in general position. The status order changes only at events before $p$, as there are no crossings left of $p$; so $s$ and $t$ became adjacent at
some event left of $p$, the insertion of one of them or the deletion of a segment between them, and were tested then. Each event costs $O(\log n)$
for the tree and $O(1)$ tests. $\square$

**Bentley–Ottmann** continues past intersections: crossings are added to the event queue as they are discovered between neighbours, and at a
crossing the two segments swap places in the status (each then tested with its new neighbour). It reports all $k$ intersections in
$O((n + k)\log n)$ time; Chazelle and Edelsbrunner achieved the optimal $O(n\log n + k)$. The same sweep computes unions of rectangles, polygon
overlays for maps, and (in 3-D, a sweep *plane*) collision candidates.

### Voronoi diagrams and Delaunay triangulations

Each Voronoi cell $V(p) = \bigcap_{q \ne p}\{x : |x - p| \le |x - q|\}$ is an intersection of half-planes, hence convex. Voronoi edges are pieces of
perpendicular bisectors; a Voronoi vertex is equidistant from three sites, the centre of a circle through them with no site inside.

**Theorem 4 (duality).** Joining $p$ and $q$ whenever $V(p)$ and $V(q)$ share an edge gives a triangulation, the Delaunay triangulation: its triangles
correspond to Voronoi vertices, and each triangle's circumcircle (centred at that vertex) has no site in its interior.

*Sketch.* A Voronoi vertex $v$ is the centre of an empty circle through exactly three sites (general position), whose cells meet at $v$; their three
pairs of cells share edges, giving a triangle. Conversely an empty circle through three sites centres a point equidistant from them and farther from
all others, which is a Voronoi vertex. That these triangles tile the hull follows from the planarity of the Voronoi diagram (or from the lifting map
below). $\square$

**Theorem 5 (empty circle and local Delaunay).** For a triangulation $T$ of $P$, these are equivalent: (i) $T$ is Delaunay (every circumcircle is empty);
(ii) every interior edge is **locally Delaunay**: for the two triangles $abc$, $abd$ sharing it, $d$ is not inside the circumcircle of $abc$.

*Proof via the lifting map.* Lift each point to the paraboloid: $\hat p = (p_x, p_y, p_x^2 + p_y^2)$. A circle $\{x : |x - c|^2 = r^2\}$ lifts into a plane: $z = 2c\cdot x - |c|^2 + r^2$.
A point is inside the circle iff its lift is below that plane. So the triangles with empty circumcircles are exactly the faces of the **lower convex
hull** of the lifted points, projected back down. A triangulation is the projection of a polyhedral surface through the lifted points; it is
locally Delaunay at an edge iff that surface is convex (bends upwards) across the edge; and a surface that is locally convex at every edge and spans
the convex hull is the lower hull itself. So (ii) ⇒ (i), and (i) ⇒ (ii) is immediate. $\square$

The lifting map also says the in-circle test is a 3-D orientation test: $d$ is inside the circle through counter-clockwise $a, b, c$ iff the
$3 \times 3$ determinant of the rows $(a_x - d_x,\ a_y - d_y,\ |a - d|^2)$, and likewise for $b$ and $c$, is positive.

**Lawson's flip algorithm.** Start from any triangulation; while some edge $ab$ is not locally Delaunay, replace it by the other diagonal $cd$ of the
quadrilateral $acbd$. Each flip lowers the lifted surface, so no triangulation repeats and it terminates (in $O(n^2)$ flips) at the Delaunay
triangulation. Each flip also increases the vector of angles sorted in increasing order (lexicographically), so **the Delaunay triangulation maximises
the minimum angle** over all triangulations, the property that makes it good for finite-element meshes and terrain models.

**Theorem 6 (size).** Every triangulation of $n$ points with $h$ on the hull has $2n - h - 2$ triangles and $3n - h - 3$ edges. The Voronoi diagram has at most
$2n - 5$ vertices and $3n - 6$ edges.

*Proof.* Euler's formula for the planar graph: $n - E + F = 2$, with $F = T + 1$ faces counting the outer one. Each triangle has 3 edge-sides, the outer
face has $h$, and each edge has two sides: $3T + h = 2E$. Solving, $T = 2n - h - 2$ and $E = 3n - h - 3$. The Voronoi counts follow by duality
(vertices ↔ triangles, edges ↔ edges), maximised at $h = 3$. $\square$

**Algorithms.** Fortune's sweep maintains a *beach line* of parabolic arcs (the points equidistant from the sweep line and the nearest site above it)
and builds the Voronoi diagram in $O(n\log n)$. Randomised incremental insertion inserts sites in random order, locates each in the current
triangulation and restores the Delaunay property by flips; by backwards analysis the expected number of new triangles per insertion is at most 6
(the average degree in a planar triangulation is below 6), and the whole algorithm runs in $O(n\log n)$ expected time. $\Omega(n\log n)$ is a lower
bound, since the Delaunay triangulation contains the convex hull. Among other things the Delaunay triangulation contains the Euclidean minimum
spanning tree and every nearest-neighbour pair, so both follow in $O(n\log n)$.

### Spatial indexes

**Theorem 7.** A k-d tree on $n$ points in the plane is built in $O(n\log n)$ time and $O(n)$ space, and reports the $k$ points in an axis-parallel
rectangle in $O(\sqrt n + k)$ time.

*Proof.* Building: presort by $x$ and by $y$, then each level splits both lists in linear time: $O(n)$ per level, $\log n$ levels. Query: subtrees
whose region lies entirely inside the rectangle are reported in time proportional to their size, $O(k)$ in total. Every other visited node's region
crosses the rectangle's boundary, so crosses one of its four sides' lines. Let $Q(n)$ bound the number of regions in a subtree of size $n$ that a
vertical line can cross. Two levels down, the line crosses at most two of the four grandchildren's regions (one split is vertical, so it separates
the line from one side): $Q(n) \le 2 + 2Q(n/4)$, giving $Q(n) = O(\sqrt n)$. The same holds for horizontal lines. $\square$

In $d$ dimensions the query bound is $O(n^{1-1/d} + k)$, and nearest-neighbour search, very fast in 2 or 3 dimensions, degrades towards a linear scan
as $d$ grows, because almost every cell is close to the query's ball (the curse of dimensionality). Range trees trade space for time,
$O(\log^2 n + k)$ queries in $O(n\log n)$ space. **R-trees** group objects into nested bounding boxes and suit disk pages and non-point objects:
they are the spatial indexes of PostGIS and SQLite. Learned embeddings in hundreds of dimensions use approximate methods (HNSW graphs,
locality-sensitive hashing) instead.

## 8. Pitfalls

- **Floating-point predicates.** Inconsistent orientation answers can make hull or triangulation code loop forever or output garbage. Use integer coordinates with exact arithmetic, or robust adaptive predicates.
- **Degenerate inputs.** Collinear hull points, vertical segments, shared endpoints and four cocircular points are where real code breaks. Decide whether collinear points belong on the hull, and test them.
- **Comparing angles with `atan2`.** It is slower and less exact than orientation tests; Graham's sort can compare by orientation directly.
- **Gift wrapping on large hulls.** $O(nh)$ is quadratic when many points are on the hull, as with points on a circle.
- **k-d trees in high dimensions.** Beyond about 20 dimensions they rarely beat a linear scan for nearest neighbours.
- **Mixing up Voronoi and Delaunay.** Voronoi partitions the plane into regions; Delaunay connects the sites. Each is computable from the other in $O(n)$.

## 9. Simulation

[`sims/geometry.py`](/computing/algorithms/computational-geometry/sims/geometry/) counts wrong floating-point orientation signs against exact
rational arithmetic (1330 of 4096); runs the monotone chain and gift wrapping (checked against a brute-force hull) and counts orientation tests (below
$4n$, and exactly $h(n - 2)$); measures mean hull sizes for points in a square and a disk against $\tfrac83\ln n$ and $3.38\,n^{1/3}$; checks a
sweep-line intersection test against brute force on 300 random segment sets; finds Delaunay triangulations by brute-force empty circles and confirms
$2n - h - 2$ triangles and $3n - h - 3$ edges; and counts k-d tree node visits for nearest-neighbour and range queries up to $10^5$ points.

## 12. Connections

- **← <Ref to="computing/algorithms/sorting-and-search">sorting and search</Ref>:** hulls start by sorting, and the parabola reduction shows sorting is as hard.
- **← <Ref to="computing/data-structures/trees-and-search-trees">search trees</Ref>:** the sweep status is a balanced BST; k-d trees generalise BSTs to two keys.
- **← <a href="/computing/algorithms/divide-and-conquer/">divide and conquer</a>:** the closest pair of points in $O(n\log n)$, and divide-and-conquer hulls.
- **→ <a href="/computing/algorithms/minimum-spanning-trees/">minimum spanning trees</a>:** the Euclidean MST is a subgraph of the Delaunay triangulation.
- **→ <a href="/computing/algorithms/approximation-algorithms/">approximation algorithms</a>:** Euclidean TSP has a PTAS because of geometry.
- **→ <a href="/ml/llm/retrieval/">retrieval</a>:** nearest-neighbour search in embedding space, where exact spatial indexes give way to approximate ones.

## Further reading

- de Berg, Cheong, van Kreveld and Overmars, *Computational Geometry: Algorithms and Applications* (3rd ed., 2008).
- Cormen, Leiserson, Rivest and Stein, *Introduction to Algorithms* (4th ed.), ch. 33.
- Shewchuk, "Adaptive precision floating-point arithmetic and fast robust geometric predicates" (1997).
- Kettner, Mehlhorn, Pion, Schirra and Yap, "Classroom examples of robustness problems in geometric computations" (2008).
