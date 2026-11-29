# Coding and compression

<Ref to="math/information/entropy-and-kl">Entropy</Ref> was introduced as a measure of uncertainty. This
chapter gives it an operational meaning: $H(X)$ is the smallest average number of bits per symbol
that any lossless code can achieve, and it can be approached as closely as you like. The same
argument shows that coding with the wrong distribution costs exactly the KL divergence, which is why
cross-entropy is the natural loss for predictive models and why a good predictor is a good compressor.

This chapter covers:
- codes, unique decodability and prefix codes;
- Kraft's and McMillan's inequalities;
- the source coding theorem, for single symbols and for blocks;
- Huffman coding and why it is optimal;
- arithmetic coding, and adaptive models;
- the cost of a wrong model, and language models as compressors.

## 1. Hook: Morse had the right idea

Morse code gives the commonest English letter, E, a single dot, and rare letters like Q four symbols.
On average that makes messages shorter than giving every letter the same length. Two questions
follow. How short can the average get? And what is the best way to choose the lengths?

Both have exact answers. If letters occur with probabilities $p_i$, the ideal length for letter $i$ is
$\log_2\frac{1}{p_i}$ bits, and the best achievable average is the entropy
$H = \sum_ip_i\log_2\frac{1}{p_i}$. If all the $p_i$ are powers of $\frac12$, you can hit $H$ exactly,
and otherwise you can come within a bit, or within any fraction of a bit by coding several symbols at
once.

## 2. Intuition: codewords as slices of the unit interval

A binary codeword like 101 names the set of binary fractions $0.101\ldots$, the interval
$[0.625, 0.75)$ of width $2^{-3}$. A codeword of length $\ell$ owns an interval of width $2^{-\ell}$.
If no codeword is a prefix of another, their intervals don't overlap. So a prefix code is a way of
cutting the unit interval into disjoint slices, and the slices can't add up to more than 1.

You have a budget of 1 to spend. A symbol that gets a slice of width $2^{-\ell}$ costs $\ell$ bits
each time it occurs. To minimise the average cost, give each symbol a slice in proportion to how often
it occurs: width $p_i$, so cost $\log_2\frac{1}{p_i}$. The average cost is then the entropy. Lengths
must be whole numbers, which costs up to one bit per symbol, but that rounding loss can be spread over
long blocks. Arithmetic coding does exactly this slicing for a whole message at once.

## 3. Definition

Let $X$ take values in a finite alphabet $\mathcal X$ with pmf $p$.

- A **(binary) code** $C$ maps each $x \in \mathcal X$ to a **codeword** $C(x) \in \{0, 1\}^*$ of length
  $\ell(x)$. Its **expected length** is $L(C) = \sum_xp(x)\ell(x)$.
- The **extension** of $C$ codes a sequence by concatenation: $C(x_1x_2\cdots x_n) = C(x_1)C(x_2)\cdots C(x_n)$.
- $C$ is **uniquely decodable** if its extension is injective: every bit string has at most one parse.
- $C$ is a **prefix code** (prefix-free, instantaneous) if no codeword is a prefix of another. Prefix
  codes are uniquely decodable, and each symbol can be decoded as soon as its last bit arrives.

**Kraft's inequality.** A prefix code with lengths $\ell_1, \dots, \ell_k$ exists if and only if

$$\sum_{i=1}^k2^{-\ell_i} \le 1 .$$

**McMillan's theorem.** Every uniquely decodable code satisfies the same inequality.

**Source coding theorem (one symbol).** The minimum expected length $L^*$ over uniquely decodable codes
satisfies

$$H(X) \le L^* < H(X) + 1 ,$$

with $L^* = H(X)$ exactly when every $p(x)$ is a power of $\frac12$.

**Source coding theorem (blocks).** Coding blocks of $n$ i.i.d. symbols, the minimum expected length per
symbol $L^*_n/n$ satisfies $H(X) \le L^*_n/n < H(X) + \frac1n$, so it tends to $H(X)$.

## 4. Worked examples

### (a) Five symbols, two optimal codes

Take $p = (0.4, 0.2, 0.2, 0.1, 0.1)$, with entropy $H = 2.122$ bits. Huffman's algorithm merges the two
0.1s, then two of the three 0.2s, and so on. Depending on how ties are broken it produces lengths
$(2, 2, 2, 3, 3)$ or $(1, 2, 3, 4, 4)$. Both average exactly 2.2 bits and both have Kraft sum 1.
They differ in the variance of the length, 0.16 against 1.36, which matters for buffering.

The **Shannon code** uses $\ell_i = \lceil\log_2\frac1{p_i}\rceil = (2, 3, 3, 4, 4)$, with Kraft sum
$0.625$ and average 2.8 bits. That is within the guaranteed $H + 1 = 3.12$, but wasteful: the slack in
Kraft's sum is bits left on the table.

### (b) One very common symbol

For $p = (0.9, 0.05, 0.05)$, $H = 0.569$ bits, but no symbol code can use less than 1 bit per symbol,
and Huffman uses 1.1. Similarly a skewed bit with $P(1) = 0.1$ has $H = 0.469$, and coding it alone
costs 1 bit. Huffman on blocks of $m$ bits gives:

| block length $m$ | 1 | 2 | 3 | 4 | 6 | 8 |
|---|---|---|---|---|---|---|
| bits per symbol | 1.000 | 0.645 | 0.533 | 0.493 | 0.470 | 0.476 |
| $H + 1/m$ | 1.469 | 0.969 | 0.802 | 0.719 | 0.636 | 0.594 |

The rate approaches $H$ but not monotonically: Huffman on blocks is optimal for each block length,
but the block lengths don't nest.

### (c) Arithmetic coding by hand

With $p(a) = 0.6$, $p(b) = 0.3$, $p(c) = 0.1$, assign $a \mapsto [0, 0.6)$, $b \mapsto [0.6, 0.9)$,
$c \mapsto [0.9, 1)$, and refine the current interval in the same proportions for each new symbol.
The message "aabac" ends with the interval $[0.27432, 0.28080)$, of width
$0.6 \cdot 0.6 \cdot 0.3 \cdot 0.6 \cdot 0.1 = 0.00648$. Its information content is
$\log_2\frac{1}{0.00648} = 7.27$ bits. The 9-bit fraction $0.010001101_2 = 0.27539$, together with every
continuation of it, lies inside the interval, so those 9 bits identify the message.

### (d) Compressing English

Take the docstrings of 30 Python standard-library modules: about 264,000 characters of English with
some code. On Python 3.13:

| method | bits per character |
|---|---|
| raw ASCII | 8 |
| entropy of the character frequencies | 4.74 |
| Huffman code on those frequencies | 4.78 |
| adaptive context model, order 1 + arithmetic coding | 3.82 |
| adaptive context model, order 2 | 2.99 |
| adaptive context model, order 4 | 2.40 |
| gzip $-9$ | 2.35 |
| xz | 2.07 |

Each extra character of context makes the predictions sharper, and every bit of better prediction is a
bit saved. The context models here are a dozen lines of code ([`sims/coding_and_compression.py`](sims/coding_and_compression.py)).
Stronger predictors compress further. Shannon (1951) estimated from human guessing experiments that
English carries between 0.6 and 1.3 bits per letter.

## 5. Faded example

Build a Huffman code for $p = (0.3, 0.25, 0.2, 0.15, 0.1)$.

1. Merge the two smallest, $0.15 + 0.1 = 0.25$. The list is now $(0.3, 0.25, 0.25, 0.2)$.
2. Merge the two smallest again: $0.2 + 0.25 = \_\_\_$.
3. Continue until one node remains, and read off the lengths.
4. Your turn: compute the expected length and compare with $H = 2.228$ bits.

<details><summary>Answers</summary>

2: $0.45$ (either 0.25 can be used). The list is $(0.45, 0.3, 0.25)$.
3: merge $0.3 + 0.25 = 0.55$, then $0.55 + 0.45 = 1$. The lengths are $(2, 2, 2, 3, 3)$ for
$(0.3, 0.25, 0.2, 0.15, 0.1)$.
4: $L = 2(0.3 + 0.25 + 0.2) + 3(0.15 + 0.1) = 2.25$ bits, 0.022 bits above the entropy.

</details>

## 6. Quick checks

1. Is the code $\{0, 01, 11\}$ prefix-free? Is it uniquely decodable?
2. Can a prefix code have lengths $(1, 2, 2, 3)$?
3. What is the expected length of the best code for a fair die, coded one roll at a time?
4. If you code data from $p$ with ideal lengths $\log_2\frac1q$, what is your average length?
5. Why can't Huffman coding of single symbols get below 1 bit per symbol?
6. A model's test loss is 2.3 nats per token. How many bits per token would arithmetic coding with it
   use?

<details><summary>Answers</summary>

1. No, 0 is a prefix of 01. Yes: read the string backwards, and the reversed codewords
   $\{0, 10, 11\}$ form a prefix code.
2. No: $\frac12 + \frac14 + \frac14 + \frac18 > 1$.
3. $8/3 = 2.67$ bits (lengths 2, 2, 3, 3, 3, 3), against $H = \log_26 = 2.585$.
4. $H(p) + \mathrm{KL}(p\Vert q)$ bits.
5. Every codeword has at least one bit.
6. $2.3/\ln2 = 3.32$ bits per token. Its perplexity is $e^{2.3} \approx 10$.

</details>

## 7. Theory

### Kraft's inequality

*Prefix code ⇒ inequality.* Let $\ell_{\max}$ be the longest length. A codeword of length $\ell_i$ is the
prefix of exactly $2^{\ell_{\max} - \ell_i}$ strings of length $\ell_{\max}$, and since no codeword is a
prefix of another, these sets are disjoint. There are $2^{\ell_{\max}}$ strings in all, so
$\sum_i2^{\ell_{\max} - \ell_i} \le 2^{\ell_{\max}}$.

*Inequality ⇒ prefix code.* Sort the lengths $\ell_1 \le \dots \le \ell_k$. Give symbol $i$ the first
$\ell_i$ bits of the binary expansion of $c_i = \sum_{j<i}2^{-\ell_j}$. These numbers are increasing, and
$c_{i+1} - c_i = 2^{-\ell_i}$, so the codeword intervals $[c_i, c_i + 2^{-\ell_i})$ are disjoint and lie in
$[0, 1)$ by the inequality. Disjoint dyadic intervals means no codeword is a prefix of another. This
construction is the **canonical code** used by DEFLATE (gzip), which stores only the lengths.

### McMillan: unique decodability costs nothing

Let $C$ be uniquely decodable with maximum length $\ell_{\max}$, and $S = \sum_x2^{-\ell(x)}$. Then

$$S^m = \sum_{x_1, \dots, x_m}2^{-(\ell(x_1) + \dots + \ell(x_m))} = \sum_{j=1}^{m\ell_{\max}}a_j2^{-j},$$

where $a_j$ counts the $m$-symbol sequences whose code has $j$ bits. Unique decodability means these
codes are distinct, so $a_j \le 2^j$. Hence $S^m \le m\ell_{\max}$ for every $m$, which is only possible
if $S \le 1$. So any lengths achievable by a uniquely decodable code are achievable by a prefix code.

### The source coding theorem

*Lower bound.* Let $Z = \sum_x2^{-\ell(x)} \le 1$ and $q(x) = 2^{-\ell(x)}/Z$. Then

$$L - H = \sum_xp(x)\log_2\frac{p(x)}{2^{-\ell(x)}} = \mathrm{KL}(p\Vert q) + \log_2\frac1Z \ge 0 ,$$

with equality iff $Z = 1$ and $q = p$, that is, $p(x) = 2^{-\ell(x)}$ for every $x$.

*Upper bound.* Lengths $\ell(x) = \lceil\log_2\frac{1}{p(x)}\rceil$ satisfy $\sum2^{-\ell(x)} \le \sum p(x) = 1$, so
a prefix code with them exists, and $\ell(x) < \log_2\frac1{p(x)} + 1$ gives $L < H + 1$.

*Blocks.* Apply both bounds to $X^n = (X_1, \dots, X_n)$, which has entropy $nH(X)$ for i.i.d. symbols,
and divide by $n$.

The **asymptotic equipartition property** explains the block result from another angle. By the law of
large numbers, $-\frac1n\log_2p(X_1, \dots, X_n) \to H$, so with high probability the sequence is one of
about $2^{nH}$ "typical" sequences, each with probability about $2^{-nH}$. Index those with $nH$ bits and
spend a flag bit on the rare atypical ones. Conversely, any set of fewer than $2^{n(H - \varepsilon)}$
sequences has vanishing probability, so no scheme can do better.

### Huffman's algorithm is optimal

Huffman's algorithm repeatedly replaces the two least probable symbols $x, y$ with a single symbol of
probability $p(x) + p(y)$, codes the smaller alphabet recursively, and appends 0 and 1 to that symbol's
codeword to get codewords for $x$ and $y$. Two lemmas prove it optimal.

1. *Some optimal code gives the two least likely symbols the two longest codewords, as siblings.*
   In an optimal code, if $p(a) > p(b)$ then $\ell(a) \le \ell(b)$; otherwise swapping their codewords
   would lower $L$. The deepest leaf has a sibling, since otherwise you could delete its last bit.
   Swap the two least likely symbols into that sibling pair without increasing $L$.
2. *Merging reduces the problem.* If $C'$ codes the merged alphabet and $C$ is obtained by splitting
   the merged symbol, then $L(C) = L(C') + p(x) + p(y)$. The added term doesn't depend on the code, so
   $C$ is optimal among codes in which $x, y$ are siblings iff $C'$ is optimal for the merged alphabet.

By induction on the alphabet size, Huffman's code is optimal among all prefix codes, and by McMillan
among all uniquely decodable symbol codes. It runs in $O(k\log k)$ time with a heap. The greedy
structure is the same as in other exchange-argument proofs in
[greedy algorithms](/computing/algorithms/greedy-algorithms/).

Huffman is optimal for *symbol* codes on a *known* distribution. It still wastes up to about one bit
per symbol when one probability is near 1, and it needs the distribution in advance.

### Arithmetic coding

Given any sequential model $q(x_t \mid x_{<t})$, arithmetic coding maintains an interval
$[\text{low}, \text{low} + w)$, starting from $[0, 1)$. For each symbol it moves to the sub-interval
owned by $x_t$, of width $w\cdot q(x_t \mid x_{<t})$. After $n$ symbols, $w = q(x_{1:n}) = \prod_tq(x_t \mid x_{<t})$.

**Claim.** $\ell = \lceil\log_2\frac{1}{w}\rceil + 1$ bits suffice. Let $c$ be the smallest multiple of
$2^{-\ell}$ that is at least low. Then $c < \text{low} + 2^{-\ell}$, and the whole dyadic interval
$[c, c + 2^{-\ell})$ lies inside $[\text{low}, \text{low} + w)$ because $2 \cdot 2^{-\ell} \le w$. Its
$\ell$ bits are therefore a prefix-free identifier for the message. So

$$\ell(x_{1:n}) < \log_2\frac{1}{q(x_{1:n})} + 2 = \sum_{t=1}^n\log_2\frac{1}{q(x_t \mid x_{<t})} + 2 .$$

The overhead is 2 bits per *message*, not per symbol. Practical coders use finite-precision integer
arithmetic with renormalisation, which adds a negligible cost. Because $q$ can change at every step,
arithmetic coding separates **modelling** from **coding**: any predictor, however complicated, gives a
compressor whose code length is its cumulative log-loss.

### Adaptive models and the price of learning

If the distribution is unknown, an adaptive model learns it while coding. The Krichevsky–Trofimov
estimator predicts the next symbol with probability $(c_x + \frac12)/(t + \frac k2)$, where $c_x$ counts
earlier occurrences and $k$ is the alphabet size. Its total code length exceeds that of the best fixed
distribution chosen in hindsight by about $\frac{k-1}{2}\log_2n$ bits, which is the minimum possible
for any universal code over i.i.d. sources, to leading order (Rissanen). Per symbol the overhead
vanishes like $\frac{\log n}{n}$. Each free parameter costs $\frac12\log_2n$ bits: the same quantity that
appears in the BIC penalty and in minimum description length.

### A wrong model costs the KL divergence

If symbols come from $p$ and you use lengths $\log_2\frac{1}{q(x)}$, via arithmetic coding with model $q$,
the expected cost per symbol is

$$\mathbb E_p\Big[\log_2\frac{1}{q(X)}\Big] = \sum_xp(x)\log_2\frac{1}{p(x)} + \sum_xp(x)\log_2\frac{p(x)}{q(x)} = H(p) + \mathrm{KL}(p\Vert q) .$$

With integer lengths $\lceil\log_2\frac1q\rceil$ the cost is less than $H(p) + \mathrm{KL}(p\Vert q) + 1$.
The KL divergence is the price of the wrong model, in bits, and it is zero only when $q = p$. For
sequences, the cost of coding $x_{1:n}$ with model $q$ is the negative log-likelihood
$-\log_2q(x_{1:n})$. Maximum likelihood is shortest code length.

### Language models are compressors

A language model trained with cross-entropy loss minimises the average of
$-\log q(x_t \mid x_{<t})$ over its training tokens: its expected code length under arithmetic coding.
Its test loss in nats per token, divided by $\ln2$, is the number of bits per token it would compress
the test set to, ignoring the 2-bit overhead and the size of the model itself. Perplexity is
$2^{\text{bits per token}}$, the effective number of equally likely choices per token. Reporting
**bits per byte** instead of per token makes models with different tokenisers comparable
(<Ref to="ml/llm/language-modelling">language modelling</Ref>).

Delétang et al. (2024) took this literally, running arithmetic coding with large models. A
70-billion-parameter model trained only on text compressed ImageNet image patches to 43.4% of their size
and LibriSpeech audio to 16.4%, ahead of PNG (58.5%) and FLAC (30.3%). Counting the model's own size
reverses the ranking for any dataset smaller than the model, which is the point of minimum description
length: the true cost of a compressor includes describing it.

### Going deeper

- **Asymmetric numeral systems** (Duda, 2009) match arithmetic coding's compression with
  table-driven speed. They are used in Zstandard, Apple's LZFSE and JPEG XL.
- **Lempel–Ziv** coders (gzip, xz) need no explicit model. They replace repeated strings by pointers,
  and LZ78 is universal: its rate converges to the entropy rate of any stationary ergodic source.
- **Kolmogorov complexity** asks for the shortest *program* that prints a string, a model-free notion
  of information content. It is uncomputable, but compression gives upper bounds
  ([Kolmogorov complexity](/math/information/kolmogorov-complexity/)).
- **The Hutter Prize** pays for compressing a fixed 1 GB Wikipedia file, on the view that
  compression measures understanding.
- **Lossy compression** gives up exact recovery for a fidelity criterion. Its limit is the
  rate–distortion function ([rate–distortion](/math/information/rate-distortion/)).

## 8. Pitfalls

- **Confusing the entropy bound with a per-message guarantee.** $H$ bounds the *average* length.
  A particular message can be shorter or longer, and no lossless code shortens every input: there
  are $2^n$ strings of $n$ bits but only $2^n - 1$ shorter ones.
- **Forgetting the model's description length.** Code length under a model ignores the bits needed
  to send the model. For a fair comparison of compressors, count both.
- **Mixing nats and bits.** Losses in nats divide by $\ln2 = 0.693$ to give bits.
- **Comparing perplexities across tokenisers.** Per-token numbers depend on token length. Convert to
  bits per byte or per character.
- **Expecting Huffman to approach the entropy on skewed sources.** One bit per symbol is the floor
  for symbol codes. Use blocks or arithmetic coding.

## 9. Simulation

[`sims/coding_and_compression.py`](sims/coding_and_compression.py) recomputes every number above:
- Huffman and Shannon codes for the five-symbol source, with both optimal length sets;
- the dyadic source;
- Huffman on blocks of a skewed bit;
- arithmetic coding of "aabac" with exact fractions;
- the compression table, with gzip, bz2, xz and adaptive context models;
- perplexity conversions;
- the answers to the exercises.

## 12. Connections

- ← Entropy, cross-entropy and KL come from <Ref to="math/information/entropy-and-kl">entropy and KL</Ref>.
- → <Ref to="ml/llm/language-modelling">Language modelling</Ref>: log-loss on text is code length,
  and perplexity is its exponential.
- → [Kolmogorov complexity](/math/information/kolmogorov-complexity/) drops the probabilistic model and
  asks for the shortest program.
- → [Rate–distortion theory](/math/information/rate-distortion/) is the limit for lossy compression.
- ↔ Huffman's algorithm is a classic of [greedy algorithms](/computing/algorithms/greedy-algorithms/).

## Further reading

- Cover and Thomas, *Elements of Information Theory*, ch. 5: Kraft, McMillan, Huffman and the source
  coding theorem with full proofs; ch. 3 for the AEP; ch. 13 for universal coding and Lempel–Ziv.
- MacKay, *Information Theory, Inference, and Learning Algorithms*, ch. 4–6: symbol codes, stream
  codes and arithmetic coding, with exercises. Free online.
- Huffman, "A method for the construction of minimum-redundancy codes" (1952): two and a half pages.
- Delétang et al., "Language modeling is compression" (2024).
- Shannon, "Prediction and entropy of printed English" (1951).
