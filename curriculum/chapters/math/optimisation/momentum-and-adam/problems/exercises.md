# Exercises: momentum, acceleration and Adam

🟢 warm-up · 🟡 core · 🔴 stretch · 🟣 proof · 🔁 callback · 💻 code. Solutions at the bottom.

---

### MA.1 🟢 Heavy ball by hand
Run the heavy ball on $f = \frac12x^2$ with $\alpha = 0.5$ and $\beta = 0.25$, starting from $x_0 = x_1 = 1$, for three steps. Find the roots of the characteristic polynomial and their modulus. Does the iterate oscillate?

### MA.2 🟢 The effective step size
In the velocity form $\mathbf d_k = \beta\mathbf d_{k-1} + \nabla f(\mathbf x_k)$, $\mathbf x_{k+1} = \mathbf x_k - \alpha\mathbf d_k$, suppose the gradient is a constant $\mathbf g$. What does $\mathbf d_k$ tend to, and what is the effective step size? With $\alpha = 10^{-3}$ and $\beta = 0.9$, what plain-GD step does that match?

### MA.3 🟢 Adam's first two steps
With $\beta_1 = 0.9$, $\beta_2 = 0.999$ and $\epsilon = 0$, a single coordinate sees gradients $g_1 = 1$ and then $g_2 = -1$. Compute $\hat m$, $\hat v$ and the update at both steps. What has momentum done to the second step?

### MA.4 🟡 Where the heavy ball is stable
For the recursion $e_{k+1} = (1 + \beta - \alpha\lambda)e_k - \beta e_{k-1}$ with $\alpha, \lambda > 0$, show that both roots lie strictly inside the unit circle if and only if $0 \le \beta < 1$ and $0 < \alpha\lambda < 2(1 + \beta)$, with $\beta \ge 0$ assumed. (Check the real-root and complex-root cases separately, or use $\lvert z_1z_2\rvert = \beta$ and the values of the polynomial at $\pm1$.)

### MA.5 🟡 Square roots at scale
For $\kappa = 10^4$, compute the tuned heavy ball's $\beta$ and rate, and the number of steps for a factor $10^{-6}$, ignoring polynomial factors. Do the same for GD at $2/(L + \mu)$.

### MA.6 🟡 Nesterov on a quadratic
For $f = \frac12\lambda x^2$, Nesterov's method with step $1/L$ and constant momentum $\beta$ satisfies $e_{k+1} = (1 + \beta)qe_k - \beta qe_{k-1}$ with $q = 1 - \lambda/L$. Show that at $\lambda = \mu$ and $\beta = \frac{\sqrt\kappa - 1}{\sqrt\kappa + 1}$ the characteristic polynomial has a double root at $1 - 1/\sqrt\kappa$.

### MA.7 🟣 The best constant friction
Consider $\ddot x + \gamma\dot x + \lambda x = 0$ with $\lambda \in [\mu, L]$. Show that the slowest decay rate over all $\lambda$, $\min_\lambda\big(-\max\operatorname{Re}r\big)$ over the roots $r$ of $r^2 + \gamma r + \lambda = 0$, is maximised at $\gamma = 2\sqrt\mu$, where it equals $\sqrt\mu$. Compare with gradient flow $\dot x = -\lambda x$, whose slowest rate is $\mu$. Explain why this is the continuous-time version of $\kappa \to \sqrt\kappa$. (Rescale time so that $L = 1$.)

### MA.8 🟣 From three sequences to momentum
In the three-sequence form of Nesterov's method in the Theory section, eliminate $\mathbf v$ to show $\mathbf y_{k+1} = \mathbf x_k + \frac{k - 1}{k + 2}(\mathbf x_k - \mathbf x_{k-1})$.

### MA.9 🟡 Bias correction in numbers
Show $\mathbb E\mathbf v_k = (1 - \beta_2^k)\,\mathbb E\mathbf g^2$ when the squared gradients have a constant mean. With $\beta_2 = 0.95$ (the LLM setting) and $\beta_2 = 0.999$, what fraction of $\mathbb E\mathbf g^2$ does the uncorrected $\mathbf v_k$ hold at $k = 1, 10, 100$? Which setting needs the correction for longer?

### MA.10 🔁 Steepest descent in $\ell_1$
Following Theorem 4, show that the steepest descent direction for the $\ell_1$ norm, $\arg\max_{\lVert\mathbf d\rVert_1\le1}\mathbf g^\top\mathbf d$, is $\operatorname{sign}(g_i)\,\mathbf e_i$ for a coordinate $i$ with the largest $\lvert g_i\rvert$. Which classic algorithm is this? Then explain how the dual norms are paired: $\ell_\infty$ steps are measured by the $\ell_1$ norm of the gradient.

### MA.11 🟡 Weight decay and the schedule
With AdamW, a weight that the loss ignores shrinks by $\prod_t(1 - \eta_t\lambda) \approx \exp(-\lambda\sum_t\eta_t)$. Compute this for a cosine schedule from $\eta_0 = 3\times10^{-4}$ to 0 over $T = 100{,}000$ steps with $\lambda = 0.1$. What happens to it if you double the learning rate, or double the number of steps?

### MA.12 🔴 Why Adam picks the wrong end
In Reddi et al.'s example ($f_t(x) = Cx$ when $t \bmod 3 = 1$, else $-x$, on $[-1, 1]$), take the extreme case $\beta_1 = 0$, $\beta_2 = 0$, so Adam is sign descent with step $\eta_t$. Compute the net movement over one cycle of three steps, and show the iterate drifts to $+1$ for every $C > 0$. Then show that a method whose step on each loss is proportional to its gradient (SGD) moves by $\eta(2 - C)$ per cycle (with constant step), which points towards $-1$ when $C > 2$.

### MA.13 🔴 Muon's polynomial
Muon applies $p(s) = as + bs^3 + cs^5$ with $(a, b, c) = (3.4445, -4.7750, 2.0315)$ to every singular value, five times. Compute $p(1)$ and $p'(0)$, and find the positive fixed points of $p$. Iterate from $s = 0.001$, $0.01$, $0.1$ and $1$. Why might the designers prefer this to the classic cubic $\frac32s - \frac12s^3$, which converges to exactly 1?

### MA.14 💻 Reproduce the race
Implement gradient descent (step $2/(L + \mu)$), the tuned heavy ball, Nesterov (step $1/L$, momentum $\frac{\sqrt\kappa - 1}{\sqrt\kappa + 1}$) and Adam ($\eta = 0.05$, default betas) on $f = \frac12(\mu u^2 + v^2)$ with $\kappa = 50$, from $(-1, 0.9)$. Count the steps until $f \le 10^{-6}f(\mathbf x_0)$. Use first the coordinates $(u, v) = (x, y)$, then the coordinates turned by 30°.

---

## Solutions

**MA.1** $x_2 = 1 - 0.5 + 0 = 0.5$, $x_3 = 0.5 - 0.25 + 0.25(0.5 - 1) = 0.125$, $x_4 = 0.125 - 0.0625 + 0.25(0.125 - 0.5) = -0.03125$. The polynomial $z^2 - 0.75z + 0.25$ has discriminant $0.5625 - 1 < 0$, so its roots are complex with modulus $\sqrt{0.25} = 0.5$. The iterate spirals in, oscillating in sign, as $x_4 < 0$ shows.

**MA.2** $\mathbf d_k \to \mathbf g/(1 - \beta)$, so the step tends to $\frac{\alpha}{1 - \beta}\mathbf g$. With $\alpha = 10^{-3}$ and $\beta = 0.9$, that is plain GD at $10^{-2}$ along any direction where the gradient is steady.

**MA.3** Step 1: $m = 0.1$, $v = 0.001$, $\hat m = 1$, $\hat v = 1$, update $-\eta$. Step 2: $m = 0.09 - 0.1 = -0.01$, $\hat m = -0.01/0.19 = -0.0526$; $v = 0.000999 + 0.001 = 0.001999$, $\hat v = 0.001999/0.001999 = 1$. So the update is $+0.0526\eta$. Momentum has almost cancelled the reversal: the second step is 19 times smaller than the first.

**MA.4** The roots satisfy $z_1z_2 = \beta$ and $z_1 + z_2 = 1 + \beta - \alpha\lambda$. If they are complex, both have modulus $\sqrt\beta$, which is below 1 iff $\beta < 1$. If they are real, write $p(z) = z^2 - (1 + \beta - \alpha\lambda)z + \beta$. Both real roots lie in $(-1, 1)$ iff $p(1) > 0$, $p(-1) > 0$ and $\lvert z_1z_2\rvert < 1$. Here $p(1) = \alpha\lambda > 0$ always holds, and $p(-1) = 2 + 2\beta - \alpha\lambda > 0$ iff $\alpha\lambda < 2(1 + \beta)$. The case $\lvert\beta\rvert < 1$ covers the product. Combining the cases gives the claim.

**MA.5** $\sqrt\beta = 99/101 = 0.9802$, $\beta = 0.9608$, so about $\ln10^6/0.0200 = 691$ steps. GD contracts by $9999/10001$ per step and needs about $69{,}000$ steps: a factor of 100, which is $\sqrt\kappa$.

**MA.6** Write $s = \sqrt\kappa$. Then $\beta = \frac{s - 1}{s + 1}$, $1 + \beta = \frac{2s}{s + 1}$ and $q = 1 - \frac1{s^2} = \frac{(s - 1)(s + 1)}{s^2}$. The discriminant of $z^2 - (1 + \beta)qz + \beta q$ is $q\big((1 + \beta)^2q - 4\beta\big)$, and $(1 + \beta)^2q = \frac{4s^2}{(s+1)^2}\cdot\frac{(s-1)(s+1)}{s^2} = \frac{4(s - 1)}{s + 1} = 4\beta$. So the discriminant vanishes, and the double root is $\frac{(1 + \beta)q}2 = \frac{s}{s + 1}\cdot\frac{(s - 1)(s + 1)}{s^2} = \frac{s - 1}s = 1 - \frac1{\sqrt\kappa}$.

**MA.7** The roots are $r = \frac{-\gamma \pm \sqrt{\gamma^2 - 4\lambda}}2$. If $\gamma^2 \le 4\lambda$, both have real part $-\gamma/2$. If $\gamma^2 > 4\lambda$, the slower root has real part $-\frac{\gamma - \sqrt{\gamma^2 - 4\lambda}}2 > -\gamma/2$; it is slowest at $\lambda = \mu$, and it decreases towards $\lambda/\gamma$ as $\gamma$ grows. So for a given $\gamma$ the worst rate over $[\mu, L]$ is $\gamma/2$ if $\gamma \le 2\sqrt\mu$, and $\frac{\gamma - \sqrt{\gamma^2 - 4\mu}}2 < \sqrt\mu$ if $\gamma > 2\sqrt\mu$. The best choice is critical damping of the slowest mode, $\gamma = 2\sqrt\mu$, with rate $\sqrt\mu$. Gradient flow decays at $\mu$ in its slowest direction. With $L = 1$ and $\mu = 1/\kappa$, the rates are $1/\sqrt\kappa$ versus $1/\kappa$. (The discrete method needs a step of about $1/\sqrt L$ in this time, which is where $L$ comes back.)

**MA.8** From the definition, $\mathbf v_k = \mathbf x_{k-1} + \frac1{\theta_k}(\mathbf x_k - \mathbf x_{k-1})$. Then $\mathbf y_{k+1} = (1 - \theta_{k+1})\mathbf x_k + \theta_{k+1}\mathbf v_k = \mathbf x_k + \theta_{k+1}(\mathbf v_k - \mathbf x_k)$. And $\mathbf v_k - \mathbf x_k = (\frac1{\theta_k} - 1)(\mathbf x_k - \mathbf x_{k-1})$. So the momentum coefficient is $\theta_{k+1}(\frac1{\theta_k} - 1) = \frac2{k + 2}\cdot\frac{k - 1}2 = \frac{k - 1}{k + 2}$.

**MA.9** $\mathbf v_k = (1 - \beta_2)\sum_{j\le k}\beta_2^{k-j}\mathbf g_j^2$, whose mean is $(1 - \beta_2)\frac{1 - \beta_2^k}{1 - \beta_2}\mathbb E\mathbf g^2$. For $\beta_2 = 0.95$, the fractions are $0.05$, $0.40$ and $0.994$. For $\beta_2 = 0.999$, they are $0.001$, $0.010$ and $0.095$. The long memory needs the correction for thousands of steps, while the short one barely needs it after 100.

**MA.10** $\mathbf g^\top\mathbf d \le \max_i\lvert g_i\rvert\cdot\lVert\mathbf d\rVert_1$, with equality at $\mathbf d = \operatorname{sign}(g_i)\mathbf e_i$ for a maximising $i$. This is greedy coordinate descent (the Gauss–Southwell rule). In general the maximum of $\mathbf g^\top\mathbf d$ over $\lVert\mathbf d\rVert \le 1$ is the dual norm $\lVert\mathbf g\rVert_*$. The $\ell_\infty$ step gains $\lVert\mathbf g\rVert_1$ to first order, and the $\ell_1$ step gains $\lVert\mathbf g\rVert_\infty$. The spectral norm pairs with the nuclear norm $\sum\sigma_i$, which is the gain of Muon's step.

**MA.11** For a cosine schedule the average learning rate is $\eta_0/2$, so $\sum\eta_t \approx \eta_0T/2 = 15$. The decay factor is $e^{-0.1\cdot15} = e^{-1.5} = 0.22$. Doubling $\eta_0$ or doubling $T$ squares it, to $0.05$. That is why weight decay must be retuned when the learning rate or the training length changes. Some groups fix $\lambda\eta_0T$ instead.

**MA.12** Sign descent moves $-\eta$ on the $C$ step and $+\eta$ on each $-1$ step, so a cycle (with roughly constant $\eta$ over it) nets $+\eta$. The iterate drifts to $+1$ whatever $C$ is. SGD moves $-\eta C + 2\eta$ per cycle, negative when $C > 2$, so it heads to $-1$. Normalising each gradient discards exactly the information, the size of the rare large gradient, that decides the answer. Adam with $\beta_2$ near 1 remembers the large gradient in $v$ for longer, which is why practical settings rarely see this failure.

**MA.13** $p(1) = 0.701$ and $p'(0) = a = 3.4445$. The positive fixed points solve $c s^4 + b s^2 + (a - 1) = 0$: $s = 0.868$ and $s = 1.264$. The iterates are:

```
s = 0.001: 0.003, 0.012, 0.041, 0.140, 0.471
s = 0.01:  0.034, 0.118, 0.400, 1.093, 0.699
s = 0.1:   0.340, 0.992, 0.707, 1.107, 0.712
s = 1:     0.701, 1.114, 0.721, 1.090, 0.696
```

Small singular values grow by a factor of about 3.4 per step, against 1.5 for the cubic, so five steps lift a value of $0.01$ into range, where the cubic would need about a dozen. The price is that values don't converge to 1: they bounce in roughly $[0.7, 1.2]$. For an optimiser update, "about orthogonal, cheaply" is what matters, so the designers chose speed.

**MA.14** One implementation gives:

```
axes aligned: GD 173, heavy ball 40, Nesterov 47, Adam 99
turned 30°:   GD 173, heavy ball 40, Nesterov 38, Adam 323
```

The three rotation-invariant methods change only through how the fixed start point projects onto the new eigenvectors, which moves Nesterov a little. Adam is three times slower once the valley is off the axes.
