# The fundamental group and covering spaces

The tour built loops as words, unwound the circle onto a helix, drew three theorems from $\pi_1(S^1) \cong \mathbb Z$, and met
covering spaces as subgroups. This text proves the group laws, base-point and homotopy invariance, the path and
homotopy lifting lemmas, $\pi_1(S^1) \cong \mathbb Z$ and its corollaries (no retraction, Brouwer in the plane, the fundamental
theorem of algebra, Borsuk–Ulam in dimension 2), products, the van Kampen theorem and free groups, and the lifting criterion
and classification of covering spaces.

Notation: $I = [0, 1]$. Spaces are topological spaces, maps are continuous. A *path* is a map $\gamma: I \to X$; it is a *loop at
$x_0$* if $\gamma(0) = \gamma(1) = x_0$. We use path-connectedness and the Lebesgue number lemma from
<Ref to="math/topology/compactness-and-connectedness">Compactness and connectedness</Ref>, and groups, homomorphisms, free groups
and group actions from <Ref to="math/algebra/groups">Groups</Ref>.

## 1. Hook: telling shapes apart

Is a torus homeomorphic to a sphere? Is the plane minus a point homeomorphic to the plane? Intuition says no, but a proof
must rule out *every* continuous bijection with continuous inverse, and there are uncountably many candidates. The way
out is an *invariant*: something computed from a space that homeomorphic spaces share. Counting connected components is
the simplest. The fundamental group is the first invariant that sees holes: it is trivial for the plane and the sphere,
$\mathbb Z$ for the punctured plane and the circle, $\mathbb Z^2$ for the torus, and a non-commutative free group for a plane
with two punctures.

It also proves theorems that seem to have nothing to do with loops. Every continuous self-map of a disc has a fixed point;
every polynomial has a complex root; at any moment some pair of antipodal points on Earth has the same temperature and
pressure (in dimension 2 this is about $\pi_1$ of the circle).

## 2. Intuition: what can and can't be shrunk

Think of a loop as a rubber band pinned at one point. In the plane any band can be pulled in to the pin. Round a nail
it cannot, and two bands that go round the nail different numbers of times cannot be deformed into each other. So the
classes of loops in the punctured plane are labelled by integers, and doing one loop then another adds the labels: that
is the group $\mathbb Z$.

Proving that a loop *cannot* be shrunk needs a tool. The tool is unwinding. Lay the real line above the circle as a helix;
a point walking round the circle can be followed by a point on the helix directly above it, and because the helix is a
local copy of the circle there is no choice about how to follow. Going once round the circle lifts you one level up the
helix. A deformation of the loop deforms the lifted path, but the end point is stuck on the integers, and a continuously
moving integer doesn't move. So the number of turns is invariant.

The helix is a *covering space*, and the same unwinding works for any space with a covering. That is also how the
picture-hanging string is proved stuck: find a covering in which the commutator loop lifts to a path that does not close.

## 3. Definition

**Definition 1 (homotopy).** Maps $f, g: X \to Y$ are *homotopic*, $f \simeq g$, if there is a map $H: X\times I \to Y$ with $H(x, 0) = f(x)$
and $H(x, 1) = g(x)$. Paths $\gamma_0, \gamma_1$ with the same end points are *homotopic rel end points*, $\gamma_0 \simeq \gamma_1$, if moreover
$H(0, s)$ and $H(1, s)$ are constant in $s$.

**Definition 2 (homotopy equivalence).** $f: X \to Y$ is a *homotopy equivalence* if there is $g: Y \to X$ with $g\circ f \simeq \mathrm{id}_X$ and
$f\circ g \simeq \mathrm{id}_Y$. A space homotopy equivalent to a point is *contractible*.

**Definition 3 (product of paths).** If $\alpha(1) = \beta(0)$, then $\alpha\cdot\beta(t) = \alpha(2t)$ for $t \le \frac12$ and $\beta(2t - 1)$ for $t \ge \frac12$. The
*reverse* is $\bar\alpha(t) = \alpha(1 - t)$, and $c_x$ is the constant path at $x$.

**Definition 4 (fundamental group).** $\pi_1(X, x_0)$ is the set of homotopy classes rel end points of loops at $x_0$, with
$[\alpha][\beta] = [\alpha\cdot\beta]$. $X$ is *simply connected* if it is path-connected and $\pi_1(X, x_0)$ is trivial. A map $f: (X, x_0) \to (Y, y_0)$
induces $f_*[\alpha] = [f\circ\alpha]$.

**Definition 5 (covering).** A map $p: \tilde X \to X$ is a *covering* if every $x \in X$ has an open neighbourhood $U$ that is *evenly covered*:
$p^{-1}(U)$ is a disjoint union of open sets, each mapped homeomorphically onto $U$ by $p$. A *lift* of $f: Y \to X$ is $\tilde f: Y \to \tilde X$
with $p\circ\tilde f = f$. A *deck transformation* is a homeomorphism $\phi$ of $\tilde X$ with $p\circ\phi = p$.

## 4. Worked examples

### (a) Convex sets and star-shaped sets are simply connected

If $X \subseteq \mathbb R^n$ is star-shaped about $x_0$, then $H(t, s) = (1 - s)\gamma(t) + sx_0$ shrinks any loop at $x_0$ within $X$, keeping the base
point fixed. So $\pi_1(X, x_0) = 0$. The same formula shows $X$ is contractible.

### (b) The punctured plane and the circle

$r(x) = x/|x|$ from $\mathbb R^2\setminus\{0\}$ to $S^1$ and the inclusion $i: S^1 \to \mathbb R^2\setminus\{0\}$ have $r\circ i = \mathrm{id}$ and
$i\circ r \simeq \mathrm{id}$ via $H(x, s) = (1 - s)x + sx/|x|$, which never passes through 0. So they are homotopy equivalent and have the same
$\pi_1$, namely $\mathbb Z$ (Theorem 5). The isomorphism is the winding number, $\frac1{2\pi i}\oint\frac{dz}z$ for smooth loops.

### (c) The torus

$T^2 = S^1\times S^1$, so by Theorem 7 $\pi_1(T^2) \cong \mathbb Z^2$, generated by the meridian $a$ and the longitude $b$. That they commute,
$aba^{-1}b^{-1} \simeq c$, can be seen in the square model: going round the boundary of the square $[0,1]^2$ is $aba^{-1}b^{-1}$, and the
square is contractible.

### (d) The degree of $z \mapsto z^n$ and of polynomials

The loop $\omega_n(t) = e^{2\pi int}$ lifts to $\tilde\omega_n(t) = nt$, ending at $n$: degree $n$. For $p(z) = z^3 - 2z + 5$ (roots
$-2.095$ and $1.047 \pm 1.136i$, moduli $2.09$ and $1.55$), the loop $p(Re^{2\pi it})$ has degree 0 for $R < 1.55$, 2 for $1.55 < R < 2.09$
and 3 for $R > 2.09$: the degree counts the roots inside, and changes only when the loop passes through 0.

### (e) The commutator is not trivial in $F_2$

Send $a \mapsto (1\,2)$ and $b \mapsto (2\,3)$ in $S_3$. This defines a homomorphism $F_2 \to S_3$ (free groups map anywhere), and the
commutator maps to $(1\,2)(2\,3)(1\,2)(2\,3)$, a 3-cycle. So $aba^{-1}b^{-1} \ne e$ in $F_2$, even though both exponent sums are 0. The
action of $F_2$ on $\{1, 2, 3\}$ is a 3-sheeted covering of the figure-eight, and the commutator loop lifts to a path from sheet 1 to sheet 2.

## 5. Faded example

Compute $\pi_1$ of the solid torus $D^2\times S^1$ and decide whether the boundary torus is a retract of it.

1. $D^2$ is contractible, so $D^2\times S^1 \simeq S^1$ and $\pi_1 \cong \mathbb Z$, generated by the core circle.
2. The inclusion $i: T^2 = S^1\times S^1 \to D^2\times S^1$ induces $\mathbb Z^2 \to \mathbb Z$, $(m, n) \mapsto n$: the meridian $\partial D^2\times\{\ast\}$ becomes trivial.
3. A retraction $r$ would have $r\circ i = \mathrm{id}$, so $r_*\circ i_* = \mathrm{id}$ on $\mathbb Z^2$; but $i_*$ is not injective, so it cannot be.

Now you: is the circle $\{0\}\times S^1$, the core, a retract of the solid torus? *(Answer: yes, $r(x, \theta) = (0, \theta)$. $\pi_1$ gives an obstruction only when
$i_*$ fails to be injective; here $i_*$ is an isomorphism.)*

## 6. Quick checks

1. Why does $\pi_1$ not depend on the base point in a path-connected space? *(A path $h$ from $x_0$ to $x_1$ gives the isomorphism $[\gamma] \mapsto [\bar h\cdot\gamma\cdot h]$.)*
2. What is $\pi_1(S^1\times\mathbb R)$? Of $\mathbb R^3$ minus a line? *(Both $\mathbb Z$: the first deformation retracts to $S^1$; the second to a circle round the line.)*
3. How many connected double covers has the figure-eight? *(Index-2 subgroups of $F_2$ are kernels of surjections $F_2 \to \mathbb Z/2$, of which there are $2^2 - 1 = 3$.)*
4. Is $\pi_1(S^2)$ trivial because every loop misses a point? *(Essentially: a loop can be homotoped to miss a point, and $S^2$ minus a point is $\mathbb R^2$. The homotopy is needed because space-filling loops exist.)*

## 7. Theory

**Theorem 1 ($\pi_1$ is a group).** Homotopy rel end points is an equivalence relation compatible with products, and
(i) $(\alpha\cdot\beta)\cdot\gamma \simeq \alpha\cdot(\beta\cdot\gamma)$; (ii) $c_{x}\cdot\alpha \simeq \alpha \simeq \alpha\cdot c_{y}$; (iii) $\alpha\cdot\bar\alpha \simeq c_x$. Hence $\pi_1(X, x_0)$ is a group.

*Proof.* Equivalence: reverse a homotopy in $s$; glue two in $s$. Compatibility: if $F: \alpha_0 \simeq \alpha_1$ and $G: \beta_0 \simeq \beta_1$, run $F$ and $G$ side by side. (i), (ii):
each side is a *reparametrisation* $\gamma\circ\phi$ of the other with $\phi: I \to I$ fixing 0 and 1, and $\gamma\circ((1-s)\phi + s\,\mathrm{id})$ is a homotopy. (iii):
$H(t, s) = \alpha(2t(1 - s))$ for $t \le \frac12$ and $\alpha((2 - 2t)(1 - s))$ for $t \ge \frac12$ goes from $\alpha\cdot\bar\alpha$ to $c_x$: travel only part way out and back. $\square$

**Theorem 2 (functoriality, base points).** $f_*$ is a homomorphism, $(g\circ f)_* = g_*f_*$ and $\mathrm{id}_* = \mathrm{id}$. A path $h$ from $x_0$ to $x_1$ gives an
isomorphism $\beta_h[\gamma] = [\bar h\cdot\gamma\cdot h]$ from $\pi_1(X, x_0)$ to $\pi_1(X, x_1)$. If $f \simeq g$ via $H$, then $g_* = \beta_h\circ f_*$ with $h(s) = H(x_0, s)$.
Hence a homotopy equivalence induces isomorphisms on $\pi_1$.

*Proof.* The first part is $f\circ(\alpha\cdot\beta) = (f\circ\alpha)\cdot(f\circ\beta)$. $\beta_h$ is a homomorphism by Theorem 1 with inverse $\beta_{\bar h}$. For the homotopy
statement, the square $I\times I \to Y$, $(t, s) \mapsto H(\gamma(t), s)$, shows $f\circ\gamma \simeq h\cdot(g\circ\gamma)\cdot\bar h$ (go up the left side, along the top,
down the right side). If $gf \simeq \mathrm{id}$ and $fg \simeq \mathrm{id}$, then $g_*f_*$ and $f_*g_*$ are isomorphisms, so $f_*$ is injective and surjective. $\square$

**Lemma 3 (lifting).** Let $p: \tilde X \to X$ be a covering and $p(\tilde x_0) = x_0$.
(i) *Path lifting:* every path $\gamma$ in $X$ starting at $x_0$ has a unique lift $\tilde\gamma$ starting at $\tilde x_0$.
(ii) *Homotopy lifting:* every homotopy $H: I\times I \to X$ with $H(0, 0) = x_0$ has a unique lift $\tilde H$ with $\tilde H(0, 0) = \tilde x_0$. If $H$ is a homotopy rel end points,
so is $\tilde H$.

*Proof.* (i) The evenly covered sets cover $X$, so their preimages under $\gamma$ cover the compact $I$; by the Lebesgue number lemma there is a partition
$0 = t_0 < \cdots < t_m = 1$ with each $\gamma([t_{k}, t_{k+1}])$ in an evenly covered $U_k$. Having lifted up to $t_k$, let $V_k$ be the sheet over $U_k$ containing
$\tilde\gamma(t_k)$ and set $\tilde\gamma = (p|_{V_k})^{-1}\circ\gamma$ on $[t_k, t_{k+1}]$. Uniqueness: the set of $t$ where two lifts agree is open and closed (near such a $t$ both lie in one
sheet, on which $p$ is injective; near a $t$ where they differ they lie in disjoint sheets), it contains 0, and $I$ is connected. (ii) The same with a grid of small squares, lifting square
by square, left to right and bottom to top; uniqueness from (i) applied to each horizontal and vertical segment. The sides $\tilde H(0, s)$, $\tilde H(1, s)$ are
lifts of constant paths, hence constant. $\square$

**Corollary 4.** If $\gamma_0 \simeq \gamma_1$ rel end points, their lifts from the same point end at the same point. $p_*: \pi_1(\tilde X, \tilde x_0) \to \pi_1(X, x_0)$ is injective,
and a loop $\gamma$ at $x_0$ lifts to a *loop* at $\tilde x_0$ iff $[\gamma] \in p_*\pi_1(\tilde X, \tilde x_0)$.

*Proof.* The first part is Lemma 3(ii) on the end-point side. Injectivity: if $p\circ\tilde\gamma \simeq c_{x_0}$, lift the homotopy; it ends at the lift of $c_{x_0}$, the
constant, so $\tilde\gamma \simeq c$. The last part: if $\gamma \simeq p\circ\tilde\delta$ with $\tilde\delta$ a loop, the lifts of $\gamma$ and $p\circ\tilde\delta$ end at the same point. $\square$

**Theorem 5 ($\pi_1(S^1) \cong \mathbb Z$).** For the covering $p: \mathbb R \to S^1$, $p(s) = e^{2\pi is}$, define $\deg[\gamma] = \tilde\gamma(1)$, where $\tilde\gamma$ lifts $\gamma$ from $0$.
Then $\deg: \pi_1(S^1, 1) \to \mathbb Z$ is an isomorphism, with $\deg[\omega_n] = n$ for $\omega_n(t) = e^{2\pi int}$.

*Proof.* $p$ is a covering: an arc of $S^1$ shorter than the whole circle has preimage a disjoint union of translated intervals. $\tilde\gamma(1) \in p^{-1}(1) = \mathbb Z$, and it is
well defined on classes by Corollary 4. Homomorphism: if $\tilde\alpha$ ends at $m$, then $\tilde\beta + m$ lifts $\beta$ from $m$, and $\tilde\alpha\cdot(\tilde\beta + m)$ lifts $\alpha\cdot\beta$
and ends at $m + n$. Surjective: $\deg\omega_n = n$. Injective: if $\tilde\gamma(1) = 0$, then $\tilde\gamma$ is a loop in the contractible $\mathbb R$, so $\tilde\gamma \simeq c_0$
and $\gamma = p\circ\tilde\gamma \simeq c_1$. $\square$

**Corollary 6.** (i) *No retraction:* there is no map $r: D^2 \to S^1$ with $r|_{S^1} = \mathrm{id}$.
(ii) *Brouwer:* every map $f: D^2 \to D^2$ has a fixed point.
(iii) *Fundamental theorem of algebra:* every nonconstant complex polynomial has a root.
(iv) *Borsuk–Ulam ($n = 2$):* every map $g: S^2 \to \mathbb R^2$ has $g(x) = g(-x)$ for some $x$.

*Proof.* (i) $r\circ i = \mathrm{id}_{S^1}$ would give $r_*i_* = \mathrm{id}$ on $\mathbb Z$, but $i_*$ factors through $\pi_1(D^2) = 0$. (ii) If $f(x) \ne x$ everywhere, let $r(x)$ be where the
ray from $f(x)$ through $x$ leaves the disc; $r$ is continuous (solve a quadratic) and is a retraction. (iii) Let $p(z) = z^n + \cdots + a_0$ with no roots, and $R > 1 + \sum|a_k|$.
The loops $\gamma_s(t) = p(sRe^{2\pi it})/|p(sRe^{2\pi it})|$ in $S^1$, $s \in I$, are a homotopy from a constant loop to $\gamma_1$. And
$q_u(z) = z^n + u(a_{n-1}z^{n-1} + \cdots + a_0)$ has no zeros on $|z| = R$ for $u \in I$ (as $|z^n| > |\ldots|$ there), so $\gamma_1 \simeq \omega_n$. So $n = 0$.
(iv) If not, $h(x) = \frac{g(x) - g(-x)}{|g(x) - g(-x)|}$ maps $S^2 \to S^1$ with $h(-x) = -h(x)$. Restricted to the equator this is an odd map $S^1 \to S^1$, which
has odd degree (its lift satisfies $\tilde h(t + \frac12) = \tilde h(t) + \frac k2$ with $k$ odd, so $\tilde h(1) - \tilde h(0) = k$). But the equator bounds the upper
hemisphere, a disc, so $h$ restricted to it is null-homotopic, degree 0. Contradiction. $\square$

**Theorem 7 (products).** $\pi_1(X\times Y, (x_0, y_0)) \cong \pi_1(X, x_0)\times\pi_1(Y, y_0)$ via the projections. So $\pi_1(T^n) \cong \mathbb Z^n$.

*Proof.* A loop in $X\times Y$ is a pair of loops, and a homotopy is a pair of homotopies. $\square$

**Theorem 8 (van Kampen, special case).** If $X = U\cup V$ with $U, V$ open and path-connected, $U\cap V$ path-connected and simply connected, and
$x_0 \in U\cap V$, then $\pi_1(X) \cong \pi_1(U) * \pi_1(V)$, the free product. If $U\cap V$ is merely path-connected, $\pi_1(X)$ is the free product amalgamated
over the image of $\pi_1(U\cap V)$. Consequently a wedge of $n$ circles has $\pi_1 = F_n$, free on $n$ generators, and $S^n$ is simply connected for $n \ge 2$.

*Proof sketch.* Surjectivity: by the Lebesgue number lemma, any loop is a product of paths each in $U$ or in $V$; connect their end points to $x_0$ inside
$U\cap V$ to make each a loop in $U$ or $V$. Injectivity: a null-homotopy is cut by a fine grid into squares each mapped into $U$ or $V$, and reading it
square by square shows the word is trivial in the free product, using that relations from $U\cap V$ are trivial. For $S^n$, $n \ge 2$, take $U, V$ the
complements of the poles: each is $\cong \mathbb R^n$ and $U\cap V \simeq S^{n-1}$ is path-connected, so $\pi_1(S^n)$ is generated by trivial groups. For the
wedge of circles, thicken each circle a little and induct. Full proof: Hatcher, Theorem 1.20. $\square$

Van Kampen gives $\pi_1$ of the plane minus two points ($\simeq$ figure-eight) as $F_2$, as the tour claimed, and of the closed orientable surface of genus $g$
as $\langle a_1, b_1, \ldots, a_g, b_g \mid [a_1, b_1]\cdots[a_g, b_g]\rangle$: one disc glued along the commutator word kills exactly that relation.

**Theorem 9 (lifting criterion and classification of coverings).** Let $p: (\tilde X, \tilde x_0) \to (X, x_0)$ be a covering and $Y$ path-connected and locally
path-connected. A map $f: (Y, y_0) \to (X, x_0)$ lifts to $(\tilde X, \tilde x_0)$ iff $f_*\pi_1(Y) \subseteq p_*\pi_1(\tilde X)$, and the lift is unique. If $X$ is path-connected,
locally path-connected and semilocally simply connected, then:
(i) $X$ has a simply connected covering $\tilde X$, the *universal cover*, and its deck group is $\cong \pi_1(X)$, acting freely with quotient $X$;
(ii) connected coverings of $X$ up to isomorphism correspond to conjugacy classes of subgroups $H \le \pi_1(X)$, the covering $\tilde X/H$ having
$[\pi_1(X) : H]$ sheets;
(iii) the covering is *normal* (deck group transitive on fibres) iff $H$ is normal, and then the deck group is $\pi_1(X)/H$.

*Proof sketch.* Lifting: define $\tilde f(y) = $ the end of the lift of $f\circ\eta$ for a path $\eta$ from $y_0$ to $y$; the hypothesis makes it independent of $\eta$
(Corollary 4), and local path-connectedness gives continuity. Universal cover: points are homotopy classes of paths from $x_0$, topologised so that small
changes of the end point are small; semilocal simple connectivity makes this a covering, and it is simply connected by Corollary 4. Then $\tilde X/H$ for
each subgroup, and the lifting criterion shows two coverings are isomorphic iff their subgroups are conjugate. Full proofs: Hatcher, §1.3. $\square$

Examples: $\mathbb R \to S^1$ is universal with deck group $\mathbb Z$ (translations); $\mathbb R^2 \to T^2$ with deck group $\mathbb Z^2$; $S^2 \to \mathbb RP^2$ with deck group $\{\pm1\}$, so
$\pi_1(\mathbb RP^2) = \mathbb Z/2$; $z \mapsto z^n$ on $S^1$ corresponds to $n\mathbb Z$. For the figure-eight, a connected $n$-sheeted covering is the same as a
transitive action of $F_2$ on $\{1, \ldots, n\}$ (where each letter moves each sheet), i.e. a pair of permutations generating a transitive group, up to
relabelling. Counting them gives 1, 3, 13, 71, 461 subgroups of index $1, \ldots, 5$, matching Hall's formula $a_n = n\cdot n! - \sum_{k<n}(n - k)!\,a_k$.

### Going deeper: from $\pi_1$ to homology and higher homotopy

$\pi_1$ is hard to compute in general (deciding whether a finitely presented group is trivial is undecidable) and blind to holes of higher dimension:
$\pi_1(S^2) = 0$. Two remedies. *Homology* replaces loops by cycles that may be added freely; $H_1(X) \cong \pi_1(X)^{ab}$, the abelianisation, so it keeps the
winding numbers and forgets the commutator; in return it is computable by linear algebra and has versions $H_n$ in every dimension. See
<Ref to="math/topology/simplicial-homology">Simplicial homology</Ref>. *Higher homotopy groups* $\pi_n$ use maps of spheres; they are abelian for
$n \ge 2$ and fiendishly hard ($\pi_3(S^2) = \mathbb Z$, the Hopf fibration). Covering spaces also explain Brouwer in all dimensions only after
homology: see <Ref to="math/topology/fixed-point-theorems">Fixed point theorems</Ref>.

## 8. Pitfalls

- **Rel end points.** Without fixing the ends, every path is homotopic to a constant (shrink along itself). Loops must keep the base point fixed during the homotopy.
- **Free versus based loops.** Free homotopy classes of loops correspond to *conjugacy classes* in $\pi_1$: $ab$ and $ba$ are freely homotopic but different elements.
- **Winding numbers are not $\pi_1$.** In the plane minus two points they detect only the abelianisation; the commutator has zero winding numbers and is not trivial.
- **Homotopy equivalent is not homeomorphic.** The disc and the point have the same $\pi_1$ but are not homeomorphic. $\pi_1$ distinguishes; it does not identify.
- **Path-connectedness matters.** $\pi_1(X, x_0)$ only sees the path component of $x_0$.
- **Coverings need even covering**, not just local homeomorphism: $(0, 2) \to S^1$, $s \mapsto e^{2\pi is}$, is a local homeomorphism and surjective but not a covering, and path lifting fails.

## 9. Simulation

[`sims/fundamental_group.py`](sims/fundamental_group.py) lifts the loops $\theta(t) = 2\pi nt + w\sin6\pi t$ through $s \mapsto e^{2\pi is}$ using only points on the circle and
confirms the end point is $n$ for every wobble; computes the degree of $p(Re^{it})$ for $p = z^3 - 2z + 5$ and the radii where it jumps; reduces words in $F_2$
and counts reduced words ($4\cdot3^{n-1}$); maps $F_2 \to S_3$ to show the commutator is nontrivial and lifts it to the 3-sheeted cover; counts subgroups of
index $\le 4$ in $F_2$ by enumerating transitive pairs of permutations, against Hall's formula; checks which loops lift to closed loops through $z \mapsto z^n$; and
finds the fixed point of a self-map of the disc.

## 12. Connections

- ← <Ref to="math/topology/compactness-and-connectedness">Compactness and connectedness</Ref>: path-connectedness, and the Lebesgue number lemma behind every lifting proof.
- ← <Ref to="math/algebra/groups">Groups</Ref>: free groups, homomorphisms, subgroups and index, actions on fibres.
- ↔ <Ref to="math/complex/cauchy-integral-theorem">Cauchy's theorem</Ref>: homotopic loops give equal integrals of holomorphic functions; the winding number is the degree.
- → <Ref to="math/topology/simplicial-homology">Simplicial homology</Ref>: $H_1 = \pi_1^{ab}$, and invariants in every dimension.
- → <Ref to="math/topology/fixed-point-theorems">Fixed point theorems</Ref>: Brouwer, Lefschetz, and their uses in economics and games.
- → <a href="/math/algebra/group-actions/">Group actions</a>: deck groups act freely on covering spaces; orbit spaces of free actions are covered by the original space.

### Further reading

- Munkres, *Topology*, ch. 9 and 11: a careful first account, including Brouwer, the fundamental theorem of algebra and van Kampen.
- Hatcher, *Algebraic Topology*, ch. 1 (free online): the fundamental group, van Kampen, and the classification of covering spaces.
- Armstrong, *Basic Topology*, ch. 5 and 10: surfaces and their groups.
- Massey, *Algebraic Topology: An Introduction*: the slow, surface-centred route.
