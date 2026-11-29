# Cohomology and de Rham's theorem

The tour dualised the chain complex, met closed and exact forms on the punctured plane, stated de Rham's theorem and used the
cup product to tell apart spaces with the same Betti numbers. This text proves $\delta^2 = 0$ and that cohomology is a contravariant
functor, proves the pairing between cohomology and homology is well defined and that over a field $H^k \cong \operatorname{Hom}(H_k, \mathbb F)$,
states the universal coefficient theorem over $\mathbb Z$, proves the Poincaré lemma for star-shaped sets, computes $H^1_{dR}$ of the
punctured plane and of the torus, proves the "easy half" of de Rham's theorem (integration is a chain map and periods detect
exactness on the punctured plane), and proves that the cup product is well defined on cohomology.

Notation: chains, boundaries, cycles and Betti numbers are from <Ref to="math/topology/simplicial-homology">Simplicial homology</Ref>.
Differential forms, $d$, pullbacks and Stokes' theorem are from <Ref to="math/calculus/differential-forms">Differential forms</Ref>.
Coefficients are $\mathbb Z$ unless a field $\mathbb F$ or a ring $R$ is named.

## 1. Hook: when is a field a gradient?

Every physics course says a curl-free field is a gradient. That is true on $\mathbb R^3$ and false on $\mathbb R^3$ minus a line: the magnetic field
of a long wire, $\mathbf B \propto \frac{(-y, x, 0)}{x^2 + y^2}$, is curl-free away from the wire, and its line integral around the wire is the current,
not 0. Whether "locally a gradient" implies "globally a gradient" depends only on the shape of the domain, and the exact measure
of the failure is a vector space, $H^1_{dR}$. De Rham's theorem says that vector space can be computed from a triangulation by
finite linear algebra, the same as homology. And cohomology has one thing homology lacks: a product, which detects how holes
link and twist.

## 2. Intuition: measuring holes instead of drawing them

Homology finds holes by drawing loops that bound nothing. Cohomology finds them with *measuring instruments*: assign a number
to every edge, so that every loop gets a total. If the total around the edges of every triangle is 0 (the instrument is
"locally consistent"), then the total around a loop depends only on its homology class. Some instruments are trivially
consistent: differences of a potential, $g(v) - g(u)$ on the edge $u \to v$, which total 0 on *every* loop. A consistent instrument
that is not a potential difference must give a nonzero total on some loop, and that loop goes round a hole.

On a manifold the instruments are differential forms. A closed 1-form is a locally consistent way to measure paths; an exact
one is the derivative of a potential; and the angle form $d\theta$ is the instrument that counts how often a path winds round the
origin.

## 3. Definition

**Definition 1 (cochains).** Let $K$ be a simplicial complex and $R$ a commutative ring. The group of $k$-*cochains* is $C^k(K; R) = \operatorname{Hom}(C_k(K), R)$: a
cochain $f$ assigns $f(\sigma) \in R$ to each oriented $k$-simplex with $f(-\sigma) = -f(\sigma)$, extended linearly to chains. The *coboundary*
$\delta_k: C^k \to C^{k+1}$ is the dual of $\partial_{k+1}$:
$$(\delta f)(\tau) = f(\partial\tau), \qquad (\delta f)[v_0, \ldots, v_{k+1}] = \sum_{i=0}^{k+1}(-1)^if[v_0, \ldots, \hat v_i, \ldots, v_{k+1}].$$
So $(\delta g)[u, v] = g(v) - g(u)$ for a 0-cochain, and $(\delta f)[a, b, c] = f[b, c] - f[a, c] + f[a, b]$ for a 1-cochain.

**Definition 2 (cohomology).** $Z^k = \ker\delta_k$ (*cocycles*), $B^k = \operatorname{im}\delta_{k-1}$ (*coboundaries*), and $H^k(K; R) = Z^k/B^k$.

**Definition 3 (Kronecker pairing).** For $f \in C^k$ and $c \in C_k$, $\langle f, c\rangle = f(c)$. By definition $\langle\delta f, c\rangle = \langle f, \partial c\rangle$.

**Definition 4 (de Rham cohomology).** For a smooth manifold $M$ (for us, usually an open subset of $\mathbb R^n$), $\Omega^k(M)$ is the space of smooth $k$-forms
and $d: \Omega^k \to \Omega^{k+1}$ the exterior derivative. $\omega$ is *closed* if $d\omega = 0$ and *exact* if $\omega = d\eta$. Since $d^2 = 0$,
$$H^k_{dR}(M) = \frac{\ker(d: \Omega^k \to \Omega^{k+1})}{\operatorname{im}(d: \Omega^{k-1} \to \Omega^k)}.$$

**Definition 5 (periods).** For a closed $k$-form $\omega$ and a smooth $k$-cycle $z$ (a sum of smooth singular simplices with $\partial z = 0$), the *period* of
$\omega$ on $z$ is $\int_z\omega$.

**Definition 6 (cup product).** With the vertices of $K$ totally ordered and simplices written in increasing order, for $\alpha \in C^p$, $\beta \in C^q$,
$$(\alpha\smile\beta)[v_0, \ldots, v_{p+q}] = \alpha[v_0, \ldots, v_p]\cdot\beta[v_p, \ldots, v_{p+q}],$$
the *front $p$-face* times the *back $q$-face*.

## 4. Worked examples

### (a) The hollow triangle

Vertices $a < b < c$, edges $[a, b], [b, c], [a, c]$, no 2-simplices. $\delta_0: C^0 = \mathbb Z^3 \to C^1 = \mathbb Z^3$ sends $g$ to $(g_b - g_a, g_c - g_b, g_c - g_a)$; its kernel is the
constants, so $H^0 = \mathbb Z$. Every 1-cochain is a cocycle (there are no triangles), and $B^1$ is the image of $\delta_0$, which is the cochains with
$f[a, b] + f[b, c] - f[a, c] = 0$. So $H^1 \cong \mathbb Z$ via $f \mapsto f[a, b] + f[b, c] - f[a, c] = \langle f, z\rangle$, where $z$ is the cycle going round. The
class is detected by its value on the one loop, exactly as in the punctured plane.

### (b) The annulus of the tour

Take the $3\times3$ grid of unit squares with the middle square removed, each square cut by a diagonal: 16 vertices, 32 edges,
16 triangles, $\chi = 0$. The *cut cocycle* $c$ is 1 on each edge crossing the ray from the hole to the right (oriented upward),
0 elsewhere. A triangle either misses the ray or is crossed by it, entering through one edge and leaving through another, and the two contributions to $(\delta c)$ of that triangle cancel, so $\delta c = 0$.
Around the hole's boundary loop $\langle c, z\rangle = 1$, while every coboundary pairs to 0 with every cycle. So $c$ is a cocycle that is not a
coboundary, and since $b^1 = b_1 = 1$, it generates $H^1(\cdot\,; \mathbb R)$. Any other cut from the hole to the outside gives a cohomologous cocycle: the
difference is $\delta g$ with $g = 1$ on the vertices between the two cuts.

### (c) The punctured plane

On $U = \mathbb R^2\setminus\{0\}$ take $\omega = d\theta = \frac{-y\,dx + x\,dy}{x^2 + y^2}$. Directly,
$$\frac{\partial}{\partial x}\frac{x}{x^2 + y^2} - \frac{\partial}{\partial y}\frac{-y}{x^2 + y^2} = \frac{y^2 - x^2}{(x^2 + y^2)^2} + \frac{x^2 - y^2}{(x^2 + y^2)^2} = 0,$$
so $\omega$ is closed. With $\gamma(t) = (\cos t, \sin t)$, $\gamma^*\omega = (\sin^2t + \cos^2t)\,dt$, so $\oint_\gamma\omega = 2\pi$. If $\omega = df$ then
$\oint_\gamma df = f(\gamma(2\pi)) - f(\gamma(0)) = 0$; so $\omega$ is not exact and $H^1_{dR}(U) \ne 0$. Theorem 5 shows it is exactly $\mathbb R[d\theta]$.

### (d) The torus

On $T = \mathbb R^2/\mathbb Z^2$, $dx$ and $dy$ descend (they are invariant under translation) and are closed. They are not exact: $\int_0^1 dx$ along
$t \mapsto (t, 0)$ is 1, while an exact form has zero integral over every closed loop. Their wedge $dx\wedge dy$ integrates to 1 over $T$, and a top
form $d\eta$ integrates to $\int_{\partial T}\eta = 0$, so $[dx\wedge dy] \ne 0$ in $H^2_{dR}$. Simplicially, on the $3\times3$ torus (9 vertices, 27 edges, 18 triangles)
take $a$ = "crosses the vertical cut" and $b$ = "crosses the horizontal cut". The simulation evaluates the cup products on the
fundamental class $[T]$ (the sum of the 18 triangles, oriented coherently): $\langle a\smile b, [T]\rangle = 1$, $\langle b\smile a, [T]\rangle = -1$, $\langle a\smile a, [T]\rangle = 0$.

### (e) The projective plane

$\mathbb RP^2$ with its 6-vertex, 15-edge, 10-triangle triangulation has $H^*(\mathbb RP^2; \mathbb Q) = (\mathbb Q, 0, 0)$ and $H^*(\mathbb RP^2; \mathbb Z/2) = (\mathbb Z/2, \mathbb Z/2, \mathbb Z/2)$; over
$\mathbb Z$, $H^0 = \mathbb Z$, $H^1 = 0$ and $H^2 = \mathbb Z/2$. Compare homology, $H_1 = \mathbb Z/2$, $H_2 = 0$: the torsion moved up a degree. Over $\mathbb Z/2$ the generator
$w \in H^1$ satisfies $w\smile w \ne 0$: the simulation finds a cocycle $w$ that is not a coboundary and checks that $w\smile w$ sums to 1 mod 2 over
the 10 triangles.

## 5. Faded example

Compute $H^*$ of the boundary of a tetrahedron, vertices $0 < 1 < 2 < 3$, over $\mathbb Z$.

1. $n = (4, 6, 4)$, so $\chi = 2$. $\delta_0$ has kernel the constants: $H^0 = \mathbb Z$ and $\operatorname{rank}\delta_0 = 3$.
2. $\delta_1: \mathbb Z^6 \to \mathbb Z^4$ is the transpose of $\partial_2$, which has rank 3, so $\dim Z^1 = 6 - 3 = 3 = \operatorname{rank}\delta_0$ and $H^1 = 0$ over $\mathbb Q$. Over $\mathbb Z$, $H^1$ is torsion
   free (by universal coefficients it is $\operatorname{Hom}(H_1, \mathbb Z) \oplus \operatorname{Ext}(H_0, \mathbb Z) = 0$).
3. $H^2 = \mathbb Z^4/\operatorname{im}\delta_1$. The map $f \mapsto \sum_\tau \pm f(\tau)$ (signs from the coherent orientation) is onto $\mathbb Z$ and kills $\operatorname{im}\delta_1$, since
   $\langle\delta g, [S]\rangle = \langle g, \partial[S]\rangle = 0$.

Now you: finish step 3 by showing the kernel of that map is exactly $\operatorname{im}\delta_1$, so $H^2 = \mathbb Z$. *(Answer: $\operatorname{im}\delta_1$ has rank 3 and the kernel has
rank 3; to see they are equal over $\mathbb Z$, check that $\delta[0, 1]^*, \delta[0, 2]^*, \delta[0, 3]^*$, the coboundaries of the dual edge cochains, are $\pm$ the
indicator of the two triangles containing that edge, and that these three span the kernel: their matrix in the basis of
triangles has a $3\times3$ minor equal to $\pm1$.)*

## 6. Quick checks

1. Is the dual of an injective map of chain groups surjective on cochains? *(Over a field yes; over $\mathbb Z$ no: $2: \mathbb Z \to \mathbb Z$ dualises to $2$, not onto. That is where the $\operatorname{Ext}$ term comes from.)*
2. On $\mathbb R^3$ minus the $z$-axis, is $\frac{-y\,dx + x\,dy}{x^2 + y^2}$ exact? *(No: same circle, same $2\pi$. $H^1_{dR} \cong \mathbb R$.)*
3. On $\mathbb R^3$ minus the origin, is every closed 1-form exact? *(Yes: $H^1_{dR}(\mathbb R^3\setminus\{0\}) = 0$ since $S^2$ is simply connected; but $H^2_{dR} \cong \mathbb R$, spanned by the solid-angle form.)*
4. What is $\alpha\smile\alpha$ for $\alpha$ of odd degree with real coefficients? *(Graded commutativity gives $\alpha\smile\alpha = -\alpha\smile\alpha$ in cohomology, so $2(\alpha\smile\alpha) = 0$ and over $\mathbb R$ it vanishes.)*

## 7. Theory

**Theorem 1 ($\delta^2 = 0$; functoriality).** $\delta_{k+1}\delta_k = 0$, so $H^k$ is defined. A simplicial (or chain) map $\phi: K \to L$ induces
$\phi^\#: C^k(L) \to C^k(K)$, $\phi^\#f = f\circ\phi_\#$, with $\delta\phi^\# = \phi^\#\delta$, hence $\phi^*: H^k(L) \to H^k(K)$, and $(\psi\phi)^* = \phi^*\psi^*$.

*Proof.* $(\delta\delta f)(\tau) = (\delta f)(\partial\tau) = f(\partial\partial\tau) = 0$. For the chain map, $(\delta\phi^\#f)(c) = f(\phi_\#\partial c) = f(\partial\phi_\#c) = (\phi^\#\delta f)(c)$, so $\phi^\#$
maps cocycles to cocycles and coboundaries to coboundaries. Composition: $(\psi\phi)^\#f = f\circ\psi_\#\circ\phi_\# = \phi^\#\psi^\#f$. $\square$

Cohomology runs backwards: a map $X \to Y$ pulls classes on $Y$ back to $X$, just as forms pull back.

**Theorem 2 (pairing).** The Kronecker pairing descends to a bilinear map $H^k(K; R)\times H_k(K; R) \to R$.

*Proof.* If $f$ is a cocycle and $z = \partial c$ is a boundary, $\langle f, \partial c\rangle = \langle\delta f, c\rangle = 0$. If $f = \delta g$ and $z$ is a cycle, $\langle\delta g, z\rangle = \langle g, \partial z\rangle = 0$. $\square$

**Theorem 3 (field coefficients).** Over a field $\mathbb F$, the pairing induces an isomorphism $H^k(K; \mathbb F) \cong \operatorname{Hom}_{\mathbb F}(H_k(K; \mathbb F), \mathbb F)$. In particular the
cohomology and homology Betti numbers agree.

*Proof.* Write $C_k = B_k\oplus H'_k\oplus D_k$ with $Z_k = B_k\oplus H'_k$ (possible over a field: choose complements), so $H'_k \cong H_k$ and $\partial_k$
maps $D_k$ isomorphically onto $B_{k-1}$. A linear functional $\lambda$ on $H_k$ extends to $f \in C^k$ by setting $f = 0$ on $B_k\oplus D_k$; then
$\delta f = f\circ\partial_{k+1} = 0$ since $\partial_{k+1}$ lands in $B_k$, so the map $H^k \to \operatorname{Hom}(H_k, \mathbb F)$ is onto. If a cocycle $f$ vanishes on $Z_k$, define
$g \in C^{k-1}$ on $B_{k-1}$ by $g(\partial d) = f(d)$ for $d \in D_k$ (well defined because $\partial|_{D_k}$ is injective) and extend by 0 on a complement; then
$\delta g = g\circ\partial_k$ agrees with $f$ on $D_k$ and both vanish on $Z_k$, so $f = \delta g$. The map is injective. $\square$

**Theorem 4 (universal coefficients, stated).** For a finite complex,
$$H^k(K; \mathbb Z) \cong \operatorname{Hom}(H_k(K), \mathbb Z)\oplus\operatorname{Ext}(H_{k-1}(K), \mathbb Z),$$
where $\operatorname{Hom}(\mathbb Z^r\oplus T, \mathbb Z) = \mathbb Z^r$ and $\operatorname{Ext}(\mathbb Z^r\oplus T, \mathbb Z) \cong T$ for finite $T$. So $H^k$ has the free part of $H_k$ and the torsion of $H_{k-1}$.

*Sketch.* Put $\partial_k$ in Smith normal form (Modules). A summand $\mathbb Z \xrightarrow{d}\mathbb Z$ of the chain complex in degrees $k \to k-1$ contributes
$\mathbb Z/d$ to $H_{k-1}$; dualised it is $\mathbb Z \xrightarrow{d}\mathbb Z$ in degrees $k-1 \to k$ and contributes $\mathbb Z/d$ to $H^k$. Free summands with zero differential
contribute $\mathbb Z$ in the same degree to both. For $\mathbb RP^2$: $H_* = (\mathbb Z, \mathbb Z/2, 0)$ gives $H^* = (\mathbb Z, 0, \mathbb Z/2)$. $\square$

**Theorem 5 (Poincaré lemma).** If $U \subseteq \mathbb R^n$ is open and star-shaped about 0, every closed $k$-form on $U$ with $k \ge 1$ is exact. So $H^k_{dR}(U) = 0$ for
$k \ge 1$ and $H^0_{dR}(U) = \mathbb R$.

*Proof for $k = 1$.* Let $\omega = \sum_i\omega_i\,dx_i$ be closed, $\partial_j\omega_i = \partial_i\omega_j$. Define $f(x) = \int_0^1\sum_i\omega_i(tx)x_i\,dt$, the integral of $\omega$ along the
segment from 0 to $x$, which lies in $U$. Differentiating under the integral,
$$\partial_jf(x) = \int_0^1\Big(\omega_j(tx) + \sum_it\,x_i\,\partial_j\omega_i(tx)\Big)dt = \int_0^1\Big(\omega_j(tx) + t\frac{d}{dt}\omega_j(tx)\Big)dt = \int_0^1\frac{d}{dt}\big(t\,\omega_j(tx)\big)dt = \omega_j(x),$$
using closedness to replace $\partial_j\omega_i$ by $\partial_i\omega_j$. So $df = \omega$. For general $k$ the same idea gives a homotopy operator
$h: \Omega^k \to \Omega^{k-1}$ with $dh + hd = \mathrm{id}$ on $\Omega^k$, $k \ge 1$ (Bott–Tu §4). $H^0_{dR}$ is the locally constant functions, which on a connected set
are the constants. $\square$

**Theorem 6 ($H^1_{dR}$ of the punctured plane).** $H^1_{dR}(\mathbb R^2\setminus\{0\}) = \mathbb R[d\theta]$: a closed 1-form $\omega$ is cohomologous to $\frac{P(\omega)}{2\pi}d\theta$, where
$P(\omega) = \oint_{|x|=1}\omega$, and is exact iff $P(\omega) = 0$.

*Proof.* Let $\omega' = \omega - \frac{P(\omega)}{2\pi}d\theta$, a closed form with zero period on the unit circle. Two loops in $U$ that are homotopic (in particular, any loop and a multiple of the unit circle)
have the same integral of a closed form, by Stokes on the homotopy; so every closed loop in $U$ has $\oint\omega' = 0$. Then $F(x) = \int_{(1,0)}^x\omega'$ along any
path in $U$ is well defined, and $dF = \omega'$. So $[\omega] = \frac{P(\omega)}{2\pi}[d\theta]$, and $[d\theta] \ne 0$ by §4(c). $\square$

**Theorem 7 (integration is a chain map; de Rham's theorem).** Let $I: \Omega^k(M) \to C^k_{\text{sm}}(M; \mathbb R)$ send $\omega$ to the cochain $\sigma \mapsto \int_\sigma\omega$ on smooth
singular simplices. Then $I\circ d = \delta\circ I$, so $I$ induces $H^k_{dR}(M) \to H^k(M; \mathbb R)$. *De Rham's theorem:* this map is an isomorphism, and it carries $\wedge$ to $\smile$.

*Proof of the chain-map property.* $(I\,d\eta)(\sigma) = \int_\sigma d\eta = \int_{\partial\sigma}\eta = (I\eta)(\partial\sigma) = (\delta I\eta)(\sigma)$, by Stokes' theorem on the simplex.
*Sketch of the isomorphism.* Both sides satisfy the Mayer–Vietoris sequence and agree (both $\mathbb R$ in degree 0, 0 above) on convex open sets and their
finite intersections, by Theorem 5 and contractibility. Cover $M$ by a *good cover* (all finite intersections convex in charts) and induct on the number
of sets, using the five lemma on the map of Mayer–Vietoris sequences. The product statement needs a further argument, since $I(\omega\wedge\eta) \ne I\omega\smile I\eta$
on the nose, only in cohomology. $\square$

The useful corollary: **a closed form is exact iff all its periods on cycles vanish.** By Theorem 3 and de Rham, a class in $H^k_{dR}$ is determined by
the linear functional "integrate over $k$-cycles" on $H_k(M; \mathbb R)$, so if every period is 0 the class is 0. Theorem 6 is the case $M = \mathbb R^2\setminus\{0\}$, where
$H_1$ is generated by the unit circle.

**Theorem 8 (the cup product is well defined).** $\delta(\alpha\smile\beta) = \delta\alpha\smile\beta + (-1)^p\alpha\smile\delta\beta$ for $\alpha \in C^p$. Hence the cup of two cocycles is a cocycle, a
cocycle cupped with a coboundary is a coboundary, and $\smile$ is a well-defined associative product on $H^*(K; R)$ with unit $1 \in H^0$.

*Proof.* Evaluate both sides on $[v_0, \ldots, v_{p+q+1}]$. The left side is $\sum_{i=0}^{p+q+1}(-1)^i(\alpha\smile\beta)[\ldots\hat v_i\ldots]$. For $i \le p$ the term is
$(-1)^i\alpha[v_0..\hat v_i..v_{p+1}]\beta[v_{p+1}..v_{p+q+1}]$; for $i \ge p+1$ it is $(-1)^i\alpha[v_0..v_p]\beta[v_p..\hat v_i..v_{p+q+1}]$. The right side expands to
$$\sum_{i=0}^{p+1}(-1)^i\alpha[..\hat v_i..v_{p+1}]\beta[v_{p+1}..] + (-1)^p\sum_{j=0}^{q+1}(-1)^j\alpha[v_0..v_p]\beta[v_p..\widehat{v_{p+j}}..].$$
The $i = p+1$ term of the first sum, $(-1)^{p+1}\alpha[v_0..v_p]\beta[v_{p+1}..]$, cancels the $j = 0$ term of the second, $(-1)^p\alpha[v_0..v_p]\beta[v_{p+1}..]$. The remaining terms
are those of the left side with $i = p + j$. So if $\delta\alpha = \delta\beta = 0$ then $\delta(\alpha\smile\beta) = 0$; and $\delta\gamma\smile\beta = \delta(\gamma\smile\beta)$ when $\delta\beta = 0$ (similarly on the other
side), so changing $\alpha$ by a coboundary changes $\alpha\smile\beta$ by a coboundary. Associativity holds on the nose, both sides being
$\alpha[v_0..v_p]\beta[v_p..v_{p+q}]\gamma[v_{p+q}..]$. $\square$

**Graded commutativity** $\alpha\smile\beta = (-1)^{pq}\beta\smile\alpha$ holds on cohomology classes, though not on cochains (the formula depends on the vertex
order); the proof constructs a cochain homotopy between the two orders (Hatcher, Theorem 3.11). On the torus, (d) checks it: $b\smile a = -a\smile b$.

**Theorem 9 (products distinguish spaces).** The torus $T$ and $X = S^1\vee S^1\vee S^2$ have isomorphic cohomology groups in every degree, $(\mathbb Z, \mathbb Z^2, \mathbb Z)$, but are
not homotopy equivalent.

*Proof.* A homotopy equivalence would induce a ring isomorphism of cohomology. In $H^*(T)$, $a\smile b$ generates $H^2$ by (d). In $X$, every class in $H^1$
is pulled back from the 1-dimensional part $S^1\vee S^1$ under the retraction collapsing $S^2$, and the cup of two such classes is pulled back from
$H^2(S^1\vee S^1) = 0$, so all products $H^1\times H^1 \to H^2$ vanish. $\square$

### Going deeper: Poincaré duality and characteristic classes

For a closed oriented $n$-manifold, $H^k \cong H_{n-k}$, and the cup product pairing $H^k\times H^{n-k} \to H^n \cong \mathbb Z$ is nondegenerate modulo torsion
(Poincaré duality). On the torus this is why $a\smile b$ has to generate $H^2$. For oriented 4-manifolds the pairing on $H^2$ is a symmetric unimodular form,
and Freedman's classification of simply connected topological 4-manifolds is by that form. Cohomology classes attached to vector bundles
(Stiefel–Whitney, Chern, Pontryagin classes) are the obstructions to finding nowhere-zero sections; Chern classes are built from curvature forms via
de Rham, which is how they enter gauge theory. Lie groups have their de Rham cohomology computed by invariant forms
(<a href="/math/algebra/lie-groups/">Lie groups</a>), and the algebra of exact sequences, $\operatorname{Ext}$ and $\operatorname{Tor}$ is
<a href="/math/algebra/homological-algebra/">homological algebra</a>.

## 8. Pitfalls

- **Contravariance.** $H^*$ pulls back: $f: X \to Y$ gives $f^*: H^k(Y) \to H^k(X)$. Pushing classes forward needs extra structure (Poincaré duality, a proper map).
- **Cohomology is not "just" the dual of homology over $\mathbb Z$.** $H^2(\mathbb RP^2; \mathbb Z) = \mathbb Z/2$ while $\operatorname{Hom}(H_2, \mathbb Z) = 0$: the torsion of $H_1$ moved up. Only over a field is $H^k = (H_k)^*$.
- **Closed is local, exact is global.** Checking $\partial_xQ = \partial_yP$ at every point says nothing about exactness; you need the periods. And the Poincaré lemma needs a star-shaped (or contractible) domain, not just a connected one.
- **The cup product on cochains depends on the vertex order** and is not graded commutative there; only the induced product on classes is canonical.
- **$\alpha\smile\alpha$ for odd $\alpha$ is 2-torsion, not necessarily 0.** Over $\mathbb Z/2$ on $\mathbb RP^2$, $w\smile w \ne 0$. With $\mathbb R$ coefficients, as with forms, $\alpha\wedge\alpha = 0$ for odd $\alpha$.
- **Integration of forms is a chain map only with Stokes' signs.** Use the same orientation convention on $\partial\sigma$ in the chain complex and in Stokes' theorem, or $I\circ d = -\delta\circ I$.

## 9. Simulation

[`sims/cohomology.py`](sims/cohomology.py) builds simplicial complexes from top simplices with coboundary matrices; computes cohomology Betti numbers over $\mathbb Q$ and
$\mathbb Z/2$; checks on the 16-triangle annulus of the tour that $H^1 \cong \mathbb Z$, that the cut cocycle is closed, pairs to 1 with the loop round the hole and to 0
after adding coboundaries; triangulates the $3\times3$ torus, checks its fundamental class is a cycle and computes $\langle a\smile b, [T]\rangle = 1$, $\langle b\smile a, [T]\rangle = -1$ and
$\langle a\smile a, [T]\rangle = 0$; checks on the 10-triangle $\mathbb RP^2$ that the Betti numbers are $(1, 0, 0)$ over $\mathbb Q$ and $(1, 1, 1)$ over $\mathbb Z/2$ and that $w\smile w \ne 0$;
integrates $d\theta$ numerically around circles enclosing and missing the origin and a loop going round twice ($4\pi$), checks $d\theta$ is closed and $d(xy)$
integrates to 0; checks Stokes' theorem on a square; and checks the sphere and the wedge of two circles for the exercises.

## 12. Connections

- ← <Ref to="math/topology/simplicial-homology">Simplicial homology</Ref>: the chain complex that cohomology dualises, Betti numbers, the Smith normal form.
- ← <Ref to="math/calculus/differential-forms">Differential forms</Ref>: $d$, $d^2 = 0$, pullback, Stokes; de Rham cohomology is their global bookkeeping.
- ↔ <Ref to="math/calculus/vector-calculus">Vector calculus</Ref>: curl-free fields that are not gradients, divergence-free fields that are not curls, and the domain shape that decides it.
- → <Ref to="physics/em/gauge-invariance">Gauge invariance</Ref>: the vector potential is a 1-form defined up to exact forms; the Aharonov–Bohm phase is a period, and the Dirac monopole is a closed 2-form on $\mathbb R^3\setminus\{0\}$ that is not exact.
- → <a href="/math/algebra/homological-algebra/">Homological algebra</a>: $\operatorname{Hom}$, $\operatorname{Ext}$, derived functors, and why universal coefficients holds.

### Further reading

- Bott and Tu, *Differential Forms in Algebraic Topology*, ch. I: de Rham cohomology from the Poincaré lemma, Mayer–Vietoris and good covers.
- Hatcher, *Algebraic Topology*, §3.1–3.2 (free online): singular cohomology, universal coefficients, cup products and the cohomology rings of projective spaces.
- Munkres, *Elements of Algebraic Topology*, ch. 5 and 7: simplicial cohomology and cup products computed on triangulations.
- Madsen and Tornehave, *From Calculus to Cohomology*: de Rham cohomology and characteristic classes with only calculus as background.
