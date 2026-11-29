# Exercises: paged attention and prefix caching

Tiers: 🟢 warm-up · 🟡 core · 🔴 stretch · 🟣 proof · 🔁 callback · 💻 code. Unless a problem says otherwise, use the 8B model ($N_\text{matmul} = 7.505$B, $\kappa = 131{,}072$ bytes per token) on an H100 ($\pi = 989$ TFLOP/s, $\beta = 3.35$ TB/s) with 449,676 tokens of cache memory.

### PA.1 🟢 Reservation waste
A system reserves 4,096 tokens per request. Prompts average 1,000 tokens and answers 500. What fraction of the reserved memory holds tokens at a random moment, and how many requests fit?

### PA.2 🟢 One sequence
A sequence has 1,000 tokens and blocks hold 16. How many blocks does it use, and how many token slots are wasted? What if it has 1,008?

### PA.3 🟡 Block bytes
A 70B model has 80 layers, 8 KV heads of size 128 and a 16-bit cache. How many bytes does one token's cache take in one layer, and in all layers? How large is a 16-token block per layer? Is that big enough to read efficiently from HBM?

### PA.4 🟣 Exactness, and floating point
Prove Theorem 2. Then explain why a kernel that visits blocks in physical order rather than logical order could produce a result that differs in the last bits, and why serving engines care (hint: reproducibility of greedy decoding).

### PA.5 🟣 When is the waste $(b-1)/2$?
Prove Proposition 3. Then show that if $n$ is geometric with mean $m$, the distribution of $n \bmod b$ tends to uniform as $m/b\to\infty$, and compute the exact expected waste for $b = 16$, $m = 200$.

### PA.6 🟡 Beam search
Beam search with 4 beams runs on a 500-token prompt for 100 steps. Suppose that at the end the 4 beams agree on the first 90 generated tokens and differ only in the last 10. How many tokens of cache do separate copies use, and how many do shared blocks (ignoring partial blocks)?

### PA.7 🟣 Chained keys
Prove Proposition 5. Then derive its birthday bound: show that $n$ independent uniform $k$-bit keys are all distinct with probability exactly $\prod_{i=0}^{n-1}(1 - i/2^k)$, and that this is about $e^{-n^2/2^{k+1}}$ when $n$ is much smaller than $2^{2k/3}$.

### PA.8 🟡 How many bits?
A provider expects to hash $10^{12}$ blocks over a model's lifetime and wants the chance of any collision below $10^{-12}$. How many key bits are needed? Is a 64-bit hash enough? A 128-bit one?

### PA.9 🟡 What a prefix hit saves
A request has a 1,500-token cached system prompt followed by 200 new tokens. Compute its prefill time with and without the prefix cache (ignore attention FLOPs). Why is the speed-up smaller than $1700/212$?

### PA.10 🔴 Swap or recompute
Find the effective PCIe bandwidth above which swapping a preempted sequence beats recomputing it (per token, counting swap-out and swap-in, and ignoring attention FLOPs in the recomputation). How does the answer change for a model with grouped-query attention cut from 8 to 2 KV heads? Which option does a long context favour, once attention FLOPs are included?

### PA.11 🔁 Which limit binds?
In the worked example, paging raised the memory limit to about 726 sequences, and the 20 ms TPOT target capped the batch at 648. Redo the comparison for a 30 ms target. Which limit binds now?

### PA.12 💻 A block manager
Write a block manager with a free list, per-sequence block tables, reference counts, copy-on-write `fork`, and a prefix cache keyed by chained SHA-256 hashes with LRU eviction of unreferenced blocks. Test it by checking that attention computed through the tables matches a contiguous reference for random forks and appends, and that the free-block count returns to its starting value after every sequence ends.

### PA.13 🔴 Hash table or radix tree
Compare block-hash prefix caching with a token-level radix tree for a prompt of $P$ tokens whose longest cached prefix has $\ell$ tokens. How many tokens of reuse does each find, how many lookups or comparisons does each make, and what does the radix tree need in order to reuse a partial block?

## Solutions

<details><summary>PA.1</summary>

$(1000 + 250)/4096 = 30.5\%$. Only $\lfloor449{,}676/4096\rfloor = 109$ requests fit, while their actual contents would allow $449{,}676/1250 \approx 360$.
</details>

<details><summary>PA.2</summary>

$\lceil1000/16\rceil = 63$ blocks, holding 1,008 slots, so 8 are wasted. With 1,008 tokens, 63 blocks are exactly full: no waste. The 1,009th token needs a 64th block, wasting 15.
</details>

<details><summary>PA.3</summary>

Per layer: $2\times8\times128\times2 = 4096$ bytes (keys and values, 8 heads, 128 dimensions, 2 bytes). All layers: $80\times4096 = 320$ KiB per token. A 16-token block is 64 KiB per layer, split into 8 heads of 8 KiB of keys and 8 KiB of values. Contiguous runs of several KiB are far above the size at which HBM transfers become efficient (hundreds of bytes per group of threads), so the gather costs little.
</details>

<details><summary>PA.4</summary>

The proof is in the text: attention depends only on the set of $(\mathbf k_j, \mathbf v_j)$, positions live inside the keys, and an injective table visits each pair once. Floating-point addition is not associative, so summing the same terms in a different order can change the last bits of the normaliser and the weighted sum. If physical placement varied between runs (it does, with the allocator's state), a kernel that summed in physical order would make greedy decoding nondeterministic: two runs of the same prompt could diverge after a near-tie between tokens. Summing in logical order makes the result independent of placement.
</details>

<details><summary>PA.5</summary>

Proposition 3's proof is in the text. If $P(n = k) = (1-q)q^{k-1}$ with $q = 1 - 1/m$, then $P(n \bmod b = r)$ is proportional to $\sum_{j\ge0} q^{r + jb - 1}$ for $r = 1, \dots, b$ (writing residue 0 as $b$), i.e. to $q^{r}$, and $q^{r}/q^{1}\to 1$ uniformly in $r\le b$ as $m/b \to \infty$. Exactly, with $q = 0.995$ and $b = 16$, the waste $16 - r$ for residue $r \in \{1, \dots, 16\}$ has mean $\sum_r (16-r)q^r/\sum_r q^r = 7.61$, against 7.5 for the uniform case: short residues are slightly likelier, because the geometric law decreases.
</details>

<details><summary>PA.6</summary>

Separate: $4\times(500 + 100) = 2400$ tokens. Shared: the prompt and 90 common tokens once, plus 10 per beam: $500 + 90 + 40 = 630$ tokens, a 74% saving. (Partial blocks add at most 15 tokens per branch point.) Beam search's real history is a tree, and paging stores exactly the tree.
</details>

<details><summary>PA.7</summary>

The induction is in the text. For the bound, the probability that $n$ independent uniform keys from $N = 2^k$ values are distinct is exactly $\prod_{i=0}^{n-1}(1 - i/N)$. Taking logs and using $\log(1 - x) = -x + O(x^2)$, this is $\exp(-n(n-1)/(2N) + O(n^3/N^2))$, which is $e^{-n^2/2^{k+1}}$ to leading order when $n^3 \ll N^2$.
</details>

<details><summary>PA.8</summary>

We need $n^2/2^{k+1} < 10^{-12}$ with $n = 10^{12}$, so $2^{k+1} > 10^{36}$, $k + 1 > 119.6$, $k \ge 119$. A 64-bit hash would almost surely collide ($n^2/2^{65}\approx 2.7\times10^{4}$); a 128-bit one gives about $1.5\times10^{-15}$. SHA-256 leaves an enormous margin and also resists deliberately crafted collisions.
</details>

<details><summary>PA.9</summary>

Without the cache: $2\times7.505\times10^9\times1700/989\times10^{12} = 25.8$ ms (compute bound). With it, only 200 new tokens plus the 12-token partial block are prefilled: 212 tokens, whose FLOPs take 3.2 ms, but a pass must still read all the weights, 4.48 ms. At 212 tokens prefill is bandwidth bound (below the 295-token ridge), so the time is 4.48 ms and the speed-up is 5.8×, not 8×. In a busy server these 212 tokens would ride along in a step with other work, and the marginal cost would be close to the 3.2 ms of arithmetic.
</details>

<details><summary>PA.10</summary>

Swap wins when $2\kappa/\beta_\text{eff} \lt 2N_\text{matmul}/\pi$, i.e. $\beta_\text{eff} \gt \kappa\pi/N_\text{matmul} = 131{,}072\times989\times10^{12}/7.505\times10^9 = 17.3$ GB/s. PCIe 4's practical 20–25 GB/s is just above this, and PCIe 5 is well above. With 2 KV heads, $\kappa$ falls fourfold and the threshold to 4.3 GB/s: swapping wins easily. Attention FLOPs make recomputation grow with context ($4n_\text{layer}n_hd_h t$ per token, quadratic in total), while swapping stays linear, so long contexts favour swapping.
</details>

<details><summary>PA.11</summary>

$(30 - 4.48)/0.02395 = 1066$ sequences, above the memory limit of 726. Memory binds again. Looser latency targets make memory, and so paging and cache compression, matter more.
</details>

<details><summary>PA.12</summary>

A reference solution has a `BlockManager` with `allocate(seq)`, `append(seq)` (taking a block when `len % b == 0`, copying on write when the last block's count exceeds 1), `fork(parent) -> child` (copying the table, incrementing counts), `free(seq)` (decrementing counts, moving zero-count cached blocks to an LRU list instead of the free list), and `lookup(tokens)` (walking chained keys until the first miss). The invariant to test: the sum over blocks of reference counts equals the total length of all block tables, and free plus cached plus referenced blocks equals the pool size.
</details>

<details><summary>PA.13</summary>

Block hashing reuses $b\lfloor\ell/b\rfloor$ tokens, losing up to $b-1$, and makes up to $\lceil P/b\rceil$ hash-table lookups (each hashing $b$ tokens, so $O(P)$ work in all). A radix tree finds all $\ell$ tokens with $O(\ell)$ comparisons down the tree. To reuse a partial block the radix tree must either share it with copy-on-write (the new request will append to it) or copy the matched part into a new block; SGLang stores the cache in token-granularity pages so that any split point is a block boundary.
</details>
