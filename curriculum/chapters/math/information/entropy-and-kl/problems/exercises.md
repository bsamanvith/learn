# Exercises — Entropy, cross-entropy and KL divergence

🟢 warm-up · 🟡 core · 🔴 stretch · 🟣 proof · 🔁 callback · 💻 simulate. Solutions at the bottom.

---

### EK.1 🟢 A code that meets the bound
Compute the entropy in bits of $(\tfrac12, \tfrac14, \tfrac18, \tfrac18)$ and find a prefix code whose average length equals it exactly.

### EK.2 🟢 Units
A model's validation loss is 2.3 nats per token. Convert it to bits per token, and give its perplexity.

### EK.3 🟢 Two coins
Compute $\mathrm{KL}(p\Vert q)$ and $\mathrm{KL}(q\Vert p)$ in bits for coins with heads probabilities $p = 0.5$ and $q = 0.9$.

### EK.4 🟡 The uniform bound
Prove $H(p) \le \log K$ for any distribution on $K$ outcomes, using Gibbs' inequality with $q$ uniform.

### EK.5 🟡 KL between Gaussians
Show that $\mathrm{KL}\big(N(\mu_1, \sigma_1^2)\,\Vert\,N(\mu_2, \sigma_2^2)\big) = \log\frac{\sigma_2}{\sigma_1} + \frac{\sigma_1^2 + (\mu_1 - \mu_2)^2}{2\sigma_2^2} - \frac12$ (in nats). Evaluate it for $N(0, 1)$ and $N(1, 4)$. This is the KL term of a <a href="/ml/generative/vaes/">VAE</a>.

### EK.6 🟡 The floor of a classifier's loss
A classifier's average cross-entropy on a balanced 10-class test set is 0.5 nats. What is the lowest it could possibly be, and what would that require?

### EK.7 🟡 Moment matching
Show that the Gaussian $q = N(\mu, \sigma^2)$ minimising $\mathrm{KL}(p\Vert q)$ has $\mu = \mathbb E_p[x]$ and $\sigma^2 = \operatorname{Var}_p(x)$.

### EK.8 🟡 Huffman by hand
Build a Huffman code for $(0.4, 0.2, 0.15, 0.1, 0.08, 0.05, 0.02)$. Check Kraft, and compare its average length with the entropy 2.356 bits.

### EK.9 🟣 The chain rule
Prove $H(X, Y) = H(X) + H(Y\mid X)$ from the product rule, and deduce $H(X, Y) \le H(X) + H(Y)$ with equality iff $X \perp Y$.

### EK.10 🟣 Entropy is concave
Show that $H(\lambda p + (1-\lambda)q) \ge \lambda H(p) + (1-\lambda)H(q)$. Interpret: mixing distributions increases uncertainty.

### EK.11 🟣 Pinsker is tight to second order
For coins with heads probabilities $\tfrac12$ and $\tfrac12 + \delta$, show $\mathrm{KL} = 2\delta^2 + O(\delta^4)$ nats, so Pinsker's $\mathrm{TV} \le \sqrt{\mathrm{KL}/2}$ is an equality to leading order.

### EK.12 🔴 Label smoothing has a price
A classifier is trained with targets that put $1 - \varepsilon$ on the true class and $\varepsilon/(K-1)$ on each other class. Show that even a perfect model of these targets has cross-entropy against the *true* one-hot labels of $-\log(1 - \varepsilon)$, and compute the minimum loss against the *smoothed* targets.

### EK.13 🔴 Temperature and entropy
Let $q_T(i) \propto e^{z_i/T}$ be a softmax with temperature $T$. Show that $\frac{d}{dT}H(q_T) = \operatorname{Var}_{q_T}(z)/T^3 \ge 0$, so entropy increases with temperature, from 0 (argmax) to $\log K$ (uniform).

### EK.14 🔁 Concentration meets entropy
The <a href="/math/probability/concentration/">Chernoff bound</a> for $n$ fair coins gives $P(\bar X_n \ge q) \le 2^{-n\,\mathrm{KL}(q\Vert\frac12)}$ with KL in bits. Show that $\mathrm{KL}(q\Vert\tfrac12) = 1 - H(q)$ in bits, and so that the number of $n$-bit strings with a fraction $q$ of ones is at most $2^{nH(q)}$.

### EK.15 💻 Compressing text with a model
Take any English text of a few thousand characters. Estimate its entropy in bits per character under (a) a uniform model over the characters present, (b) a unigram model fitted to the text, (c) a bigram model with add-one smoothing. Compare with what `gzip` achieves. What does the ordering tell you about language models as compressors?

---

## Solutions

<details><summary>EK.1</summary>

$\tfrac12\cdot1 + \tfrac14\cdot2 + \tfrac18\cdot3 + \tfrac18\cdot3 = 1.75$ bits. The code $0, 10, 110, 111$ has exactly those lengths, so it averages 1.75 bits. When every probability is a power of 2, Shannon's bound is met exactly.

</details>

<details><summary>EK.2</summary>

$2.3/\ln 2 = 3.32$ bits per token, and perplexity $e^{2.3} = 9.97$, about 10.

</details>

<details><summary>EK.3</summary>

$\mathrm{KL}(p\Vert q) = 0.5\log_2\frac{0.5}{0.9} + 0.5\log_2\frac{0.5}{0.1} = 0.737$ bits; $\mathrm{KL}(q\Vert p) = 0.9\log_2 1.8 + 0.1\log_2 0.2 = 0.531$ bits.

</details>

<details><summary>EK.4</summary>

With $u(x) = 1/K$: $0 \le \mathrm{KL}(p\Vert u) = \sum_xp(x)\log(Kp(x)) = \log K - H(p)$.

</details>

<details><summary>EK.5</summary>

$\mathrm{KL} = \mathbb E_{p_1}[\log p_1 - \log p_2]$, with $\log p_i(x) = -\log\sigma_i - \tfrac12\log2\pi - (x-\mu_i)^2/(2\sigma_i^2)$, $\mathbb E_{p_1}[(x-\mu_1)^2] = \sigma_1^2$ and $\mathbb E_{p_1}[(x-\mu_2)^2] = \sigma_1^2 + (\mu_1-\mu_2)^2$. Collect terms. For $N(0,1)\Vert N(1,4)$: $\log 2 + \frac{1 + 1}{8} - \frac12 = 0.4431$ nats (a Monte Carlo average of $\log p_1 - \log p_2$ over two million draws gives 0.4430).

</details>

<details><summary>EK.6</summary>

The floor is the average entropy of the true label given the image, $\mathbb E_xH(Y\mid x)$. If every image's label is unambiguous it is 0, and reaching it needs probability 1 on the correct class everywhere. It is not $\log 10$; that is the loss of a model that knows nothing.

</details>

<details><summary>EK.7</summary>

$\mathrm{KL}(p\Vert q) = \text{const} + \log\sigma + \mathbb E_p[(x-\mu)^2]/(2\sigma^2)$. The $\mu$-derivative vanishes at $\mu = \mathbb E_p[x]$; then $\mathbb E_p[(x-\mu)^2] = \operatorname{Var}_p$, and the $\sigma$-derivative $1/\sigma - \operatorname{Var}_p/\sigma^3 = 0$ gives $\sigma^2 = \operatorname{Var}_p$.

</details>

<details><summary>EK.8</summary>

Merge $0.02 + 0.05 = 0.07$; $0.07 + 0.08 = 0.15$; $0.1 + 0.15 = 0.25$ (either 0.15); $0.15 + 0.2 = 0.35$; $0.25 + 0.35 = 0.6$; $0.4 + 0.6 = 1$. One valid set of lengths: $(1, 3, 3, 3, 4, 5, 5)$, Kraft sum $\tfrac12 + \tfrac38 + \tfrac1{16} + \tfrac2{32} = 1$, average $0.4 + 0.6 + 0.45 + 0.3 + 0.32 + 0.25 + 0.1 = 2.42$ bits, between $H = 2.356$ and $H + 1$.

</details>

<details><summary>EK.9</summary>

$-\log p(x,y) = -\log p(x) - \log p(y\mid x)$. Take $\mathbb E_{p(x,y)}$: the left side is $H(X,Y)$, the first term on the right is $H(X)$, and the second is $\sum_xp(x)\sum_yp(y\mid x)(-\log p(y\mid x)) = H(Y\mid X)$. Then $H(X) + H(Y) - H(X,Y) = I(X;Y) = \mathrm{KL}(p(x,y)\Vert p(x)p(y)) \ge 0$, zero iff the joint factorises.

</details>

<details><summary>EK.10</summary>

$-t\log t$ is concave, so $-m\log m \ge \lambda(-a\log a) + (1-\lambda)(-b\log b)$ pointwise with $m = \lambda a + (1-\lambda)b$; sum over $x$. (Or: let $Z \sim$ Bernoulli($\lambda$) pick which distribution $X$ is drawn from; then $H(X) \ge H(X\mid Z) = \lambda H(p) + (1-\lambda)H(q)$.)

</details>

<details><summary>EK.11</summary>

$\mathrm{KL}(\tfrac12\Vert\tfrac12 + \delta) = -\tfrac12\log(1 - 4\delta^2) = 2\delta^2 + 4\delta^4 + \dots$ nats. With $\mathrm{TV} = \delta$, $\sqrt{\mathrm{KL}/2} = \delta\sqrt{1 + 2\delta^2 + \dots}$, which is $\delta$ to leading order.

</details>

<details><summary>EK.12</summary>

Against a one-hot target the loss is $-\log q(\text{true})$, and the perfect model of the smoothed targets puts $q(\text{true}) = 1 - \varepsilon$, so its loss is $-\log(1-\varepsilon)$ (0.105 nats at $\varepsilon = 0.1$). Against the smoothed targets $s$, the minimum is $H(s) = -(1-\varepsilon)\log(1-\varepsilon) - \varepsilon\log\frac{\varepsilon}{K-1}$.

</details>

<details><summary>EK.13</summary>

Let $\beta = 1/T$ and $A(\beta) = \log\sum_ie^{\beta z_i}$. Then $H = A(\beta) - \beta\,\mathbb E_q z$, $A' = \mathbb E_q z$ and $\frac{d}{d\beta}\mathbb E_qz = \operatorname{Var}_q z$, so $\frac{dH}{d\beta} = -\beta\operatorname{Var}_qz$, and $\frac{dH}{dT} = \frac{dH}{d\beta}\cdot(-\beta^2) = \beta^3\operatorname{Var}_qz = \operatorname{Var}_qz/T^3$.

</details>

<details><summary>EK.14</summary>

$\mathrm{KL}(q\Vert\tfrac12) = q\log_2(2q) + (1-q)\log_2(2(1-q)) = 1 - H(q)$. If $N_q$ strings have a fraction $q$ of ones, each has probability $2^{-n}$ under fair coins, so $N_q2^{-n} \le P(\bar X_n \ge q) \le 2^{-n(1 - H(q))}$ for $q > \tfrac12$, giving $N_q \le 2^{nH(q)}$ (by symmetry for $q < \tfrac12$). This is the counting heart of the method of types.

</details>

<details><summary>EK.15</summary>

```python
import collections, gzip, math
text = open("some.txt").read()
chars = sorted(set(text)); V = len(chars); n = len(text)
uni = collections.Counter(text)
H_unif = math.log2(V)
H_uni = -sum(c / n * math.log2(c / n) for c in uni.values())
big = collections.Counter(zip(text, text[1:]))
H_bi = -sum(math.log2((big[(a, b)] + 1) / (uni[a] + V)) for a, b in zip(text, text[1:])) / (n - 1)
print(H_unif, H_uni, H_bi, 8 * len(gzip.compress(text.encode())) / n)
```
Typical English: about 6 bits (uniform over ~70 characters), about 4.2 (unigram), about 3.3 (bigram), and `gzip` about 3 bits per character on a few thousand characters. Each better model is a better compressor; modern LLMs reach below 1 bit per character. (The bigram figure is measured on its own training text, so it flatters the model.)

</details>
