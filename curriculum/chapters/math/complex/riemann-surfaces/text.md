# Riemann surfaces

The tour continued branches of $\sqrt z$, $\sqrt[3]z$, $\sqrt{z^2 - 1}$ and $\log z$ round their branch points, defined Riemann surfaces, counted
genera with Riemann–Hurwitz and stated uniformisation. This text proves that algebraic curves are Riemann surfaces, proves the
local normal form $z \mapsto z^e$ and the constancy of the degree, proves the Riemann–Hurwitz formula from a triangulation, computes the
genus of hyperelliptic, superelliptic and Fermat curves, shows that the monodromy determines the surface, and sketches why every
Riemann surface is a quotient of the sphere, the plane or the disc.

Notation: continuation along paths and monodromy are from <Ref to="math/complex/analytic-continuation">Analytic continuation</Ref>;
covering spaces, path lifting and the universal cover from <Ref to="math/topology/fundamental-group">The fundamental group</Ref>;
Möbius maps and the Riemann mapping theorem from <Ref to="math/complex/conformal-maps">Conformal maps</Ref>. $\mathbb D$ is the open unit disc.

## 1. Hook: a function needs the right domain

Solving $w^2 = z$ for $w$ gives two answers, and no continuous choice works on any loop round 0. Physics and engineering live with
this by "choosing a branch", which works until the answer depends on the path, as it does for the phase of a wave round a vortex
or for $\int\frac{dz}{\sqrt{(1 - z^2)(1 - k^2z^2)}}$, the elliptic integral that gives the period of a pendulum. Riemann's idea was that
the multi-valuedness is information about a *surface*, and that the surface's topology, its genus, controls the analysis: how many
independent holomorphic differentials there are, which integrals are periods, which functions exist. A large part of modern
geometry, from algebraic curves to string theory's worldsheets, starts here.

## 2. Intuition: sheets, cuts and gluing

Above each $z \ne 0$ sit two values $\pm\sqrt z$. Picture them as two points stacked above $z$. As $z$ moves, the two points move; as $z$
goes round 0, they swap. Put all these points together: they form a surface lying over the plane, two sheets thick, with the sheets
joined at the single point over 0. Locally it is just a copy of a disc; globally the sheets are connected, because walking round 0
takes you from one to the other. The function $(z, w) \mapsto w$ on that surface is single valued. Cuts are only a bookkeeping device:
the surface has no seams, and different cuts describe the same surface.

## 3. Definition

**Definition 1 (Riemann surface).** A *Riemann surface* is a connected, Hausdorff, second countable topological space $X$ with an *atlas* of
charts $\varphi_i: U_i \to V_i$, homeomorphisms from open $U_i \subseteq X$ covering $X$ onto open $V_i \subseteq \mathbb C$, such that every transition map
$\varphi_j\circ\varphi_i^{-1}: \varphi_i(U_i\cap U_j) \to \varphi_j(U_i\cap U_j)$ is holomorphic. Two atlases define the same structure if their union is an atlas.

**Definition 2 (holomorphic maps).** $f: X \to Y$ between Riemann surfaces is *holomorphic* if it is continuous and $\psi\circ f\circ\varphi^{-1}$ is holomorphic
for all charts $\varphi$ of $X$ and $\psi$ of $Y$. A *meromorphic function* on $X$ is a holomorphic map $X \to \hat{\mathbb C}$ not identically $\infty$.

**Definition 3 (ramification).** If $f$ is holomorphic and nonconstant near $p$, the *ramification index* $e_p \ge 1$ is the order of vanishing of $f - f(p)$ at
$p$ in local coordinates (with charts sending $p$ and $f(p)$ to 0). $p$ is a *ramification point* if $e_p > 1$, and $f(p)$ is then a *branch point*.

**Definition 4 (monodromy).** Let $f: X \to Y$ be an $n$-sheeted covering map, $y_0 \in Y$ and $f^{-1}(y_0) = \{x_1, \ldots, x_n\}$. Lifting a loop $\gamma$ at $y_0$ starting at $x_i$
ends at some $x_{\sigma_\gamma(i)}$. The map $[\gamma] \mapsto \sigma_\gamma$ is the *monodromy* $\pi_1(Y, y_0) \to S_n$ (a homomorphism or anti-homomorphism depending on the
convention for composing paths).

**Definition 5 (genus).** A compact connected orientable surface is homeomorphic to a sphere with $g$ handles; $g$ is the *genus*, and $\chi = 2 - 2g$.

## 4. Worked examples

### (a) The Riemann sphere

$\hat{\mathbb C} = \mathbb C\cup\{\infty\}$ with charts $\varphi_0(z) = z$ on $\mathbb C$ and $\varphi_\infty(z) = 1/z$ on $\hat{\mathbb C}\setminus\{0\}$ (with $\varphi_\infty(\infty) = 0$). The transition on $\mathbb C^*$ is $z \mapsto 1/z$,
holomorphic. A rational function $p/q$ is a holomorphic map $\hat{\mathbb C} \to \hat{\mathbb C}$ of degree $\max(\deg p, \deg q)$ (in lowest terms).

### (b) The surface of $\sqrt z$

$X = \{(z, w) \in \mathbb C^2 : w^2 = z\}$ is the graph of $z = w^2$, so $w$ is a global chart: $X \cong \mathbb C$. The projection $(z, w) \mapsto z$ is, in that chart,
$w \mapsto w^2$, ramified at $w = 0$ with $e = 2$, and 2-to-1 elsewhere. The two "sheets" are the half-planes $\mathrm{Re}\,w > 0$ and $\mathrm{Re}\,w < 0$, mapped
onto the plane cut along $(-\infty, 0]$. Adding a point at $\infty$ makes $X$ a sphere and $z$ a degree-2 map $\hat{\mathbb C} \to \hat{\mathbb C}$ ramified at $0$ and $\infty$. Riemann–Hurwitz:
$2\cdot0 - 2 = 2(-2) + 1 + 1$.

### (c) The surface of $\log z$

$X = \{(z, w) : e^w = z\}$ is again a graph, now of $z = e^w$, so $w$ is a global chart and $X \cong \mathbb C$. The projection $w \mapsto e^w$ is an infinite-sheeted
covering of $\mathbb C^*$ with no ramification: $\mathbb C$ is the universal cover of $\mathbb C^*$, and the deck group is $w \mapsto w + 2\pi i\mathbb Z \cong \pi_1(\mathbb C^*)$. Each loop round 0
climbs one sheet; the surface, drawn over the plane, is the helicoid.

### (d) An elliptic curve

$X$: $w^2 = z(z - 1)(z - \lambda)$ with $\lambda \ne 0, 1$, completed by one point at $\infty$. The branch points are $0, 1, \lambda$ and $\infty$ (three finite ones, an odd
number, so a large loop flips the sign too). Cut along $[0, 1]$ and from $\lambda$ to $\infty$; each sheet is a sphere with two slits, and gluing two
such spheres crosswise along both slits gives a torus. Riemann–Hurwitz: $2g - 2 = 2(-2) + 4$, $g = 1$. By uniformisation $X \cong \mathbb C/\Lambda$, and the
periods $\oint\frac{dz}{w}$ over the two loops generate $\Lambda$ (up to scaling).

### (e) The Fermat curves

$x^n + y^n = 1$, completed in $\mathbb CP^2$, projected to $x$. Over each $n$th root of unity $x = \zeta$, $y^n = 1 - x^n$ has a simple zero, so all $n$ sheets meet:
$e = n$. At infinity, $y/x$ satisfies $(y/x)^n = -1 + x^{-n}$, which has $n$ distinct values near $x = \infty$: unramified. So
$2g - 2 = n(-2) + n(n - 1)$ and $g = \frac{(n - 1)(n - 2)}2$: 0 for conics, 1 for cubics, 3 for $x^4 + y^4 = 1$. This is the genus formula for smooth plane curves of
degree $n$.

## 5. Faded example

Find the genus of $w^3 = z^4 - 1$ (projected to $z$).

1. Finite branch points: the four roots of $z^4 = 1$, each a simple zero, so all three sheets meet: $e = 3$, contributing $4\times2 = 8$.
2. At $\infty$: going round a large circle multiplies $z^4 - 1$'s argument by $4\cdot2\pi$, so $w$ is multiplied by $e^{2\pi i\cdot4/3} = e^{2\pi i/3}$, a 3-cycle on the sheets: one point with
   $e = 3$, contributing 2.
3. $2g - 2 = 3(-2) + 8 + 2 = 4$, so $g = 3$.

Now you: find the genus of $w^3 = z^3 - 1$. *(Answer: three finite branch points with $e = 3$ give 6. Round $\infty$, $w$ is multiplied by $e^{2\pi i\cdot3/3} = 1$: unramified, three points over $\infty$.
$2g - 2 = -6 + 6 = 0$, $g = 1$. It is the Fermat cubic, $g = \frac{2\cdot1}2 = 1$.)*

## 6. Quick checks

1. Is $\mathbb C^*$ a Riemann surface? Is it compact? *(Yes, an open subset of $\mathbb C$; no.)*
2. What is $e_p$ for $z \mapsto z^2(z - 1)$ at $p = 0$ and at $p = 1$? *($2$ and $1$.)*
3. Can a holomorphic map from a torus to the sphere have degree 1? *(No: degree 1 maps between compact surfaces are biholomorphisms, and $g$ differs.)*
4. How many points does a nonconstant holomorphic $f: X \to \hat{\mathbb C}$ of degree $n$ have over a non-branch point? *(Exactly $n$.)*

## 7. Theory

**Theorem 1 (smooth plane curves are Riemann surfaces).** Let $F \in \mathbb C[z, w]$ and $X = \{F = 0\}$ with $(\partial_zF, \partial_wF) \ne (0, 0)$ at every point of $X$. Then $X$ (each
connected component) is a Riemann surface, and $z$ and $w$ are holomorphic functions on it.

*Proof.* Near a point with $\partial_wF \ne 0$, the holomorphic implicit function theorem gives a neighbourhood in which $X$ is the graph $w = h(z)$ with $h$
holomorphic; use $z$ as the chart. Where $\partial_zF \ne 0$, use $w$. On an overlap where both are charts, the transition is $z \mapsto h(z)$ or its inverse, both
holomorphic. Hausdorff and second countable are inherited from $\mathbb C^2$. In the $z$-chart, $z$ is the identity and $w = h(z)$; in the $w$-chart, symmetrically. $\square$

**Theorem 2 (local normal form).** If $f: X \to Y$ is holomorphic and nonconstant near $p$, there are charts centred at $p$ and $f(p)$ in which $f(z) = z^e$, with
$e = e_p$. In particular $f$ is $e$-to-1 near $p$ away from $p$, and open.

*Proof.* In some charts $f(z) = z^eu(z)$ with $u(0) \ne 0$. On a small disc $u$ has a holomorphic $e$th root $v$ (since $u$ omits 0 there and the disc is simply
connected). The map $\zeta = zv(z)$ has derivative $v(0) \ne 0$ at 0, so it is a local chart, and $f = \zeta^e$. $\square$

**Theorem 3 (degree).** If $X, Y$ are compact and $f: X \to Y$ is nonconstant holomorphic, then $f$ is onto, the ramification points are finitely many, and
$\sum_{p\in f^{-1}(y)}e_p = n$ is independent of $y$.

*Proof.* $f(X)$ is open (Theorem 2) and compact, hence closed, so it is $Y$ (connected). Ramification points are zeros of $f'$ in local coordinates, which are
isolated, so finitely many on compact $X$. For each $y$, Theorem 2 gives disjoint neighbourhoods of the points over $y$ on each of which $f$ is $e_p$-to-1 near $y$;
by compactness (a sequence of preimages of points tending to $y$ must accumulate on $f^{-1}(y)$) every point near $y$ has all its preimages in these
neighbourhoods. So $y \mapsto \sum e_p$ is locally constant, hence constant on the connected $Y$. $\square$

**Theorem 4 (Riemann–Hurwitz).** For a nonconstant holomorphic map $f: X \to Y$ of degree $n$ between compact Riemann surfaces,
$$\chi(X) = n\,\chi(Y) - \sum_{p\in X}(e_p - 1), \qquad\text{equivalently}\qquad 2g_X - 2 = n(2g_Y - 2) + \sum_p(e_p - 1).$$

*Proof.* Triangulate $Y$ with all branch points among the vertices and with each triangle small enough to lie in an evenly covered set of the
unramified part (refine as needed, keeping branch points as vertices). Each open triangle and open edge of $Y$ avoids the branch points, so it has exactly $n$
disjoint lifts, and the lifts triangulate $X$. A vertex $y$ has $|f^{-1}(y)| = n - \sum_{p\mapsto y}(e_p - 1)$ preimages by Theorem 3. So
$V_X = nV_Y - \sum_p(e_p - 1)$, $E_X = nE_Y$, $F_X = nF_Y$, and $\chi(X) = n\chi(Y) - \sum_p(e_p - 1)$. $\square$

**Corollary 5 (superelliptic curves).** For $w^n = (z - a_1)\cdots(z - a_k)$ with distinct $a_i$, completed to a compact surface and projected to $z$,
$$2g - 2 = -2n + k(n - 1) + \big(n - \gcd(n, k)\big).$$
For $n = 2$: $g = \lceil k/2\rceil - 1$.

*Proof.* Near $a_i$, $w^n = (z - a_i)u(z)$ with $u(a_i) \ne 0$; then $w$ is a local coordinate on the curve and $z - a_i = w^n/u$, so $e = n$: one point, contributing $n - 1$.
Elsewhere in $\mathbb C$ there is no ramification ($n$ distinct roots). Round a large circle, $\arg\prod(z - a_i)$ increases by $2\pi k$, so $w$ is multiplied by $e^{2\pi ik/n}$; this
permutes the $n$ sheets by $j \mapsto j + k \pmod n$, which has $\gcd(n, k)$ cycles of length $n/\gcd(n, k)$. The points over $\infty$ correspond to these cycles, each with
$e = n/\gcd(n, k)$, contributing $n - \gcd(n, k)$ in total. Apply Theorem 4 with $Y = \hat{\mathbb C}$. For $n = 2$: $2g - 2 = -4 + k + (2 - \gcd(2, k))$, which is $k - 2$ for $k$ even and $k - 3$ for $k$ odd. $\square$

The simulation computes the number of points over $\infty$ independently, by continuing all $n$ values of $w$ round a large circle and counting the cycles of the
resulting permutation, for $n = 2, \ldots, 5$ and $k = 1, \ldots, 8$.

**Theorem 6 (the monodromy determines the surface).** Let $B \subset \hat{\mathbb C}$ be finite. Connected $n$-sheeted coverings of $\hat{\mathbb C}\setminus B$, up to isomorphism, correspond to
transitive homomorphisms $\pi_1(\hat{\mathbb C}\setminus B) \to S_n$ up to conjugation, and each extends uniquely to a compact Riemann surface with a branched covering of $\hat{\mathbb C}$.

*Sketch.* The covering-space classification (subgroups of index $n$ up to conjugacy, or transitive actions on $n$ points) gives the first part; the covering inherits
charts from $\hat{\mathbb C}$ by composing with the projection. Over a small punctured disc round $b \in B$, each connected component of the preimage is a finite connected
covering of a punctured disc, hence isomorphic to $\{0 < |\zeta| < r^{1/e}\} \to \{0 < |z| < r\}$, $\zeta \mapsto \zeta^e$, where $e$ is the length of the cycle of the local monodromy.
Fill in $\zeta = 0$. $\square$

This is why the scene only needs to know how a loop round each branch point permutes the sheets: for $\sqrt{z^2 - 1}$, both local monodromies are the
transposition, and the loop round both is their product, the identity, so $\infty$ is unbranched. *Riemann's existence theorem* goes further: every compact
Riemann surface arises this way, and is an algebraic curve.

**Theorem 7 (uniformisation, stated).** A simply connected Riemann surface is biholomorphic to exactly one of $\hat{\mathbb C}$, $\mathbb C$, $\mathbb D$.

*Sketch of the consequences.* The three are distinct: $\hat{\mathbb C}$ is compact, and a holomorphic map $\mathbb C \to \mathbb D$ is constant by Liouville. Their automorphism groups are
Möbius maps: $\mathrm{PSL}_2(\mathbb C)$, $\{az + b\}$ and $\mathrm{PSU}(1, 1) \cong \mathrm{PSL}_2(\mathbb R)$ (the last via the Cayley map $z \mapsto \frac{z - i}{z + i}$ from the upper half plane). Every
Riemann surface $X$ has a universal cover $\tilde X$ with $\pi_1(X)$ acting by deck transformations, which are biholomorphic and fixed-point free, and $X = \tilde X/\pi_1(X)$.

- Every Möbius map has a fixed point in $\hat{\mathbb C}$, so if $\tilde X = \hat{\mathbb C}$ then $\pi_1(X) = 1$ and $X = \hat{\mathbb C}$.
- A fixed-point-free map $az + b$ has $a = 1$: a translation. A discrete group of translations is $0$, $\mathbb Z\omega$ or a lattice, giving $\mathbb C$, $\mathbb C/\mathbb Z\omega \cong \mathbb C^*$ (via $\exp(2\pi iz/\omega)$), or a torus.
- All other surfaces are $\mathbb D/\Gamma$: every compact surface of genus $\ge 2$, the plane minus two points, every proper simply connected domain (this is the
  Riemann mapping theorem), and every annulus.

The proof of Theorem 7 constructs a harmonic function with a prescribed singularity (Green's function, or a solution of a Dirichlet problem) and uses it
as the real part of the uniformising map. Donaldson ch. 10 gives a complete account.

**Corollary 8 (tori and cubics).** Every compact Riemann surface of genus 1 is $\mathbb C/\Lambda$ for a lattice $\Lambda$. The Weierstrass function
$\wp(u) = \frac1{u^2} + \sum_{\omega\in\Lambda\setminus0}\left(\frac1{(u - \omega)^2} - \frac1{\omega^2}\right)$ is $\Lambda$-periodic, meromorphic with double poles at $\Lambda$, and satisfies
$(\wp')^2 = 4\wp^3 - g_2\wp - g_3$ with $g_2 = 60\sum'\omega^{-4}$, $g_3 = 140\sum'\omega^{-6}$; so $u \mapsto (\wp(u), \wp'(u))$ maps $\mathbb C/\Lambda$ to the cubic curve.

*Sketch.* The difference $(\wp')^2 - 4\wp^3 + g_2\wp + g_3$ is $\Lambda$-periodic and, by expanding the Laurent series at 0, holomorphic there and vanishing at $u = 0$.
A holomorphic function on the compact torus is constant (maximum principle), so it is 0. $\square$

### Going deeper: Riemann–Roch and moduli

The vector space of holomorphic 1-forms on a compact Riemann surface has dimension $g$, and *Riemann–Roch* says that the space of meromorphic
functions with poles bounded by a divisor $D$ has dimension $\deg D - g + 1 + \dim(\text{forms vanishing on } D)$. From it: every genus-0 surface is $\hat{\mathbb C}$,
every genus-1 surface is a cubic, every surface of genus $g \ge 2$ embeds in projective space by its tri-canonical forms. The Riemann surfaces of genus $g$ form
a space of complex dimension $3g - 3$ (for $g \ge 2$), Riemann's "moduli" count; for $g = 1$ it is the $j$-line, $\mathbb H/\mathrm{SL}_2(\mathbb Z)$, which is where the
reduced forms of <a href="/math/number-theory/algebraic-number-theory/">algebraic number theory</a> live.

## 8. Pitfalls

- **Branch cuts are not part of the surface.** Different cuts give the same surface. A "discontinuity across the cut" is an artefact of drawing a surface on one sheet of paper.
- **Check $\infty$.** Whether $\infty$ is a branch point depends on the total monodromy of a large loop. $\sqrt{z^2 - 1}$: no; $\sqrt{z(z - 1)(z - 2)}$: yes. Forgetting it gives the wrong genus.
- **Ramification index vs number of preimages.** Over a branch point there may be several points with different $e_p$; Riemann–Hurwitz sums $e_p - 1$ over points of $X$, not of $Y$.
- **Singular curves.** $w^2 = z^2(z - 1)$ is singular at the origin, and its Riemann surface is its *normalisation*, of lower genus than the formula for smooth curves suggests. Repeated roots must be cleared first.
- **Topology is not complex structure.** All tori are homeomorphic, but $\mathbb C/(\mathbb Z + \tau\mathbb Z)$ and $\mathbb C/(\mathbb Z + \tau'\mathbb Z)$ are biholomorphic only when $\tau' = \frac{a\tau + b}{c\tau + d}$ with $\begin{pmatrix}a&b\\c&d\end{pmatrix} \in \mathrm{SL}_2(\mathbb Z)$.
- **Riemann–Hurwitz needs compact surfaces and finite degree.** $\log z$ has infinitely many sheets and its surface, $\mathbb C$, is not compact, so the formula says nothing about it.

## 9. Simulation

[`sims/riemann.py`](sims/riemann.py) continues $\sqrt z$, $\sqrt[3]z$, $\sqrt{z^2 - 1}$ and $\log z$ numerically round loops and checks the monodromy (sign flip, multiplication by $\omega$, a flip
round $+1$ but none round both points, $+2\pi i$); for $w^n = (z - a_1)\cdots(z - a_k)$ it computes the permutation of sheets round a large circle and checks that the
number of points over $\infty$ is $\gcd(n, k)$ for $n \le 5$, $k \le 8$; checks the hyperelliptic and Fermat genus formulas from Riemann–Hurwitz and the exercise genera;
sums the Weierstrass $\wp$ and $\wp'$ over the square lattice and checks $(\wp')^2 = 4\wp^3 - g_2\wp$ with $g_3 = 0$; and checks the Cayley map and the periodicity of $\exp$.

## 12. Connections

- ← <Ref to="math/complex/analytic-continuation">Analytic continuation</Ref>: continuation along paths, monodromy; the Riemann surface is the domain where continuation is single valued.
- ← <Ref to="math/topology/fundamental-group">The fundamental group</Ref>: coverings, lifting, deck groups, the universal cover.
- ← <Ref to="math/complex/conformal-maps">Conformal maps</Ref>: Möbius maps and the Riemann mapping theorem, the simply connected planar case of uniformisation.
- → <Ref to="math/number-theory/elliptic-curves">Elliptic curves</Ref>: over $\mathbb C$, a cubic curve is a torus $\mathbb C/\Lambda$ and the group law is addition.
- ↔ <Ref to="math/topology/cohomology">Cohomology</Ref>: $H^1$ of a genus-$g$ surface has rank $2g$; the cup product pairing is the intersection of loops.
- → <Ref to="math/geometry/algebraic-geometry">Algebraic geometry</Ref>: compact Riemann surfaces are exactly the smooth complex projective curves.

### Further reading

- Needham, *Visual Complex Analysis*, ch. 2 §IV: branch points and Riemann surfaces drawn.
- Forster, *Lectures on Riemann Surfaces*, §1–4 and §17: coverings, continuation and Riemann–Hurwitz.
- Donaldson, *Riemann Surfaces*: a modern short course, including a proof of uniformisation.
- Stein and Shakarchi, *Complex Analysis*, ch. 9: elliptic functions and the Weierstrass $\wp$.
