# Exercises — Channel capacity and Shannon's coding theorem

🟢 warm-up · 🟡 core · 🔴 stretch · 🟣 proof · 🔁 callback · 💻 simulate. Solutions at the bottom.

---

### CH.1 🟢 A noisier binary channel
Find the capacity of the BSC with $p = 0.2$. How many channel uses per message bit does a capacity-achieving
code need?

### CH.2 🟢 The noisy typewriter
A channel has inputs and outputs A–Z; each letter is received as itself or as the next letter (Z goes to A),
with probability $\frac12$ each. Find its capacity and a zero-error code that achieves it.

### CH.3 🟢 Erasures with feedback
For the BEC with $\varepsilon = 0.25$, give the capacity, and show that "resend each erased bit until it gets through" uses
$1/(1 - \varepsilon)$ channel uses per bit on average.

### CH.4 🟡 The Z-channel
Input 0 is always received correctly; input 1 becomes 0 with probability $q$. With $P(X = 1) = \pi$, show that
$I(X;Y) = H(\pi(1 - q)) - \pi H(q)$. For $q = \frac12$, find the best $\pi$ and the capacity.

### CH.5 🟡 Two channels in a row
Pass a bit through two independent BSC(0.11)s in series. Show the result is a BSC, find its crossover probability
and capacity, and explain why the capacity cannot exceed that of one stage.

### CH.6 🟡 Hamming against Shannon
The Hamming (7, 4) code corrects any single bit error in a block of 7. Compute its block error probability on the
BSC(0.11), and compare its rate with the capacity. What does the coding theorem promise at that rate?

### CH.7 🟡 Buying bits with power
For the Gaussian channel, what SNR gives 1 bit per use? 2 bits? At high SNR, how many decibels of extra power buy
one extra bit per use?

### CH.8 🟡 A small water-filling problem
Two Gaussian channels have noise powers 1 and 3, and the total power is 1. Find the optimal allocation and the
capacity, and compare with splitting the power equally.

### CH.9 🟣 Concavity
Show that for a fixed channel $W$, $I(X; Y)$ is a concave function of the input law $p_X$.

### CH.10 🟣 Fano's inequality
Let $W$ take values in a set of size $M$ and $\hat W$ be any estimate with $P_e = P(\hat W \ne W)$. Prove
$H(W \mid \hat W) \le H(P_e) + P_e\log(M - 1) \le 1 + P_e\log M$.

### CH.11 🟣 Feedback does not help
In a DMC with feedback, $X_i = f_i(W, Y^{i-1})$. Show $I(W; Y^n) \le \sum_{i}I(X_i; Y_i) \le nC$, and conclude that feedback does not
increase capacity.

### CH.12 🔴 Symmetric channels
Suppose every row of $W$ is a permutation of every other row, and every column a permutation of every other
column. Show that the uniform input is optimal and $C = \log\lvert\mathcal Y\rvert - H(\text{row})$. Check this against the BSC and
the noisy typewriter.

### CH.13 🔴 Infinite bandwidth
Show that $C(W) = W\log\big(1 + \frac{P}{N_0W}\big)$ increases in $W$ and tends to $\frac P{N_0}\log e$. Deduce the Shannon limit
$E_b/N_0 \ge \ln 2$.

### CH.14 🔁 The noise ball
For the BSC($p$), show that the number $K$ of flips in $n$ uses satisfies $P(\lvert K/n - p\rvert \le \delta) \to 1$, and that the number of
words at distance exactly $\lfloor np\rfloor$ from a given word is $2^{n H(p) + o(n)}$. With $n = 100$ and $p = 0.11$, compute
$P(6 \le K \le 16)$. (See [the limit theorems](/math/probability/limit-theorems/).)

### CH.15 💻 Blahut–Arimoto
Implement Blahut–Arimoto and use it to compute the capacity and optimal input of the Z-channel with $q = 0.1$,
the BEC(0.5), and the channel with rows $(0.7, 0.2, 0.1)$, $(0.1, 0.2, 0.7)$. Check the first against the closed form
$\log(1 + (1 - q)q^{q/(1 - q)})$ and verify the KKT conditions at the answer.

---

## Solutions

<details><summary>CH.1</summary>

$C = 1 - H(0.2) = 1 - 0.722 = 0.278$ bits per use, so at least $1/0.278 = 3.6$ channel uses per message bit (and a long block).

</details>

<details><summary>CH.2</summary>

$H(Y \mid X) = 1$ bit for every input, and $H(Y) \le \log 26$ with equality for a uniform input, so $C = \log 26 - 1 = \log 13 = 3.70$ bits.
Using only every other letter (A, C, E, …, Y) gives 13 inputs whose possible outputs (A or B, C or D, …) never
overlap, so this code is error-free and has rate $\log 13$ at block length 1.

</details>

<details><summary>CH.3</summary>

$C = 1 - 0.25 = 0.75$. Each attempt gets through with probability $0.75$, so the number of attempts is geometric with mean
$1/0.75 = 4/3$, that is, rate $0.75$ bits per use with zero error: feedback makes capacity trivial to achieve here.

</details>

<details><summary>CH.4</summary>

$P(Y = 1) = \pi(1 - q)$, so $H(Y) = H(\pi(1 - q))$. Given $X = 0$, $Y$ is certain; given $X = 1$, $Y$ is a coin with bias $q$. So
$H(Y\mid X) = \pi H(q)$. For $q = \frac12$, maximise $H(\pi/2) - \pi$: the derivative $\frac12\log\frac{1 - \pi/2}{\pi/2} - 1 = 0$ gives
$\frac{1 - \pi/2}{\pi/2} = 4$, so $\pi = 0.4$, and $C = H(0.2) - 0.4 = 0.722 - 0.4 = 0.322 = \log 1.25$.

</details>

<details><summary>CH.5</summary>

The bit is wrong at the end if exactly one stage flips it: $2p(1 - p) = 0.196$, and by symmetry the result is a BSC(0.196) with
capacity $1 - H(0.196) = 0.287$, against 0.5 for one stage. By data processing, $X \to Y_1 \to Y_2$ gives
$I(X; Y_2) \le I(X; Y_1)$ for every input, so the cascade's capacity is at most one stage's.

</details>

<details><summary>CH.6</summary>

The block is decoded correctly if at most one of 7 bits flips: $0.89^7 + 7(0.11)(0.89)^6 = 0.825$, so the block error is 0.175.
The rate is $4/7 = 0.571$, *above* the capacity 0.5. The theorem promises nothing good: at rate 0.571 every code's error
probability tends to 1 as the block length grows. At rate 0.4, say, long codes can make the error as small as you like.

</details>

<details><summary>CH.7</summary>

$\frac12\log(1 + \text{SNR}) = 1$ gives SNR = 3 (4.77 dB); 2 bits needs 15 (11.8 dB). At high SNR, $\frac12\log\text{SNR}$ grows by 1 when SNR
is multiplied by 4, that is, about 6 dB per extra bit per use.

</details>

<details><summary>CH.8</summary>

With both channels in use, $2\nu - 4 = 1$ gives $\nu = 2.5 < 3$, which would give channel 2 negative power. So only channel 1 is
used: $\nu = 2$, $P_1 = 1$, $P_2 = 0$, and $C = \frac12\log 2 = 0.5$ bits. Equal power gives $\frac12\log 1.5 + \frac12\log\frac76 = 0.404$.

</details>

<details><summary>CH.9</summary>

$I = H(Y) - \sum_xp_X(x)H(W(\cdot\mid x))$. The second term is linear in $p_X$. In the first, $p_Y = p_XW$ is linear in $p_X$ and entropy is
concave in $p_Y$; a concave function of a linear map is concave. So $I$ is concave.

</details>

<details><summary>CH.10</summary>

Let $E = \mathbf 1\{\hat W \ne W\}$. Then $H(W \mid \hat W) = H(E, W \mid \hat W) = H(E \mid \hat W) + H(W \mid E, \hat W)$, since $E$ is a function of $(W, \hat W)$.
$H(E \mid \hat W) \le H(E) = H(P_e)$. Given $E = 0$, $W = \hat W$ is known; given $E = 1$, $W$ is one of the other $M - 1$ values, so
$H(W \mid E, \hat W) \le P_e\log(M - 1)$. Finally $H(P_e) \le 1$ and $\log(M - 1) \le \log M$.

</details>

<details><summary>CH.11</summary>

$I(W; Y^n) = \sum_iI(W; Y_i \mid Y^{i-1})$ by the chain rule, and $I(W; Y_i \mid Y^{i-1}) = H(Y_i \mid Y^{i-1}) - H(Y_i \mid W, Y^{i-1})$. Since $X_i$ is a function of
$(W, Y^{i-1})$ and the channel is memoryless, $H(Y_i \mid W, Y^{i-1}) = H(Y_i \mid X_i)$. Also $H(Y_i \mid Y^{i-1}) \le H(Y_i)$. So each term is at most
$H(Y_i) - H(Y_i \mid X_i) = I(X_i; Y_i) \le C$. The converse proof then goes through with $I(W; Y^n)$ in place of $I(X^n; Y^n)$, giving
$R \le C$. (Note that $I(X^n; Y^n) \le nC$ can fail with feedback; it is $I(W; Y^n)$ that is bounded.)

</details>

<details><summary>CH.12</summary>

$H(Y \mid X = x) = H(\text{row})$ is the same for every $x$, so $I = H(Y) - H(\text{row})$. If $p_X$ is uniform, $p_Y(y) = \frac1{\lvert\mathcal X\rvert}\sum_xW(y\mid x)$
is the same for every $y$ because the columns are permutations of each other: $Y$ is uniform and $H(Y) = \log\lvert\mathcal Y\rvert$, the
largest possible. BSC: $1 - H(p)$. Typewriter: $\log 26 - 1 = \log 13$.

</details>

<details><summary>CH.13</summary>

With $x = \frac{P}{N_0W}$, $C = \frac{P}{N_0}\cdot\frac{\log(1 + x)}{x}$, and $\frac{\log(1 + x)}x$ decreases in $x$, so $C$ increases in $W$, with limit
$\frac{P}{N_0}\log e$ as $x \to 0$. Sending at rate $R \le C$ with energy $E_b = P/R$ per bit needs $R \le \frac{RE_b}{N_0}\log e$, that is
$\frac{E_b}{N_0} \ge \frac1{\log e} = \ln 2$ (with $\log = \log_2$).

</details>

<details><summary>CH.14</summary>

$K \sim$ Binomial($n, p$) and $K/n \to p$ in probability by the weak law. The number of words at distance $k = \lfloor np\rfloor$ is
$\binom nk$, and Stirling gives $\frac1n\log\binom nk \to H(p)$. For $n = 100$, $P(6 \le K \le 16) = 0.924$: most of the time the noise has
between 6 and 16 flips, out of a noise ball of about $2^{50}$ equally likely patterns.

</details>

<details><summary>CH.15</summary>

Z-channel, $q = 0.1$: $C = 0.7628$ with $P(X = 1) = 0.456$, matching $\log(1 + 0.9 \cdot 0.1^{1/9}) = 0.7628$. BEC(0.5): $C = 0.5$ with the
uniform input. The three-output channel is symmetric under swapping both inputs and outputs 1 and 3, so the
optimum is uniform: $p_Y = (0.4, 0.2, 0.4)$ and $C = H(0.4, 0.2, 0.4) - H(0.7, 0.2, 0.1) = 1.522 - 1.157 = 0.365$ bits. At the optimum,
$D(W(\cdot\mid x)\,\|\,p_Y) = C$ for both inputs, which is the KKT condition.

</details>
