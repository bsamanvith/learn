# Exercises — Markov chain Monte Carlo

🟢 warm-up · 🟡 core · 🔴 stretch · 🟣 proof · 🔁 callback · 💻 simulate. Solutions at the bottom.

---

### MC.1 🟢 Accept or reject?
Target $\tilde\pi(x) = e^{-x^2/2}(1 + \sin^2 3x)$, symmetric random-walk proposal. The chain is at $x = 0$ and proposes $y = 1$. Compute $\alpha$.

### MC.2 🟢 Which $Z$?
Explain why multiplying $\tilde\pi$ by any positive constant leaves every MH run (with the same random numbers) unchanged.

### MC.3 🟢 Effective sample size
A chain of 20,000 draws has lag-$k$ autocorrelations $\rho_k = 0.8^k$. Find $\tau$, $n_{\text{eff}}$ and the Monte Carlo standard error of the mean if $\operatorname{Var}_\pi f = 4$.

### MC.4 🟡 A two-state chain
Target $\pi = (\tfrac14, \tfrac34)$ on $\{a, b\}$; always propose the other state. Write the MH transition matrix, its eigenvalues, and $\tau$ for $f = \mathbf 1\{b\}$.

### MC.5 🟡 Independence sampler
With a proposal $q(y \mid x) = g(y)$ that ignores $x$, show that $\alpha(x, y) = \min(1, w(y)/w(x))$ with $w = \pi/g$. What goes wrong if $g$ has lighter tails than $\pi$?

### MC.6 🟡 Gibbs for a Bayesian normal model
Data $y_1, \dots, y_n \sim N(\mu, 1/\lambda)$, prior $\mu \sim N(0, 100)$ and $\lambda \sim \text{Gamma}(1, 1)$ independently. Derive both full conditionals $\mu \mid \lambda, y$ and $\lambda \mid \mu, y$.

### MC.7 🟡 Positive parameters
You sample $\sigma > 0$ by random-walk Metropolis on $u = \log\sigma$. What target density in $u$ must you use? What happens if you forget the Jacobian?

### MC.8 🟡 Reading $\hat R$
Four chains of length 1,000 have means $0.1, 0.0, -0.1, 2.0$ and within-chain variances all about 1. Compute $W$, $B/n$, $\hat V$ and $\hat R$. What do you conclude?

### MC.9 🟣 Stationarity without reversibility
Show that the deterministic-scan Gibbs sampler (update $x_1$, then $x_2$) preserves $\pi$ but is not in general reversible.

### MC.10 🟣 The Barker rule
Show that the acceptance rule $\alpha_B(x, y) = \frac{\pi(y)q(x\mid y)}{\pi(y)q(x\mid y) + \pi(x)q(y\mid x)}$ also satisfies detailed balance. Show that $\alpha_B \le \alpha_{\text{MH}}$, and explain (Peskun ordering) why MH is preferred.

### MC.11 🟣 Leapfrog preserves volume
Write one leapfrog step as the composition of three maps $(x, p) \mapsto (x, p + \tfrac\varepsilon2\nabla\log\pi(x))$, $(x, p) \mapsto (x + \varepsilon p, p)$, and the first again. Show each has Jacobian determinant 1, and that the composition followed by $p \mapsto -p$ is an involution.

### MC.12 🔴 The cost of a random walk in $d$ dimensions
For $\pi = N(0, I_d)$ and proposal $y = x + \frac{\ell}{\sqrt d}\varepsilon$, show that for $x \sim \pi$ the log acceptance ratio $\frac12(\|x\|^2 - \|y\|^2)$ converges in distribution to $N(-\ell^2/2, \ell^2)$ as $d \to \infty$. Deduce the limiting acceptance rate $2\Phi(-\ell/2)$, and evaluate it at $\ell = 2.38$.

### MC.13 🔴 Langevin's stationary law in one dimension
For $dX = \frac12(\log\pi)'(X)\,dt + dW$, the Fokker–Planck equation is $\partial_t p = -\partial_x(\tfrac12p(\log\pi)') + \tfrac12\partial_x^2p$. Verify that $p = \pi$ is stationary, and show that $\frac{d}{dt}\mathrm{KL}(p_t\Vert\pi) \le 0$.

### MC.14 🔁 MCMC is Monte Carlo with a correlated sample
The <a href="/math/probability/limit-theorems/">CLT</a> for i.i.d. draws gives error $\sigma/\sqrt n$. Explain, via $\operatorname{Var}(\frac1n\sum f(X_t))$ for a stationary sequence, why the Markov chain version has $\sigma^2\tau/n$, and why $\tau$ can be less than 1.

### MC.15 💻 Sample a banana
Write random-walk Metropolis, MALA and HMC for $\log\pi(x, y) = -\frac{x^2}{4.5} - \frac{(y - 0.25x^2 + 1.5)^2}{0.5}$. For each, tune the step size, run 20,000 iterations and report acceptance, ESS of $x$ and $y$, and ESS per gradient evaluation. Check $\mathbb E y = -0.9375$.

---

## Solutions

<details><summary>MC.1</summary>

$\tilde\pi(0) = 1$ and $\tilde\pi(1) = e^{-1/2}(1 + \sin^2 3) = 0.6065 \times 1.0199 = 0.6186$, so $\alpha = 0.619$.

</details>

<details><summary>MC.2</summary>

$\alpha$ depends on $\tilde\pi$ only through $\tilde\pi(y)/\tilde\pi(x)$, in which the constant cancels. The proposals don't involve $\pi$ at all.

</details>

<details><summary>MC.3</summary>

$\tau = 1 + 2\sum_{k\ge1}0.8^k = 1 + 2 \cdot 4 = 9$, $n_{\text{eff}} = 20000/9 \approx 2{,}222$, standard error $\sqrt{4/2222} = 0.042$ (against $0.014$ if the draws were independent).

</details>

<details><summary>MC.4</summary>

From $a$, the move to $b$ is uphill: always accepted. From $b$, accept with probability $\frac{1/4}{3/4} = \frac13$. So $P = \begin{pmatrix}0 & 1\\ \tfrac13 & \tfrac23\end{pmatrix}$, eigenvalues $1$ and $-\tfrac13$. For a two-state chain $\rho_k = \lambda_2^k = (-\tfrac13)^k$, so $\tau = 1 + 2\sum_k(-\tfrac13)^k = 1 + 2(-\tfrac14) = \tfrac12$: anti-correlation makes the chain *better* than independent sampling.

</details>

<details><summary>MC.5</summary>

$\frac{\pi(y)g(x)}{\pi(x)g(y)} = \frac{w(y)}{w(x)}$. If $g$ has lighter tails, $w$ is unbounded; once the chain reaches a point with huge $w(x)$ it is almost never left, and the chain sticks for very long, random stretches. The sampler is then not geometrically ergodic and error bars are unreliable.

</details>

<details><summary>MC.6</summary>

$\mu \mid \lambda, y \sim N\Big(\frac{\lambda\sum y_i}{n\lambda + 0.01}, \frac{1}{n\lambda + 0.01}\Big)$ (Gaussian conditioning; precisions add). $\lambda \mid \mu, y \sim \text{Gamma}\big(1 + \frac n2,\ 1 + \frac12\sum(y_i - \mu)^2\big)$ (shape, rate), by collecting powers of $\lambda$ and $e^{-\lambda(\cdot)}$.

</details>

<details><summary>MC.7</summary>

By the change of variables, $\pi_U(u) = \pi_\sigma(e^u)\,e^u$. Forgetting the factor $e^u$ samples from a law proportional to $\pi_\sigma(\sigma)/\sigma$ in $\sigma$, biased towards small $\sigma$.

</details>

<details><summary>MC.8</summary>

$W = 1$. The grand mean is $0.5$, and the variance of the four chain means is $\frac13\sum(\bar x_j - 0.5)^2 = \frac13(0.16 + 0.25 + 0.36 + 2.25) = 1.007$, so $B/n = 1.007$. $\hat V = 0.999 \times 1 + 1.007 = 2.006$, $\hat R = \sqrt{2.006} = 1.42$. One chain is somewhere else (a second mode, or a starting transient): don't use these samples.

</details>

<details><summary>MC.9</summary>

Each conditional update preserves $\pi$ (it's an MH move with $\alpha = 1$), so their composition does. The composition $P = P_1P_2$ is reversible only if $P_1P_2 = P_2P_1$ in the appropriate sense; for a correlated Gaussian, running "update $x_1$ then $x_2$" backwards in time looks like "update $x_2$ then $x_1$", which has a different joint law of $(X_t, X_{t+1})$.

</details>

<details><summary>MC.10</summary>

$\pi(x)q(y\mid x)\alpha_B(x, y) = \frac{AB}{A + B}$ with $A = \pi(x)q(y\mid x)$ and $B = \pi(y)q(x\mid y)$, symmetric in $x, y$. With $r = B/A$, $\alpha_B = \frac{r}{1 + r} \le \min(1, r) = \alpha_{\text{MH}}$. Peskun (1973): among reversible kernels with the same proposal, larger off-diagonal transition probabilities give smaller asymptotic variance for every $f$, so MH dominates Barker.

</details>

<details><summary>MC.11</summary>

The first map has Jacobian $\begin{pmatrix}I & 0\\ \tfrac\varepsilon2\nabla^2\log\pi & I\end{pmatrix}$, the second $\begin{pmatrix}I & \varepsilon I\\ 0 & I\end{pmatrix}$: block triangular with identity blocks, determinant 1. Each map $S$ satisfies $F S F = S^{-1}$ with $F(x, p) = (x, -p)$ (negating the momentum undoes a kick or a drift run backwards), so for the palindromic composition $\Phi = S_1S_2S_1$, $F\Phi F = \Phi^{-1}$, i.e. $(F\Phi)^2 = I$.

</details>

<details><summary>MC.12</summary>

$\|y\|^2 - \|x\|^2 = \frac{2\ell}{\sqrt d}x\cdot\varepsilon + \frac{\ell^2}{d}\|\varepsilon\|^2$. By the LLN $\frac1d\|\varepsilon\|^2 \to 1$, and $\frac{1}{\sqrt d}x\cdot\varepsilon \sim N(0, \|x\|^2/d) \to N(0, 1)$. So the log ratio tends to $N(-\ell^2/2, \ell^2)$. For $Z \sim N(-\ell^2/2, \ell^2)$, $\mathbb E\min(1, e^Z) = 2\Phi(-\ell/2)$ (a standard lognormal computation). At $\ell = 2.38$: $2\Phi(-1.19) = 0.234$.

</details>

<details><summary>MC.13</summary>

Write the flux $J = \frac12p(\log\pi)' - \frac12p' = -\frac12p\,(\log(p/\pi))'$. At $p = \pi$, $J = 0$, so $\partial_tp = -J' = 0$. Then $\frac{d}{dt}\int p\log\frac p\pi = \int\partial_tp\,\log\frac p\pi = -\int J'\log\frac p\pi = \int J(\log\frac p\pi)' = -\frac12\int p\,\big((\log\tfrac p\pi)'\big)^2 \le 0$ (integrating by parts, boundary terms vanishing).

</details>

<details><summary>MC.14</summary>

$\operatorname{Var}(\frac1n\sum_tf(X_t)) = \frac{\sigma^2}{n^2}\sum_{s,t}\rho_{|s-t|} = \frac{\sigma^2}{n}\big(1 + 2\sum_{k=1}^{n-1}(1 - \tfrac kn)\rho_k\big) \approx \frac{\sigma^2\tau}{n}$. If some $\rho_k < 0$ (as in MC.4), $\tau < 1$ and the chain beats independent sampling (antithetic behaviour).

</details>

<details><summary>MC.15</summary>

One run (seeded) gave: random walk with step 1.0, acceptance 0.41, ESS of $(x, y)$ about $(530, 680)$ from 19,000 kept draws; MALA with step 0.5, acceptance 0.85, ESS about $(320, 640)$; HMC with step 0.1 and 15 leapfrog steps, acceptance 0.997, ESS about $(3200, 4100)$. Per gradient (or density) evaluation, though, the ranking flips: about 0.034 effective draws per evaluation for the random walk, 0.032 for MALA and 0.014 for HMC. In two dimensions a well-tuned random walk is hard to beat; gradients pay off as the dimension grows (the text's 100-D comparison). All three estimate $\mathbb E y$ within a few standard errors of $-0.9375$ (here $-0.93$, $-1.03$, $-0.92$; MALA's larger miss reflects its smaller ESS for $y$ in this run).

</details>
