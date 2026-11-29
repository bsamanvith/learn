# Exercises FX: Fixed-point theorems

🟢 warm-up · 🟡 core · 🔴 stretch · 🟣 proof · 🔁 callback · 💻 code. Solutions at the bottom.

---

### FX.1 🟢 Contractions or not?
Which are contractions, and of which sets? $x \mapsto \frac x3 + 2$ on $\mathbb R$; $x \mapsto \sqrt{x + 2}$ on $[0, \infty)$; $x \mapsto x^2$ on $[0, \frac13]$; $x \mapsto \sin x$ on $\mathbb R$.

### FX.2 🟢 One-dimensional Brouwer
Prove that every continuous $f: [a, b] \to [a, b]$ has a fixed point, and give a continuous $f: [0, 1] \to [0, 1]$ with exactly three.

### FX.3 🟢 Equilibria
Find all Nash equilibria of the prisoner's dilemma with payoffs (cooperate, cooperate) = $(3, 3)$, (defect, defect) = $(1, 1)$, (defect, cooperate) = $(5, 0)$.

### FX.4 🟡 How many steps?
For $T(x) = \frac12\cos x$ on $\mathbb R$, bound the number of iterations from $x_0 = 0$ needed to get within $10^{-10}$ of the fixed point, a priori; then compute it.

### FX.5 🟡 A linear system
Show that if $\|A\| < 1$ in some operator norm, then $x = Ax + b$ has a unique solution, and Jacobi's method converges for strictly diagonally dominant matrices.

### FX.6 🟡 Policy evaluation
For a fixed policy $\pi$, show that $T^\pi V = r^\pi + \gamma P^\pi V$ is a $\gamma$-contraction in the max norm and that $V^\pi = (I - \gamma P^\pi)^{-1}r^\pi$.

### FX.7 🟡 Sperner by hand
Subdivide a triangle into 4 small triangles by its midpoints. Show that every Sperner labelling has exactly one fully labelled cell. Then subdivide into 9 cells (points $(i, j, k)/3$ with $i + j + k = 3$) and find a Sperner labelling with exactly 3 fully labelled cells. Can there be exactly 2?

### FX.8 🟡 Mixed equilibria
Find the unique Nash equilibrium of the game with payoff matrix (row player) $\begin{pmatrix}3 & 0\\ 1 & 2\end{pmatrix}$ and (column player) $\begin{pmatrix}1 & 2\\ 3 & 0\end{pmatrix}$.

### FX.9 🟣 Hex
Prove that a game of Hex on an $n\times n$ board cannot end in a draw, by a door-counting argument like Sperner's. (Gale showed the converse: the Hex theorem implies Brouwer.)

### FX.10 🟣 Perron–Frobenius from Brouwer
Let $A$ be an $n\times n$ matrix with positive entries. Show that $p \mapsto \frac{pA}{\|pA\|_1}$ maps $\Delta^{n-1}$ to itself and deduce that $A$ has a positive left eigenvector with positive eigenvalue.

### FX.11 🟣 Edelstein
Let $X$ be a compact metric space and $f: X \to X$ with $d(f(x), f(y)) < d(x, y)$ whenever $x \ne y$. Show that $f$ has a unique fixed point and that every orbit converges to it. Why does $x + 1/x$ on $[1, \infty)$ not contradict this?

### FX.12 🔴 Fixed points of commuting maps
Show that if $T: X \to X$ on a complete space has $T^m$ a contraction for some $m \ge 1$, then $T$ has a unique fixed point. Use it to prove Picard–Lindelöf on the whole interval $[0, a]$ with the sup norm.

### FX.13 🔴 Lefschetz on the torus
A map $f: T^2 \to T^2$ induced by an integer matrix $A$ on $\mathbb R^2/\mathbb Z^2$ has Lefschetz number $\det(I - A)$. Check that $A = \begin{pmatrix}2&1\\1&1\end{pmatrix}$ has $|\det(I - A)| = 1$ fixed point, and count the fixed points of $A^2$.

### FX.14 🔁 Brouwer in the plane
Using $\pi_1(S^1) \cong \mathbb Z$, prove that there is no retraction $D^2 \to S^1$, and that every $2\times2$ matrix with positive entries has a positive eigenvector.

### FX.15 💻 Path following
Implement Sperner path following on the $n$-subdivided triangle for the map $p \mapsto pM$ of §4(e): enter through the boundary door on the side $\{p_3 = 0\}$ and walk through doors labelled $\{0, 1\}$ until reaching a fully labelled cell. Record how many cells the path visits for $n = 10, 20, 40, 80$.

---

## Solutions

<details><summary>FX.1</summary>

$x/3 + 2$: a contraction of $\mathbb R$ with $k = \frac13$; fixed point 3. $\sqrt{x + 2}$: derivative $\frac1{2\sqrt{x + 2}} \le \frac1{2\sqrt2} < 1$ on $[0, \infty)$, maps it into itself: contraction, fixed point 2. $x^2$ on $[0, \frac13]$: maps into $[0, \frac19]$ and $|2x| \le \frac23$: contraction, fixed point 0. $\sin x$: $|\sin x - \sin y| < |x - y|$ for $x \ne y$ but the ratio tends to 1 near 0, so not a contraction; it still has the unique fixed point 0, approached slowly ($x_n \sim \sqrt{3/n}$).
</details>

<details><summary>FX.2</summary>

$g(x) = f(x) - x$ has $g(a) \ge 0 \ge g(b)$; IVT. Three fixed points: $f(x) = 4x^3 - 6x^2 + 3x$, which maps $[0, 1]$ to itself (it is increasing, $f'(x) = 12x^2 - 12x + 3 = 3(2x - 1)^2 \ge 0$), and $f(x) = x$ iff $4x^3 - 6x^2 + 2x = 2x(2x - 1)(x - 1) = 0$: $x = 0, \frac12, 1$.
</details>

<details><summary>FX.3</summary>

Defect is strictly better for each player whatever the other does ($5 > 3$, $1 > 0$), so (defect, defect) is the unique equilibrium, pure or mixed, although (cooperate, cooperate) pays both more.
</details>

<details><summary>FX.4</summary>

$k = \frac12$, $x_1 - x_0 = \frac12$. A priori $\frac{(1/2)^n}{1/2}\cdot\frac12 = 2^{-n} < 10^{-10}$ needs $n \ge 34$. The fixed point is $x^* \approx 0.450184$, where $|T'(x^*)| = \frac12\sin x^* \approx 0.2175$; the error shrinks by about that factor per step, so about 16 steps suffice in practice.
</details>

<details><summary>FX.5</summary>

$T(x) = Ax + b$ has $\|Tx - Ty\| = \|A(x - y)\| \le \|A\|\|x - y\|$: Banach. For $Mx = c$ with $M = D + R$ ($D$ diagonal), Jacobi iterates $x \mapsto D^{-1}(c - Rx)$, with $A = -D^{-1}R$. Strict diagonal dominance means each row sum of $|D^{-1}R|$ is $< 1$: $\|A\|_\infty < 1$.
</details>

<details><summary>FX.6</summary>

$\|T^\pi V - T^\pi W\|_\infty = \gamma\|P^\pi(V - W)\|_\infty \le \gamma\|V - W\|_\infty$ since rows of $P^\pi$ are probability vectors. The fixed point solves $V = r^\pi + \gamma P^\pi V$, i.e. $(I - \gamma P^\pi)V = r^\pi$; $I - \gamma P^\pi$ is invertible because $\|\gamma P^\pi\|_\infty = \gamma < 1$ (Neumann series).
</details>

<details><summary>FX.7</summary>

Corners labelled 0, 1, 2; each midpoint has two allowed labels, so there are 8 labellings, and checking them, each has exactly one fully labelled cell (the centre when the midpoints get three different labels, otherwise one corner cell). For $n = 3$, label $(3,0,0) \mapsto 0$, $(0,3,0) \mapsto 1$, $(0,0,3) \mapsto 2$, and $(2,1,0) \mapsto 1$, $(1,2,0) \mapsto 0$, $(0,2,1) \mapsto 1$, $(0,1,2) \mapsto 1$, $(1,0,2) \mapsto 0$, $(2,0,1) \mapsto 2$, centre $(1,1,1) \mapsto 0$: three fully labelled cells. Exactly 2 is impossible: the count is always odd.
</details>

<details><summary>FX.8</summary>

No pure equilibrium: check the four cells. Mixed: the row player plays top with probability $p$ to make the column player indifferent: $1\cdot p + 3(1 - p) = 2p + 0$, so $p = \frac34$. The column player plays left with probability $q$: $3q = q + 2(1 - q)$, so $q = \frac12$. Payoffs: row $\frac32$, column $\frac32$.
</details>

<details><summary>FX.9</summary>

Fill the board completely. Colour the four edges by the player who must connect them. Start on the boundary between a corner's two colours and follow the path of cell edges that has a red cell on one side and a blue cell on the other (a "door" path). Each hexagon vertex has three cells round it, so the path continues uniquely, cannot cycle, and must exit at another corner where colours change. The red cells along one side of the path form a connected red chain, as do the blue cells on the other side, and the corners it joins force one of them to connect that player's two edges.
</details>

<details><summary>FX.10</summary>

$pA$ has positive entries for $p \in \Delta^{n-1}$, so normalising is continuous and lands in the simplex. Brouwer gives $p = \frac{pA}{\|pA\|_1}$, i.e. $pA = \lambda p$ with $\lambda = \|pA\|_1 > 0$; and $p = pA/\lambda$ has positive entries.
</details>

<details><summary>FX.11</summary>

$g(x) = d(x, f(x))$ is continuous on the compact $X$, so it attains its minimum at some $x_0$. If $f(x_0) \ne x_0$ then $g(f(x_0)) = d(f(x_0), f(f(x_0))) < d(x_0, f(x_0)) = g(x_0)$, a contradiction; so $x_0$ is fixed, and two fixed points $x \ne y$ would give $d(x, y) < d(x, y)$. For convergence, $d(x_n, x_0)$ is decreasing, with limit $c$; a subsequence $x_{n_j} \to z$ with $d(z, x_0) = c$ and $d(f(z), x_0) = c$ too (as $x_{n_j + 1} \to f(z)$), forcing $z = x_0$ and $c = 0$. $[1, \infty)$ is not compact.
</details>

<details><summary>FX.12</summary>

Let $x^*$ be the fixed point of $S = T^m$. Then $S(Tx^*) = T(Sx^*) = Tx^*$, so $Tx^*$ is also a fixed point of $S$; by uniqueness $Tx^* = x^*$. Any fixed point of $T$ is one of $S$, so it is unique. For Picard: $|\Phi^my(t) - \Phi^mz(t)| \le \frac{(Lt)^m}{m!}\|y - z\|_\infty$ by induction, and $\frac{(La)^m}{m!} < 1$ for large $m$.
</details>

<details><summary>FX.13</summary>

$I - A = \begin{pmatrix}-1&-1\\-1&0\end{pmatrix}$, determinant $-1$: one fixed point (the origin; $A$ is the cat map). $A^2 = \begin{pmatrix}5&3\\3&2\end{pmatrix}$, $\det(I - A^2) = (1 - 5)(1 - 2) - 9 = -5$: five fixed points, the points of period 1 or 2.
</details>

<details><summary>FX.14</summary>

A retraction $r$ with inclusion $i$ would give $r_*i_* = \mathrm{id}_{\mathbb Z}$ factoring through $\pi_1(D^2) = 0$. For the matrix: $v \mapsto Av/|Av|$ maps the quarter-circle arc $\{v \ge 0, |v| = 1\}$ (homeomorphic to $[0, 1]$) to itself; a fixed point is a positive eigenvector. (Even the 1-dimensional Brouwer suffices here.)
</details>

<details><summary>FX.15</summary>

Store labels on the grid as in [`sims/fixed_points.py`](../sims/fixed_points.py). Start at the boundary edge on $\{p_3 = 0\}$ with labels $\{0, 1\}$ (one exists by the 1-D Sperner lemma); repeatedly move into the neighbouring cell through the other $\{0, 1\}$ door. The path length grows roughly linearly with $n$ (the path crosses the triangle), so the work is about $n$ cells rather than all $n^2$; the end cell lies within about $1.5/n$ of $\pi = (0.38, 0.34, 0.28)$.
</details>
