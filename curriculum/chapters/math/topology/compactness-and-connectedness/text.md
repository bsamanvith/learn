# Compactness and connectedness

The tour covered intervals with open sets and watched functions reach, or fail to reach, their
extreme values. This text proves the basic theorems about compact and connected spaces: closed
subsets and continuous images, Heine–Borel, the tube lemma and finite products, the equivalence
with sequential compactness in metric spaces, the Lebesgue number lemma and uniform continuity;
then connectedness of intervals, the intermediate value theorem, and the difference between
connected and path-connected. It ends with Tychonoff's theorem.

Notation: $X, Y$ are topological spaces. An *open cover* of $A \subseteq X$ is a family
$\{U_\alpha\}$ of open sets with $A \subseteq \bigcup_\alpha U_\alpha$; a *subcover* is a subfamily that
still covers. We use open and closed sets, continuity, subspaces, products and the Hausdorff
property from <Ref to="math/topology/point-set-topology">Topological spaces</Ref>.

## 1. Hook: properties of the domain

Two theorems of first-year calculus look like facts about functions:

- **Extreme value theorem.** A continuous $f: [a, b] \to \mathbb R$ attains a maximum and a minimum.
- **Intermediate value theorem.** A continuous $f: [a, b] \to \mathbb R$ takes every value between $f(a)$ and $f(b)$.

Change the domain and both fail. On $(0, 1]$, $f(x) = 1/x$ is unbounded and $f(x) = x$ has no
minimum. On $[0, 1] \cup [2, 3]$, $f(x) = x$ never takes the value $1.5$ although $f(0) < 1.5 < f(3)$.
So the theorems are really about two properties of $[a, b]$: it is **compact** and it is
**connected**. Defining these properties for arbitrary spaces makes the theorems true wherever
they hold, and explains why they fail where they fail.

## 2. Intuition: finitely many, and one piece

Compactness is a finiteness condition for infinite sets. If each point of $X$ has a neighbourhood
on which something is controlled (a function is bounded, a sequence has few terms, a cover is
fine), compactness says finitely many such neighbourhoods suffice, and then the control is
global. The definition through open covers is chosen because it is exactly what such proofs use.
In $\mathbb R^n$ it is equivalent to "closed and bounded", and in metric spaces to "every sequence
has a convergent subsequence".

Connectedness says a space can't be split into two parts that are both open, so no continuous
function can jump: a continuous function to $\{0, 1\}$ must be constant. Path-connectedness is the
more intuitive "any two points can be joined by a curve", and it is slightly stronger.

## 3. Definition

**Definition 1.** $X$ is *compact* if every open cover of $X$ has a finite subcover. A subset
$A \subseteq X$ is compact if it is compact in the subspace topology, equivalently if every cover of $A$
by open sets of $X$ has a finite subcover.

**Definition 2.** $X$ is *connected* if it is not the union of two disjoint nonempty open sets;
equivalently, the only subsets that are both open and closed are $\varnothing$ and $X$; equivalently,
every continuous map $X \to \{0, 1\}$ (discrete) is constant. $X$ is *path-connected* if for all
$x, y \in X$ there is a continuous $\gamma: [0, 1] \to X$ with $\gamma(0) = x$, $\gamma(1) = y$.

**Theorem 1.** (a) A closed subset of a compact space is compact. (b) A continuous image of a
compact space is compact. (c) A compact subset of a Hausdorff space is closed.

*Proof.* (a) If $C \subseteq X$ is closed and $\{U_\alpha\}$ covers $C$, then $\{U_\alpha\} \cup \{X \setminus C\}$
covers $X$; a finite subcover, minus $X \setminus C$, covers $C$.
(b) If $f: X \to Y$ is continuous and $\{V_\alpha\}$ covers $f(X)$, then $\{f^{-1}(V_\alpha)\}$ is an open
cover of $X$; finitely many cover $X$, and the corresponding $V_\alpha$ cover $f(X)$.
(c) Let $K$ be compact in Hausdorff $X$ and $x \notin K$. For each $k \in K$ choose disjoint open
$U_k \ni k$ and $V_k \ni x$. Finitely many $U_{k_1}, \ldots, U_{k_n}$ cover $K$; then
$V = V_{k_1} \cap \cdots \cap V_{k_n}$ is an open neighbourhood of $x$ missing $K$. So $X \setminus K$ is open. $\square$

**Corollary 2 (closed map lemma).** A continuous bijection from a compact space to a Hausdorff
space is a homeomorphism.

*Proof.* Closed sets of the domain are compact (Theorem 1a), their images compact (1b), hence closed
(1c). So the inverse is continuous. $\square$

This is why, for example, $[0, 1]/(0 \sim 1)$ is homeomorphic to the circle: $t \mapsto e^{2\pi it}$
induces a continuous bijection from a compact space onto the Hausdorff circle.

## 4. Worked examples

### (a) $[a, b]$ is compact

Let $\{U_\alpha\}$ be an open cover of $[a, b]$, and let $S$ be the set of $x \in [a, b]$ such that
$[a, x]$ is covered by finitely many $U_\alpha$. $a \in S$, so $s = \sup S$ exists, $s \le b$. Pick $U_\beta \ni s$
and $\varepsilon > 0$ with $(s - \varepsilon, s + \varepsilon) \subseteq U_\beta$. Some $x \in S$ has $x > s - \varepsilon$; add $U_\beta$ to its
finite family and $[a, \min(s + \varepsilon/2, b)]$ is finitely covered. So $s \in S$, and if $s < b$ this
contradicts $s = \sup S$. Hence $b \in S$. $\square$ (The completeness of $\mathbb R$, in the form "bounded sets
have suprema", is essential: in $\mathbb Q$, $[0, 2] \cap \mathbb Q$ is not compact.)

### (b) Covers that have no finite subcover

$(0, 1)$: the sets $U_k = (1/(k+1), 1)$ cover it, and any finitely many have a largest $k$ and miss
$(0, 1/(k+1)]$. $[0, \infty)$: the sets $(k - 1, k + 1)$ cover it, and any finitely many miss a
neighbourhood of infinity. $\{1/n : n \ge 1\}$: each point is isolated, and the cover by tiny
intervals around each point has no finite subcover. Adding the limit point 0 repairs it.

### (c) Heine–Borel

**Theorem 3 (tube lemma and finite products).** If $X$ is compact, $y \in Y$, and $N$ is an open
set of $X \times Y$ containing $X \times \{y\}$, then $N$ contains a tube $X \times W$ with $W \ni y$ open.
Consequently, a product of finitely many compact spaces is compact.

*Proof.* Each $(x, y)$ has a basic box $U_x \times W_x \subseteq N$. Finitely many $U_{x_i}$ cover $X$; take
$W = \bigcap W_{x_i}$. For the product $X \times Y$ with an open cover, for each $y$ cover the compact slice
$X \times \{y\}$ by finitely many members, whose union $N_y$ contains a tube $X \times W_y$; finitely many
$W_y$ cover $Y$, and the finitely many members attached to them cover $X \times Y$. $\square$

**Theorem 4 (Heine–Borel).** $K \subseteq \mathbb R^n$ is compact iff it is closed and bounded.

*Proof.* If bounded, $K$ lies in a cube $[-M, M]^n$, compact by (a) and Theorem 3; if also closed, it
is compact by Theorem 1a. Conversely compact implies closed (Theorem 1c, $\mathbb R^n$ is Hausdorff)
and bounded (the open balls $B(0, m)$ cover it, and finitely many do). $\square$

So spheres, closed balls, the torus in $\mathbb R^3$, the orthogonal group $O(n) \subseteq \mathbb R^{n^2}$
(closed, as the solution set of $A^TA = I$, and bounded, as every column is a unit vector) are compact.
$\mathbb R^n$, open balls and $GL_n(\mathbb R)$ are not.

### (d) Connected or not

$\mathbb Q$ is not connected: $\{q < \sqrt 2\}$ and $\{q > \sqrt 2\}$ are disjoint, open, nonempty and cover it.
$GL_n(\mathbb R)$ is not connected: $\det$ maps it continuously onto $\mathbb R \setminus \{0\}$, which is not.
$\mathbb R \setminus \{0\}$ is disconnected but $\mathbb R^2 \setminus \{0\}$ is path-connected, so $\mathbb R$ and
$\mathbb R^2$ are not homeomorphic (a homeomorphism would restrict to one between $\mathbb R \setminus \{p\}$ and
$\mathbb R^2 \setminus \{f(p)\}$).

## 5. Faded example

Show that every continuous $f: [0, 1] \to [0, 1]$ has a fixed point.

1. Let $g(x) = f(x) - x$, continuous on $[0, 1]$.
2. $g(0) = f(0) \ge 0$ and $g(1) = f(1) - 1 \le 0$.
3. Now you: finish with the intermediate value theorem. *(Answer: if $g(0) = 0$ or $g(1) = 0$ we are
   done; otherwise $g(0) > 0 > g(1)$, and since $[0, 1]$ is connected, $g$ takes the value 0 somewhere.
   This is the one-dimensional Brouwer fixed-point theorem.)*

## 6. Quick checks

1. Is the unit sphere $S^{n-1} \subseteq \mathbb R^n$ compact? Connected? *(Compact: closed and bounded.
   Connected for $n \ge 2$, as the image of the connected $\mathbb R^n \setminus \{0\}$ under $x \mapsto x/|x|$; $S^0 = \{\pm1\}$ is not.)*
2. Is every finite space compact? Every space with the indiscrete topology? *(Yes: finitely many open
   sets in total. Yes: the only nonempty open set is $X$.)*
3. A continuous bijection $\mathbb R \to \mathbb R$: must it be a homeomorphism? *(Yes, but not by the closed
   map lemma: a continuous injection of $\mathbb R$ is strictly monotone, and monotone maps onto intervals have
   continuous inverses.)*
4. Why does the map $[0, 2\pi) \to S^1$, $t \mapsto e^{it}$, not contradict the closed map lemma? *(It is a
   continuous bijection, but $[0, 2\pi)$ is not compact, and indeed it is not a homeomorphism.)*

## 7. Theory

### Compactness in metric spaces

**Definition 3.** A space is *sequentially compact* if every sequence has a convergent subsequence. A
metric space is *totally bounded* if for each $\varepsilon > 0$ it is a finite union of $\varepsilon$-balls.

**Theorem 5.** For a metric space $X$ the following are equivalent: (a) compact; (b) sequentially
compact; (c) complete and totally bounded.

*Proof of (a) ⇒ (b).* Let $(x_n)$ have no convergent subsequence. Then each $p \in X$ has a ball $B_p$
containing $x_n$ for only finitely many $n$ (otherwise one could pick a subsequence converging to $p$,
taking $x_{n_k} \in B(p, 1/k)$ with $n_k$ increasing). Finitely many $B_p$ cover $X$, so only finitely many
indices $n$ occur at all: impossible. The other implications are in Munkres §28 and §45. $\square$

In $\mathbb R^n$ this is the Bolzano–Weierstrass theorem: every bounded sequence has a convergent
subsequence. For example $\sin n$ is dense in $[-1, 1]$ ($\pi$ is irrational), and the sim finds
$n = 3783, 4493, 5203, \ldots$ with $|\sin n - 0.5| < 0.001$, the start of a subsequence converging to $0.5$.

**Theorem 6 (Lebesgue number lemma).** If $X$ is a compact metric space and $\{U_\alpha\}$ an open cover,
there is $\lambda > 0$ such that every subset of diameter $< \lambda$ lies in a single $U_\alpha$.

*Proof.* If not, for each $n$ there is a set $A_n$ of diameter $< 1/n$ in no single $U_\alpha$; pick $x_n \in A_n$.
A subsequence converges to some $p$ (Theorem 5), and $B(p, \varepsilon) \subseteq U_\beta$ for some $\beta$ and $\varepsilon$.
For $n$ large with $1/n < \varepsilon/2$ and $d(x_n, p) < \varepsilon/2$ along the subsequence, $A_n \subseteq B(p, \varepsilon) \subseteq U_\beta$:
contradiction. $\square$

**Theorem 7 (extreme values and uniform continuity).** Let $X$ be compact and $f: X \to \mathbb R$
continuous. Then $f$ is bounded and attains its supremum and infimum. If $X$ is a compact metric
space and $f: X \to Y$ is continuous into a metric space, $f$ is uniformly continuous.

*Proof.* $f(X)$ is compact in $\mathbb R$, hence closed and bounded, so it contains its supremum and
infimum. For uniform continuity, given $\varepsilon$, the sets $f^{-1}(B(y, \varepsilon/2))$ form an open cover;
let $\delta$ be a Lebesgue number. If $d(x, x') < \delta$, both lie in one $f^{-1}(B(y, \varepsilon/2))$, so
$d(f(x), f(x')) < \varepsilon$. $\square$

On $(0, 1]$, $1/x$ is continuous but not uniformly continuous: keeping $|1/x - 1/x_0| < 0.01$ near
$x_0 = 0.001$ needs $\delta \le 10^{-8}$, and no single $\delta$ works everywhere.

### Connectedness

**Theorem 8.** A subset of $\mathbb R$ is connected iff it is an interval (a set $I$ such that
$a < c < b$ with $a, b \in I$ implies $c \in I$).

*Proof.* If $I$ is not an interval, $a < c < b$ with $c \notin I$, and $I \cap (-\infty, c)$, $I \cap (c, \infty)$
disconnect it. Conversely, suppose an interval $I = A \cup B$ with $A, B$ disjoint, nonempty and open in
$I$; take $a \in A$, $b \in B$, say $a < b$, and let $s = \sup(A \cap [a, b])$. If $s \in A$, then $s < b$ and,
$A$ being open in $I \supseteq [a, b]$, slightly larger points lie in $A \cap [a, b]$: contradiction. If $s \in B$, then $s > a$
and, $B$ being open, an interval $(s - \varepsilon, s]$ lies in $B$, so $s - \varepsilon/2$ is an upper bound of $A \cap [a, b]$:
contradiction. $\square$

**Theorem 9.** (a) A continuous image of a connected space is connected. (b) **Intermediate
value theorem:** if $X$ is connected, $f: X \to \mathbb R$ is continuous, and $f(x) < c < f(y)$, then $f(z) = c$
for some $z$. (c) If $\{A_\alpha\}$ are connected subsets sharing a point, $\bigcup A_\alpha$ is connected. (d) If $A$
is connected and $A \subseteq B \subseteq \bar A$, then $B$ is connected. (e) Path-connected spaces are connected.

*Proof.* (a) If $f(X) = U \cup V$ disconnects the image, $f^{-1}(U) \cup f^{-1}(V)$ disconnects $X$.
(b) $f(X)$ is a connected subset of $\mathbb R$, so an interval, containing $f(x)$ and $f(y)$, hence $c$.
(c) A continuous $g: \bigcup A_\alpha \to \{0, 1\}$ is constant on each $A_\alpha$, equal to its value at the
common point. (d) A continuous $g: B \to \{0, 1\}$ is constant on $A$, say 0; $g^{-1}(0)$ is closed in $B$ and contains $A$,
so it contains $\bar A \cap B = B$. (e) Fix $x$; for each $y$ a path $\gamma_y$ has connected image (by (a)
and Theorem 8) containing $x$ and $y$; by (c) the union, which is $X$, is connected. $\square$

**The topologist's sine curve.** Let $S = \{(x, \sin(1/x)) : 0 < x \le 1\}$ and $T = \bar S = S \cup (\{0\} \times [-1, 1])$.
$S$ is path-connected (a graph of a continuous function on an interval), so $T$ is connected by
Theorem 9(d). But $T$ is not path-connected: if $\gamma: [0, 1] \to T$ starts at $(0, 0)$ and ends in $S$, let
$t_0 = \sup\{t : \gamma(t) \in \{0\} \times [-1, 1]\}$. Then $\gamma(t_0)$ is on the segment (the segment is closed), and $\gamma(t) = (x(t), \sin(1/x(t)))$ with $x(t) > 0$
for $t > t_0$, while $x(t) \to 0$ as $t \downarrow t_0$. By the intermediate value theorem $x(t)$ passes through
every value $1/(\tfrac\pi2 + 2\pi k)$ and $1/(\tfrac{3\pi}2 + 2\pi k)$ for large $k$ on every interval $(t_0, t_0 + \delta)$,
where the second coordinate is $1$ and $-1$. So the second coordinate of $\gamma$ has no limit at $t_0$,
contradicting continuity.

**Theorem 10.** An open connected subset $U$ of $\mathbb R^n$ is path-connected.

*Proof.* Fix $p \in U$ and let $A$ be the set of points of $U$ reachable from $p$ by a path in $U$. $A$ is
open (a ball around a reachable point is reachable by straight segments) and $U \setminus A$ is open (a ball
around an unreachable point contains no reachable point). $p \in A$, and $U$ is connected, so $A = U$. $\square$

### Going deeper: Tychonoff

**Theorem 11 (Tychonoff).** If each $X_\alpha$ is compact, $\prod_\alpha X_\alpha$ with the product topology is compact.

*Idea of proof.* Compactness is equivalent to: every family of closed sets with the finite intersection
property (every finite subfamily has nonempty intersection) has nonempty intersection. Given such a family
in the product, use Zorn's lemma to enlarge it to a maximal family $\mathcal D$ with the finite intersection
property; project to each factor, where compactness gives a point $x_\alpha$ in the intersection of the closures of
the projections; maximality shows the point $(x_\alpha)$ lies in the closure of every member of $\mathcal D$. Munkres §37 gives
the details. Kelley (1950) showed the theorem implies the axiom of choice.

Consequences: $[0, 1]^{\mathbb N}$ (the Hilbert cube) is compact; $\{0, 1\}^{\mathbb N}$, homeomorphic to the Cantor
set, is compact; in functional analysis, the closed unit ball of a dual space is weak-$*$ compact
(Banach–Alaoglu), which is Tychonoff applied to $\prod_x [-\|x\|, \|x\|]$.

## 8. Pitfalls

- **Closed and bounded is not compact in general.** In an infinite-dimensional normed space the closed unit
  ball is closed and bounded but not compact (the unit vectors $e_n$ in $\ell^2$ are at distance $\sqrt 2$ apart,
  so no subsequence converges). In a discrete metric space with $d \le 1$, any infinite set is closed and bounded, not compact.
- **"Some open cover has a finite subcover" is not compactness.** Every space is covered by the single open set $X$.
  The condition is about *every* cover.
- **Compact sets in non-Hausdorff spaces need not be closed.** In a two-point space with topology $\{\varnothing, \{a\}, X\}$,
  $\{a\}$ is compact but not closed.
- **Connected does not imply path-connected.** The topologist's sine curve. For open subsets of $\mathbb R^n$ (and for
  manifolds) they agree (Theorem 10).
- **Product of connected spaces.** Arbitrary products of connected spaces are connected in the product topology,
  but not in the box topology; the same is true for compactness, which is one reason the product topology is the
  right one.

## 9. Simulation

[`sims/compactness.py`](sims/compactness.py) runs the greedy sweep of the tour (8 of 41 intervals cover
$[0, 1]$) and estimates a Lebesgue number; shows $x$ and $1/x$ failing to attain their bounds on $(0, 1]$;
locates the extreme values of $0.55\sin 5x + 0.4x$ on $[0, 1]$; finds $\cos x = x$ at $0.739085133$ and
$\sqrt[3]{2}$ by bisection (the intermediate value theorem made algorithmic); finds fixed points of 100
random continuous maps of $[0, 1]$; compares $\delta$ for $x^2$ and $1/x$; finds the $n$ with $\sin n$ near
$0.5$; checks that $\sin(1/x)$ takes every value in $[-1, 1]$ arbitrarily close to $0$; and counts the
intervals and length of the Cantor set's stages.

## 12. Connections

- ← <Ref to="math/topology/point-set-topology">Topological spaces</Ref>: open sets, subspaces, products, Hausdorff.
- → <Ref to="math/calculus/limits-and-continuity">Limits and continuity</Ref>: the extreme and intermediate value theorems, proved here in general.
- → <a href="/math/topology/fundamental-group/">The fundamental group</a>: path-connectedness, and loops up to deformation.
- → <a href="/math/topology/fixed-point-theorems/">Fixed-point theorems</a>: Brouwer in every dimension, of which §5 is dimension 1.
- → <a href="/math/calculus/metric-spaces/">Metric spaces</a>: completeness and total boundedness, Theorem 5(c).
- → <a href="/math/optimisation/convexity-and-constraints/">Optimisation</a>: existence of minimisers of continuous objectives on compact feasible sets.

### Further reading

- Munkres, *Topology*, §23–28 and §37: connectedness, compactness, Heine–Borel, sequential compactness, Tychonoff.
- Armstrong, *Basic Topology*, ch. 3: the same material, shorter, with more pictures.
- Lee, *Introduction to Topological Manifolds*, ch. 4: the versions used in geometry, including the closed map lemma.
