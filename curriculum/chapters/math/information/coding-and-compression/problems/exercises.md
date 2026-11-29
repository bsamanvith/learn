# Exercises — Coding and compression

🟢 warm-up · 🟡 core · 🔴 stretch · 🟣 proof · 🔁 callback · 💻 simulate. Solutions at the bottom.

---

### CC.1 🟢 Which codes work?
For each code, say whether it is prefix-free, uniquely decodable, or neither, and compute its Kraft
sum: (a) $\{0, 10, 110, 111\}$; (b) $\{0, 01, 011\}$; (c) $\{0, 1, 01\}$.

### CC.2 🟢 Build a Huffman code
Construct a Huffman code for $p = (0.35, 0.25, 0.2, 0.1, 0.1)$. Give the codewords, the expected
length and the entropy.

### CC.3 🟢 One common symbol
For $p = (0.9, 0.05, 0.05)$, find the Huffman code's expected length and the entropy. Then Huffman-code
pairs of symbols and find the rate per symbol.

### CC.4 🟡 The lower bound
Prove that every prefix code satisfies $L \ge H(X)$, with equality iff $p(x) = 2^{-\ell(x)}$ for all $x$.

### CC.5 🟡 From lengths to a code
Check that the lengths $(1, 3, 3, 3, 4, 4)$ satisfy Kraft's inequality and build a prefix code with
them using the canonical construction.

### CC.6 🟡 The wrong code
Data come from $p = (\frac12, \frac14, \frac14)$, but you use the optimal code for
$q = (\frac14, \frac14, \frac12)$. What is your expected length, and how does it split into entropy and
KL divergence?

### CC.7 🟡 Arithmetic coding
With $p(a) = 0.6$, $p(b) = 0.3$, $p(c) = 0.1$, find the arithmetic-coding interval of the message "ba",
its information content, and a codeword of $\lceil\log_2\frac1P\rceil + 1$ bits.

### CC.8 🟡 Coding dice
How many bits per roll does the best symbol code for a fair die need? How many if you code 3 rolls in
one byte, or 5 rolls in 13 bits? What is the limit?

### CC.9 🟣 Kraft's inequality
Prove both directions of Kraft's inequality for prefix codes.

### CC.10 🟣 McMillan's theorem
Prove that every uniquely decodable code satisfies $\sum_x2^{-\ell(x)} \le 1$.

### CC.11 🟣 Huffman is optimal
Prove that Huffman's algorithm produces an optimal prefix code.

### CC.12 🔴 How much does English say?
With 26 letters and a space, what is the maximum entropy per character? Shannon estimated 0.6 to 1.3
bits per letter for English. What compression ratio against 8-bit ASCII does 1 bit per character
correspond to, and what does it mean that gzip achieves only about 2.3?

### CC.13 🔴 Comparing language models
Model A has a test loss of 2.1 nats per token with a tokeniser averaging 4.2 bytes per token. Model B has
1.65 nats per token at 3.1 bytes per token. Which compresses the test set better? Which has the lower
perplexity?

### CC.14 🔁 When fixed length is optimal
Using Gibbs' inequality from <a href="/math/information/entropy-and-kl/">entropy and KL</a>, show that
$H(X) \le \log_2k$ for $k$ symbols, with equality only for the uniform distribution. When is a
fixed-length code of $\log_2k$ bits optimal?

### CC.15 💻 The price of learning
Code a text with the adaptive Krichevsky–Trofimov model,
$q(x_{t+1} = a \mid x_{1:t}) = (c_a + \frac12)/(t + \frac k2)$, and compare its code length per character
with the empirical entropy of the same text, for the first 1,000, 10,000 and 100,000 characters.
Compare the overhead with $\frac{k-1}{2}\log_2m$ bits in total.

---

## Solutions

<details><summary>CC.1</summary>

(a) Prefix-free, Kraft sum 1. (b) Not prefix-free (0 is a prefix of 01) but uniquely decodable: each
codeword starts with 0, so the 0s mark where codewords begin. Kraft sum $0.875$. (c) Neither: "01"
parses as $0, 1$ or as $01$. Kraft sum $1.25 > 1$, so no uniquely decodable code has these lengths.

</details>

<details><summary>CC.2</summary>

Merge $0.1 + 0.1 = 0.2$, then $0.2 + 0.2 = 0.4$, then $0.35 + 0.25 = 0.6$, then $0.6 + 0.4$. Lengths
$(2, 2, 2, 3, 3)$, for example $00, 01, 10, 110, 111$. $L = 2(0.8) + 3(0.2) = 2.2$ bits and $H = 2.159$ bits.

</details>

<details><summary>CC.3</summary>

Lengths $(1, 2, 2)$: $L = 1.1$ bits, against $H = 0.569$. Huffman on the 9 pairs gives 0.728 bits per
symbol. Longer blocks or arithmetic coding approach 0.569.

</details>

<details><summary>CC.4</summary>

Let $Z = \sum2^{-\ell(x)} \le 1$ and $q = 2^{-\ell}/Z$. Then $L - H = \mathrm{KL}(p\Vert q) + \log_2(1/Z)$. Both terms are
$\ge 0$, and both vanish iff $q = p$ and $Z = 1$, that is, iff $p(x) = 2^{-\ell(x)}$.

</details>

<details><summary>CC.5</summary>

$\frac12 + 3\cdot\frac18 + 2\cdot\frac1{16} = 1$. Canonical code: $0, 100, 101, 110, 1110, 1111$. Each
codeword is the previous one plus 1, shifted left when the length increases.

</details>

<details><summary>CC.6</summary>

The code for $q$ has lengths $(2, 2, 1)$, so $L = \frac12\cdot2 + \frac14\cdot2 + \frac14\cdot1 = 1.75$ bits.
$H(p) = 1.5$ and $\mathrm{KL}(p\Vert q) = \frac12\log_22 + 0 + \frac14\log_2\frac12 = 0.25$. The correct code
for $p$, with lengths $(1, 2, 2)$, achieves 1.5.

</details>

<details><summary>CC.7</summary>

$b$ gives $[0.6, 0.9)$, then $a$ gives $[0.6, 0.78)$, of width $0.18$ and information content
$\log_2\frac{1}{0.18} = 2.47$ bits. Use $\lceil2.47\rceil + 1 = 4$ bits: the smallest multiple of $1/16$
at least $0.6$ is $0.625 = 0.1010_2$, and $[0.625, 0.6875)$ lies inside the interval. The codeword is
1010.

</details>

<details><summary>CC.8</summary>

Huffman for 6 equal symbols uses lengths $(2, 2, 3, 3, 3, 3)$: $8/3 = 2.667$ bits. Three rolls have
$216 \le 256$ outcomes, so a byte holds them: $8/3$ again. Five rolls have $7{,}776 \le 8{,}192 = 2^{13}$
outcomes: $13/5 = 2.6$ bits. The limit is $\log_26 = 2.585$.

</details>

<details><summary>CC.9</summary>

See section 7: count the strings of length $\ell_{\max}$ that each codeword prefixes for one direction,
and use the canonical construction with $c_i = \sum_{j<i}2^{-\ell_j}$ for the other.

</details>

<details><summary>CC.10</summary>

See section 7: $S^m = \sum_ja_j2^{-j} \le m\ell_{\max}$ because unique decodability forces $a_j \le 2^j$.
If $S > 1$, $S^m$ grows exponentially and eventually exceeds $m\ell_{\max}$.

</details>

<details><summary>CC.11</summary>

See section 7. The two lemmas are: some optimal code makes the two least likely symbols sibling
leaves at maximum depth, and splitting a merged symbol adds $p(x) + p(y)$ to the expected length
regardless of the code. Induct on the alphabet size.

</details>

<details><summary>CC.12</summary>

$\log_227 = 4.75$ bits. One bit per character is $1/8 = 12.5\%$ of ASCII. gzip at about 2.3 bits per
character exploits only short repeated strings. The gap down to Shannon's estimate is the structure
that only a model of grammar, meaning and world knowledge can predict, which is what language
models learn.

</details>

<details><summary>CC.13</summary>

Convert to bits per byte. A: $2.1/\ln2 = 3.03$ bits per token, $3.03/4.2 = 0.721$ bits per byte.
B: $1.65/\ln2 = 2.38$ bits per token, $0.768$ bits per byte. A compresses better although B has the lower
per-token perplexity ($e^{1.65} = 5.2$ against $e^{2.1} = 8.2$): B's tokens are shorter, so each one is
easier to predict.

</details>

<details><summary>CC.14</summary>

$\log_2k - H(p) = \mathrm{KL}(p\Vert u) \ge 0$ for the uniform $u$, with equality iff $p = u$. A fixed-length
code with $\log_2k$ bits has $L = \log_2k \ge H$, so it is optimal iff $k$ is a power of 2 and $p$ is
uniform. (When $k$ is a power of 2 and $p$ is not uniform, Huffman does strictly better.)

</details>

<details><summary>CC.15</summary>

On the documentation text in [`sims/coding_and_compression.py`](../sims/coding_and_compression.py), the
overhead per character is 0.26 bits after 1,000 characters, 0.040 after 10,000 and 0.0054 after
100,000. It shrinks like $\frac{\log m}{m}$, as predicted. The formula with $k = 95$ overestimates it by a
constant factor at these sizes, because many of the 95 symbols never appear early on, and the
$\frac{k-1}{2}\log_2m$ term has a negative constant correction.

</details>
