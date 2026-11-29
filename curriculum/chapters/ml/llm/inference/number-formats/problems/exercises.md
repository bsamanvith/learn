# Exercises: number formats for quantisation

Tiers: 🟢 warm-up · 🟡 core · 🔴 stretch · 🟣 proof · 🔁 callback · 💻 code. "Relative MSE" is $\lVert W - Q(W)\rVert^2/\lVert W\rVert^2$. Unless stated, INT$b$ means the symmetric grid with $q_\text{max} = 2^{b-1} - 1$ and an absmax scale.

### NF.1 🟢 Quantise by hand
Quantise $(0.317, -1.2, 2.54)$ to INT8 with one absmax scale. Give the scale, the stored codes, the dequantised values and the largest possible rounding error.

### NF.2 🟢 Counting bits
A 70B-parameter model is stored as INT4 with an FP16 scale and an FP16 zero-point per group of 128. How many bits per weight is that, and how many GB do the weights take? How fast could an H100 ($\beta = 3.35$ TB/s) read them once, if they fitted?

### NF.3 🟣 Uniform error
Prove Theorem 1. Then show by example that without the uniformity hypothesis the error can have nonzero mean: give a distribution for $X$ within one cell whose rounding error has mean $s/4$.

### NF.4 🟡 Bits and decibels
Compute the exact SQNR of Corollary 2 for $b = 3, 4, 6, 8$ and compare with $6.02\,b$. Why is the exact value a little below $6.02\,b$, and by how much at $b = 3$?

### NF.5 🟡 One outlier channel
A $4096\times4096$ matrix has standard Gaussian entries, except that input channel 17 is multiplied by 100. Estimate, without a computer, the step of a per-tensor INT4 absmax scale and the fraction of the weights' energy lost. What happens with groups of 128 along the input dimension?

### NF.6 🟣 Clipping terms
Derive the clipping terms of Proposition 4 for the unit Gaussian and the unit-variance Laplace density.

### NF.7 🟡 Three-bit clip
Using the approximate MSE of Proposition 4, find the best clip and the SQNR for unit Gaussian data at 3 bits ($q_\text{max} = 3$). Compare with 4 bits (2.47σ, 18.9 dB) and comment on the direction in which the clip moves.

### NF.8 🟢 Rounding to E4M3
Round 0.3, 70 and 500 to E4M3 (no scale). Give each result and its relative error.

### NF.9 🟣 The worst relative error
Prove Theorem 5, including the exact worst case $2^{-(m+1)}/(1 + 2^{-(m+1)})$. Where does the relative error bound fail?

### NF.10 🟡 Counting FP8 values
Explain why E4M3 has 253 distinct finite values and E5M2 has 247.

### NF.11 🔴 NF4 is not always better
Quantise the worked example $(0.12, -0.40, 0.05, 0.90)$ with NF4 (absmax scale 0.90) and compare the squared error with INT4's 0.00278. Why does NF4 lose here, when it wins on average?

### NF.12 🔴 MXFP4's scale rule
MXFP4 sets $X = 2^{\lfloor\log_2\max|v|\rfloor - 2}$ for each block of 32, and saturates elements at 6. Show that $\max|v|/X \in [4, 8)$, so the block's largest value can be clipped by up to 25%. Propose a rule that never clips. On Gaussian blocks, does it help? What does the comparison with an exact (FP16) scale $\max|v|/6$ tell you?

### NF.13 🔁 How far from the limit?
Rate–distortion theory says no code of $R$ bits per sample can describe a unit Gaussian with MSE below $D(R) = 2^{-2R}$. How many dB is the Lloyd–Max 16-level quantiser (MSE 0.0095) above this bound at $R = 4$? Name two things that close the gap.

### NF.14 💻 Real weights
Load a small open model (for example a 0.5B–1B model from Hugging Face), quantise every linear layer's weights by round-to-nearest INT4 with (a) one scale per output channel, (b) groups of 128, (c) NF4 in blocks of 64, and measure perplexity on a few thousand tokens of held-out text against the 16-bit model. Then plot a histogram of one layer's per-input-channel maximum absolute weight.

## Solutions

<details><summary>NF.1</summary>

$s = 2.54/127 = 0.02$. Dividing gives $(15.85, -60, 127)$, so the codes are $(16, -60, 127)$ and the dequantised values $(0.32, -1.20, 2.54)$. The largest possible rounding error is $s/2 = 0.01$; here it is $0.003$.
</details>

<details><summary>NF.2</summary>

$4 + 32/128 = 4.25$ bits per weight, so $70\times10^9\times4.25/8 = 37.2$ GB. Reading it once takes $37.2/3350 = 11$ ms, which bounds the decode step at small batch (it fits on one 80 GB GPU, unlike the 140 GB 16-bit version).
</details>

<details><summary>NF.3</summary>

The proof is in the text. For the counterexample, let $X$ be uniform on $[0, s/2)$ within a cell whose lower end is a level, i.e. $X = s(n + U)$ with $U$ uniform on $[0, 1/2)$. Every value rounds down to $sn$, so $E = -sU$, with mean $-s/4$; mirror it ($U$ uniform on $[1/2, 1)$) for mean $+s/4$. Real data fails the hypothesis near zero with coarse steps.
</details>

<details><summary>NF.4</summary>

$10\log_{10}(4q_\text{max}^2) = 20\log_{10}(2^b - 2)$: 15.6, 22.9, 35.8 and 48.1 dB, against $6.02b$ = 18.1, 24.1, 36.1 and 48.2. The exact value is lower because the symmetric grid has $2^b - 1$ levels and spans $2^b - 2$ steps rather than $2^b$; the shortfall is $20\log_{10}\frac{2^b}{2^b - 2}$, which is 2.5 dB at $b = 3$ and negligible at 8 bits.
</details>

<details><summary>NF.5</summary>

The largest entry of channel 17 is about 100 times the largest of 4,096 standard normals, roughly $100\times4 = 400$ (the simulation finds 436), so the step is about $400/7 \approx 60$. Every ordinary weight is below 30 in size, so all of them round to 0. Per row the energy is about $4095$ (ordinary) $+ 10{,}000$ (outlier), so roughly $4095/14095 = 29\%$ is lost, plus a little rounding error on the outlier column: the code measures 32%. With groups of 128 only the group holding channel 17 is coarse; the other 31 groups per row are quantised normally, and the relative MSE falls to 1.2%.
</details>

<details><summary>NF.6</summary>

See the proof of Proposition 4. The Gaussian uses $\varphi'(x) = -x\varphi(x)$ to integrate $x\varphi$ and, by parts, $x^2\varphi$; the Laplace term is $2\beta^2 e^{-c/\beta}$ with $\beta = 1/\sqrt2$, i.e. $e^{-\sqrt2 c}$.
</details>

<details><summary>NF.7</summary>

Minimising $\frac{c^2}{108}P(|X|\le c) + 2[(1 + c^2)\bar\Phi(c) - c\varphi(c)]$ gives $c^* \approx 1.95$σ, MSE $0.0468$, SQNR 13.3 dB. With fewer bits the steps are coarser, so rounding is expensive and it pays to clip harder: the clip moves in from 2.47σ to 1.95σ, and each bit lost costs about 5.6 dB here.
</details>

<details><summary>NF.8</summary>

$0.3 = 1.2\times2^{-2}$; with 3 mantissa bits the neighbours are $1.125$ and $1.25$, so $0.3 \to 1.25\times2^{-2} = 0.3125$, relative error 4.2%. $70 = 1.09375\times2^6 \to 1.125\times2^6 = 72$, error 2.9%. $500$ exceeds 448; E4M3 has no infinity, so implementations saturate to 448 (error 10.4%) or produce NaN, depending on the conversion mode. This is why FP8 tensors carry a scale.
</details>

<details><summary>NF.9</summary>

See the text. The bound fails below the normal range: subnormals are evenly spaced by $2^{1-\text{bias}-m}$, so a tiny $x$ has a fixed absolute error and an unbounded relative one (values below half the smallest subnormal become 0). It also fails above the largest finite value, by overflow or saturation.
</details>

<details><summary>NF.10</summary>

E4M3 has 256 bit patterns. Only $S\,1111\,111$ is NaN (two patterns), leaving 254, and $+0$ and $-0$ are the same value, leaving 253. E5M2 reserves the whole top exponent $11111$ for infinities and NaNs, $2\times4 = 8$ patterns, leaving 248, minus the duplicate zero: 247.
</details>

<details><summary>NF.11</summary>

Normalised, the weights are $(0.133, -0.444, 0.056, 1)$, which round to NF4 levels $(0.161, -0.395, 0.080, 1)$, i.e. $(0.145, -0.355, 0.072, 0.90)$. The squared error is $0.00307$, worse than INT4's $0.00278$. Value by value: NF4 does better on $0.05$ (its levels are dense near zero, so it lands on $0.072$ instead of flushing to 0), but worse on $0.12$ and $-0.40$, which happen to sit close to INT4 levels ($1/7$ and $-3/7$ of the range) and far from NF4's. NF4 wins on average over Gaussian blocks, not on every block.
</details>

<details><summary>NF.12</summary>

Write $\max|v| = 2^k t$ with $t\in[1, 2)$. Then $X = 2^{k-2}$ and $\max|v|/X = 4t \in [4, 8)$. Whenever $4t \gt 6$, i.e. $t \gt 1.5$, the largest value saturates at 6, losing up to $(8 - 6)/8 = 25\%$. The rule $X = 2^{\lceil\log_2(\max|v|/6)\rceil}$ never clips. On Gaussian blocks of 32 the code finds 29% of blocks clip under the standard rule, yet the relative MSE is 0.0132 either way (0.0133 for the no-clip rule): the clipped values are few, while the no-clip rule doubles the step for all other values in those blocks. An exact scale $\max|v|/6$ gets 0.0102. The real loss is the power-of-two restriction, which is the motivation for NVFP4's E4M3 scale.
</details>

<details><summary>NF.13</summary>

$D(4) = 2^{-8} = 0.0039$, and $10\log_{10}(0.0095/0.0039) = 3.9$ dB, about 0.64 bits. Entropy coding the quantiser's output (variable-length codes) closes most of it, down to the 1.53 dB of uniform scalar quantisation; vector quantisation, which quantises several weights jointly to points of a lattice or codebook (QuIP#'s E8 lattice, AQLM), closes more. Both trade decoding speed for accuracy.
</details>

<details><summary>NF.14</summary>

Expect per-channel round-to-nearest INT4 to raise perplexity noticeably on a small model (small models suffer most), groups of 128 to recover much of the gap, and NF4 per 64 to be close to or slightly better than INT4 per 128. The histogram of per-input-channel maxima typically has a long right tail: a handful of channels with maxima many times the median, which is what makes groups along the input dimension necessary. The next chapter's methods (GPTQ, AWQ) close the remaining gap without changing the format.
</details>
