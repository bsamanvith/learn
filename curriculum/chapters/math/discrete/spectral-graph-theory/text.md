# Graphs and spectral graph theory

The tour recovered hidden communities from one eigenvector, counted triangles and spanning trees with traces and determinants, watched eigenvectors on graphs, timed random walks and smoothed a noisy signal with a Laplacian filter. This text proves why those tools work. It derives the Laplacian quadratic form and what its kernel says about connectivity, proves the variational characterisation of $\lambda_2$ and both sides of Cheeger's inequality, bounds random-walk convergence by the spectral gap, states and sketches the matrix-tree theorem, connects the pseudoinverse of $L$ to electrical networks, and treats Laplacian polynomials as filters.

- **Matrices of a graph.** Adjacency powers count walks, and the spectrum counts closed walks.
- **The Laplacian.** $x^\top Lx = \sum_{ij\in E}(x_i - x_j)^2$, so $L \succeq 0$ and its kernel counts components.
- **Cheeger.** $\frac{\lambda_2}2 \le \phi(G) \le \sqrt{2\lambda_2}$, and the Fiedler vector's sweep cut achieves the upper bound.
- **Random walks.** The lazy walk approaches stationarity like $(1 - \lambda_2/2)^t$.
- **Signals and filters.** Eigenvectors are graph frequencies, polynomials of $L$ are local filters, and GCN layers are one of them.

Every number is checked by [`sims/spectral.py`](/math/discrete/spectral-graph-theory/sims/spectral/).

Notation: $G = (V, E)$ is an undirected graph with $n$ vertices and $m$ edges, $A$ its adjacency matrix, $d_i$ the degree of $i$, $D = \operatorname{diag}(d)$, $L = D - A$ the Laplacian, $\mathcal L = I - D^{-1/2}AD^{-1/2}$ the normalised Laplacian, and $0 = \lambda_1 \le \lambda_2 \le \cdots \le \lambda_n$ the eigenvalues of whichever Laplacian is under discussion. $\mathbf 1$ is the all-ones vector and $\operatorname{vol}S = \sum_{i\in S}d_i$. Symmetric matrices and Rayleigh quotients are from <Ref to="math/linalg/spectral-theorem#rayleigh">the spectral theorem</Ref>, and Markov chain convergence from <Ref to="math/probability/markov-chains#convergence">Markov chains</Ref>.

## 1. Hook: a cut you cannot search for

To split 200 vertices into two groups of 100 with as few edges between them as possible, you could try all $\binom{200}{100} \approx 9\times10^{58}$ splits. Minimum bisection is NP-hard, and so is minimum conductance. Yet in the tour one symmetric eigenvalue problem recovered planted communities exactly when the signal was strong. The reason is that the best cut is the minimum of a quadratic form over $\pm1$ vectors, and dropping the $\pm1$ constraint leaves an eigenvalue problem whose answer is close to the cut whenever the cut is good. Cheeger's inequality makes "close" precise.

## 2. Intuition: smooth functions and bottlenecks

Think of $x \in \mathbb R^V$ as a temperature at each vertex. $x^\top Lx$ is the total squared temperature difference across edges, a measure of roughness. The smoothest nonconstant temperature profile (minimising roughness at fixed variance) is the second eigenvector. If the graph has a bottleneck, the cheapest way to vary is to be hot on one side and cold on the other, changing only across the few bottleneck edges, so the second eigenvector reveals the bottleneck. Heat flow $\dot x = -Lx$ and random walks both struggle to cross bottlenecks, which is why $\lambda_2$ also controls how fast they equilibrate.

## 3. Definition

For a graph $G$ define:

- the **adjacency matrix** $A$, with $A_{ij} = 1$ if $ij \in E$ and 0 otherwise (weighted graphs use weights $w_{ij} \ge 0$);
- the **Laplacian** $L = D - A$, so $(Lx)_i = \sum_{j\sim i}(x_i - x_j)$;
- the **normalised Laplacian** $\mathcal L = D^{-1/2}LD^{-1/2} = I - D^{-1/2}AD^{-1/2}$ (for graphs without isolated vertices);
- the **random-walk matrix** $P = D^{-1}A$ and the **lazy walk** $W = \frac12(I + P)$;
- the **conductance** of $\emptyset \ne S \subsetneq V$, $\phi(S) = \frac{\lvert E(S, \bar S)\rvert}{\min(\operatorname{vol}S, \operatorname{vol}\bar S)}$, and of the graph, $\phi(G) = \min_S\phi(S)$.

Since $\mathcal L$ is similar to $I - P$ ($P = D^{-1/2}(I - \mathcal L)D^{1/2}$), the walk's eigenvalues are $1 - \lambda_i(\mathcal L) \in [-1, 1]$, and the lazy walk's are $1 - \lambda_i/2 \in [0, 1]$.

## 4. Worked examples

**(a) Walks and triangles.** $(A^k)_{ij} = \sum_{i_1,\dots,i_{k-1}}A_{ii_1}A_{i_1i_2}\cdots A_{i_{k-1}j}$ counts sequences of $k$ edges from $i$ to $j$. Each triangle gives 6 closed walks of length 3 (3 starting points, 2 directions), so triangles $= \operatorname{tr}A^3/6$:

| graph | triangles | $\operatorname{tr}A^4$ | adjacency spectrum |
|---|---|---|---|
| $K_4$ | 4 | 84 | $3, (-1)^{(3)}$ |
| Petersen | 0 | 150 | $3, 1^{(5)}, (-2)^{(4)}$ |
| $C_5$ | 0 | 30 | $2, 0.618^{(2)}, (-1.618)^{(2)}$ |
| cube $Q_3$ | 0 | 168 | $3, 1^{(3)}, (-1)^{(3)}, -3$ |

Since $\operatorname{tr}A^k = \sum_i\lambda_i^k$, the spectrum determines these counts: $3^4 + 5 + 4\cdot16 = 150$ for Petersen. The cube's spectrum is symmetric about 0 because it is bipartite.

**(b) Components.** For a triangle plus a disjoint path on 4 vertices, the Laplacian eigenvalues are $0, 0, 0.586, 2, 3, 3, 3.414$: two zeros, one per component. The triangle contributes $0, 3, 3$ and the path $0, 2 - \sqrt2, 2, 2 + \sqrt2$. The simulation also checks $x^\top Lx = \sum_{ij\in E}(x_i - x_j)^2$ for a random $x$.

**(c) Cycles and paths.** On $C_n$, $L$ is circulant, so the Fourier vectors $x_j = e^{2\pi ikj/n}$ are eigenvectors: $(Lx)_j = (2 - e^{2\pi ik/n} - e^{-2\pi ik/n})x_j$, so $\lambda = 2 - 2\cos\frac{2\pi k}n$, each twice except $k = 0$ and $k = n/2$. Real eigenvectors are cosines and sines, which is what the lab's ring shows. $\lambda_2 = 2 - 2\cos\frac{2\pi}n \approx \frac{4\pi^2}{n^2}$: $0.382$ vs $0.395$ for $n = 10$, $0.00394654$ vs $0.00394784$ for $n = 100$. For the path $P_n$, $\lambda_k = 2 - 2\cos\frac{\pi(k - 1)}n$; $\lambda_2(P_{12}) = 0.068148$.

**(d) Complete graphs, hypercubes, Petersen.** $L(K_n) = nI - J$, so its eigenvalues are $0$ and $n^{(n-1)}$. The hypercube $Q_d$ has eigenvalues $2k$ with multiplicity $\binom dk$; for $Q_4$, $0, 2, 4, 6, 8$. The Petersen graph is 3-regular with $L = 3I - A$, so its Laplacian eigenvalues are $0, 2^{(5)}, 5^{(4)}$.

**(e) Spanning trees.** By the matrix-tree theorem (Theorem 6), deleting any row and column of $L$ and taking the determinant counts spanning trees:

| graph | spanning trees |
|---|---|
| $K_5$, $K_8$ | 125, 262,144 ($n^{n-2}$, Cayley) |
| $C_{10}$ | 10 |
| cube $Q_3$ | 384 |
| Petersen | 2000 |
| $4\times4$ grid | 100,352 |

Equivalently the count is $\frac1n\prod_{i\ge2}\lambda_i$: for Petersen, $\frac1{10}2^5 5^4 = 2000$.

**(f) Cheeger in action.** Two copies of $K_{10}$ joined by one edge have normalised $\lambda_2 = 0.01864$. The sweep cut along the Fiedler vector is exactly the two cliques, with $\phi = 1/91 = 0.01099$ (one cut edge; each side has volume $10\cdot9 + 1 = 91$), and $0.00932 \le 0.01099 \le 0.193$. On small graphs the simulation finds $\phi(G)$ by brute force over all subsets:

| graph | $\lambda_2/2$ | $\phi(G)$ | sweep cut | $\sqrt{2\lambda_2}$ |
|---|---|---|---|---|
| $C_{12}$ | 0.0670 | 0.1667 | 0.1667 | 0.5176 |
| Petersen | 0.3333 | 0.3333 | 0.4667 | 1.1547 |
| $3\times4$ grid | 0.1168 | 0.1765 | 0.1765 | 0.6834 |
| cube $Q_3$ | 0.3333 | 0.3333 | 0.3333 | 1.1547 |

For the cycle, $\phi$ is about $2.5$ times $\lambda_2/2$; the cycle is the standard example where the lower bound is loose by a factor of order $1/\sqrt{\lambda_2}$, so neither side of Cheeger can be improved in general. For Petersen and the cube the lower bound is tight. The Petersen sweep cut is not optimal, which is allowed: it is only guaranteed to be within $\sqrt{2\lambda_2}$.

**(g) Planted communities.** In the stochastic block model with two blocks of 100, $p_{\text{in}} = 0.1$, the sign of the Fiedler vector of $\mathcal L$ recovers the blocks with mean accuracy (over 20 graphs):

| $p_{\text{out}}$ | 0.01 | 0.03 | 0.05 | 0.06 | 0.07 | 0.09 |
|---|---|---|---|---|---|---|
| accuracy | 1.000 | 0.969 | 0.804 | 0.629 | 0.568 | 0.524 |
| $(a - b)^2 - 2(a + b)$ | 280 | 144 | 40 | 0 | −32 | −72 |

with $a = 200p_{\text{in}}$ and $b = 200p_{\text{out}}$. Below the Kesten–Stigum threshold $(a - b)^2 = 2(a + b)$, which here is $p_{\text{out}} = 0.06$, no algorithm can do better than chance as $n \to \infty$ (Mossel, Neeman and Sly). Above it, plain Laplacian eigenvectors work while the graph is dense enough; in very sparse graphs they are spoiled by high-degree vertices, and non-backtracking or Bethe-Hessian spectra are used instead.

**(h) Mixing.** Steps for the lazy walk, started at a vertex, to come within total variation $\frac14$ of $\pi$, against the spectral gap $\gamma = \lambda_2/2$:

| graph | $n$ | gap $\gamma$ | $1/\gamma$ | steps to TV $< \frac14$ |
|---|---|---|---|---|
| cycle | 20 | 0.02447 | 40.9 | 38 |
| cycle | 40 | 0.00616 | 162.4 | 152 |
| cycle | 80 | 0.00154 | 648.8 | 608 |
| $10\times10$ grid | 100 | 0.01430 | 69.9 | 83 |
| hypercube $Q_7$ | 128 | 0.14286 | 7.0 | 10 |
| $K_{128}$ | 128 | 0.50394 | 2.0 | 2 |
| barbell $2\times K_{10}$ | 20 | 0.00932 | 107.3 | 76 |

The cycle needs order $n^2$ steps (diffusive), the hypercube order $d\log d$ with $d = \log_2n$, the complete graph a constant. The relaxation time $1/\gamma$ predicts the mixing time to within a small factor in every row; Theorem 5 shows why it is an upper bound up to a $\log(1/\pi_{\min})$ factor.

**(i) Denoising a graph signal.** On a $30\times30$ grid, $f_{ij} = \sin(i/5) + \cos(j/7)$ is smooth: 99.91% of its energy lies in the 50 lowest of 900 Laplacian modes. Adding $\mathcal N(0, 0.5^2)$ noise (RMSE $0.489$) and filtering:

| $t$ | heat $e^{-tL}$ | Tikhonov $(I + tL)^{-1}$ |
|---|---|---|
| 0.5 | 0.160 | 0.211 |
| 1 | 0.118 | 0.159 |
| 2 | **0.115** | 0.133 |
| 4 | 0.154 | 0.146 |
| 8 | 0.231 | 0.199 |

Small $t$ leaves noise and large $t$ blurs the signal: the usual bias–variance trade-off, now in graph frequency. Tikhonov filtering solves $\min_g\lVert g - y\rVert^2 + t\,g^\top Lg$ and never needs eigenvectors. The GCN propagation matrix $\hat A = \tilde D^{-1/2}(A + I)\tilde D^{-1/2}$ applied $k$ times gives RMSE $0.225, 0.160, 0.114, 0.117, 0.156$ for $k = 1, 2, 5, 10, 20$. $I - \hat A$ is the normalised Laplacian of the graph with self-loops, with eigenvalues in $[0, 1.597]$, so $\hat A$ has eigenvalues in $[-0.597, 1]$ and its powers damp every mode except the constant one: deep stacks oversmooth.

**(j) Effective resistance.** Make each edge a 1-ohm resistor. The effective resistance between $i$ and $j$ is $R_{ij} = (e_i - e_j)^\top L^+(e_i - e_j)$ (Theorem 7). The simulation gives $9$ end to end on $P_{10}$ (series), $2.5$ between opposite vertices of $C_{10}$ (two paths of 5 in parallel), $0.2 = 2/n$ for any pair in $K_{10}$, and $0.6$ across a Petersen edge. Summing $R_{ij}$ over the 15 Petersen edges gives exactly $9 = n - 1$, Foster's theorem.

## 5. Faded example

Find the Laplacian spectrum of the star $K_{1,n-1}$ (a centre joined to $n - 1$ leaves), and its $\lambda_2$ and conductance.

1. $L = \begin{pmatrix}n - 1 & -\mathbf 1^\top\\ -\mathbf 1 & I\end{pmatrix}$. A vector that is 0 at the centre and sums to 0 on the leaves satisfies $Lx = x$: eigenvalue 1, multiplicity $n - 2$.
2. $\mathbf 1$ gives 0. The trace is $2(n - 1)$, so the last eigenvalue is $2(n - 1) - (n - 2) = n$.
3. *You finish:* find the eigenvector for $n$, the normalised $\lambda_2$, and $\phi(K_{1,n-1})$, and check Cheeger.

<details><summary>Solution</summary>

The eigenvector for $n$ is $x = (n - 1, -1, \dots, -1)$: $(Lx)_{\text{centre}} = (n - 1)^2 + (n - 1) = n(n - 1)$, and for a leaf $-(n - 1) - 1 = -n$. For $\mathcal L$: the centre has degree $n - 1$, leaves degree 1, and $\mathcal L$ has eigenvalues $0, 1^{(n-2)}, 2$ (the star is bipartite). So $\lambda_2 = 1$. Any single leaf $S$ has $\phi = 1/1 = 1$; any set of $k \le (n - 1)/2$ leaves has $\phi = 1$; including the centre, the complement is a set of leaves with the same ratio. So $\phi = 1$, and $\frac12 \le 1 \le \sqrt2$. A star has no bottleneck even though removing one vertex disconnects it: conductance counts edges, not vertices.

</details>

## 6. Quick checks

1. Why is $\mathbf 1$ always in the kernel of $L$?
2. What is $\operatorname{tr}L$, and what does it say about the average eigenvalue?
3. Why are the normalised Laplacian's eigenvalues at most 2, and when is 2 attained?

<details><summary>Answers</summary>

1. Each row of $L$ sums to $d_i - d_i = 0$.
2. $\operatorname{tr}L = \sum d_i = 2m$, so the average eigenvalue is the average degree.
3. $x^\top\mathcal Lx$ with $x = D^{1/2}y$ is $\sum_{ij\in E}(y_i - y_j)^2 \le 2\sum_{ij\in E}(y_i^2 + y_j^2) = 2\sum_id_iy_i^2 = 2x^\top x$. Equality needs $y_i = -y_j$ on every edge, which is possible on a nonzero $y$ exactly when a component is bipartite.

</details>

## 7. Theory

### Theorem 1 (the Laplacian quadratic form)

For every $x \in \mathbb R^n$, $x^\top Lx = \sum_{ij\in E}(x_i - x_j)^2$. Hence $L \succeq 0$, and $\ker L$ is spanned by the indicator vectors of the connected components; the multiplicity of the eigenvalue 0 is the number of components. The same holds for $\mathcal L$ with $\ker\mathcal L = D^{1/2}\ker L$.

*Proof.* $L = \sum_{ij\in E}(e_i - e_j)(e_i - e_j)^\top$: the edge term contributes $+1$ to positions $ii$ and $jj$ and $-1$ to $ij$ and $ji$, which sums to $D - A$. So $x^\top Lx = \sum_{ij\in E}((e_i - e_j)^\top x)^2$. If $Lx = 0$ then $x^\top Lx = 0$, so $x_i = x_j$ on every edge and hence along every path: $x$ is constant on components. Conversely, component indicators are in the kernel, and they are linearly independent. For $\mathcal L = D^{-1/2}LD^{-1/2}$, $\mathcal Lx = 0$ iff $LD^{-1/2}x = 0$. $\square$

### Theorem 2 (Courant–Fischer for λ₂)

$$\lambda_2(L) = \min_{x\perp\mathbf 1,\,x\ne0}\frac{\sum_{ij\in E}(x_i - x_j)^2}{\sum_ix_i^2},\qquad \lambda_2(\mathcal L) = \min_{y\ne0,\;\sum_id_iy_i = 0}\frac{\sum_{ij\in E}(y_i - y_j)^2}{\sum_id_iy_i^2},$$

and $\lambda_2 > 0$ if and only if $G$ is connected (Fiedler's *algebraic connectivity*). The minimisers are the second eigenvectors; for $\mathcal L$ the minimising $y = D^{-1/2}u_2$ is the vector the lab colours by.

*Proof.* For a symmetric matrix with orthonormal eigenvectors $u_1, \dots, u_n$, write $x = \sum c_iu_i$; then $\frac{x^\top Mx}{x^\top x} = \frac{\sum\lambda_ic_i^2}{\sum c_i^2}$, which is at least $\lambda_2$ when $c_1 = 0$, with equality at $u_2$. For $L$, $u_1 = \mathbf 1/\sqrt n$. For $\mathcal L$, $u_1 \propto D^{1/2}\mathbf 1$, and substituting $x = D^{1/2}y$ turns $x \perp D^{1/2}\mathbf 1$ into $\sum d_iy_i = 0$ and $x^\top\mathcal Lx$ into $y^\top Ly$. Connectivity is Theorem 1. $\square$

### Theorem 3 (Cheeger's inequality)

For a connected graph and the normalised Laplacian, $\frac{\lambda_2}2 \le \phi(G) \le \sqrt{2\lambda_2}$. Moreover, ordering vertices by $y = D^{-1/2}u_2$ and taking the best set of the form $\{i : y_i \le \tau\}$ gives a set with $\phi(S) \le \sqrt{2\lambda_2}$.

*Proof of the lower bound.* Take $S$ with $\phi(S) = \phi(G)$, and test Theorem 2 with $y = \frac{\mathbf 1_S}{\operatorname{vol}S} - \frac{\mathbf 1_{\bar S}}{\operatorname{vol}\bar S}$, which satisfies $\sum d_iy_i = 1 - 1 = 0$. Only cut edges contribute to the numerator, each $(\frac1{\operatorname{vol}S} + \frac1{\operatorname{vol}\bar S})^2$. The denominator is $\frac1{\operatorname{vol}S} + \frac1{\operatorname{vol}\bar S}$. So

$$\lambda_2 \le \lvert E(S, \bar S)\rvert\Big(\frac1{\operatorname{vol}S} + \frac1{\operatorname{vol}\bar S}\Big) \le \frac{2\lvert E(S, \bar S)\rvert}{\min(\operatorname{vol}S, \operatorname{vol}\bar S)} = 2\phi(G).\;\square$$

*Proof sketch of the upper bound.* Shift $y$ by a constant so that the median by volume is 0 (this does not increase the Rayleigh quotient on the side we keep), keep its positive part $z$ (or negative part), which has Rayleigh quotient at most $\lambda_2$. Choose a threshold $\tau$ with $\tau^2$ uniform on $[0, \max z_i^2]$. Then $\mathbb E\lvert E(S_\tau, \bar S_\tau)\rvert \le \sum_{ij\in E}\lvert z_i^2 - z_j^2\rvert$, which by Cauchy–Schwarz is at most $\sqrt{\sum(z_i - z_j)^2}\sqrt{\sum(z_i + z_j)^2} \le \sqrt{\lambda_2\sum d_iz_i^2}\sqrt{2\sum d_iz_i^2}$, while $\mathbb E\operatorname{vol}S_\tau = \sum d_iz_i^2/\max z^2$ after normalising. The ratio of expectations is at most $\sqrt{2\lambda_2}$, so some threshold achieves it, and every threshold set is a sweep set. (Spielman, ch. 21, gives the details.) $\square$

The cycle shows the upper bound's square root is necessary: $\lambda_2 \approx 4\pi^2/n^2$ while $\phi(C_n) = \frac{2}{n}$ (cut two edges, volume $n$ on each side), which is of order $\sqrt{\lambda_2}$. The barbell shows the lower bound is nearly tight: one edge across, $\phi \approx 0.011$ and $\lambda_2/2 \approx 0.0093$.

### Theorem 4 (k components and k small eigenvalues)

$\lambda_k(\mathcal L) = 0$ iff $G$ has at least $k$ components, and more robustly, $\lambda_k$ is small iff $V$ can be split into $k$ disjoint sets each of small conductance (higher-order Cheeger inequalities: $\frac{\lambda_k}2 \le \rho_k(G) \le O(k^2)\sqrt{\lambda_k}$, Lee, Oveis Gharan and Trevisan). The first $k$ eigenvectors, used as coordinates, place the vertices of each set near a common point.

We prove only the first statement, which is Theorem 1. The rest is why spectral clustering works: in the lab, three planted clusters give three eigenvalues near 0 followed by a gap, and the $(v_2, v_3)$ embedding pulls each cluster together. Raising the cross-edge probability closes the gap, and the embedding smears.

### Theorem 5 (random walks mix at the spectral gap)

Let $G$ be connected, $W = \frac12(I + D^{-1}A)$ the lazy walk, $\pi_i = d_i/2m$, and $\gamma = \lambda_2(\mathcal L)/2$. For a walk started at $i$,

$$\lvert P^t_{ij} - \pi_j\rvert \le \sqrt{\frac{d_j}{d_i}}\,(1 - \gamma)^t,\qquad\text{so}\qquad \lVert P^t_{i\cdot} - \pi\rVert_{TV} \le \frac12\sqrt{\frac{2m}{d_i}}\,(1 - \gamma)^t.$$

*Proof.* $W = D^{-1/2}ND^{1/2}$ with $N = I - \frac12\mathcal L$ symmetric, with eigenvalues $1 = \mu_1 > \mu_2 \ge \cdots \ge \mu_n \ge 0$ where $\mu_k = 1 - \lambda_k/2$, and top eigenvector $u_1 = D^{1/2}\mathbf 1/\sqrt{2m}$. Then $W^t_{ij} = e_i^\top D^{-1/2}N^tD^{1/2}e_j = \sqrt{d_j/d_i}\sum_k\mu_k^tu_k(i)u_k(j)$. The $k = 1$ term is $\sqrt{d_j/d_i}\frac{\sqrt{d_id_j}}{2m} = \pi_j$. The rest is at most $\sqrt{d_j/d_i}\,\mu_2^t\sum_{k\ge2}\lvert u_k(i)u_k(j)\rvert \le \sqrt{d_j/d_i}\,\mu_2^t$ by Cauchy–Schwarz and orthonormality of the rows of $U$. Summing over $j$, $\sum_j\sqrt{d_j} \le \sqrt{n\cdot2m}$; the sharper TV bound follows from Cauchy–Schwarz in $\ell^2(1/\pi)$. Laziness makes all $\mu_k \ge 0$, so no eigenvalue near $-1$ (bipartite oscillation) slows convergence. $\square$

Combined with Cheeger, $1/\gamma \le 4/\phi(G)^2$: a graph without bottlenecks mixes fast, and a bottleneck forces slow mixing, since the walk must cross $E(S, \bar S)$ to equilibrate between $S$ and $\bar S$ (the lower bound $t_{\text{mix}} \ge \frac1{4\phi(G)}$).

### Theorem 6 (Kirchhoff's matrix-tree theorem)

For any vertex $v$, $\det L^{(v)}$, the determinant of $L$ with row and column $v$ removed, equals the number of spanning trees, and it equals $\frac1n\prod_{i=2}^n\lambda_i(L)$.

*Proof sketch.* Orient each edge arbitrarily and let $B$ be the $n\times m$ incidence matrix, so $L = BB^\top$, and $B^{(v)}$ is $B$ without row $v$. Cauchy–Binet gives $\det(B^{(v)}B^{(v)\top}) = \sum_{\lvert F\rvert = n-1}\det(B^{(v)}_F)^2$ over sets $F$ of $n - 1$ edges. If $F$ contains a cycle, the columns are dependent and the determinant is 0. If $F$ is a spanning tree, repeatedly expanding along a row for a leaf other than $v$ shows the determinant is $\pm1$. For the eigenvalue form, the coefficient of $x$ in $\det(xI - L)$ is $(-1)^{n-1}\sum_v\det L^{(v)} = (-1)^{n-1}n\,\tau(G)$, and it is also $(-1)^{n-1}\prod_{i\ge2}\lambda_i$. $\square$

### Theorem 7 (electrical networks)

With unit resistors, injecting current $b$ (with $\sum b_i = 0$) produces potentials $v$ with $Lv = b$, so $v = L^+b$. The effective resistance is $R_{ij} = (e_i - e_j)^\top L^+(e_i - e_j)$; it is a metric on $V$; Foster's theorem says $\sum_{ij\in E}R_{ij} = n - 1$; and the commute time of the simple random walk between $i$ and $j$ is $2mR_{ij}$.

*Proof of Foster.* $\sum_{ij\in E}(e_i - e_j)^\top L^+(e_i - e_j) = \operatorname{tr}\big(L^+\sum_{ij\in E}(e_i - e_j)(e_i - e_j)^\top\big) = \operatorname{tr}(L^+L)$, the trace of the projection onto $\mathbf 1^\perp$, which is $n - 1$ for a connected graph. $\square$

So the Laplacian is the matrix of Kirchhoff's current law, which is why <a href="/physics/em/circuits/">circuit analysis</a> and spectral graph theory share their linear algebra.

### Graph filters and graph convolutions

With $L = U\Lambda U^\top$, the graph Fourier transform of $x$ is $\hat x = U^\top x$, eigenvalues play the role of frequencies, and a filter is $g(L) = Ug(\Lambda)U^\top$. Three facts make this practical:

1. A polynomial $g(L) = \sum_{k\le K}c_kL^k$ needs only $K$ sparse matrix-vector products, and $(L^k)_{ij} = 0$ when $i$ and $j$ are more than $k$ hops apart, so it is $K$-local. Chebyshev polynomials of $\mathcal L$ (ChebNet) approximate any smooth $g$.
2. Tikhonov smoothing $\arg\min_g\lVert g - y\rVert^2 + t\,g^\top Lg = (I + tL)^{-1}y$ is the filter $\frac1{1 + t\lambda}$, and heat diffusion for time $t$ is $e^{-t\lambda}$.
3. The GCN layer $H \mapsto \sigma(\hat AHW)$ with $\hat A = \tilde D^{-1/2}(A + I)\tilde D^{-1/2} = I - \tilde{\mathcal L}$ is the first-order filter $g(\lambda) = 1 - \lambda$ followed by a channel mixing $W$ (<Ref to="ml/arch/gnns#gcn">GCNs</Ref>). Adding self-loops shrinks the spectrum from $[0, 2]$ to $[0, 2)$, so $\lvert1 - \lambda\rvert < 1$ except at $\lambda = 0$, and $\hat A^k$ converges to the projection onto $\tilde D^{1/2}\mathbf 1$: repeated layers forget everything but degree, which is oversmoothing.

## 8. Pitfalls

- **Unnormalised versus normalised.** $L$, $\mathcal L$ and $I - D^{-1}A$ have different eigenvectors when degrees vary. Cheeger with conductance uses $\mathcal L$; spectral clustering on graphs with uneven degrees should use $\mathcal L$ or the random-walk version, or high-degree vertices dominate (von Luxburg's tutorial compares them).
- **Reading eigenvectors in a degenerate eigenspace.** On the ring, $\lambda_2 = \lambda_3$, and any rotation of $(v_2, v_3)$ is equally valid. Only the eigenspace is meaningful.
- **Taking λ₂ as the cut.** $\lambda_2$ bounds $\phi(G)$ between $\lambda_2/2$ and $\sqrt{2\lambda_2}$, a range that can span a factor of $\sqrt n$ or more. Always compute the sweep cut and its actual conductance.
- **Ignoring bipartiteness.** The simple walk on a bipartite graph never converges (eigenvalue $-1$); use the lazy walk.
- **Sparse graphs.** In very sparse random graphs, the leading eigenvectors of $A$ and $L$ localise on high-degree vertices and miss communities that are detectable; non-backtracking spectra fix this.

## 9. Simulation

[`sims/spectral.py`](/math/discrete/spectral-graph-theory/sims/spectral/) checks:

- walk and triangle counts against adjacency spectra;
- the Laplacian quadratic form, component counting, and the spectra of cycles, paths, complete graphs, hypercubes and Petersen;
- spanning-tree counts by the matrix-tree theorem;
- Cheeger's inequality against brute-force conductance, and sweep cuts;
- spectral recovery in the stochastic block model across the detectability threshold;
- lazy-walk mixing times against the spectral gap;
- heat, Tikhonov and GCN filters on a noisy grid signal;
- effective resistances and Foster's theorem.

## 12. Connections

- **← <Ref to="math/linalg/spectral-theorem#rayleigh">the spectral theorem</Ref>:** Laplacians are symmetric, and $\lambda_2$ is a constrained Rayleigh quotient.
- **← <Ref to="math/probability/markov-chains#convergence">Markov chains</Ref>:** random walks on graphs are reversible chains, and the spectral gap sets their convergence.
- **→ <Ref to="ml/classical/clustering-and-em#spectral-clustering">spectral clustering</Ref>:** $k$ eigenvectors and $k$-means.
- **→ <Ref to="ml/arch/gnns#gcn">graph neural networks</Ref>:** graph convolutions are Laplacian filters, and oversmoothing is their low-pass limit.
- **→ <a href="/math/discrete/expanders/">expanders</a>:** sparse graphs with a constant spectral gap.
- **↔ <a href="/physics/em/circuits/">circuits</a>:** the Laplacian is Kirchhoff's matrix and $L^+$ gives effective resistance.

## Further reading

- Spielman, *Spectral and Algebraic Graph Theory*, ch. 1–4, 21: Laplacians, Courant–Fischer, Cheeger, with complete proofs. Free online.
- Chung, *Spectral Graph Theory*, ch. 1–2: the normalised Laplacian and Cheeger inequalities.
- von Luxburg, "A Tutorial on Spectral Clustering" (2007).
- Levin and Peres, *Markov Chains and Mixing Times*, ch. 12–13: spectral gaps and relaxation times.
