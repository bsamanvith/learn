# Exercises — Joint, marginal and conditional distributions

🟢 warm-up · 🟡 core · 🔴 stretch · 🟣 proof · 🔁 callback · 💻 simulate. Solutions at the bottom.

---

### JC.1 🟢 Two dice
Roll two fair dice; $X$ is the first, $M$ the maximum. Find the joint pmf $P(X = x, M = m)$, the marginal of $M$, and $P(X = 3 \mid M = 5)$.

### JC.2 🟢 A density on the triangle
$(X, Y)$ has density $p(x, y) = c$ on the triangle $0 < y < x < 1$. Find $c$, $p_X$, $p_Y$ and $p(y \mid x)$.

### JC.3 🟢 Covariance by bilinearity
$\operatorname{Var} X = 4$, $\operatorname{Var} Y = 9$, $\operatorname{Cov}(X, Y) = 2$. Find $\operatorname{Var}(2X - Y)$ and $\operatorname{Cov}(X + Y, X - Y)$.

### JC.4 🟡 Adam and Eve with a random sum
A shop gets $N \sim \text{Poisson}(\lambda)$ customers a day, and each spends an independent amount with mean $\mu$ and variance $\sigma^2$, independent of $N$. Let $T$ be the day's takings. Find $\mathbb E T$ and $\operatorname{Var} T$.

### JC.5 🟡 Correlation isn't slope
$X \sim N(0, 1)$ and $Y = aX + \varepsilon$ with $\varepsilon \sim N(0, s^2)$ independent of $X$. Find $\rho(X, Y)$. For which $(a, s)$ is $\rho = 0.9$? Show that a tiny slope can have correlation 0.99.

### JC.6 🟡 Conditioning a noisy measurement
A quantity $\theta \sim N(m, \tau^2)$ is measured as $Y = \theta + \varepsilon$, $\varepsilon \sim N(0, s^2)$ independent. Use the conditioning formula to find the law of $\theta \mid Y = y$. Write the posterior mean as a weighted average of $m$ and $y$.

### JC.7 🟡 Min and max of uniforms
$U_1, U_2$ are independent Uniform(0,1). Find the joint density of $(L, H) = (\min, \max)$, and $\operatorname{Cov}(L, H)$.

### JC.8 🟡 Ratio of Gaussians
$X, Y$ are independent $N(0,1)$. Use the change of variables $(x, y) \mapsto (r, \theta)$ or $(x, y) \mapsto (x/y, y)$ to show $X/Y$ is standard Cauchy.

### JC.9 🟣 Independence kills covariance, and more
Prove that if $X \perp Y$ then $\mathbb E[f(X)g(Y)] = \mathbb E f(X)\,\mathbb E g(Y)$ for all bounded $f, g$. Conversely, show that if this holds for all bounded $f, g$, then $X \perp Y$.

### JC.10 🟣 Conditional variance never exceeds variance
Prove $\mathbb E[\operatorname{Var}(Y \mid X)] \le \operatorname{Var} Y$, with equality iff $\mathbb E[Y \mid X]$ is constant almost surely. Interpret.

### JC.11 🟣 The Schur complement and the determinant
Show that $\det\Sigma = \det\Sigma_{bb}\cdot\det(\Sigma_{aa} - \Sigma_{ab}\Sigma_{bb}^{-1}\Sigma_{ba})$, and deduce that the joint Gaussian density factorises as $p(x_b)\,p(x_a \mid x_b)$ with the conditional from the text.

### JC.12 🔴 Regression to the mean, both ways
For a standard bivariate Gaussian with correlation $\rho \in (0, 1)$, show $\mathbb E[Y \mid X = x] = \rho x$ and $\mathbb E[X \mid Y = y] = \rho y$. Why aren't these two regression lines the same line? At which angle do they meet as $\rho \to 1$ and $\rho \to 0$?

### JC.13 🔴 The sum of two uniforms
$U_1, U_2$ are independent Uniform(0,1). Using the change of variables $(u_1, u_2) \mapsto (s, u_1)$ with $s = u_1 + u_2$, find the density of $S = U_1 + U_2$. Generalise: the density of $X + Y$ for independent $X, Y$ is the convolution $p_X * p_Y$.

### JC.14 🔁 Least squares is conditional expectation
In <a href="/math/linalg/least-squares-projection/">least squares</a> the residual is orthogonal to every column. Explain how the orthogonality identity $\mathbb E[(Y - \mathbb E[Y \mid X])h(X)] = 0$ is the same statement, and what plays the role of the column space.

### JC.15 💻 Eve's law on data
Simulate 100,000 pairs from the "parabola" law: $X \sim N(0,1)$, $Y \mid X \sim N(X^2 - 1, 0.35^2)$. Estimate $\rho(X, Y)$, then estimate $\mathbb E[Y \mid X]$ by averaging $Y$ in 50 bins of $X$, and check Eve's law. What fraction of $\operatorname{Var} Y$ does $X$ explain, and what fraction does the best *linear* predictor explain?

---

## Solutions

<details><summary>JC.1</summary>

For $m > x$: $P(X = x, M = m) = P(X = x, \text{second} = m) = 1/36$. For $m = x$: the second die is $\le x$, so $x/36$. Zero for $m < x$. Marginal: $P(M = m) = (2m - 1)/36$. Then $P(X = 3 \mid M = 5) = (1/36)/(9/36) = 1/9$.

</details>

<details><summary>JC.2</summary>

The triangle has area $\tfrac12$, so $c = 2$. $p_X(x) = \int_0^x 2\,dy = 2x$ on $(0,1)$; $p_Y(y) = \int_y^1 2\,dx = 2(1 - y)$. $p(y \mid x) = 2/(2x) = 1/x$ on $(0, x)$: given $X = x$, $Y$ is uniform on $(0, x)$.

</details>

<details><summary>JC.3</summary>

$\operatorname{Var}(2X - Y) = 4 \cdot 4 + 9 - 2 \cdot 2 \cdot 2 = 17$. $\operatorname{Cov}(X + Y, X - Y) = \operatorname{Var} X - \operatorname{Var} Y = -5$ (the cross terms cancel).

</details>

<details><summary>JC.4</summary>

Given $N = n$, $T$ has mean $n\mu$ and variance $n\sigma^2$. Adam: $\mathbb E T = \mathbb E[N\mu] = \lambda\mu$. Eve: $\operatorname{Var} T = \mathbb E[N\sigma^2] + \operatorname{Var}(N\mu) = \lambda\sigma^2 + \lambda\mu^2 = \lambda(\sigma^2 + \mu^2)$.

</details>

<details><summary>JC.5</summary>

$\operatorname{Cov}(X, Y) = a$, $\operatorname{Var} Y = a^2 + s^2$, so $\rho = a/\sqrt{a^2 + s^2}$. $\rho = 0.9$ when $s = |a|\sqrt{1/0.81 - 1} \approx 0.484|a|$. With $a = 0.001$ and $s = 0.0001$, $\rho \approx 0.995$: correlation measures how tightly points hug a line, not how steep it is.

</details>

<details><summary>JC.6</summary>

$(\theta, Y)$ is Gaussian with $\operatorname{Var}\theta = \tau^2$, $\operatorname{Var} Y = \tau^2 + s^2$, $\operatorname{Cov} = \tau^2$. So $\theta \mid Y = y \sim N\big(m + \frac{\tau^2}{\tau^2 + s^2}(y - m),\ \tau^2 - \frac{\tau^4}{\tau^2 + s^2}\big) = N\big(\frac{s^2 m + \tau^2 y}{\tau^2 + s^2},\ \frac{\tau^2s^2}{\tau^2 + s^2}\big)$. The mean weights each source by the other's variance (by its own precision); the posterior precision is $1/\tau^2 + 1/s^2$. This is the one-step Kalman filter.

</details>

<details><summary>JC.7</summary>

For $0 < l < h < 1$, $p(l, h) = 2$ (two orderings of $(U_1, U_2)$ map to the same $(l, h)$, each with density 1). $\mathbb E L = 1/3$, $\mathbb E H = 2/3$, $\mathbb E[LH] = \mathbb E[U_1U_2] = 1/4$, so $\operatorname{Cov} = 1/4 - 2/9 = 1/36$.

</details>

<details><summary>JC.8</summary>

Map $(x, y) \mapsto (c, y) = (x/y, y)$, inverse $x = cy$, Jacobian determinant $|y|$. So $p(c, y) = \varphi(cy)\varphi(y)|y| = \frac{|y|}{2\pi}e^{-y^2(1 + c^2)/2}$. Integrate over $y$: $p_C(c) = \frac{2}{2\pi}\int_0^\infty y e^{-y^2(1+c^2)/2}dy = \frac{1}{\pi(1 + c^2)}$, the standard Cauchy.

</details>

<details><summary>JC.9</summary>

(⇒) For discrete laws, $\mathbb E[f(X)g(Y)] = \sum_{x,y}f(x)g(y)p_X(x)p_Y(y)$ factorises; densities are the same with integrals. (⇐) Take $f = \mathbf 1_{(-\infty, x]}$, $g = \mathbf 1_{(-\infty, y]}$: $F(x, y) = F_X(x)F_Y(y)$, and the joint CDF determines the joint law.

</details>

<details><summary>JC.10</summary>

Eve's law gives $\operatorname{Var} Y - \mathbb E[\operatorname{Var}(Y \mid X)] = \operatorname{Var}(\mathbb E[Y \mid X]) \ge 0$, zero iff $\mathbb E[Y \mid X]$ is a.s. constant. On average, learning $X$ can't increase your uncertainty about $Y$ (though a particular value of $X$ can: $\operatorname{Var}(Y \mid X = x)$ may exceed $\operatorname{Var} Y$).

</details>

<details><summary>JC.11</summary>

Block elimination: $\begin{pmatrix}I & -K\\ 0 & I\end{pmatrix}\Sigma\begin{pmatrix}I & 0\\ -K^\top & I\end{pmatrix} = \begin{pmatrix}\Sigma_{aa} - K\Sigma_{ba} & 0\\ 0 & \Sigma_{bb}\end{pmatrix}$ with $K = \Sigma_{ab}\Sigma_{bb}^{-1}$; the outer matrices have determinant 1. The same identity inverts $\Sigma$ blockwise, so the quadratic form splits as $(x_b - \mu_b)^\top\Sigma_{bb}^{-1}(x_b - \mu_b) + r^\top S^{-1}r$ with $r = x_a - \mu_a - K(x_b - \mu_b)$ and $S$ the Schur complement. The density is then the product of the $N(\mu_b, \Sigma_{bb})$ density and the $N(\mu_a + K(x_b - \mu_b), S)$ density.

</details>

<details><summary>JC.12</summary>

Both follow from the conditioning formula with unit variances. In the $(x, y)$ plane the first line is $y = \rho x$ and the second is $x = \rho y$, i.e. $y = x/\rho$: slopes $\rho$ and $1/\rho$. They coincide only when $\rho = \pm1$; as $\rho \to 0$ they become the horizontal and vertical axes (perpendicular). Each line minimises squared error in a different direction (vertical versus horizontal residuals).

</details>

<details><summary>JC.13</summary>

The map $(u_1, u_2) \mapsto (s, u_1)$ has inverse $(s, u_1) \mapsto (u_1, s - u_1)$ with Jacobian determinant 1, so $p(s, u_1) = p_{U}(u_1)p_U(s - u_1)$. Integrate out $u_1$: $p_S(s) = \int p_U(u)p_U(s - u)\,du$, which is the length of $[0,1] \cap [s - 1, s]$: the triangle $s$ on $[0,1]$ and $2 - s$ on $[1,2]$. The same steps with any independent $X, Y$ give $p_{X+Y} = p_X * p_Y$.

</details>

<details><summary>JC.14</summary>

Least squares projects the data vector $y$ onto the column space of $A$, and the residual is orthogonal to every column, hence to every vector $Ax$ in that space. Here the "vectors" are random variables with inner product $\mathbb E[UV]$, the subspace is all square-integrable functions $h(X)$, and $\mathbb E[Y \mid X]$ is the projection; the residual is orthogonal to every $h(X)$. Restricting $h$ to linear functions of $X$ recovers ordinary linear regression.

</details>

<details><summary>JC.15</summary>

```python
import numpy as np
rng = np.random.default_rng(0)
X = rng.standard_normal(100_000); Y = X**2 - 1 + 0.35 * rng.standard_normal(X.size)
print(np.corrcoef(X, Y)[0, 1])                       # ≈ 0
edges = np.quantile(X, np.linspace(0, 1, 51)); b = np.clip(np.digitize(X, edges) - 1, 0, 49)
m = np.array([Y[b == i].mean() for i in range(50)]); v = np.array([Y[b == i].var() for i in range(50)])
w = np.bincount(b) / X.size
print(Y.var(), w @ v + w @ (m - Y.mean())**2)          # Eve's law: both sides ≈ 2.15
print((w @ (m - Y.mean())**2) / Y.var())               # ≈ 0.88 explained by the binned E[Y|X]
```
$\operatorname{Var} Y = \operatorname{Var}(X^2) + 0.35^2 = 2 + 0.1225 = 2.12$. The true conditional mean $X^2 - 1$ explains $2/2.12 = 94\%$ of it; the 50-bin estimate gets about 88%, because the outer bins are wide where $X^2$ changes fast. Meanwhile the best linear predictor explains $\rho^2 \approx 0$. The difference is all nonlinear dependence.

</details>
