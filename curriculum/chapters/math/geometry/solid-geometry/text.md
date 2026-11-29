# Solid geometry: areas and volumes

The tour melted an ice cream into its cone, counted the vertices, edges and faces of the Platonic solids, split a cube into three pyramids, pushed a stack of coins sideways, followed Archimedes from a hemisphere to the volume of a sphere, and measured a box's diagonal with coordinates. This text proves Euler's formula for convex polyhedra, that there are exactly five regular polyhedra, the volume of a pyramid via Cavalieri's principle, the volumes and areas of the round solids, and the basic facts about coordinates and vectors in space.

Notation: $B$ is a base area, $h$ a height, $r$ a radius, $\ell$ the slant height of a cone; $V, E, F$ count the vertices, edges and faces of a polyhedron; $u, v, w$ are vectors in $\mathbb R^3$.

## 1. Hook: from counting to calculus

Solid geometry has two personalities. One is combinatorial: Euler noticed that $V - E + F$ is $2$ for every convex polyhedron, and that observation grew into topology, where $V - E + F$ (the Euler characteristic) is the first invariant that tells a sphere from a doughnut. The other is metric: how much a solid holds. Archimedes found the volume of a sphere by balancing slices, and the modern version of his method, adding up thin slices, is the definite integral.

Both personalities reach far. Euler's formula constrains every triangulated surface in computer graphics. Slicing is how you compute volumes, masses and probabilities in any dimension; it is also where the strange behaviour of high dimensions begins, as you can see in exercise SG.15, where the ball fills a vanishing fraction of its cube.

## 2. Intuition: slices and scaling

**Scaling.** Stretch a solid by a factor $k$ in every direction: lengths multiply by $k$, areas by $k^2$, volumes by $k^3$. A cone filled to half its height holds only $\frac18$ of the full cone.

**Slicing.** Cut a solid by horizontal planes into thin layers. Each layer is nearly a prism, with volume (area of the slice) × (thickness). So the volume depends only on how the slice area $A(z)$ varies with height, not on the slices' shapes or where they sit.

**The factor $\frac13$.** A pyramid's slices shrink linearly to the apex, so their areas shrink quadratically: $A(z) = B\left(1 - \frac zh\right)^2$. The average of $\left(1 - \frac zh\right)^2$ over the height is $\frac13$. That's where the third comes from, for square pyramids, cones and every other pyramid alike.

**Area from volume.** Pad a solid with a skin of thickness $\varepsilon$: the volume grows by about (surface area) × $\varepsilon$. For a ball, $\frac43\pi(r + \varepsilon)^3 - \frac43\pi r^3 \approx 4\pi r^2\varepsilon$.

**Euler's formula is about connectivity, not shape.** Deform a polyhedron, add a vertex in the middle of an edge (one more $V$ and one more $E$), draw a diagonal across a face (one more $E$ and one more $F$): $V - E + F$ doesn't change.

## 3. Definition

**Polyhedron.** A solid bounded by finitely many polygons (faces), meeting in pairs along edges, which meet at vertices. It's *convex* if the segment between any two of its points stays inside.

**Regular polyhedron.** A convex polyhedron whose faces are congruent regular $p$-gons with the same number $q$ meeting at each vertex.

**Prism and pyramid.** A prism is the solid swept by a polygon (the base) moved along a segment; its height $h$ is the distance between the two bases. A pyramid joins a polygonal base to a point (the apex) at height $h$ above its plane. Replacing "polygon" by any plane region gives cylinders and cones.

**Volume.** The volume of a box is the product of its sides, and volume is additive (disjoint pieces add), unchanged by rigid motions, and monotone. For curved solids it is the limit of the volumes of boxes inside it (equivalently, outside it), which is the integral of calculus.

**Vectors in space.** Triples $u = (u_1, u_2, u_3)$, added and scaled componentwise, with dot product $u\cdot v = u_1v_1 + u_2v_2 + u_3v_3$, length $|u| = \sqrt{u\cdot u}$ and cross product $u \times v = (u_2v_3 - u_3v_2,\ u_3v_1 - u_1v_3,\ u_1v_2 - u_2v_1)$.

## 4. Worked examples

### (a) Euler's formula on a football

The truncated icosahedron has 12 pentagons and 20 hexagons, so $F = 32$. Each edge borders two faces: $E = \frac{12\cdot5 + 20\cdot6}2 = 90$. Each vertex is on three faces: $V = \frac{180}3 = 60$. Then $V - E + F = 60 - 90 + 32 = 2$.

### (b) The Great Pyramid

Base about $230$ m square, height about $146$ m: $V = \frac13\cdot230^2\cdot146 \approx 2.57\times10^6$ m³.

### (c) A cone

$r = 3$, $h = 4$, so $\ell = 5$. $V = \frac13\pi\cdot9\cdot4 = 12\pi \approx 37.7$; curved area $\pi r\ell = 15\pi$, plus the base $9\pi$: total $24\pi \approx 75.4$.

### (d) Archimedes' ratio

A sphere of radius $r$ inside a cylinder of radius $r$ and height $2r$: volumes $\frac43\pi r^3$ and $2\pi r^3$, ratio $\frac23$; areas $4\pi r^2$ and $2\pi r\cdot2r + 2\pi r^2 = 6\pi r^2$, ratio $\frac23$.

### (e) A tetrahedron in coordinates

Vertices $O$, $(1, 0, 0)$, $(0, 2, 0)$, $(0, 0, 3)$. As a pyramid with the right triangle of legs $1$ and $2$ as base and height $3$: $V = \frac13\cdot1\cdot3 = 1$. By determinant: $\frac16\left|\det\begin{pmatrix}1 & 0 & 0\\ 0 & 2 & 0\\ 0 & 0 & 3\end{pmatrix}\right| = 1$.

### (f) Diagonals of a cube

In the unit cube, the space diagonal from $O$ to $(1, 1, 1)$ has length $\sqrt3$. The diagonals from $O$ to $(1, 1, 1)$ and from $(1, 0, 0)$ to $(0, 1, 1)$ have directions $(1, 1, 1)$ and $(-1, 1, 1)$, so they meet at angle $\arccos\frac{(1, 1, 1)\cdot(-1, 1, 1)}{3} = \arccos\frac13 \approx 70.53°$.

### (g) Distance to a plane

From $(1, 2, 3)$ to $x + 2y + 2z = 5$: $\frac{|1 + 4 + 6 - 5|}{\sqrt{1 + 4 + 4}} = \frac63 = 2$, exactly as for a point and a line.

## 5. Faded example

Find the volume of a frustum (a cone with its top cut off) with bottom radius $R$, top radius $r$ and height $h$.

1. Extend it to the full cone. By similar triangles its total height $H$ satisfies $\frac{H - h}H = \underline{\quad}$, so $H = \frac{hR}{R - r}$.
2. The frustum is the big cone minus the small one: $V = \frac13\pi R^2H - \frac13\pi r^2(\underline{\quad})$.
3. Simplify using $R^3 - r^3 = (R - r)(R^2 + Rr + r^2)$: $V = \underline{\quad}$.

<details><summary>Check</summary>

1. $\frac rR$ (the small cone is the big one scaled by $\frac rR$).
2. $H - h = \frac{hr}{R - r}$.
3. $V = \frac\pi3\cdot\frac{h(R^3 - r^3)}{R - r} = \frac{\pi h}3(R^2 + Rr + r^2)$. With $r = R$ it gives the cylinder $\pi R^2h$, and with $r = 0$ the cone.
</details>

## 6. Quick checks

1. How many edges does a polyhedron with 10 vertices and 7 faces have?
2. A cylinder and a cone have the same base and height. The cylinder holds $3$ litres. How much does the cone hold?
3. Which has more volume: a cube of side $2$ or a sphere of diameter $2.5$?
4. Are $(1, 2, 0)$ and $(2, -1, 5)$ perpendicular?

<details><summary>Answers</summary>

1. $E = V + F - 2 = 15$ (a pentagonal prism, for instance).
2. $1$ litre.
3. $8$ versus $\frac43\pi(1.25)^3 \approx 8.18$: the sphere, just.
4. Yes: $2 - 2 + 0 = 0$.
</details>

## 7. Theory

**Theorem 1 (Euler).** For every convex polyhedron, $V - E + F = 2$.

*Proof.* Remove one face and flatten the rest onto the plane (look through the removed face from just outside it and project, which a convex polyhedron allows): we get a plane network with $V$ vertices, $E$ edges and $F - 1$ regions, so we must show $V - E + (F - 1) = 1$. Draw diagonals to cut every region into triangles; each diagonal adds one edge and one region, so $V - E + F$ is unchanged. Now remove triangles one at a time from the outside. A triangle with one edge on the boundary loses that edge and its region ($-1 + 1 = 0$ change); a triangle with two boundary edges loses those two edges, one vertex and the region ($-1 + 2 - 1 = 0$). Always remove a triangle of one of these kinds; such a triangle exists as long as more than one remains, choosing each time so that the remaining network stays a single triangulated disc. The last triangle has $3 - 3 + 1 = 1$. $\square$

(The careful bookkeeping in the last step is exactly where early "proofs" went wrong; Lakatos's *Proofs and Refutations* tells that story. A cleaner route uses Descartes' total defect, exercise SG.12, or the Euler characteristic of a sphere in topology.)

**Theorem 2 (the regular polyhedra).** There are exactly five regular polyhedra: with $(p, q) = (3, 3), (4, 3), (3, 4), (5, 3), (3, 5)$, the tetrahedron, cube, octahedron, dodecahedron and icosahedron.

*Proof.* A regular $p$-gon has angles $\left(1 - \frac2p\right)180°$, and at a convex corner the $q \ge 3$ face angles total less than $360°$: $q\left(1 - \frac2p\right) < 2$, which rearranges to $(p - 2)(q - 2) < 4$. With $p, q \ge 3$ the solutions are the five listed. Each exists: the coordinates in the tour's figure ($(\pm1, \pm1, \pm1)$ for the cube, the cyclic permutations of $(\pm1, 0, 0)$ for the octahedron, of $(0, \pm1, \pm\varphi)$ for the icosahedron, with $\varphi$ the golden ratio, and so on) give them explicitly. Counting confirms Euler: from $pF = 2E = qV$, $V - E + F = 2$ forces $E = \frac{2pq}{2p + 2q - pq}$, giving $E = 6, 12, 12, 30, 30$. $\square$

**Theorem 3 (Cavalieri's principle).** If two solids lie between the same two parallel planes and every plane parallel to them cuts them in regions of equal area, the solids have equal volumes. In general, a solid between heights $0$ and $h$ with cross-sectional area $A(z)$ has volume $\int_0^hA(z)\,dz$.

*Proof sketch.* Slice both solids at heights $0 = z_0 < z_1 < \dots < z_n = h$. The layer between $z_{i-1}$ and $z_i$ contains a cylinder over the part of the slice common to all heights in the layer, and is contained in a cylinder over their union; as the layers get thin these inner and outer cylinder volumes squeeze the layer's volume to $A(z_i)(z_i - z_{i-1})$ up to an error that vanishes in the limit (for solids with reasonable boundaries). Summing gives the Riemann sums of $\int A(z)\,dz$, which depend only on $A$. $\square$

**Theorem 4 (pyramids and cones).** A pyramid or cone with base area $B$ and height $h$ has volume $\frac13Bh$.

*Proof.* The slice at height $z$ is the base scaled by $1 - \frac zh$ towards the apex, so its area is $A(z) = B\left(1 - \frac zh\right)^2$ (areas scale as the square). By Theorem 3, any two pyramids or cones with equal $B$ and $h$ have equal volumes, and
$$V = \int_0^hB\left(1 - \frac zh\right)^2dz = B\left[-\frac h3\left(1 - \frac zh\right)^3\right]_0^h = \frac13Bh.$$
Without calculus: the three pyramids in the tour show $V = \frac13$ for one pyramid with $B = h = 1$, and Euclid (Elements XII.7) cuts a triangular prism into three tetrahedra that have, in pairs, equal bases and heights, so by Cavalieri each is $\frac13$ of the prism. $\square$

**Theorem 5 (the round solids).** A cylinder has volume $\pi r^2h$ and curved area $2\pi rh$; a cone has volume $\frac13\pi r^2h$ and curved area $\pi r\ell$ with $\ell = \sqrt{r^2 + h^2}$; a ball of radius $R$ has volume $\frac43\pi R^3$ and surface area $4\pi R^2$.

*Proof.* The cylinder and cone volumes are Theorems 3 and 4 with $B = \pi r^2$. Cutting the curved surface of a cylinder along a vertical line and unrolling it gives a $2\pi r \times h$ rectangle; the cone's unrolls to a sector of radius $\ell$ and arc length $2\pi r$, whose area is $\frac12\ell\cdot2\pi r$ (a sector's area is half radius times arc). For the ball, compare the upper hemisphere with the solid $W$ obtained from the cylinder of radius $R$ and height $R$ by removing the cone with apex at the centre of its base and its base on the top face. At height $z$ the hemisphere's slice is a disc of area $\pi(R^2 - z^2)$ and $W$'s is a ring of area $\pi R^2 - \pi z^2$. By Theorem 3 the hemisphere has volume $\pi R^3 - \frac13\pi R^3 = \frac23\pi R^3$. For the area, cover the sphere with small patches of area $\Delta A_i$ and join each to the centre: each solid piece is nearly a pyramid of height $R$, so $\frac43\pi R^3 = \sum\frac13R\,\Delta A_i = \frac13RA$, giving $A = 4\pi R^2$. (Equivalently, $A = \frac{d}{dR}\frac43\pi R^3$.) $\square$

**Theorem 6 (vectors in space).** (i) $|PQ| = \sqrt{\Delta x^2 + \Delta y^2 + \Delta z^2}$. (ii) $u\cdot v = |u||v|\cos\theta$, where $\theta$ is the angle between $u$ and $v$. (iii) $u \times v$ is perpendicular to $u$ and $v$, with length $|u||v|\sin\theta$, the area of the parallelogram on $u, v$. (iv) The parallelepiped on $u, v, w$ has volume $|w\cdot(u \times v)| = |\det(u, v, w)|$, and the tetrahedron on them $\frac16$ of that. (v) The plane through $P_0$ with normal $n$ is $n\cdot(P - P_0) = 0$, i.e. $ax + by + cz = d$, and the distance from $X$ to it is $\frac{|n\cdot X - d|}{|n|}$.

*Proof.* (i) The floor diagonal has length $\sqrt{\Delta x^2 + \Delta y^2}$ and is perpendicular to the vertical side $\Delta z$; apply Pythagoras again. (ii) The cosine rule in the triangle $0, u, v$ gives $|u - v|^2 = |u|^2 + |v|^2 - 2|u||v|\cos\theta$, and expanding the left side gives $|u|^2 + |v|^2 - 2u\cdot v$. (iii) $u\cdot(u \times v) = u_1(u_2v_3 - u_3v_2) + u_2(u_3v_1 - u_1v_3) + u_3(u_1v_2 - u_2v_1) = 0$, and likewise for $v$; expanding gives Lagrange's identity $|u \times v|^2 = |u|^2|v|^2 - (u\cdot v)^2 = |u|^2|v|^2\sin^2\theta$. (iv) The base parallelogram has area $|u \times v|$ and the height is the component of $w$ along the unit normal $\frac{u \times v}{|u \times v|}$, so the volume is $|w\cdot(u \times v)|$ (a slanted prism, by Cavalieri). Expanding $w\cdot(u \times v)$ is the cofactor expansion of the determinant. The tetrahedron is a pyramid on half the base: $\frac13\cdot\frac12 = \frac16$. (v) $P$ is on the plane iff $P - P_0$ is perpendicular to $n$; the distance is the length of the projection of $X - P_0$ onto $n$, as for lines in the plane. $\square$

### Going deeper

**Euler characteristic.** For a polyhedral surface with $g$ holes, $V - E + F = 2 - 2g$. It's a topological invariant: it detects the shape of a surface regardless of how it's cut into faces, and Gauss–Bonnet says the total curvature of a surface is $2\pi(V - E + F)$, of which Descartes' total defect $720° = 4\pi$ is the polyhedral case.

**Volumes in $n$ dimensions.** The unit ball in $\mathbb R^n$ has volume $\frac{\pi^{n/2}}{\Gamma(\frac n2 + 1)}$: $2, \pi, \frac43\pi, \frac{\pi^2}2, \ldots$, peaking at $n = 5$ and then going to $0$. Almost all the volume of a high-dimensional cube is in its corners, and almost all of a ball's volume is near its surface, which is why random vectors in high dimensions are nearly orthogonal and nearly the same length.

**Hilbert's third problem.** Two polygons of equal area can always be cut into matching pieces (Bolyai–Gerwien). Hilbert asked whether the same holds for polyhedra; Dehn showed in 1900 that a regular tetrahedron and a cube of equal volume can't be. That's why the pyramid formula needs a limiting argument like Cavalieri's, and can't be done by cutting and pasting alone.

## 8. Pitfalls

- **Forgetting the $\frac13$**, or applying it to a prism. A pyramid is a third of the prism on the same base and height.
- **Slant height versus height.** The cone's volume uses the perpendicular height $h$; its curved area uses the slant $\ell = \sqrt{r^2 + h^2}$.
- **Scaling.** Doubling every length multiplies area by $4$ and volume by $8$, not by $2$.
- **Euler's formula needs the right kind of solid.** A picture frame (a polyhedral torus) has $V - E + F = 0$.
- **The cross product is only in 3D**, and it's anticommutative: $v \times u = -(u \times v)$. The determinant gives a *signed* volume; take the absolute value.

## 9. Simulation

[`sims/solids.py`](sims/solids.py) builds the five Platonic solids from coordinates and counts their vertices, edges and faces, checks Euler and Descartes' total defect, verifies the worked examples, estimates the volumes of a cone, a sphere, a pyramid and Archimedes' cylinder-minus-cone by Monte Carlo and by slicing, checks the three-pyramid dissection of the cube, the frustum formula, the cross product and determinant identities on random vectors, and estimates the volume of balls in higher dimensions.

## 12. Connections

- **← <Ref to="math/geometry/euclidean-geometry">Euclidean geometry</Ref>:** areas of faces and slices, similar figures, Pythagoras.
- **← <Ref to="math/geometry/coordinate-geometry">coordinate geometry</Ref>:** the distance formula and the equation of a line, now with a third coordinate.
- **→ <Ref to="math/calculus/multiple-integrals">multiple integrals</Ref>:** $V = \int A(z)\,dz$ becomes $\iiint dV$, and spheres, cones and cylinders become spherical and cylindrical coordinates.
- **→ <a href="/math/linalg/determinants/">determinants</a>:** signed volume of a parallelepiped, and how linear maps scale volume.
- **→ <a href="/math/linalg/vectors-and-dot-product/">vectors and the dot product</a>:** angles, projections and planes in $n$ dimensions.

## Further reading

- **Kiselev, *Stereometry* (tr. Givental).** The classical rigorous school course on solids.
- **Jacobs, *Geometry*, the chapters on solid geometry.** Surface area and volume, with understanding.
- **Richeson, *Euler's Gem*.** The story of $V - E + F = 2$, from Euler to topology.
- **Courant and Robbins, *What Is Mathematics?*, ch. V.** Euler's formula and the regular polyhedra.
- **Lakatos, *Proofs and Refutations*.** How the proof of Euler's formula was argued over and repaired.
