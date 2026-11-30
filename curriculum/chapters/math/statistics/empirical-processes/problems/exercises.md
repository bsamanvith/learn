# Exercises — Empirical processes

🟢 warm-up · 🟡 core · 🔴 stretch · 🟣 proof · 🔁 callback · 💻 code. Solutions at the bottom.

---

### EP.1 🟢 A KS statistic by hand
Three uniform draws are 0.2, 0.5 and 0.9. Sketch $F_n$ against $F(x) = x$ and compute $D_3 = \sup_x\lvert F_n(x) - x\rvert$.

### EP.2 🟢 A DKW sample size
How many draws give a simultaneous ±0.1 band for the CDF with 90% confidence?

### EP.3 🟢 VC dimensions
Find the VC dimension of: (a) half-lines $(-\infty, t]$; (b) intervals $[a, b]$; (c) half-planes in $\mathbb R^2$; (d) axis-aligned rectangles in $\mathbb R^2$.

### EP.4 🟡 One point versus all points
Hoeffding's inequality gives $P(\lvert F_n(x) - F(x)\rvert > \varepsilon) \le 2e^{-2n\varepsilon^2}$ for one fixed $x$. DKW gives the same bound for the supremum over all $x$. Explain why this is surprising, and why the pointwise bound is nevertheless loose for a single point.

### EP.5 🟡 The bridge covariance
For uniform data, show that $\operatorname{Cov}\big(\sqrt n(F_n(s) - s), \sqrt n(F_n(t) - t)\big) = s \wedge t - st$, and that $B(t) = W(t) - tW(1)$ has the same covariance.

### EP.6 🟡 Running a KS test
With $n = 50$ observations, the largest gap between the empirical CDF and a hypothesised continuous $F_0$ is 0.21. Do you reject at 5%? Estimate the p-value from the Kolmogorov series $P(\sup\lvert B\rvert > x) = 2\sum_{k \ge 1}(-1)^{k-1}e^{-2k^2x^2}$.

### EP.7 🟡 Too rich to learn
Let $P$ be continuous and $\mathcal F$ the indicators of finite sets. Show $\lVert P_n - P\rVert_{\mathcal F} = 1$ for every sample. Then show that a learner who memorises the training points (predicts 1 on them and 0 elsewhere) has zero training error and true error $P(Y = 1)$.

### EP.8 🟡 Massart's lemma
Let $A \subset \mathbb R^n$ be finite with $\max_{a \in A}\lVert a\rVert_2 \le R$. Prove $E\max_{a \in A}\sum_i\sigma_ia_i \le R\sqrt{2\log\lvert A\rvert}$. *(Hint: bound $e^{\lambda E\max}$ by $\sum_a Ee^{\lambda\sum\sigma_ia_i}$.)*

### EP.9 🟡 Counting patterns
Count the subsets of $n$ distinct points on the line that intervals can pick out, and compare with the Sauer–Shelah bound $\sum_{i=0}^d\binom ni$ for $d = 2$.

### EP.10 🟣 Glivenko–Cantelli for continuous F
For continuous $F$ and an integer $k$, choose $t_1 < \dots < t_{k-1}$ with $F(t_j) = j/k$. Prove $\sup_x\lvert F_n(x) - F(x)\rvert \le \max_j\lvert F_n(t_j) - F(t_j)\rvert + 1/k$ and deduce the theorem from the strong law.

### EP.11 🟣 Symmetrisation
Prove $E\lVert P_n - P\rVert_{\mathcal F} \le 2\mathcal R_n(\mathcal F)$ for a class of functions (assume the suprema are measurable).

### EP.12 🔁 The supremum concentrates
Using the bounded differences inequality from <Ref to="math/probability/concentration">concentration</Ref>, show that for a class of functions with values in $[0, 1]$, $P\big(\lVert P_n - P\rVert_{\mathcal F} \ge E\lVert P_n - P\rVert_{\mathcal F} + t\big) \le e^{-2nt^2}$. Evaluate the bound at $n = 1000$, $t = 0.03$.

### EP.13 💻 Distribution-free in practice
Simulate 20,000 samples of $n = 200$ exponential draws, compute $\sqrt n\sup_x\lvert F_n(x) - F(x)\rvert$ for each, and compare its median and 95% point with the Kolmogorov values 0.828 and 1.358. What fraction exceeds 1.358?

---

## Solutions

**EP.1.** $D_n = \max_i\max(i/n - u_{(i)}, u_{(i)} - (i - 1)/n)$. For $i = 1, 2, 3$: $\max(0.133, 0.2)$, $\max(0.167, 0.167)$, $\max(0.1, 0.233)$. So $D_3 = 0.233$, attained just below 0.9, where $F_n = 2/3$ and $F = 0.9$.

**EP.2.** $2e^{-2n(0.01)} \le 0.1$ gives $n \ge \log 20/0.02 = 149.8$, so $n = 150$.

**EP.3.** (a) 1: one point can be picked out or not, but of two points $x < y$ no half-line picks $y$ without $x$. (b) 2: two points are shattered, but of three $x < y < z$ no interval picks $\{x, z\}$ without $y$. (c) 3: three points in general position are shattered; for four, either one lies in the triangle of the others (it cannot be separated from them) or they form a convex quadrilateral (the diagonals cannot be separated), by Radon's theorem. (d) 4: a diamond of four points is shattered; of five, the rectangle spanned by the leftmost, rightmost, top and bottom points contains the fifth.

**EP.4.** There are infinitely many points, and a union bound over them would be useless; DKW says the supremum costs nothing in the exponent and only the constant 2. It works because $F_n - F$ is a functional of one sorted sample: errors at nearby points are almost the same random variable. For a single point Hoeffding is loose in two ways. Away from the median it ignores the smaller variance $F(1 - F)/n < 1/(4n)$. At the median the variance matches, but Hoeffding's $2e^{-2n\varepsilon^2}$ drops the polynomial factor of the Gaussian tail: at $n = 738$, $\varepsilon = 0.05$ the normal approximation gives $P(\lvert Z\rvert > 2.72) = 0.007$, against the bound 0.05. For the supremum, by contrast, the bound is nearly attained (0.048).

**EP.5.** $\sqrt n(F_n(s) - s) = n^{-1/2}\sum_i(1\{U_i \le s\} - s)$, a sum of i.i.d. centred terms, so the covariance is $\operatorname{Cov}(1\{U \le s\}, 1\{U \le t\}) = P(U \le s \wedge t) - st = s \wedge t - st$. For the bridge, $\operatorname{Cov}(W(s) - sW(1), W(t) - tW(1)) = s \wedge t - ts - st + st = s \wedge t - st$.

**EP.6.** $\sqrt{50} \times 0.21 = 1.485 > 1.358$: reject. The series gives $p \approx 2(e^{-4.41} - e^{-17.6} + \dots) = 0.024$; the exact finite-sample p-value is 0.021.

**EP.7.** Take $f = 1_S$ with $S = \{X_1, \dots, X_n\}$: $P_nf = 1$ and $Pf = 0$ since $P$ has no atoms, and no difference can exceed 1. The memoriser predicts $1$ exactly on $S$, so a new point (which lies outside $S$ with probability 1) is predicted 0, and the error is $P(Y = 1)$: no better than the constant rule, despite perfect training error. Uniform convergence fails, and so does learning.

**EP.8.** For $\lambda > 0$, Jensen gives $e^{\lambda E\max_a\sum\sigma_ia_i} \le Ee^{\lambda\max_a\sum\sigma_ia_i} \le \sum_a\prod_iEe^{\lambda\sigma_ia_i} \le \sum_a\prod_ie^{\lambda^2a_i^2/2} \le \lvert A\rvert e^{\lambda^2R^2/2}$, using $\cosh x \le e^{x^2/2}$. So $E\max \le \log\lvert A\rvert/\lambda + \lambda R^2/2$; take $\lambda = \sqrt{2\log\lvert A\rvert}/R$.

**EP.9.** An interval picks out a run of consecutive points (in sorted order) or the empty set: $\binom n2 + n + 1$ subsets (choose the first and last of a run of length at least 2, or a single point, or none). The Sauer–Shelah bound with $d = 2$ is $\binom n0 + \binom n1 + \binom n2$, the same number: intervals meet the bound exactly.

**EP.10.** For $t_{j-1} \le x < t_j$ (with $t_0 = -\infty$, $t_k = +\infty$), monotonicity gives $F_n(x) - F(x) \le F_n(t_j-) - F(t_{j-1}) \le F_n(t_j) - F(t_j) + 1/k$ and $F_n(x) - F(x) \ge F_n(t_{j-1}) - F(t_j-) \ge F_n(t_{j-1}) - F(t_{j-1}) - 1/k$. By the strong law, the finitely many $F_n(t_j) \to F(t_j)$ almost surely, so $\limsup\sup_x\lvert F_n - F\rvert \le 1/k$ a.s.; intersect over $k$. (With atoms, also track $F_n(t_j-)$; this is Cantelli's extension.)

**EP.11.** Let $X'_1, \dots, X'_n$ be an independent copy and $P'_n$ its empirical measure. Since $Pf = E[P'_nf \mid X]$, Jensen gives $E\sup_f\lvert P_nf - Pf\rvert \le E\sup_f\lvert\frac1n\sum(f(X_i) - f(X'_i))\rvert$. Swapping $X_i$ and $X'_i$ leaves the joint law unchanged and flips the sign of the $i$th term, so for any fixed signs, and therefore for random ones, this equals $E\sup_f\lvert\frac1n\sum\sigma_i(f(X_i) - f(X'_i))\rvert \le 2E\sup_f\lvert\frac1n\sum\sigma_if(X_i)\rvert$.

**EP.12.** Changing one $X_i$ changes each $P_nf$ by at most $1/n$, hence the supremum by at most $1/n$. McDiarmid with $c_i = 1/n$ gives $e^{-2t^2/\sum c_i^2} = e^{-2nt^2}$. At $n = 1000$, $t = 0.03$: $e^{-1.8} = 0.165$.

**EP.13.** With seed 13: median 0.815, 95% point 1.353, and 4.9% exceed 1.358. Transforming by the true exponential CDF makes the problem identical to the uniform one, and $n = 200$ is already close to the limit.

```python
import numpy as np
r = np.random.default_rng(13); n, R = 200, 20000
u = 1 - np.exp(-np.sort(r.exponential(size=(R, n)), 1)); i = np.arange(1, n + 1)
D = np.sqrt(n) * np.maximum((i / n - u).max(1), (u - (i - 1) / n).max(1))
print(np.quantile(D, [0.5, 0.95]), (D > 1.358).mean())
```
