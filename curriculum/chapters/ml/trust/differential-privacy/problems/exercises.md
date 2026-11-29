# Exercises — Differential privacy

🟢 warm-up · 🟡 core · 🔴 stretch · 🟣 proof · 🔁 callback · 💻 code. Solutions at the bottom.

---

### 1 🟢 Sensitivities
Give the $\ell_1$ sensitivity under add/remove adjacency of: **(a)** the number of people over 60; **(b)** the sum of incomes clipped to $[0, 200{,}000]$; **(c)** a histogram of ages into 10 bins (each person in one bin).

### 2 🟢 How much noise?
To release the count in 1(a) with $\varepsilon = 0.1$ using Laplace noise, what is the noise scale, and its standard deviation? If the true count is 12,000, what is the typical relative error?

### 3 🟢 Randomised response with a biased coin
A respondent tells the truth with probability $p > 1/2$ and lies otherwise. For what $\varepsilon$ is this $\varepsilon$-DP? What $p$ gives $\varepsilon = 1$?

### 4 🟡 Histogram for free
Show that releasing all 10 bins of 1(c), each with independent $\mathrm{Lap}(1/\varepsilon)$ noise, is $\varepsilon$-DP, not $10\varepsilon$-DP. (Under replace-one adjacency, what changes?)

### 5 🟡 Exact Gaussian
Using the exact formula, check that $\sigma = 1$, $\Delta = 1$ satisfies $(\varepsilon, \delta)$-DP with $\varepsilon = 3$ and $\delta \approx 0.0016$. What $\delta$ does $\varepsilon = 1$ give?

### 6 🟡 Composition budget
You have a total budget of $\varepsilon = 1$, $\delta = 10^{-5}$ and want to answer 400 counting queries with Gaussian noise. Using exact Gaussian composition, what $\sigma$ must each query use? (The largest $\mu$ that gives $(1, 10^{-5})$ is about 0.268.)

### 7 🟡 Privacy and hypothesis tests
Show that if $M$ is $(\varepsilon, \delta)$-DP, any test that tries to decide whether the data are $D$ or $D'$ from $M$'s output has $\text{TPR} \le e^\varepsilon\,\text{FPR} + \delta$. What does this say about membership inference when $\varepsilon = 0.5$ and $\delta = 0$?

### 8 🟣 Laplace mechanism
Prove that the Laplace mechanism with scale $\Delta_1f/\varepsilon$ is $\varepsilon$-DP.

### 9 🟣 Group privacy
Prove that an $\varepsilon$-DP mechanism protects groups of size $k$ at level $k\varepsilon$. Does the same argument work for $(\varepsilon, \delta)$-DP? What is the $\delta$ for a group?

### 10 🟣 Gaussian privacy loss
Show that for $f(D) = 0$, $f(D') = \Delta$ and noise $\mathcal N(0, \sigma^2)$, the privacy loss is $L = (\Delta^2 - 2\Delta Z)/2\sigma^2$, and that its distribution under $D$ is $\mathcal N(\mu^2/2, \mu^2)$ with $\mu = \Delta/\sigma$.

### 11 🔴 DP implies stability
Let $A$ be an $\varepsilon$-DP learner and $\ell \in [0, 1]$. Show that the expected generalisation gap $\mathbb E[R(A(S)) - \hat R_S(A(S))]$ is at most $e^\varepsilon - 1$. (Hint: compare the loss on $z_i$ of $A(S)$ and of $A(S^{(i)})$, where $z_i$ is replaced by a fresh sample.)

### 12 🔴 Why clipping biases DP-SGD
Give a one-dimensional example where clipping per-example gradients to norm $C$ moves the zero of the average gradient, so that even noiseless clipped gradient descent converges to the wrong point.

### 13 🔁 Concentration in advanced composition
The privacy losses $L_1, \dots, L_k$ of $k$ $\varepsilon$-DP steps each lie in $[-\varepsilon, \varepsilon]$ with mean at most $\varepsilon(e^\varepsilon - 1)$. Use [Hoeffding–Azuma](/math/probability/concentration/) to show $P(\sum L_j > k\varepsilon(e^\varepsilon - 1) + \varepsilon\sqrt{2k\ln(1/\delta')}) \le \delta'$.

### 14 💻 Membership inference
Train the code's logistic regression with and without DP. For each training and held-out example, compute its loss; use "loss below threshold $\tau$" as a membership test and plot its ROC. Check that the DP model's ROC lies below $\text{TPR} = e^\varepsilon\,\text{FPR} + \delta$.

---

## Solutions

<details><summary>1</summary>

**(a)** 1. **(b)** 200,000. **(c)** 1: adding or removing a person changes one bin by 1.
</details>

<details><summary>2</summary>

Scale $b = 1/0.1 = 10$, standard deviation $10\sqrt2 \approx 14.1$. Relative error about $14/12000 \approx 0.1\%$.
</details>

<details><summary>3</summary>

The worst likelihood ratio is $p/(1 - p)$, so $\varepsilon = \ln\frac{p}{1-p}$. For $\varepsilon = 1$: $p = e/(1 + e) \approx 0.731$.
</details>

<details><summary>4</summary>

The histogram is one query $f(D) \in \mathbb R^{10}$, and under add/remove one person changes exactly one coordinate by 1, so $\Delta_1 = 1$. The Laplace mechanism with scale $1/\varepsilon$ is $\varepsilon$-DP. Under replace-one, a person can move from one bin to another, changing two coordinates by 1: $\Delta_1 = 2$, so the scale must be $2/\varepsilon$.
</details>

<details><summary>5</summary>

$\mu = 1$: $\delta(3) = \Phi(0.5 - 3) - e^3\Phi(-0.5 - 3) = \Phi(-2.5) - 20.09\,\Phi(-3.5) = 0.00621 - 20.09 \times 0.000233 = 0.00621 - 0.00468 \approx 0.0015$. For $\varepsilon = 1$: $\Phi(-0.5) - e\,\Phi(-1.5) = 0.3085 - 2.718 \times 0.0668 = 0.3085 - 0.1816 = 0.127$: a single query with $\sigma = 1$ is weakly private.
</details>

<details><summary>6</summary>

400 queries compose to $\mu_{\text{total}} = \sqrt{400}/\sigma = 20/\sigma$. We need $\mu_{\text{total}} \le 0.268$, so $\sigma \ge 20/0.268 \approx 74.6$. Each count carries noise with standard deviation about 75.
</details>

<details><summary>7</summary>

A test is a set $S$ of outputs on which it says "$D$". TPR $= P(M(D) \in S) \le e^\varepsilon P(M(D') \in S) + \delta = e^\varepsilon\,\text{FPR} + \delta$. With $\varepsilon = 0.5$, $\delta = 0$: at FPR 1%, TPR is at most 1.65%, so membership inference is barely better than guessing.
</details>

<details><summary>8</summary>

See the text: the ratio of densities at any $\mathbf z$ is $\exp\bigl(\sum_i(|z_i - f(D')_i| - |z_i - f(D)_i|)/b\bigr) \le \exp(\|f(D) - f(D')\|_1/b) \le e^\varepsilon$ by the reverse triangle inequality. Integrate over $S$.
</details>

<details><summary>9</summary>

Chain $D_0 \simeq D_1 \simeq \dots \simeq D_k$: $P(M(D_0) \in S) \le e^\varepsilon P(M(D_1) \in S) \le \dots \le e^{k\varepsilon}P(M(D_k) \in S)$. With $\delta$: $P_0 \le e^\varepsilon P_1 + \delta \le e^\varepsilon(e^\varepsilon P_2 + \delta) + \delta \le \dots$, giving $\delta_{\text{group}} = \delta\sum_{j=0}^{k-1}e^{j\varepsilon} = \delta\frac{e^{k\varepsilon} - 1}{e^\varepsilon - 1}$, which grows exponentially in $k$.
</details>

<details><summary>10</summary>

$\ln\frac{p_D(z)}{p_{D'}(z)} = \frac{-(z^2) + (z - \Delta)^2}{2\sigma^2} = \frac{\Delta^2 - 2\Delta z}{2\sigma^2}$. Under $D$, $z = Z \sim \mathcal N(0, \sigma^2)$, so $L$ is Gaussian with mean $\Delta^2/2\sigma^2 = \mu^2/2$ and variance $(2\Delta/2\sigma^2)^2\sigma^2 = \Delta^2/\sigma^2 = \mu^2$.
</details>

<details><summary>11</summary>

Let $S^{(i)}$ replace $z_i$ by an independent $z'$. By symmetry, $\mathbb E[R(A(S))] = \mathbb E[\ell(A(S^{(i)}), z_i)]$ (the model trained without $z_i$, evaluated on it), while $\mathbb E[\hat R_S(A(S))] = \frac1n\sum_i\mathbb E[\ell(A(S), z_i)]$. Since $S$ and $S^{(i)}$ are neighbours and $\ell \in [0, 1]$, $\mathbb E[\ell(A(S^{(i)}), z)] \le e^\varepsilon\,\mathbb E[\ell(A(S), z)]$ (DP applied to the expectation of a bounded function). So the gap is at most $(e^\varepsilon - 1)\mathbb E[\hat R_S] \le e^\varepsilon - 1$.
</details>

<details><summary>12</summary>

Minimise $\frac12\sum_i(\theta - x_i)^2$ with data $\{0, 0, 0, 10\}$: the optimum is the mean, 2.5. Per-example gradients are $\theta - x_i$. Clipped at $C = 1$, at $\theta = 2.5$ they are $1, 1, 1, -1$, summing to 2, not 0. The clipped gradient sum is zero where $3\,\mathrm{clip}(\theta) + \mathrm{clip}(\theta - 10) = 0$; for $0 < \theta < 1$ this is $3\theta - 1 = 0$, so $\theta = 1/3$. Clipping pulls the answer towards the majority, like a robust (median-like) estimator.
</details>

<details><summary>13</summary>

$M_t = \sum_{j\le t}(L_j - \mathbb E[L_j \mid \mathcal F_{j-1}])$ is a martingale with increments in an interval of length $2\varepsilon$, so Azuma gives $P(M_k > t) \le \exp(-2t^2/(k(2\varepsilon)^2)) = \exp(-t^2/(2k\varepsilon^2))$. Set it to $\delta'$: $t = \varepsilon\sqrt{2k\ln(1/\delta')}$. Adding the bound on the means gives the claim.
</details>

<details><summary>14</summary>

The non-private model's ROC bows above the diagonal when it overfits (with $n = 1000$ and $d = 20$ the effect is small but visible at low FPR). The DP model's curve stays under the line $e^\varepsilon\,\text{FPR} + \delta$; at $\varepsilon = 0.73$ that line has slope about 2, so at FPR 1% the attack's TPR must be under about 2%.
</details>
