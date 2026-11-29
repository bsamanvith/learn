# Exercises: the inference pipeline

Tiers: 🟢 warm-up · 🟡 core · 🔴 stretch · 🟣 proof · 🔁 callback · 💻 code. Unless a problem says otherwise, use the chapter's 8B model (32 layers, $d = 4096$, 32 query and 8 KV heads of size 128, $N_\text{matmul} = 7.505$B) and an H100 ($\pi = 989$ TFLOP/s, $\beta = 3.35$ TB/s).

### IP.1 🟢 Counting a layer
Show that one layer has $2d^2 + 2d\,n_\text{kv}d_h + 3df$ matmul parameters, and evaluate it for the 8B model. What fraction is attention?

### IP.2 🟢 Bandwidth ceiling
What is the largest number of tokens per second a single user can get from the 8B model in bfloat16 on one H100, whatever the software? And in 4-bit?

### IP.3 🟡 Prefill time
Compute the prefill time of an 8,192-token prompt. Which fraction of the FLOPs is attention? Is it still compute bound?

### IP.4 🟡 Short prompts
For which prompt lengths $P$ is prefill bandwidth bound on the H100 with 16-bit weights? (Ignore attention.)

### IP.5 🟡 Throughput versus latency
At context 2,048, compute the step time, total throughput and per-user tokens/s for batches 1, 16, 64 and 256. Where does per-user speed start to fall noticeably?

### IP.6 🟡 Memory budget
An 80 GB H100 holds the 8B model in bfloat16. Leaving 5 GB for activations and workspace, how many concurrent sequences of 8,192 tokens fit in the KV cache? What if the weights are 4-bit?

### IP.7 🟣 Decode ceiling
Prove Theorem 5: $I_\text{decode}(B,t)$ is increasing in $B$ with limit $2N_\text{matmul}/(t\kappa) + g$ for a 16-bit cache. Then generalise to a cache stored in $c$ bits.

### IP.8 🟣 Average TPOT
Prove Proposition 4. Then show that if attention FLOPs are included and decode is compute bound, the average step time is still the step at context $P + n/2$.

### IP.9 🔴 Multi-head versus grouped-query
Repeat the decode-ceiling calculation for a version of the 8B model with full multi-head attention ($n_\text{kv} = 32$). At what context does even the attention-only ceiling $g$ make decode hopeless, and what is the ceiling at $t = 2048$?

### IP.10 🔴 Tensor parallelism
Split the 70.6B model over $k$ GPUs with tensor parallelism. Model each layer as adding two all-reduces of a $B\times d$ activation, each taking $5\,\mu$s plus bytes/(450 GB/s). For $B = 1$, find the $k$ that minimises the decode step time with 16-bit weights at context 4,096.

### IP.11 🔁 Training versus inference FLOPs
Using $6N$ FLOPs per training token, how many tokens of inference (at $2N$) equal the compute of pretraining an 8B model on 15T tokens? At 219 tokens/s on one GPU, how long is that?

### IP.12 💻 Your own cost model
Extend `code/inference-pipeline.py` with a function that, given a model shape, a chip and a workload (prompt length, output length, batch), prints TTFT, average TPOT, end-to-end latency, throughput, and the memory needed. Check it against the worked example.

### IP.13 🔴 Prefill chunking
Prefill a 32,768-token prompt in chunks of $c$ tokens, each chunk attending to all earlier ones. Show that the total FLOPs don't depend on $c$, but the bytes do. For which $c$ does a chunk stop being compute bound?

## Solutions

<details><summary>IP.1</summary>

$W_Q$ and $W_O$ are $d\times n_hd_h = d\times d$, giving $2d^2$; $W_K$ and $W_V$ are $d\times n_\text{kv}d_h$, giving $2d\,n_\text{kv}d_h$; the gated MLP has gate and up ($d\times f$) and down ($f\times d$), giving $3df$. For the 8B model: $2(4096)^2 = 33.6$M, $2\times4096\times1024 = 8.4$M, $3\times4096\times14336 = 176.2$M; total 218.1M per layer. Attention is $42.0/218.1 = 19\%$ of the layer.
</details>

<details><summary>IP.2</summary>

At batch 1 with a short context, each token needs at least the weight bytes read once: $15.01\text{ GB}/3.35\text{ TB/s} = 4.48$ ms, so at most 223 tokens/s. In 4-bit the weights are 3.75 GB, giving 1.12 ms and 893 tokens/s, before the cache and overheads.
</details>

<details><summary>IP.3</summary>

$F = 2N_\text{matmul}P + 2n_\text{layer}d\,P(P-1) = 1.230\times10^{14} + 2\times32\times4096\times8192\times8191 = 1.230\times10^{14} + 1.759\times10^{13} = 1.406\times10^{14}$. Attention is 12.5% of it. Time $= 1.406\times10^{14}/989\times10^{12} = 142$ ms, while reading 15.0 GB of weights and writing 1.07 GB of cache takes 4.8 ms, so it is firmly compute bound. (Note the attention share of prefill, 12.5%, is about half the per-token share at the last position, 22%, because the average position is $P/2$.)
</details>

<details><summary>IP.4</summary>

Ignoring attention, $I_\text{prefill}\approx 2N_\text{matmul}P/(2N_\text{matmul} + P\kappa) \approx P$ for small $P$. It is bandwidth bound when $P \lt  295$: very short prompts behave like a small decode batch, which is why servers group short prompts together.
</details>

<details><summary>IP.5</summary>

Step time $= \max(F/\pi, Q/\beta)$ with $Q = 15.01\text{ GB} + B\times2048\times131{,}072$ B and $F = B\times16.1$ GFLOP. For $B = 1$: $Q = 15.28$ GB, 4.56 ms, 219 tokens/s. $B = 16$: $Q = 19.3$ GB, 5.76 ms, 2,777 total, 174 per user. $B = 64$: $Q = 32.2$ GB, 9.60 ms, 6,667 total, 104 per user. $B = 256$: $Q = 83.7$ GB (it no longer fits on one GPU), 25.0 ms, 10,240 total, 40 per user. Per-user speed falls noticeably from about $B = 16$, entirely because of cache reads; the arithmetic ($256\times16.1$ GFLOP = 4.2 ms) is never the limit.
</details>

<details><summary>IP.6</summary>

Free memory: $80 - 16.06 - 5 = 58.9$ GB (all weights, including the embedding table, must be resident). One sequence's cache: $8192\times131{,}072$ B $= 1.07$ GB, so 54 sequences. With 4-bit weights ($\approx 4.0$ GB): $71.0/1.07 = 66$ sequences. Quantising weights helps the batch only a little here; quantising the cache to 4 bits would multiply it by 4.
</details>

<details><summary>IP.7</summary>

As in the text: $I = Ba/(W + Bc)$ with $a = 2N_\text{matmul} + 4n_\text{layer}dt$, $W$ the weight bytes and $c = t\kappa$. $\partial I/\partial B = aW/(W + Bc)^2 \gt  0$ and $I \to a/c$. With a $c$-bit cache, $\kappa = 2n_\text{layer}n_\text{kv}d_h\,c/8$, so $4n_\text{layer}dt/(t\kappa) = 16g/c$ and the limit is $2N_\text{matmul}/(t\kappa) + 16g/c$. A 4-bit cache quadruples both terms.
</details>

<details><summary>IP.8</summary>

Bandwidth bound: step $i$ takes $(W + B\kappa(P + i))/\beta$, and $\sum_{i=1}^{n-1}(P + i) = (n-1)(P + n/2)$. Compute bound: step $i$ takes $B(2N_\text{matmul} + 4n_\text{layer}d(P + i))/\pi$, also affine in $i$, so its average over $i = 1..n-1$ is its value at the mean context $P + n/2$. In general the step time $\max(\cdot,\cdot)$ of two affine functions is convex, not affine, so the mid-point rule is then only a lower bound (Jensen).
</details>

<details><summary>IP.9</summary>

With $n_\text{kv} = 32$, $\kappa = 2\times32\times32\times128\times2 = 512$ KiB and $g = 1$. Attention alone has intensity 1: it can never use the GPU's arithmetic. The ceiling at $t = 2048$ is $2\times7.5\times10^9/(2048\times524{,}288) + 1 = 15.0$, a quarter of the GQA model's 60. (The MHA model also has slightly more parameters, which we ignore.)
</details>

<details><summary>IP.10</summary>

Each GPU reads $1/k$ of the weights and of the cache: $(141.2 + 1.34)\text{ GB}/k$ with 16-bit weights (the cache at 4,096 tokens is $327{,}680\times4096$ B $= 1.34$ GB). Memory time $= 142.5\text{ GB}/(3.35k\text{ TB/s}) = 42.5/k$ ms. Communication: 80 layers × 2 all-reduces × ($5\,\mu$s + 8 KB/450 GB/s) $\approx 0.80$ ms, dominated by the fixed latency and roughly independent of $k$. The step takes about $42.5/k + 0.8$ ms, which decreases in $k$, so latency keeps improving with diminishing returns: $k = 2$: 22.1 ms, $k = 4$: 11.4 ms, $k = 8$: 6.1 ms. Real deployments usually stop at 8, the GPUs in one node, because beyond it the all-reduce latency jumps.
</details>

<details><summary>IP.11</summary>

Pretraining: $6\times8\times10^9\times15\times10^{12} = 7.2\times10^{23}$ FLOPs. At $2N = 1.6\times10^{10}$ FLOPs per token that is $4.5\times10^{13}$ inference tokens, 3× the training set. At 219 tokens/s: $2.1\times10^{11}$ s, about 6,500 years on one GPU at batch 1; at batch 256 throughput (about 10,000 tokens/s) still 140 years. Inference at scale is a large fraction of a model's lifetime compute, which is why it is worth optimising.
</details>

<details><summary>IP.12</summary>

A minimal version: reuse `step()` for prefill (chunk = $P$, $B$ sequences) and for decode at context $P + n/2$; TTFT is the prefill time, TPOT the decode step, latency TTFT $+ (n-1)$TPOT, throughput $B/$TPOT, memory = all weights + $B(P + n)\kappa$. On the worked example it returns 31.4 ms, 4.57 ms, 2.31 s and 15.3 + 0.33 GB.
</details>

<details><summary>IP.13</summary>

The chunks together compute every causal pair once, so attention FLOPs are $2n_\text{layer}d\,P(P-1)$ whatever $c$, and linear FLOPs are $2N_\text{matmul}P$. Bytes: each of the $P/c$ chunks reads all weights, $(P/c)W$, plus the growing cache, $\sum_j jc\kappa \approx P^2\kappa/(2c)$. A chunk of $c$ tokens has linear intensity about $c$ (in 16 bits), so it is compute bound for $c \gtrsim 295$, a little more once cache reads are counted. Chunks of 512–2,048 tokens keep prefill compute bound, which is what makes chunked prefill (next chapters) cheap.
</details>
