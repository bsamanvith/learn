# Momentum, acceleration and Adam

The tour raced four optimisers down a valley. This text proves the facts behind the race.

- **Heavy ball.** On a quadratic, momentum turns $\kappa$ into $\sqrt\kappa$; we prove it by analysing a $2\times2$ recursion.
- **Nesterov.** The accelerated method reaches the $O(1/k^2)$ lower bound for every smooth convex function. The proof is a short energy argument, with a continuous-time version alongside.
- **Adaptive methods.** We define AdaGrad, RMSProp and Adam, derive the bias correction, and show where Adam goes wrong.
- **Steepest descent in a norm.** One theorem explains sign descent, Adam and Muon as steepest descent in three different norms.

Every number is checked by [`sims/momentum_adam.py`](/math/optimisation/momentum-and-adam/sims/momentum_adam/).

Notation follows <Ref to="math/optimisation/gd-rates">GD convergence rates</Ref>. $f$ is $L$-smooth and, where stated, $\mu$-strongly convex, with $\kappa = L/\mu$; $\mathbf x^*$ is a minimiser and $f^* = f(\mathbf x^*)$. Products and squares of vectors in the adaptive methods are taken coordinate by coordinate.

## 1. Hook: memory beats foresight

Gradient descent on a long narrow valley does something silly. Each step points mostly across the valley, towards the nearer wall, so the iterate zigzags from wall to wall and creeps along the floor. With condition number $\kappa$ the creep takes about $\kappa$ steps per factor of $e$. The fix is not a better step size, since no single step size can be right for both the steep walls and the flat floor. The fix is memory. If the iterate keeps a running average of its past steps, the zigzags cancel and the progress along the floor adds up. That one idea is what momentum, Nesterov's method and Adam's numerator have in common.

## 2. Intuition: a ball with friction

A ball rolling in the landscape $f$ with friction obeys $\ddot{\mathbf x} + \gamma\dot{\mathbf x} + \nabla f(\mathbf x) = 0$. Discretise with step $h$ and you get the heavy ball, with $\alpha = h^2$ and $\beta = 1 - \gamma h$. Two forces compete. Friction kills oscillation but slows the ball. Inertia carries the ball along the floor, where the gradient is tiny, but makes it overshoot across the walls. Tune the friction so the slowest direction and the fastest direction are both *critically damped or slightly under*, and every direction decays at the same rate, $\sqrt\beta$. For a quadratic that rate is $1 - 2/\sqrt\kappa$ instead of gradient descent's $1 - 2/\kappa$.

Adaptive methods attack the same problem from another side: if the valley is aligned with the axes, just use a bigger step along the floor coordinate. Dividing by the root-mean-square gradient does that automatically. If the valley is not aligned with the axes, it doesn't help.

## 3. Definition

**Heavy ball (Polyak, 1964).** $\mathbf x_{k+1} = \mathbf x_k - \alpha\nabla f(\mathbf x_k) + \beta(\mathbf x_k - \mathbf x_{k-1})$. Equivalently, with a velocity $\mathbf d_k$: $\mathbf d_k = \beta\mathbf d_{k-1} + \nabla f(\mathbf x_k)$, $\mathbf x_{k+1} = \mathbf x_k - \alpha\mathbf d_k$ (this is "SGD with momentum" in deep-learning libraries).

**Nesterov's accelerated gradient (1983).** $\mathbf y_k = \mathbf x_k + \beta_k(\mathbf x_k - \mathbf x_{k-1})$, $\mathbf x_{k+1} = \mathbf y_k - \frac1L\nabla f(\mathbf y_k)$, with $\beta_k = \frac{k-1}{k+2}$ for convex $f$ or the constant $\frac{\sqrt\kappa - 1}{\sqrt\kappa + 1}$ for strongly convex $f$.

**AdaGrad (Duchi, Hazan and Singer, 2011).** $\mathbf s_k = \mathbf s_{k-1} + \mathbf g_k^2$, $\mathbf x_{k+1} = \mathbf x_k - \eta\,\mathbf g_k/(\sqrt{\mathbf s_k} + \epsilon)$.

**RMSProp.** As AdaGrad with $\mathbf s_k$ replaced by $\mathbf v_k = \beta_2\mathbf v_{k-1} + (1 - \beta_2)\mathbf g_k^2$.

**Adam (Kingma and Ba, 2015).** $\mathbf m_k = \beta_1\mathbf m_{k-1} + (1 - \beta_1)\mathbf g_k$, $\mathbf v_k = \beta_2\mathbf v_{k-1} + (1 - \beta_2)\mathbf g_k^2$, $\hat{\mathbf m}_k = \mathbf m_k/(1 - \beta_1^k)$, $\hat{\mathbf v}_k = \mathbf v_k/(1 - \beta_2^k)$,
$\mathbf x_{k+1} = \mathbf x_k - \eta\,\hat{\mathbf m}_k/(\sqrt{\hat{\mathbf v}_k} + \epsilon)$. Defaults: $\beta_1 = 0.9$, $\beta_2 = 0.999$ (often $0.95$ for large language models), $\epsilon = 10^{-8}$.

**AdamW (Loshchilov and Hutter, 2019).** Adam on the loss alone, followed by $\mathbf x_{k+1} \leftarrow \mathbf x_{k+1} - \eta\lambda\mathbf x_k$.

## 4. Worked examples

### (a) The tour's quadratic

$f = \frac12(0.01x^2 + y^2)$, so $\mu = 0.01$, $L = 1$ and $\kappa = 100$, starting from $(1, 1)$.

- **Gradient descent** at $\eta = 2/(L + \mu)$ contracts by $\frac{\kappa - 1}{\kappa + 1} = 0.9802$ per step, and needs 691 steps to shrink $\lVert\mathbf x\rVert$ a millionfold.
- **Heavy ball** with $\alpha = 4/(\sqrt L + \sqrt\mu)^2 = 3.306$ and $\beta = (9/11)^2 = 0.669$ has iteration matrices whose eigenvalues all have modulus $0.8182$. The simulation checks this at curvatures $0.01$, $0.1$ and $1$. It needs 93 steps; the pure rate would give 69, and the rest is the polynomial factor from repeated roots at the ends of the spectrum.
- **Nesterov** with $\beta = 9/11$ and step $1/L$ needs 155.

### (b) The worst-case chain, convex but not strongly convex

$f(\mathbf x) = \frac12\mathbf x^\top A\mathbf x - x_1$, with $A$ the $201\times201$ tridiagonal matrix (2 on the diagonal, $-1$ off it) and $L = 4$. This is the lower-bound function of the [GD rates chapter](/math/optimisation/gd-rates/). From $\mathbf x_0 = 0$ with step $1/L$:

| $k$ | 10 | 25 | 50 | 100 |
|---|---|---|---|---|
| GD gap | 0.1199 | 0.0763 | 0.0536 | 0.0373 |
| Nesterov gap | 0.0848 | 0.0367 | 0.0180 | 0.0080 |
| Nesterov gap ÷ its bound $\frac{2L\lVert\mathbf x^*\rVert^2}{(k+1)^2}$ | 0.019 | 0.046 | 0.088 | 0.153 |

GD needs 1444 steps to reach the gap Nesterov reaches in 100. Both stay well inside their bounds, because $\lVert\mathbf x^*\rVert^2$ is large for this function, but the speed-up is close to the predicted factor of $k$.

### (c) A ravine aligned with the axes

$f = \frac12(x^2 + 1000y^2)$ from $(1, 1)$ with exact gradients. Count the steps until the flat coordinate $\lvert x\rvert < 0.01$:

- gradient descent at $\eta = 1.9/L$: 2422 steps;
- heavy ball tuned for $\kappa = 1000$ ($\alpha = 0.0038$, $\beta = 0.881$): 105 steps;
- Adam with $\eta = 0.01$: 213 steps.

Adam moves the flat coordinate by about $\eta$ per step, because $\hat m/\sqrt{\hat v} \approx 1$ when the gradient keeps its sign. Its cost is that it never settles exactly. Over the next 100 steps $\lvert y\rvert$ jitters at up to $7\times10^{-5}$, while momentum and GD drive $y$ to zero geometrically. Turn the ravine 30° off the axes and Adam's advantage disappears, which the lab shows.

### (d) Bias correction

Feed Adam a constant gradient $g = 0.5$ with $\eta = 10^{-3}$. After one step $m = 0.05$ and $v = 0.00025$, so the uncorrected step is $\eta\,m/\sqrt v = 3.16\times10^{-3}$. It peaks at $6.6\eta$ at step 12, is still $3.2\eta$ at step 100, and only settles to $\eta$ after a few thousand steps. With the corrections, $\hat m = 0.5$ and $\hat v = 0.25$, and every step is exactly $10^{-3}$.

## 5. Faded example

Tune the heavy ball for $\mu = 1$, $L = 25$ and compare with gradient descent.

1. $\sqrt\kappa = $ ___ , so $\sqrt\beta = \frac{\sqrt\kappa - 1}{\sqrt\kappa + 1} = $ ___ and $\beta = $ ___ .
2. $\alpha = \frac4{(\sqrt L + \sqrt\mu)^2} = $ ___ .
3. Rate per step: heavy ball ___ , GD at $2/(L + \mu)$ ___ . Steps for a factor $10^{-6}$: about ___ versus ___ .

<details><summary>Answers</summary>

1. $5$; $\frac46 = \frac23$; $\frac49 = 0.444$.
2. $\frac4{36} = 0.111$.
3. $\frac23$ versus $\frac{24}{26} = 0.923$; $\frac{\ln10^6}{\ln1.5} \approx 34$ versus $\frac{\ln10^6}{\ln(26/24)} \approx 173$.

These are exactly the parameters of the Lessard–Recht–Packard counterexample in the Theory section. On that function, which is *not* quadratic, this heavy ball never converges.
</details>

## 6. Quick checks

<details><summary>Heavy ball with $\beta = 0$ is what method?</summary>

Gradient descent with step $\alpha$.
</details>

<details><summary>Why does Adam's denominator make the update invariant to rescaling the loss by a constant $c > 0$?</summary>

$\hat m$ scales by $c$ and $\sqrt{\hat v}$ by $c$, so their ratio is unchanged (up to $\epsilon$). The step size is in parameter units, not loss units.
</details>

<details><summary>For $\kappa = 10^6$, how many steps per factor of $e$ do GD and tuned momentum need?</summary>

About $\kappa/2 = 5\times10^5$ and $\sqrt\kappa/2 = 500$.
</details>

## 7. Theory

### The heavy ball on quadratics

**Theorem 1.** Let $f(\mathbf x) = \frac12\mathbf x^\top H\mathbf x$ with the eigenvalues of $H$ in $[\mu, L]$, $\mu > 0$. For the heavy ball with $\alpha = \frac4{(\sqrt L + \sqrt\mu)^2}$ and $\beta = \big(\frac{\sqrt\kappa - 1}{\sqrt\kappa + 1}\big)^2$, the error satisfies $\lVert\mathbf x_k\rVert \le C\,(k + 1)\,\rho^k$ with $\rho = \frac{\sqrt\kappa - 1}{\sqrt\kappa + 1}$, where $C$ depends on $\mathbf x_0$ and $\mathbf x_1$.

*Proof.* In the eigenbasis of $H$ the coordinates decouple. A coordinate with eigenvalue $\lambda$ satisfies $e_{k+1} = (1 + \beta - \alpha\lambda)e_k - \beta e_{k-1}$, a linear recursion with characteristic polynomial $z^2 - (1 + \beta - \alpha\lambda)z + \beta$. Its roots have product $\beta$. They are complex conjugates (or a double root) exactly when $(1 + \beta - \alpha\lambda)^2 \le 4\beta$, that is, when $(1 - \sqrt\beta)^2 \le \alpha\lambda \le (1 + \sqrt\beta)^2$. In that case both roots have modulus $\sqrt\beta$.

With the stated parameters, $\alpha\mu = (1 - \sqrt\beta)^2$ and $\alpha L = (1 + \sqrt\beta)^2$. To check, note that $\sqrt\beta = \frac{\sqrt L - \sqrt\mu}{\sqrt L + \sqrt\mu}$, so $1 \pm \sqrt\beta = \frac{2\sqrt L}{\sqrt L + \sqrt\mu}$ or $\frac{2\sqrt\mu}{\sqrt L + \sqrt\mu}$, and squaring gives $\alpha L$ and $\alpha\mu$. So every $\lambda \in [\mu, L]$ gets roots of modulus $\sqrt\beta = \rho$.

Distinct roots give $e_k = c_1z_1^k + c_2z_2^k$, of size at most $(\lvert c_1\rvert + \lvert c_2\rvert)\rho^k$. At $\lambda = \mu$ or $L$ the root is double, and $e_k = (c_1 + c_2k)z^k$ adds the factor $k + 1$. The constants are bounded uniformly in $\lambda$ by $\lvert e_0\rvert + \lvert e_1\rvert$ times a factor of order $1/(1-\rho)$ (bound the $k$-th power of the $2\times2$ companion matrix directly). $\square$

The parameters are optimal. Any $\beta$ smaller makes the roots real at one end of the spectrum, and then one of them has modulus above $\sqrt\beta$. The same algebra shows the heavy ball is stable on a quadratic iff $0 < \alpha\lambda < 2(1 + \beta)$ for every eigenvalue and $0 \le \beta < 1$, which is the divergence threshold in the lab.

**But not beyond quadratics.** The theorem uses linearity. Lessard, Recht and Packard (2016) built a one-dimensional $f$ with $\mu = 1$ and $L = 25$, with $f'(x) = 25x$ for $x < 1$, $x + 24$ for $1 \le x < 2$, and $25x - 24$ for $x \ge 2$. From $x_0 = 3.3$, the tuned heavy ball (the faded example's $\alpha = 0.111$, $\beta = 0.444$) settles into the three-cycle $-1.802 \to 2.116 \to 0.647 \to -1.802$. Nesterov's method with the same $\mu$ and $L$ converges to 0.

### Nesterov's method and the $O(1/k^2)$ rate

It is easiest to analyse Nesterov's method in a three-sequence form. Let $\theta_k = \frac2{k + 1}$ and $\mathbf v_0 = \mathbf x_0$, and for $k \ge 1$ set

$$
\mathbf y_k = (1 - \theta_k)\mathbf x_{k-1} + \theta_k\mathbf v_{k-1},\qquad \mathbf x_k = \mathbf y_k - \tfrac1L\nabla f(\mathbf y_k),\qquad \mathbf v_k = \mathbf x_{k-1} + \tfrac1{\theta_k}(\mathbf x_k - \mathbf x_{k-1}).
$$

Eliminating $\mathbf v$ gives $\mathbf y_{k+1} = \mathbf x_k + \frac{k - 1}{k + 2}(\mathbf x_k - \mathbf x_{k-1})$, which is the momentum form of §3 (exercise MA.8).

**Theorem 2 (Nesterov).** If $f$ is convex and $L$-smooth, then $f(\mathbf x_k) - f^* \le \frac{2L\lVert\mathbf x_0 - \mathbf x^*\rVert^2}{(k + 1)^2}$ for all $k \ge 1$.

*Proof.* Write $\mathbf g = \nabla f(\mathbf y_k)$. The descent lemma gives $f(\mathbf x_k) \le f(\mathbf y_k) - \frac1{2L}\lVert\mathbf g\rVert^2$, and convexity gives $f(\mathbf y_k) \le f(\mathbf z) + \mathbf g^\top(\mathbf y_k - \mathbf z)$ for any $\mathbf z$. Take $\mathbf z = (1 - \theta_k)\mathbf x_{k-1} + \theta_k\mathbf x^*$ and use convexity once more, $f(\mathbf z) \le (1 - \theta_k)f(\mathbf x_{k-1}) + \theta_kf^*$. Since $\mathbf y_k - \mathbf z = \theta_k(\mathbf v_{k-1} - \mathbf x^*)$,

$$
f(\mathbf x_k) - f^* \le (1 - \theta_k)\big(f(\mathbf x_{k-1}) - f^*\big) + \theta_k\,\mathbf g^\top(\mathbf v_{k-1} - \mathbf x^*) - \tfrac1{2L}\lVert\mathbf g\rVert^2 .
$$

From the definitions, $\mathbf v_k = \mathbf v_{k-1} - \frac{1}{L\theta_k}\mathbf g$. Expanding $\lVert\mathbf v_k - \mathbf x^*\rVert^2$ shows that the last two terms equal $\frac{L\theta_k^2}2\big(\lVert\mathbf v_{k-1} - \mathbf x^*\rVert^2 - \lVert\mathbf v_k - \mathbf x^*\rVert^2\big)$. Divide by $\theta_k^2$:

$$
\frac{f(\mathbf x_k) - f^*}{\theta_k^2} + \frac L2\lVert\mathbf v_k - \mathbf x^*\rVert^2 \le \frac{1 - \theta_k}{\theta_k^2}\big(f(\mathbf x_{k-1}) - f^*\big) + \frac L2\lVert\mathbf v_{k-1} - \mathbf x^*\rVert^2 .
$$

Now $\frac{1 - \theta_k}{\theta_k^2} = \frac{(k - 1)(k + 1)}4 \le \frac{k^2}4 = \frac1{\theta_{k-1}^2}$, and $f(\mathbf x_{k-1}) - f^* \ge 0$. So the energy $E_k = \frac{f(\mathbf x_k) - f^*}{\theta_k^2} + \frac L2\lVert\mathbf v_k - \mathbf x^*\rVert^2$ never increases. At $k = 1$, $\theta_1 = 1$ and the first term on the right vanishes, so $E_1 \le \frac L2\lVert\mathbf x_0 - \mathbf x^*\rVert^2$. Hence $f(\mathbf x_k) - f^* \le \theta_k^2E_k \le \frac{4}{(k + 1)^2}\cdot\frac L2\lVert\mathbf x_0 - \mathbf x^*\rVert^2$. $\square$

The matching lower bound is in <a href="/math/optimisation/gd-rates/">GD rates</a>. For $k \le (n-1)/2$, no method that moves in the span of past gradients can beat $\frac{3L\lVert\mathbf x_0 - \mathbf x^*\rVert^2}{32(k + 1)^2}$. Nesterov's method is therefore optimal up to a factor of about 21. With $\mu$-strong convexity and constant momentum $\frac{\sqrt\kappa - 1}{\sqrt\kappa + 1}$, a similar energy argument gives $f(\mathbf x_k) - f^* \le (1 - 1/\sqrt\kappa)^k\big(f(\mathbf x_0) - f^* + \frac\mu2\lVert\mathbf x_0 - \mathbf x^*\rVert^2\big)$ (Nesterov, *Lectures*, Thm 2.2.3).

### Going deeper: acceleration in continuous time

Let $h = 1/\sqrt L \to 0$ in Nesterov's method with momentum $\frac{k-1}{k+2}$, with $t = kh$. The iterates converge to the solution of

$$
\ddot{\mathbf x} + \frac3t\,\dot{\mathbf x} + \nabla f(\mathbf x) = 0
$$

(Su, Boyd and Candès, 2016). This is a heavy ball whose friction fades like $3/t$.

**Theorem 3.** For convex $f$, $f(\mathbf x(t)) - f^* \le \frac{2\lVert\mathbf x_0 - \mathbf x^*\rVert^2}{t^2}$.

*Proof.* Let $\mathcal E(t) = t^2(f(\mathbf x) - f^*) + 2\lVert\mathbf x + \frac t2\dot{\mathbf x} - \mathbf x^*\rVert^2$. Using the ODE, $\frac{d}{dt}(\mathbf x + \frac t2\dot{\mathbf x}) = \frac32\dot{\mathbf x} + \frac t2\ddot{\mathbf x} = -\frac t2\nabla f$. So

$$
\dot{\mathcal E} = 2t(f - f^*) + t^2\nabla f^\top\dot{\mathbf x} - 2t\nabla f^\top\big(\mathbf x - \mathbf x^* + \tfrac t2\dot{\mathbf x}\big) = 2t\big(f - f^* - \nabla f^\top(\mathbf x - \mathbf x^*)\big) \le 0
$$

by convexity. With $\dot{\mathbf x}(0) = 0$, $\mathcal E(0) = 2\lVert\mathbf x_0 - \mathbf x^*\rVert^2$, so $t^2(f - f^*) \le \mathcal E(t) \le \mathcal E(0)$. $\square$

The constant 3 is the smallest that works. With $r/t$ friction and $r < 3$, the energy argument fails, and the rate degrades.

### Adaptive methods

**Bias correction.** If the gradients $\mathbf g_k$ have a constant mean $\bar{\mathbf g}$, then unrolling the average gives $\mathbf m_k = (1 - \beta_1)\sum_{j=1}^k\beta_1^{k-j}\mathbf g_j$, so $\mathbb E\mathbf m_k = (1 - \beta_1^k)\bar{\mathbf g}$. Dividing by $1 - \beta_1^k$ makes it unbiased, and likewise for $\mathbf v_k$. With $\beta_2 = 0.999$, the uncorrected $\mathbf v_k$ is too small by the factor $1 - 0.999^k$: 0.1% at $k = 1$, and still only 63% at $k = 1000$.

**AdaGrad's guarantee (stated).** In online convex optimisation with convex losses $f_t$ and iterates kept in a set of $\ell_\infty$-diameter $D_\infty$, diagonal AdaGrad has regret $\sum_t f_t(\mathbf x_t) - \min_{\mathbf x}\sum_tf_t(\mathbf x) \le \frac{D_\infty^2}{2\eta}\sum_i\lVert g_{1:T,i}\rVert_2 + \eta\sum_i\lVert g_{1:T,i}\rVert_2$. Here $g_{1:T,i}$ is coordinate $i$ of all $T$ gradients. That is $O(\sqrt T)$, and much better than SGD's bound when the gradients are sparse (Duchi, Hazan and Singer, 2011, Thm 5).

**Adam can fail (Reddi, Kale and Kumar, 2018).** On $[-1, 1]$ take $f_t(x) = Cx$ when $t \bmod 3 = 1$ and $f_t(x) = -x$ otherwise, with $C > 2$. Each block of three losses sums to $(C - 2)x$, so the best fixed point is $x = -1$. The large gradient $C$ appears once in three steps. With a short memory ($\beta_2 = 1/(1 + C^2)$ in their theorem), $v$ forgets it quickly, so the large step against $x$ is divided by a large $\sqrt v$, while the two small steps towards $+1$ are divided by a smaller one. With $C = 3$, $\beta_1 = 0$, $\beta_2 = 0.1$ and $\eta_t = 0.1/\sqrt t$, Adam ends at $x = +1.000$, the worst point. AMSGrad, which divides by $\sqrt{\max_{j\le k}v_j}$, ends at $-1.000$. In practice the failure is rare, and large $\beta_2$ makes it rarer.

### Steepest descent in a norm: sign descent, Adam and Muon

**Theorem 4.** For a gradient $\mathbf g$ and a norm $\lVert\cdot\rVert$, the direction of steepest descent at unit length, $\arg\max_{\lVert\mathbf d\rVert \le 1}\mathbf g^\top\mathbf d$, is:
(i) $\mathbf g/\lVert\mathbf g\rVert_2$ for the Euclidean norm;
(ii) $\operatorname{sign}(\mathbf g)$ for the $\ell_\infty$ norm;
(iii) $UV^\top$ for the spectral norm on matrices, $\lVert D\rVert_{\mathrm{op}} \le 1$, where $G = U\Sigma V^\top$ is a thin SVD and the inner product is $\operatorname{tr}(G^\top D)$.

*Proof.* (i) is Cauchy–Schwarz. (ii) $\mathbf g^\top\mathbf d \le \sum_i\lvert g_i\rvert\lvert d_i\rvert \le \sum_i\lvert g_i\rvert$ when every $\lvert d_i\rvert \le 1$, with equality at $\mathbf d = \operatorname{sign}(\mathbf g)$. (iii) $\operatorname{tr}(G^\top D) = \operatorname{tr}(\Sigma\,U^\top DV) = \sum_i\sigma_i(U^\top DV)_{ii}$. Each $\lvert(U^\top DV)_{ii}\rvert = \lvert\mathbf u_i^\top D\mathbf v_i\rvert \le \lVert D\rVert_{\mathrm{op}} \le 1$, so the trace is at most $\sum_i\sigma_i$, with equality at $D = UV^\top$. $\square$

Adam without averaging ($\beta_1 = \beta_2 = 0$) is exactly sign descent, and with averaging it is a smoothed version. Its step lives naturally in $\ell_\infty$: every coordinate moves by about $\eta$. **Muon** (Jordan et al., 2024) applies (iii) to each weight matrix's momentum. It computes $UV^\top$ without an SVD by iterating the odd polynomial $X \leftarrow aX + bXX^\top X + c(XX^\top)^2X$, with $(a, b, c) = (3.4445, -4.7750, 2.0315)$, from $X_0 = G/\lVert G\rVert_F$. Applied to the singular values, $p(s) = as + bs^3 + cs^5$ pushes them all towards an interval around 1. In the simulation, five steps take a $64\times32$ matrix with singular values from $0.0062$ to $7.35$ (condition number 1179) to one with singular values between $0.249$ and $1.176$, 78% of them in $[0.7, 1.2]$. **Shampoo** (Gupta, Koren and Singer, 2018) preconditions a matrix gradient as $L^{-1/4}GR^{-1/4}$, with $L$ and $R$ running sums of $GG^\top$ and $G^\top G$. Without accumulation, that is exactly $UV^\top$ again.

### AdamW

Adding $\frac\lambda2\lVert\mathbf x\rVert^2$ to the loss adds $\lambda\mathbf x$ to the gradient. For SGD that is identical to multiplying $\mathbf x$ by $1 - \eta\lambda$ each step. Inside Adam it is not, because $\lambda\mathbf x$ is divided by $\sqrt{\hat{\mathbf v}}$, which depends on the gradient noise of each coordinate. The simulation takes weights the loss does not care about, whose gradient is pure noise with standard deviation 10 or 0.01. It runs 20,000 steps with $\eta = 10^{-3}$ and $\lambda = 0.1$ from $w = 1$, averaged over 200 runs:

- **L2 inside Adam** leaves $\lvert w\rvert = 0.822$ and $0.006$. The noisy weight barely decays, and the quiet one is driven to zero in about $1/\eta = 1000$ steps, because sign-like steps of size $\eta$ dominate.
- **AdamW** leaves $0.142$ and $0.128$, both close to the intended $e^{-\eta\lambda t} = 0.135$.

Decoupling makes $\lambda$ mean the same thing for every weight.

## 8. Pitfalls

- **Momentum and step size interact.** The effective step of the heavy ball along a flat direction is $\alpha/(1 - \beta)$: with $\beta = 0.9$, ten times $\alpha$. Change $\beta$ and you usually have to change $\alpha$.
- **No guarantee beyond quadratics for the heavy ball.** Theorem 1 is about quadratics. For general strongly convex functions use Nesterov's method, which has a proof, or expect that tuning matters.
- **Adam's $\epsilon$ is not cosmetic.** When $\sqrt{\hat v}$ is tiny, $\epsilon$ sets the step. Values from $10^{-8}$ to $10^{-6}$ change behaviour in low-precision training.
- **Rotations.** Adam's per-coordinate scaling helps only to the extent that the curvature is aligned with the coordinates. Matrix optimisers (Shampoo, Muon) exist because weight matrices are not.
- **L2 ≠ weight decay** in any adaptive method. Use the decoupled form, and remember that its effective strength depends on the learning-rate schedule ($\eta\lambda$ per step).
- **Warm-up isn't optional at scale.** In the first steps $\hat v$ rests on a handful of samples, so a coordinate that happens to see small gradients gets a huge step. A linear warm-up masks this.

## 9. Simulation

[`sims/momentum_adam.py`](/math/optimisation/momentum-and-adam/sims/momentum_adam/) does the following:

- tunes gradient descent, the heavy ball and Nesterov on the $\kappa = 100$ quadratic, and checks the heavy ball's root moduli;
- runs gradient descent and Nesterov on the chain quadratic;
- reproduces the Lessard–Recht–Packard cycle;
- traces Adam's bias correction;
- races the methods on the axis-aligned ravine;
- reproduces Reddi et al.'s counterexample with AMSGrad's fix;
- compares L2-in-Adam with AdamW;
- runs Muon's Newton–Schulz orthogonalisation.

## 12. Connections

- **← <Ref to="math/optimisation/gd-rates">GD convergence rates</Ref>:** the descent lemma, the condition number, and the lower bound that Nesterov matches.
- **← <a href="/math/ode/odes-and-flows/">ODEs and flows</a>:** momentum is a discretised second-order ODE.
- **→ <a href="/ml/nn/stochastic-optimisation/">stochastic optimisation</a>:** the same methods with noisy minibatch gradients, plus schedules and the noise floor.
- **→ <a href="/math/optimisation/second-order-methods/">second-order methods</a>:** using curvature directly instead of approximating it with memory.

## Further reading

- Goh, "Why Momentum Really Works" (Distill, 2017): the heavy ball's eigenvalue picture, interactive.
- Nesterov, *Lectures on Convex Optimization*, §2.2: accelerated methods and estimate sequences.
- Su, Boyd and Candès, "A Differential Equation for Modeling Nesterov's Accelerated Gradient Method" (JMLR, 2016).
- Kingma and Ba, "Adam" (2015), §2–4; Loshchilov and Hutter, "Decoupled Weight Decay Regularization" (2019).
- Reddi, Kale and Kumar, "On the Convergence of Adam and Beyond" (2018).
- Jordan et al., "Muon: An optimizer for hidden layers in neural networks" (2024).
