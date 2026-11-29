# Rate–distortion theory

[Lossless compression](/math/information/coding-and-compression/) can't go below the entropy, and for
continuous data the entropy is infinite: describing a real number exactly takes infinitely many bits.
Every practical codec for images, audio, video, sensor data or neural-network weights is therefore
lossy. Rate–distortion theory gives the limit for lossy compression: the minimum number of bits per
sample needed to reconstruct the source within an average distortion $D$. Like the entropy, it is a
single formula, here a minimum of <Ref to="math/information/mutual-information">mutual information</Ref>.

This chapter covers:
- the lossy compression problem and the rate–distortion function;
- why $R(D)$ is convex and non-increasing, and the coding theorem;
- the binary source, the Gaussian source, and reverse water-filling;
- the Blahut–Arimoto algorithm for computing $R(D)$;
- scalar quantisers against the bound;
- the ELBO of a VAE as a rate–distortion trade-off.

## 1. Hook: half a bit per coin flip

Store a long sequence of fair coin flips at half a bit per flip, accepting some errors. Keeping every
second flip and guessing the others costs exactly half a bit and gets 25% of flips wrong. Can you do
better?

Yes. The best achievable error rate at half a bit per flip is the $D$ with $1 - H(D) = \frac12$, which is
$D = 0.110$: less than half the naive error. The naive scheme describes half the flips perfectly and
the other half not at all. Good codes describe every flip a little, by quantising long blocks of
flips jointly. Sections 4(a) and 7 show why $1 - H(D)$ is the answer and why nothing can beat it.

## 2. Intuition: buying a good-enough description

Think of the encoder as choosing, for each source sequence, a reconstruction from a codebook of
$2^{nR}$ sequences. The decoder only needs the index. The question is how big the codebook must be
for every likely source sequence to have a codeword within distortion $D$.

Each codeword "covers" the source sequences within distortion $D$ of it. If a typical codeword covers
a fraction $2^{-nR(D)}$ of the typical source sequences, you need about $2^{nR(D)}$ codewords to cover
them all, so $nR(D)$ bits. The mutual information $I(X; \hat X)$ measures exactly this: how much a
good-enough reconstruction pins down the source. Minimising it over all ways of producing a
good-enough $\hat X$ gives the cheapest description.

The theory also tells you what the errors of an optimal code look like. For a Gaussian source, the
source equals the reconstruction plus independent Gaussian noise, and the reconstruction has *less*
variance than the source. An optimal lossy code smooths.

## 3. Definition

A **source** emits i.i.d. symbols $X_i \sim p(x)$. A **distortion measure** $d : \mathcal X \times \hat{\mathcal X} \to [0, \infty)$
scores a reconstruction, for example Hamming distortion $d(x, \hat x) = \mathbf 1\{x \ne \hat x\}$ or squared
error $d(x, \hat x) = (x - \hat x)^2$. Distortion of a block is the average
$d(x_{1:n}, \hat x_{1:n}) = \frac1n\sum_id(x_i, \hat x_i)$.

An **$(n, R)$ code** is an encoder $f : \mathcal X^n \to \{1, \dots, 2^{nR}\}$ and a decoder
$g : \{1, \dots, 2^{nR}\} \to \hat{\mathcal X}^n$. The pair $(R, D)$ is **achievable** if there are codes with
$\limsup_n\mathbb E\,d(X_{1:n}, g(f(X_{1:n}))) \le D$.

The **rate–distortion function** is

$$R(D) = \min_{p(\hat x \mid x)\,:\;\mathbb E\,d(X, \hat X) \le D} I(X; \hat X) ,$$

the minimum over conditional distributions ("test channels") whose expected distortion is at most $D$.

**Rate–distortion theorem** (Shannon, 1959). $(R, D)$ is achievable if and only if $R \ge R(D)$.

Key values:
- $D_{\max} = \min_{\hat x}\mathbb E\,d(X, \hat x)$, the distortion of the best constant guess. For
  $D \ge D_{\max}$, $R(D) = 0$.
- For a discrete source with Hamming distortion, $R(0) = H(X)$.
- For a continuous source with squared error, $R(D) \to \infty$ as $D \to 0$.

## 4. Worked examples

### (a) Bits with Hamming distortion

For $X \sim \text{Bernoulli}(p)$ with $p \le \frac12$ and Hamming distortion,

$$R(D) = H(p) - H(D) \quad (0 \le D \le p), \qquad R(D) = 0 \quad (D \ge p) .$$

For fair bits: $R(0.05) = 0.714$, $R(0.1) = 0.531$, $R(0.2) = 0.278$, and $R(D) = \frac12$ at
$D = 0.110$. For $p = 0.2$: $R(0) = 0.722 = H(0.2)$, $R(0.1) = 0.253$, and $D_{\max} = 0.2$, the error rate
of always guessing 0. The naive scheme of sending a fraction of the bits traces the straight chord
from $(0, H(p))$ to $(D_{\max}, 0)$, which lies above the convex curve.

### (b) A Gaussian with squared error

For $X \sim N(0, \sigma^2)$,

$$R(D) = \frac12\log_2\frac{\sigma^2}{D} \quad (0 < D \le \sigma^2), \qquad D(R) = \sigma^22^{-2R} .$$

Each bit divides the distortion by 4: an SNR gain of $10\log_{10}4 = 6.02$ dB. At 1, 2, 3 and 4 bits the
best possible distortions are $0.25$, $0.0625$, $0.0156$ and $0.0039$ times $\sigma^2$.

### (c) Real quantisers against the bound

The best fixed-rate scalar quantisers for $N(0, 1)$, found by the Lloyd–Max algorithm, achieve:

| bits | Lloyd–Max distortion | $D(R)$ bound | gap |
|---|---|---|---|
| 1 | 0.3634 | 0.2500 | 1.62 dB |
| 2 | 0.1175 | 0.0625 | 2.74 dB |
| 3 | 0.0345 | 0.0156 | 3.45 dB |
| 4 | 0.0095 | 0.0039 | 3.86 dB |

The 1-bit quantiser outputs $\pm\sqrt{2/\pi}\,\sigma = \pm0.80\sigma$, giving $D = 1 - 2/\pi$. Part of the gap is
that a fixed-rate quantiser's outputs are not equally likely, so entropy coding them helps. A uniform
quantiser followed by entropy coding approaches a constant gap of
$\frac12\log_2\frac{\pi e}{6} = 0.254$ bits, or 1.53 dB, at high rate: in a simulation, the gap is 0.31,
0.27 and 0.26 bits at steps 1, 0.5 and 0.25. The remaining 0.254 bits can only be recovered by
quantising vectors, because a cube is a worse space-filler than a sphere.

### (d) Reverse water-filling

Independent Gaussians with variances $(4, 2, 1, 0.25)$, total distortion budget $D = 2$. Solve
$\sum_i\min(\lambda, \sigma_i^2) = 2$: if $\lambda \ge 0.25$, then $3\lambda + 0.25 = 2$, so $\lambda = 0.583$.
The distortions are $(0.583, 0.583, 0.583, 0.25)$, and the rates
$\frac12\log_2\frac{\sigma_i^2}{D_i} = (1.389, 0.889, 0.389, 0)$, for a total of 2.67 bits per vector. The smallest
component is not described at all. With a budget of $D = 0.4$ the level falls to $0.1$, every component
gets bits, and the total is 7.14.

## 5. Faded example

Find $R(D)$ for fair bits at $D = 0.1$, and the test channel that achieves it.

1. The lower bound: $I(X; \hat X) = H(X) - H(X \mid \hat X) = 1 - H(X \oplus \hat X \mid \hat X) \ge 1 - H(X \oplus \hat X)$.
2. $X \oplus \hat X$ is 1 with probability $\mathbb E\,d \le 0.1$, so $H(X \oplus \hat X) \le H(0.1) = \_\_\_$.
3. So $R(0.1) \ge \_\_\_$.
4. Your turn: give a test channel that achieves it, and check its distortion.

<details><summary>Answers</summary>

2: $H(0.1) = 0.469$ ($H$ is increasing on $[0, \frac12]$).
3: $1 - 0.469 = 0.531$ bits.
4: Take $\hat X$ a fair bit and $X = \hat X \oplus Z$ with $Z \sim \text{Bernoulli}(0.1)$ independent of $\hat X$.
Then $X$ is a fair bit, $\mathbb E\,d = P(Z = 1) = 0.1$, and $I(X; \hat X) = H(X) - H(Z) = 0.531$.

</details>

## 6. Quick checks

1. What is $R(0)$ for a discrete source with Hamming distortion? For a continuous source with squared
   error?
2. What is $D_{\max}$ for a Gaussian with squared error, and what is $R(D)$ beyond it?
3. How many dB of SNR does each extra bit buy at the Gaussian bound?
4. Why can't a fixed-rate 1-bit scalar quantiser reach $D = 0.25\sigma^2$?
5. In reverse water-filling, what is the distortion of every component that receives bits?
6. Which term of the ELBO is the rate, and what does it bound?

<details><summary>Answers</summary>

1. $H(X)$; infinity.
2. $\sigma^2$, by reconstructing 0 every time; $R(D) = 0$.
3. 6.02 dB.
4. A single sample quantised to two values can't exploit the high-dimensional geometry that block
   codes use. The bound is approached only by coding many samples jointly.
5. The water level $\lambda$.
6. $\mathrm{KL}(q(z \mid x)\Vert p(z))$. Averaged over data it upper-bounds $I(X; Z)$.

</details>

## 7. Theory

### Properties of $R(D)$

$R(D)$ is **non-increasing**, since a larger $D$ allows more test channels. It is **convex**: take
optimal test channels $p_1, p_2$ for $D_1, D_2$ and the mixture $p_t = tp_1 + (1-t)p_2$. Its distortion is
$tD_1 + (1-t)D_2$ by linearity, and since $I(X; \hat X)$ is convex in $p(\hat x \mid x)$ for fixed $p(x)$,

$$R(tD_1 + (1-t)D_2) \le I_{p_t}(X; \hat X) \le tR(D_1) + (1-t)R(D_2) .$$

It is continuous on $(0, \infty)$ and strictly decreasing on $(0, D_{\max})$.

### The converse: no code beats $R(D)$

Let a code with $2^{nR}$ indices achieve distortion $D$. Then

$$nR \ge H(f(X_{1:n})) \ge I(X_{1:n}; \hat X_{1:n}) \ge \sum_{i=1}^nI(X_i; \hat X_i) \ge \sum_iR\big(\mathbb E\,d(X_i, \hat X_i)\big) \ge nR(D) .$$

The steps use: the index takes at most $2^{nR}$ values; the data-processing inequality
($\hat X_{1:n}$ is a function of the index); independence of the $X_i$, which gives
$I(X_{1:n}; \hat X_{1:n}) = H(X_{1:n}) - \sum_iH(X_i \mid X_{<i}, \hat X_{1:n}) \ge \sum_iI(X_i; \hat X_i)$;
the definition of $R$; and convexity with Jensen, $\frac1n\sum_iR(D_i) \ge R(\frac1n\sum_iD_i)$, together with
monotonicity.

### Achievability: random codebooks

Fix the optimal test channel $p(\hat x \mid x)$ and its output marginal $p(\hat x)$. Draw $2^{nR}$ codewords
i.i.d. from $p(\hat x)$. To encode $x_{1:n}$, pick a codeword that is jointly typical with it. The
probability that one random codeword is jointly typical with a given typical $x_{1:n}$ is about
$2^{-nI(X; \hat X)}$, so with $2^{nR}$ codewords and $R > I(X; \hat X)$, the chance that none fits vanishes.
A jointly typical pair has empirical distortion close to $\mathbb E\,d \le D$. Averaged over random
codebooks the distortion is close to $D$, so some codebook does at least as well. As with channel
coding, the proof is by averaging and doesn't construct a practical code. Practical schemes approach
the bound with transform coding, trellis-coded quantisation and, for binary sources, polar and LDPC
codes used in reverse.

### The binary source

Let $p \le \frac12$ and $D \le p$. For any test channel with $\mathbb E\,d \le D$,
$I(X; \hat X) = H(X) - H(X \mid \hat X) = H(p) - H(X \oplus \hat X \mid \hat X) \ge H(p) - H(X \oplus \hat X) \ge H(p) - H(D)$,
because conditioning reduces entropy, $P(X \oplus \hat X = 1) \le D$, and $H$ is increasing on $[0, \frac12]$.
Equality holds for the **backward channel** $X = \hat X \oplus Z$ with $Z \sim \text{Bernoulli}(D)$
independent of $\hat X$ and $P(\hat X = 1) = r$, where $r(1 - D) + (1 - r)D = p$ gives $r = (p - D)/(1 - 2D)$.
For $p = 0.2$ and $D = 0.1$, $r = 0.125$. The Blahut–Arimoto algorithm below reproduces this curve to
four decimals.

### The Gaussian source

Let $X \sim N(0, \sigma^2)$ and $\mathbb E(X - \hat X)^2 \le D \le \sigma^2$. Then

$$I(X; \hat X) = h(X) - h(X - \hat X \mid \hat X) \ge h(X) - h(X - \hat X) \ge \tfrac12\log(2\pi e\sigma^2) - \tfrac12\log(2\pi eD) = \tfrac12\log\frac{\sigma^2}{D} ,$$

because the Gaussian maximises differential entropy at fixed second moment, a fact from
[the Gaussian](/math/probability/the-gaussian/). Equality holds for $X = \hat X + Z$ with
$\hat X \sim N(0, \sigma^2 - D)$ and $Z \sim N(0, D)$ independent. Then $\hat X = \mathbb E[X \mid \hat X]$ is shrunk
towards 0 with variance $\sigma^2 - D$.

The Gaussian is the **hardest source to compress** at a given variance: for any source with variance
$\sigma^2$, $R(D) \le \frac12\log\frac{\sigma^2}{D}$, and the **Shannon lower bound**
$R(D) \ge h(X) - \frac12\log(2\pi eD)$ shows how much easier sources with lower entropy are. A Laplace
source with unit variance has $h = 1.943$ bits, so at $D = 0.1$ its rate is at least 1.557 bits, against
1.661 for the Gaussian.

### Reverse water-filling

For independent $X_i \sim N(0, \sigma_i^2)$, $i = 1, \dots, m$, with total squared error $\sum_iD_i \le D$,
the problem separates:

$$R(D) = \min_{\sum D_i = D}\sum_i\max\Big(0, \tfrac12\log\frac{\sigma_i^2}{D_i}\Big) .$$

The KKT conditions of this convex problem (<a href="/math/optimisation/convexity-and-constraints/">convexity and constraints</a>)
give $D_i = \min(\lambda, \sigma_i^2)$ with $\lambda$ chosen so the $D_i$ sum to $D$. For a Gaussian vector
with covariance $\Sigma = U\Lambda U^\top$, an orthogonal rotation doesn't change squared error or mutual
information, so you rotate to the eigenbasis and water-fill over the eigenvalues. This is the
information-theoretic justification for transform coding: decorrelate (the KLT, approximated in JPEG
by the discrete cosine transform), then spend bits on the high-variance coefficients and discard the
rest. It is also PCA, derived as an answer to "what is the best $k$-dimensional summary under squared
error?".

### Computing $R(D)$: Blahut–Arimoto

For finite alphabets, $R(D)$ is computed by alternating minimisation. Write the Lagrangian with slope
$s < 0$:

$$\min_{p(\hat x\mid x)}\; I(X; \hat X) - s\,\mathbb E\,d(X, \hat X), \qquad I(X; \hat X) = \min_{q(\hat x)}\sum_{x, \hat x}p(x)p(\hat x \mid x)\log\frac{p(\hat x \mid x)}{q(\hat x)} .$$

Alternate the two minimisations:

$$p(\hat x \mid x) \leftarrow \frac{q(\hat x)e^{s\,d(x, \hat x)}}{\sum_{\hat x'}q(\hat x')e^{s\,d(x, \hat x')}}, \qquad q(\hat x) \leftarrow \sum_xp(x)p(\hat x \mid x) .$$

Neither step can increase the objective, and Csiszár and Tusnády (1984) showed that the iteration
converges to the point on the curve where its slope is $s$ (in nats per unit distortion). For fair bits, slopes $-1, -2, -4$ give
$(D, R) = (0.269, 0.160)$, $(0.119, 0.473)$ and $(0.018, 0.870)$, all matching $1 - H(D)$. The first update
has the form of a softmax, $p(\hat x \mid x) \propto q(\hat x)e^{-\beta d(x, \hat x)}$ with $\beta = -s$: an optimal
test channel is a Boltzmann distribution over reconstructions, with the distortion as the energy.

### The ELBO as a rate–distortion trade-off

A VAE with encoder $q(z \mid x)$, decoder $p(x \mid z)$ and prior $p(z)$ minimises, averaged over data,

$$-\text{ELBO} = \underbrace{\mathbb E\big[-\log p(x \mid z)\big]}_{D} + \underbrace{\mathbb E_x\,\mathrm{KL}\big(q(z\mid x)\Vert p(z)\big)}_{R} .$$

The rate term decomposes as $R = I_q(X; Z) + \mathrm{KL}(q(z)\Vert p(z))$, where $q(z)$ is the aggregate
posterior, so $R \ge I(X; Z)$, with equality when the aggregate posterior equals the prior. The
distortion is a log-loss, which for a Gaussian decoder is squared error up to scale and constants.
Bits-back coding makes the trade literal: a sender can transmit $x$ in about $R + D$ bits (in nats,
divided by $\ln2$) by coding $z$ with the prior and $x$ with the decoder.

For a linear-Gaussian toy with $X \sim N(0, 1)$, encoder $z = aX + \sqrt v\,\varepsilon$ and an optimal
decoder: $a = 1$, $v = 0.25$ gives rate 1.180 bits against $I(X; Z) = 1.161$ and distortion 0.200, slightly
off the curve because $q(z) = N(0, 1.25) \ne p(z)$. With $a = 0.9$, $v = 0.19$, $q(z) = N(0, 1)$ matches
the prior, and the rate 1.198 equals $R(0.19)$ exactly: the encoder is the optimal Gaussian test channel.

**β-VAEs** minimise $D + \beta R$. Varying $\beta$ moves along a curve whose slope is $-1/\beta$, just as $s$
does in Blahut–Arimoto. Alemi et al. (2018) showed that powerful decoders can reach a good ELBO at
nearly zero rate, ignoring the latent ("posterior collapse"), and argued for choosing the operating
point deliberately (<Ref to="ml/generative/vaes">VAEs</Ref>). Learned image codecs (Ballé et al., 2017)
train exactly this objective with a quantised latent and an entropy model for its rate, and their
successors now beat hand-designed codecs at the same bit rate.

### Going deeper

- **Rate–distortion–perception.** Low-distortion reconstructions are blurry, because the optimal
  decoder averages. Blau and Michaeli (2019) add a constraint that reconstructions be distributed
  like real data, and show it costs extra rate. Generative codecs and diffusion-based decoders sit
  on this curve.
- **The information bottleneck** replaces the distortion with the loss of information about a
  target $Y$: minimise $I(X; T) - \beta I(T; Y)$. Its self-consistent equations are those of Blahut–Arimoto
  with $d = \mathrm{KL}(p(y \mid x)\Vert p(y \mid t))$.
- **Quantising neural networks.** Weights quantised to 4 bits can't beat $D(R)$. For Gaussian
  weights the bound is an SQNR of 24.1 dB, against 20.2 dB for the best 16-level scalar quantiser
  and 19.4 dB for the best uniform one ([number formats](/ml/llm/inference/number-formats/)). Vector
  quantisation and rotations before quantising, as in QuIP# and QuaRot, are ways of closing that gap.
- **Successive refinement.** Some sources, including the Gaussian, can be coded in layers, each
  achieving the bound at its cumulative rate: the theory behind progressive JPEG and scalable video.

## 8. Pitfalls

- **Treating $R(D)$ as achievable by a scalar quantiser.** The bound assumes long blocks. One sample at
  a time, even the optimal Lloyd–Max quantiser is 1.6 to 3.9 dB short at 1 to 4 bits.
- **Mixing units.** Blahut–Arimoto slopes are in nats per unit distortion if you use natural logs;
  rates in bits divide by $\ln2$. SNR in dB is $10\log_{10}(\sigma^2/D)$.
- **Reading the KL term of an ELBO as $I(X; Z)$.** It is an upper bound, tight only when the aggregate
  posterior matches the prior.
- **Assuming lower distortion means better-looking reconstructions.** Squared-error-optimal codes
  blur. Perceptual quality is a different axis.
- **Forgetting the distortion measure is a modelling choice.** The answer depends on it entirely:
  Hamming, squared error and perceptual metrics give different $R(D)$ for the same source.

## 9. Simulation

[`sims/rate_distortion.py`](sims/rate_distortion.py) recomputes every number above:
- the binary $R(D)$, checked by Blahut–Arimoto, and the naive scheme;
- the Gaussian bound, Lloyd–Max quantisers at 1–4 bits, and entropy-coded uniform quantisers;
- reverse water-filling for four components;
- the 4-bit weight-quantisation comparison;
- the linear-Gaussian VAE;
- the answers to the exercises, including Blahut–Arimoto on a four-letter source.

## 12. Connections

- ← $R(D)$ is a minimum of <Ref to="math/information/mutual-information">mutual information</Ref>,
  and its converse uses the data-processing inequality.
- ← The lossless limit is [coding and compression](/math/information/coding-and-compression/).
- → The ELBO of <Ref to="ml/generative/vaes">VAEs</Ref> is a rate plus a distortion.
- → [Number formats](/ml/llm/inference/number-formats/): low-bit weights and activations are lossy codes,
  and rate–distortion bounds how good they can be.
- → Reverse water-filling is PCA with bit allocation; Blahut–Arimoto's update is a Boltzmann
  distribution.

## Further reading

- Cover and Thomas, *Elements of Information Theory*, ch. 10: the rate–distortion theorem with proofs,
  the binary and Gaussian cases, water-filling and Blahut–Arimoto.
- Gray and Neuhoff, "Quantization" (1998), *IEEE Transactions on Information Theory* 44: the history
  and theory of quantisers, from Lloyd–Max to vector quantisation.
- Alemi et al., "Fixing a broken ELBO" (2018): the rate–distortion view of VAEs.
- Ballé, Laparra and Simoncelli, "End-to-end optimized image compression" (2017): learned lossy
  compression trained on $D + \lambda R$.
- Shannon, "Coding theorems for a discrete source with a fidelity criterion" (1959): where $R(D)$ was
  introduced.
