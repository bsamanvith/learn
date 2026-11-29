# Error-correcting codes

Shannon proved that reliable communication at any rate below capacity is possible, but his random codes cannot
be decoded in reasonable time. Coding theory builds codes with *structure*, so that encoding and decoding are
fast, and asks how close to Shannon's limit such codes can get. The answer took fifty years: algebraic codes
(Hamming, Reed–Solomon) give guaranteed error correction and are in every CD, QR code and hard drive, and codes
on sparse graphs (LDPC, turbo, polar) come within a fraction of a decibel of capacity and carry today's mobile and
Wi-Fi traffic.

This chapter covers:
- Hamming distance, what it says about detecting and correcting errors, and the main bounds (Hamming, Singleton,
  Gilbert–Varshamov);
- linear codes, generator and parity-check matrices, and syndrome decoding, with the Hamming codes;
- Reed–Solomon codes and why they meet the Singleton bound;
- LDPC codes, peeling and message passing, density evolution and thresholds;
- polar codes and channel polarisation.

## 1. Hook: a scratched disc still plays

A CD stores audio protected by two interleaved Reed–Solomon codes, and a scratch that wipes out about 4,000
consecutive bits, roughly 2.5 mm of track, is corrected exactly. A QR code at level H can lose 30% of its
codewords. The trick is the same in both: add redundancy with algebraic structure, so that any corrupted word
is still closer to the original codeword than to any other.

The simplest example has 4 data bits and 3 check bits. On a channel that flips 1% of bits, sending 4 raw bits
fails with probability 3.9%. The Hamming [7, 4] code corrects any single flip in a block of 7, and fails only
when two or more of the 7 bits flip: probability 0.20%, twenty times smaller, at rate 4/7.

## 2. Intuition: spheres around codewords

Picture all $2^n$ binary words of length $n$, with the **Hamming distance** between two words being the number of
positions where they differ. A code is a set of codewords spread out in this space. If every two codewords
differ in at least $d$ places, then:

- up to $d - 1$ flips cannot turn one codeword into another, so they are always *detected*;
- the balls of radius $t = \lfloor(d - 1)/2\rfloor$ around codewords are disjoint, so up to $t$ flips are *corrected* by choosing
  the nearest codeword.

Good codes have many codewords (high rate) that are far apart (large distance). These pull in opposite
directions, and the bounds in §7.1 say exactly how far each can be pushed. The second problem is speed: finding
the nearest codeword among $2^k$ by brute force is hopeless for $k = 1000$. Structure solves it.

## 3. Definitions

A **code** of length $n$ over an alphabet of size $q$ is a set $\mathcal C$ of $M$ words. Its **rate** is $R = \frac{\log_qM}{n}$ and its
**minimum distance** is $d = \min\{d_H(c, c') : c \ne c' \in \mathcal C\}$. The **relative distance** is $\delta = d/n$.

A **linear** $[n, k, d]_q$ code is a $k$-dimensional subspace of $\mathbb F_q^n$. It has

- a **generator matrix** $G \in \mathbb F_q^{k \times n}$, whose rows are a basis, with codewords $c = mG$ for messages $m \in \mathbb F_q^k$;
- a **parity-check matrix** $H \in \mathbb F_q^{(n-k) \times n}$ of full rank, with $\mathcal C = \{c : Hc^\top = 0\}$;
- minimum distance equal to the smallest **weight** (number of non-zero entries) of a non-zero codeword, because
  $d(c, c') = \operatorname{wt}(c - c')$ and $c - c' \in \mathcal C$.

The **syndrome** of a received word $r = c + e$ is $s = Hr^\top = He^\top$. It depends only on the error, not on the codeword.

The **dual code** $\mathcal C^\perp = \{x : x \cdot c = 0 \ \forall c \in \mathcal C\}$ has generator matrix $H$ and parity-check matrix $G$.

## 4. Worked examples

### Example 1: the Hamming [7, 4] code

Take $H$ to be the $3 \times 7$ matrix whose $j$-th column is $j$ written in binary:

$$H = \begin{pmatrix} 0&0&0&1&1&1&1 \\ 0&1&1&0&0&1&1 \\ 1&0&1&0&1&0&1 \end{pmatrix}.$$

No column is zero and no two are equal, so no codeword has weight 1 or 2, and columns 1, 2, 3 sum to zero, so $d = 3$.
Put the data in positions 3, 5, 6, 7 and choose positions 1, 2, 4 to satisfy the three checks. The data 1011 gives the
codeword 0110011. Flip bit 5 to get 0110111. The syndrome is $He^\top$ = column 5 = 101, which is 5 in binary: flip bit 5
back. Decoding a single error is reading a binary number.

The code is **perfect**: the 16 balls of radius 1 contain $16 \times 8 = 128 = 2^7$ words, all of them. Every received word is
within distance 1 of exactly one codeword.

### Example 2: a small Reed–Solomon code

Over $\mathbb F_7$, encode a message $(a, b)$ as the values of $f(x) = a + bx$ at $x = 1, \dots, 6$. Two different lines agree in at most one
point, so two codewords differ in at least 5 of the 6 positions: $d = 5 = n - k + 1$, and the code corrects any 2 symbol
errors. The 49 codewords have, by direct computation, minimum distance exactly 5. Reed–Solomon codes are this
idea with longer polynomials and bigger fields.

### Example 3: RS(255, 223)

Over $\mathbb F_{256}$, whose elements are bytes, evaluate polynomials of degree below 223 at 255 non-zero points. Then
$d = 33$: any 16 byte errors, or any 32 erasures (bytes known to be lost), are corrected, at rate 0.875. A burst of up to
121 consecutive bit errors touches at most 16 bytes, so bursts are cheap. This is the outer code of the CCSDS
deep-space standard.

### Example 4: peeling erasures

On the erasure channel, a received bit is either correct or marked "?". A parity check involving exactly one
erased bit determines it. Repeat: each recovered bit may leave another check with a single unknown. For a
random code with 3 checks per bit and 6 bits per check (rate ½), this **peeling decoder** recovers everything with
high probability whenever the erasure rate is below 0.4294, close to the limit 0.5 set by capacity. Simulated with
4000 bits, decoding succeeded in every trial at $\varepsilon = 0.39$, in 80% at 0.42, and in none at 0.45.

## 5. Faded example

A linear binary code has parity-check matrix whose columns are all 15 non-zero vectors in $\mathbb F_2^4$.

1. Its length is $n = 15$ and its dimension is $k = n - 4 =$ ____.
2. No two columns are equal or zero, but some three sum to zero, so $d =$ ____, and it corrects ____ error.
3. The Hamming bound for $t = 1$ is $M(1 + n) \le 2^n$, that is $2^{k} \cdot 16 \le 2^{15}$, which holds with ____.
4. On a BSC(0.01), a block fails when two or more of the 15 bits flip, with probability ____.

(Answers: 11; 3, 1; equality, so the code is perfect; $1 - 0.99^{15} - 15 \cdot 0.01 \cdot 0.99^{14} = 0.0096$.)

## 6. Quick checks

1. A code has minimum distance 5. How many errors can it detect, and how many correct? *(4 and 2.)*
2. Why does the syndrome not depend on the codeword sent? *($Hr^\top = Hc^\top + He^\top = He^\top$.)*
3. Can a code with $n = 10$, $k = 8$ over any field have $d = 4$? *(No: Singleton gives $d \le n - k + 1 = 3$.)*
4. Why are Reed–Solomon codes not used with binary alphabets of length 1000? *(They need $n \le q$ distinct evaluation points, so the alphabet must be at least as large as the length.)*
5. What does density evolution compute? *(The erasure probability of messages in iterative decoding, iteration by iteration, in the limit of long random codes.)*

## 7. Theory

### 7.1 Bounds on codes

Write $V_q(n, r) = \sum_{i \le r}\binom ni(q - 1)^i$ for the volume of a Hamming ball of radius $r$.

**Hamming (sphere-packing) bound.** A code correcting $t$ errors has $M\,V_q(n, t) \le q^n$, because the balls of radius $t$ around
codewords are disjoint. Codes that meet it are **perfect**. The binary Hamming codes ($t = 1$, $n = 2^r - 1$) and the binary
Golay code ($n = 23$, $k = 12$, $t = 3$, with $2^{12}\sum_{i\le3}\binom{23}i = 2^{23}$) are perfect, and apart from repetition codes and trivial
cases there are no others (Tietäväinen, van Lint, 1973).

**Singleton bound.** $M \le q^{n - d + 1}$. Delete the first $d - 1$ coordinates of every codeword: distinct codewords stay
distinct (they differed in at least $d$ places), and there are only $q^{n - d + 1}$ words of the remaining length. Codes that meet
it are **MDS** (maximum distance separable), and Reed–Solomon codes are the main examples.

**Gilbert–Varshamov bound.** There is a code with $M \ge q^n/V_q(n, d - 1)$. Greedily add any word at distance at least $d$ from
all chosen codewords; when you cannot, the balls of radius $d - 1$ cover everything. A random linear code achieves
the same bound with high probability.

Asymptotically, for binary codes with relative distance $\delta < \frac12$, GV gives rate $R \ge 1 - H(\delta)$ and the Hamming bound gives
$R \le 1 - H(\delta/2)$. At $\delta = 0.1$ these are 0.531 and 0.714. The true trade-off is unknown; the best upper bounds come
from linear programming (McEliece–Rodemich–Rumsey–Welch), and no explicit family is known to beat GV for binary
codes.

Note the two different goals. **Worst-case** correction of $t = \delta n/2$ errors needs distance; **average-case** reliability on a
BSC($p$) only needs to handle typical error patterns, which is why capacity $1 - H(p)$ exceeds the rate any code can have
while guaranteeing correction of all $pn$ errors.

### 7.2 Linear codes and syndrome decoding

Every linear code has a **systematic** generator matrix $G = [I_k \mid P]$ after permuting coordinates; then
$H = [-P^\top \mid I_{n-k}]$, and the message appears in the first $k$ positions. Encoding costs $O(nk)$ operations.

**Proposition.** $d$ equals the smallest number of columns of $H$ that are linearly dependent.

*Proof.* $Hc^\top = 0$ with $c$ of weight $w$ says exactly that the $w$ columns of $H$ at the support of $c$ have a dependency with
non-zero coefficients. $\square$

**Syndrome decoding.** Group words into cosets $e + \mathcal C$; all words in a coset share a syndrome. For each of the $q^{n-k}$
syndromes, store the lowest-weight word in its coset (the **coset leader**). To decode $r$, compute $s = Hr^\top$, look up the leader
$e$, and output $r - e$. This is maximum-likelihood decoding on a BSC, with a table of size $q^{n-k}$ instead of $q^k$ codewords;
for long codes even this is too big, and decoding a general linear code is NP-hard. Structure is needed.

**Hamming codes** $[2^r - 1, 2^r - 1 - r, 3]$ have all non-zero vectors of $\mathbb F_2^r$ as columns of $H$, and their syndrome is the error
position. Their duals are the **simplex codes**, whose non-zero codewords all have weight $2^{r-1}$; the related **Hadamard
code** is at the heart of PCP constructions in complexity theory.

### 7.3 Reed–Solomon codes

Fix distinct $\alpha_1, \dots, \alpha_n \in \mathbb F_q$ ($n \le q$). The code is $\{(f(\alpha_1), \dots, f(\alpha_n)) : \deg f < k\}$.

**Theorem.** It is a linear $[n, k, n - k + 1]_q$ code: it meets the Singleton bound.

*Proof.* Linearity is clear. A non-zero polynomial of degree below $k$ has at most $k - 1$ roots in a field, so a non-zero
codeword has at most $k - 1$ zero coordinates, that is weight at least $n - k + 1$. Singleton gives the reverse. $\square$

**Decoding.** Erasures are easy: any $k$ correct values determine $f$ by Lagrange interpolation. With $e \le (n - k)/2$ errors at
unknown places, the **Berlekamp–Welch** algorithm finds an error-locator polynomial $E$ of degree $e$ (vanishing at the
error positions) and $Q = fE$ of degree below $e + k$ from the linear equations $Q(\alpha_i) = r_iE(\alpha_i)$, then outputs $f = Q/E$.
The Berlekamp–Massey algorithm does the same in $O(n^2)$ time, and **list decoding** (Sudan, Guruswami–Sudan) corrects up
to $n - \sqrt{nk}$ errors by returning a short list of candidates.

Reed–Solomon codes need large alphabets, which suits byte-oriented storage: a byte with several flipped bits is
just one symbol error. Binary versions are obtained by **concatenation** (an inner binary code per symbol) or by
restricting to a subfield (**BCH codes**). RAID-6 storage, QR codes, CDs and DVDs (with interleaving to spread
bursts), and deep-space links all use them.

### 7.4 LDPC codes and message passing

A **low-density parity-check** code is defined by a sparse $H$: each bit is in $d_v$ checks and each check involves $d_c$ bits,
with $d_v, d_c$ fixed as $n \to \infty$. The **Tanner graph** has bit nodes, check nodes and an edge for each 1 in $H$. The design rate
is $1 - d_v/d_c$; the (3, 6) code has rate $\frac12$.

**Decoding on the erasure channel.** Peeling (Example 4) is belief propagation for erasures: a check sends a bit its value
if all the check's other bits are known, and a bit is known once it receives any such message.

**Density evolution.** For long random codes, the graph looks locally like a tree, so messages along different
edges are nearly independent. Let $x_\ell$ be the probability that a bit-to-check message is still an erasure after $\ell$
iterations. A check-to-bit message is an erasure if any of the other $d_c - 1$ incoming messages is; a bit-to-check message
is an erasure if the channel erased the bit and all other $d_v - 1$ incoming check messages are erasures:

$$x_{\ell+1} = \varepsilon\big(1 - (1 - x_\ell)^{d_c - 1}\big)^{d_v - 1}.$$

Decoding succeeds (asymptotically) if and only if $x_\ell \to 0$, that is, if $f(x) = \varepsilon(1 - (1 - x)^5)^2 < x$ for all $x \in (0, \varepsilon]$ when $(d_v, d_c) = (3, 6)$.
The largest such $\varepsilon$ is the **threshold**, $\varepsilon^* = 0.4294$. Above it, $f$ touches the diagonal and the iteration gets stuck at a
positive fixed point.

**Approaching capacity.** Irregular degree distributions, optimised by density evolution, push the threshold on the
BEC arbitrarily close to $1 - R$ (Luby, Mitzenmacher, Shokrollahi, Spielman, 1997–2001), and similar optimisation gives
codes within 0.0045 dB of capacity on the Gaussian channel (Chung et al., 2001). **Spatially coupled** LDPC codes reach
capacity with regular degrees. On noisy (not erasure) channels the messages are log-likelihood ratios and the
updates are sums at bits and $\tanh$ products at checks.

Short random codes also have **stopping sets**, small sets of bits that no check can resolve once all are erased, which
cause a floor in the failure rate at low noise; in the simulation of Example 4, about 3% of codes with 500 bits failed even
at low erasure rates. Practical designs choose graphs without small stopping sets or short cycles.

### 7.5 Polar codes

Combine two uses of a channel $W$ with the map $(u_1, u_2) \mapsto (u_1 \oplus u_2, u_2)$. Decoding $u_1$ first (treating $u_2$ as unknown) and then $u_2$
(knowing $u_1$) creates two synthetic channels, one worse and one better than $W$, with the same total capacity. For the
erasure channel with erasure probability $z$, they are erasure channels with $2z - z^2$ and $z^2$.

Apply the construction recursively $m$ times to get $n = 2^m$ synthetic channels. **Arıkan's theorem:** as $m \to \infty$, the fraction of
synthetic channels with capacity near 1 tends to $C(W)$, and the rest have capacity near 0. Starting from BEC(0.5), with
$n = 2^{10}$ a third of the channels have erasure probability below $10^{-3}$, and with $n = 2^{20}$ 47.5% do, approaching 50%. A polar code puts
data on the good channels and fixed ("frozen") bits on the bad ones. Encoding and successive-cancellation decoding take
$O(n\log n)$ time, the error probability decays like $2^{-n^{0.49}}$, and with list decoding plus a CRC they are competitive at short
lengths, which is why 5G uses them for control channels.

## 8. Pitfalls

- **Confusing detection with correction.** Distance $d$ detects $d - 1$ errors but corrects only $\lfloor(d-1)/2\rfloor$. Using a code for correction
  when it is near its limit increases undetected errors.
- **Judging a code by its distance alone.** For random errors, average-case performance matters, and long codes
  with modest distance (LDPC) beat short codes with large distance. For adversarial or burst errors, distance and
  interleaving matter.
- **Forgetting the alphabet.** Reed–Solomon distance is counted in symbols, not bits; that is a strength for bursts and
  a weakness for scattered single-bit errors.
- **Ignoring error floors.** Iterative decoders have thresholds in the limit, but finite codes have stopping sets and
  trapping sets that cause failures at low noise.
- **Assuming "linear" means easy to decode.** Encoding is easy for every linear code; maximum-likelihood decoding of a
  general linear code is NP-hard.

## 9. Simulation

[`sims/codes.py`](../sims/codes.py) computes every number in this chapter: the Hamming [7, 4] code with its minimum distance
and syndrome decoding, block errors on a BSC, the Hamming, Singleton and Gilbert–Varshamov bounds, the Golay
perfect-code identity, Reed–Solomon parameters with a small code over $\mathbb F_7$, the (3, 6) LDPC threshold by density
evolution with a peeling-decoder simulation at 500 and 4000 bits, and polarisation of the erasure channel.

## 12. Connections

- ← The limit these codes approach: <Ref to="math/information/channel-capacity">channel capacity</Ref>.
- ← Finite fields and polynomials over them: <Ref to="math/algebra/fields-and-polynomials">fields and polynomials</Ref>.
- ↔ Belief propagation on graphs is the same algorithm used for [belief propagation](/ml/probabilistic/belief-propagation/) in graphical models.
- ↔ Codes and pseudorandomness: [pseudorandomness](/computing/theory/pseudorandomness/) uses codes for extractors and PCPs.
- ↔ Random constructions and their limits: [the probabilistic method](/math/discrete/probabilistic-method/).
- ↔ Expander graphs give linear-time decodable codes: [expanders](/math/discrete/expanders/).

## Further reading

MacKay, ch. 1 and 47–50, introduces Hamming codes and LDPC codes with unusual clarity, and is free.
Guruswami, Rudra and Sudan's *Essential Coding Theory* (free draft) is the modern algebraic and algorithmic text.
Richardson and Urbanke's *Modern Coding Theory* is the reference for LDPC codes and density evolution.
Hamming's 1950 paper and Reed and Solomon's one-page 1960 paper are both short and readable.
