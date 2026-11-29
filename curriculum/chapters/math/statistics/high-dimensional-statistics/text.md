# High-dimensional statistics

Classical theory fixes the number of parameters $p$ and lets the sample size $n$ grow. Genomics, imaging, finance and machine learning routinely have $p$ comparable to
$n$ or far larger, and then the classical answers are wrong: least squares has no unique solution, the sample covariance is badly distorted, and principal
components can be pure noise. What rescues inference is structure, usually sparsity, and the tools that measure what it buys are non-asymptotic: bounds that hold
for each $n$ and $p$, built from <Ref to="math/probability/concentration">concentration inequalities</Ref>. This chapter does four things with them: it bounds the error
of the sample covariance, proves the <Ref to="math/statistics/regularised-regression">lasso</Ref>'s rate, finds the threshold at which PCA starts to work, and shows
that no estimator can do much better.

## 1. Hook: 200 observations, 1,000 unknowns

Draw a $200 \times 1000$ Gaussian design $X$ and a response $y = X\beta + \varepsilon$, where $\beta$ has 10 nonzero entries equal to $\pm1$ and $\varepsilon \sim N(0, I)$.

- Least squares has an 800-dimensional space of exact fits. The minimum-norm one has squared error $\lVert\hat\beta - \beta\rVert^2 = 8.1$, against 10 for guessing $\hat\beta = 0$.
- The lasso with the textbook penalty $\lambda = 2\sqrt{2\log d/n} = 0.53$ selects exactly the 10 true variables, and nothing else. Its error is 3.1, mostly from
  shrinking each coefficient by about $\lambda$.
- Refitting least squares on those 10 gives error **0.078**, as good as an oracle that was told the support.

So 200 observations can pin down 10 unknowns hidden among 1,000. The cost of not knowing which 10 turns out to be a factor of $\log d$, and nothing more.

## 2. Intuition: where the log d comes from

Suppose you knew the support. Then you'd run least squares on $s$ variables and get error about $\sigma^2s/n$. Not knowing it, you have to tell signal from noise
in each of $d$ coordinates. A noise coordinate's correlation with the residual is about $N(0, \sigma^2/n)$, and the largest of $d$ such values is about
$\sigma\sqrt{2\log d/n}$: for $d = 1000$ and 200 draws, $\mathbb E\max_j\lvert Z_j\rvert = 3.4$ against $\sqrt{2\log d} = 3.7$. Any threshold that keeps noise out
must exceed this, and each of the $s$ true coefficients is then estimated with an error of about the threshold, giving $s \cdot \sigma^2\log d/n$.

The same logic sets every rate in this chapter: union bounds over $d$ coordinates cost $\log d$; over all directions in $\mathbb R^p$ they cost $p$, which is why
the sample covariance needs $n \gg p$.

## 3. Definitions

**Sparsity.** $\beta \in \mathbb R^d$ is $s$-sparse if $\lvert\operatorname{supp}\beta\rvert \le s$. The **lasso** is

$$\hat\beta \in \arg\min_b\ \frac1{2n}\lVert y - Xb\rVert_2^2 + \lambda\lVert b\rVert_1.$$

**Restricted eigenvalue (RE) condition.** For $S = \operatorname{supp}\beta$, define the cone $\mathcal C(S) = \{\Delta : \lVert\Delta_{S^c}\rVert_1 \le 3\lVert\Delta_S\rVert_1\}$.
$X$ satisfies RE with constant $\kappa > 0$ if

$$\frac1n\lVert X\Delta\rVert_2^2 \ge \kappa\lVert\Delta\rVert_2^2 \qquad \text{for all } \Delta \in \mathcal C(S).$$

When $d > n$, $X$ has a null space, so no lower bound can hold for all $\Delta$; RE asks for one only on the cone of nearly-sparse directions. Gaussian designs
satisfy it with high probability once $n \gtrsim s\log d$.

**Spiked covariance model.** $\Sigma = I_p + \theta vv^\top$ with $\lVert v\rVert = 1$ and $\theta > 0$, observed through $n$ samples with $p/n \to \gamma$.

**Minimax risk.** For a parameter set $\Theta$ and loss $L$,

$$\mathfrak M_n(\Theta) = \inf_{\hat\theta}\sup_{\theta \in \Theta}\mathbb E_\theta L(\hat\theta, \theta),$$

the best worst-case risk over all estimators (see [decision theory](/math/statistics/decision-theory/)).

## 4. Worked examples

### (a) The lasso's rate, numerically

With $d = 1000$, $s = 10$ and $\lambda = 2\sqrt{2\log d/n}$, averaging 10 runs:

| $n$ | lasso error | $s\log d/n$ | ratio | oracle $s/n$ |
|---|---|---|---|---|
| 100 | 6.50 | 0.69 | 9.4 | 0.100 |
| 200 | 3.56 | 0.35 | 10.3 | 0.050 |
| 400 | 1.38 | 0.17 | 8.0 | 0.025 |
| 800 | 0.71 | 0.086 | 8.2 | 0.013 |

The error falls like $n^{-1.1}$ and stays at about 9 times $s\log d/n$, well within the theorem's constant of 72 below. Growing $d$ from 50 to 5,000 at
$n = 200$, $s = 5$ moves the error only from 0.95 to 1.85: a hundredfold increase in dimension costs less than a factor of 2.

### (b) The sample covariance

With $\Sigma = I$ and $n = 1000$, the operator-norm error $\lVert S - I\rVert_{\text{op}}$ is 0.20, 0.72, 1.88 and 2.91 for $p = 10, 100, 500, 1000$, matching
$2\sqrt{p/n} + p/n$ (0.21, 0.73, 1.91, 3.00), the Marchenko–Pastur edge. With $p = n$ the sample covariance is wrong by a factor of 3 in some direction even
though every entry is a consistent estimate.

### (c) The BBP transition

$p = 400$, $n = 800$, so $\gamma = 0.5$ and the threshold is $\sqrt\gamma = 0.71$. The bulk of the eigenvalues ends at $(1 + \sqrt\gamma)^2 = 2.91$.

| $\theta$ | top eigenvalue | theory | $\langle\hat v, v\rangle^2$ | theory |
|---|---|---|---|---|
| 0.5 | 2.93 | 2.91 (edge) | 0.00 | 0 |
| 1 | 2.98 | 3.00 | 0.35 | 0.33 |
| 2 | 3.70 | 3.75 | 0.64 | 0.70 |
| 4 | 5.57 | 5.63 | 0.87 | 0.86 |

Below the threshold, a spike that raises the variance in one direction by 50% leaves no trace in the spectrum and none in the top eigenvector. Above it, the top
eigenvalue is biased upwards (5.57 against a true $1 + \theta = 5$) and the eigenvector is only partly aligned.

## 5. Faded example

Apply the lasso bound $\lVert\hat\beta - \beta\rVert_2^2 \le 9s\lambda^2/\kappa^2$ with $\lambda = 2\sigma\sqrt{2\log d/n}$, $\sigma = 1$, $\kappa = 1$.

1. With $d = 10^4$, $\log d = $ ___ . *(9.21)*
2. With $n = 500$: $\lambda^2 = 8\log d/n = $ ___ . *(0.147)*
3. With $s = 5$: the bound is $9 \times 5 \times 0.147 = $ ___ . *(6.6)*
4. To make it at most 1 you need $n \ge 72 \times 5 \times 9.21 = $ ___ . *(about 3,300)*
5. The oracle error $s/n$ at that $n$ is ___ ; the $\log d$ factor and the constant together cost a factor of about ___ . *(0.0015; 660)*

The constants in such bounds are loose; their value is in the shape, $s\log d/n$, which the simulations confirm.

## 6. Quick checks

1. Why does the lasso's error carry a $\log d$? *(The penalty must exceed the largest of $d$ noise correlations, about $\sigma\sqrt{2\log d/n}$.)*
2. Why can't the RE condition hold for all directions when $d > n$? *($X$ has a null space: $X\Delta = 0$ for some $\Delta \ne 0$.)*
3. How big is $\lVert S - \Sigma\rVert_{\text{op}}$ for isotropic data? *(About $2\sqrt{p/n} + p/n$.)*
4. When does the top sample eigenvalue separate from the bulk in the spiked model? *(When $\theta > \sqrt{p/n}$.)*
5. What does Fano's inequality need? *(Many parameters that are far apart in the loss but close in KL divergence.)*

## 7. Theory

### The lasso: the basic inequality and the cone

Let $\Delta = \hat\beta - \beta$. Optimality of $\hat\beta$ against $\beta$ gives the **basic inequality**

$$\frac1{2n}\lVert X\Delta\rVert_2^2 \le \frac1n\varepsilon^\top X\Delta + \lambda\big(\lVert\beta\rVert_1 - \lVert\beta + \Delta\rVert_1\big).$$

On the event $\lVert X^\top\varepsilon\rVert_\infty/n \le \lambda/2$, Hölder bounds the first term by $\frac\lambda2\lVert\Delta\rVert_1$. Since $\beta_{S^c} = 0$,
$\lVert\beta\rVert_1 - \lVert\beta + \Delta\rVert_1 \le \lVert\Delta_S\rVert_1 - \lVert\Delta_{S^c}\rVert_1$. Together,

$$0 \le \frac1{2n}\lVert X\Delta\rVert_2^2 \le \frac\lambda2\big(3\lVert\Delta_S\rVert_1 - \lVert\Delta_{S^c}\rVert_1\big),$$

so $\Delta \in \mathcal C(S)$. Apply RE and $\lVert\Delta_S\rVert_1 \le \sqrt s\lVert\Delta\rVert_2$:

$$\kappa\lVert\Delta\rVert_2^2 \le \frac1n\lVert X\Delta\rVert_2^2 \le 3\lambda\sqrt s\lVert\Delta\rVert_2 \quad\Longrightarrow\quad \lVert\Delta\rVert_2 \le \frac{3\sqrt s\lambda}{\kappa}.$$

### The noise event

If the columns have $\lVert X_j\rVert_2^2 = n$, then $X_j^\top\varepsilon/n \sim N(0, \sigma^2/n)$, and a Gaussian tail plus a union bound over $d$ columns gives

$$\mathbb P\Big(\frac{\lVert X^\top\varepsilon\rVert_\infty}n > t\Big) \le 2d\,e^{-nt^2/(2\sigma^2)}.$$

With $t = \sigma\sqrt{2\log(2d/\delta)/n}$ the right side is $\delta$. So $\lambda = 2\sigma\sqrt{2\log(2d/\delta)/n}$ works with probability $1 - \delta$, and the
theorem gives $\lVert\hat\beta - \beta\rVert_2^2 \le 72\sigma^2s\log(2d/\delta)/(\kappa^2n)$. For large $d$ this is the hook's $\lambda = 2\sigma\sqrt{2\log d/n}$ up to a
lower-order term; in practice the smaller value works because the union bound is loose. The only probabilistic input is a maximum of $d$ sub-Gaussians, which is why the result extends
far beyond Gaussian noise.

### The restricted eigenvalue condition holds for random designs

For rows $x_i \sim N(0, \Sigma)$, Raskutti, Wainwright and Yu showed that with high probability
$\frac1{\sqrt n}\lVert X\Delta\rVert_2 \ge \frac14\lVert\Sigma^{1/2}\Delta\rVert_2 - 9\rho(\Sigma)\sqrt{\log d/n}\,\lVert\Delta\rVert_1$ for all $\Delta$, where
$\rho(\Sigma)^2 = \max_j\Sigma_{jj}$. On the cone, $\lVert\Delta\rVert_1 \le 4\sqrt s\lVert\Delta\rVert_2$, so RE holds with $\kappa$ of order $\lambda_{\min}(\Sigma)$ once
$n \gtrsim s\log d$. The design need not be
orthogonal, only not too correlated on sparse directions.

### Covariance in operator norm

Write $\lVert S - \Sigma\rVert_{\text{op}} = \sup_{u \in S^{p-1}}\lvert u^\top(S - \Sigma)u\rvert$. For a fixed $u$, $u^\top Su$ is an average of $n$ sub-exponential
variables, so Bernstein's inequality controls it with tail $e^{-cn\min(t, t^2)}$. A $\frac14$-net of the sphere has at most $9^p$ points, and a union bound over it gives

$$\lVert S - \Sigma\rVert_{\text{op}} \le C\lVert\Sigma\rVert_{\text{op}}\Big(\sqrt{\frac{p + u}n} + \frac{p + u}n\Big) \quad \text{with probability } 1 - 2e^{-u}.$$

The $p$ in the bound is the log of the net's size: a union bound over a $p$-dimensional sphere costs $p$, just as one over $d$ coordinates costs $\log d$.

### The spiked model

Write $X = Z\Sigma^{1/2}$ and look for eigenvalues $\ell$ of $S$ outside the bulk. A rank-one perturbation argument reduces the eigenvalue condition outside the bulk to a scalar
equation in the quadratic form $v^\top(\ell I - S_0)^{-1}v$, where $S_0$ is a sample covariance of pure noise; as $p/n \to \gamma$ that quadratic form converges to the
Stieltjes transform of the Marchenko–Pastur law at $\ell$. Solving gives an outlier at $(1 + \theta)(1 + \gamma/\theta)$ exactly when $\theta > \sqrt\gamma$, and the
eigenvector overlap $(1 - \gamma/\theta^2)/(1 + \gamma/\theta)$. Below the threshold the top eigenvalue fluctuates at the edge on the Tracy–Widom scale $n^{-2/3}$, and
no estimator based on the top eigenvector beats a random guess. Sparse PCA can do better when $v$ is sparse, but at a computational cost: under the planted-clique
hypothesis, no polynomial-time method attains the information-theoretic threshold.

### Lower bounds by Fano

Let $\theta_1, \dots, \theta_M$ be parameters with $L(\theta_j, \theta_k) \ge 4\delta$ for $j \ne k$. Any estimator yields a test: pick the closest $\theta_j$. If $V$ is
uniform on $\{1, \dots, M\}$ and $Y \sim P_{\theta_V}$, then **Fano's inequality** gives

$$\inf_{\hat\theta}\max_j\mathbb E_{\theta_j}L(\hat\theta, \theta_j) \ge \delta\Big(1 - \frac{I(V; Y) + \log 2}{\log M}\Big), \qquad I(V; Y) \le \max_{j, k}\operatorname{KL}(P_{\theta_j}\Vert P_{\theta_k}).$$

For sparse regression, take $s$-sparse vectors $\beta_j = \delta' w_j$ with $w_j \in \{0, \pm1\}^d$ having pairwise Hamming distance at least $s/2$; a
Gilbert–Varshamov count gives $\log M \ge \frac s2\log\frac{d - s}{s/2}$. With an orthogonal-ish design, $\operatorname{KL} = \frac n{2\sigma^2}\lVert\beta_j - \beta_k\rVert^2 \lesssim n\delta'^2s/\sigma^2$.
Choosing $\delta'^2 \asymp \sigma^2\log(d/s)/n$ keeps the KL below $\frac12\log M$, and

$$\inf_{\hat\beta}\sup_{\lVert\beta\rVert_0 \le s}\mathbb E\lVert\hat\beta - \beta\rVert_2^2 \gtrsim \frac{\sigma^2s\log(d/s)}n.$$

The lasso's $s\log d/n$ matches this up to constants when $s \le d^{1 - c}$.

## 8. Pitfalls

- **Classical asymptotics with $p/n$ not small**: $\chi^2$ approximations, the consistency of $S$ and the usefulness of PCA all fail; look for a bound that keeps $p/n$.
- **Reading lasso coefficients as unbiased estimates**: they are shrunk by about $\lambda$; refit on the support, or use a debiased lasso for confidence intervals.
- **Inference after selection**: p-values and intervals from a model the lasso chose ignore the selection and are too optimistic; use sample splitting, selective
  inference or the debiased lasso.
- **Trusting support recovery**: exact recovery needs much more than the error bound, namely an irrepresentability condition and a minimum signal strength of order
  $\sigma\sqrt{\log d/n}$.
- **Interpreting the top principal component as a signal**: below the BBP threshold it is noise, and even above it the eigenvalue is biased upwards.

## 9. Simulation

`sims/high_dimensional.py` runs coordinate-descent lasso on the hook's problem, measures its error against $n$ and $d$, checks the $\sqrt{2\log d}$ growth of the
maximum of Gaussians, tests the BBP predictions and the operator-norm error of the sample covariance, and counts the Fano packing. The tour's figures fit the lasso
live as you change $n$, $s$ and $\lambda$, and draw the eigenvalues of a spiked sample covariance against the Marchenko–Pastur law.

## 12. Connections

- The tools are <Ref to="math/probability/concentration">concentration inequalities</Ref>; the estimator is the <Ref to="math/statistics/regularised-regression">lasso</Ref>.
- Marchenko–Pastur and $T^2$'s failure for $p \ge n$ appear in [multivariate analysis](/math/statistics/multivariate-analysis/); sparse inverse covariances are
  [Gaussian graphical models](/math/statistics/gaussian-graphical-models/).
- Minimax risk comes from [decision theory](/math/statistics/decision-theory/); the same non-asymptotic style drives [learning theory](/ml/theory/).

## Further reading

- Wainwright, *High-Dimensional Statistics*, ch. 6–8 and 15, for the full theory.
- Vershynin, *High-Dimensional Probability*, ch. 4–5, for random matrices.
- Hastie, Tibshirani and Wainwright, *Statistical Learning with Sparsity*, ch. 11, for a gentler account of the lasso's theory.
