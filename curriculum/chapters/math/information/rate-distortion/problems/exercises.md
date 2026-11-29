# Exercises — Rate–distortion theory

🟢 warm-up · 🟡 core · 🔴 stretch · 🟣 proof · 🔁 callback · 💻 simulate. Solutions at the bottom.

---

### RD.1 🟢 Reading the curve
For fair bits with Hamming distortion, find $R(0)$, $R(0.1)$, $R(0.5)$, and the distortion achievable at
half a bit per flip.

### RD.2 🟢 A biased source
For $X \sim \text{Bernoulli}(0.2)$ with Hamming distortion, find $D_{\max}$, $R(0)$ and $R(0.1)$.

### RD.3 🟢 Bits and decibels
Show that for a Gaussian source each extra bit per sample improves the best achievable SNR by 6.02
dB. What SNR is possible at 8 bits?

### RD.4 🟢 A Gaussian at one bit
A Gaussian source has variance 4. What distortion is achievable at 1 bit per sample? How many bits do
you need for $D = 0.01$?

### RD.5 🟡 The naive scheme
For fair bits, the scheme "store a fraction $1 - 2D$ of the bits and guess the rest" has rate $1 - 2D$
and distortion $D$. Show that it is never better than $R(D)$, and find the largest gap.

### RD.6 🟡 The Shannon lower bound
Show that for any source with density and squared-error distortion,
$R(D) \ge h(X) - \frac12\log(2\pi eD)$. Evaluate it for a Laplace source with unit variance at $D = 0.1$, and
compare with the Gaussian $R(D)$.

### RD.7 🟡 Water-filling
Three independent Gaussians have variances $9, 4, 1$. Find the rate allocation for total distortion
$D = 3$ and for $D = 6$.

### RD.8 🟡 The backward channel
For $X \sim \text{Bernoulli}(0.2)$ and $D = 0.1$, find $P(\hat X = 1)$ in the optimal test channel and check
that it gives $X$ the right marginal and the right distortion.

### RD.9 🟣 Convexity
Prove that $R(D)$ is non-increasing and convex.

### RD.10 🟣 The binary $R(D)$
Prove $R(D) = H(p) - H(D)$ for a Bernoulli($p$) source, $D \le p \le \frac12$, with Hamming distortion.

### RD.11 🟣 The Gaussian $R(D)$
Prove $R(D) = \frac12\log\frac{\sigma^2}{D}$ for $N(0, \sigma^2)$ with squared error, and show that every source
with variance $\sigma^2$ has $R(D)$ at most this.

### RD.12 🔴 The ELBO's rate
Show that $\mathbb E_x\mathrm{KL}(q(z\mid x)\Vert p(z)) = I_q(X; Z) + \mathrm{KL}(q(z)\Vert p(z))$, where $q(z) = \mathbb E_xq(z\mid x)$.
For $X \sim N(0, 1)$, encoder $z = aX + \sqrt v\,\varepsilon$ and prior $N(0, 1)$, find the rate, $I(X; Z)$ and
the minimum mean squared error of $X$ given $Z$. When does this encoder sit on the Gaussian $R(D)$ curve?

### RD.13 🔴 Blahut–Arimoto
Implement Blahut–Arimoto. Check it against $1 - H(D)$ for fair bits, and then compute two points of
$R(D)$ for the source $(0.4, 0.3, 0.2, 0.1)$ with Hamming distortion. Compare with
$H(p) - H(D) - D\log_23$.

### RD.14 🔁 Weights at 4 bits
Using <a href="/math/information/mutual-information/">mutual information</a> and the Gaussian $R(D)$,
what is the best possible SQNR for Gaussian weights stored at 4 bits each? How much do the best
16-level scalar quantiser and the best uniform 16-level quantiser lose?

### RD.15 💻 Quantisers against the bound
Run the Lloyd–Max algorithm for $N(0, 1)$ at 1–4 bits, and an entropy-coded uniform quantiser at several
step sizes. Plot SNR against rate together with the $R(D)$ line, and measure the gaps.

---

## Solutions

<details><summary>RD.1</summary>

$R(0) = 1$, $R(0.1) = 1 - H(0.1) = 0.531$, $R(0.5) = 0$. Half a bit achieves $D = 0.110$, the root of
$1 - H(D) = \frac12$.

</details>

<details><summary>RD.2</summary>

$D_{\max} = 0.2$ (always output 0). $R(0) = H(0.2) = 0.722$. $R(0.1) = H(0.2) - H(0.1) = 0.722 - 0.469 = 0.253$.

</details>

<details><summary>RD.3</summary>

$D(R + 1)/D(R) = 2^{-2} = \frac14$, and $10\log_{10}4 = 6.02$ dB. At 8 bits, $48.2$ dB.

</details>

<details><summary>RD.4</summary>

$D(1) = 4 \cdot 2^{-2} = 1$. For $D = 0.01$: $R = \frac12\log_2(4/0.01) = \frac12\log_2400 = 4.32$ bits.

</details>

<details><summary>RD.5</summary>

$R(D) = 1 - H(D)$ is convex with the same endpoints $(0, 1)$ and $(\frac12, 0)$ as the chord $1 - 2D$, so it
lies below it. The gap $H(D) - 2D$ is maximised where $H'(D) = \log_2\frac{1-D}{D} = 2$, at $D = \frac15$,
giving $H(0.2) - 0.4 = 0.322$ bits.

</details>

<details><summary>RD.6</summary>

$I(X; \hat X) = h(X) - h(X - \hat X \mid \hat X) \ge h(X) - h(X - \hat X) \ge h(X) - \frac12\log(2\pi eD)$. For a Laplace
source with variance 1 (scale $1/\sqrt2$), $h = \log_2(2e/\sqrt2) = 1.943$ bits, and the bound at $D = 0.1$ is
$1.557$ bits, against the Gaussian $R(0.1) = 1.661$. A Laplace source is easier to compress than a
Gaussian with the same variance.

</details>

<details><summary>RD.7</summary>

$D = 3$: try $\lambda < 1$: $3\lambda = 3$ gives $\lambda = 1$, so $D_i = (1, 1, 1)$ and rates
$(\frac12\log_29, \frac12\log_24, 0) = (1.585, 1, 0)$, total 2.585 bits. $D = 6$: $\lambda \ge 1$ with
$2\lambda + 1 = 6$, so $\lambda = 2.5$, $D_i = (2.5, 2.5, 1)$, rates $(0.924, 0.339, 0)$, total 1.263 bits.

</details>

<details><summary>RD.8</summary>

$r = (p - D)/(1 - 2D) = 0.1/0.8 = 0.125$. Then $P(X = 1) = r(1 - D) + (1 - r)D = 0.1125 + 0.0875 = 0.2$, and
$P(X \ne \hat X) = D = 0.1$.

</details>

<details><summary>RD.9</summary>

See section 7: monotonicity because the feasible set grows with $D$; convexity by mixing the optimal
test channels and using convexity of $I(X; \hat X)$ in $p(\hat x \mid x)$.

</details>

<details><summary>RD.10</summary>

See section 7. The lower bound uses $H(X \mid \hat X) = H(X \oplus \hat X \mid \hat X) \le H(X \oplus \hat X) \le H(D)$; the
backward channel with $Z \sim \text{Bernoulli}(D)$ and $P(\hat X = 1) = (p - D)/(1 - 2D)$ achieves it.

</details>

<details><summary>RD.11</summary>

See section 7. For the upper bound with any source of variance $\sigma^2$, use the test channel
$\hat X = (1 - D/\sigma^2)(X + W)$ with independent $W \sim N(0, D\sigma^2/(\sigma^2 - D))$: its distortion is $D$,
and $I(X; \hat X) = I(X; X + W) \le \frac12\log(1 + \sigma^2/\operatorname{Var}W) = \frac12\log\frac{\sigma^2}{D}$, since the Gaussian
channel's capacity bounds the information for any input of variance $\sigma^2$.

</details>

<details><summary>RD.12</summary>

$\mathbb E_x\mathrm{KL}(q(z\mid x)\Vert p(z)) = \mathbb E\log\frac{q(z\mid x)}{q(z)} + \mathbb E\log\frac{q(z)}{p(z)}$. For the toy:
rate $= \frac{1}{2\ln2}(a^2 + v - 1 - \ln v)$ bits, $I = \frac12\log_2\frac{a^2 + v}{v}$, and MMSE $= 1 - \frac{a^2}{a^2 + v}$. It is on the
curve iff $a^2 + v = 1$: then $q(z) = p(z)$ and $I = \frac12\log_2\frac1v = R(\text{MMSE})$ since MMSE $= v$. With
$a = 0.9$, $v = 0.19$ the rate is 1.198 bits at distortion 0.19, exactly $R(0.19)$. With $a = 1$, $v = 0.25$
it pays 1.180 bits where 1.161 would do.

</details>

<details><summary>RD.13</summary>

For fair bits the iteration matches $1 - H(D)$ to four decimals. For $(0.4, 0.3, 0.2, 0.1)$, slope $-3$
gives $(D, R) = (0.130, 1.083)$, matching the formula. Slope $-1.5$ gives $(0.378, 0.297)$, against the
formula's $0.291$: the formula holds only for small enough $D$, when every reconstruction symbol
is still used with positive probability. Beyond that the optimal channel stops using the rarest
reconstruction.

</details>

<details><summary>RD.14</summary>

$D(4) = 2^{-8}\sigma^2$, an SQNR of $24.1$ dB. The best 16-level (Lloyd–Max) quantiser gets 20.2 dB and the
best uniform one 19.4 dB: 3.9 and 4.7 dB short. Coding weights jointly (vector quantisation, lattice
codebooks) or making them more uniform by rotation recovers part of the gap.

</details>

<details><summary>RD.15</summary>

See [`sims/rate_distortion.py`](../sims/rate_distortion.py) and the tour's Gaussian panel. Lloyd–Max sits
1.6 to 3.9 dB below the line, and the gap grows with the rate because its outputs become less
equally likely. The entropy-coded uniform quantiser approaches a constant 1.53 dB (0.254 bits) gap
at high rate.

</details>
