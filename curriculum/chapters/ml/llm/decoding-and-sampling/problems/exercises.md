# Exercises: decoding and sampling

Tiers: 🟢 warm-up · 🟡 core · 🔴 stretch · 🟣 proof · 🔁 callback · 💻 code. The running example is the text's ten-token distribution, with logits from 3 down to −3.

### DS.1 🟢 Temperature limits
Show that $p_T\to$ the point mass on $\arg\max z$ as $T\to0^+$ (assume a unique maximum) and $p_T\to$ uniform as $T\to\infty$.

### DS.2 🟢 Truncation sets
For the running example at $T = 1.5$, which tokens survive top-p 0.9 and min-p 0.1?

### DS.3 🟣 Gumbel-max
Prove Theorem 1. Then show that $\max_i(z_i + G_i)$ is itself Gumbel distributed with location $\log\sum_ie^{z_i}$.

### DS.4 🟣 Gumbel-top-2
Show that the indices of the two largest $z_i + G_i$, in order, are $(j, k)$ with probability $p_jp_k/(1 - p_j)$.

### DS.5 🟣 Entropy and temperature
Prove Theorem 2 via the exponential-family identities, then prove the maximum-entropy characterisation of $p_T$ with Lagrange multipliers.

### DS.6 🟣 Truncation is a projection
Prove Proposition 3. Is the same true for $\mathrm{KL}(p\Vert q)$? Explain.

### DS.7 🟡 Greedy can be arbitrarily bad
Construct, for any $\varepsilon \gt  0$, a two-step model where greedy decoding returns a sequence with probability less than $\varepsilon$ times the MAP's.

### DS.8 🟡 Beam monotonicity
Is the probability of beam search's returned sequence always non-decreasing in the beam width? Prove it or give a counterexample.

### DS.9 🟡 Typicality
A model emits i.i.d. tokens from the running example's $\mathbf p$. For $n = 100$, compare the log-probability of the most likely sequence with the typical log-probability $-nH$. How many standard deviations apart are they?

### DS.10 🟣 Masking
Prove Proposition 4. Then show that if $\mathcal L$ is "all strings" except one forbidden string, masking and conditioning can still differ.

### DS.11 🔴 Exact conditioning by sampling
Propose an unbiased estimator of $v(y_{\le t})$ using $m$ sampled completions, and explain why plugging it into $p(y_t\mid\cdot)\,\hat v$ gives a biased sampler. What does importance resampling (sequential Monte Carlo) fix?

### DS.12 🔁 Bradley–Terry from Gumbels
Use DS.3 to show that if a person picks the better of two answers by comparing $r_1 + G_1$ and $r_2 + G_2$ with independent Gumbel noise, then $P(1\succ2) = \sigma(r_1 - r_2)$, the Bradley–Terry model of <a href="/ml/llm/training/reward-models/">reward models</a>.

### DS.13 💻 Repetition
Generate from a bigram model estimated on a paragraph of text, greedily and with top-p 0.9. Measure the fraction of repeated 4-grams in 200 generated tokens for each, and plot it against temperature.

## Solutions

<details><summary>DS.1</summary>

$p_T(i)/p_T(i^*) = e^{(z_i - z_{i^*})/T}\to0$ for $i\ne i^*$ as $T\to0^+$, since $z_i - z_{i^*} \lt  0$; probabilities sum to 1, so $p_T(i^*)\to1$. As $T\to\infty$, $e^{z_i/T}\to1$ for all $i$, so $p_T(i)\to1/V$.
</details>

<details><summary>DS.2</summary>

At $T = 1.5$ the probabilities are about $(0.329, 0.236, 0.169, 0.087, 0.062, 0.045, 0.032, 0.023, 0.012, 0.006)$. Cumulative: 0.329, 0.565, 0.734, 0.821, 0.883, 0.927, so top-p 0.9 keeps 6 tokens. Min-p 0.1 keeps tokens with $p\ge0.033$: the first 6 as well ($0.032$ just misses). At higher temperature both keep more, which is what the tour's figure shows.
</details>

<details><summary>DS.3</summary>

Theorem 1's proof is in the text. For the maximum: $P(\max_i(z_i + G_i)\le m) = \prod_iF(m - z_i) = \exp(-\sum_ie^{-(m - z_i)}) = \exp(-e^{-(m - \log\sum_ie^{z_i})})$, which is the Gumbel CDF with location $\log\sum_ie^{z_i}$, the log-partition function.
</details>

<details><summary>DS.4</summary>

By Theorem 1 the first index is $j$ with probability $p_j$. Given that $j$ wins, by the max-stability in DS.3 and the independence of the argmax from the max for Gumbels, the remaining perturbed logits are distributed as Gumbel-perturbed $z_i$ conditioned to lie below the maximum, and their argmax is distributed as the softmax over $i\ne j$: $p_k/(1 - p_j)$. Multiply. (Kool et al. 2019 give the full top-$m$ argument.)
</details>

<details><summary>DS.5</summary>

As in the text, $dH/dT = \operatorname{Var}_{p_T}(z)/T^3$. Maximum entropy: maximise $-\sum q_i\log q_i$ subject to $\sum q_i = 1$ and $\sum q_i\log p_i = c$. The Lagrangian's stationarity gives $-\log q_i - 1 + \lambda + \mu\log p_i = 0$, so $q_i\propto p_i^\mu$, a tempered $p$ with $T = 1/\mu$. The objective is strictly concave and the constraints linear, so this stationary point is the unique maximiser.
</details>

<details><summary>DS.6</summary>

Proof in the text. For $\mathrm{KL}(p\Vert q)$ with $q$ supported on $S\ne$ the support of $p$, the divergence is infinite, since $p$ puts mass where $q$ has none. Truncation is the reverse-KL projection: mode-seeking, as reverse KL always is.
</details>

<details><summary>DS.7</summary>

First token A with $0.5 + \delta$, B with $0.5 - \delta$. After A, $V$ second tokens are equally likely, each $1/V$; after B, a single token has probability 1. Greedy picks A and then some token: probability $(0.5 + \delta)/V$. The MAP is B then its token: $0.5 - \delta$. Their ratio is about $1/V$, below $\varepsilon$ for $V \gt  1/\varepsilon$.
</details>

<details><summary>DS.8</summary>

No. First step: A with 0.45, B with 0.40, C with 0.15. After A, three tokens with 1/3 each, each followed by the end token with certainty. After B, two tokens with 1/2 each; after either of those, ten tokens with 1/10 each, then the end. Width 1 keeps A, then one of A's tokens: the result has probability $0.45/3 = 0.15$. Width 2 keeps A and B; at step 2 the candidates are A's three extensions at 0.15 and B's two at 0.20, so it keeps B's two and prunes A entirely; every completion it can then reach has probability $0.4	imes0.5	imes0.1 = 0.02$. The wider beam returns a sequence 7.5 times less likely. (What is monotone is the best score among all hypotheses examined at a given step, not the final answer.)
</details>

<details><summary>DS.9</summary>

$H = 2.157$ bits $= 1.495$ nats per token, so a typical sequence has $\log p\approx-149.5$ nats. The most likely sequence repeats token 1: $100\ln0.435 = -83.3$. The per-token log-probability has standard deviation $\sigma = \sqrt{\operatorname{Var}(-\ln p_Y)}\approx0.92$ nats, so over 100 tokens the standard deviation is $9.2$: the mode is about 7 standard deviations above typical. A sample essentially never looks like the mode.
</details>

<details><summary>DS.10</summary>

Proof in the text. Example: forbid the single string "ab" over two-token strings. After "a", masking removes "b" and renormalises; conditioning also removes it, so step 2 agrees. But at step 1, conditioning weights "a" by $v(\text{a}) = 1 - p(\text{b}\mid\text{a}) \lt  1$ and "b" by $v(\text{b}) = 1$, while masking keeps $p(\text{a})$ unchanged. They differ whenever $p(\text{b}\mid\text{a}) \gt  0$.
</details>

<details><summary>DS.11</summary>

Sample $m$ completions of $y_{\le t}$ from the model and let $\hat v$ be the fraction that are valid: unbiased, since each indicator has mean $v$. But sampling $y_t\propto p\,\hat v$ is biased, because normalising by $\sum_yp\,\hat v$ is a nonlinear function of noisy estimates. Sequential Monte Carlo keeps a population of partial sequences, weights each by its likelihood ratio, and resamples, which yields consistent estimates of the conditional distribution as the population grows.
</details>

<details><summary>DS.12</summary>

By Theorem 1 with two options, $P(r_1 + G_1 \gt  r_2 + G_2) = e^{r_1}/(e^{r_1} + e^{r_2}) = \sigma(r_1 - r_2)$. Equivalently, $G_1 - G_2$ has the standard logistic distribution.
</details>

<details><summary>DS.13</summary>

A typical result: greedy decoding falls into a cycle within a few dozen tokens (a bigram model's greedy chain is a deterministic walk on a finite graph, so it must eventually cycle), giving a repeated-4-gram fraction near 1; top-p 0.9 gives a fraction close to what the source text itself has. The fraction falls as temperature rises, then other failures (incoherence) take over.
</details>
