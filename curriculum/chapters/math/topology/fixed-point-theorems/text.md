# Fixed-point theorems

The tour iterated contractions to their fixed points, stated Brouwer's theorem, proved it by colouring triangles, and used
Kakutani's theorem to show that every finite game has a Nash equilibrium. This text proves Banach's contraction principle
with its error bounds, its applications to Newton's method, ODEs and value iteration, Brouwer's theorem in dimension 1 and 2
and (via Sperner's lemma) in every dimension, Kakutani's theorem from Brouwer, and Nash's theorem; it states the Schauder and
Lefschetz theorems.

Notation: $\Delta^n = \{p \in \mathbb R^{n+1} : p_i \ge 0, \sum p_i = 1\}$ is the standard simplex, $D^n$ the closed unit ball in $\mathbb R^n$, $S^{n-1}$ its boundary sphere.
Complete metric spaces, compactness and the intermediate value theorem come from
<Ref to="math/topology/compactness-and-connectedness">Compactness and connectedness</Ref>, and the fundamental group of the circle from
<Ref to="math/topology/fundamental-group">The fundamental group</Ref>.

## 1. Hook: existence without a formula

Many problems reduce to $f(x) = x$. A steady state of a dynamical system is a fixed point of its time-$t$ map. A solution of
$y' = F(t, y)$ is a fixed point of the integral operator $y \mapsto y_0 + \int F(s, y(s))ds$. The optimal value function of a Markov decision
process is the fixed point of the Bellman operator. A Nash equilibrium is a strategy profile that is a best response to itself.
A stationary distribution of a Markov chain is a fixed point of $p \mapsto pP$. Usually no formula solves the equation, but a
fixed-point theorem says a solution exists, and the contraction principle also says how to find it and how fast.

## 2. Intuition: shrinking and wrapping

There are two quite different reasons for a fixed point. *Metric*: if $T$ brings every pair of points closer by a fixed factor,
iterating squeezes the whole space towards one point, which must be fixed. This works in infinite-dimensional spaces of
functions, gives uniqueness, and gives an algorithm. *Topological*: if a ball is mapped into itself and nothing is fixed, one
could push each point away from its image to the boundary, retracting the ball onto its boundary sphere; topology (the
"hole" in the sphere, which the ball doesn't have) forbids this. Here there is no uniqueness and no rate, but no metric
hypothesis either: any continuous map will do. Sperner's lemma is the same topology expressed as a parity count, and it turns
into an algorithm after all.

## 3. Definition

**Definition 1 (fixed point).** $x$ is a fixed point of $T: X \to X$ if $Tx = x$; of a correspondence $F: X \rightrightarrows X$ if $x \in F(x)$.

**Definition 2 (contraction).** $T$ on a metric space $(X, d)$ is a *contraction* with constant $k \in [0, 1)$ if $d(Tx, Ty) \le k\,d(x, y)$ for all $x, y$.

**Definition 3 (retraction).** For $A \subseteq X$, a *retraction* is a continuous $r: X \to A$ with $r(a) = a$ for all $a \in A$.

**Definition 4 (Sperner labelling).** Let $\mathcal T$ be a triangulation of $\Delta^n$ with vertices $e_0, \ldots, e_n$. A labelling $\lambda: \mathrm{vert}(\mathcal T) \to \{0, \ldots, n\}$ is *Sperner* if $\lambda(v) \in \{i : v_i > 0\}$ for
every vertex $v$; that is, each point uses a label of a corner of the smallest face containing it. A simplex of $\mathcal T$ is *fully labelled* if its $n + 1$ vertices carry all labels.

**Definition 5 (upper hemicontinuous, Nash equilibrium).** A correspondence $F: K \rightrightarrows K$ has *closed graph* if $x_n \to x$, $y_n \in F(x_n)$, $y_n \to y$ imply $y \in F(x)$. In a finite game with players
$i = 1, \ldots, N$, mixed strategies $\sigma_i \in \Delta^{m_i - 1}$ and expected payoffs $u_i(\sigma)$, a profile $\sigma^*$ is a *Nash equilibrium* if $u_i(\sigma^*) \ge u_i(\tau_i, \sigma^*_{-i})$ for every $i$ and every $\tau_i$.

## 4. Worked examples

### (a) $\cos x = x$

After two applications of $\cos$ every real number lies in $[\cos1, 1] \subset [0, 1]$, and on $[0, 1]$, $|\cos x - \cos y| \le \sin1\,|x - y|$ with $k = \sin1 \approx 0.8415$.
So there is a unique fixed point $x^* = 0.7390851332\ldots$ (the "Dottie number"). From $x_0 = 0$, Banach's a-priori bound $\frac{k^n}{1 - k}|x_1 - x_0| < 10^{-6}$ needs $n = 91$;
in fact 33 steps suffice, because near $x^*$ the error shrinks by $|\cos'(x^*)| = \sin x^* \approx 0.674$ per step, not by the worst-case $0.84$.

### (b) Newton's method

$N(x) = \frac12(x + \frac2x)$ maps $[1, 2]$ into $[\sqrt2, 1.5]$ and $|N'(x)| = \frac12|1 - 2/x^2| \le \frac12$ there, so it is a contraction with $k = \frac12$. Better, $N'(\sqrt2) = 0$, so
$|x_{n+1} - \sqrt2| = \frac{(x_n - \sqrt2)^2}{2x_n}$: the number of correct digits doubles each step, and six steps from 2 give $\sqrt2$ to machine precision.

### (c) Picard iteration

For $y' = y$, $y(0) = 1$, the operator $(\Phi y)(t) = 1 + \int_0^ty(s)ds$ on $C([0, T])$ with the sup norm satisfies $\|\Phi y - \Phi z\| \le T\|y - z\|$, a contraction if $T < 1$. Starting from $y_0 = 1$
the iterates are $1$, $1 + t$, $1 + t + t^2/2$, …: the Taylor polynomials of $e^t$. The same argument with a Lipschitz constant $L$ and $T < 1/L$ proves Picard–Lindelöf; see
<Ref to="math/ode/odes-and-flows">ODEs and flows</Ref>.

### (d) Value iteration

A two-state MDP: in state 0, action A pays 1 and stays with probability 0.9, action B pays 0 and moves to state 1 with probability 0.8; in state 1, action A pays 0
and moves to 0 or 1 with probability ½ each, action B pays 2 and stays. With $\gamma = 0.9$ the Bellman operator is a 0.9-contraction in the max norm (Theorem 3), and
iteration gives $V^*(1) = 2/(1 - 0.9) = 20$ (stay forever) and $V^*(0) \approx 17.56$ (move to state 1). The error after each sweep is at most 0.9 times the previous one.
See <Ref to="rl/foundations/dynamic-programming">Dynamic programming</Ref>.

### (e) Stationary distributions

A row-stochastic matrix $M$ maps $\Delta^2$ to itself by $p \mapsto pM$, so Brouwer gives a stationary distribution. For
$M = \begin{pmatrix}0.6&0.3&0.1\\0.2&0.5&0.3\\0.3&0.2&0.5\end{pmatrix}$ it is $\pi = (0.38, 0.34, 0.28)$. In the Sperner scene, the fully labelled cells cluster round $\pi$, within about $1.5/n$ of it.
(Here Brouwer is overkill: since all entries are positive, $M$ is a contraction in the total variation norm, and Banach also gives uniqueness.)

## 5. Faded example

Show that $x = \frac12\cos x + \frac14\sin y$, $y = \frac13\sin x + \frac13\cos y$ has a unique solution in $\mathbb R^2$.

1. Write it as $(x, y) = T(x, y)$ with $T(x, y) = (\frac12\cos x + \frac14\sin y, \frac13\sin x + \frac13\cos y)$.
2. The Jacobian has entries bounded by $\frac12, \frac14, \frac13, \frac13$, so in the max norm $\|T(u) - T(v)\|_\infty \le \max(\frac12 + \frac14, \frac13 + \frac13)\|u - v\|_\infty = \frac34\|u - v\|_\infty$ (mean value inequality, row sums).
3. $\mathbb R^2$ is complete, so $T$ has a unique fixed point, and iterating from $(0, 0)$ converges with error at most $(\frac34)^n\cdot4\|T(0) - 0\|$.

Now you: does $x = \cos y$, $y = \cos x$ have a unique solution? *(Answer: the row sums are bounded by 1 only, so Banach does not apply directly; but $T^2$ maps
$[0, 1]^2$ into itself and is a contraction there with constant $\sin^21 \approx 0.71$, which gives a unique solution in $[0, 1]^2$, namely $x = y = 0.739\ldots$, and every solution must lie there.)*

## 6. Quick checks

1. Is completeness needed in Banach? *($T(x) = x/2$ on $(0, 1]$ is a contraction without a fixed point.)*
2. Can a contraction have a fixed point that iteration from some $x_0$ misses? *(No: every orbit converges to the unique fixed point.)*
3. Does every continuous map of the closed annulus to itself have a fixed point? *(No: rotation. The annulus is compact but not contractible.)*
4. In rock–paper–scissors, is $(1, 0, 0)$ against $(1, 0, 0)$ an equilibrium? *(No: the second player gains by switching to paper.)*

## 7. Theory

**Theorem 1 (Banach).** Let $(X, d)$ be a nonempty complete metric space and $T$ a contraction with constant $k$. Then $T$ has a unique fixed point $x^*$, and for every $x_0$, with $x_{n+1} = Tx_n$,
$$d(x_n, x^*) \le \frac{k^n}{1 - k}d(x_1, x_0) \quad\text{(a priori)}, \qquad d(x_n, x^*) \le \frac{k}{1 - k}d(x_n, x_{n-1}) \quad\text{(a posteriori)}.$$

*Proof.* By induction $d(x_{j+1}, x_j) \le k^jd(x_1, x_0)$, so for $m > n$ the triangle inequality gives $d(x_m, x_n) \le \sum_{j=n}^{m-1}k^jd(x_1, x_0) \le \frac{k^n}{1 - k}d(x_1, x_0)$. So $(x_n)$ is Cauchy and
converges to some $x^*$. A contraction is continuous, so $Tx^* = \lim Tx_n = \lim x_{n+1} = x^*$. Let $m \to \infty$ for the a-priori bound; apply it to the sequence starting at $x_{n-1}$ for the a-posteriori one.
If $Tx = x$ and $Ty = y$ then $d(x, y) \le k\,d(x, y)$, so $x = y$. $\square$

**Theorem 2 (Picard–Lindelöf).** Let $F: [0, a]\times\mathbb R^m \to \mathbb R^m$ be continuous and $L$-Lipschitz in $y$. Then $y' = F(t, y)$, $y(0) = y_0$ has a unique solution on $[0, a]$.

*Proof.* On $C([0, a], \mathbb R^m)$ use the weighted norm $\|y\|_L = \sup_t e^{-2Lt}|y(t)|$, which is complete. For $\Phi y(t) = y_0 + \int_0^tF(s, y(s))ds$,
$|\Phi y(t) - \Phi z(t)| \le L\int_0^te^{2Ls}\|y - z\|_Lds \le \frac12e^{2Lt}\|y - z\|_L$, so $\|\Phi y - \Phi z\|_L \le \frac12\|y - z\|_L$. Banach gives a unique fixed point, which is exactly a solution. $\square$

**Theorem 3 (Bellman operator).** For a finite MDP with discount $\gamma < 1$, $(TV)(s) = \max_a[r(s, a) + \gamma\sum_{s'}P(s'\,|\,s, a)V(s')]$ is a $\gamma$-contraction on $(\mathbb R^S, \|\cdot\|_\infty)$. Hence value iteration converges
geometrically to the unique solution $V^*$ of the Bellman optimality equation.

*Proof.* $|\max_af_a - \max_ag_a| \le \max_a|f_a - g_a|$, and $|\gamma\sum_{s'}P(s'|s, a)(V - W)(s')| \le \gamma\|V - W\|_\infty$ since the probabilities sum to 1. $\square$

**Theorem 4 (no retraction implies Brouwer).** If there is no retraction $D^n \to S^{n-1}$, then every continuous $f: D^n \to D^n$ has a fixed point.

*Proof.* If $f(x) \ne x$ for all $x$, let $r(x)$ be the point where the ray from $f(x)$ through $x$ leaves the ball: $r(x) = x + t(x)(x - f(x))$ with $t(x) \ge 0$ the larger root of the
quadratic $|x + t(x - f(x))|^2 = 1$. The root depends continuously on $x$ (the discriminant is positive), and $r(x) = x$ when $|x| = 1$. So $r$ is a retraction. $\square$

For $n = 1$, $S^0$ is two points and $D^1$ is connected, so no retraction exists (a continuous map onto a disconnected set). For $n = 2$, a retraction $r$ would give
$r_*\circ i_* = \mathrm{id}$ on $\pi_1(S^1) = \mathbb Z$, factoring through $\pi_1(D^2) = 0$. For general $n$, homology does the same with $\tilde H_{n-1}(S^{n-1}) = \mathbb Z$; see
<Ref to="math/topology/simplicial-homology">Simplicial homology</Ref>. Sperner gives a self-contained proof.

**Theorem 5 (Sperner).** Every Sperner labelling of a triangulation of $\Delta^n$ has an odd number of fully labelled $n$-simplices.

*Proof.* Induction on $n$. For $n = 0$ there is one point with label 0. Suppose it holds for $n - 1$. Call an $(n-1)$-face of the triangulation a *door* if its labels are exactly $\{0, \ldots, n - 1\}$.
Count pairs (cell, door of that cell). A fully labelled cell has exactly one door; a cell with labels $\{0, \ldots, n-1\}$ (one repeated) has exactly two; other cells have none. So
the count is $\equiv \#\{\text{fully labelled cells}\} \pmod 2$. Counting by doors instead: an interior door belongs to two cells, a boundary door to one. By the Sperner condition, a
boundary door (labels $0, \ldots, n-1$) can only lie in the face $\{p_n = 0\}$, which is a copy of $\Delta^{n-1}$ with an induced Sperner labelling; its doors are its fully labelled cells, odd in number
by induction. So the count is odd, and so is the number of fully labelled cells. $\square$

**Theorem 6 (Brouwer).** Every continuous $f: \Delta^n \to \Delta^n$ has a fixed point. Hence so does every continuous self-map of a compact convex set in $\mathbb R^n$.

*Proof.* Take triangulations $\mathcal T_k$ of $\Delta^n$ with mesh $\to 0$ (e.g. repeated barycentric subdivision). Label $v$ by some $i$ with $f(v)_i < v_i$ if $f(v) \ne v$ (such $i$ exists since both sum to 1;
and $v_i > 0$, so this is Sperner); if $f(v) = v$ we are done. By Sperner each $\mathcal T_k$ has a fully labelled cell with vertices $v^{k,0}, \ldots, v^{k,n}$, $f(v^{k,i})_i < v^{k,i}_i$. By compactness a subsequence
of $v^{k,0}$ converges to some $p$, and all $v^{k,i} \to p$ because the mesh $\to 0$. By continuity $f(p)_i \le p_i$ for every $i$; both sum to 1, so $f(p) = p$. A compact convex $K \subset \mathbb R^n$ with
nonempty interior is homeomorphic to $D^n$ (radial projection from an interior point), and $D^n$ to $\Delta^n$; for lower-dimensional $K$ work in its affine hull. $\square$

**Theorem 7 (Kakutani).** Let $K \subset \mathbb R^n$ be nonempty, compact and convex, and $F: K \rightrightarrows K$ have nonempty convex values and closed graph. Then $x \in F(x)$ for some $x$.

*Proof.* For each $k$ take a triangulation of (a simplex containing, then a retraction onto) $K$ with mesh $< 1/k$; pick $y_v \in F(v)$ at each vertex and extend linearly on each simplex to a continuous
$f_k: K \to K$ (convexity of $K$). Brouwer gives $x_k = f_k(x_k)$. Write $x_k = \sum_j\lambda_{k,j}v_{k,j}$ in its simplex, so $x_k = \sum_j\lambda_{k,j}y_{k,j}$ with $y_{k,j} \in F(v_{k,j})$. Pass to a subsequence along which
$x_k \to x$, all $v_{k,j} \to x$, $\lambda_{k,j} \to \lambda_j$ and $y_{k,j} \to y_j$. Closed graph gives $y_j \in F(x)$, and $x = \sum_j\lambda_jy_j \in F(x)$ by convexity. $\square$

**Theorem 8 (Nash).** Every finite game has a Nash equilibrium in mixed strategies.

*Proof.* $K = \prod_i\Delta^{m_i - 1}$ is compact and convex. Let $F(\sigma) = \prod_iBR_i(\sigma_{-i})$, where $BR_i$ is the set of mixed strategies maximising $u_i(\cdot, \sigma_{-i})$. Since $u_i$ is linear in $\sigma_i$, $BR_i$ is
the face of the simplex spanned by the best pure strategies: nonempty, convex, closed. Continuity of $u_i$ gives a closed graph. A Kakutani fixed point is a profile in which everyone best-responds. $\square$

### Going deeper: Schauder, Lefschetz and computation

*Schauder*: a continuous map of a compact convex subset of a Banach space to itself has a fixed point; it proves existence (without uniqueness) for ODEs with merely continuous
right-hand side (Peano) and for many nonlinear PDEs. *Lefschetz*: for a map $f$ of a compact triangulable space, if $L(f) = \sum_k(-1)^k\operatorname{tr}(f_*|H_k(X; \mathbb Q)) \ne 0$ then $f$ has a fixed point; for a contractible
space $L(f) = 1$, recovering Brouwer, and $z \mapsto z^d$ on the circle has $L = 1 - d$ and exactly $|1 - d|$ fixed points. *Computation*: Sperner's path-following argument is an algorithm (Scarf, 1967),
the basis of computing economic equilibria; the problem class it defines, PPAD, contains finding Nash equilibria, and no polynomial-time algorithm is known. Nash equilibria and their
refinements are developed in <Ref to="math/games/game-theory">Game theory</Ref>.

## 8. Pitfalls

- **Contraction means a uniform $k < 1$.** $d(Tx, Ty) < d(x, y)$ is not enough on non-compact spaces: $x + 1/x$ on $[1, \infty)$ has no fixed point.
- **Completeness and invariance.** $T$ must map $X$ into $X$; restricting to a closed ball needs checking that the ball is mapped into itself.
- **The norm matters.** The Bellman operator is a contraction in the max norm, not necessarily in the Euclidean norm; Picard's operator is a contraction for short times, or in a weighted norm.
- **Brouwer needs all three:** continuity, compactness and convexity (or contractibility). The antipodal map of the sphere, rotations of annuli and translations of $\mathbb R^n$ have no fixed points.
- **Brouwer gives no uniqueness and no algorithm by iteration.** A rotation of the disc has one fixed point, but iterating it from any other point goes round forever.
- **Mixed, not pure.** Matching pennies has no pure-strategy equilibrium; Nash's theorem is about mixed strategies.

## 9. Simulation

[`sims/fixed_points.py`](sims/fixed_points.py) iterates $\cos$ and checks Banach's bound and the asymptotic ratio $\sin x^*$; checks that Newton for $\sqrt2$ contracts $[1, 2]$; runs Picard
iteration for $y' = y$ and compares with Taylor polynomials; runs value iteration on the two-state MDP and checks the contraction inequality on random pairs; computes the stationary
distribution of the Markov map and finds it with Sperner labellings at $n = 4, \ldots, 64$; checks oddness for 200 random Sperner labellings; verifies the Nash equilibria of matching
pennies, rock–paper–scissors and battle of the sexes; and counts the fixed points of $z^d$ on the circle.

## 12. Connections

- ← <Ref to="math/topology/compactness-and-connectedness">Compactness and connectedness</Ref>: completeness for Banach; compactness for Brouwer, Sperner and Kakutani.
- ← <Ref to="math/topology/fundamental-group">The fundamental group</Ref>: no retraction of the disc onto the circle, so Brouwer in the plane.
- ↔ <Ref to="math/topology/simplicial-homology">Simplicial homology</Ref>: no retraction in every dimension, and the Lefschetz number.
- → <Ref to="rl/foundations/dynamic-programming">Dynamic programming</Ref>: value and policy evaluation converge because Bellman operators are contractions.
- → <Ref to="math/games/game-theory">Game theory</Ref>: existence of Nash equilibria.
- → <Ref to="math/ode/odes-and-flows">ODEs and flows</Ref>: existence and uniqueness by Picard iteration.

### Further reading

- Munkres, *Topology*, §43 and §55: complete metric spaces, and Brouwer in the plane via $\pi_1$.
- Hatcher, *Algebraic Topology*, §2.1 and §2.C (free online): Brouwer in all dimensions, and the Lefschetz fixed point theorem.
- Border, *Fixed Point Theorems with Applications to Economics and Game Theory*: Sperner, Brouwer, Kakutani, and equilibria, carefully.
