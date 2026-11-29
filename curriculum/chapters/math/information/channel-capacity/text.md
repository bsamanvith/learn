# Channel capacity and Shannon's coding theorem

Before 1948 engineers believed that noise put a trade-off between speed and reliability: to make errors rarer
you had to send more slowly, and perfect reliability needed a rate of zero. Shannon showed that this is false.
Every noisy channel has a number $C$, its **capacity**. Below $C$ you can communicate with error probability as
small as you like, at a fixed rate, by coding over long blocks. Above $C$ you cannot. And $C$ is a simple
formula: the largest mutual information between the channel's input and output.

This chapter covers:
- discrete memoryless channels and their capacities, with the binary symmetric, erasure and Z-channels;
- why capacity is a maximised mutual information, and how to compute it (KKT conditions, Blahut–Arimoto);
- joint typicality and the random-coding proof of the coding theorem;
- the converse, by Fano's inequality;
- the Gaussian channel, Shannon–Hartley, water-filling and the Shannon limit;
- finite block lengths, feedback, and the codes that approach capacity in practice.

Logarithms are base 2 and information is in bits, unless stated.

## 1. Hook: a channel that flips 11% of bits

A binary symmetric channel flips each bit independently with probability $p = 0.11$. Sending raw bits gives an
11% error rate. Repeating each bit three times and taking a majority vote cuts the error to 3.4%, but at a rate of
one third of a bit per use; five repetitions give 1.1% at rate one fifth. Repetition drives the error to zero
only by driving the rate to zero.

Shannon's theorem says this channel has capacity $C = 1 - H(0.11) = 0.500$ bits per use: at any rate below one
half the error can be made as small as you like. A random code with rate 0.4 and maximum-likelihood decoding has
block error 0.18 at block length 16, 0.10 at 64, 0.021 at 256 and 0.0001 at 1024. At rate 0.6, above capacity,
the same codes fail with probability 0.44, 0.66, 0.92 and 0.999. Long blocks turn a gradual trade-off into a cliff
at $C$.

## 2. Intuition: counting distinguishable outputs

Send a block of $n$ bits through the channel. About $np$ of them are flipped, so the received word lies in a
"noise ball" around the sent word containing about $\binom{n}{np} \approx 2^{nH(p)}$ likely outputs. There are $2^n$ outputs in
all. If the noise balls of different codewords are to be (nearly) disjoint, there can be at most

$$\frac{2^n}{2^{nH(p)}} = 2^{n(1 - H(p))}$$

codewords, so the rate is at most $1 - H(p)$. Shannon's insight was that this is also achievable, and that you
do not need to arrange the balls cleverly: codewords chosen *at random* already overlap only negligibly.

In general the number of typical outputs is $2^{nH(Y)}$ and each input's noise ball has $2^{nH(Y|X)}$ outputs, so the
count is $2^{n(H(Y) - H(Y|X))} = 2^{nI(X;Y)}$. Maximising over the input law gives the capacity.

## 3. Definitions

A **discrete memoryless channel** (DMC) has finite input and output alphabets $\mathcal X, \mathcal Y$ and a transition matrix
$W(y \mid x)$; used $n$ times, $W^n(y^n \mid x^n) = \prod_i W(y_i \mid x_i)$.

An $(n, M)$ **code** has a message set $\{1, \dots, M\}$, an encoder $m \mapsto x^n(m)$ (the codewords) and a decoder $g : \mathcal Y^n \to \{1, \dots, M\}$.
Its **rate** is $R = \frac{\log M}{n}$ bits per channel use. Its average error probability is
$P_e^{(n)} = \frac1M\sum_mP\big(g(Y^n) \ne m \mid x^n(m) \text{ sent}\big)$, and its maximal error probability is the largest of these terms.

A rate $R$ is **achievable** if there are $(n, \lceil2^{nR}\rceil)$ codes with $P_e^{(n)} \to 0$. The **operational capacity** is the supremum of
achievable rates. The **information capacity** is

$$C = \max_{p_X} I(X; Y).$$

The coding theorem says the two are equal.

| channel | $W$ | capacity | best input |
|---|---|---|---|
| binary symmetric, BSC($p$) | flip with prob. $p$ | $1 - H(p)$ | uniform |
| binary erasure, BEC($\varepsilon$) | output "?" with prob. $\varepsilon$ | $1 - \varepsilon$ | uniform |
| Z-channel | $1 \to 0$ with prob. $q$, 0 is clean | $\log\big(1 + (1 - q)q^{q/(1-q)}\big)$ | $P(X = 1) < \frac12$ |
| noiseless, $k$ symbols | identity | $\log k$ | uniform |
| Gaussian, power $P$, noise $N$ | $Y = X + Z$ | $\frac12\log(1 + P/N)$ | $N(0, P)$ |

## 4. Worked examples

### Example 1: the binary symmetric channel

$I(X; Y) = H(Y) - H(Y \mid X)$. Whatever $x$ is, $Y$ given $X = x$ is a coin with bias $p$, so $H(Y \mid X) = H(p)$. And $H(Y) \le 1$,
with equality for a uniform input. So $C = 1 - H(p)$: 0.5 at $p = 0.11$, 0 at $p = \frac12$ (output independent of input),
and 1 at $p = 0$ or $p = 1$ (a channel that always flips is as good as a perfect one).

### Example 2: the erasure channel

$H(Y) = H(\varepsilon) + (1 - \varepsilon)H(X)$ (first say whether it was erased, then what it was) and $H(Y \mid X) = H(\varepsilon)$. So
$I = (1 - \varepsilon)H(X)$ and $C = 1 - \varepsilon$. The answer is intuitive: a fraction $\varepsilon$ of the symbols are lost, and a receiver that
knew in advance which ones would be lost could not do better than $1 - \varepsilon$. Remarkably, the sender does not need
to know which symbols will be erased.

### Example 3: the Z-channel

Input 0 is received correctly; input 1 becomes 0 with probability $q = \frac12$. With $P(X = 1) = \pi$,
$I = H\big(\pi(1 - q)\big) - \pi H(q)$. A uniform input gives 0.311 bits, but the maximum is at $\pi = 0.4$ with $C = \log(1.25) = 0.322$:
use the noisy symbol less often. Blahut–Arimoto (§7.6) finds the same value.

### Example 4: a telephone line

A channel of bandwidth $W$ hertz with white Gaussian noise carries $2W$ independent samples per second, so its
capacity is $W\log(1 + \text{SNR})$ bits per second (the **Shannon–Hartley** formula). For $W = 3000$ Hz and SNR = 30 dB
(a factor 1000) this is $3000 \times 9.97 = 29\,900$ bit/s. Analogue telephone modems peaked at 33.6 kbit/s.

## 5. Faded example

Three parallel Gaussian channels have noise powers $N = (1, 2, 4)$, and you have total power $P = 5$ to share.

1. Water-filling puts power $(\nu - N_i)^+$ into channel $i$, with the water level $\nu$ fixed by $\sum_i(\nu - N_i)^+ = 5$. Trying all three channels: $3\nu - 7 = 5$ gives $\nu =$ ____.
2. So the powers are ____, ____ and ____; the noisiest channel gets nothing.
3. The capacity is $\frac12\log\frac{4}{1} + \frac12\log\frac42 + 0 =$ ____ bits per use.
4. Equal power $\frac53$ in each would give $\sum_i\frac12\log(1 + \frac{5/3}{N_i}) =$ ____, which is less.

(Answers: $\nu = 4$; 3, 2, 0; $1 + 0.5 = 1.5$; 1.396.)

## 6. Quick checks

1. What is the capacity of a BSC with $p = 1$? *(1 bit: the receiver flips every bit back.)*
2. Why is $C \le \log\lvert\mathcal X\rvert$ and $C \le \log\lvert\mathcal Y\rvert$? *($I(X;Y) \le \min(H(X), H(Y))$.)*
3. Is the best input law always uniform? *(No: the Z-channel's best input uses the noisy symbol less often. It is uniform for symmetric channels.)*
4. Does feedback from receiver to sender increase the capacity of a DMC? *(No, though it can make coding much simpler and the error decay faster.)*
5. Doubling the power of a Gaussian channel at high SNR adds how much capacity? *(About half a bit per use: $\frac12\log 2$.)*

## 7. Theory

### 7.1 Properties of $C$

$I(X; Y)$ is a concave function of the input law $p_X$ for fixed $W$ (it is $H(Y) - \sum_xp_X(x)H(W(\cdot\mid x))$: a concave function of
$p_Y$, which is linear in $p_X$, minus a linear term). The input laws form a simplex, so the maximum exists and every
local maximum is global. The **KKT conditions** characterise it: $p_X^*$ is optimal if and only if, with $p_Y^* = p_X^*W$,

$$D\big(W(\cdot\mid x)\,\big\|\,p_Y^*\big) = C \text{ for every } x \text{ with } p_X^*(x) > 0, \qquad D\big(W(\cdot\mid x)\,\big\|\,p_Y^*\big) \le C \text{ otherwise.}$$

Every input that is used is "equally informative". This also gives the **minimax** form
$C = \min_{q_Y}\max_xD(W(\cdot\mid x)\,\|\,q_Y)$: capacity is the radius of the smallest KL ball containing all the rows of $W$.

### 7.2 Joint typicality

Let $(X^n, Y^n)$ be i.i.d. pairs from $p_{XY} = p_XW$. The **jointly typical set** $A_\varepsilon^{(n)}$ consists of the pairs $(x^n, y^n)$
whose empirical entropies $-\frac1n\log p(x^n)$, $-\frac1n\log p(y^n)$ and $-\frac1n\log p(x^n, y^n)$ are within $\varepsilon$ of $H(X)$, $H(Y)$ and
$H(X, Y)$.

**Lemma (joint AEP).**
1. $P\big((X^n, Y^n) \in A_\varepsilon^{(n)}\big) \to 1$, by the weak law of large numbers applied to the three log-probabilities.
2. $\lvert A_\varepsilon^{(n)}\rvert \le 2^{n(H(X,Y) + \varepsilon)}$.
3. If $\tilde X^n$ and $\tilde Y^n$ are *independent* with the same marginals, then
   $P\big((\tilde X^n, \tilde Y^n) \in A_\varepsilon^{(n)}\big) \le 2^{-n(I(X;Y) - 3\varepsilon)}$.

*Proof of 3.* Each jointly typical pair has $p(x^n) \le 2^{-n(H(X) - \varepsilon)}$ and $p(y^n) \le 2^{-n(H(Y) - \varepsilon)}$, so the probability is at most
$\lvert A_\varepsilon^{(n)}\rvert\,2^{-n(H(X) - \varepsilon)}2^{-n(H(Y) - \varepsilon)} \le 2^{n(H(X,Y) - H(X) - H(Y) + 3\varepsilon)} = 2^{-n(I - 3\varepsilon)}$. $\square$

Part 3 is the heart of the matter: an unrelated codeword looks jointly typical with the output only with
probability $2^{-nI}$.

### 7.3 Achievability: random codes

**Theorem.** Every rate $R < C$ is achievable.

*Proof.* Fix the capacity-achieving $p_X$ and $\varepsilon > 0$ small enough that $R < I(X; Y) - 3\varepsilon$.

*Codebook.* Draw $M = 2^{nR}$ codewords $X^n(1), \dots, X^n(M)$ independently, each with i.i.d. $p_X$ entries. Sender and receiver
both know the codebook.

*Decoder.* Output the unique $m$ with $(X^n(m), Y^n)$ jointly typical; declare an error if there is none or more than one.

*Error.* By symmetry over the random codebook, the average error is the error when message 1 is sent. It is at most

$$P\big((X^n(1), Y^n) \notin A_\varepsilon^{(n)}\big) + \sum_{m = 2}^{M}P\big((X^n(m), Y^n) \in A_\varepsilon^{(n)}\big) \le \varepsilon + 2^{nR}\,2^{-n(I - 3\varepsilon)}$$

for large $n$. The first term is small by the joint AEP. In the second, each wrong codeword is independent of
$Y^n$, so part 3 applies. The sum tends to 0 when $R < I - 3\varepsilon$.

*Derandomise.* The average over codebooks of the error is small, so some codebook has small average error.
Throwing away the worse half of its codewords leaves a code with *maximal* error at most twice that, and rate
$R - \frac1n$. $\square$

The proof is non-constructive and the decoder takes exponential time, but it shows that capacity is a property
of the channel, not of any cleverness in the code. Refining the union bound gives **error exponents**:
$P_e \le 2^{-nE_r(R)}$ with $E_r(R) > 0$ for all $R < C$ (Gallager's random-coding exponent).

### 7.4 The converse

**Theorem.** If $P_e^{(n)} \to 0$ for codes of rate $R$, then $R \le C$.

*Proof.* Let the message $W$ be uniform on $2^{nR}$ values, and $\hat W = g(Y^n)$. Then

$$nR = H(W) = H(W \mid \hat W) + I(W; \hat W) \le 1 + P_e^{(n)}nR + I(X^n; Y^n) \le 1 + P_e^{(n)}nR + nC.$$

The first inequality uses **Fano's inequality**, $H(W \mid \hat W) \le 1 + P_e\log M$, and **data processing** along
$W \to X^n \to Y^n \to \hat W$. The second uses memorylessness:
$I(X^n; Y^n) = H(Y^n) - \sum_iH(Y_i \mid X_i) \le \sum_i\big(H(Y_i) - H(Y_i \mid X_i)\big) = \sum_iI(X_i; Y_i) \le nC$. Dividing by $n$,
$R \le C + \frac1n + P_e^{(n)}R$, and letting $n \to \infty$ gives $R \le C$. $\square$

This shows $P_e^{(n)} \ge 1 - \frac{C}{R} - \frac1{nR}$: above capacity the error is bounded away from zero. The **strong
converse** (Wolfowitz) says more: for $R > C$, $P_e^{(n)} \to 1$, exponentially fast. The cliff in §1 is real.

**Feedback.** If the sender sees past outputs, $X_i$ may depend on $Y^{i-1}$, but the same proof (with $I(W; Y^n) \le \sum_iI(X_i; Y_i)$)
still gives $R \le C$. Feedback does not increase the capacity of a memoryless channel. It can simplify coding
enormously: for the erasure channel, "resend whatever was erased" achieves capacity with no code at all.

### 7.5 The Gaussian channel

$Y_i = X_i + Z_i$ with $Z_i \sim N(0, N)$ i.i.d., and codewords satisfying $\frac1n\sum_ix_i^2 \le P$.

**Theorem.** $C = \max_{\mathbb E X^2 \le P}I(X; Y) = \frac12\log\big(1 + \frac PN\big)$.

*Proof of the formula.* $I(X; Y) = h(Y) - h(Y \mid X) = h(Y) - h(Z) = h(Y) - \frac12\log(2\pi eN)$. Since $\operatorname{Var}Y \le P + N$ and the
normal maximises differential entropy for a given variance, $h(Y) \le \frac12\log(2\pi e(P + N))$, with equality for
$X \sim N(0, P)$. $\square$

The coding theorem carries over with the power constraint built into the codebook. **Sphere packing**
explains the formula: the received vectors lie in a ball of radius $\sqrt{n(P + N)}$, each codeword's noise in a ball
of radius $\sqrt{nN}$, and the ratio of volumes is $\big(\frac{P + N}{N}\big)^{n/2} = 2^{\frac n2\log(1 + P/N)}$.

**Parallel channels and water-filling.** For independent Gaussian channels with noise $N_1, \dots, N_k$ and total
power $P$, maximise $\sum_j\frac12\log(1 + P_j/N_j)$ subject to $\sum_jP_j = P$. The KKT conditions give $P_j = (\nu - N_j)^+$, with $\nu$
chosen to use all the power: pour water of volume $P$ over a floor of heights $N_j$. Bad channels may get
nothing. The same solution allocates power across frequencies (OFDM in Wi-Fi and 4G/5G) and across the
eigen-modes of a MIMO channel.

**The Shannon limit.** With bandwidth $W$, power $P$ and noise density $N_0$, $C = W\log(1 + \frac{P}{N_0W})$. As $W \to \infty$, $C \to \frac{P}{N_0}\log e$.
Writing $P = E_bC$ for energy $E_b$ per bit gives $\frac{E_b}{N_0} \ge \ln 2 = 0.693$, or $-1.59$ dB: below this energy per bit, no
code works at any rate.

### 7.6 Computing capacity

For a general DMC there is no closed form, but $C$ is a concave maximisation. The **Blahut–Arimoto**
algorithm writes

$$C = \max_{p_X}\max_{q_{X|Y}}\sum_{x,y}p_X(x)W(y\mid x)\log\frac{q(x \mid y)}{p_X(x)}$$

(the inner maximum is attained at the true posterior) and alternates: set $q$ to the posterior for the current $p_X$,
then update $p_X(x) \propto \exp\big(\sum_yW(y\mid x)\log q(x\mid y)\big)$. Each step increases the objective, and the iterates converge to
capacity; equivalently, $p_X(x) \leftarrow p_X(x)\,2^{D(W(\cdot\mid x)\|p_Y)}/\text{normaliser}$, which drives the KKT divergences to be equal. The same
alternating scheme computes rate–distortion functions.

### 7.7 Finite block length and real codes

At block length $n$ and error probability $\varepsilon$, the largest achievable rate is, to second order,

$$R^*(n, \varepsilon) \approx C - \sqrt{\frac{V}{n}}\,Q^{-1}(\varepsilon) + \frac{\log n}{2n},$$

where $V = \operatorname{Var}\big[\log\frac{W(Y\mid X)}{p_Y^*(Y)}\big]$ is the **channel dispersion** and $Q^{-1}$ the normal upper quantile (Strassen 1962;
Polyanskiy, Poor and Verdú 2010). For the BSC(0.11), $V = 0.89$, and with $\varepsilon = 10^{-3}$ this gives 0.24 at $n = 100$, 0.41 at $n = 1000$
and 0.47 at $n = 10\,000$. It is a central limit theorem for the information density, and it explains why short
packets pay a noticeable rate penalty.

Practical codes are structured, so that encoding and decoding are fast. **Linear codes** suffice: random linear
codes achieve capacity on symmetric channels. **LDPC codes** (Gallager, 1960, rediscovered in the 1990s) and **turbo codes**
(1993) with iterative message-passing decoding come within a fraction of a decibel of capacity. **Polar codes**
(Arıkan, 2009) provably achieve capacity with $O(n\log n)$ encoding and decoding. See
[error-correcting codes](/math/information/error-correcting-codes/).

## 8. Pitfalls

- **Confusing bit error with block error.** The theorem controls the probability that the whole message is
  wrong; repetition codes look good on bit error but are useless as rate-$R$ codes.
- **Thinking capacity needs feedback, interaction or knowledge of the noise.** The sender never sees the noise.
  Long random codes average it out.
- **Using $\frac12\log(1 + \text{SNR})$ for non-Gaussian noise.** Gaussian noise is the *worst* additive noise of a given power;
  other noise gives at least this capacity, and Gaussian inputs are optimal only for Gaussian noise.
- **Forgetting that capacity is asymptotic.** At short block lengths the achievable rate is noticeably below $C$
  (§7.7), and real systems also pay for decoding complexity and latency.
- **Mixing units.** $\log_2$ gives bits per channel use, $\ln$ gives nats; Shannon–Hartley gives bits per *second*
  because there are $2W$ uses per second.

## 9. Simulation

[`sims/channel_capacity.py`](../sims/channel_capacity.py) computes every number in this chapter: the BSC, BEC and
Z-channel capacities with Blahut–Arimoto as a check, repetition and Hamming codes on the BSC(0.11), random
codes with maximum-likelihood decoding (simulated for $n = 8, 16, 24$, and averaged over the random codebook
exactly for $n$ up to 1024), the concentration of the number of flips, Shannon–Hartley, water-filling, and the
Shannon limit.

## 12. Connections

- ← Capacity is a maximised mutual information, and the converse is Fano plus data processing: <Ref to="math/information/mutual-information">mutual information</Ref>.
- ← Typical sequences from the weak law: <Ref to="math/probability/limit-theorems">the limit theorems</Ref>.
- ↔ Source coding is the dual problem, with entropy in place of capacity: [coding and compression](/math/information/coding-and-compression/).
- ↔ Rate–distortion is the lossy dual, computed by the same alternating algorithm: [rate–distortion](/math/information/rate-distortion/).
- → Structured codes that approach capacity: [error-correcting codes](/math/information/error-correcting-codes/).
- ↔ Error exponents are large-deviation rates: [large deviations](/math/probability/large-deviations/).

## Further reading

Cover and Thomas, ch. 7 and 9, is the standard account and the source of the proofs here. MacKay, ch. 9–11, is
the most intuitive, with pictures of typical sets and a chapter on why random codes work. Shannon's 1948 paper is
still a pleasure to read. Polyanskiy and Wu's *Information Theory: From Coding to Learning* covers finite
block lengths, dispersion and much more at graduate level.
