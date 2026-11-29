# Exercises — Factor analysis and latent variables

🟢 warm-up · 🟡 core · 🔴 stretch · 🟣 proof · 🔁 callback · 💻 code. Solutions at the bottom.

---

### FA.1 🟢 Communalities
A variable has loadings $(0.6, 0.3)$ on two factors and unit variance. Find its communality and uniqueness.

### FA.2 🟢 The implied correlation
Under a one-factor model with loadings $(0.9, 0.8, 0.7, 0.6, 0.5, 0.4)$, write down $r_{12}$, $r_{56}$ and $r_{16}$.

### FA.3 🟢 Tetrads
Show that a one-factor model forces $r_{12}r_{34} = r_{13}r_{24} = r_{14}r_{23}$.

### FA.4 🟡 Three variables, exactly
For three variables with positive correlations, find the one-factor loadings in terms of the correlations, and show a proper solution exists iff every
$r_{ij}r_{ik}/r_{jk} \le 1$.

### FA.5 🟡 Counting
Find the largest $k$ with $\nu \ge 0$ for $p = 6$, $10$ and $20$. Show it is roughly $p - \sqrt{2p}$ for large $p$.

### FA.6 🟡 Rotation
Show that the varimax criterion of two loadings vectors $(\cos\alpha, \sin\alpha)$ and $(-\sin\alpha, \cos\alpha)$, rotated by $\theta$, is largest when the rotated
vectors lie on the axes.

### FA.7 🟡 The posterior of the factor
Derive $\mathbb E[z \mid x]$ and $\operatorname{cov}(z \mid x)$ from the joint Gaussian of $(x, z)$, and check the Woodbury form
$\Lambda^\top\Sigma^{-1} = (I + \Lambda^\top\Psi^{-1}\Lambda)^{-1}\Lambda^\top\Psi^{-1}$.

### FA.8 🟡 EM's M-step
Show that maximising the expected complete-data log-likelihood over $\Lambda$ and diagonal $\Psi$ gives the updates in §7.

### FA.9 🟣 Probabilistic PCA
With $\Psi = \sigma^2I$, show that the stationary points in $W$ have $W = U_K(D_K - \sigma^2I)^{1/2}R$, and that the profile likelihood in $\sigma^2$ is maximised by
the mean of the discarded eigenvalues.

### FA.10 🟡 PCA's pull
In the one-factor model with $\Psi = \operatorname{diag}(\psi_1, \dots, \psi_p)$ and $\psi_p \to \infty$, show that the first principal component of $\Sigma$ tends to
$e_p$, while the maximum-likelihood factor solution stays at the truth.

### FA.11 🔁 Scores and shrinkage
For one factor, show that the regression score $\hat z = \lambda^\top\Sigma^{-1}x$ has $\operatorname{corr}(\hat z, z) = \sqrt{\lambda^\top\Sigma^{-1}\lambda}$ and that it
shrinks towards 0 compared with Bartlett's score. Connect this to ridge regression.

### FA.12 🔴 Heywood cases
Show that the correlation matrix with $r_{12} = r_{13} = 0.8$, $r_{23} = 0.5$ is positive definite but has no one-factor representation with $\psi_i \ge 0$. What
does maximum likelihood return?

### FA.13 💻 EM
Implement EM for factor analysis and reproduce the hook: PCA and factor-analysis loadings for the six-test model, then with $\psi_6 = 4$ on the covariance scale.
How many iterations does EM take, and how does it change as $\lambda_1 \to 1$?

### FA.14 💻 Choosing k
Simulate the two-factor model of §4(c) with $n = 100, 300, 1000$, and report how often the likelihood-ratio test selects $k = 1, 2, 3$. Compare with the "eigenvalue
greater than 1" rule.

---

## Solutions

<details><summary>FA.1</summary>

$h^2 = 0.36 + 0.09 = 0.45$; $\psi = 0.55$.
</details>

<details><summary>FA.2</summary>

$r_{12} = 0.72$, $r_{56} = 0.20$, $r_{16} = 0.36$.
</details>

<details><summary>FA.3</summary>

Each product equals $\lambda_1\lambda_2\lambda_3\lambda_4$.
</details>

<details><summary>FA.4</summary>

$\lambda_1^2 = r_{12}r_{13}/r_{23}$ and cyclically. A proper solution needs $\psi_i = 1 - \lambda_i^2 \ge 0$, that is $r_{ij}r_{ik}/r_{jk} \le 1$ for each $i$. The
positive square roots then reproduce all three correlations.
</details>

<details><summary>FA.5</summary>

$\nu \ge 0$ iff $(p - k)^2 \ge p + k$. $p = 6$: $k \le 3$. $p = 10$: $k \le 6$ ($16 \ge 16$). $p = 20$: $k \le 14$ ($36 \ge 34$). Solving $(p - k)^2 = p + k$ gives
$p - k \approx \sqrt{2p}$ for large $p$.
</details>

<details><summary>FA.6</summary>

After rotation by $\theta$ the rows are $(\cos\phi, \sin\phi)$ and $(-\sin\phi, \cos\phi)$ with $\phi = \alpha + \theta$. Each column's squared loadings are
$\cos^2\phi$ and $\sin^2\phi$ in some order; their variance is $\frac14(\cos^2\phi - \sin^2\phi)^2 = \frac14\cos^22\phi$, maximal when $\phi$ is a multiple of $\pi/2$,
that is when the vectors lie on the axes.
</details>

<details><summary>FA.7</summary>

$(x - \mu, z)$ is Gaussian with $\operatorname{cov}(x) = \Sigma$, $\operatorname{cov}(x, z) = \Lambda$, $\operatorname{cov}(z) = I$. Gaussian conditioning gives
$\mathbb E[z \mid x] = \Lambda^\top\Sigma^{-1}(x - \mu)$, $\operatorname{cov}(z \mid x) = I - \Lambda^\top\Sigma^{-1}\Lambda$. For Woodbury, multiply
$(I + \Lambda^\top\Psi^{-1}\Lambda)\Lambda^\top = \Lambda^\top\Psi^{-1}(\Psi + \Lambda\Lambda^\top)$ on the left by $(I + \Lambda^\top\Psi^{-1}\Lambda)^{-1}$ and on the
right by $\Sigma^{-1}$.
</details>

<details><summary>FA.8</summary>

The complete-data log-likelihood is $-\frac12\sum_i\big[\log\det\Psi + (x_i - \Lambda z_i)^\top\Psi^{-1}(x_i - \Lambda z_i)\big]$ plus terms free of the parameters
(centred $x$). Its expectation involves $\sum\mathbb E[z_i]x_i^\top = nBS$ and $\sum\mathbb E[z_iz_i^\top] = nG$. Setting the $\Lambda$-derivative to 0 gives
$\Psi^{-1}(SB^\top - \Lambda G) = 0$, so $\Lambda = SB^\top G^{-1}$. The $\psi_i$ derivative gives $\psi_i = (S - 2\Lambda BS + \Lambda G\Lambda^\top)_{ii}$, which
with the new $\Lambda$ simplifies to $(S - \Lambda BS)_{ii}$.
</details>

<details><summary>FA.9</summary>

The $W$-gradient is zero iff $SC^{-1}W = W$ with $C = WW^\top + \sigma^2I$. If $W = ULR^\top$ (SVD), this forces each column of $U$ to be an eigenvector of $S$ with
eigenvalue $d_j = l_j^2 + \sigma^2$ (or $l_j = 0$). Substituting, $\ell = -\frac n2\big[\sum_{j \in K}\log d_j + (p - k)\log\sigma^2 + \frac{1}{\sigma^2}\sum_{j \notin K}d_j + k\big]$;
minimising over $\sigma^2$ gives the mean of the discarded $d_j$, and the likelihood is largest when the discarded ones are the smallest.
</details>

<details><summary>FA.10</summary>

$\Sigma = \lambda\lambda^\top + \Psi$. As $\psi_p \to \infty$ the largest eigenvalue is $\psi_p + O(1)$ and, by perturbation, its eigenvector is $e_p + O(1/\psi_p)$.
The factor model is still correct, so the population maximum-likelihood fit is $\Sigma$ itself, with loadings $\lambda$ for any $\psi_p$.
</details>

<details><summary>FA.11</summary>

$\operatorname{cov}(\hat z, z) = \lambda^\top\Sigma^{-1}\lambda = \operatorname{var}\hat z$, so $\operatorname{corr} = \sqrt{\lambda^\top\Sigma^{-1}\lambda}$. With
$c = \lambda^\top\Psi^{-1}\lambda$, $\hat z = \frac{c}{1 + c}\cdot\frac{\lambda^\top\Psi^{-1}x}{c}$: the regression score is Bartlett's score shrunk by $c/(1 + c)$.
It is the posterior mean under the $N(0, 1)$ prior on $z$, just as ridge regression is the posterior mean under a Gaussian prior on coefficients.
</details>

<details><summary>FA.12</summary>

The eigenvalues are $0.5$ and $1.25 \pm \sqrt{0.0625 + 1.28}$, that is $2.41$ and $0.09$, all positive. But FA.4 gives $\lambda_1^2 = 1.28$, so
$\psi_1 = -0.28 < 0$. Maximum likelihood over $\psi \ge 0$ stops at $\psi_1 = 0$: variable 1 is treated as the factor itself, with $\lambda_1 = 1$.
</details>

<details><summary>FA.13</summary>

See `sims/factor_analysis.py`. EM takes about 45–60 iterations at tolerance $10^{-10}$ in the log-likelihood. On the population covariance with
$\lambda_1 = 0.9, 0.97, 0.99, 0.999$ it takes 48, 242, 1,252 and about 18,700 iterations: as $\psi_1 \to 0$ the factor becomes nearly observed, almost no
information is missing about it, and yet EM's update of $\psi_1$ shrinks roughly in proportion to $\psi_1$ itself, so it crawls towards the boundary.
</details>

<details><summary>FA.14</summary>

With $n = 300$ the test at 5% picks $k = 2$ most of the time and $k = 1$ essentially never (statistic about 240 on 9 df). The eigenvalue rule on the correlation
matrix also finds two (population eigenvalues 2.60 and 1.71, then 0.47 and below), but it would count any eigenvalue above 1 from sampling noise when $p$ is large relative to $n$.
</details>
