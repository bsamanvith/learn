# Exercises — Random matrix theory

🟢 warm-up · 🟡 core · 🔴 stretch · 🟣 proof · 🔁 callback · 💻 simulate. Solutions at the bottom.

---

### RM.1 🟢 Six points on a circle
List the non-crossing pairings of 6 points on a circle and check that there are $C_3 = 5$. How many pairings are there in all?

### RM.2 🟢 Scaling
A $10^4 \times 10^4$ symmetric matrix has independent standard normal entries above the diagonal, with no $1/\sqrt n$ scaling. Roughly
where does its spectrum lie? What if the entries have variance 4?

### RM.3 🟢 Marchenko–Pastur edges
For $n = 1000$ samples of $d = 250$ independent standardised features, where do the sample covariance eigenvalues lie? What is the
condition number?

### RM.4 🟡 The semicircle from its transform
Show that $s(z) = \frac{-z + \sqrt{z^2 - 4}}2$ satisfies $s^2 + zs + 1 = 0$, and recover the density $\frac{\sqrt{4 - x^2}}{2\pi}$ from
$\frac1\pi\operatorname{Im}s(x + i0)$ (with the branch for which $\operatorname{Im}s > 0$).

### RM.5 🟡 Moments of a sample covariance
For $X$ an $n \times d$ matrix of i.i.d. $N(0, 1)$ entries and $S = X^\top X/n$, compute $\frac1d\mathbb E\operatorname{tr}S$ and $\frac1d\mathbb E\operatorname{tr}S^2$ exactly, and check
the limits against the Marchenko–Pastur mean 1 and second moment $1 + \gamma$.

### RM.6 🟡 How strong must a signal be?
With $n = 10^4$ samples in $d = 10^3$ dimensions, what is the weakest spike PCA can detect? If the spike is $\theta = 1$, where is the top
eigenvalue and how well aligned is the top eigenvector?

### RM.7 🟡 Repulsion in two dimensions
For a $2 \times 2$ GOE matrix $\begin{pmatrix} a & b \\ b & c\end{pmatrix}$ with $a, c \sim N(0, 1)$ and $b \sim N(0, \frac12)$ independent, find the exact density of the
eigenvalue gap. Rescale it to mean 1 and compare with the Wigner surmise.

### RM.8 🟡 The best overparameterised model
In the ridgeless risk $(1 - \frac1\gamma) + \frac{\sigma^2}{\gamma - 1}$ for $\gamma > 1$, find the $\gamma$ that minimises the risk, and its value for $\sigma = 0.5$.
Compare with the best underparameterised risk and with the null predictor $\hat\beta = 0$.

### RM.9 🟡 Free versus commuting sums
Let $A$ and $B$ be independent Wigner matrices with semicircle spectra of variances 1 and 3. Where is the right edge of the spectrum of
$A + B$? What would it be if $A$ and $B$ were diagonal with semicircle-distributed entries sorted in the same order?

### RM.10 🟣 Catalan numbers from the Stieltjes equation
Write $s(z) = -\sum_{k \ge 0}m_kz^{-k-1}$ for large $\lvert z\rvert$, where $m_k$ are the moments. Use $s^2 + zs + 1 = 0$ to show $m_{2k+1} = 0$ and
$m_{2k+2} = \sum_{i=0}^{k}m_{2i}m_{2k - 2i}$, the Catalan recursion.

### RM.11 🟣 Concentration of the largest eigenvalue
Show that $\lambda_{\max}$ is a 1-Lipschitz function of a symmetric matrix in the Frobenius norm. For the GOE, deduce from Gaussian
concentration that $P(\lvert\lambda_{\max} - \mathbb E\lambda_{\max}\rvert > t) \le 2e^{-nt^2/4}$. How does this compare with the true scale of the fluctuations?

### RM.12 🟣 The diagonal does not matter
Using the Hoffman–Wielandt inequality $\sum_i(\lambda_i(A) - \lambda_i(B))^2 \le \lVert A - B\rVert_F^2$ (eigenvalues sorted), show that setting the diagonal of
a Wigner matrix to zero changes its empirical spectral distribution by $O(n^{-1/2})$ in Wasserstein-2 distance.

### RM.13 🔴 Where the edges come from
Starting from the Marchenko–Pastur equation $\gamma z\,s^2 + (z + \gamma - 1)s + 1 = 0$, show that the density is supported where the
discriminant is negative, and that this gives the edges $(1 \pm \sqrt\gamma)^2$.

### RM.14 🔁 A law of large numbers for traces
For a GOE matrix, show that $\frac1n\operatorname{tr}W^2 \to 1$ almost surely, and that its fluctuations are of order $1/n$, not $1/\sqrt n$. (See
[the limit theorems](/math/probability/limit-theorems/).)

### RM.15 💻 Ridge removes the peak
Simulate minimum-norm least squares and ridge regression with penalty $\lambda = \sigma^2\gamma$ (objective $\frac1n\lVert y - Xb\rVert^2 + \lambda\lVert b\rVert^2$) for
$n = 200$, $\sigma^2 = 0.25$ and $\gamma$ from 0.5 to 2. What happens at $\gamma = 1$?

---

## Solutions

<details><summary>RM.1</summary>

Label the points 1–6. Non-crossing: (12)(34)(56), (12)(36)(45), (14)(23)(56), (16)(23)(45), (16)(25)(34). That is 5. All pairings:
$5 \cdot 3 \cdot 1 = 15$, so 10 cross. In $\frac1n\mathbb E\operatorname{tr}W^6$ the crossing pairings force the walk to revisit vertices, so they
contribute only $O(1/n)$, and the limit is 5.

</details>

<details><summary>RM.2</summary>

Entries of variance 1 give $W = \sqrt n \times$ (a Wigner matrix), so the spectrum is about $[-2\sqrt n, 2\sqrt n] = [-200, 200]$. Variance 4 doubles
it: $[-400, 400]$.

</details>

<details><summary>RM.3</summary>

$\gamma = 0.25$, so $[(1 - 0.5)^2, (1 + 0.5)^2] = [0.25, 2.25]$ and condition number 9, though the true covariance is the identity.

</details>

<details><summary>RM.4</summary>

$s^2 + zs + 1 = \frac{z^2 - 2z\sqrt{z^2 - 4} + z^2 - 4}{4} + \frac{-z^2 + z\sqrt{z^2 - 4}}{2} + 1 = 0$. For $\lvert x\rvert < 2$ and $z = x + i0$,
$\sqrt{x^2 - 4} = i\sqrt{4 - x^2}$ on the branch with positive imaginary part, so $\operatorname{Im}s = \frac{\sqrt{4 - x^2}}2$ and the density is
$\frac{\sqrt{4 - x^2}}{2\pi}$. For $\lvert x\rvert > 2$, $s$ is real and the density is 0.

</details>

<details><summary>RM.5</summary>

$\operatorname{tr}S = \frac1n\sum_{i,j}X_{ij}^2$, so $\frac1d\mathbb E\operatorname{tr}S = 1$. And $\operatorname{tr}S^2 = \frac1{n^2}\sum_{j,k}\big(\sum_iX_{ij}X_{ik}\big)^2$. For $j \ne k$ the inner
expectation is $n$; for $j = k$ it is $\mathbb E(\sum_iX_{ij}^2)^2 = n^2 + 2n$. So
$\frac1d\mathbb E\operatorname{tr}S^2 = \frac{(d - 1)n + n^2 + 2n}{n^2} = 1 + \frac{d + 1}{n} \to 1 + \gamma$.

</details>

<details><summary>RM.6</summary>

$\gamma = 0.1$, threshold $\sqrt{0.1} = 0.316$. For $\theta = 1$: $\lambda_{\max} \to 2 \times 1.1 = 2.2$ (the population value is 2), bulk edge
$(1 + 0.316)^2 = 1.73$, and overlap$^2$ $= (1 - 0.1)/(1 + 0.1) = 0.818$, so the eigenvector is at about 25° from the truth.

</details>

<details><summary>RM.7</summary>

The gap is $\sqrt{(a - c)^2 + 4b^2}$ with $a - c$ and $2b$ independent $N(0, 2)$. So the gap is $\sqrt2$ times a Rayleigh variable: density
$\frac s2e^{-s^2/4}$, mean $\sqrt\pi$. Rescaling to mean 1 gives exactly $\frac{\pi s}2e^{-\pi s^2/4}$, the Wigner surmise, which Wigner derived
this way. Simulation: $P(s < 0.1) = 0.00780$ against 0.00782.

</details>

<details><summary>RM.8</summary>

The derivative $\frac1{\gamma^2} - \frac{\sigma^2}{(\gamma - 1)^2}$ vanishes at $\frac{\gamma - 1}{\gamma} = \sigma$, i.e. $\gamma = \frac1{1 - \sigma}$. For $\sigma = 0.5$: $\gamma = 2$,
risk $0.5 + 0.25 = 0.75$. The null predictor has excess risk $\lVert\beta\rVert^2 = 1$. Underparameterised, the risk $\sigma^2\gamma/(1 - \gamma)$ is minimised
as $\gamma \to 0$, where it is 0: with $d \ll n$ least squares is nearly perfect. So in this model the overparameterised minimum is a
second, worse valley; it beats the null model but not a small model. (With ridge tuned well, the peak disappears; see RM.15.)

</details>

<details><summary>RM.9</summary>

Free semicircles add variances: $A + B$ is a semicircle of variance 4, with edge $2\sqrt4 = 4$. Commuting with matched order, the largest
eigenvalue is $2 + 2\sqrt3 = 5.46$. Generic position makes extremes partially cancel.

</details>

<details><summary>RM.10</summary>

$zs = -m_0 - \sum_{k \ge 1}m_kz^{-k}$ and $s^2 = \sum_{k \ge 2}\big(\sum_{j + l = k - 2}m_jm_l\big)z^{-k}$. With $m_0 = 1$, $s^2 + zs + 1 = 0$ gives, comparing
coefficients of $z^{-k}$: $m_1 = 0$ and $m_k = \sum_{j + l = k - 2}m_jm_l$ for $k \ge 2$. By induction odd moments vanish, and for $k = 2t + 2$ only
even $j, l$ contribute: $m_{2t+2} = \sum_{i=0}^{t}m_{2i}m_{2t - 2i}$, which is the Catalan recursion with $m_0 = 1$.

</details>

<details><summary>RM.11</summary>

$\lambda_{\max}(A) = \max_{\lVert x\rVert = 1}x^\top Ax$, so $\lvert\lambda_{\max}(A) - \lambda_{\max}(B)\rvert \le \lVert A - B\rVert_{\mathrm{op}} \le \lVert A - B\rVert_F$. Write the GOE in terms of
independent standard normals $g$: $W_{ij} = g_{ij}/\sqrt n$ for $i < j$ and $W_{ii} = \sqrt{2}g_{ii}/\sqrt n$. Then
$\lVert W - W'\rVert_F^2 = \frac2n\big(\sum_{i<j}(g_{ij} - g'_{ij})^2 + \sum_i(g_{ii} - g'_{ii})^2\big)$, so $\lambda_{\max}$ is $\sqrt{2/n}$-Lipschitz in $g$, and Gaussian
concentration gives $2e^{-t^2/(2 \cdot 2/n)} = 2e^{-nt^2/4}$. This allows fluctuations of order $n^{-1/2}$; the truth is $n^{-2/3}$.

</details>

<details><summary>RM.12</summary>

With $W'$ the matrix with zero diagonal, $\lVert W - W'\rVert_F^2 = \sum_iW_{ii}^2$, which has mean $n \cdot \frac{\operatorname{Var}H_{ii}}{n} = O(1)$. Hoffman–Wielandt gives
$\frac1n\sum_i(\lambda_i - \lambda_i')^2 \le \frac{O(1)}n$, and the left side bounds the squared Wasserstein-2 distance between the two empirical spectral
distributions (coupling sorted eigenvalues). So the distance is $O(n^{-1/2})$.

</details>

<details><summary>RM.13</summary>

Solving the quadratic, $s = \frac{-(z + \gamma - 1) \pm \sqrt{\Delta}}{2\gamma z}$ with $\Delta = (z + \gamma - 1)^2 - 4\gamma z = z^2 - 2(1 + \gamma)z + (1 - \gamma)^2$. For real
$z = x$, $s$ has a non-zero imaginary part, hence positive density, exactly when $\Delta < 0$. The roots of $\Delta$ are
$x = 1 + \gamma \pm 2\sqrt\gamma = (1 \pm \sqrt\gamma)^2$. Between them, $\operatorname{Im}s = \frac{\sqrt{-\Delta}}{2\gamma x}$, giving the density
$\frac{\sqrt{(\lambda_+ - x)(x - \lambda_-)}}{2\pi\gamma x}$.

</details>

<details><summary>RM.14</summary>

$\frac1n\operatorname{tr}W^2 = \frac1n\sum_{i,j}W_{ij}^2 = \frac{2}{n^2}\sum_{i<j}g_{ij}^2 + \frac{2}{n^2}\sum_ig_{ii}^2$. The first term is $\frac{n - 1}{n}$ times an average of $\binom n2$
i.i.d. $\chi^2_1$ variables, which tends to 1 almost surely by the strong law; the second is $O(1/n)$. Its variance is
$\frac{4}{n^4}\big(2\binom n2 + 2n\big) \approx \frac4{n^2}$, so the standard deviation is about $\frac2n$. Linear spectral statistics $\sum_if(\lambda_i)$ have $O(1)$
fluctuations without any $\sqrt n$ normalisation, because the eigenvalues are so rigid.

</details>

<details><summary>RM.15</summary>

[`sims/random_matrices.py`](../sims/random_matrices.py): ridgeless medians 0.27, 4.4, 4.7 and 0.87 at $\gamma = 0.5, 0.95, 1.05, 1.5$ (theory 0.25, 4.75,
5.05, 0.83), with the peak at $\gamma = 1$. Ridge with $\lambda = \sigma^2\gamma$ (the Bayes-optimal penalty for a $N(0, I/d)$ prior on $\beta$) gave 0.17,
0.37, 0.39, 0.40 and 0.64 at $\gamma = 0.5, 0.95, 1, 1.05, 2$: no peak at all, and lower risk everywhere. Double descent is a symptom of
interpolating without regularisation.

</details>
