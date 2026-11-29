# Exercises: the pretraining recipe

Tiers: 🟢 warm-up · 🟡 core · 🔴 stretch · 🟣 proof · 🔁 callback · 💻 code.

### RC.1 🟢 The weight-decay timescale
A run uses AdamW with peak learning rate $3\times10^{-4}$ and weight decay 0.1 for 500,000 steps. What is the timescale $1/(\eta\lambda)$, as a fraction of the run? If the learning rate is halved, how should $\lambda$ change to keep the same timescale?

### RC.2 🟡 Where L2 goes missing
Two coordinates have weight 1 and gradient noise of root-mean-square 1 and 100, so Adam's $\sqrt{v}$ is about 1 and 100. With $\eta = 10^{-3}$ and $\lambda = 0.1$, how much does one step of decay shrink each coordinate under Adam plus L2, and under AdamW?

### RC.3 🟣 Steepest descent in the spectral norm
Prove Proposition 2. Show that if $G$ has rank $r < \min(m, n)$ the maximiser is not unique, and describe all maximisers.

### RC.4 🟡 The Newton–Schulz polynomial
For $p(\sigma)$ $= 3.4445\sigma - 4.7750\sigma^3 + 2.0315\sigma^5$, compute $p(0.1)$, $p(0.5)$ and $p(1)$, and follow a singular value of 0.01 through five iterations. Why does Muon accept singular values that end anywhere between about 0.3 and 1.2, rather than iterating to exactly 1?

### RC.5 🟣 The noise scale
Prove Proposition 3, and derive $(S/S_\text{min} - 1)(E/E_\text{min} - 1)$ $= 1$ from it.

### RC.6 🟡 Reading the trade-off
The code fits $S_\text{min} = 10$ and $B_\text{noise} = 172$. Compute the steps and examples needed at batches 86, 172 and 688, and the minimum number of examples $E_\text{min}$.

### RC.7 🟡 Measuring the noise scale
The expected squared norm of a batch gradient is $\lVert G\rVert^2 + \mathrm{tr}(\Sigma)/B$. A run measures 5.0 at batch 32 and 1.1 at batch 1,024. Estimate $\lVert G\rVert^2$, $\mathrm{tr}(\Sigma)$ and the simple noise scale $\mathrm{tr}(\Sigma)/\lVert G\rVert^2$.

### RC.8 🟣 The noise floor
Prove Proposition 4. For $h = 1$ and $s^2 = 0.25$, compute the stationary loss at $\eta = 0.5$ and at $\eta = 0.05$.

### RC.9 🔴 How long must the decay be?
After the learning rate drops from a high value to $\eta$, the excess of $\mathbb E[w^2]$ over its new floor shrinks by a factor $(1 - \eta h)^2$ per step. For $\eta = 0.05$ and $h = 0.05$, how many steps does it take to halve? What does that say about the length of the decay phase, and about which directions of the loss benefit last?

### RC.10 🟣 Alignment against cancellation
Prove Proposition 5. Then let $x$ have independent entries $\pm1$. Compute the variance of $(Wx)_i$ when $W_{ij}$ has variance $1/n$, and the value of $(\Delta Wx)_i$ when $\Delta W$ $= (c/n)\,\mathrm{sign}(\delta)\,\mathrm{sign}(x)^\top$. What happens to each as $n \to \infty$ with $c$ fixed, and with $\eta = c$ instead of $c/n$?

### RC.11 🔴 QK-norm and z-loss
(a) Prove Proposition 6, and compute the bound for $d = 128$ with all gains equal to 1.5. (b) Compute the gradient of the z-loss $\alpha\log^2 Z$, $Z = \sum_j e^{z_j}$, with respect to $z_j$, and show that it shifts all logits in the same direction when $\log Z > 0$. Why does the cross-entropy loss alone not do this?

### RC.12 💻 Muon on an MLP
Add Muon (momentum 0.95, five Newton–Schulz steps, update scaled by $\sqrt{\max(1, m/n)}$) for the hidden weight matrix of the MLP in `code/pretraining-recipe.py`, keeping Adam for the first and last layers. Sweep its learning rate at widths 64, 256 and 1,024 and compare the best losses and the drift of the best rate with Adam under μP.

---

## Solutions

<details><summary>RC.1</summary>

$1/(3\times10^{-4}\times0.1) \approx 33{,}000$ steps, about 6.7% of the run. Halving $\eta$ doubles the timescale unless $\lambda$ is doubled to 0.2.
</details>

<details><summary>RC.2</summary>

Adam plus L2: the decay enters as $\lambda w = 0.1$ in the gradient and is divided by $\sqrt v$, giving a shrink of $\eta\lambda/\sqrt v = 10^{-4}$ on the first coordinate and $10^{-6}$ on the second. AdamW: $\eta\lambda = 10^{-4}$ on both. The coordinate with large gradients is barely regularised under L2.
</details>

<details><summary>RC.3</summary>

See the text for the proof. If $G = U_r\Sigma_rV_r^\top$ has rank $r$, then $\langle G, O\rangle$ $= \sum_{i\le r}\sigma_i\,u_i^\top Ov_i$, and each $u_i^\top Ov_i \le 1$ with equality iff $Ov_i = u_i$ (for $\lVert O\rVert_\text{op}\le 1$). So the maximisers are $O = U_rV_r^\top + O'$ where $O'$ maps the orthogonal complement of the span of $v_1,\dots,v_r$ into the orthogonal complement of $u_1,\dots,u_r$, with $\lVert O'\rVert_\text{op} \le 1$. Muon's iteration picks $O' = 0$, because zero singular values stay zero under an odd polynomial.
</details>

<details><summary>RC.4</summary>

$p(0.1) = 0.340$, $p(0.5) = 1.189$, $p(1) = 0.701$. From 0.01: $0.034, 0.118, 0.400, 1.093, 0.699$. The polynomial is chosen for a large slope at zero (3.4), so small singular values grow fast, at the price of not converging to 1: it maps the interval of about $[0.3, 1.2]$ into itself. Optimisation only needs every direction to get a comparable, order-one step, and the learning rate absorbs the overall scale; exactness would need more iterations.
</details>

<details><summary>RC.5</summary>

See the text for the proof. With $S = S_\text{min}(1 + B_\text{noise}/B)$ and $E$ $= BS$ $= S_\text{min}(B + B_\text{noise})$ $= E_\text{min}(1 + B/B_\text{noise})$, where $E_\text{min}$ $= S_\text{min}B_\text{noise}$: $S/S_\text{min} - 1 = B_\text{noise}/B$ and $E/E_\text{min} - 1 = B/B_\text{noise}$, whose product is 1.
</details>

<details><summary>RC.6</summary>

$E_\text{min} = 10\times172 = 1{,}720$. $B = 86$: $S = 10\times3 = 30$, $E = 2{,}580$. $B = 172$: $S = 20$, $E = 3{,}440$. $B = 688$: $S = 12.5$, $E = 8{,}600$. Going from 172 to 688 saves 7.5 steps of 20 and costs 2.5 times the data.
</details>

<details><summary>RC.7</summary>

Subtracting, $\mathrm{tr}(\Sigma)(1/32 - 1/1024)$ $= 3.9$, so $\mathrm{tr}(\Sigma)$ $= 3.9/0.03027 \approx 129$, and $\lVert G\rVert^2$ $= 5.0 - 129/32 \approx 0.97$. The simple noise scale is about $129/0.97 \approx 132$. In practice both measurements are averaged over many steps, since each is itself noisy.
</details>

<details><summary>RC.8</summary>

See the text for the proof. $\eta = 0.5$: $0.5\times0.25/(2\times1.5) = 0.0417$. $\eta = 0.05$: $0.05\times0.25/(2\times1.95) = 0.0032$, thirteen times lower.
</details>

<details><summary>RC.9</summary>

$(1 - 0.0025)^{2t} = 1/2$ gives $t = \ln 2/(-2\ln 0.9975) \approx 138$ steps. In general the relaxation time is about $1/(2\eta h)$, so at low learning rates the directions of low curvature take longest to settle. A decay phase that is too short ends before they reach their floor, which is why longer cooldowns help, with diminishing returns once the decay is longer than the slowest relevant relaxation time.
</details>

<details><summary>RC.10</summary>

See the text for the proof. With $x_j = \pm1$: $\mathrm{Var}(Wx)_i = \sum_j x_j^2/n = 1$ for every $n$. $(\Delta Wx)_i$ $= (c/n)\,\mathrm{sign}(\delta_i)\sum_j|x_j|$ $= \pm c$, also constant in $n$. With $\eta = c$ the update gives $\pm cn$, which blows up with width: this is why, in the standard parametrisation, the best Adam learning rate falls as width grows.
</details>

<details><summary>RC.11</summary>

(a) See the text for the proof; $\sqrt{128}\times1.5\times1.5 \approx 25.5$, so softmax weights within one query can differ by at most a factor $e^{51}$, but the logits cannot grow beyond that whatever the projections do. (b) $\partial(\alpha\log^2Z)/\partial z_j$ $= 2\alpha\log Z\cdot e^{z_j}/Z$ $= 2\alpha\log Z\,p_j$. All components have the sign of $\log Z$, so gradient descent lowers every logit when $\log Z > 0$ (in proportion to its probability), pulling $\log Z$ towards zero. Cross-entropy $-z_y + \log Z$ is unchanged by adding a constant to all logits, so its gradient has components summing to zero and exerts no force on the overall level.
</details>

<details><summary>RC.12</summary>

A sketch: keep a momentum buffer $M \leftarrow 0.95M + G$ for the hidden matrix, set $O = \text{NS}_5(M/\lVert M\rVert_F)$ and update $W \leftarrow W - \eta\sqrt{\max(1, m/n)}\,O$. Because $O$ has singular values near 1 regardless of width, and $\lVert Ox\rVert$ is at most $\lVert x\rVert$, Muon's natural learning rate is far less width-dependent than Adam's in the standard parametrisation, which is one reason it combines well with μP-style scaling. Expect similar or slightly better losses at matched tuning on this small problem; the large gains reported for Muon appear on transformers trained for many steps.
</details>
