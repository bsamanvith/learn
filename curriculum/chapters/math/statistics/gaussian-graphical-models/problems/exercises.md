# Exercises — Gaussian graphical models and the graphical lasso

🟢 warm-up · 🟡 core · 🔴 stretch · 🟣 proof · 🔁 callback · 💻 code. Solutions at the bottom.

---

### GG.1 🟢 Find the missing edge
Invert $\Sigma = \begin{pmatrix}1 & 0.5 & 0.25\\ 0.5 & 1 & 0.5\\ 0.25 & 0.5 & 1\end{pmatrix}$. Which pair is conditionally independent given the third? Compute the partial correlation of $X_1$ and $X_2$ given $X_3$.

### GG.2 🟢 Counting parameters
For $p = 100$ variables, how many free parameters does a covariance matrix have? How many does a Gaussian graphical model have if every variable has at most 3 neighbours?

### GG.3 🟢 A star
Variable 1 is a hub linked to variables 2, 3 and 4, with $\Theta = I - 0.4A$ for the star's adjacency matrix $A$. Which pairs are conditionally independent given the rest? Are leaves 2 and 3 correlated? (Their correlation is 0.235; explain the sign.)

### GG.4 🟡 Partial correlation for three variables
Show that for three standardised variables
$\rho_{12\cdot3} = (\rho_{12} - \rho_{13}\rho_{23})/\sqrt{(1 - \rho_{13}^2)(1 - \rho_{23}^2)}$, and check it against GG.1.

### GG.5 🟡 Conditionals from the precision matrix
Prove that $X_a \mid X_b \sim N\big(\mu_a - \Theta_{aa}^{-1}\Theta_{ab}(x_b - \mu_b),\ \Theta_{aa}^{-1}\big)$ by completing the square in the joint density.

### GG.6 🟡 The graphical lasso for two variables
For $S = \begin{pmatrix}1 & r\\ r & 1\end{pmatrix}$, solve the graphical lasso in closed form. For which $\lambda$ is the edge absent? What is the estimated partial correlation when it is present?

### GG.7 🟡 Optimality conditions
Derive the subgradient conditions $W - S - \lambda\Gamma = 0$ of the graphical lasso, and show that $W_{ii} = S_{ii} + \lambda$.

### GG.8 🟡 Screening
Suppose the variables split into groups $A$ and $B$ with $\lvert S_{ij}\rvert \le \lambda$ whenever $i \in A$, $j \in B$. Show that the graphical lasso solution is block diagonal.

### GG.9 🟡 A hidden common cause
$X_1 = H + \varepsilon_1$, $X_2 = H + \varepsilon_2$ with $H, \varepsilon_1, \varepsilon_2$ independent $N(0, 1)$. Find the precision matrix of $(X_1, X_2)$ and of $(H, X_1, X_2)$. Which graph do you see with and without $H$?

### GG.10 🟣 Factorisation implies the global Markov property
Show that the Gaussian density factorises over the edges and vertices of $G$, and deduce that if $S$ separates $A$ from $B$ then $X_A \perp X_B \mid X_S$.

### GG.11 🔁 Back to the lasso
Show that each column update of the graphical lasso, $\min_\beta\frac12\beta^\top W_{11}\beta - \beta^\top s_{12} + \lambda\lVert\beta\rVert_1$, becomes the ordinary <Ref to="math/statistics/regularised-regression">lasso</Ref> of $X_j$ on the other variables when $W_{11}$ is replaced by $S_{11}$. What does this say about neighbourhood selection?

### GG.12 🔴 Uniqueness when p > n
Show that for $\lambda > 0$ the graphical lasso objective tends to $-\infty$ as $\Theta$ approaches the boundary of the positive definite cone or as $\lVert\Theta\rVert \to \infty$, even when $S$ is singular. Conclude that a unique maximiser exists.

### GG.13 💻 Implement it
Implement the graphical lasso (block coordinate descent with a coordinate-descent lasso) and check it: (a) on GG.6 with $r = 0.5$, $\lambda = 0.2$; (b) the optimality conditions on simulated data; (c) that for $p = 30$, $n = 20$ the estimate is positive definite although $S$ has rank 19.

---

## Solutions

**GG.1.** $\Theta = \frac43\begin{pmatrix}1 & -0.5 & 0\\ -0.5 & 1.25 & -0.5\\ 0 & -0.5 & 1\end{pmatrix} = \begin{pmatrix}1.333 & -0.667 & 0\\ -0.667 & 1.667 & -0.667\\ 0 & -0.667 & 1.333\end{pmatrix}$. $\Theta_{13} = 0$: $X_1 \perp X_3 \mid X_2$ (a chain). $\rho_{12\cdot3} = 0.667/\sqrt{1.333 \times 1.667} = 0.447$.

**GG.2.** A covariance matrix has $p(p + 1)/2 = 5{,}050$ parameters. With at most 3 neighbours each there are at most $3p/2 = 150$ edges, so at most $150 + 100 = 250$ nonzero entries of $\Theta$ to estimate.

**GG.3.** Every pair of leaves is conditionally independent given the rest, since the hub separates them. The hub entries $\Theta_{1j} = -0.4$ are negative, so each leaf has positive partial correlation with the hub, and leaf–hub correlation is 0.485. Leaves are correlated only through the hub, and for a Gaussian tree the correlation along a path is the product of the correlations on its edges: $0.485^2 = 0.235$.

**GG.4.** Regress $X_1$ and $X_2$ on $X_3$: the residuals are $X_1 - \rho_{13}X_3$ and $X_2 - \rho_{23}X_3$, with covariance $\rho_{12} - \rho_{13}\rho_{23}$ and variances $1 - \rho_{13}^2$, $1 - \rho_{23}^2$. For normal data the residual correlation is the conditional correlation. In GG.1: $(0.5 - 0.25 \times 0.5)/\sqrt{(1 - 0.0625)(1 - 0.25)} = 0.375/0.8385 = 0.447$. ✓

**GG.5.** Write $y = x - \mu$. The exponent is $-\frac12(y_a^\top\Theta_{aa}y_a + 2y_a^\top\Theta_{ab}y_b + y_b^\top\Theta_{bb}y_b)$. As a function of $y_a$, $y_a^\top\Theta_{aa}y_a + 2y_a^\top\Theta_{ab}y_b = (y_a + \Theta_{aa}^{-1}\Theta_{ab}y_b)^\top\Theta_{aa}(y_a + \Theta_{aa}^{-1}\Theta_{ab}y_b) - \text{const}(y_b)$. So the conditional density is normal with mean $\mu_a - \Theta_{aa}^{-1}\Theta_{ab}y_b$ and precision $\Theta_{aa}$.

**GG.6.** The conditions give $W_{ii} = 1 + \lambda$ and $W_{12} = r - \lambda\Gamma_{12}$. If $\hat\Theta_{12} \ne 0$ its sign is opposite to that of $W_{12}$ (for a 2×2 inverse), so $W_{12} = \operatorname{sign}(r)(\lvert r\rvert - \lambda)$, valid when $\lvert r\rvert > \lambda$; otherwise $W_{12} = 0$, which satisfies $\lvert W_{12} - r\rvert \le \lambda$. The edge is absent iff $\lambda \ge \lvert r\rvert$. When present, $\hat\Theta = W^{-1}$ has partial correlation $-\hat\Theta_{12}/\sqrt{\hat\Theta_{11}\hat\Theta_{22}} = W_{12}/W_{11} = \operatorname{sign}(r)(\lvert r\rvert - \lambda)/(1 + \lambda)$. With $r = 0.5$, $\lambda = 0.2$: $0.3/1.2 = 0.25$.

**GG.7.** $\nabla\log\det\Theta = \Theta^{-1}$ and $\nabla\operatorname{tr}(S\Theta) = S$; the subdifferential of $\lvert\Theta_{ij}\rvert$ is $\operatorname{sign}\Theta_{ij}$ or $[-1, 1]$ at 0. A concave function is maximised where 0 is in its superdifferential: $W - S - \lambda\Gamma = 0$. Since $\hat\Theta \succ 0$, $\hat\Theta_{ii} > 0$, so $\Gamma_{ii} = 1$ and $W_{ii} = S_{ii} + \lambda$.

**GG.8.** Solve the problem separately on $A$ and on $B$, giving $\hat\Theta_A$ and $\hat\Theta_B$, and put them in a block-diagonal $\hat\Theta$. Then $W$ is block diagonal too, so the off-block conditions read $\lvert 0 - S_{ij}\rvert \le \lambda$ with $\Gamma_{ij} = -S_{ij}/\lambda \in [-1, 1]$, which holds by assumption. The within-block conditions hold by construction. By uniqueness this is the solution.

**GG.9.** $\Sigma_{X} = \begin{pmatrix}2 & 1\\ 1 & 2\end{pmatrix}$, $\Theta_X = \frac13\begin{pmatrix}2 & -1\\ -1 & 2\end{pmatrix}$: an edge $1 - 2$. With $H$: the joint density is $\propto e^{-h^2/2 - (x_1 - h)^2/2 - (x_2 - h)^2/2}$, so $\Theta = \begin{pmatrix}3 & -1 & -1\\ -1 & 1 & 0\\ -1 & 0 & 1\end{pmatrix}$ in the order $(H, X_1, X_2)$: a star with no $X_1 - X_2$ edge. Marginalising out a hidden variable joins all its neighbours.

**GG.10.** The exponent $-\frac12\sum_{i,j}\Theta_{ij}y_iy_j$ is a sum over $i = j$ and over edges $\{i, j\}$ (non-edges contribute 0), so the density is a product of functions of single vertices and of edges. If $S$ separates $A$ from $B$, let $\tilde A$ be the union of the components of $G - S$ that meet $A$, and $\tilde B$ the rest of $V \setminus S$. No edge joins $\tilde A$ to $\tilde B$, so every factor involves only $\tilde A \cup S$ or only $\tilde B \cup S$; hence $f(x) = g(x_{\tilde A}, x_S)h(x_{\tilde B}, x_S)$, which is conditional independence of $X_{\tilde A}$ and $X_{\tilde B}$ given $X_S$, and hence of $X_A$ and $X_B$.

**GG.11.** With centred data matrix $Z$ for the other variables and $y$ for $X_j$, $S_{11} = Z^\top Z/n$ and $s_{12} = Z^\top y/n$, so $\frac12\beta^\top S_{11}\beta - \beta^\top s_{12} = \frac1{2n}\lVert y - Z\beta\rVert^2 - \frac1{2n}\lVert y\rVert^2$: the lasso objective up to a constant. Neighbourhood selection is therefore one pass of the graphical lasso's column updates with $W$ replaced by $S$; the graphical lasso instead uses the current estimate $W_{11}$ and iterates, which couples the regressions and yields a symmetric, positive definite $\hat\Theta$.

**GG.12.** Write the eigenvalues of $\Theta$ as $\gamma_1 \le \dots \le \gamma_p$. Then $\log\det\Theta = \sum\log\gamma_i$, $\operatorname{tr}(S\Theta) \ge 0$, and $\lambda\lVert\Theta\rVert_1 \ge \lambda\operatorname{tr}\Theta = \lambda\sum\gamma_i$ (since the diagonal entries are positive). So the objective is at most $\sum_i(\log\gamma_i - \lambda\gamma_i)$, which tends to $-\infty$ if any $\gamma_i \to 0$ or $\to\infty$ (and is bounded above otherwise). The superlevel sets are compact inside the open cone, so a maximiser exists, and it is unique because $\log\det$ is strictly concave.

**GG.13.** See `sims/ggm.py`. (a) $W = \begin{pmatrix}1.2 & 0.3\\ 0.3 & 1.2\end{pmatrix}$, $\hat\Theta_{12} = -0.222$. (b) On the 30-variable example with $n = 200$ and $\lambda = 0.15$, $\max_{i \ne j}\lvert W_{ij} - S_{ij}\rvert = 0.150$ and $W_{ii} - S_{ii} = 0.150$, with $\lVert W\hat\Theta - I\rVert_\infty \approx 10^{-8}$. (c) With $\lambda = 0.3$ the smallest eigenvalue of $\hat\Theta$ is 0.389.
