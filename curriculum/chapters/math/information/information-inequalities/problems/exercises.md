# Exercises — Information inequalities

🟢 warm-up · 🟡 core · 🔴 stretch · 🟣 proof · 🔁 callback · 💻 simulate. Solutions at the bottom.

---

### IQ.1 🟢 Throwing away the sign
$X$ is uniform on $\{-1, 1\}$ and $Y = X + W$ with $W \sim N(0, 1)$ independent of $X$. Compute $I(X; |Y|)$, and explain why this does
not contradict, but illustrates, the data processing inequality.

### IQ.2 🟢 Fano with four values
$X$ is uniform on 4 values and $H(X \mid Y) = 1$ bit. What is the smallest error any estimator of $X$ from $Y$ can have, by Fano? What does
the weak form give?

### IQ.3 🟢 Pinsker for two Gaussians
For $P = N(0, 1)$ and $Q = N(\mu, 1)$, $\mathrm{KL}(P\|Q) = \mu^2/2$ and $\mathrm{TV}(P, Q) = 2\Phi(\mu/2) - 1$. Compare the exact TV with the Pinsker and
Bretagnolle–Huber bounds for $\mu = 0.5, 1, 2$.

### IQ.4 🟡 Conditioning can increase information
Let $X$ and $Y$ be independent fair bits and $Z = X \oplus Y$. Compute $I(X; Y)$ and $I(X; Y \mid Z)$. Why does this not contradict the data
processing inequality?

### IQ.5 🟡 Coin flips and their sum
Let $\theta$ have any prior on $[0, 1]$ and let $X_1, \dots, X_n$ be i.i.d. Bernoulli($\theta$) given $\theta$, with $S = \sum X_i$. Show that $I(\theta; X_1, \dots, X_n) = I(\theta; S)$.

### IQ.6 🟡 How long a chain?
A fair bit passes through a chain of BSC(0.1) channels. Prove that $k$ copies compose to a BSC($p_k$) with $1 - 2p_k = 0.8^k$, and find the
first $k$ at which fewer than 0.01 bits about the original bit remain.

### IQ.7 🟡 Above capacity
Use Fano to give a lower bound on the error probability of any code of rate $R = 0.6$ and block length $n$ on the BSC(0.11), whose capacity is
0.500 bits. Evaluate it for $n = 100$, $1000$ and $10^6$.

### IQ.8 🟡 Two points for a Gaussian mean
Observe $X_1, \dots, X_n$ i.i.d. $N(\theta, \sigma^2)$ with $\theta \in \mathbb R$. Use Le Cam's two-point method with $\theta_0 = 0$ and $\theta_1 = \sigma/\sqrt n$ to show that the
minimax squared-error risk is at least $\sigma^2/(16n)$.

### IQ.9 🟡 Which bound is better?
For what values of $\mathrm{KL}$ does the Bretagnolle–Huber bound $\sqrt{1 - e^{-\mathrm{KL}}}$ beat Pinsker's $\sqrt{\mathrm{KL}/2}$?

### IQ.10 🟣 Mutual information and pairwise divergence
$V$ is uniform on $\{1, \dots, M\}$ and $X \mid V = j \sim P_j$. Show that $I(V; X) = \frac1M\sum_j\mathrm{KL}(P_j\|\bar P)$ where $\bar P = \frac1M\sum_k P_k$, and deduce
$I(V; X) \le \frac1{M^2}\sum_{j, k}\mathrm{KL}(P_j\|P_k) \le \max_{j, k}\mathrm{KL}(P_j\|P_k)$.

### IQ.11 🟣 Hellinger tensorises
With $\mathrm{BC}(P, Q) = \int\sqrt{pq}$ and $H^2 = 1 - \mathrm{BC}$, prove that $1 - H^2(P^n, Q^n) = (1 - H^2(P, Q))^n$. Deduce that if $H^2(P, Q) = 1/n$ then
the product measures stay a bounded distance apart in Hellinger as $n \to \infty$.

### IQ.12 🟣 Varshamov–Gilbert
Using Hoeffding's inequality, show that a Hamming ball of radius $d/8$ in $\{-1, 1\}^d$ has at most $2^de^{-9d/32}$ points. Conclude that a set of sign
vectors with pairwise distance at least $d/8$ and at least $e^{d/8}$ elements exists.

### IQ.13 🔴 The erasure channel contracts exactly
Show that for the binary erasure channel BEC($\varepsilon$), $\mathrm{KL}(PK\|QK) = (1 - \varepsilon)\,\mathrm{KL}(P\|Q)$ for all input distributions $P$ and $Q$, so its contraction
coefficient is $1 - \varepsilon$. Deduce how fast $I(X; Y_k)$ decays along a chain of $k$ erasure channels.

### IQ.14 🔁 Sufficiency is lossless processing
Show that a statistic $T(X)$ is sufficient for $\theta$ in the sense of [sufficiency](/math/statistics/sufficiency/) if and only if $I(\theta; X) = I(\theta; T(X))$ for every prior on
$\theta$ (take $\theta$ discrete).

### IQ.15 💻 How tight is Fano?
$X$ is uniform on $\{0, 1, \dots, 15\}$ and $Y = X + N(0, \sigma^2)$. Compute $H(X \mid Y)$ numerically, the Fano lower bound on the error, and the error of
the MAP (nearest-point) decoder, for $\sigma = 0.25, 0.5, 1, 2$. Where is Fano loose, and why?

---

## Solutions

<details><summary>IQ.1</summary>

The density of $|Y|$ given $X = 1$ is $\varphi(y - 1) + \varphi(y + 1)$ for $y > 0$, and given $X = -1$ it is $\varphi(y + 1) + \varphi(y - 1)$: the same.
So $|Y|$ is independent of $X$ and $I(X; |Y|) = 0$, while $I(X; Y) > 0$. Since $X \to Y \to |Y|$, data processing says $I(X; |Y|) \le I(X; Y)$;
here the processing destroys everything, because the sign was the only part of $Y$ that carried information.

</details>

<details><summary>IQ.2</summary>

Solve $h(P_e) + P_e\log_2 3 = 1$: $P_e \ge 0.189$. The weak form gives $P_e \ge 1 - (I + 1)/\log_2 4 = 1 - (1 + 1)/2 = 0$, useless: the weak form
is only good when $\log M$ is large.

</details>

<details><summary>IQ.3</summary>

| $\mu$ | TV | Pinsker $\mu/2$ | BH $\sqrt{1 - e^{-\mu^2/2}}$ |
|---|---|---|---|
| 0.5 | 0.197 | 0.250 | 0.343 |
| 1 | 0.383 | 0.500 | 0.627 |
| 2 | 0.683 | 1.000 | 0.930 |

Pinsker is better for small $\mu$; at $\mu = 2$ it is vacuous and Bretagnolle–Huber wins (compare IQ.9: $\mathrm{KL} = 2 > 1.59$).

</details>

<details><summary>IQ.4</summary>

$I(X; Y) = 0$ by independence. Given $Z$, $Y = X \oplus Z$ is determined by $X$, so $I(X; Y \mid Z) = H(Y \mid Z) = 1$ bit. Data processing
compares $I(X; Y)$ with $I(X; g(Y))$ for a Markov chain; it says nothing about conditioning on a third variable, which can create
dependence (as here) or destroy it.

</details>

<details><summary>IQ.5</summary>

$\theta \to (X_1, \dots, X_n) \to S$ is a Markov chain, so $I(\theta; S) \le I(\theta; X^n)$. Conversely, given $S = s$ the sequence is uniform over the
$\binom ns$ arrangements whatever $\theta$ is, so $\theta \to S \to X^n$ is also a Markov chain (generate $X^n$ from $S$ by a random arrangement), and
$I(\theta; X^n) \le I(\theta; S)$.

</details>

<details><summary>IQ.6</summary>

A BSC($p$) maps a bit $b$ to $b$ with probability $1 - p$; in $\pm1$ notation it multiplies by an independent sign with mean $1 - 2p$. Composing
multiplies the means: $1 - 2p_k = (1 - 2p)^k = 0.8^k$. Then $I(X; Y_k) = 1 - h(p_k)$, which is 0.0130 at $k = 9$ and 0.0083 at $k = 10$: the
first $k$ is 10.

</details>

<details><summary>IQ.7</summary>

Let $W$ be uniform on $2^{nR}$ messages. $nR = H(W) = H(W \mid Y^n) + I(W; Y^n) \le 1 + P_e nR + nC$ by Fano and data processing (with
$I(X^n; Y^n) \le nC$ for a memoryless channel). So $P_e \ge 1 - C/R - 1/(nR)$: 0.150, 0.165 and 0.167 for $n = 100$, $1000$, $10^6$. Longer codes do not
help above capacity. (The strong converse says $P_e \to 1$, which needs more than Fano.)

</details>

<details><summary>IQ.8</summary>

$\mathrm{KL}(N(0, \sigma^2)^n \| N(\delta, \sigma^2)^n) = n\delta^2/(2\sigma^2) = \frac12$ for $\delta = \sigma/\sqrt n$, so $\mathrm{TV} \le \sqrt{1/4} = \frac12$. The points are $2s$-separated with
$s = \delta/2$, and the reduction gives $\max_i\mathbb E_i(\hat\theta - \theta_i)^2 \ge s^2\cdot\frac12(1 - \mathrm{TV}) \ge \frac{\delta^2}{4}\cdot\frac14 = \frac{\sigma^2}{16n}$. The sample mean has risk $\sigma^2/n$.

</details>

<details><summary>IQ.9</summary>

Square both: BH is better when $1 - e^{-K} < K/2$. The function $g(K) = K/2 - 1 + e^{-K}$ has $g(0) = 0$, $g'(0) = -\frac12$ and is convex, so it is
negative and then positive, crossing zero once at $K \approx 1.594$ nats. For $K > 1.594$ Bretagnolle–Huber is better; for smaller $K$ Pinsker is.

</details>

<details><summary>IQ.10</summary>

$I(V; X) = \mathrm{KL}(P_{VX}\|P_V \otimes P_X) = \sum_j\frac1M\int p_j\log\frac{p_j}{\bar p} = \frac1M\sum_j\mathrm{KL}(P_j\|\bar P)$. KL is convex in its second argument, so
$\mathrm{KL}(P_j\|\bar P) \le \frac1M\sum_k\mathrm{KL}(P_j\|P_k)$. Average over $j$, and bound each term by the maximum.

</details>

<details><summary>IQ.11</summary>

$\mathrm{BC}(P^n, Q^n) = \int\prod_i\sqrt{p(x_i)q(x_i)}\,dx = \prod_i\int\sqrt{pq} = \mathrm{BC}(P, Q)^n$ by Fubini. If $H^2(P, Q) = 1/n$, then
$1 - H^2(P^n, Q^n) = (1 - 1/n)^n \to e^{-1}$, so $H^2(P^n, Q^n) \to 1 - e^{-1} < 1$, and since $\mathrm{TV} \le H\sqrt{2 - H^2}$, the total variation stays below 1:
no test separates them perfectly.

</details>

<details><summary>IQ.12</summary>

Let $U$ be uniform on $\{-1, 1\}^d$ and $D$ its Hamming distance to a fixed $v$: a Binomial($d, \frac12$). Hoeffding gives $P(D \le d/8) =
P(D - d/2 \le -3d/8) \le e^{-2(3d/8)^2/d} = e^{-9d/32}$, so the ball has at most $2^de^{-9d/32}$ points. A greedy maximal set $V$ with pairwise distances at least
$d/8$ has balls of radius below $d/8$ covering the cube, so $|V| \ge e^{9d/32} \ge e^{d/8}$.

</details>

<details><summary>IQ.13</summary>

The output is $x$ with probability $1 - \varepsilon$ and the symbol $?$ with probability $\varepsilon$, for both inputs. So $PK(x) = (1 - \varepsilon)P(x)$ and $PK(?) = \varepsilon$, and
$$\mathrm{KL}(PK\|QK) = \sum_x(1 - \varepsilon)P(x)\log\frac{P(x)}{Q(x)} + \varepsilon\log\frac\varepsilon\varepsilon = (1 - \varepsilon)\mathrm{KL}(P\|Q).$$
A chain of $k$ erasure channels is a BEC($1 - (1 - \varepsilon)^k$), so $I(X; Y_k) = (1 - \varepsilon)^kH(X)$: exactly geometric, with ratio $1 - \varepsilon$.

</details>

<details><summary>IQ.14</summary>

If $T$ is sufficient, $p(x \mid t, \theta)$ does not depend on $\theta$, so $\theta \to T \to X$ is a Markov chain as well as $\theta \to X \to T$, and data processing
both ways gives equality. Conversely, equality means $I(\theta; X \mid T) = I(\theta; X) - I(\theta; T) = 0$ (chain rule, since $T$ is a function of $X$),
so $\theta$ and $X$ are conditionally independent given $T$ under that prior. If this holds for a prior with full support, then
$p(x \mid t, \theta)$ is the same for every $\theta$: $T$ is sufficient.

</details>

<details><summary>IQ.15</summary>

| $\sigma$ | $H(X \mid Y)$ | Fano bound | MAP error |
|---|---|---|---|
| 0.25 | 0.164 | 0.014 | 0.043 |
| 0.5 | 0.981 | 0.117 | 0.298 |
| 1 | 1.891 | 0.269 | 0.579 |
| 2 | 2.725 | 0.444 | 0.752 |

Fano is loose by a factor of 2 to 3. It is tight only when, after an error, $X$ is uniform over all $M - 1$ wrong values; here errors go to
the two neighbours, which costs only about 1 bit, not $\log_2 15 = 3.9$ bits. The MAP error is $2\cdot\frac{15}{16}\,\bar\Phi(1/(2\sigma))$.

</details>
