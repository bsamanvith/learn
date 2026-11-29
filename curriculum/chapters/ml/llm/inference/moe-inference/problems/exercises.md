# Exercises: serving mixture-of-experts models

Tiers: 🟢 warm-up · 🟡 core · 🔴 stretch · 🟣 proof · 🔁 callback · 💻 code. H100: 3.35 TB/s, 1,979 TFLOP/s in FP8 (989 in BF16). Mixtral: 32 layers, $d = 4096$, experts of three $4096 \times 14{,}336$ matrices, top 2 of 8, about 1.6B shared parameters. DeepSeek-V3: 58 MoE layers, $d = 7168$, 256 routed experts of 44M parameters, top 8, 37B active.

### MI.1 🟢 Counting Mixtral
How many parameters are in one expert, in all experts, and in the experts one token uses? Check the totals of 46.7B and 12.9B.

### MI.2 🟢 Experts touched
Use Proposition 1 for Mixtral at a batch of 4, and for DeepSeek-V3 at a batch of 32 tokens. In each case, what fraction of the experts' bytes does a step read?

### MI.3 🟣 Granularity at fixed sparsity
Prove Proposition 1. Then compare Mixtral with a model of the same total and active size that has 32 experts a quarter the size, top 8. Show that the fraction of expert bytes read at batch $B$ is the same for both. What changes when $k/E$ is fixed but $B$ is small, for the exact expression $(1 - k/E)^B$, as $E$ grows?

### MI.4 🟡 The threshold in BF16
Repeat Proposition 2 with BF16 weights ($b = 2$, $F = 989$ TFLOP/s). Why is the threshold the same as in FP8? What happens to it with 4-bit weights and FP8 arithmetic?

### MI.5 🟡 Mixtral's all-to-all
Mixtral is served with expert parallelism over 8 GPUs, one expert per GPU, 4,096 tokens per GPU, BF16 both ways. Using Proposition 3 with $G = 8$, how long do a forward pass's exchanges take over InfiniBand at 50 GB/s, and how long does its arithmetic take at peak FP8?

### MI.6 🟣 The busiest expert
Prove Proposition 4, including the bound $s^* \le \sqrt{2n\lambda} + 2\lambda/3$. Evaluate it with $E = 256$, $\delta = 1/2$ and $n = 16$, and compare with the simulated mean of 1.76 times the mean load. Why can the bound not be much tighter for $n = 2$?

### MI.7 🟡 Replicas for a hot expert
In a model with 256 experts and top 8, the hottest expert is chosen by 56% of tokens. What is its load relative to the mean? How many copies must it have for its per-copy load to be at most twice the mean, and how much extra memory is that for a DeepSeek-V3 expert in FP8?

### MI.8 🟣 Caching without locality
Prove Proposition 5. For Mixtral's routing in the code (popularities proportional to 3, 2, 1.5, 1.2, 1, 0.8, 0.6, 0.5, top 2), argue that the best static cache of 4 experts holds the 4 most popular, and explain why its simulated hit rate of 71% exceeds $4/8$.

### MI.9 🟡 The cost of misses
Mixtral at 4.25 bits per weight, PCIe at 25 GB/s. With an LRU cache hitting 70% of requests, how long do a token's fetches take? What hit rate gives 20 tokens per second if fetches are the only cost?

### MI.10 🟡 Move the data or the work?
A desktop CPU reads its DDR5 memory at 89.6 GB/s and computes at about 1 TFLOP/s. For one 4.25-bit Mixtral expert and a batch of $B$ tokens routed to it, compare computing on the CPU with copying the expert to the GPU over PCIe. At what batch does copying win?

### MI.11 🔁 Was it worth it?
On one H100 at batch 64, Mixtral decodes no faster than a dense 47B model (see <a href="/ml/llm/inference/batching-and-scheduling/">batching and scheduling</a> for why batch 64 is a normal operating point). Give three reasons to serve an MoE anyway.

### MI.12 💻 Prefetching
Extend <code>lru_hit</code> in <code>code/moe-inference.py</code> with a prefetcher that guesses the next token's experts correctly with probability $a$ (and otherwise guesses two random experts), and loads them in the background into a separate buffer of 2 slots. Plot the fraction of requests that wait on PCIe against $a$ for $C = 4$ and reuse 0.3.

---

## Solutions

<details><summary>MI.1</summary>

One expert: $3 \times 4096 \times 14{,}336 = 176.2$M. All experts: $32 \times 8 \times 176.2$M $= 45.1$B; with 1.6B shared, 46.7B. One token: $32 \times 2 \times 176.2$M $= 11.3$B experts, 12.9B in all.
</details>

<details><summary>MI.2</summary>

Mixtral at $B = 4$: $8(1 - 0.75^4) = 5.47$ experts, 68% of the expert bytes. DeepSeek-V3 at $B = 32$: $256(1 - (31/32)^{32}) = 163.3$ experts, 64%.
</details>

<details><summary>MI.3</summary>

See the text for the proof. The fraction read is $D(B)/E = 1 - (1 - k/E)^B$, which depends only on $k/E$: for both models $k/E = 1/4$, so both read 25%, 68%, 99% of their expert bytes at batches 1, 4, 16. Since total expert bytes are equal, the bytes read are equal. As $E$ grows at fixed $k/E$ the expression does not change at all; what changes is the variance of the number touched, which shrinks (and real routing correlations matter more). In the code's terms, granularity changes communication and balance, not weight reads.
</details>

<details><summary>MI.4</summary>

$bF/(2\beta)$ $= 2 \times 989/(2 \times 3.35)$ $= 295$: halving the arithmetic rate and doubling the bytes cancel. With 4-bit weights ($b = 0.5$) dequantised to FP8 arithmetic, the threshold halves to about 148 tokens per expert, so Mixtral would need about 590 sequences, still more than its caches allow on one GPU.
</details>

<details><summary>MI.5</summary>

Per token per layer: $2 \times 4096 \times (2 + 2) = 32$ KiB, times $7/8$ leaving the GPU: 28 KiB. For 4,096 tokens: 117 MB per layer, 2.35 ms at 50 GB/s; 32 layers: 75 ms. Arithmetic: $2 \times 12.9 \times 10^9 \times 4096 / 1979 \times 10^{12}$ $= 53$ ms. Communication exceeds arithmetic even for Mixtral, which is why it is usually served with tensor parallelism inside one node instead.
</details>

<details><summary>MI.6</summary>

See the text for the proof; $\sqrt{a + b} \le \sqrt a + \sqrt b$ gives $s^* \le \lambda/3 + \lambda/3 + \sqrt{2n\lambda}$. With $\lambda = \ln 512 = 6.24$ and $n = 16$: $s^* = 16.4$, so the bound is $(16 + 16.4)/16 = 2.02$ times the mean, against 1.76 simulated. For $n = 2$ the loads are small integers, close to Poisson; the maximum of 256 Poisson(2) variables is about 7, 3.4 times the mean. The bound gives 4.7: the $\lambda/3$ term, needed for the Poisson-like tail, dominates when $n$ is small.
</details>

<details><summary>MI.7</summary>

Mean share per expert $k/E = 8/256 = 3.1\%$; ratio $0.56/0.031 = 17.9$. For per-copy load at most twice the mean, it needs $\lceil 17.9/2 \rceil = 9$ copies, 8 extra. Each DeepSeek-V3 expert is about 44 MB per layer in FP8, so 8 extra copies in every one of 58 layers is about 20 GB; in practice only the layers where an expert is hot need copies.
</details>

<details><summary>MI.8</summary>

See the text for the proof. The hit rate is $\frac1k\sum_{j \in S}q_j$, which is maximised by the $C$ experts with the largest inclusion probabilities $q_j$; inclusion probability is increasing in popularity, so these are the 4 most popular. Their weights 3, 2, 1.5, 1.2 are 73% of the total 10.6. Drawing 2 with replacement would make the hit rate exactly that share; drawing without replacement flattens the inclusion probabilities slightly (the most popular expert cannot be drawn twice), giving the simulated 71%. It exceeds 50% because routing is not uniform.
</details>

<details><summary>MI.9</summary>

One expert: $176.2\text{M} \times 4.25/8 = 93.6$ MB, 3.74 ms. Misses per token: $64 \times 0.3 = 19.2$, so 72 ms, at most 14 tokens/s. For 20 tokens/s, 50 ms allows $50/3.74 = 13.4$ misses per token, a hit rate of $1 - 13.4/64 = 79\%$.
</details>

<details><summary>MI.10</summary>

CPU: reading the expert takes $93.6\text{ MB}/89.6\text{ GB/s} = 1.04$ ms, and computing $2 \times 176.2\text{M} \times B$ operations at 1 TFLOP/s takes $0.35B$ ms; the time is about $\max(1.04, 0.35B)$ ms. GPU: 3.74 ms to copy, then negligible compute; the hidden states moved are a few KiB. The CPU wins up to $B \approx 10$ tokens on this expert; beyond that, copying wins and is also shared by all the tokens.
</details>

<details><summary>MI.11</summary>

(1) Quality per training FLOP: Mixtral was trained and fine-tuned at the cost of a 13B model and performs like a much larger dense one. (2) Prefill and other compute-bound work runs at the active size: 3.6 times fewer operations than a dense 47B. (3) At large scale with expert parallelism, batches per expert are large enough to be compute-bound, where cost follows active parameters. And at batch 1 it is as fast as a 13B model, which matters for local use.
</details>

<details><summary>MI.12</summary>

A request waits only if it is in neither the cache nor the prefetch buffer. With $a = 0$ the wait fraction equals the LRU miss rate (30% at $C = 4$, reuse 0.3); it falls roughly in proportion to $1 - a$ for the misses the predictor covers, towards zero at $a = 1$. Eliseev and Mazur report that applying the next layer's router to the current hidden state guesses correctly often enough to hide a large part of the loading; the simulation shows how accurate a guess must be to matter.
</details>
