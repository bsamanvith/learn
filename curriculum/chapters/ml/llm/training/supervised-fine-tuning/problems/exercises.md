# Exercises: supervised fine-tuning

Tiers: 🟢 warm-up · 🟡 core · 🔴 stretch · 🟣 proof · 🔁 callback · 💻 code.

### SF.1 🟢 Which tokens count?
A conversation has a 40-token system prompt, a 25-token user turn, a 120-token assistant turn, a 15-token user turn and an 80-token assistant turn, with 4 template tokens around each turn. Which tokens carry loss under standard masking, and how many are there if the end-of-turn token of each assistant turn is included?

### SF.2 🟣 Masking
Prove Proposition 1, including the multi-turn form.

### SF.3 🟡 Earlier turns
In a multi-turn conversation, the earlier assistant turns may have been written by a weaker model than the last one. What happens if you train on all of them, and what is the alternative?

### SF.4 🟣 Averaging
Prove Proposition 2. For response lengths 100, 100, 10 and 790, split into micro-batches $\{100, 100\}$ and $\{10, 790\}$, compute the weights under full-batch per-token averaging and under per-micro-batch averaging.

### SF.5 🟡 Long responses
For SFT on long chains of thought mixed with short chat answers, which normalisation would you choose, and what does each choice favour?

### SF.6 🟣 Packing
Prove Proposition 3. Then show that for a model with rotary position embeddings, restarting positions is unnecessary once the attention mask is block-diagonal. Why is it necessary with learned absolute position embeddings?

### SF.7 🟢 Padding
A batch has response lengths 100, 200, 300 and 1,000. What fraction of the computed tokens are real when padding to the longest?

### SF.8 🟡 Rows
10,000 examples averaging 520 tokens are packed into rows of 4,096 tokens. What is the least possible number of rows? If packing reaches 99.5% utilisation, how many rows are used?

### SF.9 🔴 Expected padding waste
Let example lengths be independent and exponential with mean $\mu$. Show that padding batches of $B$ to their longest example gives an expected utilisation of $1/H_B$, where $H_B = 1 + \tfrac12 + \dots + \tfrac1B$, and compute it for $B = 8$ and $B = 32$. Compare with the code's 36% and 22%.

### SF.10 🟡 New facts
Using Proposition 1, explain in terms of the conditional distribution $p_\theta(y \mid x)$ why fine-tuning on answers the model does not know can increase hallucination on other questions.

### SF.11 🔁 Cost
Tülu 3's SFT set has about 940,000 examples. If they average 700 tokens and training runs 2 epochs, how many tokens is that, and what fraction of a 15T-token pretraining run? Use <a href="/ml/llm/pretraining-and-scaling/">pretraining and scaling</a> to estimate the compute for an 8B model.

### SF.12 💻 Exact packing
In PyTorch, implement packing of three sequences into one row with a block-diagonal causal mask and restarted positions for a small transformer, and check that the logits match processing each sequence alone to within floating-point tolerance. Then remove the mask and measure how much the logits change.

---

## Solutions

<details><summary>SF.1</summary>

Only the two assistant turns' content: $120 + 80 = 200$ tokens, or 202 with each turn's end-of-turn token, which should be included so the model learns to stop. The system prompt, the user turns and all template tokens that open turns are masked.
</details>

<details><summary>SF.2</summary>

See the text for the proof.
</details>

<details><summary>SF.3</summary>

Training on all assistant turns imitates the weaker model's earlier answers too. The alternative is to mask every assistant turn except the last (or the ones known to be good), keeping earlier turns as context only. The cost is fewer supervised tokens per conversation.
</details>

<details><summary>SF.4</summary>

See the text for the proof. Per token over the batch: $(0.1, 0.1, 0.01, 0.79)$. Per micro-batch: $\tfrac12\cdot\tfrac{100}{200} = 0.25$ for each of the first two, $\tfrac12\cdot\tfrac{10}{800} = 0.006$ and $\tfrac12\cdot\tfrac{790}{800} = 0.494$ for the others. The two short-batch examples gain 2.5 times their weight.
</details>

<details><summary>SF.5</summary>

Per-token averaging gives each long chain of thought weight proportional to its length, so the model is dominated by them; per-sequence averaging gives each example equal say, so short answers matter as much, but each token of a long trace gets little gradient. A common compromise is per-token averaging with a fixed normaliser (the same constant for every batch), which keeps the weighting independent of batch composition.
</details>

<details><summary>SF.6</summary>

See the text for the proof. With rotary embeddings the attention score depends only on the offset between query and key positions (see <a href="/ml/llm/training/mid-training/">mid-training</a>), and offsets within an example are the same whether positions start at 0 or at $s$. So with the mask, the attention of each example is unchanged. With absolute embeddings, a token's input depends on its absolute position, so an example placed at offset $s$ would see different inputs.
</details>

<details><summary>SF.7</summary>

$1600/4000 = 40\%$.
</details>

<details><summary>SF.8</summary>

$5{,}200{,}000/4096 = 1{,}270$ rows at least (rounding up 1,269.5). At 99.5%: $1{,}269.5/0.995 \approx 1{,}276$ rows.
</details>

<details><summary>SF.9</summary>

The real tokens average $B\mu$ per batch, and the computed tokens are $B\,\mathbb E[\max]$. The maximum of $B$ independent exponentials with mean $\mu$ has mean $\mu H_B$ (the gaps between ordered exponentials are independent exponentials with means $\mu/B, \mu/(B-1), \dots, \mu$). The utilisation is $\mathbb E[\text{real}]/\mathbb E[\text{computed}]$ $= 1/H_B$: $1/2.718 = 36.8\%$ for $B = 8$ and $1/4.058 = 24.6\%$ for $B = 32$. The code's lognormal lengths give 36% and 22%, similar because both distributions have long tails.
</details>

<details><summary>SF.10</summary>

The masked loss fits $p_\theta(y \mid x)$ to the data whatever the model's internal evidence. For a known fact the model's representation already supports the answer, so a small change raises its probability. For an unknown fact the only way to fit it is to learn to produce confident answers in contexts where the evidence is weak, and that behaviour generalises: on other questions it does not know, the model now answers confidently instead of hedging.
</details>

<details><summary>SF.11</summary>

$940{,}000\times700\times2 \approx 1.3\times10^9$ tokens, about 0.009% of 15T. With about $6ND$ FLOPs: $6\times8\times10^9\times1.3\times10^9 \approx 6\times10^{19}$ FLOPs, a few hours on a few dozen GPUs, against roughly $7\times10^{23}$ for pretraining.
</details>

<details><summary>SF.12</summary>

A sketch: build position ids that restart at each example, and a boolean mask that is the causal mask restricted to blocks on the diagonal; pass both to the attention. The logits match to within about $10^{-6}$ in fp32. Without the mask, logits of the second and third examples change noticeably, while the first example's do not, since it has nothing before it.
</details>
