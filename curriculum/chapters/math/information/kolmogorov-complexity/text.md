# Kolmogorov complexity and minimum description length

Shannon's entropy measures the information in a *source*: a probability distribution over messages. It says nothing
about a single string. Is `0101010101010101` random? Is the expansion of $\pi$? Kolmogorov complexity answers
for individual objects: the information in a string is the length of the shortest program that prints it. A
string is random when no program shorter than the string itself can produce it.

The definition is short, and it has deep consequences. Most strings are random, yet no algorithm can certify that
any particular string is. Prediction with a prior that favours short programs learns any computable pattern with a
bounded total number of mistakes. And choosing the model that compresses the data best, the minimum description
length principle, turns Occam's razor into a theorem about code lengths, with modern language models as its most
striking example.

This chapter covers:
- the definition of $K(x)$, the invariance theorem and prefix-free complexity;
- incompressibility, randomness, and why $K$ is uncomputable;
- the link with entropy: $\mathbb E\,K(X_{1:n}) \approx nH$;
- Solomonoff's universal prior and its prediction bound;
- MDL, two-part codes, and the connection with BIC and with language models.

It builds on <Ref to="math/information/coding-and-compression">coding and compression</Ref> (prefix codes, Kraft's inequality, code length as
$-\log p$) and on <Ref to="computing/theory/computability">computability</Ref> (universal machines and the halting problem).

## 1. Hook: which of these is random?

Here are three strings of 1000 bits, written in part:

- A: `0101010101010101…` (the pattern 01 repeated);
- B: `0010010000111111…` (the binary expansion of $\pi$, after the point);
- C: `1101000110110010…` (1000 flips of a fair coin).

Probability theory gives all three the same probability, $2^{-1000}$, under a fair coin, so it cannot say which looks random.
Description length can. A is described by "print 01 five hundred times": a few dozen bits. B is described by a short
program for $\pi$ plus the number 1000: a few hundred bits at most, although it passes every statistical test you are
likely to try. C, almost certainly, has no description much shorter than itself.

Real compressors see some of this. On 100,000 bytes of `ab` repeated, zlib outputs 122 bytes. On 100,000 random bytes
it outputs 100,041: slightly *more* than it was given. On 20,000 decimal digits of $\pi$ it outputs 10,063 bytes, and the
best of bz2, lzma and zlib gets 8,661, close to the 8,305 bytes needed to write the digits in base 2 one by one; no
off-the-shelf compressor finds the short program. Kolmogorov complexity is the limit no compressor reaches.

## 2. Intuition: description length as information

Fix a programming language. Every string $x$ can be printed by the program `print "x"`, so its shortest program is at
most a little longer than $x$. Some strings have much shorter programs because they have structure: repetition, a
formula, a small number of ones. The shortest program length $K(x)$ is the *information content* of $x$: the
structure squeezed out, only the irreducible part left.

Three things make this a good definition rather than an arbitrary one. The language hardly matters: switching
languages costs at most the length of an interpreter, a constant independent of $x$. It agrees with Shannon on average:
strings from a source of entropy $H$ have complexity about $nH$. And it captures randomness: the strings with
$K(x) \approx |x|$ are exactly those without any pattern a program could exploit.

The price is that $K$ cannot be computed. A computer that could compute it would contradict itself, in the way
Berry's phrase "the smallest number not describable in fewer than twenty words" contradicts itself.

## 3. Definitions

Fix a universal prefix-free Turing machine $U$: its valid programs form a prefix-free set, so no program is a proper
prefix of another (a program knows where it ends).

**Kolmogorov complexity.** $K(x) = \min\{|p| : U(p) = x\}$, the length in bits of the shortest program that prints $x$ and halts.
The conditional version $K(x \mid y)$ gives the program $y$ as input.

**Plain complexity.** $C(x)$ is the same with an ordinary (not prefix-free) machine. $C(x) \le |x| + O(1)$ and $K(x) \le |x| + 2\log_2|x| + O(1)$; the
extra $\log$ terms pay for knowing where the program ends. Results stated "up to $O(\log n)$" hold for both.

**Incompressible.** $x$ of length $n$ is $c$-incompressible if $C(x) \ge n - c$.

**Universal prior.** $m(x) = \sum_{p : U(p) = x}2^{-|p|}$. By Kraft's inequality for the prefix-free programs, $\sum_x m(x) \le 1$, and the
coding theorem says $-\log_2 m(x) = K(x) + O(1)$. For prediction, Solomonoff's $M(x)$ sums $2^{-|p|}$ over programs whose output *starts with* $x$.

**Two-part code.** For a model class $\{P_\theta\}$, describe the data $D$ by first describing $\theta$ ($L(\theta)$ bits) and then $D$ with the code
for $P_\theta$ ($-\log_2 P_\theta(D)$ bits). **MDL** chooses the model minimising $L(\theta) - \log_2 P_\theta(D)$.

## 4. Worked examples

### Example 1: counting the compressible strings

There are $2^n$ strings of length $n$, and $1 + 2 + \dots + 2^{n-c-1} = 2^{n-c} - 1$ programs shorter than $n - c$. Each program prints at
most one string, so fewer than a fraction $2^{-c}$ of strings can be compressed by $c$ bits. Fewer than half can be
compressed by one bit; fewer than one in a thousand by 10; fewer than one in a million by 20. A typical string is
random, and the counting argument proves it without exhibiting a single example.

### Example 2: a string with few ones

Let $x$ have length $n = 1000$ with $k = 100$ ones. Describe it in two parts: first $k$, in $\log_2 1001 \approx 10$ bits, then the
position of $x$ in the list of all $\binom{1000}{100}$ such strings, in $\log_2\binom{1000}{100} = 464.4$ bits. Total about 474 bits plus a constant, against 1000 raw.
Since $\log_2\binom nk \approx nH(k/n)$ (here $nH(0.1) = 469.0$), this is Shannon's entropy, recovered as the description length of a single string.

An adaptive code does the same without being told $k$: the Krichevsky–Trofimov estimator predicts the next bit with
probability $(n_1 + \frac12)/(n + 1)$, and with an arithmetic coder its code length on 4096 bits of a Bernoulli(0.1) coin is 1851.4 bits,
within half a bit of $nH(k/n) + \frac12\log_2 n = 1851.1$. The $\frac12\log_2 n$ is the price of learning one parameter.

### Example 3: predicting a pattern with a universal mixture

Take a small "universe" of hypotheses: every periodic pattern with period $L \le 6$, given prior weight $2^{-(2L + 1)}$, plus a coin
model (with KT predictions) of weight $\frac12$. Predict each bit with the posterior mixture, and charge $-\log_2$ of the probability given to the
bit that occurs. Feed it `00101` repeated: the mixture pays 10.61 bits over the first 10 bits, while it works out which
pattern it is, and 10.99 bits over 120 bits in total. The bound is $-\log_2 2^{-11} = 11$ bits, the description length of the truth.
The coin model alone pays 120.3 bits. This is Solomonoff induction in miniature (§7.4).

### Example 4: choosing a polynomial by MDL

Forty points $y = x^3 - 0.5x + \varepsilon$, $\varepsilon \sim N(0, 0.15^2)$. For each degree $d$, fit by least squares and compute the two-part code length: the
residuals cost $\frac n2\log_2(\mathrm{RSS}/n)$ bits (plus a constant the same for all $d$), and the $d + 1$ coefficients cost $\frac{d + 1}{2}\log_2 n$ bits:

| degree | 0 | 1 | 2 | 3 | 4 | 5 | 6 |
|---|---|---|---|---|---|---|---|
| RSS | 2.100 | 1.689 | 1.488 | 0.752 | 0.749 | 0.721 | 0.699 |
| data bits | −85.0 | −91.3 | −95.0 | −114.7 | −114.8 | −115.9 | −116.8 |
| model bits | 2.7 | 5.3 | 8.0 | 10.6 | 13.3 | 16.0 | 18.6 |
| total | −82.4 | −86.0 | −87.0 | **−104.0** | −101.5 | −99.9 | −98.2 |

Higher degrees always fit better, but past degree 3 each extra coefficient saves less than the 2.7 bits it costs to state.
Over 200 simulated data sets MDL picks degree 3 in 90% of cases, never too few, and too many in 9%.

## 5. Faded example

Incompressible strings are balanced. Let $x$ have length 1000 and $k$ ones.

1. Describing $k$ in self-delimiting form takes about $2\log_2 1000 \approx$ ____ bits.
2. With $k = 400$, the index among $\binom{1000}{400}$ strings takes $\log_2\binom{1000}{400} = 965.7$ bits, so $K(x) \le$ ____ $+ \,O(1)$.
3. So a string with 400 ones is compressible by about ____ bits. With $k = 500$ the same code needs $994.7 + 20$ bits: no saving.
4. In general a deviation $|k - n/2| = \delta n$ saves about $n(1 - H(\tfrac12 + \delta)) \approx 2n\delta^2/\ln 2$ bits. A $c$-incompressible string therefore has
   $|k - n/2| = O(\sqrt{n(c + \log n)})$: it obeys ____.

(Answers: 20; 986; 14; the law of large numbers, at the rate of the central limit theorem. Every computable statistical test works the
same way, which is why incompressible strings are random in every testable sense.)

## 6. Quick checks

1. Why does the choice of programming language not matter much? *(Invariance: $K_U(x) \le K_V(x) + c_{UV}$, where $c_{UV}$ is the length of a $V$-interpreter written for $U$.)*
2. What fraction of 100-bit strings have $K(x) < 90$? *(Fewer than $2^{-10}$, about 0.1%.)*
3. Is $\pi$'s binary expansion random in the Kolmogorov sense? *(No: its first $n$ bits have $K = O(\log n)$, although they look statistically random.)*
4. Why can't a compressor compute $K$? *(A program that searched for strings of high complexity would itself be a short description of them: Berry's paradox.)*
5. In a two-part code, why does each real parameter cost about $\frac12\log_2 n$ bits? *(It only needs precision $1/\sqrt n$, the size of its estimation error.)*

## 7. Theory

### 7.1 Invariance

**Theorem (invariance).** For universal machines $U$ and $V$ there is a constant $c_{UV}$ with $K_U(x) \le K_V(x) + c_{UV}$ for all $x$.

*Proof.* $U$ is universal, so there is a program $i$ (an interpreter) such that $U(ip) = V(p)$ for every $p$. If $p$ is a shortest $V$-program for $x$,
then $ip$ is a $U$-program for $x$ of length $|p| + |i|$. Take $c_{UV} = |i|$. $\square$

So $K$ is defined up to an additive constant, and statements about $K$ are asymptotic or carry "$+O(1)$". Simple bounds:
$K(x) \le |x| + 2\log_2|x| + O(1)$ (send $|x|$ self-delimited, then $x$), $K(x, y) \le K(x) + K(y) + O(1)$ for prefix complexity, and
$K(f(x)) \le K(x) + K(f) + O(1)$ for computable $f$: processing cannot add complexity, the algorithmic version of data processing.

### 7.2 Incompressibility and randomness

**Theorem.** For every $n$ and $c$, fewer than $2^{n-c}$ strings of length $n$ have $C(x) < n - c$. In particular, at least one string of each length has
$C(x) \ge n$.

The proof is the count in Example 1. The incompressibility method uses this to prove results in combinatorics and
complexity: pick an incompressible object, and show that if the claim failed, the object would have a short description.
For example, the faded example shows incompressible strings satisfy the law of large numbers. Martin-Löf showed that the
infinite sequences whose prefixes are all incompressible ($K(x_{1:n}) \ge n - c$ for some $c$ and all $n$) are exactly those that pass every effective
statistical test: a definition of a random sequence with no probability in it.

### 7.3 Uncomputability

**Theorem.** $K$ is not computable. Moreover, no computable function $f$ with $f(x) \le K(x)$ for all $x$ is unbounded.

*Proof.* Suppose $f$ is computable, $f \le K$ and $f$ is unbounded. For each $L$ the program "enumerate strings in order and print the first $x$
with $f(x) \ge L$" halts and prints a string with $K(x) \ge f(x) \ge L$. Its length is the length of the fixed search code plus a description
of $L$: $O(1) + 2\log_2 L$. For large $L$ this is less than $L$, a contradiction. $\square$

The same argument with "search for a proof that $K(x) > L$" instead of computing $f$ gives **Chaitin's incompleteness theorem**: a consistent,
computably axiomatised theory can prove $K(x) > L$ for no $x$ once $L$ exceeds a constant depending on the theory. Most strings are random,
but beyond a fixed threshold no particular string can be proved random.

$K$ is, however, *upper semicomputable*: running all programs in parallel and recording the shortest one that has printed $x$ gives
better and better upper bounds that converge to $K(x)$, without ever announcing that they have arrived. Every compressor is such an upper bound.

### 7.4 Complexity and entropy

**Theorem.** If $X_1, X_2, \dots$ are i.i.d. with a computable distribution of entropy $H$, then
$$H \cdot n \le \mathbb E\,K(X_{1:n}) \le nH + O(\log n), \qquad\text{so}\qquad \tfrac1n\,\mathbb E\,K(X_{1:n}) \to H.$$

*Proof.* Lower bound: the shortest programs form a prefix code for $X_{1:n}$, so by the source coding theorem (Kraft) their expected
length is at least the entropy $nH$. Upper bound for binary $X$: the two-part code of Example 2 has length $\log_2\binom n{k} + O(\log n)$, which is at most $nH(k/n) + O(\log n)$,
and $\mathbb E\,H(k/n) \le H(\mathbb E\,k/n) = H$ by concavity. Larger alphabets use the type of the string in the same way. $\square$

Entropy is the expected description length; Kolmogorov complexity is the description length of the outcome you got.

### 7.5 Solomonoff induction

Solomonoff's universal semimeasure $M(x) = \sum\{2^{-|p|} : U(p)$ outputs a string starting with $x\}$ assigns probability to every finite sequence, and predicts by
$M(b \mid x) = M(xb)/M(x)$. It contains every computable model: if $\mu$ is a computable distribution on sequences, a program computing $\mu$ can be
turned into a generator for $\mu$, so
$$M(x) \ge 2^{-K(\mu) - O(1)}\mu(x)\quad\text{for all }x.$$

**Theorem (Solomonoff).** For every computable $\mu$ and every sequence, the cumulative log-loss satisfies
$$\sum_{t=1}^n -\log_2 M(x_t \mid x_{<t}) \le \sum_{t=1}^n -\log_2\mu(x_t \mid x_{<t}) + K(\mu) + O(1).$$
Taking expectations under $\mu$, $$\sum_t\mathbb E_\mu\,\mathrm{KL}(\mu(\cdot \mid x_{<t})\,\|\,M(\cdot \mid x_{<t})) \le K(\mu)\ln 2 + O(1)$$ nats, so the predictions converge to the truth.

*Proof.* The sum of conditional log-losses telescopes: $\sum_t -\log_2 M(x_t \mid x_{<t}) = -\log_2 M(x_{1:n})$, and similarly for $\mu$. Apply the dominance
inequality. $\square$

The same telescoping argument applies to any Bayesian mixture: with prior weight $w$ on the true model, the mixture's regret is at most
$\log_2(1/w)$ bits, as in Example 3. Solomonoff's mixture is the mixture over *all* computable models, with the weights set by program length,
which is why its bound reads $K(\mu)$. It is incomputable, and the $O(1)$ depends on the universal machine; practical versions restrict the
model class. Hutter's AIXI extends the idea to agents that act and receive rewards.

### 7.6 Minimum description length

**Two-part MDL.** Choose $\hat\theta$ to minimise $L(\theta) - \log_2 P_\theta(D)$. For a $k$-parameter family and $n$ observations, describing each parameter to
precision $1/\sqrt n$ costs $\frac12\log_2 n + O(1)$ bits, because finer precision cannot improve the data cost by more than a constant. So
$$\mathrm{MDL}(k) \approx -\log_2 P_{\hat\theta_k}(D) + \frac k2\log_2 n,$$
which is BIC in bits. The approximation is crude; **refined MDL** replaces the two-part code by a single universal code for the whole
model class, such as normalised maximum likelihood, $P_{\mathrm{NML}}(D) = P_{\hat\theta(D)}(D)/\sum_{D'}P_{\hat\theta(D')}(D')$, whose log-normaliser, the *parametric complexity*, measures how
many distinguishable data sets the class can fit. Model selection by these criteria is compared with others in
<Ref to="math/statistics/model-selection">model selection</Ref>.

**Prediction is compression.** A sequential predictor $q$ combined with arithmetic coding encodes $x_{1:n}$ in $\sum_t -\log_2 q(x_t \mid x_{<t}) + 2$ bits.
So the cumulative log-loss of a predictor *is* a code length, and the **prequential** form of MDL scores a model by how well it predicts each
observation from the earlier ones. A <Ref to="ml/llm/language-modelling">language model</Ref>'s cross-entropy training loss is its compression rate on the
training data. Delétang and coauthors (2024) used Chinchilla 70B with arithmetic coding to compress image patches and audio better than
PNG and FLAC, although its 70 billion parameters would dominate any fair two-part code length on data sets of that size.

## 8. Pitfalls

- **Treating a compressor's output as $K$.** zlib gives an upper bound on $K$, often a poor one ($\pi$'s digits). Never a lower bound.
- **Forgetting the constant.** $K(x)$ is defined up to $O(1)$, so statements about one short string ("$K(0110) = 3$") are meaningless.
  Meaningful statements are about long strings or families.
- **Confusing $K$ with entropy.** Entropy belongs to a distribution, $K$ to a string. They agree only in expectation, and only up to $O(\log n)$.
- **Plain versus prefix complexity.** Many identities, such as $\sum_x 2^{-K(x)} \le 1$ and subadditivity without log terms, hold only for prefix complexity.
- **Thinking MDL ignores the model cost.** The point of a two-part code is that a model must be paid for. Comparing a large neural network's
  code length on data without counting its weights is the data cost alone.

## 9. Simulation

[`sims/kolmogorov.py`](../sims/kolmogorov.py) computes every number here: the counting bound, zlib, bz2 and lzma on random bytes, a
repeated pattern, digits of $\pi$ (by Machin's formula) and a biased coin, the KT code length against $nH$, the two-part code for a string
with 100 ones, the mixture over periodic patterns, and MDL for polynomial degree with its success rate over 200 data sets.

## 12. Connections

- ← Code lengths, Kraft's inequality and $-\log p$: <Ref to="math/information/coding-and-compression">coding and compression</Ref>.
- ← Universal machines and the halting problem: <Ref to="computing/theory/computability">computability</Ref>.
- → Language models as compressors: <Ref to="ml/llm/language-modelling">language modelling</Ref>.
- → MDL and BIC as model selection rules: <Ref to="math/statistics/model-selection">model selection</Ref>.
- ↔ Pseudorandom strings have low $K$ but look random to efficient tests: [pseudorandomness](/computing/theory/pseudorandomness/).
- ↔ The prior over hypotheses and Bayesian model averaging: [Bayesian model comparison](/math/statistics/bayesian-model-comparison/).

## Further reading

Cover and Thomas, ch. 14, is a compact introduction. Li and Vitányi's *An Introduction to Kolmogorov Complexity and Its Applications*
is the comprehensive reference, with the incompressibility method and Solomonoff induction. Grünwald's *The Minimum Description
Length Principle* develops MDL properly, and Rissanen's 1978 paper started it. Delétang et al., "Language Modeling Is Compression"
(2024), connects all of this to large language models.
