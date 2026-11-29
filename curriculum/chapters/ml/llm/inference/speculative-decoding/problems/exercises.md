# Exercises: speculative decoding and multi-token prediction

Tiers: 🟢 warm-up · 🟡 core · 🔴 stretch · 🟣 proof · 🔁 callback · 💻 code. Where a cost model is needed, use the 8B model ($N_\text{matmul} = 7.505$B, 16-bit weights, $\kappa = 131{,}072$ bytes per token of cache) on an H100 ($\pi = 989$ TFLOP/s, $\beta = 3.35$ TB/s).

### SD.1 🟢 Acceptance rate
For $p = (0.6, 0.3, 0.1)$ and $q = (0.4, 0.4, 0.2)$, compute $\alpha$, the residual distribution, and the probability that each drafted token is accepted.

### SD.2 🟢 Tokens per pass
With $\alpha = 0.7$ and $\gamma = 3$, what is the expected number of tokens per target pass? What is the most you could ever get with $\alpha = 0.7$, however long the draft?

### SD.3 🟣 One token
Prove Theorem 1, including the identity $\sum_x(p(x) - q(x))_+ = 1 - \sum_x\min(p(x), q(x))$.

### SD.4 🟣 The wrong fallback
Suppose that on rejection you sample the replacement from $p$ instead of from the residual. Compute the output distribution in general, and for the worked example ($p = (0.5, 0.3, 0.2)$, $q = (0.2, 0.5, 0.3)$). Which tokens are over-represented?

### SD.5 🟡 Choosing $\gamma$
For $\alpha = 0.7$ and draft cost $c = 0.1$, tabulate the speed-up for $\gamma = 1, \dots, 8$ and find the best $\gamma$. How does the answer compare with $\alpha = 0.9$ at the same cost?

### SD.6 🟡 Greedy speculation
Both models decode greedily. Show that the output is identical to the target's greedy output, and that the number of tokens per pass is one more than the length of the longest prefix on which the draft's argmax agrees with the target's.

### SD.7 🔴 The break-even batch
With $\alpha = 0.8$, $\gamma = 4$, $c = 0.05$ and contexts of 256 tokens, find the batch size at which speculative decoding stops raising throughput under the chapter's cost model (each sequence verifies $\gamma + 1$ tokens per pass; a draft step costs $c$ times a one-token target step at the same batch). Explain why at 2,048-token contexts there is no such batch below the memory limit.

### SD.8 🟡 Chains and trees
Using the per-level hit rates $a_1 = 0.7$, $a_2 = 0.85$, compare a chain of depth 3 with a full binary tree of depth 3: expected tokens per pass and number of tokens verified. At what batch size (16-bit weights, ignoring cache reads) does each stop fitting in the 295-token budget?

### SD.9 🟣 The rule is optimal
Consider any procedure that proposes $X\sim q$, accepts it with some probability $\beta(X) \in [0, 1]$, and otherwise outputs a sample from some distribution $r$, and whose output is distributed as $p$. Show that its acceptance probability is at most $\sum_x\min(p(x), q(x))$, so the $\min(1, p/q)$ rule accepts as often as possible. (This is the maximal coupling of $p$ and $q$.)

### SD.10 🔁 Acceptance and KL
Use Pinsker's inequality $\mathrm{TV}(p, q) \le \sqrt{\tfrac12\mathrm{KL}(p\,\Vert\,q)}$ to lower-bound $\alpha$ when $\mathrm{KL}(p\,\Vert\,q) = 0.1$ nats. Why does this suggest training drafters by distillation, minimising a KL divergence to the target?

### SD.11 🔴 Temperature and acceptance
Let $p_T = \operatorname{softmax}(\mathbf z/T)$ and $q_T = \operatorname{softmax}((\mathbf z + \boldsymbol\epsilon)/T)$ for a fixed perturbation $\boldsymbol\epsilon$. Describe $\alpha(T)$ as $T\to\infty$ and as $T\to0$. Why is speculation often reported to work better at low temperature, even though $\alpha$ can fall to 0 there?

### SD.12 💻 A real draft
Implement speculative sampling with two models that share a tokenizer (for example a small and a large model from the same family). Measure the empirical acceptance rate by position in the draft, the tokens per pass, and the wall-clock speed-up at batch 1, for $\gamma = 1, \dots, 8$. Compare with Proposition 3 using your measured $\alpha$.

### SD.13 🔴 Independent heads
A model's next two tokens are "New York" or "Los Angeles", each with probability 0.5. Medusa-style heads predict token $t+1$ and token $t+2$ independently from the same state, each with its marginal. If you sample a two-token draft from the heads, what fraction of drafts are incoherent? With exact verification, what is the acceptance rate of the second token given that the first was accepted? How does EAGLE's or DeepSeek's sequential drafting avoid this?

## Solutions

<details><summary>SD.1</summary>

$\min(p, q) = (0.4, 0.3, 0.1)$, so $\alpha = 0.8$. The residual $(p - q)_+ = (0.2, 0, 0)$ normalises to $(1, 0, 0)$. Acceptance probabilities: token 1 always ($p/q = 1.5$), token 2 with $0.3/0.4 = 0.75$, token 3 with $0.1/0.2 = 0.5$. Check: $0.4\cdot1 + 0.4\cdot0.75 + 0.2\cdot0.5 = 0.8$.
</details>

<details><summary>SD.2</summary>

$(1 - 0.7^4)/0.3 = 2.53$ tokens. The limit as $\gamma\to\infty$ is $1/(1 - 0.7) = 3.33$.
</details>

<details><summary>SD.3</summary>

The proof is in the text. For the identity: $\min(a, b) + (a - b)_+ = a$ for all reals, so summing over $x$ with $a = p(x)$, $b = q(x)$ gives $\sum\min(p, q) + \sum(p - q)_+ = 1$.
</details>

<details><summary>SD.4</summary>

The output is $\min(p, q) + (1 - \alpha)p$, which differs from $p$ unless $\alpha = 1$. For the example, $\alpha = 0.7$: $(0.2, 0.3, 0.2) + 0.3(0.5, 0.3, 0.2) = (0.35, 0.39, 0.26)$. Tokens the draft over-proposes ($b$ and $c$) are over-represented, because the fallback never makes up the mass the draft under-proposed on $a$.
</details>

<details><summary>SD.5</summary>

For $\alpha = 0.7$, $c = 0.1$, the speed-ups for $\gamma = 1, \dots, 8$ are 1.55, 1.83, 1.95, 1.98, 1.96, 1.91, 1.85, 1.78: the best is $\gamma = 4$ at 1.98×. For $\alpha = 0.9$ (faded example) the best is $\gamma = 10$ at 3.43×. Higher acceptance justifies longer drafts, because long drafts are then accepted often enough to pay for themselves.
</details>

<details><summary>SD.6</summary>

With point masses, $\min(1, p/q)$ is 1 if the draft's token equals the target's argmax and 0 otherwise, and the residual is the point mass on the target's argmax. So each emitted token is the target's greedy choice given the emitted prefix: the output is the target's greedy sequence. Drafts are accepted up to the first disagreement $k$; the pass emits those $k$ tokens plus the target's token at position $k$ (or the bonus if $k = \gamma$), $k + 1$ in all.
</details>

<details><summary>SD.7</summary>

With $\mathbb E[N] = 3.36$, the throughput ratio is $3.36\,T_1(B)/(T_5(B) + 0.2\,T_1(B))$, where $T_k(B) = \max(2N_\text{matmul}Bk/\pi, (W + 256B\kappa)/\beta)$. Scanning $B$, the ratio falls below 1 at about $B = 328$. At 2,048-token contexts each sequence adds 268 MB of cache reads per step, which take 0.080 ms, more than its five tokens of arithmetic (0.076 ms). So $T_5$ stays bandwidth bound at every batch size, verification never costs extra, and the ratio stays at 2.8.
</details>

<details><summary>SD.8</summary>

Chain: $1 + 0.7 + 0.49 + 0.343 = 2.53$ tokens per pass, verifying 4 positions (3 drafts plus the bonus position). Binary tree of depth 3: $1 + 0.85 + 0.72 + 0.61 = 3.19$ tokens, verifying $1 + 2 + 4 + 8 = 15$ positions. Under the 295-token budget, the chain fits up to $B = 73$ and the tree up to $B = 19$. Trees are for latency at very small batch.
</details>

<details><summary>SD.9</summary>

The probability of proposing and accepting $x$ is $q(x)\beta(x)$. Since the output must equal $x$ with probability $p(x)$, and accepted $x$'s are part of that, $q(x)\beta(x) \le p(x)$. Also $q(x)\beta(x) \le q(x)$. So $q(x)\beta(x) \le \min(p(x), q(x))$, and summing, $P(\text{accept}) \le \sum_x\min(p(x), q(x))$. The $\min(1, p/q)$ rule attains equality at every $x$. Any coupling of $X\sim q$ and $Y\sim p$ has $P(X = Y) \le 1 - \mathrm{TV}(p, q)$, with equality for the maximal coupling, which this rule constructs.
</details>

<details><summary>SD.10</summary>

$\mathrm{TV} \le \sqrt{0.05} = 0.224$, so $\alpha \ge 0.776$. Reducing $\mathrm{KL}(p\,\Vert\,q)$ forces up the acceptance rate, so a drafter trained to match the target's distributions, by [distillation](/ml/llm/distillation/) on the target's outputs, is accepted more often than one trained on raw data. DistillSpec and EAGLE-style training exploit exactly this.
</details>

<details><summary>SD.11</summary>

As $T\to\infty$ both distributions tend to uniform, so $\alpha\to1$. As $T\to0$ both become point masses on their argmaxes, so $\alpha\to1$ if the argmaxes agree and $\alpha\to0$ if they don't. On predictable text the draft's argmax usually agrees with the target's, so low temperature makes most positions all-or-nothing successes. Averaged over positions, acceptance is often higher at low temperature, because high-temperature sampling explores tokens on which small models and large models disagree.
</details>

<details><summary>SD.12</summary>

Expect the acceptance rate to vary by domain (higher on code and structured text) and to be roughly constant by position in the draft, with a slight decline as drafts drift. Wall-clock speed-ups are typically a little below Proposition 4's prediction, because of the overheads of rolling back caches and running two models.
</details>

<details><summary>SD.13</summary>

The heads have marginals (New 0.5, Los 0.5) and (York 0.5, Angeles 0.5); sampled independently, "New Angeles" and "Los York" together have probability 0.5, so half of all drafts are incoherent. Given that "New" was accepted, the target's second-token distribution is York with probability 1, and the head proposes York with probability 0.5, so $\alpha_2 = \min(1, 0.5) + \min(0, 0.5) = 0.5$. Exact verification keeps the output correct, but acceptance suffers. Sequential drafters condition each draft token on the previous draft token (EAGLE on the sampled token and features, DeepSeek's MTP on the embedding of the token before), so they would propose "York" after "New".
</details>
