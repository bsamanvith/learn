# Exercises: mixture-of-experts layers

Tiers: 🟢 warm-up · 🟡 core · 🔴 stretch · 🟣 proof · 🔁 callback · 💻 code. A layer has $E$ experts, routes each token to the top $k$ by $\mathbf p = \mathrm{softmax}(\mathbf s)$ with $\mathbf s = W_r\mathbf x$, and outputs $\sum_{i\in\mathcal T}g_i\,\mathrm{FFN}_i(\mathbf x)$. A SwiGLU expert with hidden size $d$ and expert width $f$ has $3df$ parameters.

### MX.1 🟢 Routing one token
The scores are $\mathbf s = (1, 3, 2, 0)$. Compute $\mathbf p$, the top-2 set, and the gates with and without renormalisation.

### MX.2 🟢 Counting parameters
A model has hidden size 2,048, 24 layers, and in each layer 64 routed experts of width 1,024 (top 6) plus 2 shared experts of the same size. Attention has $4d^2$ parameters per layer and the embedding and output matrices $2\times50{,}000\times d$. Compute the total and active parameters.

### MX.3 🟣 Renormalised gates
Show that with renormalised gates $g_i = p_i/\sum_{j\in\mathcal T}p_j$, the gradient is $\partial\ell/\partial s_j$ $= g_j\big(a_j - \sum_{i\in\mathcal T}g_ia_i\big)$ for $j\in\mathcal T$ and 0 otherwise. What happens with $k = 1$, and why does the Switch Transformer use $g_i = p_i$?

### MX.4 🟣 The gradient of the balancing loss
Prove Proposition 2. Then, holding the counts $f$ fixed, show that $\partial\mathcal L_{\text{bal}}/\partial s_{tj}$ $= \frac ET\,p_{tj}\big(f_j - \sum_if_ip_{ti}\big)$. Which experts' scores does it push down?

### MX.5 🟡 Drops from chance alone
Even a perfectly balanced router assigns tokens at random. With $T = 4096$ tokens, $E = 8$ experts and top-1 routing chosen uniformly, approximate each expert's load as normal and estimate the fraction of tokens dropped at capacity factor 1.0 and at 1.25.

### MX.6 🟡 Tuning the bias step
In DeepSeek-V3's rule $b_i \leftarrow b_i - \gamma\,\mathrm{sign}(\text{load}_i - \overline{\text{load}})$, an expert's score starts 1.0 above the others'. Roughly how many steps does it take to correct with $\gamma = 0.001$ and with $\gamma = 0.03$? What is the cost of a large $\gamma$? Why use the sign of the error rather than the error itself?

### MX.7 🟣 Granularity
Prove Proposition 3. By what factor does $\binom{64}8$ exceed $\binom{16}2^4$?

### MX.8 🟡 The all-to-all bill
DeepSeek-V3 has hidden size 7,168, routes to 8 experts, dispatches in FP8 and combines in BF16, and has 58 MoE layers. How many bytes cross the network per token for one forward pass, if every expert were on another device? Compare with the token's 37B active parameters.

### MX.9 🔴 Expert choice
In expert-choice routing, each expert takes the $c = Tk/E$ tokens with the highest scores for it. Show that every expert is exactly at capacity. Construct a batch in which a token is chosen by no expert. Why is expert choice awkward for autoregressive decoding?

### MX.10 🔁 How much bigger?
In the Transformer chapter, a layer has $4d^2$ attention and $8d^2$ MLP parameters. Replace the MLP with 8 experts of the same size, top-2. What are the total and active parameters per layer, and by what factor do they differ?

### MX.11 🟡 Experts touched by a batch
At decode time a batch of $B$ tokens is routed independently and uniformly, top-8 of 256. Show that the expected number of distinct experts used is $256\big(1 - (1 - 8/256)^B\big)$, and evaluate it for $B = 1, 16, 64$. What does this mean for the bytes read per decoding step?

### MX.12 💻 A tiny MoE language model
Implement a top-2 MoE layer in PyTorch (router, experts, gates, capacity with dropping). Train a small character-level language model with 8 experts per layer, with and without the auxiliary loss. Log each expert's load over training, the fraction of dropped assignments, and the validation loss. Then try bias balancing instead of the loss.

## Solutions

<details><summary>MX.1</summary>

$e^{\mathbf s}$ $= (2.718, 20.09, 7.389, 1)$, sum 31.19, so $\mathbf p$ $= (0.087, 0.644, 0.237, 0.032)$. The top-2 set is $\{2, 3\}$. Unnormalised gates $(0.644, 0.237)$; renormalised $(0.731, 0.269)$.
</details>

<details><summary>MX.2</summary>

One expert: $3\cdot2048\cdot1024 = 6.29$M. Routed experts: $64\times24 = 1{,}536$ of them, 9.66B. Shared: $2\times24$ experts, 0.30B. Attention: $4\cdot2048^2\cdot24 = 0.40$B. Embeddings: 0.20B. Total 10.6B. Active: $6 + 2 = 8$ experts per layer, $8\times6.29\text{M}\times24 = 1.21$B, plus attention and embeddings: 1.8B, 17% of the total.
</details>

<details><summary>MX.3</summary>

$g_i$ $= e^{s_i}/\sum_{j\in\mathcal T}e^{s_j}$ is a softmax over the selected scores only, so its Jacobian is $\partial g_i/\partial s_j$ $= g_i(\delta_{ij} - g_j)$ for $i, j\in\mathcal T$, and $g$ does not depend on unselected scores. With $\partial\ell/\partial g_i = a_i$, the result follows as in Proposition 1. With $k = 1$, $g_1 = 1$ always and the router gets no gradient at all. That is why Switch uses $g_i = p_i$: the expert's output is scaled by its probability, so the probability, and hence the router, receives gradient.
</details>

<details><summary>MX.4</summary>

See the text for Proposition 2. $\mathcal L_{\text{bal}} = E\sum_jf_jP_j$ and $P_j = \frac1T\sum_tp_{tj}$, so $\partial\mathcal L_{\text{bal}}/\partial p_{tj}$ $= \frac ETf_j$. Through the softmax, $\partial\mathcal L_{\text{bal}}/\partial s_{tj}$ $= \sum_i\frac ETf_ip_{ti}(\delta_{ij} - p_{tj})$ $= \frac ETp_{tj}(f_j - \sum_if_ip_{ti})$. It is positive, so descent lowers $s_{tj}$, exactly for experts whose load $f_j$ exceeds the token's probability-weighted average load: the busy ones.
</details>

<details><summary>MX.5</summary>

Each load is approximately normal with mean 512 and standard deviation $\sqrt{4096\cdot\frac18\cdot\frac78}$ $= 21.2$. At $C = 1$ the capacity is the mean, and the expected overflow of one expert is $\mathbb E[(X - \mu)^+]$ $= \sigma/\sqrt{2\pi}$ $= 8.4$ tokens; over 8 experts, 1.6% of tokens. At $C = 1.25$ the capacity is 640, six standard deviations above the mean, so essentially nothing is dropped by chance. Real drops come from systematic imbalance, not from this noise.
</details>

<details><summary>MX.6</summary>

Each step moves the bias by $\gamma$ while the expert stays overloaded, so it takes about $1.0/\gamma$ steps: 1,000 with $\gamma = 0.001$, 33 with $\gamma = 0.03$. With a large $\gamma$ the bias overshoots and oscillates by about $\gamma$ around the balance point, so routing jitters from step to step. The sign makes the step size independent of how noisy a batch's load estimate is, and bounds each change; DeepSeek-V3 used $\gamma = 0.001$ for most of training.
</details>

<details><summary>MX.7</summary>

See the text for the proof. $\binom{64}8 = 4{,}426{,}165{,}368$ and $\binom{16}2^4 = 120^4 = 207{,}360{,}000$, a factor of 21: most sets of 8 small experts do not take exactly two from each block.
</details>

<details><summary>MX.8</summary>

Per layer: $8\times7168\times(1 + 2) = 172$ KB (dispatch in FP8, combine in BF16). Over 58 layers: about 10 MB per token per forward pass. The token's arithmetic is $2\times37\times10^9 = 74$ GFLOPs, so the ratio is about 7,400 FLOPs per byte communicated. A GPU sustaining about 1,000 TFLOP/s would need about 135 GB/s of network per GPU to keep up, which is why DeepSeek limited routing to 4 nodes, used fast intra-node links for most traffic, and overlapped communication with computation.
</details>

<details><summary>MX.9</summary>

Each expert takes exactly $c$ tokens by construction, so all loads are $c$. Example: $T = 2$, $E = 2$, $k = 1$, $c = 1$: if both experts score token 1 higher than token 2, both take token 1, and token 2 gets no expert. In decoding, tokens arrive one at a time; which experts process a token would depend on other tokens in the batch, including future ones in training, breaking causality, so expert choice is mainly used in encoders or with special care.
</details>

<details><summary>MX.10</summary>

Total: $4d^2 + 8\times8d^2 = 68d^2$. Active: $4d^2 + 2\times8d^2 = 20d^2$. The model holds 3.4 times the parameters it uses per token. Dense with the same total would cost 3.4 times the FLOPs per token.
</details>

<details><summary>MX.11</summary>

Expert $i$ is unused by one token with probability $1 - 8/256$, and by all $B$ with probability $(1 - 8/256)^B$. By linearity of expectation the number used is $256(1 - (1 - 8/256)^B)$: 8 for $B = 1$, 102 for $B = 16$, 222 for $B = 64$. At batch 1 a decoding step reads only 8 experts' weights, but by batch 64 it reads almost all of them, while the compute per token is unchanged: MoE decoding becomes memory-bound sooner than a dense model of the same active size.
</details>

<details><summary>MX.12</summary>

A straightforward implementation: compute router logits, take <code>topk</code>, compute each expert's assigned token indices, keep the first $\lceil CTk/E\rceil$, run each expert on its tokens, and scatter-add the gated outputs. Without the auxiliary loss expect one or two experts to take most tokens within a few hundred steps, and many dropped assignments; with $\alpha = 0.01$ loads stay within a few tens of per cent of uniform. Bias balancing should give similar balance with slightly better validation loss, as DeepSeek reported.
</details>
