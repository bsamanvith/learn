# Exercises — Kolmogorov complexity and minimum description length

🟢 warm-up · 🟡 core · 🔴 stretch · 🟣 proof · 🔁 callback · 💻 simulate. Solutions at the bottom.

---

### KC.1 🟢 Short descriptions
Give upper bounds, up to additive constants, on the prefix complexity of: (a) the string of $n$ zeros; (b) the first $n$ bits of $\pi$; (c) $xx$,
the string $x$ written twice, in terms of $K(x)$.

### KC.2 🟢 Counting
How many strings of length 100 have plain complexity $C(x) < 50$, at most? What fraction is that?

### KC.3 🟢 Bigger than it started
zlib turned 100,000 random bytes into 100,041 bytes. Explain why every lossless compressor must make some inputs longer, and why
this does not contradict anything about $K$.

### KC.4 🟡 A sparse string
A string of length 1000 has exactly 10 ones. Give a two-part description and its length, and compare with $nH(k/n)$.

### KC.5 🟡 Krichevsky–Trofimov
The KT predictor gives the next bit probability $(n_b + \frac12)/(t + 1)$, where $n_b$ counts earlier occurrences of $b$ among $t$ bits. Show that the
probability of a sequence with $n_0$ zeros and $n_1$ ones is $\Gamma(n_0 + \frac12)\Gamma(n_1 + \frac12)/(\pi\,\Gamma(n + 1))$, whatever the order. Compute the code length of
`0000000000`, `0101010101` and `0010010000`, and comment.

### KC.6 🟡 Regret of a finite mixture
A predictor mixes models $q_1, \dots, q_m$ with prior weights $w_i$ and predicts with the posterior mixture. Show that for every sequence $x_{1:n}$ and every $i$,
its cumulative log-loss is at most that of $q_i$ plus $\log_2(1/w_i)$.

### KC.7 🟡 MDL against AIC
AIC charges $\log_2 e = 1.44$ bits per parameter instead of $\frac12\log_2 n$. With $n = 40$, recompute the totals of Example 4 under AIC. Which degree does it
pick, and what happens over many data sets?

### KC.8 🟡 Short strings are meaningless
Show that for any fixed string $x$ there is a universal machine $U'$ with $K_{U'}(x) \le 2$. Why does this not contradict the invariance theorem?

### KC.9 🟣 No algorithm lists random strings
Prove that there is no program that enumerates infinitely many strings $x$, all with $C(x) \ge |x|/2$.

### KC.10 🟣 Kraft and entropy
Show that $\sum_x 2^{-K(x)} \le 1$, and deduce that $\mathbb E\,K(X) \ge H(X)$ for every distribution of $X$ on strings.

### KC.11 🟣 No long runs
Show that if $x$ of length $n$ has $K(x) \ge n - c$, then $x$ contains no run of zeros longer than $c + 3\log_2 n + O(\log\log n)$.

### KC.12 🔴 Chaitin's Ω
Let $\Omega = \sum\{2^{-|p|} : p$ halts on $U\}$. Show that the first $n$ bits of $\Omega$ determine which programs of length at most $n$ halt. Deduce that $K(\Omega_{1:n}) \ge n - O(1)$:
$\Omega$ is algorithmically random.

### KC.13 🔴 When is a coin biased, by MDL?
Compare two descriptions of $n = 100$ coin flips with $k$ heads: the fair coin ($n$ bits), and the two-part Bernoulli code ($nH(k/n) + \frac12\log_2 n$ bits). For which $k$ does MDL
prefer the biased model? Compare with a 5% two-sided test of fairness.

### KC.14 🔁 KT is Bayes with a Jeffreys prior
Show that the KT probability of a binary sequence equals its marginal likelihood under a Bernoulli($\theta$) model with the Beta($\frac12, \frac12$) prior. Conclude that
prequential MDL with the KT code is the same as [Bayesian model comparison](/math/statistics/bayesian-model-comparison/) with that prior.

### KC.15 💻 How close do real compressors get?
Generate Bernoulli($\theta$) bit strings of 800,000 bits for $\theta = 0.01, 0.05, 0.1, 0.3$, pack them into bytes and compress them with zlib, bz2 and lzma. Plot
compressed size against $nH(\theta)/8$, and compare with an adaptive KT coder. Why do the general-purpose compressors fall short?

---

## Solutions

<details><summary>KC.1</summary>

(a) $K(0^n) \le K(n) + O(1) \le 2\log_2 n + O(1)$, and $\log_2 n + 2\log_2\log_2 n + O(1)$ with a better code for $n$. (b) Likewise $2\log_2 n + O(1)$: a fixed program for $\pi$'s digits
plus $n$. (c) $K(xx) \le K(x) + O(1)$: run the shortest program for $x$ and print its output twice.

</details>

<details><summary>KC.2</summary>

At most $2^0 + 2^1 + \dots + 2^{49} = 2^{50} - 1$ programs are shorter than 50, so fewer than $2^{50}$ strings, a fraction below $2^{-50} \approx 9 \times 10^{-16}$.

</details>

<details><summary>KC.3</summary>

A lossless compressor is injective. There are $2^n$ strings of length $n$ but only $2^n - 1$ strings shorter than $n$, so it cannot shorten every string of length $n$; and if it shortens some, then by counting over all lengths up to $n$ some other input must get longer. zlib adds a header and checksum and falls back to stored blocks, costing 41 bytes. For $K$, the bound $K(x) \le |x| + O(\log |x|)$ has the same overhead.

</details>

<details><summary>KC.4</summary>

Send $k = 10$ ($\log_2 1001 \approx 10$ bits), then the index among $\binom{1000}{10}$ strings: $\log_2\binom{1000}{10} = 77.8$ bits. Total 87.8 bits plus a constant, against $nH(0.01) = 80.8$.
(Here $\log_2\binom nk$ is a few bits below $nH(k/n)$, by about $\frac12\log_2(2\pi k(1 - k/n))$.)

</details>

<details><summary>KC.5</summary>

Multiply the predictions: the numerators for zeros are $\frac12, \frac32, \dots, n_0 - \frac12$ and for ones $\frac12, \dots, n_1 - \frac12$, in whatever order they come, and the denominators are
$1, 2, \dots, n$. So the probability is $\frac{\Gamma(n_0 + 1/2)}{\Gamma(1/2)}\cdot\frac{\Gamma(n_1 + 1/2)}{\Gamma(1/2)}\cdot\frac1{n!}$, and $\Gamma(\frac12)^2 = \pi$. Code lengths: 2.50 bits for all zeros, 12.02 bits for the
alternating string, 9.26 bits for the string with two ones. KT only sees counts, so the alternating pattern, which has tiny $K$, costs *more* than 10 bits: a
counts-based model cannot see order.

</details>

<details><summary>KC.6</summary>

The mixture assigns $x_{1:n}$ probability $\sum_j w_jq_j(x_{1:n}) \ge w_iq_i(x_{1:n})$, and the posterior-mixture predictions multiply to exactly this marginal (telescoping). Taking $-\log_2$:
$-\log_2 \text{mix}(x_{1:n}) \le -\log_2 q_i(x_{1:n}) + \log_2(1/w_i)$.

</details>

<details><summary>KC.7</summary>

The AIC totals (data bits $+ 1.44(d + 1)$) are $-83.6, -88.4, -90.7, -108.9, -107.6, -107.2, -106.7$ for degrees 0 to 6. AIC also picks degree 3 here, but its
margin is small; over 200 data sets it picks degree 3 in 60% and a higher degree in 40%, against 90% and 9% for MDL. AIC aims at prediction, not at
finding the true degree, so it tolerates extra parameters.

</details>

<details><summary>KC.8</summary>

Let $U'$ on input `0` print $x$, on input `1p` run $U(p)$, and reject other inputs. It is universal and prefix-free and $K_{U'}(x) = 1$. Invariance holds with
$c_{UU'} = 1$ in one direction and $c_{U'U} = K_U(x) + O(1)$ in the other: the constant depends on the machines, and here it absorbs $x$. Only statements that hold up to a constant,
uniformly over infinitely many strings, are meaningful.

</details>

<details><summary>KC.9</summary>

Suppose program $E$ enumerates such strings, infinitely many. Then it lists strings of every large length. The program "run $E$ until it outputs a string of
length at least $L$; print it" has length $|E| + 2\log_2 L + O(1)$, and prints $x$ with $C(x) \ge |x|/2 \ge L/2$. For large $L$, $2\log_2 L + O(1) < L/2$: contradiction.

</details>

<details><summary>KC.10</summary>

Map each $x$ to its shortest program $p_x$. Distinct $x$ have distinct $p_x$, and the programs form a prefix-free set, so Kraft gives $\sum_x 2^{-|p_x|} \le 1$. The lengths $K(x)$
are those of a prefix code for $X$, and by the source coding theorem $\mathbb E\,K(X) = \sum_x p(x)K(x) \ge H(X)$ (Gibbs: $\sum p\log(p/2^{-K}) \ge -\log\sum 2^{-K} \ge 0$).

</details>

<details><summary>KC.11</summary>

If $x$ has a run of $r$ zeros starting at position $i$, describe $x$ by $n$, $i$ and $r$, each self-delimited in $\log_2 n + O(\log\log n)$ bits, followed by the
other $n - r$ bits verbatim: $K(x) \le n - r + 3\log_2 n + O(\log\log n)$. With $K(x) \ge n - c$ this forces $r \le c + 3\log_2 n + O(\log\log n)$. So random
strings have runs of length $O(\log n)$, matching the longest run of about $\log_2 n$ in fair coin flips.

</details>

<details><summary>KC.12</summary>

Let $\Omega_n$ be $\Omega$ truncated to $n$ bits, so $\Omega_n \le \Omega < \Omega_n + 2^{-n}$. Run all programs in parallel, adding $2^{-|p|}$ as each halts, until the partial sum reaches $\Omega_n$ (it
does, since the sums increase to $\Omega$). Any program of length $\le n$ that has not halted by then never halts: if it did, $\Omega \ge \Omega_n + 2^{-n}$. So $\Omega_{1:n}$ decides halting for
programs up to length $n$. Then from $\Omega_{1:n}$ one can compute the outputs of all halting programs of length $\le n$ and print a string not among them, of complexity $> n$;
that whole procedure is a program of length $K(\Omega_{1:n}) + O(1)$, so $K(\Omega_{1:n}) + O(1) > n$.

</details>

<details><summary>KC.13</summary>

MDL prefers the biased model when $100(1 - H(k/100)) > \frac12\log_2 100 = 3.3$, which holds for $k \le 39$ or $k \ge 61$. A two-sided 5% test of fairness rejects for
$k \le 39$ or $k \ge 61$ as well ($P(|k - 50| \ge 11) \approx 0.035$ and $P(|k - 50| \ge 10) \approx 0.057$). At this $n$ the two agree; as $n$ grows MDL's threshold
$|k/n - \frac12| \approx \sqrt{\ln n/(4n)}$ shrinks more slowly than the test's $1/\sqrt n$, like BIC against a fixed-level test.

</details>

<details><summary>KC.14</summary>

$\int_0^1\theta^{n_1}(1 - \theta)^{n_0}\frac{\theta^{-1/2}(1 - \theta)^{-1/2}}{B(\frac12, \frac12)}d\theta = \frac{B(n_1 + \frac12, n_0 + \frac12)}{B(\frac12, \frac12)} = \frac{\Gamma(n_1 + \frac12)\Gamma(n_0 + \frac12)}{\Gamma(n + 1)\,\pi}$, using $B(\frac12, \frac12) = \pi$. This is KC.5's formula
(for $n_0 = 7$, $n_1 = 3$ both give 10.84 bits). The KT predictions are the posterior predictive probabilities, so the prequential code length is $-\log_2$ of the
marginal likelihood, and differences of code lengths are $\log_2$ Bayes factors.

</details>

<details><summary>KC.15</summary>

The chapter's simulation finds, for 800,000 bits of Bernoulli(0.1): 46,900 bytes at the entropy, 49,356 for lzma, 55,535 for zlib and 58,472 for bz2. The KT coder
is within a few bytes of $nH(k/n)/8$. General-purpose compressors work on bytes and repeated substrings; a byte of Bernoulli bits has no repeated structure to
find, only a skewed distribution over 256 values, which their models capture imperfectly. A model matched to the source wins, which is the MDL point.

</details>
