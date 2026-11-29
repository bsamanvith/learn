# Exercises: pretraining data

Tiers: 🟢 warm-up · 🟡 core · 🔴 stretch · 🟣 proof · 🔁 callback · 💻 code.

### PD.1 🟢 Shingles
A document of $n$ words has how many 5-word shingles? If one word in the middle is replaced by a word not otherwise present, how many shingles change? Estimate the Jaccard similarity of a 400-word document and its copy with 4 such replacements, spread apart.

### PD.2 🟣 MinHash
Prove Proposition 2. Why does the proof need the hash to be injective on $A \cup B$, and what goes wrong with a hash that has many collisions?

### PD.3 🟡 How many hashes?
How many MinHash values are needed to estimate a Jaccard similarity near 0.8 with a standard error of 0.01? Compare with the 112 that FineWeb uses, and explain why banding does not need a precise estimate.

### PD.4 🟣 The S-curve
Prove Proposition 3. For $b = 14$, $r = 8$, compute the probability of being flagged at $J = 0.6$ and $J = 0.85$. Find $(b, r)$ with $br \le 120$ whose threshold is near 0.8.

### PD.5 🟡 Candidate pairs
A corpus has $10^9$ documents, and each band hash takes a 64-bit value. If no two documents were similar, how many candidate pairs would banding produce by chance? What dominates the candidate pairs in practice?

### PD.6 🟣 Selection
Prove Proposition 1. What fraction must be kept to raise mean quality by 2 standard deviations when $\rho = 0.71$? When $\rho = 0.9$?

### PD.7 🟡 Diversity
In the Gaussian model, the variance of $q$ among kept documents is $1 - \rho^2 + \rho^2\operatorname{Var}(s \mid s \ge z_f)$. Show that $\operatorname{Var}(s \mid s \ge z)$ $= 1 + z\lambda - \lambda^2$ with $\lambda = \varphi(z)/(1 - \Phi(z))$, and compute the kept spread for $f = 0.1$, $\rho = 0.71$.

### PD.8 🟡 A mixture budget
A team trains on 15T tokens with 17% code. The code corpus has 800B unique tokens. How many epochs of code is that, and what fraction of fresh-data value does the effective-data law give?

### PD.9 🟣 Effective data
Prove Proposition 4. Show that the effective data $D'$ is concave in $R$, tends to $U(1 + R^*)$, and compute $R$ such that the last epoch is worth half of fresh data.

### PD.10 🟡 Contamination
A benchmark question has 40 words. Training documents are flagged if they share any 13-word sequence with it. Why 13 words and not 3 or 40? What can this check miss?

### PD.11 🔁 Scaling
Using <a href="/ml/llm/pretraining-and-scaling/">pretraining and scaling</a>, a compute-optimal 405B model would want about 8T tokens. Llama 3 405B trained on 15T. If only 5T unique high-quality tokens existed, how many epochs would that be, and what effective data would it give?

### PD.12 💻 Dedup a corpus
Download a few thousand documents from a public web dataset, compute 5-word shingles and 112 MinHash values each, find candidate pairs with 14 bands of 8, and inspect the clusters. What kinds of near-duplicates do you find?

---

## Solutions

<details><summary>PD.1</summary>

$n - 4$ shingles. A word in the middle appears in 5 shingles, all of which change (the new shingles are new elements). Four separated replacements change 20 of 396 shingles in each document: the intersection is 376 and the union $376 + 2\times20 = 416$, so $J = 376/416 = 0.90$. Small edits cost Jaccard similarity five times their size.
</details>

<details><summary>PD.2</summary>

See the text for the proof. Injectivity ensures that if the minimising element is in only one set, the other set's minimum is strictly larger, so the minimums differ. With collisions, an element of $A \setminus B$ could share its hash value with an element of $B$, making the minimums equal although $x \notin A \cap B$, which biases the estimate upwards. With 32-bit or 64-bit hashes over a few hundred shingles collisions are rare.
</details>

<details><summary>PD.3</summary>

$\sqrt{0.8\times0.2/k} = 0.01$ gives $k = 1{,}600$. Banding needs only to separate pairs well above the threshold from pairs well below it, which the S-curve does with far fewer hashes; borderline pairs can be checked exactly afterwards.
</details>

<details><summary>PD.4</summary>

See the text for the proof. $J = 0.6$: $0.6^8 = 0.0168$, $1 - 0.9832^{14} = 0.21$. $J = 0.85$: $0.85^8 = 0.272$, $1 - 0.728^{14} = 0.988$. For a threshold near 0.8 we need $b^{-1/r} \approx 0.8$, that is $b \approx 1.25^r$. With $r = 12$ that suggests $b \approx 15$, too many hashes; $(b, r) = (10, 12)$ uses 120 hashes with threshold $10^{-1/12} = 0.825$, and $(9, 13)$ uses 117 with threshold 0.845.
</details>

<details><summary>PD.5</summary>

Pairs: $5\times10^{17}$; each band collides by chance with probability $2^{-64} \approx 5.4\times10^{-20}$, so about $5\times10^{17}\times14\times5.4\times10^{-20} \approx 0.4$ chance candidates. In practice candidates are dominated by genuine near-duplicates and by short or templated documents whose shingle sets nearly coincide.
</details>

<details><summary>PD.6</summary>

See the text for the proof. We need $\varphi(z)/f = 2/\rho$. For $\rho = 0.71$: $2.82$; this needs $f \approx 0.006$ (since $\varphi(z)/(1-\Phi(z)) \approx z + 1/z$ for large $z$, $z \approx 2.5$). For $\rho = 0.9$: $2.22$, $f \approx 0.034$. A better classifier is worth far more than a stricter threshold.
</details>

<details><summary>PD.7</summary>

Integrate by parts using $\varphi' = -s\varphi$: $\mathbb E[s^2 \mid s \ge z]$ $= 1 + z\lambda$, so the variance is $1 + z\lambda - \lambda^2$. For $f = 0.1$: $z = 1.2816$, $\lambda = 1.755$, variance $1 + 2.249 - 3.080 = 0.169$. Then $\operatorname{Var}(q)$ $= 1 - 0.5 + 0.5\times0.169$ $= 0.585$, spread 0.76, as in the code.
</details>

<details><summary>PD.8</summary>

$0.17\times15\text{T} = 2.55$T tokens of code, $2.55/0.8 = 3.2$ epochs, so $R = 2.2$. $D'$ $= U(1 + 15.4(1 - e^{-2.2/15.4}))$ $= U(1 + 2.05)$ $= 3.05U$, against $3.19U$ fresh: 96%. Repeating code a few times costs little.
</details>

<details><summary>PD.9</summary>

See the text for the proof. $dD'/dR = Ue^{-R/R^*} \gt 0$ and $d^2D'/dR^2 = -(U/R^*)e^{-R/R^*} \lt 0$, so $D'$ is increasing and concave, with limit $U(1 + R^*) = 16.4U$. The marginal epoch is worth $e^{-R/R^*}$, which is $\frac12$ at $R = R^*\ln 2 = 10.7$, around the 12th epoch.
</details>

<details><summary>PD.10</summary>

3-word sequences are too common (false positives everywhere); 40-word sequences miss paraphrases and partial copies. 13-grams, used for GPT-3's decontamination, are long enough to be rare by chance and short enough to catch partial overlap. The check misses paraphrases, translations, answers without the question, and the same problem with different numbers.
</details>

<details><summary>PD.11</summary>

$15/5 = 3$ epochs, $R = 2$: $D'$ $= 5\text{T}\times(1 + 15.4(1 - e^{-2/15.4}))$ $= 5\text{T}\times2.88$ $= 14.4$T effective tokens, 96% of 15T fresh. Three epochs of high-quality data is nearly as good as fresh, which is why repetition of the best data is common in practice.
</details>

<details><summary>PD.12</summary>

Expect clusters of boilerplate pages (cookie notices, terms of service, error pages), syndicated news stories with different headers, product pages generated from templates, and forum threads quoted in each other. Many clusters are low value, which is why deduplication helps; some (popular articles reposted widely) are high value, which is why FineWeb found global deduplication can hurt.
</details>
