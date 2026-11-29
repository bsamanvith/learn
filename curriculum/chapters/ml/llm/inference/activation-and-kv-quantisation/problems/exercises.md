# Exercises: quantising activations and the KV cache

Tiers: 🟢 warm-up · 🟡 core · 🔴 stretch · 🟣 proof · 🔁 callback · 💻 code. Layers are written $Y = XW$ with tokens in the rows of $X$. The 8B model has $\kappa = 131{,}072$ bytes of cache per token at 16 bits; the H100 does 989 TFLOP/s in 16-bit, 1,979 TOPS in INT8 and FP8, and reads 3.35 TB/s.

### AQ.1 🟢 Per tensor or per token
Two tokens have activations $(0.5, -1.2, 0.8, 40)$ and $(0.3, 0.9, -0.4, 2)$. Quantise both to INT8 with one scale per tensor, and then with one scale per token. What happens to the second token in each case?

### AQ.2 🟣 Scales and the integer matmul
Prove Proposition 1. Then show that a scale per *group* of $g$ input channels can be supported by splitting the matmul into $d/g$ integer products. What does that cost?

### AQ.3 🟣 SmoothQuant's balance
Prove Proposition 2. What are the activation and weight ranges at $\alpha = 0$ and at $\alpha = 1$? Explain in words why neither extreme is good.

### AQ.4 🟡 The cost of decomposition
A layer has $d = 4096$ input channels, of which 6 are outliers. What fraction of its multiply-adds does LLM.int8() do in 16 bits? Why could it still run slower than a plain 16-bit layer?

### AQ.5 🟡 A long context's cache
A 70B-class model has 80 layers and 8 key-value heads of dimension 128. Compute its cache per token at 16 bits, and the cache of one 128k-token sequence. How large is that cache in 4 bits with a 16-bit scale and zero point per 32 numbers?

### AQ.6 🟣 Offsets and grouping
Prove Proposition 3. Then suppose a key channel has offset $\mu = 10$ and fluctuation $|\epsilon| \le 1$, the other channels have $|k| \le 1$, and you quantise to 2 bits. Compare the step for an ordinary channel when grouped per token and per channel.

### AQ.7 🔁 How much does a rotation spread?
Using the Hadamard theorem from weight quantisation, bound the max-to-RMS ratio of a rotated 4,096-dimensional activation vector with probability 0.99. The code measures 2.9 for $d = 1024$. Why is the measured value well below the bound?

### AQ.8 🟣 Rotating through RMSNorm
Let $\mathrm{RMSNorm}(\mathbf x) = \mathbf x/\mathrm{rms}(\mathbf x)$ (with the learned gain already folded into the next layer's weights). Show that $\mathrm{RMSNorm}(\mathbf xR) = \mathrm{RMSNorm}(\mathbf x)R$ for any orthogonal $R$. Why does this let QuaRot rotate the whole residual stream at no run-time cost?

### AQ.9 🟢 Why a full-precision window?
KIVI quantises keys per channel in groups of 32 tokens. A request is decoding token by token. What must happen to the most recent tokens, and how large is the extra memory for a group size of 32 and a window of up to 128 tokens in the 8B model?

### AQ.10 🔴 Why attention needs huge values
An attention head wants to "do nothing" on most tokens by putting 99% of its weight on a single sink token among 1,000. How large must the sink's score exceed the others' (assumed equal)? Relate this to massive activations.

### AQ.11 🟡 Which quantisation for which regime?
For the 8B model at batch 1 (decode), compare the step time of W4A16 (4.25 bits per weight, 16-bit activations) and W8A8, using step time = bytes / bandwidth. Then consider a prefill of 4,096 tokens, which is compute bound: compare W4A16 (dequantised to 16-bit arithmetic) with W8A8 (INT8 arithmetic). Which format suits which regime?

### AQ.12 💻 Find the outliers
Run a small open model on a few hundred tokens with forward hooks on the inputs of every linear layer. For each layer, count the hidden dimensions whose maximum absolute activation exceeds 6, and record which dimensions they are. Are they the same across layers? Then quantise one MLP layer's input to INT8 per token, with and without SmoothQuant ($\alpha = 0.5$), and compare the output error.

## Solutions

<details><summary>AQ.1</summary>

Per tensor, $s = 40/127 = 0.315$, so the second token becomes codes $(1, 3, -1, 6)$, i.e. $(0.31, 0.94, -0.31, 1.89)$, with errors up to $0.11$, more than 5% of its largest value and 20% of its smallest. Per token, its own scale is $2/127 = 0.0157$, and every value is within $0.008$. One loud token spoils every other token's precision under a per-tensor scale; a per-token scale isolates it, though it cannot help the ordinary channels *within* the loud token.
</details>

<details><summary>AQ.2</summary>

See the text for Proposition 1. With a scale $c_G$ per group $G$ of input channels, $y_{ik} = \sum_G c_G\sum_{j\in G}\bar x_{ij}\bar w_{jk}$: each inner sum is an integer matmul over $g$ channels, rescaled and added in floating point. That needs $d/g$ separate accumulations per output and $d/g$ floating-point multiply-adds per output entry. Hardware block-scaled formats (MX, NVFP4) do exactly this inside the tensor core, with $g = 32$ or 16.
</details>

<details><summary>AQ.3</summary>

See the text for the proof. At $\alpha = 0$, $s_j = 1/B_j$: every weight channel has range 1, and the activations' ranges become $A_jB_j$, still dominated by the outliers. At $\alpha = 1$, $s_j = A_j$: every activation channel has range 1, but the weights' ranges become $A_jB_j$, so the outlier channels' weights become huge and the weights get hard to quantise. $\alpha = 1/2$ splits the difficulty evenly.
</details>

<details><summary>AQ.4</summary>

$6/4096 = 0.15\%$ of the multiply-adds. Speed is lost elsewhere: detecting outlier columns in every forward pass, gathering them into separate tensors, launching two matmuls, converting INT32 results to 16 bits and summing. For small and medium matrices those overheads exceed the INT8 saving.
</details>

<details><summary>AQ.5</summary>

$2\times80\times8\times128\times2 = 327{,}680$ bytes per token at 16 bits. A 128k-token sequence ($131{,}072$ tokens) needs $43$ GB. At 4 bits plus a 32-bit scale and zero point per 32 numbers (5 bits per number), it needs $43\times5/16 = 13.4$ GB.
</details>

<details><summary>AQ.6</summary>

See the text for the proof. Per token, the range spans about $-1$ to $11$, so the 2-bit step is $12/3 = 4$, and every ordinary channel of that token (all within $\pm1$) rounds to one or two levels. Per channel, the ordinary channel's range is at most 2, so its step is $2/3 = 0.67$; the outlier channel's own range is also 2 (the offset goes into its zero point), with the same step.
</details>

<details><summary>AQ.7</summary>

$\sqrt{2\ln(2\times4096/0.01)} = 5.2$. The bound must hold for every vector, with a union bound over all coordinates, so it is loose for typical ones. After rotation each coordinate is roughly Gaussian, and the largest absolute value of 1,024 independent standard Gaussians is typically about 3.4. The measured 2.9 is the median over tokens, slightly lower again, since the rotated coordinates of one token are not quite independent and have lighter tails than a Gaussian.
</details>

<details><summary>AQ.8</summary>

$\mathrm{rms}(\mathbf xR) = \lVert\mathbf xR\rVert/\sqrt d = \lVert\mathbf x\rVert/\sqrt d = \mathrm{rms}(\mathbf x)$, because $R$ is orthogonal. So $\mathrm{RMSNorm}(\mathbf xR) = \mathbf xR/\mathrm{rms}(\mathbf x) = \mathrm{RMSNorm}(\mathbf x)R$. If the embedding is multiplied by $R$ and every weight that reads from the residual stream by $R^\top$ (and every weight that writes to it by $R$), all the residual additions and norms commute with $R$, and the network computes the same function with a rotated residual stream: the rotation costs nothing at run time.
</details>

<details><summary>AQ.9</summary>

Tokens that do not yet fill a group of 32 cannot be quantised per channel, so they stay in 16 bits until the group is complete. With a window of up to 128 tokens, the extra memory is $128\times(1 - 5/16)\times131{,}072$ bytes, about 11.5 MB per sequence: negligible against a long context, and the most recent tokens, which attention often weights heavily, stay exact.
</details>

<details><summary>AQ.10</summary>

With score gap $\Delta$, the sink's weight is $e^\Delta/(e^\Delta + 999)$. Setting it to 0.99 gives $e^\Delta = 0.99\times999/0.01$, $\Delta = 11.5$. Scores are dot products divided by $\sqrt{d_h}$, so producing such a gap reliably, for every query, needs very large components in the sink's key or in the residual stream feeding it. Massive activations, which sit on the first token or on delimiter tokens, appear to serve this purpose; they act like a fixed bias in attention.
</details>

<details><summary>AQ.11</summary>

At batch 1 the step reads the weights: W4A16 reads $7.505\times10^9\times4.25/8 = 3.99$ GB in 1.19 ms; W8A8 reads 7.5 GB in 2.24 ms. W4A16 is faster: activations are tiny, so quantising them gains nothing. For a 4,096-token prefill, the arithmetic is $2\times7.505\times10^9\times4096 = 6.1\times10^{13}$ operations: 62 ms at 989 TFLOP/s for W4A16, and 31 ms for W8A8 on INT8 units. Weight-only quantisation suits latency-bound decoding; weight-and-activation quantisation suits compute-bound prefill and large batches. Production stacks often use both, or W4A8.
</details>

<details><summary>AQ.12</summary>

Expect a handful of dimensions, mostly the same ones in most layers after the first few, to exceed the threshold, more so in models of several billion parameters and above; very large values often appear on the first token. SmoothQuant should reduce the INT8 output error by several times, as in the toy layer (twelve times).
</details>
