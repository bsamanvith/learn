# Exercises: FlashAttention

Tiers: 🟢 warm-up · 🟡 core · 🔴 stretch · 🟣 proof · 🔁 callback · 💻 code. Unless a problem says otherwise, use one layer of the 8B model (32 query heads and 8 KV heads of size $d = 128$, 16-bit) on an H100 ($\pi = 989$ TFLOP/s, $\beta = 3.35$ TB/s, 132 processors).

### FA.1 🟢 The matrix that isn't stored
How large is one layer's score matrix at $N = 32{,}768$ tokens, for one sequence? Compare it with the H100's 80 GB.

### FA.2 🟢 By hand
One query has scores $(2, 0, 4)$ against values $(1, 2, 3)$. Process the first two keys as one block and the third as a second block, keeping $(m, \ell, a)$, and check the result against the direct softmax average.

### FA.3 🟡 How much traffic is saved?
Show that the ratio of standard to tiled HBM traffic is $\Theta(M/d^2)$ for $N\gg d$. Evaluate it for $d = 128$ and $M = 10^5$ words. What happens for $d = 256$?

### FA.4 🟣 The monoid, carefully
Prove Theorem 2, including the cases where one argument is the identity $(-\infty, 0, \mathbf 0)$ (with the convention $e^{-\infty} = 0$). Show that $\oplus$ is associative on all triples of the form $(m, \ell, \mathbf a)$ with $\ell \gt 0$, not only on summaries of sets.

### FA.5 🟣 The softmax backward
Let $\mathbf p = \operatorname{softmax}(\mathbf s)$ and $\mathbf o = \sum_jp_j\mathbf v_j$. Derive $\partial p_j/\partial s_k = p_j(\delta_{jk} - p_k)$, then show that the gradient of a loss with respect to $s_j$ is $p_j(\mathrm dp_j - D)$ with $D = \sum_k p_k\,\mathrm dp_k = \mathrm d\mathbf o\cdot\mathbf o$.

### FA.6 🟡 The causal saving
With $T\times T$ tiles and a causal mask, how many tiles must be computed? What fraction of the full work is that for $T = 64$? Why is it slightly more than one half?

### FA.7 🟡 Small heads
Repeat the exponential-versus-matmul calculation for head size $d = 64$. What does it say about FlashAttention-2's efficiency on H100s for models with small heads, and why does overlap matter more for them?

### FA.8 🔴 Rotating away outliers
Let $H$ be a $d\times d$ orthogonal matrix. Show that $(QH)(KH)^\top = QK^\top$. Then let $H$ be the normalised Hadamard matrix ($H_{ij} = \pm1/\sqrt d$) and $\mathbf x = (c, 0, \dots, 0)$: compute $\max_i|x_i|/\text{rms}(\mathbf x)$ before and after rotation. Why does this help a quantiser that uses one scale per block?

### FA.9 🟡 FlashDecoding's overhead
A cache of $t = 65{,}536$ tokens is split into $s = 17$ chunks per head. Compare the words read to compute the chunk summaries with the words written and read to merge them. Is the merge's cost significant?

### FA.10 🔁 Decode attention without splitting
For batch 1 at context 65,536, the 8B model's cache is 8.6 GB. How long does reading it take at full bandwidth? Suppose instead each processor can draw at most twice its 1/132 share of bandwidth, and only 8 processors work. How long would attention then take, and how does that compare with reading the weights?

### FA.11 🟣 Why the lower bound is "for all $M$"
Show that any algorithm computing $O$ exactly must move $\Omega(Nd)$ words. Deduce that no algorithm can move $o(N^2d^2/M)$ words for every $M\in[d, Nd]$. Explain why this does not rule out an algorithm beating $N^2d^2/M$ for some particular $M$, and what kind of argument (Hong and Kung's) would be needed for that.

### FA.12 💻 A tiled kernel
Using `code/flashattention.py` as a reference, write the tiled causal forward pass in a GPU language you can run (Triton, or JAX with Pallas), with block sizes as parameters. Check it against the reference to $10^{-3}$ in bfloat16, then time it against a standard implementation for $N$ from 1,024 to 16,384 and plot the ratio.

### FA.13 🔴 Ring attention
$P$ GPUs each hold $N/P$ queries and the matching $N/P$ keys and values (all 32 heads). In each of $P$ steps every GPU computes attention between its queries and the key–value block it holds, then passes that block to its neighbour. Find the smallest $N/P$ for which the transfer of a block can be hidden behind the computation, over NVLink (450 GB/s) and over a 400 Gb/s network (50 GB/s). Ignore the causal mask.

## Solutions

<details><summary>FA.1</summary>

$32\times32{,}768^2\times2$ bytes $= 68.7$ GB per layer per sequence, nearly the whole of an H100's memory, before weights, caches or other layers. Standard attention at this length is impossible without tiling of some kind.
</details>

<details><summary>FA.2</summary>

Block 1: $m = 2$, $\ell = 1 + e^{-2} = 1.1353$, $a = 1 + 2e^{-2} = 1.2707$, running output 1.119. Block 2: $m' = 4$, $\ell' = 1$, $a' = 3$. Merge with $\mu = 4$: $\ell = 1.1353e^{-2} + 1 = 1.1537$, $a = 1.2707e^{-2} + 3 = 3.1720$, output $3.1720/1.1537 = 2.750$. Directly: weights $e^{-2}, e^{-4}, 1$ give $(0.1353 + 2\times0.0183 + 3)/1.1537 = 2.750$.
</details>

<details><summary>FA.3</summary>

Standard traffic is $\Theta(N^2)$ (the $N^2$ terms dominate) and tiled is $\Theta(N^2d^2/M)$, so the ratio is $\Theta(M/d^2)$. For $d = 128$, $M = 10^5$: about 6. For $d = 256$ it falls to about 1.5, and the blocks get so thin ($M/(4d) \approx 100$ rows) that the advantage nearly disappears in this model. This is one reason head sizes above 128 are rare, and why FlashAttention-3 targets Hopper's larger shared memory.
</details>

<details><summary>FA.4</summary>

If $x = (-\infty, 0, \mathbf 0)$ then $\mu = m'$, $e^{m-\mu} = 0$ and $e^{m'-\mu} = 1$, so $x\oplus y = y$; by symmetry $y \oplus x = y$. For general triples, map $(m, \ell, \mathbf a)$ to the pair $(\ell e^m, \mathbf a e^m)$, which is what the triple represents (the unnormalised sums with the shift undone). Under this map $\oplus$ becomes ordinary addition: $e^{\mu}(e^{m-\mu}\ell + e^{m'-\mu}\ell') = \ell e^m + \ell'e^{m'}$, and likewise for $\mathbf a$. Addition is associative and commutative, and the map is injective once $m$ is fixed by $\mu = \max$; so $\oplus$ is associative and commutative on all triples with $\ell\gt0$, with the first component always the running maximum. (The shift by $m$ exists only to keep the numbers representable.)
</details>

<details><summary>FA.5</summary>

$p_j = e^{s_j}/Z$ with $Z = \sum_ke^{s_k}$, so $\partial p_j/\partial s_k = \delta_{jk}p_j - e^{s_j}e^{s_k}/Z^2 = p_j(\delta_{jk} - p_k)$. With $\mathrm dp_j = \partial\mathcal L/\partial p_j$, $\partial\mathcal L/\partial s_k = \sum_j \mathrm dp_j\,p_j(\delta_{jk} - p_k) = p_k(\mathrm dp_k - \sum_jp_j\mathrm dp_j) = p_k(\mathrm dp_k - D)$. Since $\mathbf o = \sum p_j\mathbf v_j$, $\mathrm dp_j = \mathrm d\mathbf o\cdot\mathbf v_j$, so $D = \mathrm d\mathbf o\cdot\sum_jp_j\mathbf v_j = \mathrm d\mathbf o\cdot\mathbf o$.
</details>

<details><summary>FA.6</summary>

Tiles on or below the diagonal: $T(T+1)/2$, a fraction $(T+1)/(2T)$ of $T^2$, which is 50.8% for $T = 64$. The diagonal tiles are computed in full but are only half needed, so the useful fraction is exactly $1/2 + O(1/T)$; the extra $1/(2T)$ is the diagonal's masked half.
</details>

<details><summary>FA.7</summary>

$989/(3.9\times4\times64) = 0.99$: the exponentials take as long as the matmuls. Run in turn, softmax would take half the time and cap utilisation near 50%. Overlapping softmax with matmuls, as FlashAttention-3 does, is what recovers it; for small heads it is the difference between half and most of peak.
</details>

<details><summary>FA.8</summary>

$(QH)(KH)^\top = QHH^\top K^\top = QK^\top$ since $HH^\top = I$. Before rotation, $\max|x_i| = c$ and $\text{rms} = c/\sqrt d$, a ratio of $\sqrt d$ (11.3 for $d = 128$). After, every entry of $H\mathbf x$ is $\pm c/\sqrt d$, so the ratio is 1. A block quantiser sets its scale from the largest entry; with one outlier, all other entries are rounded on a grid $\sqrt d$ times coarser than their size warrants. Rotation spreads the outlier evenly, so the grid fits all entries.
</details>

<details><summary>FA.9</summary>

Computing chunk summaries reads the whole cache: $2td = 1.68\times10^7$ words per head. The merge writes and reads $s$ summaries of $d + 2$ words: $2\times17\times130 = 4420$ words, about 0.03% of the cache reads. The merge is negligible; the split costs essentially nothing and buys full use of the GPU.
</details>

<details><summary>FA.10</summary>

At full bandwidth: $8.6/3.35 = 2.56$ ms. With 8 processors each limited to $2\times3.35/132 = 0.051$ TB/s, the aggregate is 0.41 TB/s and the read takes 21 ms, nearly five times the 4.48 ms weight read. Without splitting, attention would dominate a long-context decode step at batch 1.
</details>

<details><summary>FA.11</summary>

$O$ depends on every entry of $Q$, $K$ and $V$ (changing any one entry generically changes the output), so every input word must be read at least once: $\Omega(Nd)$. At $M = Nd$, $N^2d^2/M = Nd$, so an algorithm with $o(N^2d^2/M)$ traffic for every $M$ would beat $\Omega(Nd)$ at that $M$, a contradiction. This only rules out uniform improvement. To show $\Omega(N^2d^2/M)$ at a particular $M\ll Nd$, one argues as Hong and Kung did for matrix multiplication: split any execution into phases of $M$ transfers, show that a phase can complete only $O(M^2/d)$ of the $N^2$ query–key products given $O(M)$ words in fast memory, and count phases.
</details>

<details><summary>FA.12</summary>

A Triton kernel has a program per (batch, head, query block), loads its $Q$ block, loops over key blocks up to the diagonal with `tl.dot` for $QK^\top$ and $PV$, keeps $m$, $\ell$ and the accumulator in registers, and writes $O$ and $L$ at the end. Expect agreement to about $10^{-3}$ in bfloat16 (both implementations round), and speed-ups that grow with $N$, since the standard implementation's traffic grows like $N^2$.
</details>

<details><summary>FA.13</summary>

Per step a GPU computes $4(N/P)^2d$ FLOPs per head, $4(N/P)^2dh$ in all, and sends $2(N/P)dh$ words of keys and values, $4(N/P)dh$ bytes. Transfer hides behind computation when $4(N/P)^2dh/\pi \ge 4(N/P)dh/\beta_\text{link}$, i.e. $N/P \ge \pi/\beta_\text{link}$. Over NVLink: $989\times10^{12}/450\times10^9 = 2198$ tokens per device. Over 50 GB/s: 19,780 tokens. Ring attention across nodes therefore needs very long sequences per device, or the overlap fails.
</details>
