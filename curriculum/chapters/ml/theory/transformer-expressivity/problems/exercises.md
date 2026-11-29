# Exercises — What transformers can compute

🟢 warm-up · 🟡 core · 🔴 stretch · 🟣 proof · 🔁 callback · 💻 code. Solutions at the bottom.

---

### 1 🟢 How deep is the tree?
A balanced tree of pairwise permutation compositions needs how many rounds for $T = 10^6$ shuffles? How many chain-of-thought tokens does the step-by-step method write?

### 2 🟢 Majority in one head
Describe the query, key and value of one attention head, plus a feed-forward step, that output 1 if a bit string has more ones than zeros.

### 3 🟢 Precision for parity
Reading parity from $\cos(\pi n m)$ with $m$ rounded to $b$ bits works for every $k$ when $n < 2^b$ (exercise 8). How many bits does a sequence of a million tokens need?

### 4 🟢 Telling positions apart
A NoPE transformer gets $1/i$ at position $i$. How far apart are the values at positions 1000 and 1001? How many bits of precision does it take to distinguish them?

### 5 🟡 The weight bound in numbers
With scores bounded by $B = 2$ and $n = 1000$ positions, bound the largest attention weight. What does this say about a model that needs to copy one specific token's value exactly?

### 6 🟡 Sums modulo $m$ without order
Show that one head attending uniformly, plus a feed-forward layer, can compute $\sum_i x_i \bmod m$ for $x_i \in \{0, \dots, m-1\}$, given access to $n$. Why does no such argument work for $S_5$?

### 7 🟡 The chance-level bound
Suppose flipping any bit moves a model's logit by at most $\delta$. Show that for any input $x$ and bit $j$, the logistic losses on $x$ and $x \oplus e_j$ with parity labels sum to at least $2\log(1 + e^{-\delta/2})$, and deduce the expected loss is at least $\log 2 - \delta/4$. Evaluate for $\delta = 10/n$ at $n = 1000$.

### 8 🟣 When rounding is harmless
Let $m = k/n + e$ with $|e| \le 2^{-(b+1)}$. Prove that $\cos(\pi nm)$ has the sign of $(-1)^k$ whenever $n < 2^b$.

### 9 🟣 The parallel prefix
Show that for any associative operation, the products of all prefixes $g_1g_2\cdots g_t$, $t = 1, \dots, T$, can be computed in $\lceil\log_2 T\rceil$ rounds, each round combining pairs of already computed values in parallel.

### 10 🔁 Hard attention and parity
Using the fact that parity is not in AC⁰, explain why no fixed-depth transformer with unique hard attention computes parity for every length. Which assumption does Chiang and Cholak's construction drop?

### 11 🔴 Chain of thought for $S_5$
Design a chain of thought for composing $n$ permutations of five elements, in which each written token is one of 120 states. Argue that a constant-depth transformer can produce each next token, and say what its two attention heads look at.

### 12 💻 Sharper attention
In experiment 1, multiply the query and key matrices by 3. Does the change at the last position still fall like $1/n$? What happens to the constant? Explain, using the fact that this model has no positional encodings.

### 13 💻 Find the breaking point
For $b = 6, 8, 10, 12$, find the largest $n$ for which parity read from $b$-bit $k/n$ is at least 99% accurate. Compare with $2^b$.

### 14 🟡 Why absolute embeddings don't extrapolate
A model with learned absolute position embeddings is trained on sequences of length up to 512. What is its embedding for position 600? Explain why relative encodings or NoPE help, and why they don't guarantee length generalisation.

---

## Solutions

<details><summary>1</summary>

$\lceil\log_2 10^6\rceil = 20$ rounds. The step-by-step method writes $10^6$ intermediate states, one per shuffle: depth traded for length.
</details>

<details><summary>2</summary>

Give every position the same query and key (say zero), so the scores are equal and attention is uniform. Let the value be the bit itself. The head outputs $k/n$, the fraction of ones. A feed-forward layer outputs $\mathbb 1[k/n > \frac12]$, for example as a steep ReLU difference $\min(1, \max(0, c(k/n - \frac12)))$ with $c$ large enough to separate $k/n > \frac12$ from $k/n \le \frac12$ given the resolution $1/n$.
</details>

<details><summary>3</summary>

$n = 10^6 < 2^{20} \approx 1.05\times10^6$, so 20 bits suffice and 19 do not. This is why the realistic precision assumption is $O(\log n)$ bits, not $O(1)$.
</details>

<details><summary>4</summary>

$1/1000 - 1/1001 = 1/(1000\cdot1001) \approx 10^{-6}$, so about 20 bits. In general positions near $n$ need about $2\log_2 n$ bits to be told apart through $1/i$.
</details>

<details><summary>5</summary>

$a_{ik} \le e^{4}/1000 \approx 0.055$. No single token can get more than about 5% of the attention, so the head's output is always a blend; copying one token's value exactly needs scores that grow with $\log n$, i.e. larger weights or sharper attention as inputs get longer.
</details>

<details><summary>6</summary>

Attend uniformly with value $x_i$: the output is $\frac1n\sum_ix_i$. Multiplying by $n$ (available, for example, from a start token as $1/n$) gives the integer sum $s$, and the feed-forward layer computes $s \bmod m$, a fixed function on $\{0, \dots, n(m-1)\}$ (given enough width or a periodic activation). The answer depends only on the multiset of inputs. In $S_5$ the product depends on the order, and averaging forgets order, so a single average of per-token values cannot determine it; the code shows 57 different products from 200 reorderings of the same 12 elements.
</details>

<details><summary>7</summary>

Let the labels be $y = +1$ on $x$ and $-1$ on $x \oplus e_j$ (or the reverse, symmetrically), with logits $z$ and $z'$, $|z - z'| \le \delta$. The losses are $\log(1 + e^{-z}) + \log(1 + e^{z'}) \ge \log(1 + e^{-z}) + \log(1 + e^{z - \delta})$. The right side is convex in $z$ and symmetric about $z = \delta/2$, so it is minimised there, at $2\log(1 + e^{-\delta/2})$. Since $\log(1 + e^{-t}) \ge \log 2 - t/2$, this is at least $2\log 2 - \delta/2$. Pairing every input with its flip (for a fixed $j$) and averaging gives an expected loss of at least $\log 2 - \delta/4$. For $\delta = 0.01$: at least $0.6906$, against $\log 2 = 0.6931$ for guessing.
</details>

<details><summary>8</summary>

$\cos(\pi nm) = \cos(\pi k + \pi ne) = (-1)^k\cos(\pi ne)$. If $n < 2^b$ then $|\pi ne| \le \pi n2^{-(b+1)} < \pi/2$, so $\cos(\pi ne) > 0$ and the sign is $(-1)^k$. The code agrees: parity is at least 99% accurate up to $n = 64, 258, 1034, 4137$ for $b = 6, 8, 10, 12$, just above $2^b$, where only a few $k$ start to fail.
</details>

<details><summary>9</summary>

Hillis and Steele's scan. In round $r = 0, 1, \dots$, every position $t$ with $t > 2^r$ replaces its value $P_t$ by $P_{t-2^r}P_t$. By induction, after round $r$ position $t$ holds the product of $g_{\max(1, t-2^{r+1}+1)}\cdots g_t$: true for $r = -1$ (the single element), and the update joins two adjacent blocks of length $2^r$, which is valid by associativity. After $\lceil\log_2 T\rceil$ rounds every block reaches back to $g_1$. Each round is one parallel step, which an attention layer can implement by attending to position $t - 2^r$.
</details>

<details><summary>10</summary>

A fixed-depth transformer with unique hard attention can be simulated by AC⁰ circuits (Hahn; Hao, Angluin and Frank), since each hard attention step selects one position by comparisons that constant-depth unbounded fan-in circuits can do. Parity is not in AC⁰ (Furst, Saxe and Sipser; Håstad), so no such transformer computes it for every $n$. Chiang and Cholak use soft attention, which computes the exact average $k/n$, a threshold-like quantity outside AC⁰, together with layer normalisation to sharpen the result.
</details>

<details><summary>11</summary>

Write the state after each shuffle: token $t$ is the permutation $\pi_t = \sigma_t\circ\pi_{t-1}$. To write $\pi_t$ the model needs two things: the previous state $\pi_{t-1}$ (the token just written, found by a head that attends to the last generated position) and the $t$-th shuffle $\sigma_t$ in the input (found by a head that attends to the input position whose index matches the number of states written so far, which a counting head can supply). A feed-forward layer then looks up $\sigma_t\circ\pi_{t-1}$ in a fixed 120-by-120 table. Each step uses a constant number of layers, so $n$ tokens solve the problem with constant depth per token.
</details>

<details><summary>12</summary>

Still like $1/n$: the fitted exponent is $-1.006$. But the change is tiny, a mean of $2.2\times10^{-5}$ at $n = 16$ and $3.2\times10^{-7}$ at $n = 1024$, against 0.83 and 0.010 before. The model has no positional encodings, so every token with the same bit has the same key; sharper attention can only weight "the ones" against "the zeros", and within each group it still averages uniformly. Flipping one bit changes the group sizes by one, an $O(1/n)$ effect, and the sharp scores saturate the softmax so the output barely depends on those sizes at all. The lemma's $e^{2B}$ is only an upper bound on the constant. To make a single distant token matter, keys must single out positions, which is what hard attention, or positional information with scores growing like $\log n$, provides.
</details>

<details><summary>13</summary>

The code in solution 8: 64, 258, 1034 and 4137, against $2^b = 64, 256, 1024, 4096$. Exercise 8 guarantees correctness below $2^b$; slightly beyond it only a few $k$ have rounding errors large enough to flip the sign.
</details>

<details><summary>14</summary>

Position 600's embedding was never trained: it is whatever initialisation left (or it doesn't exist), so the model sees an input unlike anything in training. Relative encodings depend on offsets, most of which were seen, and NoPE gets position from the causal mask; neither has untrained parameters at new lengths. But longer inputs still change the statistics: attention spreads over more positions, so averages are diluted (the $1/n$ effect), and the learned algorithm may rely on shortcuts that only work at training lengths. Kazemnejad et al. found NoPE better on their tasks, not perfect.
</details>
