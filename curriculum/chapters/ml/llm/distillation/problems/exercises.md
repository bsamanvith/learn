# Exercises: knowledge distillation

Tiers: 🟢 warm-up · 🟡 core · 🔴 stretch · 🟣 proof · 🔁 callback · 💻 code. The teacher's logits for an image of a 7 in the text are $v$ $= (1, 2.5, 3, 0.5, 2, 0, -1, 9, 1.5, 4)$ for classes 0 to 9.

### DS.1 🟢 Softening
Compute the teacher's probability of class 7 and of class 9 at $T = 1$ and $T = 4$. What is the ratio $p_9/p_7$ at each temperature, and how does it depend on $T$ in general?

### DS.2 🟣 The distillation gradient
Prove Proposition 1. Then show that without the zero-mean assumption the limit is $\frac1N\big((z_i - \bar z) - (v_i - \bar v)\big)$, so a constant shift of either logit vector does not matter.

### DS.3 🟣 Rao–Blackwell
Prove Proposition 2. Evaluate $1 - \sum_i p_i^2$ for the 7 at $T = 1$ and $T = 4$. What does it say about distilling a teacher that is very confident on all its training data?

### DS.4 🟡 Mixed objectives
A common loss is $\alpha\,\mathrm{CE}(e_y, q^{(1)}) + (1 - \alpha)T^2\,\mathrm{KL}(p^{(T)}\,\|\,q^{(T)})$, with superscripts for temperatures. At $T = 1$, show it equals cross-entropy with a single target distribution, and name it. When would you choose $\alpha \gt 0$?

### DS.5 🟣 Sequence KL
Prove Proposition 3. For a two-token vocabulary and sequences of length 2, take $P(aa) = P(bb) = 0.5$ and let $Q$ choose each token independently with probability $\frac12$. Compute $\mathrm{KL}(P\,\|\,Q)$ both directly and as a sum of token KLs.

### DS.6 🟡 Mode covering in three sentences
A teacher gives probabilities $(0.495, 0.495, 0.01)$ to sentences $A$, $B$ and a blend $C$ of the two that no good writer would produce. A small student can only be "committed", $(0.9, 0.05, 0.05)$, or "blended", $(0.25, 0.25, 0.5)$. Compute the forward and reverse KL of each, in nats. Which does each divergence prefer?

### DS.7 🟣 Compounding errors
Prove Proposition 4(a), and compute the exact expected cost of a student that errs with probability $\varepsilon$ while on the path and never recovers. Compare with the bound for $\varepsilon = 0.02$ and $T = 200$.

### DS.8 🟡 Storage
A teacher has a vocabulary of 151,936 tokens. How much space do its full 16-bit distributions take for 18T tokens? How much for the top 32 with 16-bit probabilities and 32-bit indices? What does truncation do to the KL the student minimises?

### DS.9 🟡 RL or distillation?
For a 7B student, compare the learning signal per generated answer of 4,000 tokens under (a) RL with a 0/1 verifiable reward and (b) on-policy distillation with a per-token reverse-KL reward. Why can (b) be far cheaper in compute, and what does it need that (a) does not?

### DS.10 🔁 Distillation and pruning
<a href="/ml/llm/inference/pruning-and-sparsity/">Pruning</a> removes 50% of a model's MLP width. Explain why repairing the pruned model by distilling from the original is preferable to continued training on the original data, using Propositions 2 and 3.

### DS.11 🔴 The capacity gap
Using the Gaussian student of the KL lab, argue that a teacher with more modes can be harder to learn from than a simpler teacher of the same accuracy. How does a "teacher assistant" of intermediate size help?

### DS.12 💻 Temperature and data
In <code>code/distillation.py</code>, replace the Bayes-optimal teacher by a teacher that is itself a linear-softmax model trained on 3,000 hard labels. Repeat the few-shot experiment for $T = 1, 2, 4, 8$. Does the student ever beat its teacher?

---

## Solutions

<details><summary>DS.1</summary>

At $T = 1$: $p_7 = 0.987$, $p_9 = 0.0067$, ratio $e^{(4-9)} = 0.0067$. At $T = 4$: $p_7 = 0.404$, $p_9 = 0.116$, ratio $e^{-5/4} = 0.29$. In general $p_i/p_j = e^{(v_i - v_j)/T}$: temperature compresses log-ratios by a factor $T$, and the order of the classes is unchanged.
</details>

<details><summary>DS.2</summary>

See the text for the proof. Softmax is unchanged by adding a constant to all logits, so $q$ and $p$ depend only on $z - \bar z\mathbf 1$ and $v - \bar v\mathbf 1$; applying the zero-mean result to these gives the limit. A constant shift changes neither distribution, so it cannot change the gradient.
</details>

<details><summary>DS.3</summary>

See the text for the proof. At $T = 1$: $\sum p_i^2 \approx 0.974$, so $1 - \sum p_i^2 = 0.026$; at $T = 4$, $p$ is much flatter and $1 - \sum p_i^2 \approx 0.79$. A teacher that is near-certain on its training data gives soft labels almost equal to hard labels at $T = 1$: distillation then adds little unless the temperature is raised or the transfer set contains examples the teacher is unsure about.
</details>

<details><summary>DS.4</summary>

At $T = 1$, $\mathrm{KL}(p\,\|\,q)$ $= \mathrm{CE}(p, q) - H(p)$, and $H(p)$ does not depend on the student. So the loss is, up to a constant, $\mathrm{CE}(\alpha e_y + (1 - \alpha)p, q)$: cross-entropy with a mixture of the hard label and the teacher, a teacher-guided form of label smoothing. Choose $\alpha \gt 0$ when the teacher makes mistakes on the transfer data and true labels are available, so the student is not pulled towards the teacher's errors.
</details>

<details><summary>DS.5</summary>

See the text for the proof. Directly: $\mathrm{KL}(P\,\|\,Q)$ $= 2\times\frac12\log\frac{1/2}{1/4}$ $= \log 2$. Token by token: the first token has $P = (\frac12, \frac12) = Q$, KL 0; given the first token, $P$ puts probability 1 on repeating it while $Q$ puts $\frac12$, KL $\log 2$. Sum: $\log 2$. The divergence is entirely in the dependence between tokens.
</details>

<details><summary>DS.6</summary>

Forward $\mathrm{KL}(P\,\|\,Q)$: committed 0.823, blended 0.637, so forward KL prefers the blend, which covers both $A$ and $B$. Reverse $\mathrm{KL}(Q\,\|\,P)$: committed 0.504, blended 1.614, so reverse KL prefers committing, because the blend puts half its mass on $C$, where the teacher has 1%. A student trained on the teacher's samples (forward) drifts towards text like $C$; an on-policy student penalised by reverse KL does not.
</details>

<details><summary>DS.7</summary>

See the text for the proof. The student is off the path at step $t$ with probability $1 - (1 - \varepsilon)^t$ (counting an error at step $t$ itself as off), so the expected cost is $\sum_{t=1}^{T}(1 - (1-\varepsilon)^t)$ $= T - \frac{(1-\varepsilon)(1 - (1-\varepsilon)^T)}{\varepsilon}$. For $\varepsilon = 0.02$, $T = 200$: $200 - 49\times(1 - 0.98^{200})$ $= 200 - 48.1$ $= 151.9$, matching the simulated 152, against a bound of 402. The bound is loose once $\varepsilon T$ is large, because the cost of each step cannot exceed 1.
</details>

<details><summary>DS.8</summary>

Full: $151{,}936\times2 = 304$ KB per token, $\times 18\times10^{12} = 5.5$ EB. Top 32: $32\times6 = 192$ bytes per token, 3.5 PB. Truncation renormalises the teacher over its top 32 tokens (or assigns the rest to one "other" bucket), so the student matches a distribution with a slightly shorter tail; since the top 32 usually hold nearly all the mass, the change in KL is small, but rare tokens get no signal.
</details>

<details><summary>DS.9</summary>

(a) One bit per answer, at most: the same scalar is credited to all 4,000 tokens, and most of the signal is noise to be averaged out over many samples. (b) 4,000 per-token signals, each a full comparison of the student's choice with the teacher's distribution. Fewer samples are needed for the same improvement, which is why Qwen3 found on-policy distillation much cheaper than RL for small models. It needs a teacher that is better than the student and whose log-probabilities can be queried on the student's tokens (same tokenizer), whereas RL needs only a checker.
</details>

<details><summary>DS.10</summary>

The original model is a teacher that the pruned model can almost represent, so the KL to it is small and well-conditioned. Its soft distributions carry far more information per token (Proposition 2) than the original one-hot data, so the pruned model recovers with fewer tokens; Minitron reported recovering most of the quality with a small fraction of the original tokens. Matching the original's next-token distributions on its own text is the forward sequence KL (Proposition 3), exactly the quantity pruning disturbed.
</details>

<details><summary>DS.11</summary>

A teacher with many fine modes has a large reverse and forward KL to any simple student, and the gradient towards it can pull in conflicting directions; a teacher that is smoother (fewer modes, same accuracy on the labels) is closer to the student's family, so the student can match more of it. An assistant of intermediate size first learns a smoothed version of the large teacher, which is then closer to what the small student can represent; the student distils from the assistant.
</details>

<details><summary>DS.12</summary>

Expect the student trained on the imperfect teacher's soft labels to approach the teacher's own accuracy from far fewer examples than with hard labels, and occasionally to edge slightly above it at moderate $T$ when the teacher is overconfident in places, because the student's smaller fit acts as regularisation. It cannot systematically exceed the teacher on this task, since the teacher's errors are built into its targets.
</details>
