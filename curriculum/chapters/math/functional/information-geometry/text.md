# Information geometry and the natural gradient

The tour fitted a Gaussian three ways and found that gradient descent's speed depends on the parametrisation while the natural gradient's does not. This text proves why. It derives the Fisher information as the covariance of the score and the Hessian of KL, shows that it transforms as a Riemannian metric, solves the KL-constrained steepest-descent problem to get the natural gradient, proves the Cramér–Rao bound, and works out the natural gradient for exponential families, where it becomes Fisher scoring and mirror descent. The last sections cover the approximations used in deep learning and reinforcement learning.

- **Fisher information.** The score's covariance, the negative expected Hessian of the log-likelihood, and the Hessian of KL.
- **A metric.** It transforms like a Riemannian metric, and on the simplex it is the round metric of a sphere.
- **Natural gradient.** $F^{-1}\nabla L$ is steepest descent under a KL budget and does not depend on the parametrisation.
- **Cramér–Rao.** $F^{-1}/n$ bounds the covariance of unbiased estimators, and the MLE attains it asymptotically.
- **In practice.** Fisher scoring, mirror descent, TRPO, K-FAC, Adam and the empirical Fisher.

Every number is checked by [`sims/infogeo.py`](/math/functional/information-geometry/sims/infogeo/).

Notation: $p_\theta(x)$ is a model with parameters $\theta \in \mathbb R^d$, $s_\theta(x) = \nabla_\theta\log p_\theta(x)$ its score, $F(\theta)$ its Fisher information, $L(\theta)$ a loss, and $\mathrm{KL}(p\,\|\,q) = \mathbb E_p\log(p/q)$ (<Ref to="math/information/entropy-and-kl#kl">KL divergence</Ref>). Riemannian metrics and gradients are as in <Ref to="math/functional/manifolds#metrics">manifolds</Ref>.

## 1. Hook: parameters are not the model

A statistical model is a set of distributions; parameters are names for its members. The same Gaussian can be named by $(\mu, \sigma)$, $(\mu, \log\sigma)$, $(\mu, \sigma^2)$ or the natural parameters $(\mu/\sigma^2, -1/2\sigma^2)$. A sensible learning algorithm should not care which naming you chose, but gradient descent does, because "the direction of steepest descent" depends on how you measure the length of a step, and gradient descent measures it in the Euclidean norm of the names. In the tour, that choice decided between convergence in 1415 steps and no convergence in 100,000. Rao in 1945 and Amari from the 1980s onwards took the opposite view: measure the length of a step by how much it changes the distribution. Done to second order, that measure is the Fisher information, and it turns every parametric model into a Riemannian manifold.

## 2. Intuition: distinguishability

Two distributions are far apart if samples tell them apart easily. Changing a Bernoulli's $p$ from $0.50$ to $0.51$ is nearly undetectable; changing it from $0.001$ to $0.011$ multiplies the rate of rare events by eleven and is obvious. Changing a Gaussian's mean by $0.1$ is a big change if $\sigma = 0.01$ and a negligible one if $\sigma = 10$. The Fisher information measures exactly this: it is the variance of the score, the per-sample evidence about $\theta$. A large $F$ means each sample carries a lot of information, nearby parameters are easy to distinguish, and so they should count as far apart.

For optimisation, this says how big a step really is. A step of $0.1$ in $\sigma$ near $\sigma = 0.2$ changes the distribution enormously, while the same step near $\sigma = 5$ barely changes it. The natural gradient sizes its steps by their effect on the distribution, which is what the loss actually depends on.

## 3. Definition

**Score.** $s_\theta(x) = \nabla_\theta\log p_\theta(x)$.

**Fisher information.** $F(\theta) = \mathbb E_{x\sim p_\theta}[s_\theta s_\theta^\top]$. For $n$ independent samples the information adds up to $nF(\theta)$.

**Fisher–Rao metric.** The Riemannian metric $g_\theta(u, v) = u^\top F(\theta)v$ on the parameter space, defined where $F$ is positive definite.

**Natural gradient.** $\tilde\nabla L(\theta) = F(\theta)^{-1}\nabla L(\theta)$, the Riemannian gradient of $L$ for the Fisher metric. Natural gradient descent is $\theta_{k+1} = \theta_k - \eta F(\theta_k)^{-1}\nabla L(\theta_k)$.

**Empirical Fisher.** $\hat F(\theta) = \frac1n\sum_i\nabla\log p_\theta(y_i\mid x_i)\nabla\log p_\theta(y_i\mid x_i)^\top$, using the observed labels $y_i$ rather than labels sampled from the model.

**Examples.**
- Bernoulli($p$): $F = \frac1{p(1 - p)}$.
- $\mathcal N(\mu, \sigma^2)$: in $(\mu, \sigma)$, $F = \operatorname{diag}(\frac1{\sigma^2}, \frac2{\sigma^2})$; in $(\mu, \log\sigma)$, $\operatorname{diag}(\frac1{\sigma^2}, 2)$; in $(\mu, v = \sigma^2)$, $\operatorname{diag}(\frac1v, \frac1{2v^2})$.
- Categorical with softmax logits $\theta$: $F = \operatorname{diag}(\pi) - \pi\pi^\top$, which is singular along the direction $(1, \dots, 1)$ that does not change $\pi$.
- Logistic regression with inputs $x_i$: $F = \frac1n\sum_i\pi_i(1 - \pi_i)x_ix_i^\top$.

## 4. Worked examples

### (a) Fitting a Gaussian in four ways

Data: 1000 samples from $\mathcal N(3, 1)$, with sample mean $2.9520$ and standard deviation $0.9768$. Minimise the average negative log-likelihood $\ell(\mu, \sigma) = \log\sigma + \frac{s^2 + (\mu - \bar x)^2}{2\sigma^2}$, counting steps until $\ell - \ell^* < 10^{-10}$:

| start | step | GD in $\sigma$ | GD in $\log\sigma$ | GD in $\sigma^2$ | natural |
|---|---|---|---|---|---|
| $(0, 5)$ | 0.01 | 2805 | 1765 | 70,004 | 1431 |
| $(0, 5)$ | 0.1 | 277 | 172 | 6998 | 138 |
| $(0, 5)$ | 0.5 | 52 | 30 | 1397 | 22 |
| $(0, 5)$ | 1.0 | > 100,000 | > 100,000 | 696 | 6 |
| $(0, 0.2)$ | 0.01 | 8824 | 1467 | 99,089 | 1300 |
| $(0, 0.2)$ | 0.1 | 72,878 | 440 | > 100,000 | 130 |
| $(0, 0.2)$ | 0.5 | > 100,000 | 1415 | > 100,000 | 26 |
| $(0, 0.2)$ | 1.0 | > 100,000 | > 100,000 | > 100,000 | 9 |

The natural gradient's step count depends only on the step size and barely on the start; at step 1 it converges from either start in under ten steps. The three plain methods each have a parametrisation-specific range of step sizes that works, and none of them works at step 1.

### (b) Fisher is the curvature of KL

For a Bernoulli, $\mathrm{KL}(p\,\|\,p + \delta)/(\delta^2/2)$ with $\delta = 10^{-3}\min(p, 1 - p)$ is $4.000$, $11.105$ and $100.943$ at $p = 0.5, 0.1, 0.01$, against $F = 4$, $11.111$ and $101.010$. For the Gaussian at $(\mu, \sigma) = (1, 0.5)$, two million samples give $\mathbb E[ss^\top] = \begin{pmatrix}3.999 & 0.010\\ 0.010 & 8.008\end{pmatrix}$, against $\operatorname{diag}(4, 8)$.

### (c) One step, three parametrisations

From $(\mu, \sigma) = (0.5, 2)$, take one step of size $10^{-3}$. The natural step, computed in each coordinate system with its own Fisher matrix, lands at $\sigma = 2.00074155$, $2.00074169$ and $2.00074142$: identical to first order in the step, with differences of order $\eta^2$. Plain gradient steps land at $2.00037$, $2.00148$ and $2.00002$, which differ at first order: they are different algorithms.

### (d) Fisher scoring for logistic regression

2000 examples with three features: a constant, one of scale 1 and one of scale 30. Steps until the loss gap falls below $10^{-8}$:

| method | step | steps |
|---|---|---|
| gradient descent | 0.02 | 3152 |
| gradient descent | 0.025 | does not converge in 30,000 |
| diagonal Fisher (Adam-like scaling) | 0.5 | 22 |
| natural gradient = Fisher scoring | 1 | 4 |

For logistic regression the Fisher information equals the Hessian of the loss, so the natural gradient with step 1 is Newton's method (§7). The diagonal approximation captures the feature scales, which is most of the problem here, but not the correlations.

### (e) Cramér–Rao in practice

With $n = 400$ and 20,000 repetitions: for a Bernoulli with $p = 0.5$, $n\operatorname{Var}(\hat p) = 0.2503$ against the bound $p(1 - p) = 0.25$; with $p = 0.1$, $0.0925$ against $0.09$. For the location of a Cauchy distribution, where $F = \frac12$ and the bound on $n\operatorname{Var}$ is 2, the sample median gives $2.445$ (theory $\pi^2/4 = 2.467$), and the maximum likelihood estimator (Newton's method started at the median) gives $1.970$.

### (f) Distances on the simplex

The Fisher–Rao distance between categorical distributions is $2\arccos\sum_i\sqrt{p_iq_i}$ (§7):

| from | to | Fisher–Rao | $\sqrt{2\,\mathrm{KL}(p\,\|\,q)}$ |
|---|---|---|---|
| (0.5, 0.5) | (0.6, 0.4) | 0.2014 | 0.2020 |
| (0.5, 0.5) | (0.9, 0.1) | 0.9273 | 1.0108 |
| (0.9, 0.1) | (0.99, 0.01) | 0.4432 | 0.5375 |

Close together, KL is half the squared Fisher–Rao distance; further apart, KL is not a distance (it is asymmetric and violates the triangle inequality) and the two diverge.

### (g) A trust-region policy step

For a softmax policy over four actions with logits $(0.2, -0.1, 0.5, 0)$ and advantages $(1, -0.5, 0.3, 0)$, the gradient of the expected advantage is $g = \pi\odot(A - \pi^\top A)$. Its natural gradient (with the pseudo-inverse, since $F$ is singular) is $(0.8, -0.7, 0.1, -0.2)$: the advantages minus a constant. The step $\sqrt{2\varepsilon/g^\top F^+g}\,F^+g$ produces actual KL divergences of $0.01003$ and $0.00100$ for budgets $\varepsilon = 0.01$ and $0.001$, raising the expected advantage by $0.073$ and $0.023$.

## 5. Faded example

Compute the Fisher information of the exponential distribution $p_\lambda(x) = \lambda e^{-\lambda x}$, and the natural gradient step for its maximum likelihood fit.

1. Log-likelihood: $\log p_\lambda(x) = \log\lambda - \lambda x$. Score: $s = \frac1\lambda - x$.
2. Fisher: $F = \operatorname{Var}(s) = \operatorname{Var}(x) = \frac1{\lambda^2}$. (Check: $-\mathbb E\,\partial_\lambda^2\log p = \frac1{\lambda^2}$.)
3. Average NLL for data with mean $\bar x$: $\ell(\lambda) = -\log\lambda + \lambda\bar x$, with $\ell'(\lambda) = \bar x - \frac1\lambda$.
4. *Your turn:* write the natural gradient step $\lambda \leftarrow \lambda - \eta F^{-1}\ell'(\lambda)$, and find where it lands with $\eta = 1$.
5. *Your turn:* reparametrise by the mean $m = 1/\lambda$. What are $F$ in $m$ and the natural step in $m$? Check that it describes the same update.

*Answers:* (4) $\lambda \leftarrow \lambda - \eta\lambda^2(\bar x - 1/\lambda) = \lambda + \eta\lambda(1 - \lambda\bar x)$. With $\eta = 1$, $\lambda \leftarrow 2\lambda - \lambda^2\bar x$: this is Newton's iteration for $1/\bar x$, which converges quadratically but does not land in one step. (5) $F_m = F_\lambda(d\lambda/dm)^2 = m^2\cdot m^{-4} = 1/m^2$, and $\ell(m) = \log m + \bar x/m$ has $\ell'(m) = \frac1m - \frac{\bar x}{m^2}$. The natural step is $m \leftarrow m - \eta m^2(\frac1m - \frac{\bar x}{m^2}) = m - \eta(m - \bar x)$, which lands on $\bar x$ exactly when $\eta = 1$. To first order in $\eta$ it is the same update as (4), since $\delta m = -\delta\lambda/\lambda^2$. With finite steps the two differ, because a straight step in one set of coordinates is curved in the other; both differ from the exact natural-gradient flow only at second order.

## 6. Quick checks

1. Why does the score have mean zero? *$\mathbb E\,s = \int\nabla p_\theta = \nabla\int p_\theta = \nabla1 = 0$.*
2. What is the Fisher information of $n$ independent samples? *$nF(\theta)$.*
3. What is $F$ for the mean of $\mathcal N(\mu, \sigma^2 I_d)$? *$I/\sigma^2$.*
4. Is $\mathrm{KL}(p_\theta\,\|\,p_{\theta+\delta}) \approx \mathrm{KL}(p_{\theta+\delta}\,\|\,p_\theta)$ for small $\delta$? *Yes, to second order: both are $\frac12\delta^\top F\delta$.*
5. When is the natural gradient equal to Newton's method? *When the Fisher information equals the Hessian of the loss, as for maximum likelihood in an exponential family with its natural parameters, such as logistic regression.*
6. What does Adam approximate? *The inverse square root of a running diagonal of the empirical Fisher, a heuristic version of the natural gradient's scaling.*

## 7. Theory

### Three faces of the Fisher information

**Theorem 1.** Under regularity conditions allowing differentiation under the integral:
1. $\mathbb E_\theta[s_\theta] = 0$;
2. $F(\theta) = \mathbb E_\theta[s_\theta s_\theta^\top] = -\mathbb E_\theta[\nabla^2\log p_\theta]$;
3. $\mathrm{KL}(p_\theta\,\|\,p_{\theta+\delta}) = \frac12\delta^\top F(\theta)\delta + O(\lvert\delta\rvert^3)$.

*Proof.* (1) $\mathbb Es = \int p\nabla\log p = \int\nabla p = \nabla\int p = 0$. (2) Differentiate $\int p_\theta s_\theta^\top = 0$ once more: $\int\big(\nabla p\,s^\top + p\nabla s\big) = \int p\big(ss^\top + \nabla^2\log p\big) = 0$. (3) Let $k(\delta) = \mathrm{KL}(p_\theta\,\|\,p_{\theta+\delta}) = \mathbb E_\theta[\log p_\theta - \log p_{\theta+\delta}]$. Then $k(0) = 0$, $\nabla k(0) = -\mathbb E_\theta[s_\theta] = 0$, and $\nabla^2k(0) = -\mathbb E_\theta[\nabla^2\log p_\theta] = F(\theta)$. Taylor's theorem finishes. $\square$

So the Fisher information is at once the variance of the evidence per sample, the expected curvature of the log-likelihood, and the curvature of KL. The third face makes it a measure of distance.

### A Riemannian metric

**Theorem 2 (transformation law).** If $\theta = \phi(\eta)$ with Jacobian $J = D\phi(\eta)$ invertible, then $F_\eta(\eta) = J^\top F_\theta(\phi(\eta))J$. The natural gradient transforms as a tangent vector: $F_\eta^{-1}\nabla_\eta L = J^{-1}F_\theta^{-1}\nabla_\theta L$.

*Proof.* By the chain rule, $s_\eta = J^\top s_\theta$, so $\mathbb E[s_\eta s_\eta^\top] = J^\top\mathbb E[s_\theta s_\theta^\top]J$. Similarly $\nabla_\eta L = J^\top\nabla_\theta L$, so $F_\eta^{-1}\nabla_\eta L = J^{-1}F_\theta^{-1}J^{-\top}J^\top\nabla_\theta L = J^{-1}F_\theta^{-1}\nabla_\theta L$. A tangent vector $v_\theta$ in $\theta$-coordinates is $J^{-1}v_\theta$ in $\eta$-coordinates, so the two natural gradients are the same vector. $\square$

This is exactly how a Riemannian metric and its gradient transform (<Ref to="math/functional/manifolds#metrics">Riemannian gradient</Ref>). The plain gradient, by contrast, transforms as $\nabla_\eta L = J^\top\nabla_\theta L$, which is not $J^{-1}\nabla_\theta L$ unless $J$ is orthogonal. That is the whole of example (c). Chentsov's theorem (1972) adds that, on finite sample spaces, the Fisher metric is the unique Riemannian metric, up to a constant, that is invariant under sufficient statistics (Markov morphisms). Any other metric would make the geometry depend on irrelevant details of how outcomes are recorded.

**The simplex is a sphere.** Parametrise categorical distributions on $k$ outcomes by $p$ itself, with $\sum p_i = 1$. The Fisher metric is $\sum_i\frac{dp_i^2}{p_i}$. Substituting $p_i = z_i^2/4$, that is $z_i = 2\sqrt{p_i}$, gives $dp_i = z_i\,dz_i/2$ and $\frac{dp_i^2}{p_i} = dz_i^2$: the Euclidean metric on the sphere $\sum z_i^2 = 4$. So the Fisher–Rao distance is the great-circle distance $2\arccos\sum\sqrt{p_iq_i}$, the Bhattacharyya angle doubled. The boundary of the simplex, where some $p_i = 0$, is at finite distance, but the metric blows up there in the original coordinates, which is why the natural gradient never steps off the simplex.

### Steepest descent under a KL budget

**Theorem 3.** Let $F(\theta) \succ 0$. The solution of
$$
\min_\delta\ \nabla L(\theta)^\top\delta\quad\text{subject to}\quad\tfrac12\delta^\top F(\theta)\delta \le \varepsilon
$$
is $\delta^* = -\sqrt{\dfrac{2\varepsilon}{\nabla L^\top F^{-1}\nabla L}}\;F^{-1}\nabla L$.

*Proof.* Substitute $u = F^{1/2}\delta$. The problem becomes minimising $(F^{-1/2}\nabla L)^\top u$ over $\lvert u\rvert \le \sqrt{2\varepsilon}$, whose solution by Cauchy–Schwarz is $u = -\sqrt{2\varepsilon}\,F^{-1/2}\nabla L/\lvert F^{-1/2}\nabla L\rvert$. Transforming back gives $\delta^*$. $\square$

Since $\frac12\delta^\top F\delta \approx \mathrm{KL}(p_\theta\,\|\,p_{\theta+\delta})$, this is the steepest step that changes the distribution by at most $\varepsilon$ in KL, which is TRPO's update with a linearised objective and quadratic constraint (<Ref to="rl/policy/trust-regions-and-ppo">trust regions</Ref>). As $\varepsilon \to 0$, the direction is the natural gradient. In continuous time, natural gradient flow $\dot\theta = -F^{-1}\nabla L$ is the Riemannian gradient flow of $L$ on the statistical manifold, and it is the same curve of distributions in every parametrisation, which is the exact version of example (c).

**Natural gradient and Newton.** For the negative log-likelihood $L(\theta) = -\frac1n\sum\log p_\theta(x_i)$, the Hessian is $H = -\frac1n\sum\nabla^2\log p_\theta(x_i)$, whose expectation under the model is $F(\theta)$. So near a well-specified optimum, $F \approx H$ and the natural gradient behaves like Newton's method. Replacing $H$ by $F$ is **Fisher scoring** (Fisher, 1925). Unlike $H$, $F$ is always positive semidefinite, so the step is always a descent direction.

**Exponential families.** For $p_\theta(x) = h(x)\exp(\theta^\top T(x) - A(\theta))$ in natural parameters, $s_\theta = T(x) - \nabla A(\theta)$, so $F(\theta) = \operatorname{Cov}(T) = \nabla^2A(\theta)$, and the NLL $A(\theta) - \theta^\top\bar T$ has Hessian $\nabla^2A$ too. So here $F = H$ exactly, and natural gradient descent with step 1 is Newton's method; for logistic regression this is iteratively reweighted least squares, the 4 steps of example (d). In the mean parameters $m = \nabla A(\theta)$, the Fisher information is $(\nabla^2A)^{-1}$ and the natural gradient step on the NLL is $m \leftarrow m - \eta(m - \bar T)$, a straight move towards the data's average sufficient statistic: exactly one step at $\eta = 1$ (the faded example). A natural gradient step in one parametrisation is, to first order, a mirror descent step in the dual one, with the log-partition function $A$ as the mirror map (Raskutti and Mukherjee, 2015). On the simplex with the entropy as mirror map, mirror descent is the exponentiated-gradient (multiplicative weights) update.

### Cramér–Rao

**Theorem 4 (Cramér–Rao).** Let $\hat\theta(X_1, \dots, X_n)$ be an unbiased estimator of $\theta$ from i.i.d. samples, with finite covariance. Then $\operatorname{Cov}(\hat\theta) \succeq \frac1nF(\theta)^{-1}$.

*Proof.* Let $S = \sum_is_\theta(X_i)$, the score of the whole sample, with $\mathbb ES = 0$ and $\operatorname{Cov}(S) = nF$. Unbiasedness, $\int\hat\theta\prod p_\theta = \theta$, differentiated in $\theta$ gives $\mathbb E[\hat\theta S^\top] = I$, so $\operatorname{Cov}(\hat\theta, S) = I$. For any vector $a$, Cauchy–Schwarz for the scalar variables $a^\top\hat\theta$ and $a^\top(nF)^{-1}S$ gives
$$
(a^\top(nF)^{-1}a)^2 = \operatorname{Cov}\big(a^\top\hat\theta, a^\top(nF)^{-1}S\big)^2 \le \operatorname{Var}(a^\top\hat\theta)\cdot a^\top(nF)^{-1}a,
$$
so $a^\top\operatorname{Cov}(\hat\theta)a \ge a^\top(nF)^{-1}a$ for every $a$. $\square$

Under regularity conditions, the MLE satisfies $\sqrt n(\hat\theta_n - \theta) \to \mathcal N(0, F(\theta)^{-1})$: it attains the bound asymptotically (example e). The median of a Cauchy sample is consistent but inefficient: its asymptotic variance $\pi^2/4n$ exceeds $2/n$, an efficiency of $8/\pi^2 = 0.81$. Geometrically, $F^{-1}/n$ is the smallest ellipsoid of uncertainty that the data can support, and it is the KL ball of the Fisher metric, scaled by $1/n$.

### Approximations for deep learning

For a network with millions of parameters, $F$ cannot be formed, let alone inverted. The practical methods differ in what they keep.

- **Diagonal.** Keep $\operatorname{diag}(F)$. Adam and RMSProp divide by the square root of a running average of squared minibatch gradients, which is a diagonal of the empirical Fisher, raised to the power $\frac12$ rather than 1, and damped by $\epsilon$. The square root is a heuristic, not a derivation, and the link to the natural gradient is loose.
- **K-FAC.** For a linear layer $y = Wa$, the gradient is $g\,a^\top$ with $g = \partial L/\partial y$. Approximating $\mathbb E[(a a^\top)\otimes(gg^\top)] \approx \mathbb E[aa^\top]\otimes\mathbb E[gg^\top]$ gives a Kronecker-factored block whose inverse is $A^{-1}\otimes G^{-1}$: two small inversions per layer (Martens and Grosse, 2015).
- **Conjugate gradient.** TRPO and Hessian-free methods solve $F\delta = g$ by conjugate gradient, using Fisher–vector products computed by automatic differentiation, without forming $F$.
- **Empirical Fisher.** Using the observed labels instead of model samples gives $\hat F = \frac1n\sum\nabla\ell_i\nabla\ell_i^\top$, the uncentred covariance of per-example gradients. It equals $F$ at the optimum of a well-specified model, but far from it, it can be badly wrong: it is large along directions where the model is confidently wrong and can make the preconditioned step tiny exactly where progress is needed (Kunstner, Hennig and Balles, 2019).

## 8. Pitfalls

- **Tuning a learning rate per parametrisation.** A plain gradient descent step size that works for one parametrisation can diverge in another (example a). Natural-gradient step sizes have a meaning, as KL per step, that does not depend on the names.
- **Inverting a singular Fisher.** Over-parametrised models, such as softmax logits or networks with symmetries, have singular $F$. Use the pseudo-inverse or damping $F + \lambda I$ (example g).
- **Confusing the empirical Fisher with the Fisher.** They differ away from the optimum, and the difference can reverse the benefit.
- **Expecting the natural gradient to fix non-convexity.** It removes the dependence on parametrisation, not the difficulty of the loss surface itself.
- **Trusting the quadratic KL approximation for large steps.** Example (f) shows KL and the Fisher–Rao distance separating beyond a few tenths; TRPO adds a backtracking line search on the true KL for this reason.
- **Reading Cramér–Rao as a bound for all estimators.** It holds for unbiased estimators. Biased ones, such as shrinkage estimators, can have lower mean squared error.

## 9. Simulation

[`sims/infogeo.py`](/math/functional/information-geometry/sims/infogeo/) checks the following:

- Gaussian fitting by plain gradient descent in three parametrisations and by the natural gradient, from two starts and four step sizes;
- the Fisher information as the curvature of KL (Bernoulli) and as the score covariance (Gaussian);
- invariance of one natural step across parametrisations;
- Cramér–Rao for the Bernoulli and the Cauchy location, with median and MLE;
- logistic regression by gradient descent, diagonal Fisher scaling and Fisher scoring;
- Fisher–Rao distances on the simplex against $\sqrt{2\,\mathrm{KL}}$;
- a KL-constrained natural policy step for a softmax policy.

## 12. Connections

- **← <Ref to="math/functional/manifolds#metrics">manifolds</Ref>:** the Fisher information is a Riemannian metric, and the natural gradient is its Riemannian gradient.
- **← <Ref to="math/information/entropy-and-kl#kl">entropy and KL</Ref>:** the Fisher information is the second-order expansion of KL.
- **→ <Ref to="rl/policy/trust-regions-and-ppo">trust regions and PPO</Ref>:** TRPO's step is a natural gradient step sized by a KL budget; PPO replaces the constraint with clipping.
- **→ <a href="/rl/policy/natural-policy-gradient/">natural policy gradient</a>:** Kakade's natural policy gradient and its compatibility with advantage functions.
- **↔ <a href="/math/optimisation/second-order-methods/">second-order methods</a>:** Fisher scoring, Gauss–Newton and K-FAC as curvature approximations.

## Further reading

- Amari, *Information Geometry and Its Applications*, ch. 1–2: the Fisher metric, divergences and dual connections.
- Martens, "New Insights and Perspectives on the Natural Gradient Method" (2020), §1–9: a careful modern account for deep learning.
- Kunstner, Hennig and Balles, "Limitations of the Empirical Fisher Approximation for Natural Gradient Descent" (2019).
- Kakade, "A Natural Policy Gradient" (2001), and Schulman et al., "Trust Region Policy Optimization" (2015).
