# Exercises — Large deviations

🟢 warm-up · 🟡 core · 🔴 stretch · 🟣 proof · 🔁 callback · 💻 simulate. Solutions at the bottom.

---

### LD.1 🟢 The Gaussian rate
Compute $\Lambda$ and $I$ for $N(\mu, \sigma^2)$, and check Cramér's theorem directly from $\bar X_n \sim N(\mu, \sigma^2/n)$.

### LD.2 🟢 The coin's rate is a KL divergence
For Bernoulli($p$), find $\lambda^*(a)$ and show $I(a) = \mathrm{KL}(\mathrm{Bern}(a)\,\|\,\mathrm{Bern}(p))$. What is $I(a)$ for $a > 1$?

### LD.3 🟢 Poisson
Show that $I(a) = a\log\frac a\nu - a + \nu$ for Poisson($\nu$), and that the tilted law with mean $a$ is Poisson($a$).

### LD.4 🟡 Chernoff in numbers
Bound $P(\text{at least 600 heads in 1000 fair flips})$ with the Chernoff bound. The exact value is
$1.36 \times 10^{-10}$. By what factor is the bound loose, and which part of the asymptotics accounts for it?

### LD.5 🟡 Derivatives of $\Lambda$
Show that $\Lambda$ is convex, that $\Lambda'(\lambda)$ is the mean of the tilted law $P_\lambda$ and $\Lambda''(\lambda)$ its variance.
Deduce $I''(a) = 1/\operatorname{Var}_{\lambda^*}(X)$ and hence $I(a) \approx (a - \mu)^2/2\sigma^2$ near $\mu$.

### LD.6 🟡 Signs and Hoeffding
For $X = \pm1$ with probability $\frac12$ each, show $I(a) = \frac{1 + a}2\log(1 + a) + \frac{1 - a}2\log(1 - a)$ on $[-1, 1]$, and
that $I(a) \ge a^2/2$. Which inequality does this give?

### LD.7 🟡 Contraction
Let $X_i$ be i.i.d. $N(0, 1)$. Use the contraction principle to find the rate function of $\bar X_n^2$. Check it
against the exact law of $n\bar X_n^2$.

### LD.8 🟡 No sixes
Use Sanov's theorem to find the exponential rate of $P(\text{no six in } n \text{ rolls of a fair die})$, and compare with
the exact probability. Which distribution $Q$ attains the infimum?

### LD.9 🟡 Logarithmic efficiency
Let $\hat p = \frac1R\sum_r w_r\mathbf 1\{S^{(r)} \ge na\}$ estimate $p_n = P(S_n \ge na)$ by sampling from the tilted law $P_{\lambda^*}$. Show
$\mathbb E_{\lambda^*}[w^2\mathbf 1\{S \ge na\}] \le e^{-nI(a)}\,p_n$, and conclude that the relative variance per sample is
$e^{o(n)}$. Compare with naive sampling.

### LD.10 🟣 Properties of the rate function
Prove that $I = \Lambda^*$ is convex, lower semicontinuous and non-negative, with $I(\mu) = 0$.

### LD.11 🟣 The size of a type class
Show that among all type classes $T(Q')$, $Q' \in \mathcal P_n$, the one with the largest probability under $Q^n$ is $T(Q)$
itself. Deduce $\lvert T(Q)\rvert \ge (n + 1)^{-m}e^{nH(Q)}$.

### LD.12 🟣 The Gibbs variational principle
Show that for any $Q$ with $\mathbb E_Q X = a$ and any $\lambda$, $\mathrm{KL}(Q\,\|\,P) = \lambda a - \Lambda(\lambda) + \mathrm{KL}(Q\,\|\,P_\lambda)$. Deduce
$\inf\{\mathrm{KL}(Q\,\|\,P) : \mathbb E_Q X = a\} = I(a)$, attained at the tilted law.

### LD.13 🔴 One big jump
Let $X_i \ge 0$ be i.i.d. with mean $\mu$ and $P(X > x) = (1 + x)^{-3}$. Show that $\Lambda(\lambda) = \infty$ for $\lambda > 0$. Prove that
for every $x > 0$ and $\varepsilon > 0$, $P(S_n - n\mu > nx) \ge (1 - o(1))\,P\big(X_1 > n(x + \varepsilon)\big)$, so the probability
decays only polynomially. How does the large deviation happen?

### LD.14 🔁 A Markov chain's time averages
A two-state chain on $\{0, 1\}$ switches state with probability $p$ at each step. By Gärtner–Ellis, the fraction of
time in state 1 has rate $\Lambda^*$, where $e^{\Lambda(\lambda)}$ is the largest eigenvalue of
$\begin{pmatrix} 1 - p & pe^\lambda \\ p & (1 - p)e^\lambda\end{pmatrix}$. Find $\Lambda$, and check that $p = \frac12$ gives the fair coin. Is a
deviation to 70% of the time in state 1 more or less likely when $p = 0.1$? (See
[Markov chains](/math/probability/markov-chains/).)

### LD.15 💻 Choosing the tilt
Compute exactly the relative variance per sample of the importance-sampling estimator of $P(S_{100} \ge 60)$ for a
fair coin, sampling from a coin with bias $q \in \{0.5, 0.55, 0.6, 0.65, 0.7, 0.8\}$. Where is the minimum, and
what goes wrong at $q = 0.8$?

---

## Solutions

<details><summary>LD.1</summary>

$\Lambda(\lambda) = \mu\lambda + \frac12\sigma^2\lambda^2$. Maximising $\lambda a - \Lambda(\lambda)$ gives $\lambda^* = (a - \mu)/\sigma^2$ and
$I(a) = (a - \mu)^2/2\sigma^2$. Directly, $P(\bar X_n \ge a) = P\big(Z \ge \sqrt n(a - \mu)/\sigma\big)$, and the Gaussian tail
$\approx \frac{\phi(t)}{t}$ with $t = \sqrt n(a - \mu)/\sigma$ gives $\frac1n\log P \to -(a - \mu)^2/2\sigma^2$.

</details>

<details><summary>LD.2</summary>

Setting the derivative of $\lambda a - \log(1 - p + pe^\lambda)$ to zero: $\frac{pe^\lambda}{1 - p + pe^\lambda} = a$, so
$e^{\lambda^*} = \frac{a(1 - p)}{(1 - a)p}$. Then $\lambda^*a = a\log\frac ap + a\log\frac{1 - p}{1 - a}$ and $1 - p + pe^{\lambda^*} = \frac{1 - p}{1 - a}$, so
$I(a) = a\log\frac ap + (1 - a)\log\frac{1 - a}{1 - p}$. For $a > 1$, $\lambda a - \Lambda(\lambda) \ge \lambda(a - 1) \to \infty$, so $I(a) = \infty$.

</details>

<details><summary>LD.3</summary>

$\Lambda(\lambda) = \nu(e^\lambda - 1)$; the maximiser of $\lambda a - \nu(e^\lambda - 1)$ has $\nu e^{\lambda^*} = a$, giving
$I(a) = a\log\frac a\nu - a + \nu$. The tilted mass function is $\propto e^{\lambda^*k}\nu^k/k! = a^k/k!$, which is Poisson($a$).

</details>

<details><summary>LD.4</summary>

$I(0.6) = 0.020136$, so the bound is $e^{-20.14} = 1.80 \times 10^{-9}$, 13 times the exact value. The exponent is
right; the missing factor is the Bahadur–Rao prefactor $1/\big((1 - e^{-\lambda^*})\sigma_a\sqrt{2\pi n}\big) = 1/12.9$ with
$\lambda^* = \log 1.5$ and $\sigma_a = \sqrt{0.24}$.

</details>

<details><summary>LD.5</summary>

Hölder with exponents $1/t$ and $1/(1 - t)$ gives $\mathbb E e^{(t\lambda_1 + (1 - t)\lambda_2)X} \le (\mathbb E e^{\lambda_1X})^t(\mathbb E e^{\lambda_2X})^{1 - t}$,
which is convexity of $\Lambda$. Differentiating under the integral, $\Lambda'(\lambda) = \mathbb E[Xe^{\lambda X}]/\mathbb E e^{\lambda X} = \mathbb E_\lambda X$ and
$\Lambda''(\lambda) = \mathbb E_\lambda X^2 - (\mathbb E_\lambda X)^2$. Since $I'(a) = \lambda^*(a)$ and $\Lambda'(\lambda^*(a)) = a$, differentiating
gives $\Lambda''(\lambda^*)\,\lambda^{*\prime}(a) = 1$, so $I''(a) = 1/\Lambda''(\lambda^*)$. At $a = \mu$, $\lambda^* = 0$ and $I''(\mu) = 1/\sigma^2$, while
$I(\mu) = I'(\mu) = 0$.

</details>

<details><summary>LD.6</summary>

$\Lambda(\lambda) = \log\cosh\lambda$, $\lambda^* = \operatorname{artanh}a = \frac12\log\frac{1 + a}{1 - a}$, and substituting gives the formula (it
is $\mathrm{KL}$ between $\pm1$ coins with biases $\frac{1 + a}2$ and $\frac12$). Since $\cosh\lambda \le e^{\lambda^2/2}$,
$\Lambda(\lambda) \le \lambda^2/2$, so $I(a) \ge \sup_\lambda(\lambda a - \lambda^2/2) = a^2/2$. With the Chernoff bound this is
Hoeffding's inequality $P(\bar X_n \ge a) \le e^{-na^2/2}$.

</details>

<details><summary>LD.7</summary>

$\bar X_n$ has rate $x^2/2$, and $f(x) = x^2$ is continuous, so $J(y) = \inf\{x^2/2 : x^2 = y\} = y/2$ for $y \ge 0$. Exactly,
$n\bar X_n^2 \sim \chi^2_1$, so $P(\bar X_n^2 \ge y) = P(\chi^2_1 \ge ny) = e^{-ny/2 + O(\log n)}$.

</details>

<details><summary>LD.8</summary>

$A = \{Q : Q(6) = 0\}$. Minimising $\mathrm{KL}(Q\,\|\,U) = \log 6 - H(Q)$ over $A$ means maximising entropy on five faces:
$Q$ uniform on $\{1, \dots, 5\}$, with $\mathrm{KL} = \log\frac65 = 0.182$. The exact probability is $(5/6)^n = e^{-n\log(6/5)}$, with
no prefactor at all. Conditioned on no sixes, the other faces are uniform, as Gibbs conditioning predicts.

</details>

<details><summary>LD.9</summary>

On $\{S \ge na\}$, $w = e^{-\lambda^*S + n\Lambda(\lambda^*)} \le e^{-n(\lambda^*a - \Lambda(\lambda^*))} = e^{-nI(a)}$ since $\lambda^* > 0$. So
$\mathbb E_{\lambda^*}[w^2\mathbf 1] \le e^{-nI}\,\mathbb E_{\lambda^*}[w\mathbf 1] = e^{-nI}p_n$, and the relative variance is at most
$e^{-nI}/p_n - 1 = e^{o(n)}$ by Cramér. Naive sampling has relative variance $(1 - p_n)/p_n = e^{nI + o(n)}$:
exponentially worse.

</details>

<details><summary>LD.10</summary>

$I$ is a supremum of affine functions $a \mapsto \lambda a - \Lambda(\lambda)$, so it is convex and lower semicontinuous.
$\lambda = 0$ gives $I \ge 0$. Jensen gives $\Lambda(\lambda) \ge \lambda\mu$, so $\lambda\mu - \Lambda(\lambda) \le 0$ for all $\lambda$, and
$I(\mu) = 0$.

</details>

<details><summary>LD.11</summary>

$Q^n(T(Q')) = \lvert T(Q')\rvert\prod_a Q(a)^{nQ'(a)}$. The ratio $Q^n(T(Q'))/Q^n(T(Q))$ is
$\prod_a \frac{(nQ(a))!}{(nQ'(a))!}Q(a)^{n(Q'(a) - Q(a))}$. Using $\frac{m!}{k!} \le m^{m - k}$, each factor is at most
$(nQ(a))^{n(Q(a) - Q'(a))}Q(a)^{n(Q'(a) - Q(a))} = n^{n(Q(a) - Q'(a))}$, and the product is $n^0 = 1$. So $T(Q)$ is the
most likely class. With at most $(n + 1)^m$ classes, $1 \le (n + 1)^mQ^n(T(Q)) = (n + 1)^m\lvert T(Q)\rvert e^{-nH(Q)}$.

</details>

<details><summary>LD.12</summary>

$\mathrm{KL}(Q\,\|\,P) - \mathrm{KL}(Q\,\|\,P_\lambda) = \mathbb E_Q\log\frac{dP_\lambda}{dP} = \mathbb E_Q[\lambda X - \Lambda(\lambda)] = \lambda a - \Lambda(\lambda)$. Since
$\mathrm{KL}(Q\,\|\,P_\lambda) \ge 0$, $\mathrm{KL}(Q\,\|\,P) \ge \sup_\lambda(\lambda a - \Lambda(\lambda)) = I(a)$, with equality when $Q = P_{\lambda^*}$, which
has mean $a$.

</details>

<details><summary>LD.13</summary>

$\mathbb E e^{\lambda X} \ge e^{\lambda x}(1 + x)^{-3} \to \infty$ as $x \to \infty$, for any $\lambda > 0$. For the lower bound, the event
$\{X_1 > n(x + \varepsilon)\} \cap \{X_2 + \dots + X_n - (n - 1)\mu > -n\varepsilon + \mu\}$ implies $S_n - n\mu > nx$. The two events are
independent, and the second has probability $\to 1$ by the weak law. So
$P(S_n - n\mu > nx) \ge (1 - o(1))(1 + n(x + \varepsilon))^{-3}$, polynomial in $n$. Repeating the argument with any of the $n$
variables as the big one gives $\approx n\,P(X > nx)$, which is the true order. The deviation happens by one huge
value while the others behave typically, the opposite of the light-tailed picture.

</details>

<details><summary>LD.14</summary>

Trace $T = (1 - p)(1 + e^\lambda)$ and determinant $(1 - 2p)e^\lambda$, so
$e^{\Lambda(\lambda)} = \frac12\Big(T + \sqrt{T^2 - 4(1 - 2p)e^\lambda}\Big)$. At $p = \frac12$ the determinant vanishes and
$e^\Lambda = \frac{1 + e^\lambda}2$, the fair coin. With $p = 0.1$ the chain is sticky: long runs in state 1 are cheap, so deviations
of the time average are **more** likely (smaller rate). Numerically $I(0.7) = 0.082$ for $p = \frac12$ and $0.0093$ for
$p = 0.1$. The quadratic part near $\frac12$ is $(a - \frac12)^2/2\sigma^2_{\text{eff}}$, with the asymptotic variance
$\sigma^2_{\text{eff}} = \frac14\cdot\frac{1 - p}{p}$ larger than $\frac14$ for $p < \frac12$.

</details>

<details><summary>LD.15</summary>

[`sims/large_deviations.py`](../sims/large_deviations.py): relative variances 34.2, 5.15, 2.11, 3.69, 22.7 and
74,900 for $q = 0.5, 0.55, 0.6, 0.65, 0.7, 0.8$. The minimum is near the Cramér tilt $q = 0.6$, sixteen times
better than naive sampling. At $q = 0.8$ almost every sample lands deep inside the event, where the
likelihood ratio is tiny, and the rare samples near the boundary $S = 60$ carry huge weights: overshooting
the tilt is worse than not tilting at all.

</details>
