# Exercises: stochastic differential equations and Itô calculus

🟢 warm-up · 🟡 core · 🔴 stretch · 🟣 proof · 🔁 callback · 💻 code. Solutions at the bottom.

---

### SDE.1 🟢 Brownian moments
Compute $\operatorname{Cov}(W_s, W_t)$ for $s < t$ (write $W_t = W_s + (W_t - W_s)$), and $\mathbb E[(W_t - W_s)W_s]$. Then compute $\mathbb E[(\Delta W)^2]$ and $\operatorname{Var}[(\Delta W)^2]$ for an increment over time $h$.

### SDE.2 🟢 Itô's lemma drills
Compute $d(W_t^3)$, $d(e^{W_t})$ and $d(tW_t)$. Which of the three has no $\frac12\varphi''$ correction, and why?

### SDE.3 🟢 Two Euler–Maruyama steps by hand
For $dX = -X\,dt + dW$, $X_0 = 2$, $h = 0.1$, take the two standard normal draws $\xi_1 = 0.5$, $\xi_2 = -1$. Compute $X_1$ and $X_2$. How big is the noise term compared with the drift term in each step?

### SDE.4 🟡 Moments from Itô's lemma
Apply Itô's lemma to $W_t^4$ and take expectations to get $\mathbb E W_t^4 = 3t^2$. Repeat with $W_t^6$. What general recursion for $\mathbb E W_t^{2k}$ do you get?

### SDE.5 🟡 The exponential martingale
Let $Z_t = \exp(\sigma W_t - \frac12\sigma^2t)$. Show $dZ = \sigma Z\,dW$, deduce $\mathbb E Z_t = 1$, and hence $\mathbb E e^{\sigma W_t} = e^{\sigma^2t/2}$. Check the last formula against the Gaussian moment-generating function.

### SDE.6 🟡 OU covariance
For $dX = -\theta X\,dt + \sigma\,dW$ with fixed $X_0$ and $s < t$, show $\operatorname{Cov}(X_s, X_t) = \frac{\sigma^2}{2\theta}e^{-\theta(t - s)}(1 - e^{-2\theta s})$. In the stationary regime, what is the correlation between $X_s$ and $X_t$, and how long until it drops to $1/e$?

### SDE.7 🟡 Mean versus typical for GBM
For $dS = \mu S\,dt + \sigma S\,dW$, $S_0 = 1$, with $\mu = 0.1$ and $\sigma = 0.4$: what is $\mathbb P(S_1 < 1)$? Now take $\mu = 0.05$, $\sigma = 0.4$. Show that $\mathbb E S_T \to \infty$ while $S_T \to 0$ almost surely as $T \to \infty$. (Use $W_T/T \to 0$.)

### SDE.8 🔁 DDPM is Euler–Maruyama
DDPM's forward step is $x_k = \sqrt{1 - \beta_k}\,x_{k-1} + \sqrt{\beta_k}\,\varepsilon_k$. With $\beta_k = \beta(t_k)h$ for small $h$, show this is, to first order in $h$, an Euler–Maruyama step of $dX = -\frac12\beta(t)X\,dt + \sqrt{\beta(t)}\,dW$. Show that $\bar\alpha_N = \prod_k(1 - \beta_k) \approx \exp(-\int_0^T\beta)$, and connect to the variance-preserving SDE in the text and [score-based diffusion](/ml/generative/score-and-guidance/).

### SDE.9 🟣 Higher variations vanish
Prove that $\sum_i\lvert\Delta W_i\rvert^3 \to 0$ in $L^1$ as the mesh goes to 0, and that the quadratic variation of a $C^1$ function $w$ on $[0, T]$ is 0. Explain how these two facts justify dropping the third-order Taylor terms, and the $(dt)^2$ terms, in Itô's lemma.

### SDE.10 🟣 The product rule
Let $dX = f\,dt + g\,dW$ and $dY = k\,dt + \ell\,dW$ (the same $W$). Using Itô's lemma for $\varphi(x) = x^2$ on $X + Y$ and $X - Y$, prove $d(XY) = X\,dY + Y\,dX + g\ell\,dt$. Use it to recompute $d(tW_t)$ and $d(W_t^2)$.

### SDE.11 🟣 $W_t^2 - t$ is a martingale
Prove directly, without Itô calculus, that $\mathbb E[W_t^2 - t \mid \mathcal F_s] = W_s^2 - s$ for $s < t$. Then prove that $W_t^3 - 3tW_t$ is a martingale too, either directly or with Itô's lemma.

### SDE.12 🔴 Stratonovich
(a) Show that the midpoint sums $\sum\frac12(W_{t_i} + W_{t_{i+1}})\Delta W_i$ equal $\frac12W_T^2$ exactly. (b) For $dX = g(X)\circ dW$, the Itô form is $dX = \frac12g(X)g'(X)\,dt + g(X)\,dW$. Use this to solve the Stratonovich SDE $dX = \sigma X\circ dW$, and compare with GBM. Which one has $\mathbb E X_t = X_0$?

### SDE.13 🔴 Langevin dynamics samples $e^{-U}$
For $dX = -U'(X)\,dt + \sqrt2\,dW$, the generator is $\mathcal L\varphi = -U'\varphi' + \varphi''$, so $\frac{d}{dt}\mathbb E\varphi(X_t) = \mathbb E[\mathcal L\varphi(X_t)]$ by Itô's lemma. Show by integration by parts that $\int\mathcal L\varphi\,e^{-U}dx = 0$ for every smooth compactly supported $\varphi$, so $\pi \propto e^{-U}$ is stationary. Check it for $U = x^2/2$, where the SDE is OU.

### SDE.14 💻 Milstein versus Euler–Maruyama
For GBM with $\mu = 0.1$, $\sigma = 0.4$, $T = 1$, implement Euler–Maruyama and Milstein, $X_{k+1} = X_k + \mu X_kh + \sigma X_k\Delta W_k + \frac12\sigma^2X_k(\Delta W_k^2 - h)$. On 20,000 paths, compare each with the exact solution on the same Brownian path at $h = \frac1{16}, \frac1{64}, \frac1{256}, \frac1{1024}$, and estimate both strong orders from the slopes.

---

## Solutions

**SDE.1** $\operatorname{Cov}(W_s, W_t) = \mathbb E[W_s^2] + \mathbb E[W_s(W_t - W_s)] = s + 0 = \min(s, t)$, and the second expectation is 0 by independence. $\mathbb E(\Delta W)^2 = h$, and $\operatorname{Var}(\Delta W)^2 = 3h^2 - h^2 = 2h^2$.

**SDE.2** $d(W^3) = 3W^2dW + 3W\,dt$. $d(e^W) = e^WdW + \frac12e^W\,dt$. $d(tW) = W\,dt + t\,dW$, with no correction because $\varphi(x, t) = tx$ is linear in $x$, so $\partial_x^2\varphi = 0$.

**SDE.3** $\sqrt h = 0.3162$. $X_1 = 2 - 0.2 + 0.3162\cdot0.5 = 1.9581$. $X_2 = 1.9581 - 0.1958 - 0.3162 = 1.4461$. The drift terms are about $0.2$ per step and the noise terms $0.16$ and $0.32$: with $h = 0.1$ the noise is already as large as the drift, and as $h \to 0$ it dominates more and more, like $\sqrt h$ against $h$.

**SDE.4** $d(W^4) = 4W^3dW + 6W^2dt$. The $dW$ integral has mean 0, so $\mathbb E W_t^4 = 6\int_0^ts\,ds = 3t^2$. Similarly $d(W^6) = 6W^5dW + 15W^4dt$ gives $\mathbb E W_t^6 = 15\int_0^t3s^2ds = 15t^3$. In general $\mathbb E W_t^{2k} = \binom{2k}{2}\int_0^t\mathbb E W_s^{2k-2}ds$, which gives $(2k - 1)!!\,t^k$.

**SDE.5** With $\varphi(x, t) = e^{\sigma x - \sigma^2t/2}$: $\partial_t\varphi = -\frac12\sigma^2\varphi$, $\partial_x\varphi = \sigma\varphi$, $\partial_x^2\varphi = \sigma^2\varphi$. So $dZ = (-\frac12\sigma^2Z + \frac12\sigma^2Z)dt + \sigma Z\,dW = \sigma Z\,dW$. An Itô integral has mean zero, so $\mathbb E Z_t = Z_0 = 1$, that is $\mathbb E e^{\sigma W_t} = e^{\sigma^2t/2}$. This is the MGF of $\mathcal N(0, t)$ at $\sigma$. (Strictly, $\mathbb E Z_t = 1$ needs $\mathbb E\int Z^2 < \infty$, which holds here.)

**SDE.6** $X_t = e^{-\theta t}x_0 + \sigma\int_0^te^{-\theta(t-u)}dW_u$. Split the integral for $X_t$ at $s$: the part on $[s, t]$ is independent of $X_s$. So $\operatorname{Cov}(X_s, X_t) = \sigma^2\int_0^se^{-\theta(s-u)}e^{-\theta(t-u)}du = \sigma^2e^{-\theta(t+s)}\frac{e^{2\theta s} - 1}{2\theta}$, which is the formula. (This uses the polarised isometry $\mathbb E[\int H\,dW\int K\,dW] = \int HK$.) As $s \to \infty$ the covariance tends to $\frac{\sigma^2}{2\theta}e^{-\theta(t-s)}$, so the stationary correlation is $e^{-\theta\lvert t - s\rvert}$ and drops to $1/e$ after time $1/\theta$.

**SDE.7** $\log S_1 \sim \mathcal N(\mu - \frac12\sigma^2, \sigma^2) = \mathcal N(0.02, 0.16)$, so $\mathbb P(S_1 < 1) = \Phi(-0.02/0.4) = \Phi(-0.05) = 0.480$. With $\mu = 0.05$, $\mathbb E S_T = e^{0.05T} \to \infty$. But $\log S_T = T(-0.03 + 0.4W_T/T)$, and $W_T/T \to 0$ almost surely, so $\log S_T \to -\infty$. The mean is carried by an ever-rarer set of huge paths.

**SDE.8** $\sqrt{1 - \beta_k} = 1 - \frac12\beta_k + O(\beta_k^2) = 1 - \frac12\beta(t_k)h + O(h^2)$, so $x_k = x_{k-1} - \frac12\beta(t_k)x_{k-1}h + \sqrt{\beta(t_k)}\sqrt h\,\varepsilon_k + O(h^2)$. That is an Euler–Maruyama step with $\Delta W = \sqrt h\,\varepsilon$. Next, $\log\bar\alpha_N = \sum\log(1 - \beta_k) = -\sum\beta(t_k)h + O(h) \to -\int_0^T\beta$. So $x_N \mid x_0 \sim \mathcal N(\sqrt{\bar\alpha}x_0, 1 - \bar\alpha)$ in both pictures.

**SDE.9** $\mathbb E\lvert\Delta W_i\rvert^3 = c\,\Delta t_i^{3/2}$ with $c = 2\sqrt{2/\pi}$. So $\mathbb E\sum\lvert\Delta W_i\rvert^3 = c\sum\Delta t_i^{3/2} \le c\lvert\Pi\rvert^{1/2}T \to 0$. For $C^1$ $w$, the mean value theorem gives $\lvert\Delta w_i\rvert \le M\Delta t_i$ with $M = \max\lvert w'\rvert$, so $\sum(\Delta w_i)^2 \le M^2\lvert\Pi\rvert T \to 0$. In Itô's lemma, the third-order Taylor remainder is bounded by $C\sum\lvert\Delta X_i\rvert^3$, and $\Delta X_i$ is $O(\Delta t)$ plus $g\Delta W_i$, so it goes to 0 by the first fact. The $(dt)^2$ and $dt\,dW$ terms are quadratic variations of the $C^1$ (and the cross) parts, and they vanish by the second.

**SDE.10** $d(X + Y)^2 = 2(X + Y)(dX + dY) + (g + \ell)^2dt$, and $d(X - Y)^2 = 2(X - Y)(dX - dY) + (g - \ell)^2dt$. Subtract and divide by 4: $d(XY) = X\,dY + Y\,dX + g\ell\,dt$. With $X = t$ ($g = 0$) and $Y = W$, this gives $d(tW) = t\,dW + W\,dt$. With $X = Y = W$, it gives $d(W^2) = 2W\,dW + dt$.

**SDE.11** Write $W_t = W_s + D$ with $D \sim \mathcal N(0, t - s)$ independent of $\mathcal F_s$. Then $\mathbb E[W_t^2 \mid \mathcal F_s] = W_s^2 + 2W_s\mathbb E D + \mathbb E D^2 = W_s^2 + t - s$; subtract $t$. For the cubic, $\varphi = x^3 - 3tx$ has $\partial_t\varphi + \frac12\partial_x^2\varphi = -3x + 3x = 0$. So $d\varphi = (3W^2 - 3t)\,dW$ has no drift and is a martingale. (Directly: $\mathbb E[(W_s + D)^3 \mid \mathcal F_s] = W_s^3 + 3W_s(t - s)$, and $\mathbb E[3tW_t \mid \mathcal F_s] = 3tW_s$.)

**SDE.12** (a) $\frac12(a + b)(b - a) = \frac12(b^2 - a^2)$, and the sum telescopes to $\frac12(W_T^2 - W_0^2)$. (b) With $g = \sigma x$, $\frac12gg' = \frac12\sigma^2x$, so the Itô form is $dX = \frac12\sigma^2X\,dt + \sigma X\,dW$. That is GBM with $\mu = \frac12\sigma^2$, so $X_t = X_0e^{\sigma W_t}$: exactly the ordinary-calculus answer, as Stratonovich promises. Its mean is $X_0e^{\sigma^2t/2}$. The Itô SDE $dX = \sigma X\,dW$ is the one with constant mean, $X_t = X_0e^{\sigma W_t - \sigma^2t/2}$ (SDE.5).

**SDE.13** $\int(-U'\varphi' + \varphi'')e^{-U}dx$. Integrate the second term by parts: $\int\varphi''e^{-U} = -\int\varphi'(e^{-U})' = \int\varphi'U'e^{-U}$, with no boundary terms because $\varphi$ has compact support. It cancels the first term. So if $X_0 \sim \pi$, then $\frac{d}{dt}\mathbb E\varphi(X_t) = 0$ for all $\varphi$ at $t = 0$, and $\pi$ is stationary. (To make this airtight you need the Fokker–Planck equation, $\partial_tp = \mathcal L^*p$, and $\mathcal L^*\pi = 0$ is what was shown.) For $U = x^2/2$ the SDE is $dX = -X\,dt + \sqrt2\,dW$, OU with $\sigma^2/2\theta = 1$, and its stationary law is $\mathcal N(0, 1) \propto e^{-x^2/2}$. They agree.

**SDE.14** One run (seed 0, the exact solution and both schemes driven by the same increments, summed from a fine grid of $2^{12}$ steps):

```
h=1/16:   EM 0.02451  Milstein 0.002494
h=1/64:   EM 0.01245  Milstein 0.000653
h=1/256:  EM 0.00627  Milstein 0.000166
h=1/1024: EM 0.00314  Milstein 0.000042
```

Each 4× smaller step halves Euler–Maruyama's error (slope ½) and quarters Milstein's (slope 1). The Milstein correction $\frac12\sigma^2X(\Delta W^2 - h)$ is exactly the term that Euler–Maruyama's frozen $g$ misses.
