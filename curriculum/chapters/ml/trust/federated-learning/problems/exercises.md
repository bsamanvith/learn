# Exercises — Federated learning

🟢 warm-up · 🟡 core · 🔴 stretch · 🟣 proof · 🔁 callback · 💻 code. Solutions at the bottom.

---

### 1 🟢 One local step is gradient descent
Show that FedAvg with full participation, weights $p_k = n_k/n$ and one full-batch local step ($K = 1$) is exactly gradient descent on $F = \sum_k p_kF_k$.

### 2 🟢 The communication bill
A model has $10^7$ parameters. How many bytes does one float32 upload cost? Over 1000 rounds? How much does QSGD with $s = 1$ save (about 2 bits per coordinate plus the norm)? And top-$k$ with $k = 1\%$ of the coordinates, sending a 32-bit value and a 24-bit index for each?

### 3 🟢 Masks cancel
Three clients hold $x_1, x_2, x_3$ and share masks $m_{12}, m_{13}, m_{23}$. Write down each client's upload and check that the sum is $x_1 + x_2 + x_3$. What does the server learn if client 3 drops out after the others have uploaded, and why does the real protocol secret-share the mask seeds?

### 4 🟡 Drift by hand
Two clients have $f_1(w) = \tfrac12 w^2$ and $f_2(w) = \tfrac92(w - 1)^2$, with equal weights and step $\eta = 0.1$. Compute the true minimiser, and FedAvg's fixed point for $K = 1$, $K = 2$ and $K \to \infty$.

### 5 🟡 No drift without different curvature
Using the rigour section's formula, show that if every client has the same Hessian $A_k = A$, FedAvg converges to the true minimiser for every $K$. What does this say about where drift comes from?

### 6 🟡 FedProx's fixed point
Each FedProx client minimises $f_k(v) + \frac\mu2\|v - w\|^2$ exactly, with $f_k$ quadratic as in the rigour section and all $A_k$ commuting. Find the fixed point of the averaged map. What happens as $\mu \to 0$ and as $\mu \to \infty$? Evaluate it for exercise 4's clients with $\mu = 1$ and $\mu = 10$.

### 7 🟣 QSGD is unbiased with bounded variance
Prove $\mathbb E\,\mathcal Q_s(v) = v$ and $\mathbb E\|\mathcal Q_s(v) - v\|^2 \le \min(d/s^2, \sqrt d/s)\,\|v\|^2$.

### 8 🟣 Error feedback keeps the error bounded
Call $\mathcal C$ $\delta$-contractive if $\|\mathcal C(u) - u\|^2 \le (1 - \delta)\|u\|^2$ for all $u$. (a) Show that top-$k$ is $(k/d)$-contractive. (b) Show that with error feedback and $\|\eta g_t\| \le G$, $\|e_t\| \le \frac{\sqrt{1-\delta}}{1 - \sqrt{1-\delta}}\,G$ for all $t$. (c) Explain why this, with the virtual sequence, gives convergence.

### 9 🟣 SCAFFOLD on quadratics
With exact control variates computed at the round's start $x$, derive $x_{t+1} = x_t - \bigl(\sum_kp_kA_k^{-1}(I - R_k)\bigr)\nabla F(x_t)$ and conclude that the only fixed point is $w^\star$.

### 10 🔁 User-level privacy
DP-FedAvg clips every client update to norm $S$ and adds $\mathcal N(0, \sigma^2S^2I)$ to the sum, over $T$ rounds with all clients participating. Using Gaussian differential privacy (each round is $\mu$-GDP with $\mu = 1/\sigma$; $T$ rounds compose to $\sqrt T\mu$), find the privacy for $T = 100$, $\sigma = 10$ and $\delta = 10^{-5}$. What $\sigma$ halves $\mu$, and what $\varepsilon$ does that give?

### 11 🟡 Two examples in the batch
A client computes the gradient of a linear layer averaged over two examples $x_1, x_2$. Show that dividing row $i$ of $\nabla_W$ by entry $i$ of $\nabla_b$ gives a point on the line through $x_1$ and $x_2$. How could an attacker recover both points?

### 12 🟡 The median resists
Each of $M$ clients sends a scalar update; $f < M/2$ of them are Byzantine. Show that the median of all $M$ values lies between the smallest and largest honest value. Is this true for the mean?

### 13 💻 Reproduce the drift table
Implement FedAvg and SCAFFOLD on the three scalar clients of the text ($a = (1, 4, 0.5)$, $c = (-1, 2, 3)$, $\eta = 0.2$). Reproduce the fixed points for $K = 1, 2, 5, 20, 100$, then repeat with $\eta = 0.05$. How does the drift depend on $\eta$ for fixed $K$, and on $K$ for fixed $K\eta$?

### 14 💻 Why top-k stalls
Rerun experiment 3 from the chapter's code without error feedback for 20 000 rounds. Over the last few thousand rounds, measure the norm of the global gradient $G = \sum_mg_m$, the norm of the step actually taken $p = \sum_m\operatorname{top}_k(g_m)$, and the component of $p$ along $G$, $p^\top G/\|G\|^2$. Explain what you see, and why error feedback cannot get stuck this way.

---

## Solutions

<details><summary>1</summary>

Client $k$ returns $v_k = w_t - \eta\nabla F_k(w_t)$. The server computes $\sum_kp_kv_k = w_t - \eta\sum_kp_k\nabla F_k(w_t) = w_t - \eta\nabla F(w_t)$, since $\sum_kp_k = 1$ and the gradient is linear. That is one gradient-descent step on $F$.
</details>

<details><summary>2</summary>

$10^7 \times 4$ bytes $= 40$ MB per upload, so 40 GB over 1000 rounds if the client takes part in every round. QSGD with $s = 1$: about $2\times10^7$ bits $= 2.5$ MB per upload, 16 times less. Top-1%: $10^5 \times 56$ bits $= 700$ KB, about 57 times less.
</details>

<details><summary>3</summary>

$y_1 = x_1 + m_{12} + m_{13}$, $y_2 = x_2 - m_{12} + m_{23}$, $y_3 = x_3 - m_{13} - m_{23}$. Every mask appears once with $+$ and once with $-$, so $y_1 + y_2 + y_3 = x_1 + x_2 + x_3$.

If client 3 drops out, the server has $y_1 + y_2 = x_1 + x_2 + m_{13} + m_{23}$, which is useless because the masks shared with client 3 don't cancel. In the real protocol each client secret-shares its mask seeds among the others (Shamir $t$-of-$n$), so the survivors can reconstruct the dropped client's seeds and remove $m_{13}$ and $m_{23}$. The protocol makes sure the server can never obtain both a client's mask seeds and its self-mask, so dropouts never expose an individual update.
</details>

<details><summary>4</summary>

True minimiser: $(1\cdot 0 + 9\cdot 1)/(1 + 9) = 0.9$. Here $R_1 = 0.9^K$, $R_2 = (1 - 0.9)^K = 0.1^K$, and $\bar w_K = \frac{(1 - R_1)\cdot 0 + (1 - R_2)\cdot 1}{(1 - R_1) + (1 - R_2)}$.

- $K = 1$: $\frac{0.9}{0.1 + 0.9} = 0.9$, correct.
- $K = 2$: $1 - R_1 = 0.19$, $1 - R_2 = 0.99$, so $\bar w = 0.99/1.18 = 0.839$.
- $K \to \infty$: both weights tend to 1, so $\bar w = 0.5$, the plain average of the optima $0$ and $1$.
</details>

<details><summary>5</summary>

If $A_k = A$ for all $k$, then $R_k = R = (I - \eta A)^K$ for all $k$ and
$\bar w_K = (I - R)^{-1}\sum_kp_k(I - R)c_k = \sum_kp_kc_k$. The true minimiser is $(\sum_kp_kA)^{-1}\sum_kp_kAc_k = \sum_kp_kc_k$ too. For quadratics, drift needs clients whose losses differ in curvature: then each client's local progress towards its optimum is weighted differently by $K$ steps than by the gradient.
</details>

<details><summary>6</summary>

The local minimiser solves $A_k(v - c_k) + \mu(v - w) = 0$, so $v_k = (A_k + \mu I)^{-1}(A_kc_k + \mu w)$. The fixed point satisfies $w = \sum_kp_k(A_k + \mu I)^{-1}(A_kc_k + \mu w)$. Since $I - \mu(A_k + \mu I)^{-1} = A_k(A_k + \mu I)^{-1}$,
$$\bar w_\mu = \Bigl(\sum_kp_kA_k(A_k + \mu I)^{-1}\Bigr)^{-1}\sum_kp_kA_k(A_k + \mu I)^{-1}c_k.$$
Each optimum gets weight $A_k(A_k + \mu)^{-1}$. As $\mu \to 0$ the weights tend to $I$, giving the plain average (the drifted answer); as $\mu \to \infty$ they are about $A_k/\mu$, proportional to $A_k$, giving the true minimiser, but each round then moves very little.

For exercise 4: weights $1/(1 + \mu)$ and $9/(9 + \mu)$. $\mu = 1$: $0.5$ and $0.9$, so $\bar w = 0.9/1.4 = 0.643$. $\mu = 10$: $0.0909$ and $0.4737$, so $\bar w = 0.4737/0.5646 = 0.839$. The true answer is $0.9$.
</details>

<details><summary>7</summary>

Fix a coordinate; let $r = s|v_i|/\|v\| \in [0, s]$ and $\ell = \lfloor r\rfloor$, $p = r - \ell$. Then $\xi_i = (\ell + 1)/s$ with probability $p$ and $\ell/s$ otherwise, so $\mathbb E\,\xi_i = (\ell + p)/s = |v_i|/\|v\|$, and $\mathbb E\,\mathcal Q_s(v)_i = \|v\|\operatorname{sign}(v_i)|v_i|/\|v\| = v_i$.

Variance: $\operatorname{Var}(\xi_i) = p(1 - p)/s^2$, so $\mathbb E\|\mathcal Q_s(v) - v\|^2 = \frac{\|v\|^2}{s^2}\sum_ip_i(1 - p_i)$. Two bounds on the sum: $p_i(1 - p_i) \le 1/4 \le 1$ gives $\le d$, hence $d/s^2$. And $p_i(1 - p_i) \le p_i \le r_i$, so the sum is at most $\sum_ir_i = s\|v\|_1/\|v\|_2 \le s\sqrt d$, giving $\sqrt d/s$. Take the minimum. (The first bound even gives $d/(4s^2)$.)
</details>

<details><summary>8</summary>

(a) $\operatorname{top}_k(u) - u$ keeps the $d - k$ smallest-magnitude coordinates of $u$. Their squares are the $d - k$ smallest of the $d$ values $u_i^2$, so their average is at most the overall average: $\sum_{\text{smallest } d-k}u_i^2 \le \frac{d - k}{d}\|u\|^2 = (1 - k/d)\|u\|^2$.

(b) $e_{t+1} = u_t - \mathcal C(u_t)$ with $u_t = e_t + \eta g_t$, so $\|e_{t+1}\| \le \sqrt{1-\delta}\,\|u_t\| \le \sqrt{1-\delta}\,(\|e_t\| + G)$. With $e_0 = 0$ and $q = \sqrt{1-\delta} < 1$, induction gives $\|e_t\| \le G(q + q^2 + \dots) \le \frac{q}{1-q}G$.

(c) The virtual iterate $\tilde x_t = x_t - e_t$ runs uncompressed SGD on gradients evaluated at the nearby point $x_t$. Since $\|x_t - \tilde x_t\| = \|e_t\|$ is bounded by a multiple of $\eta G$, the gradient error is at most $L\|e_t\|$ for $L$-smooth $F$, and the usual SGD analysis goes through with an extra term of order $\eta^2$; for small $\eta$ the compression costs only a constant factor.
</details>

<details><summary>9</summary>

The corrected gradient is $A_k(v - c_k) - A_k(x - c_k) + \nabla F(x) = A_k(v - x) + \nabla F(x)$. Write $u = v - x$; then $u \leftarrow (I - \eta A_k)u - \eta\nabla F(x)$ with $u_0 = 0$, so after $K$ steps $u_K = -\eta\sum_{j<K}(I - \eta A_k)^j\nabla F(x) = -A_k^{-1}(I - R_k)\nabla F(x)$, using $\sum_{j<K}(I - \eta A_k)^j = (\eta A_k)^{-1}(I - R_k)$. Averaging, $x_{t+1} = x_t - P\nabla F(x_t)$ with $P = \sum_kp_kA_k^{-1}(I - R_k)$. Each term $A_k^{-1}(I - R_k)$ is a function of $A_k$ with positive eigenvalues $(1 - (1 - \eta\lambda)^K)/\lambda$ (when $0 < \eta\lambda < 2$), so it is positive definite, and so is $P$. A fixed point needs $P\nabla F(x) = 0$, i.e. $\nabla F(x) = 0$, i.e. $x = w^\star$.
</details>

<details><summary>10</summary>

$\mu = \sqrt{100}/10 = 1$. Solving $\delta(\varepsilon) = \Phi(-\varepsilon/\mu + \mu/2) - e^\varepsilon\Phi(-\varepsilon/\mu - \mu/2) = 10^{-5}$ gives $\varepsilon \approx 4.38$. Halving $\mu$ to $0.5$ needs $\sigma = 20$, and gives $\varepsilon \approx 1.99$. Because the noise is added once to a sum over many clients, the noise per client shrinks as the number of clients grows, so large deployments can afford large $\sigma$.
</details>

<details><summary>11</summary>

$\nabla_W = \tfrac12(\delta_1x_1^\top + \delta_2x_2^\top)$ and $\nabla_b = \tfrac12(\delta_1 + \delta_2)$. Row $i$ divided by entry $i$ is $\frac{\delta_{1i}x_1 + \delta_{2i}x_2}{\delta_{1i} + \delta_{2i}} = \lambda_ix_1 + (1 - \lambda_i)x_2$ with $\lambda_i = \delta_{1i}/(\delta_{1i} + \delta_{2i})$: a point on the line through $x_1$ and $x_2$ (possibly outside the segment). Two rows with different $\lambda_i$ give two points on the line, so the line is known. For softmax with different labels $y_1 \ne y_2$, the label rows have $\delta$ entries of opposite signs or very different sizes; points from rows where one example dominates ($\lambda_i$ near 0 or 1) lie near $x_2$ or $x_1$, and optimisation-based inversion (deep leakage from gradients) can pin both down.
</details>

<details><summary>12</summary>

Sort all $M$ values. At least $M - f > M/2$ are honest. If the median were above the largest honest value, then every value at or above the median would be Byzantine; but at least half the values ($\lceil M/2\rceil$ of them) are at or above the median, and $f < M/2$, a contradiction. The same argument from below gives the other side. The mean has no such property: one Byzantine value $z$ moves it by $z/M$, which is unbounded.
</details>

<details><summary>13</summary>

The table in the text comes from `fixed = ((1 - r) * c).sum() / (1 - r).sum()` with `r = (1 - eta * a) ** K`. For fixed $K$, smaller $\eta$ shrinks the drift roughly in proportion (the first-order bias is $\frac{(K-1)\eta}{2}(\sum p_ka_k)^{-1}\sum_kp_ka_k^2(w^\star - c_k)$). For fixed $K\eta$, the bias is about $\frac{K\eta}{2}(\ldots)$ for large $K$, so it depends mainly on the product $K\eta$: how far each client travels in a round. SCAFFOLD gives $1.5455$ for every setting at which it converges.
</details>

<details><summary>14</summary>

In our run the global gradient stays well away from zero, the step taken is about a fifth of its size, and $p^\top G/\|G\|^2 \approx -0.001$: the transmitted sum is essentially orthogonal to the descent direction. The reason is that coordinate $j$ of $p$ adds up $g_{m,j}$ only over the workers whose top $k$ contain $j$. When the workers' gradients are large and partly cancel, that partial sum can be far from $G_j$, even of the opposite sign, so the method stops making progress although $G \ne 0$. Error feedback cannot stall like this: anything left unsent accumulates in $e_m$ until it is large enough to be sent, and the virtual sequence $\tilde x_t = x_t - e_t$ follows uncompressed gradient descent exactly, so the method can only come to rest where $\sum_mg_m = 0$.
</details>
