# Exercises PT: Topological spaces

🟢 warm-up · 🟡 core · 🔴 stretch · 🟣 proof · 🔁 callback · 💻 code. Solutions at the bottom.

---

### PT.1 🟢 Topologies or not?
On $X = \{1, 2, 3\}$, which are topologies? (a) $\{\varnothing, \{1\}, \{2, 3\}, X\}$; (b) $\{\varnothing, \{1\}, \{2\}, \{1, 2\}, X\}$; (c) $\{\varnothing, \{1, 2\}, \{2, 3\}, X\}$.

### PT.2 🟢 Open, closed, both, neither
In $\mathbb R$: $\mathbb Z$, $\{1/n : n \ge 1\}$, $\{1/n : n \ge 1\} \cup \{0\}$, $(0, \infty)$, the Cantor set.

### PT.3 🟢 Interior, closure, boundary
Find $\operatorname{int}A$, $\bar A$ and $\partial A$ for $A = [0, 1) \cup \{2\}$ in $\mathbb R$, and for $A = \mathbb Q$.

### PT.4 🟡 The lower-limit topology
Show that the intervals $[a, b)$ form a basis on $\mathbb R$. Is the topology they generate (the Sorgenfrey line) finer or coarser than the usual one? Is $[0, 1)$ open in it? Closed?

### PT.5 🟡 Continuity via preimages
Show that $f(x) = 1$ for $x \ge 0$ and $f(x) = 0$ for $x < 0$ is not continuous from $\mathbb R$ to $\mathbb R$, by finding an open set whose preimage isn't open. Is it continuous into Sierpiński space $\{0, 1\}$ with $\{\varnothing, \{1\}, \{0, 1\}\}$? With $\{\varnothing, \{0\}, \{0, 1\}\}$?

### PT.6 🟡 Homeomorphisms
Show that $(0, 1) \cong \mathbb R$, that any two open intervals are homeomorphic, and that the open disc is homeomorphic to $\mathbb R^2$.

### PT.7 🟡 Subspace subtleties
In the subspace $A = [0, 1] \cup (2, 3)$ of $\mathbb R$, show that $[0, 1]$ is both open and closed. What does that say about $A$?

### PT.8 🟡 Graphs are closed
Show that if $f: X \to Y$ is continuous and $Y$ is Hausdorff, the graph $\{(x, f(x))\}$ is closed in $X \times Y$.

### PT.9 🟣 Finite Hausdorff spaces
Prove that a finite Hausdorff space is discrete.

### PT.10 🟣 The pasting lemma
If $X = A \cup B$ with $A, B$ closed, and $f: X \to Y$ is continuous on $A$ and on $B$ (with subspace topologies), then $f$ is continuous. Show by example that "closed" can't be dropped.

### PT.11 🟣 Continuity and closure
Prove that $f$ is continuous iff $f(\bar A) \subseteq \overline{f(A)}$ for all $A$ (Theorem 5, (i)⇔(iii)) directly, and show that equality can fail.

### PT.12 🔴 The torus, carefully
Prove that $[0,1]^2/\!\sim$ (opposite edges identified the same way) is homeomorphic to $S^1 \times S^1$, using Theorem 8 and the fact that a continuous bijection from a compact space to a Hausdorff space is a homeomorphism.

### PT.13 🔴 The line with two origins
Glue two copies of $\mathbb R$ along $\mathbb R \setminus \{0\}$. Show the quotient is locally homeomorphic to $\mathbb R$ but not Hausdorff, and find a sequence with two limits.

### PT.14 🔴 Sequences aren't enough
Let $X = \mathbb R$ with the *cocountable* topology (open sets: $\varnothing$ and complements of countable sets). Show that a sequence converges only if it is eventually constant, yet $\overline{(0, 1)} = \mathbb R$. Conclude that the closure isn't the set of sequential limits.

### PT.15 🔁 ε–δ again *(callback to limits and continuity)*
Using Theorem 5, show that sums and products of continuous real functions on a topological space $X$ are continuous. (Hint: $x \mapsto (f(x), g(x))$ is continuous into $\mathbb R^2$, and addition and multiplication are continuous on $\mathbb R^2$.)

### PT.16 💻 Count topologies
Write a program that counts topologies on an $n$-point set for $n \le 4$ by brute force, and checks that the counts of $T_0$ topologies (distinct points have distinct neighbourhood systems) are 1, 3, 19, 219.

## Solutions

<details><summary>PT.1</summary>

(a) Yes: unions and intersections stay inside. (b) Yes. (c) No: $\{1, 2\} \cap \{2, 3\} = \{2\}$ is missing.

</details>

<details><summary>PT.2</summary>

$\mathbb Z$: closed (its complement is a union of open intervals), not open. $\{1/n\}$: neither; 0 is a limit point not in it, and no point has an interval round it inside. With 0 added: closed, not open. $(0, \infty)$: open, not closed. The Cantor set: closed (an intersection of finite unions of closed intervals), not open (it contains no interval).

</details>

<details><summary>PT.3</summary>

$A = [0, 1) \cup \{2\}$: $\operatorname{int}A = (0, 1)$, $\bar A = [0, 1] \cup \{2\}$, $\partial A = \{0, 1, 2\}$. $A = \mathbb Q$: interior $\varnothing$, closure $\mathbb R$, boundary $\mathbb R$.

</details>

<details><summary>PT.4</summary>

They cover $\mathbb R$, and $[a, b) \cap [c, d) = [\max(a, c), \min(b, d))$ is again one (or empty). Every usual open interval $(a, b) = \bigcup_{a < c} [c, b)$ is open, so the Sorgenfrey topology is finer. $[0, 1)$ is open, and closed: its complement $(-\infty, 0) \cup [1, \infty) = \bigcup_n[-n, 0) \cup [1, \infty)$ is open.

</details>

<details><summary>PT.5</summary>

$f^{-1}((\frac12, \frac32)) = [0, \infty)$, not open. Into $\{\varnothing, \{1\}, \{0, 1\}\}$: $f^{-1}(\{1\}) = [0, \infty)$, not open, so not continuous. Into $\{\varnothing, \{0\}, \{0, 1\}\}$: $f^{-1}(\{0\}) = (-\infty, 0)$ is open, so it is continuous.

</details>

<details><summary>PT.6</summary>

$x \mapsto \tan(\pi(x - \frac12))$ is a continuous bijection $(0, 1) \to \mathbb R$ with continuous inverse $y \mapsto \frac12 + \frac1\pi\arctan y$. $(a, b) \to (0, 1)$ by $x \mapsto (x - a)/(b - a)$. Disc: $v \mapsto v/(1 - \|v\|)$, with inverse $w \mapsto w/(1 + \|w\|)$; both continuous.

</details>

<details><summary>PT.7</summary>

$[0, 1] = A \cap (-1, \frac32)$ is open in $A$, and $[0, 1] = A \cap [0, 1]$ is closed in $A$. A space with a subset other than $\varnothing$ and itself that is both open and closed is *disconnected*; see the next chapter.

</details>

<details><summary>PT.8</summary>

Take $(x, y)$ off the graph, so $y \ne f(x)$. Separate them: $V \ni y$, $W \ni f(x)$ disjoint and open. Then $U = f^{-1}(W)$ is an open neighbourhood of $x$, and $U \times V$ misses the graph: if $(x', f(x')) \in U \times V$ then $f(x') \in W \cap V$. So the complement is open.

</details>

<details><summary>PT.9</summary>

Points are closed (Theorem 9), so every subset, a finite union of points, is closed, and so every subset (a complement of a closed set) is open.

</details>

<details><summary>PT.10</summary>

For closed $C \subseteq Y$, $f^{-1}(C) = (f|_A)^{-1}(C) \cup (f|_B)^{-1}(C)$. Each piece is closed in $A$ (resp. $B$), hence closed in $X$ because $A$ and $B$ are closed in $X$; a union of two closed sets is closed. Counterexample with non-closed pieces: $A = (-\infty, 0)$, $B = [0, \infty)$, and the step function of PT.5, continuous on each.

</details>

<details><summary>PT.11</summary>

(⇒) $f^{-1}(\overline{f(A)})$ is closed and contains $A$, so it contains $\bar A$. (⇐) For closed $C$ let $A = f^{-1}(C)$; then $f(\bar A) \subseteq \overline{f(A)} \subseteq C$, so $\bar A \subseteq f^{-1}(C) = A$ and $A$ is closed. Equality fails for $f = \arctan$, $A = \mathbb R$: $f(\bar A) = (-\frac\pi2, \frac\pi2)$, $\overline{f(A)} = [-\frac\pi2, \frac\pi2]$.

</details>

<details><summary>PT.12</summary>

$F(x, y) = (e^{2\pi ix}, e^{2\pi iy})$ is continuous $[0,1]^2 \to S^1 \times S^1$ (Theorem 7) and takes equal values exactly on identified points, so by Theorem 8 it descends to a continuous bijection $\bar F$ from the quotient. The quotient is compact (the continuous image of the compact square under $q$) and $S^1 \times S^1$ is Hausdorff (Theorem 9), so $\bar F$ is a homeomorphism.

</details>

<details><summary>PT.13</summary>

Each copy of $\mathbb R$ maps homeomorphically onto an open subset of the quotient, so every point has a neighbourhood $\cong \mathbb R$. The two origins $0_1, 0_2$: any neighbourhoods contain $(-\varepsilon, \varepsilon)\setminus\{0\}$ from both, so they meet. The sequence $1/n$ converges to both origins.

</details>

<details><summary>PT.14</summary>

If $x_n$ is not eventually constant, let $C = \{x_n : x_n \ne x\}$ for a candidate limit $x$; $C$ is countable and infinite, so $C^c$ is an open neighbourhood of $x$ missing infinitely many terms. (If it is eventually constant at $x$, it converges to $x$.) Closure: a nonempty open set is cocountable, so it meets the uncountable $(0, 1)$; hence every point is in the closure. But a sequence in $(0, 1)$ converging to $5$ would be eventually constant at 5, impossible.

</details>

<details><summary>PT.15</summary>

$h = (f, g): X \to \mathbb R^2$ is continuous by Theorem 7. Addition $s(u, v) = u + v$ is continuous on $\mathbb R^2$ (with $d_\infty$: $|s(u, v) - s(u', v')| \le 2d_\infty$, take $\delta = \varepsilon/2$), and multiplication by §5's faded example. So $f + g = s\circ h$ and $fg = m\circ h$ are continuous (compositions).

</details>

<details><summary>PT.16</summary>

Extend `all_topologies` in `sims/topology.py`: a topology is $T_0$ iff for $x \ne y$ some open set contains exactly one of them. The brute force gives 1, 4, 29, 355 topologies and 1, 3, 19, 219 $T_0$ ones (OEIS A000798 and A001035, the latter also counting partial orders, since finite $T_0$ spaces are the same as finite posets).

</details>
