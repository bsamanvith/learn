# Exercises: graphs and spectral graph theory

🟢 warm-up · 🟡 core · 🔴 stretch · 🟣 proof · 🔁 callback · 💻 code. Solutions at the bottom.

---

### SG.1 🟢 The smallest path
Write $A$, $D$ and $L$ for the path on 3 vertices, find the Laplacian eigenvalues and eigenvectors, and check $\operatorname{tr}L = 2m$.

### SG.2 🟢 Triangles in K_n
The adjacency spectrum of $K_n$ is $n - 1$ once and $-1$ with multiplicity $n - 1$. Use it to count the triangles of $K_n$.

### SG.3 🟢 Complete bipartite graphs
Show that $K_{a,b}$ has Laplacian eigenvalues $0$, $a$ (multiplicity $b - 1$), $b$ (multiplicity $a - 1$) and $a + b$. Count the spanning trees of $K_{2,3}$ with the matrix-tree theorem, and check by listing them.

### SG.4 🟡 Products of graphs
The Cartesian product $G\,\square\,H$ has vertex set $V_G\times V_H$, with $(g, h) \sim (g', h)$ when $g \sim g'$ and $(g, h) \sim (g, h')$ when $h \sim h'$. Show that $L_{G\square H} = L_G\otimes I + I\otimes L_H$, so its eigenvalues are $\lambda_i + \mu_j$. Derive the spectrum of the $r\times c$ grid and of the hypercube $Q_d$.

### SG.5 🟡 Regular graphs
For a $d$-regular graph, show that $\mathcal L = L/d$ and that the random walk, the Laplacian and the adjacency matrix share eigenvectors. Find the normalised $\lambda_2$ of the Petersen graph and its lazy-walk relaxation time.

### SG.6 🟡 Cheeger by hand
Two triangles $\{1, 2, 3\}$ and $\{4, 5, 6\}$ are joined by the edge $34$. The normalised Laplacian has $\lambda_2 = 0.2047$ and $D^{-1/2}u_2 \propto (0.315, 0.315, 0.186, -0.186, -0.315, -0.315)$. Run the sweep cut, compute its conductance, and check both sides of Cheeger's inequality.

### SG.7 🟣 Fiedler's bound
Prove $\lambda_2(L) \le \frac n{n - 1}\min_id_i$. Which graphs attain it?

### SG.8 🟣 Random walks and bipartite graphs
Prove that $\pi_i = d_i/2m$ is stationary for $P = D^{-1}A$ and that the chain is reversible. Show that $P$ has eigenvalues $1 - \lambda_i(\mathcal L)$, and that $-1$ is an eigenvalue of $P$ if and only if some component of $G$ is bipartite.

### SG.9 🟣 Adding edges
Prove that adding an edge to a graph never decreases any eigenvalue of $L$, so in particular $\lambda_2$ (algebraic connectivity) is monotone under adding edges. Is the same true for the normalised Laplacian?

### SG.10 🟡 Mixing on long cycles
The lazy walk on $C_{80}$ needs 608 steps to reach total variation $\frac14$. Predict the number for $C_{1000}$ from the spectral gap, and explain why the cycle mixes in order $n^2$ steps while the hypercube with $2^d$ vertices needs order $d\log d$.

### SG.11 🟡 Resistance on a cycle
Show that the effective resistance between two vertices $k$ apart on $C_n$ is $\frac{k(n - k)}n$, and find the expected commute time between opposite vertices. Check Foster's theorem.

### SG.12 🔴 Why the Fiedler vector sees communities
For the two-block stochastic block model with $n$ vertices, blocks of size $n/2$, and probabilities $p > q$, compute the eigenvalues and eigenvectors of $\mathbb E[A]$ (ignore the diagonal). Explain, using the Davis–Kahan theorem (eigenvectors move by at most $\lVert E\rVert/\text{gap}$), why the sign of the second eigenvector recovers the blocks when $(p - q)n$ is large compared with $\sqrt{np}$, and compute the Kesten–Stigum threshold $p_{\text{out}}$ for $n = 200$, $p_{\text{in}} = 0.1$.

### SG.13 🔁 A GCN on three vertices
For the path on 3 vertices with self-loops added, compute $\hat A = \tilde D^{-1/2}(A + I)\tilde D^{-1/2}$, its eigenvalues and top eigenvector, and the limit of $\hat A^kx$ for $x = (1, 0, -1)$ and $x = (1, 0, 0)$. Relate this to oversmoothing (<a href="/ml/arch/gnns/">GNNs</a>).

### SG.14 💻 Spectral clustering from scratch
(a) Generate stochastic block models with 3 blocks of 100, $p_{\text{in}} = 0.1$ and several $p_{\text{out}}$. Embed with the first 3 eigenvectors of $\mathcal L$ (rows normalised), cluster with $k$-means, and plot accuracy against $p_{\text{out}}$.
(b) For graphs with at most 14 vertices, compute $\phi(G)$ by brute force and verify Cheeger for 200 random graphs. Which graphs come closest to each bound?
(c) Denoise a smooth signal on a random geometric graph with $e^{-tL}$ and $(I + tL)^{-1}$, choosing $t$ by holding out vertices.

---

## Solutions

**SG.1** $A = \begin{pmatrix}0&1&0\\1&0&1\\0&1&0\end{pmatrix}$, $D = \operatorname{diag}(1, 2, 1)$, $L = \begin{pmatrix}1&-1&0\\-1&2&-1\\0&-1&1\end{pmatrix}$. Eigenvalues $0$ with $(1, 1, 1)$, $1$ with $(1, 0, -1)$, $3$ with $(1, -2, 1)$. $\operatorname{tr}L = 4 = 2m$.

**SG.2** $\frac16\operatorname{tr}A^3 = \frac16\big((n - 1)^3 - (n - 1)\big) = \frac{(n - 1)n(n - 2)}6 = \binom n3$.

**SG.3** A vector that is 0 on side $B$ and sums to 0 on side $A$ satisfies $(Lx)_i = bx_i$ on $A$ (each vertex in $A$ has degree $b$ and its neighbours have $x = 0$) and $(Lx)_j = -\sum_{i\in A}x_i = 0$ on $B$: eigenvalue $b$, multiplicity $a - 1$. Symmetrically $a$ with multiplicity $b - 1$. With $\mathbf 1$ for 0, the last eigenvalue is $\operatorname{tr}L - (a - 1)b - (b - 1)a = 2ab - 2ab + a + b = a + b$, with eigenvector $b$ on $A$ and $-a$ on $B$. Spanning trees: $\frac1{a+b}a^{b-1}b^{a-1}(a + b) = a^{b-1}b^{a-1}$; for $K_{2,3}$, $2^2\cdot3 = 12$. Listing: a spanning tree has 4 edges; the 3 vertices of the side of size 3 each attach to one or both of the 2 others, and exactly one of them attaches to both (to connect the two), with $3\cdot2^2 = 12$ choices.

**SG.4** $L_{G\square H}$ acting on $x \in \mathbb R^{V_G}\otimes\mathbb R^{V_H}$ sums differences along $G$-edges (with $h$ fixed), which is $L_G\otimes I$, and along $H$-edges, $I\otimes L_H$. These commute, and $u_i\otimes v_j$ is an eigenvector with eigenvalue $\lambda_i + \mu_j$. Grid $= P_r\,\square\,P_c$: $4 - 2\cos\frac{\pi a}r - 2\cos\frac{\pi b}c$ for $0 \le a < r$, $0 \le b < c$. $Q_d = K_2\,\square\cdots\square\,K_2$ with $K_2$ eigenvalues $0, 2$: eigenvalues $2k$, multiplicity $\binom dk$.

**SG.5** $D = dI$, so $\mathcal L = I - A/d = L/d$ and $P = A/d$; all are polynomials in $A$. Petersen: $L$ eigenvalues $0, 2, 5$, so $\lambda_2(\mathcal L) = 2/3$, the lazy gap is $1/3$ and the relaxation time is 3 steps.

**SG.6** Sorted by the vector: $\{1, 2\}$, $\{3\}$, then $\{4\}$, $\{5, 6\}$ (ties broken arbitrarily). Prefixes: $\{1\}$: $\phi = 2/2 = 1$; $\{1, 2\}$: cut 2 ($13$, $23$), vol 4, $\phi = 0.5$; $\{1, 2, 3\}$: cut 1, vol $2 + 2 + 3 = 7$, $\phi = 1/7 = 0.143$; larger prefixes are symmetric. The sweep cut is the bridge, $\phi = 0.143$. Cheeger: $0.102 \le 0.143 \le \sqrt{0.409} = 0.640$. (Brute force confirms $\phi(G) = 1/7$.)

**SG.7** Test Theorem 2 with $x = e_i - \frac1n\mathbf 1$, which is orthogonal to $\mathbf 1$. Since $L\mathbf 1 = 0$, $x^\top Lx = e_i^\top Le_i = d_i$, and $x^\top x = 1 - \frac1n$. So $\lambda_2 \le \frac{n}{n - 1}d_i$ for every $i$. $K_n$ attains it: $\lambda_2 = n = \frac n{n - 1}(n - 1)$.

**SG.8** $(\pi P)_j = \sum_i\frac{d_i}{2m}\frac{A_{ij}}{d_i} = \frac{d_j}{2m}$; $\pi_iP_{ij} = \frac{A_{ij}}{2m}$ is symmetric. $P = D^{-1/2}(I - \mathcal L)D^{1/2}$ is similar to $I - \mathcal L$. Eigenvalue $-1$ of $P$ means $\lambda = 2$ for $\mathcal L$; by quick check 3 in the text, $x^\top\mathcal Lx = 2x^\top x$ forces $y_i = -y_j$ on every edge for $y = D^{-1/2}x$, so on a component where $y \ne 0$, $\lvert y\rvert$ is constant and its sign alternates along edges: a 2-colouring, so the component is bipartite. Conversely, on a bipartite component, $y = \pm1$ by side gives $\lambda = 2$.

**SG.9** $L' = L + (e_i - e_j)(e_i - e_j)^\top \succeq L$, so $x^\top L'x \ge x^\top Lx$ for every $x$, and Courant–Fischer ($\lambda_k = \min_{\dim U = k}\max_{x\in U}R(x)$) gives $\lambda_k(L') \ge \lambda_k(L)$. For $\mathcal L$ it can fail, because adding an edge changes the degrees and hence the weights: joining the two leaves of a path on 3 vertices gives the triangle, and $\lambda_2(\mathcal L)$ goes from 1 to $\frac32$ (up); but joining two leaves of the star $K_{1,3}$ lowers $\lambda_2(\mathcal L)$ from $1$ to $0.771$: the new edge raises those two degrees, and the remaining leaf is now relatively weakly attached.

**SG.10** $\gamma = \frac12(2 - 2\cos\frac{2\pi}n) \approx \frac{2\pi^2}{n^2}$, so mixing scales like $n^2$: $608\times(1000/80)^2 \approx 95{,}000$ steps. On the cycle, the walk is a diffusion that must spread a distance $n/2$, which takes order $n^2$ steps. On $Q_d$ the gap is $1/d$ and each coordinate is refreshed after about $d\log d$ steps (coupon collector).

**SG.11** Two paths of lengths $k$ and $n - k$ in parallel: $\frac{k(n - k)}{k + (n - k)} = \frac{k(n - k)}n$. Opposite vertices ($n$ even): $n/4$. Commute time $2mR = 2n\cdot\frac n4 = \frac{n^2}2$. Foster: $n$ edges each with $R = \frac{n - 1}n$, total $n - 1$.

**SG.12** $\mathbb E[A] = \frac{p + q}2\mathbf 1\mathbf 1^\top + \frac{p - q}2\sigma\sigma^\top$ (plus a diagonal correction), with $\sigma = \pm1$ by block. Eigenvalues $\frac{n(p + q)}2$ with $\mathbf 1$ and $\frac{n(p - q)}2$ with $\sigma$, all others 0. The noise $E = A - \mathbb E A$ has $\lVert E\rVert = O(\sqrt{np})$ with high probability, so by Davis–Kahan the second eigenvector of $A$ is within angle $O(\sqrt{np}/(n(p - q)))$ of $\sigma/\sqrt n$, which means only a small fraction of signs can be wrong when $n(p - q) \gg \sqrt{np}$. For the Laplacian the same argument applies after normalising degrees. Kesten–Stigum: with $a = np$, $b = nq$, detection is possible iff $(a - b)^2 > 2(a + b)$. For $n = 200$, $a = 20$: $(20 - b)^2 = 2(20 + b)$ gives $b = 12$, so $p_{\text{out}} = 0.06$, matching the simulation's collapse there.

**SG.13** $\tilde d = (2, 3, 2)$, $\hat A = \begin{pmatrix}\frac12 & \frac1{\sqrt6} & 0\\ \frac1{\sqrt6} & \frac13 & \frac1{\sqrt6}\\ 0 & \frac1{\sqrt6} & \frac12\end{pmatrix}$, eigenvalues $1, \frac12, -\frac16$, top eigenvector $\propto(\sqrt2, \sqrt3, \sqrt2)$, i.e. $(0.535, 0.655, 0.535)$. $(1, 0, -1)$ is the eigenvector for $\frac12$, so $\hat A^kx = 2^{-k}x \to 0$: the difference between the ends is erased. $(1, 0, 0)$ converges to its projection on the top eigenvector, $\frac{\sqrt2}{7}(\sqrt2, \sqrt3, \sqrt2) = (0.286, 0.350, 0.286)$: every vertex ends up with the same value up to the degree factor, which is oversmoothing.

**SG.14** See `sims/spectral.py` for the building blocks (`fiedler`, `sweep`, `conductance`, the filters). Expect near-perfect accuracy at small $p_{\text{out}}$ and a collapse to chance as $p_{\text{out}}$ approaches the threshold. Paths and cycles come closest to the upper Cheeger bound up to constants; complete graphs and two cliques with a bridge come closest to the lower one.
