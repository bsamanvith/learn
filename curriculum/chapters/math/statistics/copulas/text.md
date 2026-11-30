# Copulas and dependence

A <Ref to="math/probability/joint-and-conditional">joint distribution</Ref> mixes two kinds of information: how each variable behaves on its own (its
marginal) and how the variables move together (their dependence). Correlation tries to summarise the second with one number and often fails: it changes when
you take logs, it can't always reach 1, and it says nothing about whether extremes happen together. Copulas separate the two cleanly. This chapter shows how,
which numbers truly measure dependence, and why the difference between two copulas with the same correlation once mattered to the whole financial system.

## 1. Hook: same correlation, different crashes

Two assets have standard normal daily returns, and their correlation is 0.5. How likely is it that **both** have a 1-in-1,000 bad day on the same day?

If the dependence is Gaussian, the answer is $6.3 \times 10^{-5}$, 63 times the independent value: given one asset crashes, the other crashes 6.3% of the time. If
instead the dependence comes from a $t$ distribution with 3 degrees of freedom, with the same normal marginals and almost the same correlation (0.49), the answer
is $3.1 \times 10^{-4}$: **five times** as likely, and given one crash the other follows 31% of the time. Push the threshold further out and the Gaussian
conditional probability keeps falling towards 0, while the $t$ stays near 0.31.

Nothing about the marginals or the correlation distinguishes the two. The difference lives in the copula.

## 2. Intuition: strip off the marginals

Take any pair $(X, Y)$ with continuous distributions and replace each value by its percentile, $U = F(X)$ and $V = G(Y)$. Each of $U$ and $V$ is now uniform on $(0, 1)$, so
all the information about the marginals is gone. What remains, the joint distribution of $(U, V)$ on the unit square, is the **copula**: pure dependence.

- If $X$ and $Y$ are independent, the points fill the square evenly.
- If $Y$ is an increasing function of $X$, they lie on the diagonal; if decreasing, on the anti-diagonal.
- Anything in between is a cloud whose shape matters. Points piled into the bottom-left corner mean joint crashes; into the top-right, joint booms.

Going back is just as easy: take any copula and push $U$ and $V$ through any quantile functions, and you have a joint distribution with those marginals and that
dependence. So you can model the marginals and the dependence separately, which is exactly what risk models, hydrology and insurance do.

## 3. Definitions

- A **copula** is a CDF $C$ on $[0, 1]^2$ with uniform marginals: $C(u, 1) = u$, $C(1, v) = v$, $C(u, 0) = C(0, v) = 0$, and $C$ is 2-increasing
  ($C(u_2, v_2) - C(u_1, v_2) - C(u_2, v_1) + C(u_1, v_1) \ge 0$ for $u_1 \le u_2$, $v_1 \le v_2$).
- The **Fréchet–Hoeffding bounds**: $W(u, v) = \max(u + v - 1, 0) \le C(u, v) \le \min(u, v) = M(u, v)$. $M$ is perfect positive dependence (comonotonicity), $W$
  perfect negative, and $\Pi(u, v) = uv$ independence.
- **Kendall's τ**: $P((X_1 - X_2)(Y_1 - Y_2) > 0) - P((X_1 - X_2)(Y_1 - Y_2) < 0)$ for independent copies. **Spearman's** $\rho_S$: the Pearson correlation of $F(X)$ and $G(Y)$.
- **Tail dependence**: $\lambda_L = \lim_{q \downarrow 0}P(V \le q \mid U \le q) = \lim_{q \downarrow 0}C(q, q)/q$, and $\lambda_U = \lim_{q \uparrow 1}P(V > q \mid U > q)$.
- **Gaussian copula** $C_\rho(u, v) = \Phi_\rho(\Phi^{-1}(u), \Phi^{-1}(v))$; **$t$ copula** likewise with the bivariate $t_\nu$. **Archimedean**: $C(u, v) = \varphi^{-1}(\varphi(u) + \varphi(v))$ for a
  convex decreasing generator $\varphi$ with $\varphi(1) = 0$. Clayton: $\varphi(t) = (t^{-\theta} - 1)/\theta$, so $C = (u^{-\theta} + v^{-\theta} - 1)^{-1/\theta}$. Gumbel: $\varphi(t) = (-\log t)^\theta$.
  Frank: $\varphi(t) = -\log\frac{e^{-\theta t} - 1}{e^{-\theta} - 1}$.

## 4. Worked examples

### (a) Pearson moves, ranks don't

Draw from a Gaussian copula with $\rho = 0.7$ and transform the variables by increasing functions:

| marginals | Pearson | Spearman | Kendall |
|---|---|---|---|
| normal | 0.700 | 0.682 | 0.484 |
| lognormal, $\sigma = 1$ | 0.598 | 0.682 | 0.484 |
| lognormal, $\sigma = 2$ | 0.397 | 0.682 | 0.484 |
| cubed normal | 0.554 | 0.682 | 0.484 |

The rank correlations match the formulas $\rho_S = \frac6\pi\arcsin\frac\rho2 = 0.683$ and $\tau = \frac2\pi\arcsin\rho = 0.494$ (the sample values are within noise), whatever the marginals.
Pearson's correlation changes with every transformation. Worse, for lognormal marginals with $\sigma = 1$ and $\sigma = 2$, Pearson correlation can only lie in $[-0.090, 0.666]$:
a correlation of 0.4 between them may be close to the strongest possible dependence, and $-0.5$ is impossible.

### (b) Four copulas, one τ

Set Kendall's $\tau = 0.5$ in four families: Gaussian ($\rho = 0.707$), $t_3$ ($\rho = 0.707$), Clayton ($\theta = 2$) and Frank ($\theta = 5.74$). With two million draws each:

| copula | $P(V < 1\% \mid U < 1\%)$ | $P(V > 99\% \mid U > 99\%)$ | tail dependence |
|---|---|---|---|
| Gaussian | 0.27 | 0.27 | 0 (slowly) |
| $t_3$ | 0.47 | 0.47 | 0.45 both tails |
| Clayton | 0.71 | 0.03 | $\lambda_L = 2^{-1/2} = 0.71$ |
| Frank | 0.06 | 0.06 | 0 |

They agree on every rank correlation and disagree by a factor of ten about joint extremes. Clayton suits losses that crash together but rise independently;
the $t$ is symmetric; Gumbel (not shown) is Clayton's mirror image, with upper tail dependence $2 - 2^{1/\theta}$.

### (c) The $t$ copula's tail

The $t$ copula's tail dependence is $\lambda = 2t_{\nu+1}\big(-\sqrt{(\nu + 1)(1 - \rho)/(1 + \rho)}\big)$: 0.31 for $\rho = 0.5$, $\nu = 3$, but 0.08 for $\nu = 10$; and 0.45 for $\rho = 0.7$,
$\nu = 3$. As $\nu \to \infty$ it tends to the Gaussian's 0. Even with $\rho = 0$ the $t$ copula has tail dependence (0.12 for $\nu = 3$), because the shared random scale makes
both variables large at once.

### (d) Fitting from ranks

Simulate 1,000 pairs from a $t_4$ copula with $\rho = 0.6$, with exponential and lognormal marginals, and pretend you know neither. Replace each variable by its
ranks divided by $n + 1$ (the **pseudo-observations**), and fit Gaussian, $t$ and Clayton copulas by maximum pseudo-likelihood. In 200 repetitions AIC picked the $t$
copula every time, with a median fitted $\nu = 3.9$. Ranks are enough because the copula is exactly the dependence that survives monotone transformations.

## 5. Faded example

A Clayton copula with $\theta = 1$.

1. $C(u, v) = (u^{-1} + v^{-1} - 1)^{-1}$, so $C(0.5, 0.5) = (2 + 2 - 1)^{-1} = $ ___ . *(1/3)*
2. Under independence it would be $0.25$; so $P(U \le \frac12, V \le \frac12)$ is ___ than under independence. *(larger)*
3. Kendall's $\tau = \theta/(\theta + 2) = $ ___ . *(1/3)*
4. $C(q, q)/q = (2q^{-1} - 1)^{-1}/q = 1/(2 - q)$, which tends to ___ as $q \to 0$: the lower tail dependence $2^{-1/\theta}$. *(1/2)*
5. $C(q, q)$ near $q = 1$ behaves like $2q - 1 + o(1 - q)$, so $\lambda_U = $ ___ . *(0)*

## 6. Quick checks

1. What does Sklar's theorem say? *(Every joint CDF is $C(F(x), G(y))$ for a copula $C$, unique when the marginals are continuous.)*
2. Why are Kendall's τ and Spearman's ρ better dependence measures than Pearson's? *(They depend only on the copula, so they are invariant under increasing transformations, and they reach ±1 for perfect monotone dependence.)*
3. What is the tail dependence of the Gaussian copula with $\rho < 1$? *(Zero.)*
4. Which Archimedean copula has lower but no upper tail dependence? *(Clayton.)*
5. How do you fit a copula without modelling the marginals? *(Use rank-based pseudo-observations and maximise the copula likelihood.)*

## 7. Theory

### Sklar's theorem

**Theorem.** Let $H$ be a joint CDF with marginals $F$ and $G$. Then there is a copula $C$ with $H(x, y) = C(F(x), G(y))$ for all $x, y$; $C$ is unique on $\operatorname{Ran}F \times \operatorname{Ran}G$.
Conversely, for any copula $C$ and CDFs $F, G$, $C(F(x), G(y))$ is a joint CDF with marginals $F$ and $G$.

*Proof for continuous marginals.* $U = F(X)$ is uniform, since $P(F(X) \le u) = P(X \le F^{-1}(u)) = u$. Let $C$ be the joint CDF of $(U, V) = (F(X), G(Y))$. Then
$H(x, y) = P(X \le x, Y \le y) = P(F(X) \le F(x), G(Y) \le G(y)) = C(F(x), G(y))$, using that $F$ is non-decreasing and $X \le x \iff F(X) \le F(x)$ almost surely. Uniqueness: any copula
with this property agrees with $C$ on $\operatorname{Ran}F \times \operatorname{Ran}G = [0, 1]^2$. The converse is the inverse transform: $(F^{-1}(U), G^{-1}(V))$ with $(U, V) \sim C$ has CDF $C(F(x), G(y))$.

With discrete marginals the copula is not unique, and rank-based methods need care: ties carry information about the marginals, not the dependence.

**Invariance.** If $\alpha$ and $\beta$ are strictly increasing, $(\alpha(X), \beta(Y))$ has the same copula as $(X, Y)$. So anything defined through the copula, such as $\tau$,
$\rho_S$ and $\lambda$, is invariant; Pearson correlation, which uses the marginals, is not.

### Fréchet–Hoeffding bounds

$C(u, v) \le \min(u, v)$ because $P(U \le u, V \le v) \le P(U \le u)$; and $C(u, v) \ge u + v - 1$ because $P(U > u \text{ or } V > v) \le (1 - u) + (1 - v)$. $M$ is attained by $V = U$, $W$ by
$V = 1 - U$. **Hoeffding's identity** $\operatorname{Cov}(X, Y) = \iint(H(x, y) - F(x)G(y))\,dx\,dy$ then shows that the attainable Pearson correlations for given marginals form an
interval $[\rho_{\min}, \rho_{\max}]$ attained by $W$ and $M$; for lognormals, $\rho_{\max} = (e^{\sigma_1\sigma_2} - 1)/\sqrt{(e^{\sigma_1^2} - 1)(e^{\sigma_2^2} - 1)}$.

### Rank correlations as copula functionals

$$\tau = 4\int_{[0,1]^2}C(u, v)\,dC(u, v) - 1, \qquad \rho_S = 12\int_0^1\int_0^1\big(C(u, v) - uv\big)\,du\,dv.$$

For an Archimedean copula, $\tau = 1 + 4\int_0^1\varphi(t)/\varphi'(t)\,dt$, giving $\tau = \theta/(\theta + 2)$ for Clayton and $1 - 1/\theta$ for Gumbel. For elliptical copulas $\tau = \frac2\pi\arcsin\rho$
regardless of the generator, which is why $\rho$ can be estimated robustly as $\sin(\pi\hat\tau/2)$.

### Tail dependence

$\lambda_L = \lim_{q \to 0}C(q, q)/q$. For the Gaussian copula with $\rho < 1$, $C(q, q)/q = P(Z_2 \le z \mid Z_1 \le z)$ with $z = \Phi^{-1}(q) \to -\infty$; given $Z_1 \approx z$, $Z_2 \sim N(\rho z, 1 - \rho^2)$,
and $P(Z_2 \le z) = \Phi\big(z(1 - \rho)/\sqrt{1 - \rho^2}\big) \to 0$. The convergence is slow, like $q^{(1-\rho)/(1+\rho)}$ up to logs, so at practical levels the Gaussian copula shows some joint
extremes; the point is that they vanish further out. For the $t$ copula, write $X_i = \sqrt W Z_i$ with a common $W$; large values of both come mostly from a large common $W$,
which gives the positive limit in §4(c). For Clayton, $C(q, q)/q = (2 - q^\theta)^{-1/\theta} \to 2^{-1/\theta}$.

### Estimation

With marginals unknown, use pseudo-observations $\hat U_i = R_i/(n + 1)$ from ranks. **Maximum pseudo-likelihood** (Genest, Ghoudi and Rivest) maximises
$\sum_i\log c_\theta(\hat U_i, \hat V_i)$, where $c$ is the copula density; it is consistent and asymptotically normal, with a variance that accounts for the rank transform. **Inversion of
τ** sets $\theta$ so the copula's $\tau$ equals the sample's, which is simple and robust for one-parameter families. Goodness of fit compares the empirical copula
$\hat C_n(u, v) = \frac1n\sum\mathbf 1\{\hat U_i \le u, \hat V_i \le v\}$ with the fitted one.

### Higher dimensions

Sklar's theorem holds in $d$ dimensions. One-parameter Archimedean copulas are too rigid for $d > 2$ (every pair has the same dependence), so practice uses elliptical
copulas, nested Archimedean copulas, or **vine copulas**, which build a $d$-dimensional copula from $d(d - 1)/2$ bivariate copulas, some conditional, arranged in a tree.

## 8. Pitfalls

- **Correlation as dependence**: zero correlation does not mean independence, and correlation depends on the marginals.
- **Gaussian copula for joint extremes**: zero tail dependence understates the chance of everything going wrong at once.
- **Fitting tails from the middle**: a copula fitted to all data is driven by the bulk; check the corners (empirical $P(V < q \mid U < q)$) separately.
- **Discrete data**: copulas are not unique and ranks have ties; use specialised methods.
- **Mis-specified marginals**: a parametric fit of the marginals that is wrong distorts the estimated copula; ranks avoid this.
- **Calibrating to one number**: matching a single correlation leaves the copula's shape, and so the tails, undetermined.

## 9. Simulation

`sims/copulas.py` compares joint-crash probabilities under Gaussian and $t_3$ copulas, computes tail-dependence coefficients, checks the invariance of rank
correlations under monotone transforms and the attainable range of Pearson correlation for lognormals, compares four families at equal Kendall's τ, and fits
copulas to rank-based pseudo-observations with AIC selection. The tour's figures let you change the marginals and watch Pearson move while ranks stay fixed,
and compare the corners of four copula families at the same τ.

## 12. Connections

- Copulas are <Ref to="math/probability/joint-and-conditional">joint distributions</Ref> with uniform marginals; Sklar's theorem is the inverse-transform method applied to each coordinate.
- Joint extremes are the multivariate side of [extreme value theory](/math/statistics/extreme-value-theory/): bivariate extreme-value copulas such as Gumbel are max-stable.
- Rank correlations are the parameters of [nonparametric tests](/math/statistics/nonparametric-tests/) for association.
- Gaussian copulas underlie "Gaussianisation" tricks in machine learning, such as normalising flows' marginal transforms.

## Further reading

- Nelsen, *An Introduction to Copulas*, ch. 2, 4 and 5.
- Embrechts, McNeil and Straumann, "Correlation and dependence in risk management: properties and pitfalls".
- McNeil, Frey and Embrechts, *Quantitative Risk Management*, ch. 7.
