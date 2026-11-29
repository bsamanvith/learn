# Simplicial homology

The tour built complexes from simplices, defined the boundary map, computed Betti numbers as ranks, and used the Euler
characteristic to tell surfaces apart. This text proves $\partial\circ\partial = 0$, the description of $H_0$, the rank formula for
Betti numbers, the Euler–Poincaré formula, functoriality for simplicial maps, the structure of integer homology via the Smith
normal form, and computes the homology of spheres and of the closed surfaces; it states topological invariance,
$H_1 \cong \pi_1^{ab}$ and the universal coefficient theorem with proof sketches.

Notation: coefficients are $\mathbb Z$ unless a field $\mathbb F$ ($\mathbb Q$ or $\mathbb Z/2$) is named. Kernels, images, rank–nullity and row reduction
are from <Ref to="math/linalg/subspaces-and-rank">Subspaces and rank</Ref>. Homotopy, homotopy equivalence and the fundamental
group are from <Ref to="math/topology/fundamental-group">The fundamental group</Ref>.

## 1. Hook: invariants that you can compute

The fundamental group tells a torus from a sphere, but it is hard to compute (deciding whether a finitely presented group is
trivial is undecidable) and it is blind above dimension 1: $\pi_1(S^2) = \pi_1(S^3) = 0$. Homology trades some of the information for
computability. It is defined by linear algebra on a triangulation, a computer can find it by row reduction, and it sees holes in
every dimension: $H_n(S^n) = \mathbb Z$ and $H_k(S^n) = 0$ for $0 < k < n$. That one fact proves Brouwer's fixed point theorem and the
invariance of dimension ($\mathbb R^m \not\cong \mathbb R^n$ for $m \ne n$). In data analysis, the same linear algebra applied to point clouds finds
loops and voids in data.

## 2. Intuition: loops that are not edges of anything

Draw a loop on a surface. If it is the edge of a region on the surface, it is "trivial"; if not, it surrounds a hole. Homology
makes this precise with algebra: loops are added as formal sums, and a sum of loops is trivial when it is the boundary of a sum of
regions. Unlike $\pi_1$, loops can be added in any order and need no base point, so the answer is an abelian group, and with field
coefficients a vector space. Its dimension, $b_1$, counts independent holes.

The same story runs in every dimension: a closed surface inside a space (a 2-cycle) that is not the boundary of a solid (a 3-chain)
encloses a cavity. And the Euler characteristic is the shadow of all this that survives when you only count cells.

## 3. Definition

**Definition 1 (simplicial complex).** An *abstract simplicial complex* $K$ on a vertex set $V$ is a family of nonempty finite subsets of $V$ (*simplices*)
containing every singleton and closed under taking nonempty subsets (*faces*). A simplex with $k + 1$ vertices has dimension $k$. Its *geometric
realisation* $|K|$ places the vertices as independent points in some $\mathbb R^N$ and takes the union of the convex hulls of the simplices. A *triangulation*
of a space $X$ is a homeomorphism $|K| \to X$.

**Definition 2 (chains and boundary).** An *oriented* $k$-simplex $[v_0, \ldots, v_k]$ is a simplex with an ordering of its vertices, two orderings being
equal if they differ by an even permutation and negatives if odd. $C_k(K)$ is the free abelian group on the $k$-simplices, each with a chosen
orientation. The *boundary* $\partial_k: C_k \to C_{k-1}$ is the homomorphism with
$$\partial_k[v_0, \ldots, v_k] = \sum_{i=0}^k(-1)^i[v_0, \ldots, \hat v_i, \ldots, v_k],$$
where $\hat v_i$ means $v_i$ is omitted; $\partial_0 = 0$.

**Definition 3 (homology).** $Z_k = \ker\partial_k$ (*cycles*), $B_k = \operatorname{im}\partial_{k+1}$ (*boundaries*), and $H_k(K) = Z_k/B_k$. With coefficients in a field $\mathbb F$,
$H_k(K; \mathbb F)$ is a vector space, and $b_k(K; \mathbb F) = \dim H_k(K; \mathbb F)$ is the $k$th *Betti number*.

**Definition 4 (Euler characteristic).** If $K$ is finite with $n_k$ simplices of dimension $k$, $\chi(K) = \sum_k(-1)^kn_k$.

**Definition 5 (simplicial and chain maps).** A *simplicial map* $f: K \to L$ sends vertices to vertices so that every simplex goes to a simplex. It induces
$f_\#[v_0, \ldots, v_k] = [f(v_0), \ldots, f(v_k)]$ if these are distinct and 0 otherwise. A *chain map* is a family of homomorphisms $\phi_k: C_k \to C'_k$ with $\partial'\phi_k = \phi_{k-1}\partial$.

## 4. Worked examples

### (a) The circle as a hollow triangle

Vertices $a, b, c$, edges $[a, b], [b, c], [a, c]$. $\partial_1$ has matrix (rows $a, b, c$; columns the three edges)
$$\begin{pmatrix}-1 & 0 & -1\\ 1 & -1 & 0\\ 0 & 1 & 1\end{pmatrix},$$
of rank 2 (the rows sum to 0, and two columns are independent). So $b_0 = 3 - 2 = 1$ and $b_1 = 3 - 2 - 0 = 1$. The cycle $z = [a, b] + [b, c] - [a, c]$ generates
$Z_1 = H_1 \cong \mathbb Z$. Filling the triangle adds $\partial_2[a, b, c] = z$, and $H_1$ becomes 0.

### (b) The sphere as a hollow tetrahedron

$n = (4, 6, 4)$. The rank of $\partial_1$ is 3 (connected, 4 vertices). The four triangles, oriented as the boundary of the solid tetrahedron, sum to a 2-cycle,
and the kernel of $\partial_2$ is exactly its multiples (a 2-cycle must contain each triangle with the same coefficient, since adjacent triangles share an edge
that must cancel). So $\operatorname{rank}\partial_2 = 4 - 1 = 3$, and $b = (1, 6 - 3 - 3, 1) = (1, 0, 1)$, with $\chi = 4 - 6 + 4 = 2 = 1 - 0 + 1$. The same holds for any
triangulation of $S^2$: the octahedron gives $(6, 12, 8)$ and the icosahedron $(12, 30, 20)$.

### (c) Graphs

A graph is a 1-dimensional complex. If it is connected, $\operatorname{rank}\partial_1 = V - 1$ (the image is the chains with coefficient sum 0), so $b_1 = E - V + 1$: the number of
independent cycles, also the number of edges not in a spanning tree. The cube's edge graph has $12 - 8 + 1 = 5$; the figure-eight (two triangles sharing a vertex)
has $6 - 5 + 1 = 2$.

### (d) The torus, the Klein bottle and the projective plane

Cut the square $[0, 3]^2$ into 9 small squares and 18 triangles, and glue sides. For the torus (opposite sides glued straight) there are 9 vertices, 27 edges and
18 triangles: $\chi = 0$. The sum of all triangles, each oriented like the square, is a 2-cycle (interior edges cancel; glued boundary edges appear twice with
opposite signs), so $b_2 = 1$; the vertex count gives $b_0 = 1$; and $\chi = 0$ forces $b_1 = 2$, generated by the two sides of the square.

For the projective plane (glue each side to the opposite one with a half-turn) the same sum of triangles has boundary $2(\text{side } a + \text{side } b)$: the glued
edges now appear twice with the *same* sign. Over $\mathbb Z$ there is no 2-cycle, $H_2 = 0$, and the loop $a + b$ is not a boundary but $2(a + b)$ is: $H_1 = \mathbb Z/2$. Over
$\mathbb Z/2$ the factor 2 vanishes, so $b(\mathbb Z/2) = (1, 1, 1)$, while $b(\mathbb Q) = (1, 0, 0)$. Both give $\chi = 1$. The Klein bottle similarly gives $H_1 = \mathbb Z\oplus\mathbb Z/2$, $H_2 = 0$, $\chi = 0$.

## 5. Faded example

Compute the homology of the *suspension of two points*, the complex with vertices $n, s, p, q$ and edges $[n, p], [n, q], [s, p], [s, q]$ (a square, drawn as a diamond).

1. $V = 4$, $E = 4$, connected, so $\operatorname{rank}\partial_1 = 3$ and $b_0 = 1$.
2. $b_1 = E - \operatorname{rank}\partial_1 = 1$, generated by $[n, p] - [s, p] + [s, q] - [n, q]$, which goes round the diamond.
3. $\chi = 4 - 4 = 0 = 1 - 1$. It is a circle, as it should be: suspending $S^0$ gives $S^1$.

Now you: add the edge $[p, q]$ and the triangles $[n, p, q]$ and $[s, p, q]$. What are the Betti numbers? *(Answer: $V = 4$, $E = 5$, $F = 2$. $\partial_2$ has rank 2, so $b_1 = 5 - 3 - 2 = 0$,
$b_2 = 2 - 2 = 0$: a disc, two triangles glued along an edge. $\chi = 1$.)*

## 6. Quick checks

1. Why is $H_0$ free on the connected components? *(Two vertices are homologous iff joined by an edge path: $v - w = \partial(\text{path})$.)*
2. What are the Betti numbers of the solid tetrahedron? *($(1, 0, 0, 0)$: it is a cone, hence contractible.)*
3. Can a closed orientable surface have $\chi = 1$? *(No: $\chi = 2 - 2g$ is even. $\chi = 1$ means $\mathbb RP^2$.)*
4. Which is bigger, $b_1(K; \mathbb Q)$ or $b_1(K; \mathbb Z/2)$? *($b_1(\mathbb Z/2) \ge b_1(\mathbb Q)$, with the difference from 2-torsion in $H_1$ and $H_0$.)*

## 7. Theory

**Theorem 1 ($\partial^2 = 0$).** $\partial_{k-1}\circ\partial_k = 0$ for all $k$, so $B_k \subseteq Z_k$ and $H_k$ is defined. Also $\partial$ is well defined on oriented simplices.

*Proof.* In $\partial\partial[v_0, \ldots, v_k]$, the face missing $v_i$ and $v_j$ ($i < j$) appears twice: removing $v_i$ first (sign $(-1)^i$) and then $v_j$, now in position
$j - 1$ (sign $(-1)^{j-1}$); and removing $v_j$ first ($(-1)^j$) then $v_i$ ($(-1)^i$). The signs are opposite. Well-definedness: swapping two adjacent vertices
$v_i, v_{i+1}$ negates every term of $\partial$ (the two terms omitting $v_i$ or $v_{i+1}$ swap positions and signs; the others contain the swap). $\square$

**Theorem 2 ($H_0$).** $H_0(K) \cong \mathbb Z^c$, where $c$ is the number of connected components of $|K|$.

*Proof.* $Z_0 = C_0$, free on the vertices. $\partial[v, w] = w - v$, so in $H_0$ each vertex equals every vertex joined to it by an edge path. The map $H_0 \to \mathbb Z^c$
sending a vertex to the generator of its component is well defined (boundaries have coefficient sum 0 on each component) and an isomorphism. $\square$

**Theorem 3 (Betti numbers by rank).** With coefficients in a field, $b_k = n_k - \operatorname{rank}\partial_k - \operatorname{rank}\partial_{k+1}$.

*Proof.* $\dim Z_k = n_k - \operatorname{rank}\partial_k$ by rank–nullity, and $\dim B_k = \operatorname{rank}\partial_{k+1}$. $\square$

**Theorem 4 (Euler–Poincaré).** For a finite complex and any field $\mathbb F$, $\chi(K) = \sum_k(-1)^kb_k(K; \mathbb F)$.

*Proof.* $\sum(-1)^kb_k = \sum(-1)^k(n_k - r_k - r_{k+1})$ with $r_k = \operatorname{rank}\partial_k$, $r_0 = 0$, and $r_{\dim K + 1} = 0$. The terms $-(-1)^kr_{k+1}$ and $-(-1)^{k+1}r_{k+1}$ cancel. $\square$

**Theorem 5 (functoriality).** A simplicial map $f: K \to L$ gives a chain map $f_\#$, hence homomorphisms $f_*: H_k(K) \to H_k(L)$, with $(g\circ f)_* = g_*\circ f_*$ and $\mathrm{id}_* = \mathrm{id}$.

*Proof.* Check $\partial f_\# = f_\#\partial$ on a simplex: if $f$ is injective on its vertices this is term-by-term. If two vertices $v_i, v_j$ collide, the left side is 0; on the
right, the two faces omitting $v_i$ and $v_j$ map to the same simplex with opposite signs, and the others map to 0. A chain map sends cycles to cycles and
boundaries to boundaries. $\square$

**Theorem 6 (structure over $\mathbb Z$).** Each $H_k(K)$ is finitely generated: $H_k \cong \mathbb Z^{\beta_k}\oplus\mathbb Z/d_1\oplus\cdots\oplus\mathbb Z/d_m$, where $\beta_k = b_k(K; \mathbb Q)$ and the $d_i > 1$ are the
invariant factors greater than 1 of $\partial_{k+1}$ in Smith normal form.

*Proof.* Choose bases of $C_{k+1}$ and $C_k$ putting $\partial_{k+1}$ in Smith form $\mathrm{diag}(d_1, \ldots, d_r, 0, \ldots)$ with $d_1 \mid d_2 \mid \cdots$ (row and column operations over $\mathbb Z$). The first $r$ new
basis vectors $e_i$ of $C_k$ satisfy $d_ie_i \in B_k$, and they lie in $Z_k$ because $\partial_k\partial_{k+1} = 0$ and $Z_k$ is a pure subgroup of $C_k$ (if $d e \in Z_k$ with $d \ne 0$ then $e \in Z_k$). Extending to a
basis of $Z_k$, which is free and a direct summand, gives $Z_k/B_k \cong \bigoplus\mathbb Z/d_i\oplus\mathbb Z^{\dim Z_k - r}$. $\square$

**Theorem 7 (topological invariance; stated).** If $|K|$ and $|L|$ are homotopy equivalent, then $H_k(K) \cong H_k(L)$ for all $k$. In particular homology does not depend on the triangulation.

*Sketch.* Define *singular homology* $H_k(X)$ for any space, using all continuous maps of simplices into $X$. It is homotopy invariant: a homotopy gives a *chain homotopy*
by subdividing a prism $\Delta^k\times I$ into simplices. Then show $H_k(K) \cong H_k(|K|)$ for every simplicial complex, by induction on the number of simplices using the
Mayer–Vietoris sequence, or via the simplicial approximation theorem and barycentric subdivision. Details in Hatcher §2.1 and Munkres, *Elements*, ch. 2.

**Theorem 8 (Hurewicz in degree 1; stated).** For a path-connected $X$, sending a loop to the 1-cycle it traces gives an isomorphism $\pi_1(X)^{ab} \cong H_1(X)$.

*Sketch.* A homotopy of loops is a map of a square, which subdivides into two triangles whose boundary relates the two loops, so the map is well defined; concatenation
goes to sum, so it is a homomorphism, and it kills commutators since $H_1$ is abelian. For the inverse, join each vertex to the base point by a fixed path and
send an edge to the loop through it. See Hatcher, Theorem 2A.1.

**Theorem 9 (spheres).** $H_k(S^n) \cong \mathbb Z$ for $k = 0, n$ and $0$ otherwise ($n \ge 1$).

*Proof.* Triangulate $S^n$ as the boundary $\partial\Delta^{n+1}$ of the $(n+1)$-simplex. The full simplex $\Delta^{n+1}$ is a cone on any vertex, and the cone construction
$c \mapsto [v, c]$ is a chain homotopy showing $\tilde H_k(\Delta^{n+1}) = 0$ in every degree. Removing the single top simplex changes only degrees $n$ and $n+1$: its
boundary $z = \partial[v_0, \ldots, v_{n+1}]$ was a boundary in $\Delta^{n+1}$ and now generates $Z_n = H_n(\partial\Delta^{n+1})$, since in $\Delta^{n+1}$ every $n$-cycle was a multiple of $z$
plus a boundary of $(n+1)$-chains, of which there is only one. $\square$

**Theorem 10 (closed surfaces).** The orientable surface $\Sigma_g$ of genus $g$ has $H_* = (\mathbb Z, \mathbb Z^{2g}, \mathbb Z)$ and $\chi = 2 - 2g$; the non-orientable surface $N_h$ (connected sum of $h$ projective
planes) has $H_* = (\mathbb Z, \mathbb Z^{h-1}\oplus\mathbb Z/2, 0)$ and $\chi = 2 - h$.

*Proof.* Use the polygon model as a cell complex: one vertex, $2g$ edges $a_i, b_i$ and one 2-cell with boundary word $a_1b_1a_1^{-1}b_1^{-1}\cdots$. Cellular homology (homology of
the chain complex of cells, which agrees with simplicial homology for any subdivision into a triangulation) gives $\partial_2 = \sum(a_i + b_i - a_i - b_i) = 0$ and $\partial_1 = 0$.
So $H = (\mathbb Z, \mathbb Z^{2g}, \mathbb Z)$. For $N_h$ the word $a_1a_1\cdots a_ha_h$ gives $\partial_2 = 2(a_1 + \cdots + a_h)$, whence $H_2 = 0$ and $H_1 = \mathbb Z^h/\langle2(a_1 + \cdots + a_h)\rangle \cong \mathbb Z^{h-1}\oplus\mathbb Z/2$. $\square$

### Going deeper: exact sequences, coefficients, persistence

*Mayer–Vietoris*: if $K = A\cup B$ then there is a long exact sequence $\cdots \to H_k(A\cap B) \to H_k(A)\oplus H_k(B) \to H_k(K) \to H_{k-1}(A\cap B) \to \cdots$, which computes homology
by cutting spaces into pieces. *Universal coefficients*: $H_k(K; \mathbb F) \cong (H_k(K)\otimes\mathbb F)\oplus\mathrm{Tor}(H_{k-1}(K), \mathbb F)$, which is why $\mathbb Z/2$ in $H_1(\mathbb RP^2)$ shows up in both
$b_1$ and $b_2$ over $\mathbb Z/2$. With these tools: $\tilde H_{n-1}(S^{n-1}) \ne 0 = \tilde H_{n-1}(D^n)$, so there is no retraction $D^n \to S^{n-1}$, and Brouwer's theorem holds in every
dimension; the *Lefschetz number* $\sum(-1)^k\operatorname{tr}(f_*|H_k)$ detects fixed points (see <Ref to="math/topology/fixed-point-theorems">Fixed-point theorems</Ref>).
*Persistent homology* follows Betti numbers through a growing family of complexes built from data, and is the basis of
<Ref to="math/topology/topological-data-analysis">topological data analysis</Ref>. Dualising the chain complex gives
<Ref to="math/topology/cohomology">cohomology</Ref>, with a product that homology lacks.

## 8. Pitfalls

- **Orientation signs matter over $\mathbb Z$ and $\mathbb Q$.** Getting a sign wrong in $\partial$ breaks $\partial^2 = 0$. Over $\mathbb Z/2$ signs disappear, which is why it is the easiest field to compute with, and why it cannot see orientability.
- **Betti numbers depend on the field.** $\mathbb RP^2$ has $b_1 = 0$ over $\mathbb Q$ and 1 over $\mathbb Z/2$. The Euler characteristic does not depend on it.
- **A complex needs all faces.** A triangle without its edges is not a simplicial complex; $\partial$ would map into chains that do not exist.
- **Not every cycle is a "hole".** A cycle that bounds is zero in homology; the Betti number counts cycles *modulo* boundaries, not cycles.
- **Homology is coarser than $\pi_1$.** The commutator loop in the plane minus two points is nontrivial in $\pi_1$ but a boundary in $H_1$; the Poincaré homology sphere has the homology of $S^3$ and a nontrivial $\pi_1$ of order 120.
- **$\Delta$-complexes are not simplicial complexes.** Gluing a square's sides with few vertices can identify two edges of one triangle; the chain complex still computes homology, but use orientations from the square, not from vertex orderings.

## 9. Simulation

[`sims/homology.py`](sims/homology.py) builds boundary matrices from maximal simplices; checks $\partial\partial = 0$ on the 4-simplex; computes Betti numbers over $\mathbb Q$ and
$\mathbb Z/2$ and torsion from the Smith normal form for the hollow and filled triangle, the hollow and solid tetrahedron, the figure-eight, two triangles and the octahedron;
glues a triangulated square into the sphere, torus, projective plane, Klein bottle, Möbius band, cylinder and disc and checks their homology ($\mathbb Z/2$ torsion in $H_1$
exactly for $\mathbb RP^2$ and the Klein bottle) and Euler characteristics; checks $(9, 27, 18)$ for the 3 × 3 torus; and checks Euler's formula for the Platonic solids.

## 12. Connections

- ← <Ref to="math/topology/fundamental-group">The fundamental group</Ref>: homotopy invariance, and $H_1 = \pi_1^{ab}$.
- ← <Ref to="math/linalg/subspaces-and-rank">Subspaces and rank</Ref>: kernels, images, rank–nullity; Betti numbers are ranks.
- → <Ref to="math/topology/fixed-point-theorems">Fixed-point theorems</Ref>: Brouwer in every dimension and the Lefschetz fixed point theorem.
- → <Ref to="math/topology/topological-data-analysis">Topological data analysis</Ref>: persistent homology of point clouds.
- → <Ref to="math/topology/cohomology">Cohomology</Ref>: the dual chain complex, cup products, de Rham's theorem.
- → <a href="/math/algebra/homological-algebra/">Homological algebra</a>: chain complexes, exact sequences and derived functors in general.

### Further reading

- Munkres, *Elements of Algebraic Topology*, ch. 1–2: simplicial homology done carefully, with computations.
- Hatcher, *Algebraic Topology*, §2.1 (free online): simplicial, $\Delta$-complex and singular homology, and homotopy invariance.
- Armstrong, *Basic Topology*, ch. 7–8: surfaces and their homology at an undergraduate pace.
- Edelsbrunner and Harer, *Computational Topology*: the algorithms, and persistence.
