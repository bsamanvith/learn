# Stochastic approximation

The tour raced step-size schedules on noisy problems. This text proves why the Robbins–Monro conditions are the right ones, derives SGD's rates, and explains the ODE method, iterate averaging and the link to TD learning.

- **Robbins–Monro.** Convergence almost surely, through the Robbins–Siegmund supermartingale lemma.
- **Rates.** $O(1/t)$ for strongly convex problems with the right $c/t$ step, the $t^{-2c\lambda}$ trap when $c$ is too small, $O(1/\sqrt T)$ for convex problems with averaging, and the noise floor of a constant step.
- **The ODE method.** Why small noisy steps track $\dot\theta = -h(\theta)$.
- **Polyak–Ruppert averaging.** Optimal asymptotic covariance without knowing the curvature.
- **TD and Q-learning.** Bellman fixed points as Robbins–Monro roots.

Every number is checked by [`sims/stochastic_approximation.py`](/math/optimisation/stochastic-approximation/sims/stochastic_approximation/).

Notation: $\theta_t \in \mathbb R^d$ are the iterates and $\mathcal F_t$ the information up to step $t$. The update is $\theta_{t+1} = \theta_t - \alpha_t(h(\theta_t) + M_{t+1})$ with $\mathbb E[M_{t+1}\mid\mathcal F_t] = 0$. For SGD, $h = \nabla f$ and $M_{t+1}$ is the minibatch gradient's error. The deterministic rates we build on are in <Ref to="math/optimisation/gd-rates">GD convergence rates</Ref>.

## 1. Hook: averages you cannot compute

Gradient descent assumes you can evaluate $\nabla f$. In machine learning $f(\theta) = \mathbb E_{(x, y)}[\ell(\theta; x, y)]$ is an average over a data distribution, and you only ever see samples. Robbins and Monro (1951) asked the general question: how do you find a zero of a function you can only observe through noise? Their answer is to take a step in the direction of the noisy observation, with a step size that shrinks over time. The shrinkage has to balance two needs. Big steps move fast but amplify noise; small steps average noise away but may never arrive. The condition $\sum\alpha_t = \infty$, $\sum\alpha_t^2 < \infty$ is exactly the balance point. Seventy years later, every neural network is trained by a descendant of their iteration.

## 2. Intuition: drift plus noise, on a slowing clock

Unroll the update over many steps: $\theta_{t+n} - \theta_t = -\sum_{s=t}^{t+n-1}\alpha_sh(\theta_s) - \sum_{s=t}^{t+n-1}\alpha_sM_{s+1}$. If $\theta$ barely moves during those $n$ steps, the first sum is about $-h(\theta_t)\sum\alpha_s$: drift along $-h$ for "time" $\sum\alpha_s$. The second is a sum of independent-ish zero-mean terms, whose standard deviation is about $\sigma\sqrt{\sum\alpha_s^2}$. With shrinking steps, a fixed amount of time $\sum\alpha_s = \Delta$ comes with noise of size $\sigma\sqrt{\sum\alpha_s^2} \ll \sigma\sqrt\Delta$. So, on the clock that ticks by $\alpha_t$, the drift stays the same size while the noise vanishes, and the iterates trace out the ODE $\dot\theta = -h(\theta)$. That is the whole theory in one paragraph. The rest is quantifying "about" and "barely".

## 3. Definition

**Robbins–Monro iteration.** Given noisy observations $H(\theta, \xi)$ with $\mathbb E_\xi H(\theta, \xi) = h(\theta)$, and steps $\alpha_t > 0$,

$$
\theta_{t+1} = \theta_t - \alpha_tH(\theta_t, \xi_{t+1}).
$$

**Robbins–Monro conditions.** $\sum_t\alpha_t = \infty$ and $\sum_t\alpha_t^2 < \infty$. Examples: $\alpha_t = c/(t + t_0)$, or $c\,t^{-\gamma}$ with $\frac12 < \gamma \le 1$.

**Stochastic gradient descent.** The case $H(\theta, \xi) = \nabla_\theta\ell(\theta; \xi)$, so $h = \nabla f$ with $f(\theta) = \mathbb E\ell(\theta; \xi)$.

**Polyak–Ruppert average.** $\bar\theta_T = \frac1T\sum_{t=1}^T\theta_t$, computed online by $\bar\theta_t = \bar\theta_{t-1} + (\theta_t - \bar\theta_{t-1})/t$.

**Mean ODE.** $\dot\theta = -h(\theta)$.

## 4. Worked examples

### (a) Estimating a mean

$X_t \sim \mathcal N(3, 1)$, $H(\theta, X) = \theta - X$, so $h(\theta) = \theta - 3$. From $\theta_0 = 0$, mean squared error after $T = 10{,}000$ readings, over 2000 runs:

| step $\alpha_t$ | last iterate | running average |
|---|---|---|
| $1/t$ | $1.05\times10^{-4}$ | $2.06\times10^{-4}$ |
| $t^{-0.6}$ | $1.96\times10^{-3}$ | $1.02\times10^{-4}$ |
| constant $0.1$ | $5.24\times10^{-2}$ | $1.04\times10^{-4}$ |
| $0.1/t$ | $1.25$ | $1.54$ |
| $1/t^2$ | $0.279$ | $0.280$ |

The sample mean's error is $1/T = 10^{-4}$, and $\alpha_t = 1/t$ reproduces the sample mean exactly. The constant step's floor matches $\alpha/(2 - \alpha) = 0.0526$ (§5). Averaging rescues both $t^{-0.6}$ and the constant step. The $0.1/t$ step satisfies the Robbins–Monro conditions and still fails in practice: from $\theta_0 = 0$ the bias decays like $t^{-0.1}$, so after $10^4$ steps it has shrunk only by a factor $10^{0.4} \approx 2.5$ (§7).

### (b) A quantile without sorting

The 0.9-quantile $\theta^*$ of a distribution solves $P(X \le \theta) = 0.9$. Take $H(\theta, X) = \mathbf 1\{X \le \theta\} - 0.9$. For $X \sim \mathrm{Exp}(1)$, $\theta^* = \ln10 = 2.3026$. With $\alpha_t = 20/(t + 100)$ and $T = 20{,}000$, 200 runs give mean $2.3036$ and standard deviation $0.0254$. The asymptotic theory (Theorem 2 below) predicts a standard deviation of $\sqrt{c^2q(1 - q)/((2cp - 1)T)} = 0.0245$, with $c = 20$, $q = 0.9$ and density $p = 0.1$ at the quantile. The offset $t_0 = 100$ matters: with $\alpha_t = 20/t$ the first steps throw $\theta$ out to about 18, and after 20,000 steps the mean is still $2.34$.

### (c) The $c/t$ trap

$f = \frac12\theta^2$ ($\lambda = 1$), unit gradient noise, $\theta_0 = 1$, $\alpha_t = c/t$. Mean squared error over 4000 runs:

| $c$ | $t = 10^3$ | $t = 10^5$ | log–log slope | prediction |
|---|---|---|---|---|
| 0.1 | 0.224 | 0.0893 | $-0.20$ | $t^{-2c\lambda} = t^{-0.2}$ |
| 0.25 | 0.0261 | 0.00262 | $-0.50$ | $t^{-0.5}$ (borderline, with a log) |
| 1 | $1.01\times10^{-3}$ | $1.03\times10^{-5}$ | $-0.99$ | $\frac{c^2}{(2c\lambda - 1)t} = 1/t$ |
| 2 | $1.38\times10^{-3}$ | $1.33\times10^{-5}$ | $-1.01$ | $\frac43\cdot\frac1t$ |

Too large a $c$ costs a constant factor. Too small a $c$ costs the exponent.

### (d) Averaging on least squares

$y = \mathbf x^\top\mathbf w^* + \varepsilon$ with $\mathbf x \sim \mathcal N(0, \operatorname{diag}(1, 0.1))$ and $\varepsilon \sim \mathcal N(0, 1)$. SGD on the squared loss, $T = 50{,}000$, 200 runs. The best possible value of $T\,\mathbb E\lVert\hat{\mathbf w} - \mathbf w^*\rVert^2$ is $\sigma^2\operatorname{tr}(H^{-1}) = 11.0$, attained by the least-squares estimate.

| step | last iterate | average |
|---|---|---|
| $t^{-0.6}$ | 77.2 | 12.8 |
| constant $0.2$ | 15,424 | 13.4 |

### (e) TD(0) on a random walk

Five states in a row, start in the middle, step left or right with probability $\frac12$, reward 1 for leaving on the right and 0 on the left, no discount. The true values are $\frac16, \dots, \frac56$. RMS error, averaged over 100 runs:

| step | after 100 episodes | after 1000 episodes |
|---|---|---|
| constant $0.1$ | 0.059 | 0.056 |
| constant $0.02$ | 0.069 | 0.025 |
| $10/(n + 100)$, $n$ = total updates | 0.050 | 0.016 |

The constant steps reach their floors: the larger step gets there faster and stays higher, the classic trade-off. The decaying step keeps improving.

## 5. Faded example

The noise floor of a constant step. Take $f = \frac\lambda2\theta^2$ in one dimension and noisy gradients $\lambda\theta + \xi$ with $\xi$ independent, mean 0, variance $\sigma^2$. The update is $\theta_{t+1} = (1 - \alpha\lambda)\theta_t - \alpha\xi_t$.

1. Let $v_t = \mathbb E\theta_t^2$. Then $v_{t+1} = $ ______ $\cdot\,v_t + $ ______.
2. If $0 < \alpha\lambda < 2$, $v_t$ converges to $v_\infty = $ ______.
3. For small $\alpha$, $v_\infty \approx$ ______, and the excess loss $\mathbb E f - f^* \approx$ ______.
4. In the tour's mean-estimation puzzle, $\lambda = \sigma = 1$ and $\alpha = 0.1$, so $v_\infty = $ ______.

<details><summary>Answers</summary>

1. $(1 - \alpha\lambda)^2$, and $\alpha^2\sigma^2$ (the cross term has mean zero because $\xi_t$ is independent of $\theta_t$).
2. $\frac{\alpha^2\sigma^2}{1 - (1 - \alpha\lambda)^2} = \frac{\alpha\sigma^2}{\lambda(2 - \alpha\lambda)}$.
3. $\frac{\alpha\sigma^2}{2\lambda}$, and $\frac\lambda2v_\infty \approx \frac{\alpha\sigma^2}4$: proportional to the step and the noise, and independent of the curvature.
4. $\frac{0.1}{1.9} = 0.0526$; the simulation measured $0.0524$.
</details>

## 6. Quick checks

<details><summary>Show that αₜ = 1/t makes the iterate the sample mean when H(θ, X) = θ − X and θ₀ is arbitrary.</summary>

$\theta_1 = \theta_0 - (\theta_0 - X_1) = X_1$, and if $\theta_{t-1} = \bar X_{t-1}$, then $\theta_t = (1 - \frac1t)\bar X_{t-1} + \frac1tX_t = \bar X_t$.
</details>

<details><summary>Which of αₜ = 1/t, 1/(t log t), t^(−0.4) satisfy both Robbins–Monro conditions?</summary>

$1/t$ does. $1/(t\log t)$ does too: $\sum1/(t\log t)$ diverges (like $\log\log t$) and its squares converge. $t^{-0.4}$ does not: its squares sum like $\sum t^{-0.8} = \infty$.
</details>

<details><summary>Why do RL methods usually keep a constant step?</summary>

The target keeps moving as the policy changes, so the problem is non-stationary. A constant step tracks a moving target with a bounded lag and floor, while a decaying step would freeze on an outdated answer.
</details>

## 7. Theory

### Convergence: Robbins–Siegmund

**Lemma (Robbins and Siegmund, 1971).** Let $V_t, a_t, b_t, c_t \ge 0$ be adapted, with $\mathbb E[V_{t+1}\mid\mathcal F_t] \le (1 + a_t)V_t + b_t - c_t$, and $\sum a_t < \infty$, $\sum b_t < \infty$ almost surely. Then $V_t$ converges almost surely to a finite limit, and $\sum c_t < \infty$ almost surely.

The proof makes $V_t$ into a supermartingale by dividing by $\prod_{s<t}(1 + a_s)$ and subtracting the accumulated $b$'s, and then applies the martingale convergence theorem.

**Theorem 1 (Robbins–Monro).** Suppose
(i) $\langle\theta - \theta^*, h(\theta)\rangle > 0$ for $\theta \ne \theta^*$, and $\inf_{\epsilon \le \lVert\theta - \theta^*\rVert \le 1/\epsilon}\langle\theta - \theta^*, h(\theta)\rangle > 0$ for each $\epsilon > 0$;
(ii) $\mathbb E[\lVert H(\theta_t, \xi_{t+1})\rVert^2\mid\mathcal F_t] \le C(1 + \lVert\theta_t - \theta^*\rVert^2)$;
(iii) $\sum\alpha_t = \infty$ and $\sum\alpha_t^2 < \infty$.
Then $\theta_t \to \theta^*$ almost surely.

*Proof.* Let $V_t = \lVert\theta_t - \theta^*\rVert^2$. Expanding the square and taking conditional expectations,

$$
\mathbb E[V_{t+1}\mid\mathcal F_t] = V_t - 2\alpha_t\langle\theta_t - \theta^*, h(\theta_t)\rangle + \alpha_t^2\,\mathbb E[\lVert H\rVert^2\mid\mathcal F_t] \le (1 + C\alpha_t^2)V_t + C\alpha_t^2 - 2\alpha_t\langle\theta_t - \theta^*, h(\theta_t)\rangle .
$$

The lemma applies with $a_t = b_t = C\alpha_t^2$ and $c_t = 2\alpha_t\langle\theta_t - \theta^*, h(\theta_t)\rangle \ge 0$. So $V_t \to V_\infty$ almost surely, and $\sum_t\alpha_t\langle\theta_t - \theta^*, h(\theta_t)\rangle < \infty$. Suppose $V_\infty > 0$ on some event. There, eventually $\epsilon \le \lVert\theta_t - \theta^*\rVert \le 1/\epsilon$ for some $\epsilon > 0$, so by (i) the inner products are bounded below by some $\delta > 0$, and $\sum_t\alpha_t\delta = \infty$ by (iii), a contradiction. So $V_\infty = 0$ almost surely. $\square$

Each hypothesis does one job. (i) makes $-h$ point towards $\theta^*$, the stability of the mean ODE. (ii) stops the noise from growing faster than the distance. $\sum\alpha_t^2 < \infty$ makes the accumulated noise summable, and $\sum\alpha_t = \infty$ makes the accumulated drift unbounded. For SGD on a $\lambda$-strongly convex $f$, (i) holds with $\langle\theta - \theta^*, \nabla f(\theta)\rangle \ge \lambda\lVert\theta - \theta^*\rVert^2$.

### Rates for strongly convex problems

**Theorem 2.** Let $f$ be $\lambda$-strongly convex with minimiser $\theta^*$, and suppose $\mathbb E[\lVert H(\theta_t, \xi)\rVert^2\mid\mathcal F_t] \le G^2$. With $\alpha_t = c/t$ and $c\lambda > \frac12$,

$$
\mathbb E\lVert\theta_t - \theta^*\rVert^2 \le \frac{Q}{t}, \qquad Q = \max\Big(\frac{c^2G^2}{2c\lambda - 1},\ \lVert\theta_1 - \theta^*\rVert^2\Big).
$$

*Proof.* Write $a_t = \mathbb E\lVert\theta_t - \theta^*\rVert^2$. As in Theorem 1, with strong convexity, $a_{t+1} \le (1 - 2\alpha_t\lambda)a_t + \alpha_t^2G^2 = (1 - \frac{2c\lambda}t)a_t + \frac{c^2G^2}{t^2}$. Induct: $a_1 \le Q$ by definition, and if $a_t \le Q/t$, then

$$
a_{t+1} \le \frac Qt - \frac{2c\lambda Q}{t^2} + \frac{c^2G^2}{t^2} = \frac{(t - 1)Q}{t^2} - \frac{(2c\lambda - 1)Q - c^2G^2}{t^2} \le \frac{t - 1}{t^2}Q \le \frac Q{t + 1}.
$$

The second step uses $(2c\lambda - 1)Q \ge c^2G^2$, and the last uses $(t - 1)(t + 1) \le t^2$. $\square$

(The bound $\mathbb E\lVert H\rVert^2 \le G^2$ is restrictive, since it rules out a quadratic $f$ globally. Replacing it by $\sigma^2 + L^2\lVert\theta - \theta^*\rVert^2$ only changes constants after a burn-in.)

**When $c\lambda < \frac12$.** In one dimension with $h(\theta) = \lambda\theta$ and noise variance $\sigma^2$, the mean obeys $\mathbb E\theta_{t+1} = (1 - c\lambda/t)\mathbb E\theta_t$, so $\mathbb E\theta_t \approx \theta_1\prod_{s<t}(1 - c\lambda/s) \asymp t^{-c\lambda}$. The squared bias decays only like $t^{-2c\lambda}$, slower than the variance's $1/t$. Example (c) measured slopes $-0.20$ at $c\lambda = 0.1$. Nemirovski, Juditsky, Lan and Shapiro (2009) use a starker example: $f(x) = x^2/10$, so $\lambda = 0.2$, with $\alpha_t = 1/t$. Even without noise, $x_t = x_1\prod_{s<t}(1 - 0.2/s) \asymp t^{-0.2}$, so shrinking the error from 1 to 0.01 takes about $100^5 = 10^{10}$ steps. With $\alpha_t = 5/t$, the noiseless problem is solved in one step. This sensitivity is the main practical argument for averaging.

**Asymptotic normality.** With $\alpha_t = c/t$, $c\lambda > \frac12$, the CLT for stochastic approximation (Chung, 1954; Fabian, 1968) gives $\sqrt t(\theta_t - \theta^*) \to \mathcal N\big(0, \frac{c^2\sigma^2}{2c\lambda - 1}\big)$ in one dimension. The variance is minimised at $c = 1/\lambda$, where it equals $\sigma^2/\lambda^2$, the Cramér–Rao bound. In example (b), $\lambda$ is the density at the quantile, $0.1$, and $\sigma^2 = q(1 - q)$.

### Rates for convex problems

**Theorem 3.** Let $f$ be convex, $\Theta$ a convex set of diameter $D$ containing $\theta^*$, and $\mathbb E\lVert H\rVert^2 \le G^2$. Projected SGD, $\theta_{t+1} = \Pi_\Theta(\theta_t - \alpha H_t)$, with constant $\alpha = \frac{D}{G\sqrt T}$, satisfies $\mathbb E f(\bar\theta_T) - f^* \le \frac{DG}{\sqrt T}$.

*Proof.* Projection onto a convex set does not increase distances to its points, so $\lVert\theta_{t+1} - \theta^*\rVert^2 \le \lVert\theta_t - \theta^*\rVert^2 - 2\alpha\langle H_t, \theta_t - \theta^*\rangle + \alpha^2\lVert H_t\rVert^2$. Take expectations, use $\mathbb E[H_t\mid\mathcal F_t] = \nabla f(\theta_t)$ (or a subgradient) and convexity, $\langle\nabla f(\theta_t), \theta_t - \theta^*\rangle \ge f(\theta_t) - f^*$:

$$
2\alpha\,\mathbb E\big(f(\theta_t) - f^*\big) \le \mathbb E\lVert\theta_t - \theta^*\rVert^2 - \mathbb E\lVert\theta_{t+1} - \theta^*\rVert^2 + \alpha^2G^2 .
$$

Sum over $t = 1, \dots, T$; the distances telescope to at most $D^2$. Divide by $2\alpha T$, and use Jensen, $f(\bar\theta_T) \le \frac1T\sum f(\theta_t)$:

$$
\mathbb E f(\bar\theta_T) - f^* \le \frac{D^2}{2\alpha T} + \frac{\alpha G^2}2 ,
$$

which equals $\frac{DG}{\sqrt T}$ at $\alpha = \frac D{G\sqrt T}$. $\square$

Both rates are optimal. No method that sees only noisy gradients can beat $\Omega(DG/\sqrt T)$ for convex Lipschitz problems or $\Omega(G^2/(\lambda T))$ for strongly convex ones (Nemirovski and Yudin, 1983). Unlike the deterministic case of <Ref to="math/optimisation/gd-rates">GD rates</Ref>, smoothness does not improve the leading term, because noise, not curvature, is the bottleneck. It does improve the transient: for $L$-smooth $f$ with gradient-noise variance $\sigma^2$, the bound becomes $O\big(\frac{LD^2}T + \frac{\sigma D}{\sqrt T}\big)$, which is why large batches (small $\sigma$) help only until the first term dominates.

### The ODE method

Define the clock $\tau_t = \sum_{s<t}\alpha_s$ and the piecewise-linear interpolation $\bar\theta(\tau)$ with $\bar\theta(\tau_t) = \theta_t$.

**Theorem 4 (Benaïm, 1999; Borkar, 2008, ch. 2).** Suppose $h$ is Lipschitz, $\sum\alpha_t = \infty$, $\sum\alpha_t^2 < \infty$, $M_t$ is a martingale difference sequence with $\mathbb E[\lVert M_{t+1}\rVert^2\mid\mathcal F_t] \le C(1 + \lVert\theta_t\rVert^2)$, and $\sup_t\lVert\theta_t\rVert < \infty$ almost surely. Then for every $T > 0$,

$$
\lim_{s\to\infty}\ \sup_{0 \le u \le T}\ \lVert\bar\theta(s + u) - \Phi_u(\bar\theta(s))\rVert = 0\quad\text{almost surely},
$$

where $\Phi_u$ is the flow of $\dot\theta = -h(\theta)$. Consequently $\theta_t$ converges to an internally chain transitive invariant set of the ODE; if the ODE has a globally asymptotically stable equilibrium $\theta^*$, then $\theta_t \to \theta^*$.

*Sketch.* Between clock times $s$ and $s + T$, the iterates satisfy $\bar\theta(s + u) = \bar\theta(s) - \int_0^uh(\bar\theta)\,dv + (\text{discretisation error}) + (\text{noise})$. The discretisation error is $O(\sup_{t\ge t(s)}\alpha_t)$, which vanishes. The noise term is a tail of the martingale $\sum_t\alpha_tM_{t+1}$, which converges by the $L^2$ martingale convergence theorem since $\sum\alpha_t^2\mathbb E\lVert M\rVert^2 < \infty$; so its tails vanish. Gronwall's inequality then bounds the distance to the ODE solution started at $\bar\theta(s)$. $\square$

The theorem turns convergence questions into questions about the ODE (<a href="/math/ode/stability-and-phase-portraits/">stability and phase portraits</a>): Lyapunov functions, stable equilibria, limit cycles. The boundedness assumption is the hard part in practice; Borkar and Meyn (2000) give a test using the ODE $\dot\theta = -h_\infty(\theta)$ with $h_\infty(\theta) = \lim_{c\to\infty}h(c\theta)/c$. In the simulation with step $0.01$ on the double well $h(x) = x(x^2 - 1)$ with unit noise, the iterate at clock times 2, 5 and 10 is $0.723$, $0.988$, $1.010$, against the ODE's $0.596$, $0.998$, $1.000$. Early on the noise matters because $x$ is near the unstable point 0; later it is a small jitter around the stable equilibrium.

The same picture explains two practical facts. Two-timescale algorithms, such as actor–critic, run two iterations with $\alpha_t/\beta_t \to 0$; the fast one sees the slow one as frozen, and each tracks its own ODE (Borkar, ch. 6). And with a constant step, the iterates do not converge but stay within $O(\sqrt\alpha)$ of the ODE's attractor, in a stationary distribution, which is the noise floor of §5.

### Polyak–Ruppert averaging

**Theorem 5 (Polyak and Juditsky, 1992).** Let $h(\theta) = A(\theta - \theta^*) + O(\lVert\theta - \theta^*\rVert^2)$ with all eigenvalues of $A$ having positive real part, let the noise be a martingale difference sequence with covariance tending to $\Sigma$, and let $\alpha_t = ct^{-\gamma}$ with $\frac12 < \gamma < 1$. Then

$$
\sqrt T(\bar\theta_T - \theta^*) \to \mathcal N\big(0,\ A^{-1}\Sigma A^{-\top}\big).
$$

*Why, in the linear case.* With $h(\theta) = A(\theta - \theta^*)$ and $e_t = \theta_t - \theta^*$, the update gives $Ae_t = (e_t - e_{t+1})/\alpha_t - M_{t+1}$. Average over $t$:

$$
A\,\bar e_T = \frac1T\sum_{t=1}^T\frac{e_t - e_{t+1}}{\alpha_t} - \frac1T\sum_{t=1}^TM_{t+1}.
$$

The second term is the average of the noise, and $\sqrt T$ times it tends to $\mathcal N(0, \Sigma)$ by the martingale CLT. The first term, by summation by parts, is

$$
\frac1T\Big(\frac{e_1}{\alpha_1} - \frac{e_{T+1}}{\alpha_T} + \sum_{t=1}^{T-1}e_{t+1}\Big(\frac1{\alpha_{t+1}} - \frac1{\alpha_t}\Big)\Big).
$$

The iterates fluctuate on the scale $e_t = O_P(\sqrt{\alpha_t}) = O_P(t^{-\gamma/2})$, and $\frac1{\alpha_{t+1}} - \frac1{\alpha_t} = O(t^{\gamma - 1})$. So the middle piece is $O_P(T^{\gamma/2 - 1})$ and the sum is $O_P(T^{-1}\sum_tt^{\gamma/2 - 1}) = O_P(T^{\gamma/2 - 1})$. Both are $o(T^{-1/2})$ because $\gamma < 1$. Multiply by $\sqrt TA^{-1}$. In the nonlinear case there is an extra term $\frac1T\sum_tO(\lVert e_t\rVert^2) = O_P(\frac1T\sum_tt^{-\gamma}) = O_P(T^{-\gamma})$, and that is $o(T^{-1/2})$ only if $\gamma > \frac12$. That is where the lower limit on $\gamma$ comes from. $\square$

$A^{-1}\Sigma A^{-\top}$ is the asymptotic covariance of the maximum-likelihood or M-estimator for the same problem, so no estimator does better. The averaged iterate achieves it with no tuning of $c$ to the curvature, unlike $c/t$, whose best constant needs $A$. Example (d) shows $12.8$ against the optimum $11.0$ after 50,000 steps.

For least squares, Bach and Moulines (2013) showed that even a constant step of order $1/R^2$, with $R^2$ bounding $\lVert\mathbf x\rVert^2$, gives $\mathbb E f(\bar\theta_T) - f^* = O(1/T)$ with no strong-convexity constant at all, because the averaged iterate's bias and variance both decay. Example (d) shows $13.4$ with a constant step $0.2$, against $15{,}424$ for the last iterate. Exponential moving averages of weights, used in training diffusion models and GANs, are a practical relative of this idea.

### TD learning and Q-learning as stochastic approximation

For a fixed policy with transition matrix $P$, rewards $\mathbf r$ and discount $\gamma < 1$, the Bellman operator $\mathcal TV = \mathbf r + \gamma PV$ is a $\gamma$-contraction in the sup norm, and $V^\pi$ is its fixed point. Tabular TD(0) observes a transition $(s, r, s')$ and updates

$$
V(s) \leftarrow V(s) + \alpha\big(r + \gamma V(s') - V(s)\big).
$$

Conditioned on $s$, the expected update direction is $(\mathcal TV)(s) - V(s)$. With states sampled from a distribution $D = \operatorname{diag}(\mathbf d)$, the mean ODE is $\dot V = D(\mathcal TV - V)$. Since $\mathcal T$ is a sup-norm contraction and $D$ is a positive diagonal matrix, $V^\pi$ is globally asymptotically stable for this ODE ($\lVert V - V^\pi\rVert_\infty$ is a Lyapunov function), and Theorem 4 gives convergence with Robbins–Monro steps. Q-learning replaces $\mathcal T$ by the optimality operator $(\mathcal T^*Q)(s, a) = r + \gamma\,\mathbb E\max_{a'}Q(s', a')$, also a sup-norm contraction; its convergence was proved this way by Jaakkola, Jordan and Singh (1994) and Tsitsiklis (1994). Watkins and Dayan's 1992 proof came first, by a different argument.

With **linear function approximation**, $V = \Phi\mathbf w$, on-policy TD converges to the fixed point of the projected Bellman equation, because the mean ODE's matrix $\Phi^\top D(\gamma P - I)\Phi$ is negative definite when $D$ is the stationary distribution (Tsitsiklis and Van Roy, 1997). Off-policy, $D$ is no longer stationary, that matrix can have eigenvalues with positive real part, and TD can diverge: Baird's counterexample, the "deadly triad" of bootstrapping, function approximation and off-policy data. In ODE terms, the equilibrium has become unstable. See <Ref to="rl/value/monte-carlo-and-td">Monte Carlo and TD</Ref> for the algorithms themselves.

## 8. Pitfalls

- **$c$ too small in $c/t$** turns a $1/t$ rate into $t^{-2c\lambda}$. Prefer $t^{-\gamma}$ steps with averaging, or a constant step with a schedule.
- **Huge early steps.** $c/t$ with large $c$ throws the iterate far away at $t = 1$. Use $c/(t + t_0)$ or a warm-up.
- **The last iterate versus the average.** Theorems for convex SGD are usually about $\bar\theta_T$; the last iterate can be worse by a $\log T$ factor. In deep learning, people report the last iterate with a decayed learning rate, or an exponential moving average.
- **"Converges" is asymptotic.** The Robbins–Monro theorem says nothing about how long. Example (a)'s $0.1/t$ step satisfies the conditions and is useless after $10^4$ steps.
- **Noise that grows with $\theta$** breaks bounded-variance assumptions. Gradient clipping is a blunt fix; the theory wants condition (ii) of Theorem 1.
- **Non-stationary targets** (RL, online learning) need steps that do not go to zero.
- **Off-policy TD with function approximation** can diverge even with Robbins–Monro steps, because the mean ODE itself is unstable.

## 9. Simulation

[`sims/stochastic_approximation.py`](/math/optimisation/stochastic-approximation/sims/stochastic_approximation/) checks the following:

- the Robbins–Monro quantile estimate and its asymptotic standard deviation;
- five step-size rules for estimating a mean, with and without averaging;
- the $c/t$ rates on a noisy quadratic for four values of $c$;
- Polyak–Ruppert averaging on least squares, with $t^{-0.6}$ and constant steps, against the Cramér–Rao value;
- TD(0) on the five-state random walk with three step rules;
- SA iterates against the mean ODE on a double well.

## 12. Connections

- **← <Ref to="math/optimisation/gd-rates">GD convergence rates</Ref>:** the deterministic rates, and why noise changes $1/T$ into $1/\sqrt T$.
- **← <Ref to="math/probability/limit-theorems">limit theorems</Ref>:** the laws of large numbers and the CLT behind every rate here.
- **← <a href="/math/ode/stability-and-phase-portraits/">stability and phase portraits</a>:** convergence of SA is stability of its mean ODE.
- **→ <Ref to="ml/nn/stochastic-optimisation">stochastic optimisation for neural networks</Ref>:** minibatches, schedules, warm-up and the noise floor.
- **→ <Ref to="rl/value/monte-carlo-and-td">Monte Carlo and TD</Ref>:** TD(0) and Q-learning as Robbins–Monro iterations.
- **→ <a href="/math/ode/sdes-and-ito/">SDEs</a>:** with a constant step, SGD near a minimum behaves like an Ornstein–Uhlenbeck process.

## Further reading

- Robbins and Monro, "A Stochastic Approximation Method" (1951), and Robbins and Siegmund (1971).
- Borkar, *Stochastic Approximation: A Dynamical Systems Viewpoint*, ch. 1–2 and 6: the ODE method and two timescales.
- Bottou, Curtis and Nocedal, "Optimization Methods for Large-Scale Machine Learning" (2018), §3–4.
- Nemirovski, Juditsky, Lan and Shapiro, "Robust Stochastic Approximation Approach to Stochastic Programming" (2009).
- Polyak and Juditsky, "Acceleration of Stochastic Approximation by Averaging" (1992); Bach and Moulines, "Non-strongly-convex smooth stochastic approximation with convergence rate O(1/n)" (2013).
- Tsitsiklis and Van Roy, "An Analysis of Temporal-Difference Learning with Function Approximation" (1997).
