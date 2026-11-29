# Exercises: mid-training

Tiers: 🟢 warm-up · 🟡 core · 🔴 stretch · 🟣 proof · 🔁 callback · 💻 code.

### MT.1 🟢 The annealing share
With $\eta = 0.01$ and a linear decay over 2,000 steps, what share of the final weights along a direction of curvature 0.05 comes from the decay-phase data?

### MT.2 🟣 Weighted averages
Prove Proposition 1, including the telescoping identity for the total weight of the last $D$ steps.

### MT.3 🟡 Half and half
For $\eta = 0.01$ and $D = 2{,}000$, at what curvature does the decay-phase data carry exactly half the weight? What does a longer decay do to that curvature?

### MT.4 🟣 Rotary positions
Prove Proposition 2. Show also that rotary embedding preserves the norm of each query and key, so that it changes attention scores only through angles.

### MT.5 🟡 Slow pairs
For $d = 128$, find the first pair index whose wavelength exceeds 4,096 tokens, for base 10,000 and for base 500,000. How many of the 64 pairs never complete a turn in training in each case?

### MT.6 🟣 The NTK base
Prove Proposition 3, and compute the new base for $s = 8$, $d = 128$, $b = 10{,}000$.

### MT.7 🟡 Blurred neighbours
The fastest RoPE pair turns by $\theta_0 = 1$ radian per token. After position interpolation with $s = 8$, by how much does it turn between adjacent tokens? Why might that hurt tasks such as copying or counting, and what does YaRN do for this pair?

### MT.8 🟡 The YaRN ramp
With $L = 4{,}096$, $s = 8$, $\alpha = 1$ and $\beta = 32$, compute $\gamma$ and the factor $\theta/\theta'$ for the pair with wavelength 1,987 tokens.

### MT.9 🟣 Forgetting with replay
Prove Proposition 4.

### MT.10 🟡 How much replay?
With replay fraction $\rho = 0.05$ and an old-domain curvature $a = 1$, what fraction of the no-replay forgetting remains along a coordinate where the new domain has curvature $b = 0.01$? And where $b = 1$? Repeat the first with $\rho = 0.01$.

### MT.11 🔁 Re-warming
Using Proposition 1, if continued pretraining re-warms to $\eta = 0.01$ and holds it for 1,000 steps, what fraction of the old weights' position survives along a direction of curvature 0.1? Explain why re-warming both speeds learning of the new domain and increases forgetting, and why replay is needed with it.

### MT.12 💻 Context extension without fine-tuning
Take a small open model with rotary embeddings and a long text. Measure perplexity on windows of 1, 2 and 4 times its training context with no scaling, position interpolation, NTK-aware scaling and YaRN (without fine-tuning). Which degrades least, and how does it change after a short fine-tune at the longer length?

---

## Solutions

<details><summary>MT.1</summary>

$\eta hD/2$ $= 0.01\times0.05\times2000/2$ $= 0.5$, so the share is $1 - e^{-0.5} \approx 0.39$.
</details>

<details><summary>MT.2</summary>

See the text for the proof. For the telescoping identity, write $P_t = \prod_{t\le s<T}(1 - \eta_sh)$, so that $P_T = 1$ and $\alpha_t$ $= \eta_thP_{t+1}$ $= P_{t+1} - P_t$. Summing over the last $D$ steps gives $P_T - P_{T-D}$ $= 1 - \prod_{T-D\le t<T}(1 - \eta_th)$.
</details>

<details><summary>MT.3</summary>

$1 - e^{-\eta hD/2} = 1/2$ gives $h = 2\ln2/(\eta D) \approx 0.069$. Doubling $D$ halves that curvature: a longer decay lets the annealing data reach flatter directions.
</details>

<details><summary>MT.4</summary>

See the text for the proof. Each block of $R_m$ is a rotation, so $R_m$ is orthogonal and $\lVert R_mq\rVert = \lVert q\rVert$.
</details>

<details><summary>MT.5</summary>

$\lambda_i = 2\pi b^{2i/d} > 4096$ needs $2i/d > \ln(4096/2\pi)/\ln b$. For $b = 10^4$: $2i/128 > 0.7036$, so $i \ge 46$, and pairs 46 to 63 (18 pairs) never complete a turn. For $b = 5\times10^5$: $2i/128 > 0.4938$, so $i \ge 32$, and 32 pairs never complete a turn. A larger base makes more pairs slow, so more of the angle range is seen only partially, but the slowest pairs then turn so little that moving past $L$ changes their angle only slightly.
</details>

<details><summary>MT.6</summary>

See the text for the proof. $b'$ $= 10^4\times8^{128/126} \approx 82{,}700$.
</details>

<details><summary>MT.7</summary>

$1/8 = 0.125$ radians per token instead of 1. Positions one apart become harder to tell apart in this pair, and since every pair has been slowed, the model's finest positional resolution is eight times coarser, which hurts tasks that depend on exact local order. YaRN leaves this pair unchanged, since it completes about 650 turns within the training context.
</details>

<details><summary>MT.8</summary>

$r = 4096/1987 = 2.06$ turns, $\gamma = (2.06 - 1)/31 = 0.034$, $\theta'/\theta$ $= (1 - 0.034)/8 + 0.034$ $= 0.155$, so $\theta/\theta' = 6.45$.
</details>

<details><summary>MT.9</summary>

See the text for the proof.
</details>

<details><summary>MT.10</summary>

The remaining fraction is $\big((1-\rho)b/(\rho a + (1-\rho)b)\big)^2$. $\rho = 0.05$, $b = 0.01$: $0.16^2 = 0.025$, so 97.5% of the forgetting is prevented. $b = 1$: $0.95^2 = 0.90$, only 10% prevented. $\rho = 0.01$, $b = 0.01$: $0.50^2 = 0.25$. Replay protects the directions the new domain does not care about; where both domains pull, it only splits the difference.
</details>

<details><summary>MT.11</summary>

$(1 - 0.001)^{1000} \approx e^{-1}$ $= 0.37$. Re-warming makes the averaging window of Proposition 1 short again, so the model moves quickly towards the new data; but the same short window erases the old weights' position along every direction the new data touches, so without replay the old domain is forgotten along those directions.
</details>

<details><summary>MT.12</summary>

Expect perplexity to explode beyond the training length without scaling, position interpolation to stay bounded but worse at short range without fine-tuning, NTK-aware scaling to work best of the training-free methods for modest $s$, and YaRN to be best after a short fine-tune of a few hundred steps at the longer length, as in Peng et al. (2023).
</details>
