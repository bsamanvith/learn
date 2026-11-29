# Exercises: the KV cache

Tiers: 🟢 warm-up · 🟡 core · 🔴 stretch · 🟣 proof · 🔁 callback · 💻 code.

### KV.1 🟢 Cache sizes
Compute the cache per token at 16 bits for: (a) GPT-3 175B (96 layers, 96 heads of 128, multi-head); (b) Llama 3 405B (126 layers, 8 KV heads of 128). Which is larger, and why?

### KV.2 🟢 A single long conversation
How long a context can one user have with Llama 3 8B in bfloat16 on an 80 GB GPU (reserve 5 GB)? With an 8-bit cache?

### KV.3 🟡 Recompute or cache?
Generating $n$ tokens after a $P$-token prompt, count the attention FLOPs with and without a cache. Show that without a cache they grow like $n^3$ when $n\gg P$.

### KV.4 🟡 Read time
For Llama 3 70B on 4 H100s (13.4 TB/s combined), how long does a decode step spend reading the cache for 32 users at 32k tokens, compared with reading the 16-bit weights?

### KV.5 🟣 Causality
Prove Proposition 1 carefully for a pre-norm transformer with rotary embeddings. Where would the proof fail for a model with bidirectional attention over the whole sequence?

### KV.6 🟣 GQA intensity
Prove that attention at decode has arithmetic intensity $g\cdot16/c$ FLOPs per byte for a $c$-bit cache with group size $g$.

### KV.7 🟣 Absorption
Prove Proposition 3. Then count, per decode step and layer, the FLOPs of MLA with absorption versus materialising all $n_h$ keys and values from $t$ cached latents. For DeepSeek-V3 at $t = 8192$, what is the ratio?

### KV.8 🟣 GQA inside MLA
Prove Proposition 5, and show that the converse fails: an MLA layer with $d_c = 2n_\text{kv}d_h$ is not in general a GQA layer.

### KV.9 🟡 Receptive field
Show that with sliding windows of size $w$ in every one of $L$ layers, the output at position $i$ can depend on tokens as far back as $i - L(w - 1)$ and no further.

### KV.10 🔴 Mean pooling
Two key heads $W_1, W_2\in\mathbb R^{d_h\times d}$ are merged into $\bar W = (W_1 + W_2)/2$. Show $\bar W$ minimises $\lVert W_1 - M\rVert_F^2 + \lVert W_2 - M\rVert_F^2$ over $M$. Why is that not the same as minimising the error in attention scores, and what would you minimise instead?

### KV.11 🔴 Alternating windows
A 48-layer model uses a 1,024-token window in 5 of every 6 layers and global attention in the rest, with 8 KV heads of 128. At 128k context, what fraction of the all-global cache does it need?

### KV.12 🔁 Low rank
The stacked keys of MLA satisfy $K = CW_{UK}^\top$ with rank at most $d_c$. Using <a href="/math/linalg/low-rank-approximation/">Eckart–Young</a>, explain how you could estimate, from a trained MHA model's keys, how small $d_c$ could be before scores change much.

### KV.13 💻 Sinks
Using the tiny transformer in `code/kv-cache.py`, add a sliding window of 8 tokens and decode 40 tokens. Measure how far the logits move from the full-cache logits with and without keeping the first 2 tokens. (Random weights have no trained sinks, so report what you see and explain why the effect may be small.)

## Solutions

<details><summary>KV.1</summary>

(a) $2\times96\times96\times128\times2 = 4{,}718{,}592$ B = 4.5 MiB per token. (b) $2\times126\times8\times128\times2 = 516{,}096$ B = 504 KiB. GPT-3's cache is 9× larger despite having fewer than half the parameters: it has full multi-head attention (96 KV heads against 8).
</details>

<details><summary>KV.2</summary>

Free: $80 - 16.06 - 5 = 58.9$ GB. At 128 KiB per token: $58.9\times10^9/131{,}072 \approx 449{,}000$ tokens, more than the model's 128k trained context. With an 8-bit cache, about 900,000. A single user is rarely memory-limited; many users are.
</details>

<details><summary>KV.3</summary>

With a cache, step $i$ attends over $P + i$ keys: $\sum_{i\lt n}4n_\text{layer}d(P + i) = 4n_\text{layer}d(nP + n(n-1)/2)$, quadratic in $n$. Without, step $i$ is a full prefill of $P + i$ tokens with attention cost $2n_\text{layer}d(P + i)^2$, so the total is $2n_\text{layer}d\sum_{i\lt n}(P + i)^2 \approx \frac23 n_\text{layer}d\,n^3$ for $n\gg P$.
</details>

<details><summary>KV.4</summary>

Cache: $344\text{ GB}/13.4\text{ TB/s} = 25.6$ ms. Weights: $141.2\text{ GB}/13.4\text{ TB/s} = 10.5$ ms. Each step spends 71% of its memory time on the cache, and per-user speed is about $1/36\text{ ms} \approx 28$ tokens/s.
</details>

<details><summary>KV.5</summary>

Pre-norm: $\mathbf h^{\ell+1}_j = \mathbf h^\ell_j + \mathrm{Attn}(\mathrm{norm}(\mathbf h^\ell))_j$, then $+\,\mathrm{MLP}(\mathrm{norm}(\cdot))_j$. RMSNorm and the MLP act on position $j$ alone. Rotary embeddings set $\mathbf q_j = R_j W_Q\mathrm{norm}(\mathbf h_j)$, $\mathbf k_j = R_jW_K\mathrm{norm}(\mathbf h_j)$ with $R_j$ depending on $j$ only. The causal attention output at $j$ depends on $\mathbf q_j$ and $\mathbf k_{j'}, \mathbf v_{j'}$ for $j'\le j$. With the induction hypothesis that $\mathbf h^\ell_{j'}$ depends on $x_{1..j'}$, the claim follows. With bidirectional attention, position $j$ also attends to $j' \gt  j$, so a new token changes every earlier state and the cache would be invalid (this is why encoder models like BERT can't cache).
</details>

<details><summary>KV.6</summary>

FLOPs per cached token per layer: $4d_h$ per query head, $4n_hd_h$ total. Bytes: $2n_\text{kv}d_h\cdot c/8 = n_hd_hc/(4g)$. Ratio $= 16g/c$.
</details>

<details><summary>KV.7</summary>

Proof as in the text. With absorption: per head, a $(d_c + d_R)$-long dot product and a $d_c$-long accumulation for each of $t$ tokens, $2n_ht(2d_c + d_R)$ FLOPs, plus $O(n_hd_cd_h)$ to absorb the query and project the output. Materialising: forming $n_h$ keys and values from $t$ latents costs $2\times2n_hd_hd_ct$ FLOPs, then ordinary attention $4n_hd_ht$. For DeepSeek-V3 ($n_h = 128$, $d_h = 128$, $d_c = 512$, $d_R = 64$, $t = 8192$): absorbed $\approx 2\times128\times8192\times1088 = 2.28$ GFLOP; materialised $\approx 4\times128\times128\times512\times8192 + 4\times128\times128\times8192 = 275$ GFLOP per layer. Absorption is about 120× cheaper.
</details>

<details><summary>KV.8</summary>

The proof of the proposition is the selection construction. Conversely, take $d_c = 2n_\text{kv}d_h$ with generic $W_{UK}^{(h)}$: each head's keys are a different linear image of the same latent, so in general no two heads share keys, while in GQA heads in the same group have identical keys. Counting functions, MLA's per-head keys span a family of dimension $n_hd_hd_c$ of up-projections, larger than GQA's.
</details>

<details><summary>KV.9</summary>

Induction on layers: in layer 1, position $i$ sees tokens $i - w + 1..i$. If after $\ell$ layers position $i$ depends on $i - \ell(w-1)..i$, then in layer $\ell + 1$ it attends to positions down to $i - w + 1$, each of which depends on tokens down to $i - w + 1 - \ell(w-1)$, that is $i - (\ell+1)(w-1)$. Nothing further back enters, since attention is the only operation mixing positions.
</details>

<details><summary>KV.10</summary>

The objective is a sum of squares in $M$, minimised where its gradient $-2(W_1 - M) - 2(W_2 - M)$ vanishes, at $M = (W_1 + W_2)/2$. But attention uses $\mathbf q^\top W\mathbf x$ for the actual hidden states $\mathbf x$, so the error that matters is $\mathbb E\lVert(W_h - M)\mathbf x\rVert^2$ weighted by queries, which weights directions by the data covariance $\Sigma = \mathbb E\,\mathbf x\mathbf x^\top$. Minimising $\sum_h\operatorname{tr}((W_h - M)\Sigma(W_h - M)^\top)$ still gives the mean, but minimising score error $\mathbb E(\mathbf q_h^\top(W_h - M)\mathbf x)^2$ with head-specific queries gives a weighted solution; this is the calibration-data idea that reappears in <a href="/ml/llm/inference/weight-quantisation/">weight quantisation</a>.
</details>

<details><summary>KV.11</summary>

Per token per layer the full cache is $2\times8\times128\times2 = 4$ KiB. Global layers: 8 of 48, each holding 131,072 tokens; windowed layers: 40, each holding 1,024. Fraction $= (8\times131072 + 40\times1024)/(48\times131072) = (1{,}048{,}576 + 40{,}960)/6{,}291{,}456 = 17.3\%$.
</details>

<details><summary>KV.12</summary>

Collect a trained layer's keys for all heads on calibration text into a matrix $K\in\mathbb R^{T\times n_hd_h}$ and compute its singular values. By Eckart–Young, the best rank-$r$ approximation of $K$ has Frobenius error $(\sum_{i\gt r}\sigma_i^2)^{1/2}$; the score error for queries of bounded norm is controlled by the operator-norm error $\sigma_{r+1}$. If the spectrum decays fast, a small $d_c$ suffices. (This underestimates what MLA can do, since MLA trains the factorisation jointly with everything else.)
</details>

<details><summary>KV.13</summary>

Implementation: in `cached_step`, keep only the last 8 entries of each layer's cache (optionally plus the first 2). Random weights have no learned sinks, so heads don't concentrate attention on the first tokens and both variants drift by similar amounts. Trained models are different: Xiao et al. show attention to the first token growing across layers, which is what makes dropping it catastrophic.
</details>
