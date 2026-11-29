# Exercises: test-time compute

Tiers: 🟢 warm-up · 🟡 core · 🔴 stretch · 🟣 proof · 🔁 callback · 💻 code. H100: 3.35 TB/s, 989 TFLOP/s in BF16. The 8B model has 16.06 GB of BF16 weights and a KV cache of 128 KiB per token.

### TC.1 🟢 Serial steps
A 32-layer model answers after a 500-token chain of thought. How many sequential layer applications can its answer depend on? How many tokens of chain would a 4-layer model need to match it?

### TC.2 🟣 Majority vote
Prove Proposition 2. For $p = 0.4$ and wrong answers with probabilities 0.3, 0.2, 0.1, how many samples does the bound need to guarantee 99% accuracy? Compare with the simulated 99% at 405 samples.

### TC.3 🟡 Two answers
If there are only two possible answers, right with probability $p \gt \frac12$, show that the exponent of Proposition 2 is $(\sqrt p - \sqrt{1-p})^2$ $= 1 - 2\sqrt{p(1-p)}$. Compare it with Hoeffding's exponent $2(p - \frac12)^2$ for $p = 0.6$ and $p = 0.9$.

### TC.4 🟡 A trap answer
On one problem the right answer has probability 0.35 and one wrong answer 0.4. What does majority vote converge to? Does best-of-N with a perfect checker solve it, and with how many samples for 99%?

### TC.5 🟣 Parallel samples
Prove Proposition 3. For the 8B model with a 1,000-token prompt, at which number of samples $N$ does the memory term at position $t = 1{,}000$ reach twice its value for one sample? When does the arithmetic term take over?

### TC.6 🟡 Unshared prompts
Redo TC.5 without prefix sharing, where each sample stores and reads its own copy of the prompt. By what factor does the cache memory for 64 samples grow?

### TC.7 🟣 Step search
Prove Proposition 4. For $n = 20$ steps, how good must a verifier be ($a = r$) for the finished solution to be right half the time when $s = 0.6$? And when $s = 0.8$?

### TC.8 🟡 Outcome checks after step search
Combine the two methods: run step search with an imperfect verifier ($a = r = 0.1$, $s = 0.6$, $n = 20$), and check the finished solution with a perfect outcome checker, repeating until it passes. What is the expected number of sampled steps?

### TC.9 🟣 Small against large
Prove Proposition 5. With logistic success curves $p_s = \sigma(-d)$ and $p_\ell = \sigma(\Delta - d)$ for a problem of difficulty $d$, show that as $d \to \infty$ the condition becomes $\rho \gt e^{\Delta}$. What does this say about which problems a cheap model can buy its way into?

### TC.10 🟡 Latency or throughput?
A user waits for the answer. Compare, for the 8B model, one chain of 16,000 tokens with 8 parallel chains of 2,000 tokens each, in total tokens and in time, using the numbers of Proposition 3.

### TC.11 🔁 Speculative decoding
<a href="/ml/llm/inference/speculative-decoding/">Speculative decoding</a> also uses spare arithmetic during decoding. Explain why it and parallel sampling compete for the same resource, and which you would use for a single long reasoning chain.

### TC.12 💻 Weighted voting
Extend section 1 of <code>code/test-time-compute.py</code> so each sample also has a verifier score, higher on average for right answers, and compare plain majority vote, best-of-N by score, and voting weighted by score as $n$ grows.

---

## Solutions

<details><summary>TC.1</summary>

$32\times501 = 16{,}032$ layer applications. A 4-layer model needs $4(T+1) \ge 16{,}032$, so $T \ge 4{,}007$ tokens. Depth can be traded for length, at the price of decoding steps.
</details>

<details><summary>TC.2</summary>

See the text for the proof. The bound is $0.99282^n + 0.96569^n + 0.9^n$, since $1 - (\sqrt{0.4} - \sqrt{q})^2$ is 0.99282, 0.96569 and 0.9 for $q = 0.3, 0.2, 0.1$. It drops below 0.01 at about $n = 640$, dominated by the first term ($\ln 0.01/\ln 0.99282$). The simulated majority is 99% right already at 405: the bound is valid but not tight, as Chernoff bounds usually are by a polynomial factor.
</details>

<details><summary>TC.3</summary>

With $q = 1 - p$ and no other answers, $1 - (\sqrt p - \sqrt q)^2$ $= 2\sqrt{p(1-p)}$, so the bound is $(2\sqrt{p(1-p)})^n \le e^{-n(\sqrt p - \sqrt{1-p})^2}$, and $(\sqrt p - \sqrt{1-p})^2$ $= 1 - 2\sqrt{p(1-p)}$. For $p = 0.6$ this exponent is 0.0202, Hoeffding's 0.0200; for $p = 0.9$ it is 0.40 against 0.32. (The exact rate $-\ln 2\sqrt{p(1-p)}$ is 0.0204 and 0.51.) Near $p = \frac12$ the two agree; far from it, where the votes vary less, the Chernoff rate is better.
</details>

<details><summary>TC.4</summary>

It converges to the wrong answer with probability 0.4: Proposition 2 does not apply, and the probability that the right answer wins tends to 0. With a perfect checker, $1 - 0.65^N \ge 0.99$ needs $N \ge \ln 0.01/\ln 0.65 = 10.7$, so 11 samples. Checkers rescue problems that voting cannot.
</details>

<details><summary>TC.5</summary>

See the text for the proof. One sample at $t = 1{,}000$ reads $16.06 + 2000\times131{,}072/10^9$ $= 16.32$ GB. $N$ samples read $16.06 + (1000 + 1000N)\times0.000131$ $= 16.19 + 0.131N$ GB; twice 16.32 is 32.64, so $N \approx 125$. The arithmetic term never takes over at this position: each extra sample adds $2\times8.03\times10^9/989\times10^{12}$ $= 16\ \mu$s of arithmetic but $131\text{ MB}/3.35\text{ TB/s}$ $= 39\ \mu$s of cache reads. Once the caches are longer than about 400 tokens per sample, reading them, not the weights or the arithmetic, sets the cost of more samples.
</details>

<details><summary>TC.6</summary>

Each sample now holds $1{,}000 + t$ tokens: at $t = 1{,}000$, memory reads are $16.06 + 0.262N$ GB, twice one sample's at $N \approx 63$. Cache memory for 64 samples at the end of generation: $64\times3{,}000\times131{,}072 = 25.2$ GB against $(1{,}000 + 64\times2{,}000)\times131{,}072$ $= 16.9$ GB, a factor of 1.5 here, and much more for long shared prompts.
</details>

<details><summary>TC.7</summary>

See the text for the proof. We need $c^{20} = \frac12$, so $c = 0.9659$. With $a = r$: $c = s(1-a)/(s(1-a) + (1-s)a)$. For $s = 0.6$: $0.6(1-a)/(0.6(1-a) + 0.4a) = 0.9659$ gives $a = 0.050$. For $s = 0.8$: $a = 0.124$. The better the generator, the more verifier error can be tolerated.
</details>

<details><summary>TC.8</summary>

Each attempt costs $20/\alpha$ steps with $\alpha$ $= 0.6\times0.9 + 0.4\times0.1$ $= 0.58$, so 34.5 steps, and passes with probability $0.931^{20} = 0.24$. The number of attempts is geometric, mean $1/0.24 = 4.2$: about 144 sampled steps in all, against 547,000 for whole-chain sampling. An imperfect step verifier plus a perfect outcome check combine the strengths of both.
</details>

<details><summary>TC.9</summary>

See the text for the proof. As $d \to \infty$, $p_s \approx e^{-d}$ and $p_\ell \approx e^{\Delta - d}$, both small, so the condition $\rho p_s \gt p_\ell$ becomes $\rho \gt e^{\Delta}$. If the large model's odds are better by a factor greater than the cost ratio, the small model loses on all sufficiently hard problems, at any budget. In the code, $\Delta = 3$ gives $e^3 = 20 \gt 8.75$: the hard tail belongs to the 70B model.
</details>

<details><summary>TC.10</summary>

Both are 16,000 tokens. The single chain takes 16,000 sequential steps, about 8 times the 9.7 s of a 2,000-token sample, plus the growing cache reads: roughly 80 s. Eight parallel chains take about 10 s (Proposition 3). Parallel is much faster in latency; whether it is as accurate depends on the problem (Snell et al.: sequential revision wins on easier questions).
</details>

<details><summary>TC.11</summary>

Both turn the memory-bound decoding step's idle arithmetic into useful work: speculative decoding by verifying several draft tokens of one sequence per step, parallel sampling by advancing several sequences per step. Once the arithmetic is used by one, the other gains less. For one long chain, where latency is the concern and there is only one sequence, speculative decoding is the tool; for best-of-N, parallel sampling is.
</details>

<details><summary>TC.12</summary>

Expect weighted voting to beat both when the verifier is informative but imperfect: it combines frequency (robust to individual verifier errors) with scores (which break ties and can overturn a frequent wrong answer). Best-of-N by score eventually degrades as $n$ grows if wrong answers sometimes get the highest score; plain majority plateaus at its limit; weighted voting tends to the answer with the largest total score, right whenever the right answer's probability times its mean score exceeds each wrong answer's.
</details>
