# Exercises: inference when memory is short

Tiers: 🟢 warm-up · 🟡 core · 🔴 stretch · 🟣 proof · 🔁 callback · 💻 code. Bandwidths: RTX 4090 1,008 GB/s; dual-channel DDR5 desktop 89.6 GB/s; M4 Max 546 GB/s; PCIe 4.0 ×16 32 GB/s; phone flash 4.2 GB/s sequential. The 70B model at 4.5 bits is 39.7 GB.

### LM.1 🟢 A budget
A 13B model has 40 layers and 40 attention heads of dimension 128, without grouped-query attention. How large are its weights at 4.5 bits, and its 16-bit KV cache for a 4,096-token context?

### LM.2 🟢 A ceiling
What is the batch-1 decoding ceiling for the 8B model at 4.5 bits (4.5 GB) on an M4 Max? And for the 8B model at 16 bits?

### LM.3 🟣 How much must go on the GPU?
Prove Proposition 2. For the RTX 4090 with DDR5, what fraction $g$ of the weights must be on the GPU for twice the CPU's speed, and for five times?

### LM.4 🟡 More block formats
Q3_K stores 256 weights at 3 bits in 16 blocks, each with a 6-bit scale, plus one 16-bit super-scale. Q5_K stores 256 weights at 5 bits in 8 blocks, each with a 6-bit scale and 6-bit minimum, plus a 16-bit super-scale and super-minimum. Compute their bits per weight.

### LM.5 🟣 The streaming crossover
Prove Proposition 3. Show that with $S = Nb/8$ the crossover batch does not depend on $N$, and evaluate it for $b = 16$ and $b = 4.5$ on an RTX 4090 (about 165 TFLOP/s) over PCIe 4.0.

### LM.6 🟡 Where does the cache go?
Streaming the 70B model to a batch of 256 sequences of 1,024 tokens each: how large is their 16-bit KV cache (320 KiB per token)? Where can it live, and what does that do to the step time?

### LM.7 🟡 Time to first token
A desktop CPU sustains about 1 TFLOP/s and 89.6 GB/s. With the 8B model at 4.5 bits, how long does it take to process a 2,000-token prompt, and then to generate a 500-token answer? Repeat the prefill for a GPU with 27 TFLOP/s.

### LM.8 🟣 Windowing with one rate
Prove Proposition 4. If every neuron fires with the same probability $p$, show that (reads per token) $= p\,(1 - \text{DRAM fraction})$. Evaluate both for $p = 0.05$ and a window of 5. Why does a skewed distribution of rates do better?

### LM.9 🟡 Why bundle?
Model a flash read as costing a latency $L = 100\,\mu$s, with 32 reads in flight at once, plus bytes over 4.2 GB/s. Compare reading 236 MB per token in 8 KiB pieces with reading it in 16 KiB bundles.

### LM.10 🔁 Experts in CPU memory
DeepSeek-V3 has 671B parameters, 37B active per token. At 4.5 bits, how much memory do all its weights need, and how many bytes does a token read? Assuming the active weights are read from CPU memory, give the ceiling on a desktop (89.6 GB/s) and on a server with about 300 GB/s. (Compare <a href="/ml/arch/mixture-of-experts/">mixture of experts</a>.)

### LM.11 🔴 Overlapping two requests
With $g = 0.53$ of the 70B model on the RTX 4090, a single request cannot overlap GPU and CPU work, since layers run in order. With two independent requests, the GPU can run request A's layers while the CPU runs request B's. Bound the combined throughput. Why is the gain small?

### LM.12 💻 Check the ceiling
Run llama.cpp's benchmark on a model of your choice at Q8_0, Q4_K_M and Q2_K. Compare each measured decoding speed with bandwidth divided by file size, using your machine's memory bandwidth (measure it with a simple copy benchmark). What fraction of the ceiling do you reach, and does it depend on the format?

## Solutions

<details><summary>LM.1</summary>

Weights: $13\times10^9\times4.5/8 = 7.3$ GB. Cache per token: $2\cdot40\cdot40\cdot128\cdot2$ $= 819{,}200$ bytes (800 KiB), so 4,096 tokens take 3.1 GiB. Without grouped-query attention the cache is 6 times larger per token than the 8B model's, although the model is less than twice the size.
</details>

<details><summary>LM.2</summary>

$546/4.5 = 121$ tokens/s at 4.5 bits, and $546/16.1 = 34$ at 16 bits. Fewer bits per weight is directly more speed.
</details>

<details><summary>LM.3</summary>

See the text for the proof. With $r$ $= B_{\text{CPU}}/B_{\text{GPU}}$ $= 0.089$, a speed-up $\sigma$ needs $1 - g(1 - r) = 1/\sigma$, so $g = (1 - 1/\sigma)/(1 - r)$: $g = 0.55$ for $2\times$ and $g = 0.88$ for $5\times$. A 24 GB card holds $g = 0.53$, just short of doubling.
</details>

<details><summary>LM.4</summary>

Q3_K: $(256\cdot3 + 16\cdot6 + 16)/256$ $= 880/256$ $= 3.4375$. Q5_K: $(256\cdot5 + 8\cdot12 + 32)/256$ $= 1408/256$ $= 5.5$.
</details>

<details><summary>LM.5</summary>

See the text for the proof. The crossover is $B^*$ $= SF/(2NB_{\text{PCIe}})$ $= bF/(16B_{\text{PCIe}})$, independent of $N$: both transfer and compute scale with $N$. For $b = 16$: $16\cdot165\times10^{12}/(16\cdot32\times10^9)$ $= 5{,}156$. For $b = 4.5$: 1,450. Quantising the weights cuts the transfer and so lowers the batch needed to keep the GPU busy, but only if the GPU can compute on dequantised weights at full speed.
</details>

<details><summary>LM.6</summary>

$256\times1024\times327{,}680$ bytes $= 85.9$ GB, twice the 4.5-bit weights. It cannot stay on a 24 GB card, so it must be kept in CPU memory and streamed too: each step reads every sequence's cache, so the transfer per step grows with the batch, and the linear growth of throughput in Proposition 3 stops much earlier. FlexGen's optimiser decides what fraction of weights, cache and activations to put on the GPU, in CPU memory and on disk.
</details>

<details><summary>LM.7</summary>

Prefill: $2\times8\times10^9\times2000$ $= 3.2\times10^{13}$ FLOPs, so 32 s at 1 TFLOP/s, and 1.2 s at 27 TFLOP/s. Decoding: about $89.6/4.5 = 20$ tokens/s, so 500 tokens take 25 s. On the CPU the user waits longer for the first token than for the whole answer.
</details>

<details><summary>LM.8</summary>

See the text for the proof. With one rate, DRAM fraction $c = 1 - (1-p)^k$ and reads $p(1-p)^k = p(1 - c)$. For $p = 0.05$, $k = 5$: $c = 0.226$ and reads $0.0387$, a saving of only 23% for holding 23% of the MLP. With skewed rates, the neurons that fire often, which account for most reads, are almost always in the window, while the rarely firing ones, most of the MLP, are almost never cached. The cache is spent where reads are; in the code a 15.5% window saves 32% of the reads.
</details>

<details><summary>LM.9</summary>

8 KiB pieces: $236\times10^6/8192 = 28{,}800$ reads, costing $28{,}800\times100\,\mu\text{s}/32 = 90$ ms of latency, plus 56 ms of transfer: 146 ms. Bundles of 16 KiB halve the number of reads: 45 + 56 = 101 ms. Real flash also transfers faster for larger reads; the paper measured throughput rising steeply with chunk size up to tens of KiB.
</details>

<details><summary>LM.10</summary>

All weights: $671\times10^9\times4.5/8 = 377$ GB, which needs a large-memory workstation or server. Per token: $37\times10^9\times4.5/8 = 20.8$ GB. Ceilings: $89.6/20.8 = 4.3$ tokens/s on a desktop and $300/20.8 = 14$ on the server. Keeping attention and the shared expert on the GPU reduces the CPU-side bytes and raises these numbers.
</details>

<details><summary>LM.11</summary>

GPU time per token $0.53\times39.7/1008 = 21$ ms; CPU time $0.47\times39.7/89.6 = 208$ ms. Pipelining two requests, each resource works on one request while the other works on the other, so the combined throughput is at most $1/\max(21, 208)\text{ ms} = 4.8$ tokens/s, against 4.35 for one request. The CPU part is the bottleneck and the GPU sits idle 90% of the time; overlap cannot help a stage that already takes almost all the time.
</details>

<details><summary>LM.12</summary>

Use <code>llama-bench</code> with the default prompt and generation lengths, and compute bandwidth divided by the GGUF file size. Expect 60–85% of the ceiling for decoding. Very low-bit formats sometimes reach a smaller fraction, because dequantisation adds compute that begins to matter. Prompt processing speed is set by FLOPs and will not follow the bandwidth ceiling at all.
</details>
