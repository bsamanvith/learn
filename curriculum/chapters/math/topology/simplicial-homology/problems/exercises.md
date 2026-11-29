# Exercises SH: Simplicial homology

🟢 warm-up · 🟡 core · 🔴 stretch · 🟣 proof · 🔁 callback · 💻 code. Solutions at the bottom.

---

### SH.1 🟢 Boundaries
Compute $\partial[0, 1, 2, 3]$ and $\partial\partial[0, 1, 2, 3]$.

### SH.2 🟢 Counting
Find the Betti numbers of: two disjoint circles; a theta graph (two vertices joined by three edges, subdivided to be simplicial); the theta graph with one of its two bounded regions filled in; the 1-skeleton of the tetrahedron.

### SH.3 🟢 Euler characteristic
A polyhedral surface is built from 12 pentagons and 20 hexagons, three faces meeting at each vertex (a football). Find $V$, $E$ and $\chi$.

### SH.4 🟡 Matrices
Write the matrices of $\partial_1$ and $\partial_2$ for the boundary of the tetrahedron, with the triangles oriented $[1,2,3], [0,2,3], [0,1,3], [0,1,2]$, and find their ranks.

### SH.5 🟡 The Möbius band
Triangulate the Möbius band with 5 triangles and compute its homology. What is the homology of its boundary circle, and what does the inclusion of the boundary do on $H_1$?

### SH.6 🟡 Wedges and disjoint unions
Show that $H_k(K\sqcup L) = H_k(K)\oplus H_k(L)$, and that for a wedge (two complexes sharing one vertex) $\tilde H_k(K\vee L) = \tilde H_k(K)\oplus\tilde H_k(L)$.

### SH.7 🟡 Genus from a triangulation
A closed orientable surface is triangulated with $V$ vertices. Show $E = 3F/2$ and $\chi = V - F/2$. Using $E \le \binom V2$, show $V \ge \frac{7 + \sqrt{49 - 24\chi}}2$, and deduce that the torus needs at least 7 vertices.

### SH.8 🟡 Torsion by Smith form
For the 2-cell of $\mathbb RP^2$ glued along $a^2$, and for the Klein bottle glued along $aba^{-1}b$, compute $\partial_2$ in the cellular chain complex and the homology.

### SH.9 🟣 Cones are acyclic
Let $CK$ be the cone on $K$ (add a vertex $v$ and every simplex $\sigma\cup\{v\}$). Show that $c \mapsto [v, c]$ satisfies $\partial[v, c] + [v, \partial c] = c$ for $c$ in positive degree, and deduce $\tilde H_*(CK) = 0$.

### SH.10 🟣 Euler characteristic of products
Show $\chi(K\times L) = \chi(K)\chi(L)$ for cell complexes, and deduce $\chi(T^2) = 0$ and $\chi(S^2\times S^2) = 4$.

### SH.11 🟣 Brouwer in dimension $n$
Assume $\tilde H_{n-1}(S^{n-1}) \cong \mathbb Z$ and $\tilde H_*(D^n) = 0$. Prove that there is no retraction $D^n \to S^{n-1}$ and deduce Brouwer's fixed point theorem in dimension $n$.

### SH.12 🔴 $H_1$ and $\pi_1$
Compute $\pi_1$ and $H_1$ for the plane minus three points and for the genus-2 surface, and check $H_1 = \pi_1^{ab}$.

### SH.13 🔴 Mayer–Vietoris
Use Mayer–Vietoris with $A$, $B$ two overlapping cylinders to compute the homology of the torus, and with $A$ a Möbius band, $B$ a disc, to compute that of $\mathbb RP^2$.

### SH.14 🔁 Graphs and cycles
Show that the cycle space of a graph over $\mathbb Z/2$ (sets of edges with even degree at each vertex) has dimension $E - V + c$, where $c$ is the number of components, and that the fundamental cycles of a spanning forest form a basis.

### SH.15 💻 A homology calculator
Write a program that takes the maximal simplices of a complex and prints its Betti numbers over $\mathbb Q$ and $\mathbb Z/2$ and the torsion over $\mathbb Z$. Test it on the 6-vertex projective plane, whose triangles are $\{1,2,3\}, \{1,3,4\}, \{1,4,5\}, \{1,5,6\}, \{1,6,2\}, \{2,3,5\}, \{3,4,6\}, \{4,5,2\}, \{5,6,3\}, \{6,2,4\}$.

---

## Solutions

<details><summary>SH.1</summary>

$\partial[0,1,2,3] = [1,2,3] - [0,2,3] + [0,1,3] - [0,1,2]$. Then $\partial\partial$: each edge appears twice with opposite signs, e.g. $[2,3]$ from $[1,2,3]$ with $+$ and from $[0,2,3]$ with $-1\cdot+1$; the sum is 0.
</details>

<details><summary>SH.2</summary>

Two circles: $(2, 2)$. Theta graph: connected, $b_1 = E - V + 1$, and three arcs between two points give two independent loops: $(1, 2)$. Filling one region kills one loop: $(1, 1, 0)$. Tetrahedron's 1-skeleton: $V = 4$, $E = 6$, $b_1 = 6 - 4 + 1 = 3$: $(1, 3)$.
</details>

<details><summary>SH.3</summary>

$F = 32$. Each edge borders 2 faces: $E = (12\cdot5 + 20\cdot6)/2 = 90$. Each vertex is on 3 faces: $V = (60 + 120)/3 = 60$. $\chi = 60 - 90 + 32 = 2$: a sphere.
</details>

<details><summary>SH.4</summary>

Order edges $[0,1], [0,2], [0,3], [1,2], [1,3], [2,3]$. $\partial_1$ ($4\times6$) has columns $v_j - v_i$; rank 3. $\partial_2$ ($6\times4$): $\partial[1,2,3] = [2,3] - [1,3] + [1,2]$, $\partial[0,2,3] = [2,3] - [0,3] + [0,2]$, $\partial[0,1,3] = [1,3] - [0,3] + [0,1]$, $\partial[0,1,2] = [1,2] - [0,2] + [0,1]$. The alternating sum $[1,2,3] - [0,2,3] + [0,1,3] - [0,1,2]$ is in the kernel, and the kernel is 1-dimensional, so rank 3. Betti: $(1, 6 - 3 - 3, 4 - 3) = (1, 0, 1)$.
</details>

<details><summary>SH.5</summary>

Vertices $0, \ldots, 4$ and triangles $[0,1,2], [1,2,3], [2,3,4], [3,4,0], [4,0,1]$ (a strip whose ends are glued with a twist). $V = 5$, $E = 10$, $F = 5$, $\chi = 0$. There is no 2-cycle (any 2-cycle would need equal coefficients on adjacent triangles, and the twist forces the coefficient to equal its negative), so $b_2 = 0$, $b_0 = 1$, and $b_1 = 1$: $H_1 \cong \mathbb Z$, generated by the core circle. The boundary is a single circle (of length 5 edges) that goes round twice: the inclusion induces $\mathbb Z \to \mathbb Z$, $1 \mapsto \pm2$.
</details>

<details><summary>SH.6</summary>

For a disjoint union the chain complex is the direct sum, and so are kernels and images. For a wedge, $C_k(K\vee L) = C_k(K)\oplus C_k(L)$ for $k \ge 1$, and in degree 0 the two copies of the shared vertex are identified; reduced homology (augment by $C_0 \to \mathbb Z$) removes exactly that one extra class, giving $\tilde H_k(K\vee L) = \tilde H_k(K)\oplus\tilde H_k(L)$.
</details>

<details><summary>SH.7</summary>

Each triangle has 3 edges and each edge lies in 2 triangles: $2E = 3F$. Then $\chi = V - E + F = V - F/2$, so $E = 3(V - \chi)$. With $E \le V(V - 1)/2$: $V^2 - 7V + 6\chi \ge 0$, so $V \ge \frac{7 + \sqrt{49 - 24\chi}}2$. For the torus ($\chi = 0$), $V \ge 7$; the Möbius–Császár torus attains it ($V = 7$, $E = 21$, $F = 14$).
</details>

<details><summary>SH.8</summary>

$\mathbb RP^2$: one vertex, one edge $a$, one 2-cell with $\partial = 2a$. $H_2 = \ker(\cdot2) = 0$, $H_1 = \mathbb Z/2$, $H_0 = \mathbb Z$. Klein bottle: one vertex, edges $a, b$, $\partial_2 = a + b - a + b = 2b$. $H_2 = 0$, $H_1 = \mathbb Z\langle a, b\rangle/\langle 2b\rangle = \mathbb Z\oplus\mathbb Z/2$.
</details>

<details><summary>SH.9</summary>

$\partial[v, w_0, \ldots, w_k] = [w_0, \ldots, w_k] - [v, \partial(w_0, \ldots, w_k)]$, with $[v, \cdot]$ extended linearly (and $[v, w]$ for a vertex $w$, $[v, v] = 0$). So $\partial[v, c] + [v, \partial c] = c$ for $c \in C_k$, $k \ge 1$. If $z$ is a cycle, $z = \partial[v, z]$: every cycle in positive degree bounds. In degree 0, $w - v = \partial[v, w]$, so $\tilde H_0 = 0$.
</details>

<details><summary>SH.10</summary>

The cells of $K\times L$ are products $\sigma\times\tau$ of dimension $\dim\sigma + \dim\tau$, so $\chi(K\times L) = \sum_{p, q}(-1)^{p+q}n_p(K)n_q(L) = \chi(K)\chi(L)$. $\chi(S^1) = 0$ gives $\chi(T^2) = 0$; $\chi(S^2) = 2$ gives $\chi(S^2\times S^2) = 4$. (Products of simplicial complexes need a triangulation of each prism, but cellular homology has the same Euler characteristic.)
</details>

<details><summary>SH.11</summary>

If $r: D^n \to S^{n-1}$ retracts, with inclusion $i$, then $r\circ i = \mathrm{id}$, so $\mathrm{id} = r_*i_*$ on $\tilde H_{n-1}(S^{n-1}) = \mathbb Z$ factors through $\tilde H_{n-1}(D^n) = 0$: impossible. If $f: D^n \to D^n$ had no fixed point, send $x$ to where the ray from $f(x)$ through $x$ meets the boundary; this is continuous and fixes the boundary, a retraction.
</details>

<details><summary>SH.12</summary>

Plane minus three points: $\pi_1 = F_3$, free on loops round each point; $H_1 = \mathbb Z^3$, the abelianisation. Genus 2: $\pi_1 = \langle a_1, b_1, a_2, b_2 \mid [a_1, b_1][a_2, b_2]\rangle$; abelianising kills the relation, leaving $\mathbb Z^4 = H_1$.
</details>

<details><summary>SH.13</summary>

Torus $= A\cup B$, two cylinders ($\simeq S^1$) meeting in two disjoint cylinders. $0 \to H_2(T) \to H_1(A\cap B) = \mathbb Z^2 \xrightarrow{\alpha} H_1(A)\oplus H_1(B) = \mathbb Z^2 \to H_1(T) \to H_0(A\cap B) = \mathbb Z^2 \xrightarrow{\beta} \mathbb Z^2 \to H_0(T) \to 0$. $\alpha(x, y) = (x + y, -(x + y))$ has rank 1, kernel $\mathbb Z$: $H_2 = \mathbb Z$. $\beta$ has rank 1 with kernel $\mathbb Z$. So $H_1$ is an extension of $\ker\beta = \mathbb Z$ by $\operatorname{coker}\alpha = \mathbb Z$: $H_1 = \mathbb Z^2$. For $\mathbb RP^2$: $A \simeq S^1$, $B$ a disc, $A\cap B \simeq S^1$ (the boundary of the Möbius band), which maps to twice the core: $0 \to H_2 \to \mathbb Z \xrightarrow{(2, 0)} \mathbb Z\oplus0 \to H_1 \to 0$, so $H_2 = 0$ and $H_1 = \mathbb Z/2$.
</details>

<details><summary>SH.14</summary>

Over $\mathbb Z/2$, $Z_1 = \ker\partial_1$ is the set of edge sets with even degree everywhere, and $\operatorname{rank}\partial_1 = V - c$, so $\dim Z_1 = E - V + c$. A spanning forest has $V - c$ edges; each of the other $E - V + c$ edges closes a unique cycle in the forest. These cycles are independent (each contains its own non-forest edge and no other), so they are a basis.
</details>

<details><summary>SH.15</summary>

Use the functions in [`sims/homology.py`](../sims/homology.py): `simplicial`, `boundary`, `rank_q`, `rank_2` and `smith_diag`. The 6-vertex $\mathbb RP^2$ has $(V, E, F) = (6, 15, 10)$, $\chi = 1$, Betti numbers $(1, 0, 0)$ over $\mathbb Q$ and $(1, 1, 1)$ over $\mathbb Z/2$, and $\partial_2$ has Smith form with a single 2, so $H_1 = \mathbb Z/2$.
</details>
