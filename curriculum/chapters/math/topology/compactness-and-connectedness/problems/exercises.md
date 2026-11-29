# Exercises CC: Compactness and connectedness

🟢 warm-up · 🟡 core · 🔴 stretch · 🟣 proof · 🔁 callback · 💻 code. Solutions at the bottom.

---

### CC.1 🟢 Compact or not?
Which are compact? (a) $[0, 1] \cap \mathbb Q$; (b) $\{(x, y) : x^2 + 4y^2 \le 1\}$; (c) $\{(x, y) : xy = 1\}$; (d) $SO(3)$; (e) $\{0\} \cup \{1/n\}$; (f) $\mathbb Z$ with the cofinite topology.

### CC.2 🟢 Connected or not?
Which are connected? (a) $\{(x, y) : x^2 - y^2 = 1\}$; (b) $\{(x, y) : x^2 + y^2 \ne 1\}$; (c) $\mathbb Q$; (d) $SO(2)$; (e) $O(2)$.

### CC.3 🟢 Find the subcover
For the open cover $\{(x - 0.1, x + 0.1) : x \in [0, 1]\}$ of $[0, 1]$, find a finite subcover with as few sets as possible.

### CC.4 🟡 Unions and intersections
Show that a finite union of compact sets is compact, and that in a Hausdorff space any intersection of compact sets is compact. Give a non-Hausdorff example where the intersection of two compact sets is not compact.

### CC.5 🟡 Distance to a compact set
Let $K \subseteq \mathbb R^n$ be compact and $x \notin K$. Show there is a nearest point of $K$ to $x$. Is this true for closed $K$? For open $K$?

### CC.6 🟡 Disjoint compact sets
If $A, B \subseteq \mathbb R^n$ are disjoint, $A$ compact and $B$ closed, show $d(A, B) > 0$. Find disjoint closed sets in $\mathbb R^2$ at distance 0.

### CC.7 🟡 Polynomials have real roots
Use the intermediate value theorem to show every real polynomial of odd degree has a real root.

### CC.8 🟣 Borsuk–Ulam in dimension 1
Let $f: S^1 \to \mathbb R$ be continuous. Prove there is a point $x$ with $f(x) = f(-x)$. (At every moment some two antipodal points on the equator have the same temperature.)

### CC.9 🟣 Compact metric spaces are bounded and separable
Prove that a compact metric space is bounded and has a countable dense subset.

### CC.10 🟣 Components
Define the component of $x$ as the union of all connected sets containing $x$. Show components are connected, closed, and partition $X$. What are the components of $\mathbb Q$?

### CC.11 🟣 No continuous injection
Show there is no continuous injection $\mathbb R^2 \to \mathbb R$.

### CC.12 🔴 Sequentially compact implies totally bounded
Show that in a metric space, if every sequence has a convergent subsequence, then the space is totally bounded. (Hint: build a sequence of points pairwise at distance $\ge \varepsilon$.)

### CC.13 🔴 The one-point compactification
For a locally compact Hausdorff space $X$, let $X^* = X \cup \{\infty\}$ with open sets those of $X$ together with $X^* \setminus K$ for compact $K \subseteq X$. Show $X^*$ is compact, and that $\mathbb R^* \cong S^1$ and $\mathbb C^* \cong S^2$ (the Riemann sphere).

### CC.14 🔁 Uniform continuity of polynomials
(Callback to <a href="/math/calculus/limits-and-continuity/">limits and continuity</a>.) Show $x^2$ is uniformly continuous on $[0, R]$ for each $R$ but not on $[0, \infty)$, and explain why both answers are consistent with Theorem 7.

### CC.15 💻 Bisection and the intermediate value theorem
Use `bisect` in `sims/compactness.py` to find all three real roots of $x^3 - 3x + 1$. How many bisection steps give 12 correct digits, and why is the count independent of the function?

---

## Solutions

<details><summary>CC.1</summary>

(a) No: not closed in $\mathbb R$ (or: the cover avoiding $1/\sqrt2$ by $\{q : |q - 1/\sqrt2| > 1/n\}$ has no finite subcover). (b) Yes: closed and bounded. (c) No: unbounded. (d) Yes: closed and bounded in $\mathbb R^9$. (e) Yes. (f) Yes: any open set is cofinite, so one member of the cover misses only finitely many points, each covered by one more member.

</details>

<details><summary>CC.2</summary>

(a) No: the two branches $x \ge 1$ and $x \le -1$. (b) No: inside and outside the circle. (c) No. (d) Yes: it is a circle, the image of $\mathbb R$ under $\theta \mapsto R_\theta$. (e) No: $\det$ maps it onto $\{\pm 1\}$.

</details>

<details><summary>CC.3</summary>

Six sets suffice: centres $0, 0.19, 0.38, 0.57, 0.76, 0.95$ (consecutive gaps below $0.2$, and the last interval $(0.85, 1.05)$ contains 1). Five cannot: their union is an open set containing $[0, 1]$, so it contains some $[-\delta, 1 + \delta]$, of length more than 1, but five intervals of length $0.2$ have total length 1.

</details>

<details><summary>CC.4</summary>

Cover $K_1 \cup K_2$: finitely many cover each. In a Hausdorff space compact sets are closed, so $\bigcap K_\alpha$ is a closed subset of the compact $K_{\alpha_0}$. Non-Hausdorff: $\mathbb N \cup \{a, b\}$ where neighbourhoods of $a$ (resp. $b$) are $\{a\}$ (resp. $\{b\}$) together with cofinite subsets of $\mathbb N$; $\mathbb N \cup \{a\}$ and $\mathbb N \cup \{b\}$ are compact, their intersection $\mathbb N$ is discrete and infinite.

</details>

<details><summary>CC.5</summary>

$y \mapsto |x - y|$ is continuous on compact $K$, so attains its minimum. For closed $K$, intersect with a large closed ball around $x$ that meets $K$: still compact, so yes. For open $K$ no: $K = (0, 1)$, $x = 2$; the infimum 1 is not attained.

</details>

<details><summary>CC.6</summary>

$a \mapsto d(a, B)$ is continuous and positive on $A$ ($B$ closed, $a \notin B$), so it has a positive minimum. Counterexample: the hyperbola $\{y = 1/x,\ x > 0\}$ and the $x$-axis are disjoint and closed, at distance 0.

</details>

<details><summary>CC.7</summary>

For $p(x) = a_nx^n + \ldots$ with $n$ odd and $a_n > 0$, $p(x) \to \pm\infty$ as $x \to \pm\infty$, so $p(-M) < 0 < p(M)$ for large $M$; the IVT on $[-M, M]$ gives a root.

</details>

<details><summary>CC.8</summary>

$g(x) = f(x) - f(-x)$ is continuous on the connected $S^1$ and $g(-x) = -g(x)$. If $g(x_0) \ne 0$, then $g$ takes both signs, so it vanishes somewhere.

</details>

<details><summary>CC.9</summary>

Balls $B(x_0, n)$ cover $X$; finitely many do, so $X \subseteq B(x_0, N)$. For each $k$, finitely many balls of radius $1/k$ cover $X$; their centres, over all $k$, form a countable dense set.

</details>

<details><summary>CC.10</summary>

The union of connected sets containing $x$ is connected (Theorem 9c); its closure is connected (9d) and contains $x$, so equals it: closed. If two components meet, their union is connected, so they coincide. In $\mathbb Q$ the components are single points (between two rationals lies an irrational that splits them).

</details>

<details><summary>CC.11</summary>

An injection $f$ would restrict to a continuous bijection from $\mathbb R^2 \setminus \{p\}$ (connected) onto $f(\mathbb R^2) \setminus \{f(p)\}$. $f(\mathbb R^2)$ is a connected subset of $\mathbb R$ containing more than one point, hence an interval with $f(p)$ an interior point for suitable $p$; removing it disconnects the interval, but the image of a connected set is connected.

</details>

<details><summary>CC.12</summary>

If $X$ is not totally bounded, some $\varepsilon$ has no finite $\varepsilon$-net; choose $x_1$, then $x_{n+1}$ outside $B(x_1, \varepsilon) \cup \cdots \cup B(x_n, \varepsilon)$. The points are pairwise $\ge \varepsilon$ apart, so no subsequence is Cauchy, let alone convergent.

</details>

<details><summary>CC.13</summary>

Given an open cover of $X^*$, some member contains $\infty$, so it is $X^* \setminus K$ with $K$ compact; finitely many others cover $K$. Stereographic projection from the north pole is a homeomorphism $S^n \setminus \{N\} \to \mathbb R^n$, extended by $N \mapsto \infty$; it is a continuous bijection from the compact $S^n$ onto the Hausdorff $(\mathbb R^n)^*$, hence a homeomorphism.

</details>

<details><summary>CC.14</summary>

On $[0, R]$, $|x^2 - y^2| = |x + y||x - y| \le 2R|x - y|$, so $\delta = \varepsilon/2R$. On $[0, \infty)$, $|(x + \delta)^2 - x^2| = 2x\delta + \delta^2$ exceeds any $\varepsilon$ for large $x$. Theorem 7 needs a compact domain; $[0, R]$ is compact and $[0, \infty)$ is not.

</details>

<details><summary>CC.15</summary>

$p(-2) = -1$, $p(0) = 1$, $p(1) = -1$, $p(2) = 3$: roots in $(-2, 0)$, $(0, 1)$, $(1, 2)$, namely $2\cos(2\pi/9) \approx 1.532$, $2\cos(4\pi/9) \approx 0.347$, $2\cos(8\pi/9) \approx -1.879$. Each step halves the bracket, so from length 1 to $10^{-12}$ takes $\lceil 12\log_2 10\rceil = 40$ steps, whatever the function: bisection uses only signs.

</details>
