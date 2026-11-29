# Topological data analysis and persistent homology

The tour built Vietoris–Rips complexes from point clouds, tracked homology across scales, read barcodes and persistence diagrams,
and met the stability theorem. This text proves the Rips–Čech sandwich, defines persistence modules and states their interval
decomposition, proves that the column-reduction algorithm computes Betti numbers and the barcode, proves that $H_0$ persistence is
single-linkage clustering via Kruskal's algorithm, derives Rips stability from the stability theorem, and works out the barcode of
points on a circle.

Notation: $X = \{x_1, \ldots, x_n\}$ is a finite metric space; $\mathbb F = \mathbb Z/2$ unless stated; complexes, chains, boundary maps, Betti numbers and the
Euler characteristic are from <Ref to="math/topology/simplicial-homology">Simplicial homology</Ref>; modules over a PID and their structure
theorem from <Ref to="math/algebra/modules">Modules</Ref>.

## 1. Hook: shape without a scale

Data often have shape: a periodic signal traces a loop in delay coordinates, a cell cycle is a circle in gene-expression space, a
molecule's conformations form a torus, clusters are components. But a sample is finite, so it has no topology of its own: any
topology must come from choosing a scale, and the answer depends on the choice. Persistent homology refuses to choose. It computes
homology at every scale, follows each feature from birth to death, and reports the lifetimes. The output is a multiset of intervals,
computable by one sparse matrix reduction and provably stable under noise.

## 2. Intuition: holes that last

Thicken every point into a disc of radius $r$. For tiny $r$ the union is dust. As $r$ grows, discs overlap and components merge; a ring of
discs encloses a gap, which is a hole; as $r$ grows further the gap fills in. A loop in the underlying shape produces a hole that
appears at roughly the sampling spacing and survives until $r$ reaches the size of the loop. Random gaps between nearby points
appear and fill almost at once. So *lifetime* separates signal from noise, and since a lifetime is a difference of two scales,
moving the data a little can change it only a little.

## 3. Definitions

**Definition 1 (Rips and Čech).** $\mathrm{VR}_\epsilon(X)$ has a simplex $\sigma \subseteq X$ whenever $\operatorname{diam}\sigma \le \epsilon$. For $X \subseteq \mathbb R^d$, the Čech complex $\check C_r(X)$ has a
simplex $\sigma$ whenever $\bigcap_{x \in \sigma}\bar B(x, r) \ne \emptyset$.

**Definition 2 (filtration).** A *filtration* of a finite complex $K$ is a function $f: K \to \mathbb R$ with $f(\sigma) \le f(\tau)$ whenever $\sigma \subseteq \tau$; its sublevel sets
$K_a = f^{-1}(-\infty, a]$ are subcomplexes, increasing in $a$. The Rips filtration on the full simplex $\Delta^{n-1}$ on $X$ is $f(\sigma) = \operatorname{diam}\sigma$.

**Definition 3 (persistence module).** A family of $\mathbb F$-vector spaces $V_a$, $a \in \mathbb R$, with linear maps $v_a^b: V_a \to V_b$ for $a \le b$, such that $v_a^a = \mathrm{id}$ and
$v_b^cv_a^b = v_a^c$. Example: $V_a = H_k(K_a; \mathbb F)$ with maps induced by inclusion. The *interval module* $\mathbb F_{[b, d)}$ is $\mathbb F$ for $a \in [b, d)$ and $0$ otherwise,
with identity maps inside the interval.

**Definition 4 (barcode, diagram).** If $V \cong \bigoplus_j\mathbb F_{[b_j, d_j)}$, the multiset $\{[b_j, d_j)\}$ is the *barcode* and $\{(b_j, d_j)\}$ the *persistence diagram* $D(V)$.
The *persistent Betti numbers* are $\beta^{a, b} = \operatorname{rank}v_a^b$.

**Definition 5 (bottleneck distance).** For diagrams $D, D'$, each augmented by all points of the diagonal $\Delta$ with infinite multiplicity,
$d_B(D, D') = \inf_\gamma\sup_{p \in D}\|p - \gamma(p)\|_\infty$ over bijections $\gamma: D \cup \Delta \to D' \cup \Delta$. Matching $(b, d)$ to the diagonal costs $\frac{d - b}2$.

## 4. Worked examples

### (a) Four points on a square

Corners of a unit square. All four vertices are born at 0. At $\epsilon = 1$ the four sides appear: three of them merge components and
the fourth closes a loop. At $\epsilon = \sqrt2$ the diagonals and all four triangles appear, and the square loop is the boundary of two of
the triangles. Barcode: $H_0$: $[0, 1)$ three times and $[0, \infty)$; $H_1$: $[1, \sqrt2)$. (At $\sqrt2$ the boundary of the tetrahedron is
complete, so in a filtration that stops at triangles an $H_2$ class $[\sqrt2, \infty)$ is born too.)

### (b) Evenly spaced points on a circle

$n$ points on the unit circle. The $H_1$ bar is born at the side $2\sin\frac\pi n$, when the polygon closes. It dies at the smallest
$\epsilon$ for which some triangle containing the centre is in the complex (Proposition 8): for $3 \mid n$ that is $\sqrt3$, the side of the
inscribed equilateral triangle; for $n = 16$ it is $2\sin\frac{3\pi}8 \approx 1.848$, using arcs of $5, 5, 6$ steps. The simulation finds exactly these bars:
$[1, 1.732)$, $[0.684, 1.732)$, $[0.518, 1.732)$, $[0.390, 1.848)$ for $n = 6, 9, 12, 16$.

### (c) Čech is not flag

Three points forming an equilateral triangle of side 1. The pairwise balls of radius $\frac12$ touch, but all three meet only for
$r \ge \frac1{\sqrt3}$, the circumradius. So $\check C_{1/2}$ is a hollow triangle, with $\beta_1 = 1$, while $\mathrm{VR}_1$ is the filled triangle. The Čech
complex is correct (by the nerve lemma, the union of three discs of radius $\frac12$ really does enclose a gap), and Rips is an approximation.

## 5. Faded example

Compute the barcode of the filtered triangle with $a, b, c$ at $0$, $ab$ and $bc$ at $1$, $ac$ at $1.5$, and $abc$ at $1.5$, using the reduction algorithm.

1. Order: $a, b, c, ab, bc, ac, abc$ (indices 1–7; faces before cofaces at equal value). Columns: $\partial ab = a + b$ (rows 1, 2), $\partial bc = b + c$
   (rows 2, 3), $\partial ac = a + c$ (rows 1, 3), $\partial abc = ab + bc + ac$ (rows 4, 5, 6).
2. Reduce: $\mathrm{low}(ab) = 2$, $\mathrm{low}(bc) = 3$. $\mathrm{low}(ac) = 3$ clashes with $bc$: add, $a + c + b + c = a + b$, low $2$, clashes with $ab$: add, $0$. So $ac$ is
   *positive*: it creates a loop. $\mathrm{low}(abc) = 6$ ($ac$), no clash.
3. Pairs: $(b, ab)$ gives $[0, 1)$; $(c, bc)$ gives $[0, 1)$; $(ac, abc)$ gives $[1.5, 1.5)$, a bar of length zero, not drawn. $a$ is unpaired: $[0, \infty)$.

Now you: change the filtration so $abc$ enters at $2$. *(Same pairs, but the $H_1$ bar is $[1.5, 2)$: the loop lives until the triangle fills it.)*

## 6. Quick checks

1. What is $\beta_0$ of $\mathrm{VR}_0(X)$? *($n$: no edges, since distinct points have positive distance.)*
2. How many bars does the $H_0$ barcode of $n$ points have? *($n$: $n - 1$ finite ones and one infinite.)*
3. Is a point near the diagonal of a persistence diagram important? *(Usually not: it is a feature with a short lifetime.)*
4. Why is $\mathrm{VR}_\epsilon(X)$ determined by its 1-skeleton? *(A set of points is a simplex iff all pairs are within $\epsilon$, iff all its edges are present.)*

## 7. Theory

**Proposition 1 (sandwich).** For $X \subseteq \mathbb R^d$, $\check C_{\epsilon/2}(X) \subseteq \mathrm{VR}_\epsilon(X) \subseteq \check C_\epsilon(X)$; by Jung's theorem the last can be improved to $\check C_{\epsilon\sqrt{d/(2d+2)}}(X)$.

*Proof.* If closed balls of radius $\frac\epsilon2$ around the points of $\sigma$ share a point $p$, then $|x - y| \le |x - p| + |p - y| \le \epsilon$. If $\operatorname{diam}\sigma \le \epsilon$, then
every point of $\sigma$ lies within $\epsilon$ of $x_0 \in \sigma$, so $x_0$ is in all balls of radius $\epsilon$. Jung: a set of diameter $\epsilon$ in $\mathbb R^d$ lies in a ball of radius
$\epsilon\sqrt{d/(2d+2)}$, whose centre is then a common point. $\square$

So $H_k$ of Rips factors through Čech homology and back: features of $\mathrm{VR}$ persisting from $\epsilon$ to $2\epsilon$ are features of the union of balls.

**Theorem 2 (nerve lemma).** If $\mathcal U$ is a finite cover of a space by closed convex sets in $\mathbb R^d$, the nerve of $\mathcal U$ is homotopy equivalent to $\bigcup\mathcal U$. In
particular $\check C_r(X) \simeq \bigcup_{x \in X}\bar B(x, r)$. (Hatcher, Cor. 4G.3; Edelsbrunner–Harer §III.2.)

**Theorem 3 (interval decomposition).** A persistence module of finite type (finitely many values $a_1 < \cdots < a_m$ where maps fail to be
isomorphisms, each $V_a$ finite-dimensional) is isomorphic to a finite direct sum of interval modules, and the multiset of intervals is
unique.

*Proof sketch.* Restrict to the indices $1, \ldots, m$ and form $M = \bigoplus_iV_{a_i}$, a graded module over $\mathbb F[t]$ with $t$ acting by the maps $V_{a_i} \to V_{a_{i+1}}$
(Zomorodian–Carlsson). It is finitely generated, and $\mathbb F[t]$ is a PID, so by the structure theorem (in its graded form, where the generators
and relations can be chosen homogeneous) $M \cong \bigoplus_jt^{b_j}\mathbb F[t]/(t^{d_j - b_j}) \oplus \bigoplus_lt^{c_l}\mathbb F[t]$. The summand $t^b\mathbb F[t]/(t^{d - b})$ is the interval $[a_b, a_d)$ and $t^c\mathbb F[t]$ is $[a_c, \infty)$.
Uniqueness: the number of intervals $[a_i, a_j)$ is $\beta^{i, j-1} - \beta^{i, j} - \beta^{i-1, j-1} + \beta^{i-1, j}$, by inclusion–exclusion on ranks, which depends only on $V$. $\square$

**Theorem 4 (the reduction algorithm).** Order the simplices $\sigma_1, \ldots, \sigma_N$ of a filtered complex compatibly with $f$, faces first. Let $D$ be the $\mathbb F$-boundary
matrix in this order and $R = DV$ the result of left-to-right reduction (adding earlier columns to later ones until the lowest nonzero rows
$\mathrm{low}(j)$ of the nonzero columns are distinct). Call $\sigma_j$ *positive* if column $j$ of $R$ is zero and *negative* otherwise. Then: (i) adding a positive
$k$-simplex raises $\beta_k$ by one, and adding a negative one lowers $\beta_{k-1}$ by one; (ii) if $\mathrm{low}(j) = i$, then $\sigma_i$ is positive; (iii) the barcode of $H_k$
consists of $[f(\sigma_i), f(\sigma_j))$ for each pair $\mathrm{low}(j) = i$ with $\dim\sigma_i = k$, and $[f(\sigma_i), \infty)$ for each positive $k$-simplex that is no $\mathrm{low}$.

*Proof.* $V$ is upper triangular with $1$s on the diagonal, so for each $j$ the first $j$ columns of $R$ and of $D$ span the same space, the boundaries
of $K_j = \{\sigma_1, \ldots, \sigma_j\}$. Nonzero columns with distinct lows are linearly independent, so $\operatorname{rank}\partial_k|_{K_j}$ is the number of negative $k$-simplices among the first $j$,
and $\dim Z_k(K_j) = \#\{k\text{-simplices}\} - \operatorname{rank}\partial_k = $ the number of positive ones (zero columns of $R$ correspond to cycles $\sum_lV_{lj}\sigma_l$). Hence
$\beta_k(K_j) = \#\text{positive } k\text{-simplices} - \#\text{negative } (k+1)\text{-simplices}$ in $K_j$, which proves (i). For (ii), column $j$ of $R$ is a cycle (it is a boundary) whose
lowest simplex is $\sigma_i$, so it lies in $Z(K_i)\setminus Z(K_{i-1})$; adding $\sigma_i$ raised $\dim Z$, so $\sigma_i$ is positive. For (iii), the class created by $\sigma_i$ is
represented by column $i$ of $V$, and column $j$ of $R$ shows that at step $j$ it becomes homologous to a combination of older classes. The ranks
of the lower-left submatrices $D[i..N, 1..j]$ are unchanged by left-to-right column additions, and for $R$ they count the pairs with $\mathrm{low} \ge i$ among
the first $j$ columns; with Theorem 3's inclusion–exclusion formula this shows the pairing gives the persistent Betti numbers, independent
of choices (Edelsbrunner–Harer, Pairing Lemma VII.1). $\square$

The worst case is cubic in the number of simplices, but boundary matrices are sparse, and in practice reduction is close to linear;
optimisations such as clearing and cohomology (Ripser) make Rips persistence on thousands of points routine.

**Theorem 5 ($H_0$ is single linkage).** For the Rips filtration, the finite $H_0$ deaths are the edge lengths of a minimum spanning tree of $X$.

*Proof.* Process edges in order of length (ties broken by the chosen order). By Theorem 4(i), an edge is negative iff it lowers $\beta_0$, iff its
endpoints are in different components of the complex so far. That is exactly Kruskal's rule for accepting an edge into the minimum
spanning forest, and the accepted edges form a minimum spanning tree. Its $n - 1$ lengths are the deaths. $\square$

**Theorem 6 (stability; Cohen-Steiner, Edelsbrunner, Harer).** If $f, g$ are filtrations of the same finite complex $K$, then
$d_B(D_k(f), D_k(g)) \le \|f - g\|_\infty$ for all $k$.

*Idea of proof.* With $\delta = \|f - g\|_\infty$, $K^f_a \subseteq K^g_{a + \delta} \subseteq K^f_{a + 2\delta}$, so the two persistence modules are $\delta$-*interleaved*. The *box lemma* then
counts, by inclusion–exclusion of persistent Betti numbers, the points of $D(g)$ in any box around a point of $D(f)$, and a matching
within $\delta$ exists (Hall's theorem). The algebraic version, that $\delta$-interleaved modules have $d_B \le \delta$, is the isometry theorem of Chazal et al.
and Lesnick. $\square$

**Corollary 7 (Rips stability).** If $|x_i - y_i| \le \delta$ for all $i$, then $d_B(D_k(\mathrm{VR}(X)), D_k(\mathrm{VR}(Y))) \le 2\delta$. More generally $d_B \le 2d_{GH}(X, Y)$.

*Proof.* Use the full simplex on $\{1, \ldots, n\}$ with $f(\sigma) = \max_{i, j \in \sigma}|x_i - x_j|$ and $g$ the same for $Y$. Each distance moves by at most $2\delta$, so
$\|f - g\|_\infty \le 2\delta$; apply Theorem 6. (The Gromov–Hausdorff version, Chazal, de Silva and Oudot, needs interleavings through correspondences.) $\square$

The bound is sharp: two points at distance 1, each moved outward by $\delta$, turn the bar $[0, 1)$ into $[0, 1 + 2\delta)$.

**Proposition 8 (the circle).** For $n$ evenly spaced points on the unit circle, $H_1$ of the Rips filtration (up to triangles) has exactly one bar of
positive length, $[2\sin\frac\pi n, \epsilon^*)$, where $\epsilon^*$ is the least longest side of an inscribed triangle on the points that contains the centre; $\epsilon^* \ge \sqrt3$, with
equality when $3 \mid n$.

*Proof sketch.* For $\epsilon < 2\sin\frac\pi n$ there are no edges. At $2\sin\frac\pi n$ the polygon appears, and with it one cycle $z$. Any 2-chain $c$ in the
complex with $\partial c = z$ covers the centre an odd number of times (count, mod 2, triangles containing a fixed generic point near the centre:
this changes parity only when crossing an edge of $z$), so some triangle of $c$ contains the centre, which forces $\epsilon \ge \epsilon^*$. A triangle containing
the centre has an arc of at least $\frac{2\pi}3$ between two consecutive vertices, hence a side of at least $2\sin\frac\pi3 = \sqrt3$. When $3 \mid n$, fill with
the triangle $v_0v_{n/3}v_{2n/3}$ and fans from $v_0$, $v_{n/3}$, $v_{2n/3}$ over the three arcs, all with sides at most $\sqrt3$. That other bars have length zero is checked by the
simulation for $n \le 16$. $\square$

For noisy samples the same picture holds with the ends of the bar moved by at most twice the noise (Corollary 7), which is the scene's
second slider.

## 8. Pitfalls

- **Rips complexes explode.** $\mathrm{VR}_\epsilon$ on $n$ points can have $\binom n{k+1}$ $k$-simplices. Cap the scale, cap the dimension, subsample (landmarks, witness complexes), or use alpha complexes in low dimensions.
- **Rips can have spurious homology.** Rips complexes of a circle at large scales have homology in higher dimensions (Adamaszek–Adams: odd spheres). Do not read high-dimensional classes at large scales as features.
- **The coefficient field matters.** For a sample of $\mathbb RP^2$, $\mathbb Z/2$ coefficients give an $H_1$ bar and $\mathbb Q$ coefficients do not.
- **Long does not mean significant without a scale.** Lifetimes depend on the metric and the units; compare them with the sampling density or use confidence sets (bootstrap, Fasy et al.).
- **Outliers can kill long bars.** One point near the centre of a circle cuts the $H_1$ bar short. Stability bounds the effect of moving points, not of adding them; use distance-to-measure filtrations for robustness.
- **$H_0$ deaths are pairwise merges.** The elder rule picks which class dies when two merge; with all births at 0 the choice is arbitrary, but the multiset of deaths is not.

## 9. Simulation

[`sims/persistence.py`](sims/persistence.py) implements the Rips filtration up to triangles and the column reduction over $\mathbb Z/2$; checks that $n$ evenly spaced points on a circle
give one $H_1$ bar born at $2\sin\frac\pi n$ and dying at the least longest side of a centre-containing inscribed triangle ($\sqrt3$ when $3 \mid n$), for $n = 6, 9, 12, 16$;
checks that the $H_0$ deaths are Prim's minimum spanning tree edge lengths on random clouds; checks the Betti numbers read off barcodes
against union-find and $\mathbb Z/2$ rank computations at nine scales on three clouds; checks that two circles give two long $H_1$ bars and three clusters
three long $H_0$ bars; computes exact bottleneck distances by bipartite matching and checks $d_B \le 2\delta$ on 24 perturbed diagrams; and checks
$V - E + T = \beta_0 - \beta_1 + \beta_2$ at four scales.

## 12. Connections

- ← <Ref to="math/topology/simplicial-homology">Simplicial homology</Ref>: chains, boundary matrices, Betti numbers as ranks, the Euler characteristic.
- ← <Ref to="math/algebra/modules">Modules</Ref>: the barcode is the structure theorem for graded modules over the PID $\mathbb F[t]$.
- ↔ <Ref to="ml/classical/clustering-and-em">Clustering and EM</Ref>: $H_0$ persistence is single-linkage clustering at all scales; mixture models choose one scale and one model.
- → <Ref to="computing/data-science/exploratory-data-analysis">Exploratory data analysis</Ref>: barcodes and Mapper as summaries of shape, alongside projections and clustering.

### Further reading

- Carlsson, "Topology and Data", *Bull. AMS* 46 (2009): the survey that started the field, with the natural-image Klein bottle.
- Edelsbrunner and Harer, *Computational Topology*, ch. III, VII, VIII: complexes from point clouds, the persistence algorithm and the pairing lemma, stability.
- Ghrist, *Elementary Applied Topology*, ch. 5 and 10: homology and persistence for applications.
- Cohen-Steiner, Edelsbrunner and Harer, "Stability of Persistence Diagrams" (2007): the stability theorem.
- Hatcher, *Algebraic Topology*, §2.1 and §4.G: simplicial homology and the nerve lemma.
