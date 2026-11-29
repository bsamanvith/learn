# Exercises TD: Topological data analysis and persistent homology

🟢 warm-up · 🟡 core · 🔴 stretch · 🟣 proof · 🔁 callback · 💻 code. Solutions at the bottom.

---

### TD.1 🟢 An equilateral triangle
Give the $H_0$ and $H_1$ barcodes of the Rips filtration of the vertices of an equilateral triangle of side 1.

### TD.2 🟢 Points on a line
Give the $H_0$ barcode of the Rips filtration of $\{0, 1, 3, 6\} \subseteq \mathbb R$. Does $H_1$ have any bars of positive length?

### TD.3 🟢 Reading a barcode
An $H_0$ barcode has bars $[0, 0.2)$, $[0, 0.3)$, $[0, 1.4)$, $[0, \infty)$ and an $H_1$ barcode $[0.35, 0.4)$, $[0.5, 1.9)$. Find $\beta_0$ and $\beta_1$ at $\epsilon = 0.25, 0.37, 1, 2$, and describe the data.

### TD.4 🟡 The hexagon
Compute the $H_1$ barcode of the Rips filtration of the vertices of a regular hexagon of side 1, and exhibit the 2-chain that kills the loop.

### TD.5 🟡 Reduction by hand
Four points $a, b, c, d$ with $ab = bc = cd = da = 1$ and $ac = bd = 1.5$ (a rhombus-like metric). Order the simplices, reduce the boundary matrix over $\mathbb Z/2$, and read off all bars.

### TD.6 🟡 Rips is flag, Čech is not
Show that $\mathrm{VR}_\epsilon(X)$ is determined by its edges, and find three points in the plane and a radius $r$ for which all three edges of $\check C_r$ are present but the triangle is not.

### TD.7 🟡 Single linkage
Prove that the finite $H_0$ deaths of a Rips filtration are the edge lengths of a minimum spanning tree. What happens with ties?

### TD.8 🟡 A bottleneck distance
Compute $d_B$ between $D = \{(0, 4), (1, 2)\}$ and $D' = \{(0.5, 4.2)\}$.

### TD.9 🟡 Sharpness of $2\delta$
Find a point cloud and a perturbation by $\delta$ for which a bar moves by exactly $2\delta$.

### TD.10 🟣 Positive and negative simplices
Let $K' = K \cup \{\sigma\}$ with $\dim\sigma = k$. Show that either $\beta_k(K') = \beta_k(K) + 1$ and the other Betti numbers agree, or $\beta_{k-1}(K') = \beta_{k-1}(K) - 1$ and the others agree.

### TD.11 🟣 Euler characteristic from bars
Deduce from TD.10 that $\sum_k(-1)^k\#\{k\text{-simplices of } K_\epsilon\} = \sum_k(-1)^k\beta_k(K_\epsilon)$ for every $\epsilon$.

### TD.12 🟣 🔁 Persistence as a module
For a filtration $K_1 \subseteq \cdots \subseteq K_m$, show that $M = \bigoplus_iH_k(K_i)$ is a graded $\mathbb F[t]$-module, and that the interval $[i, j)$ corresponds to the summand $t^i\mathbb F[t]/(t^{j-i})$. Which summands give infinite bars?

### TD.13 🔴 Circles
For $n$ evenly spaced points on the unit circle, prove that the $H_1$ bar is born at $2\sin\frac\pi n$, that it cannot die before $\sqrt3$, and that it dies at exactly $\sqrt3$ when $3 \mid n$.

### TD.14 🔴 Coefficients matter
Using a triangulation of $\mathbb RP^2$, explain why a dense sample of $\mathbb RP^2$ has a long $H_1$ bar with $\mathbb Z/2$ coefficients and none with $\mathbb Q$ coefficients. What happens in $H_2$?

### TD.15 💻 Your own persistence
Implement the Rips filtration up to triangles and the reduction algorithm. Test it on a figure eight (two loops sharing a point) and on a noisy annulus, and plot the persistence diagrams.

---

## Solutions

<details><summary>TD.1</summary>

At $\epsilon = 1$ all three edges and the triangle appear together. Two edges are negative (merging components), the third is positive (it creates the loop), and the triangle kills that loop at once. $H_0$: $[0, 1)$ twice and $[0, \infty)$. $H_1$: only the zero-length bar $[1, 1)$, which is not drawn.
</details>

<details><summary>TD.2</summary>

Edge lengths: $1$ ($0$–$1$), $2$ ($1$–$3$), $3$ ($0$–$3$ and $3$–$6$), $5$, $6$. Kruskal accepts $1$, $2$, then $3$ ($3$–$6$), so $H_0$: $[0, 1)$, $[0, 2)$, $[0, 3)$, $[0, \infty)$. At $\epsilon = 3$ the edge $0$–$3$ closes the cycle $0, 1, 3$, but the triangle $\{0, 1, 3\}$, of diameter 3, appears at the same time. Similarly later. All $H_1$ bars have length zero. (In fact the Rips complex of points on a line is always a disjoint union of contractible pieces: each component is a cone.)
</details>

<details><summary>TD.3</summary>

$\epsilon = 0.25$: $\beta_0 = 3$ (bars $[0, 0.3)$, $[0, 1.4)$, $[0, \infty)$), $\beta_1 = 0$. $\epsilon = 0.37$: $\beta_0 = 2$, $\beta_1 = 1$ (the short bar). $\epsilon = 1$: $\beta_0 = 2$, $\beta_1 = 1$ (the long bar). $\epsilon = 2$: $\beta_0 = 1$, $\beta_1 = 0$. Reading: two clusters, separated by a gap of about 1.4, and one of them (or the union) has a robust loop living from $0.5$ to $1.9$; the $[0.35, 0.4)$ loop and the two short $H_0$ bars are noise.
</details>

<details><summary>TD.4</summary>

The hexagon closes at $\epsilon = 1$: $[1, \cdot)$. At $\epsilon = \sqrt3$ the short diagonals appear, and with them the triangles $v_0v_1v_2$, $v_2v_3v_4$, $v_4v_5v_0$ and $v_0v_2v_4$. Mod 2, the sum of their boundaries is the hexagon (each short diagonal appears twice and cancels). So the bar is $[1, \sqrt3)$. The long diagonals (length 2) are not needed.
</details>

<details><summary>TD.5</summary>

Order: $a, b, c, d$ (0); $ab, bc, cd, da$ (1); $ac, bd$ (1.5); then the triangles $abc, abd, acd, bcd$ (1.5). Reduction: $ab$ low $b$; $bc$ low $c$; $cd$ low $d$; $da = a + d$, low $d$, add $cd$: $a + c$, low $c$, add $bc$: $a + b$, add $ab$: $0$. So $da$ is positive. $ac = a + c$ reduces to $0$ the same way (positive), and so does $bd$. Triangles: $abc = ab + bc + ac$, low $ac$: pairs with $ac$. $abd = ab + bd + da$, low $bd$ (the last of them in the order): pairs with $bd$. $acd = ac + cd + da$, low $ac$, clash with $abc$: add, $ab + bc + cd + da$, low $da$: pairs with $da$. $bcd$ reduces to $0$ (it creates an $H_2$ class, the hollow tetrahedron). Bars: $H_0$: $[0, 1)$ three times (pairs $(b, ab), (c, bc), (d, cd)$), $[0, \infty)$. $H_1$: $(da, acd)$ gives $[1, 1.5)$, and $(ac, abc)$, $(bd, abd)$ have length zero. One loop, the 4-cycle, living from 1 to 1.5.
</details>

<details><summary>TD.6</summary>

A subset is a Rips simplex iff each pair is within $\epsilon$, iff each of its edges is in the complex. For Čech: an equilateral triangle of side 1 and $r = 0.55$. Pairs of discs of radius $0.55$ overlap (centres 1 apart), but the only candidate common point for all three is the centre, at distance $\frac1{\sqrt3} \approx 0.577 > 0.55$ from each vertex.
</details>

<details><summary>TD.7</summary>

By Theorem 4(i) (or TD.10), an edge is negative iff it lowers $\beta_0$, iff its endpoints lie in different components of the complex built so far, and the complex's components are those of its 1-skeleton. Processing edges by length and accepting exactly those that join components is Kruskal's algorithm, which builds a minimum spanning tree; the deaths are the accepted lengths. With ties, different tie-breaks give different trees, but every minimum spanning tree has the same multiset of edge lengths, so the barcode does not depend on the tie-break.
</details>

<details><summary>TD.8</summary>

Option 1: $(0, 4) \leftrightarrow (0.5, 4.2)$ costs $\max(0.5, 0.2) = 0.5$, and $(1, 2) \to$ diagonal costs $\frac{2 - 1}2 = 0.5$: total $0.5$. Option 2: $(1, 2) \leftrightarrow (0.5, 4.2)$ costs $2.2$. Option 3: everything to the diagonal costs $2$. So $d_B = 0.5$.
</details>

<details><summary>TD.9</summary>

Two points at distance 1. Move each away from the other by $\delta$: the distance becomes $1 + 2\delta$, and the $H_0$ bar $[0, 1)$ becomes $[0, 1 + 2\delta)$, which is at bottleneck distance exactly $2\delta$ (matching it to the diagonal would cost $\frac12$, larger for small $\delta$).
</details>

<details><summary>TD.10</summary>

$C_j(K') = C_j(K)$ for $j \ne k$, and $C_k(K') = C_k(K) \oplus \mathbb F\sigma$. Case 1: $\partial\sigma \in B_{k-1}(K)$, say $\partial\sigma = \partial c$. Then $\sigma - c$ is a new cycle, $\dim Z_k$ rises by 1, $B_{k-1}$ is unchanged, and $B_k$ is unchanged (no new $(k+1)$-simplices), so $\beta_k$ rises by 1 and the others stay. Case 2: $\partial\sigma \notin B_{k-1}(K)$. Then $\partial$ on $C_k(K')$ has rank one more, so $Z_k$ is unchanged and $B_{k-1}$ grows by one dimension; $Z_{k-1}$ is unchanged, so $\beta_{k-1}$ drops by 1.
</details>

<details><summary>TD.11</summary>

Build $K_\epsilon$ one simplex at a time from the empty complex, where both sides are $0$. Adding a $k$-simplex changes the left side by $(-1)^k$. By TD.10 it changes the right side by $+(-1)^k$ (case 1, $\beta_k$ up) or by $-(-1)^{k-1} = (-1)^k$ (case 2, $\beta_{k-1}$ down). So the two sides stay equal. (The simulation checks this at four scales.)
</details>

<details><summary>TD.12</summary>

Let $t$ act on $H_k(K_i)$ by the inclusion-induced map to $H_k(K_{i+1})$. Then $M$ is a module over $\mathbb F[t]$ with $t^jM_i \subseteq M_{i+j}$, i.e. graded, and finitely generated (each $M_i$ is finite-dimensional and there are finitely many). A class born at $i$ and dying at $j$ spans $\mathbb F$ in degrees $i, \ldots, j - 1$, with $t$ mapping each copy to the next and $t^{j-i}$ killing it: that is the cyclic module generated in degree $i$ with relation $t^{j-i} = 0$, i.e. $t^i\mathbb F[t]/(t^{j-i})$. Free summands $t^i\mathbb F[t]$, never killed, give the infinite bars $[i, \infty)$. The structure theorem for finitely generated graded modules over the PID $\mathbb F[t]$ gives the decomposition (Zomorodian and Carlsson, 2005).
</details>

<details><summary>TD.13</summary>

Birth: the shortest distance between distinct points is the side $2\sin\frac\pi n$; below it there are no edges, and at it the whole $n$-gon appears, whose cycle is not a boundary (no triangles yet, since any triangle has a side of at least $2\sin\frac{2\pi}n$). Lower bound for death: a 2-chain bounding the polygon must contain, mod 2, a triangle containing the centre (the parity of the number of triangles containing a generic point $p$ changes only when $p$ crosses an edge of the boundary, and it is 0 far away, outside the circle; the polygon separates the centre from infinity once). A triangle inscribed in the unit circle and containing the centre has its three arcs each at most $\pi$, summing to $2\pi$, so the largest is at least $\frac{2\pi}3$; the chord opposite it has length $2\sin(\text{arc}/2) \ge \sqrt3$. When $3 \mid n$: the triangle $v_0v_{n/3}v_{2n/3}$ has sides $\sqrt3$, and fans $v_0v_iv_{i+1}$ ($1 \le i < n/3$) and similarly on the other two arcs have sides at most $\sqrt3$; together they bound the polygon.
</details>

<details><summary>TD.14</summary>

$H_1(\mathbb RP^2; \mathbb Z) = \mathbb Z/2$, and by the universal coefficient theorem $H_1(\mathbb RP^2; \mathbb Z/2) = \mathbb Z/2$ and $H_1(\mathbb RP^2; \mathbb Q) = 0$: the generator $\gamma$ satisfies $2\gamma = \partial(\text{the whole surface})$, which is $0$ mod 2 but makes $\gamma$ a boundary rationally (up to the factor $\frac12$). For a dense sample, the Rips complex at moderate scales is homotopy equivalent to $\mathbb RP^2$ (Hausmann, Latschev), so its $\mathbb Z/2$ barcode has a long $H_1$ bar and a long $H_2$ bar ($H_2(\mathbb RP^2; \mathbb Z/2) = \mathbb Z/2$), and its $\mathbb Q$ barcode has neither. Barcodes are a function of the field.
</details>

<details><summary>TD.15</summary>

The simulation is a reference implementation: build simplices with their diameters, sort, reduce with column sets and symmetric difference, and pair lows. For a figure eight (two circles of radius 1 touching at one point, sampled at spacing about 0.2), expect one infinite $H_0$ bar and two long $H_1$ bars, both born near the spacing and dying near $\sqrt3$. For a noisy annulus with inner radius 1 and outer radius 1.5, expect one long $H_1$ bar born at about the sampling gap and dying near $\sqrt3$ times the inner radius or a little more, plus many short bars near the diagonal. Check your $\beta_0, \beta_1$ against a direct rank computation, as the simulation does.
</details>
