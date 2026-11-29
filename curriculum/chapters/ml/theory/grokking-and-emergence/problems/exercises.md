# Exercises — Grokking, emergence and phase transitions in training

🟢 warm-up · 🟡 core · 🔴 stretch · 🟣 proof · 🔁 callback · 💻 code. Solutions at the bottom.

---

### 1 🟢 Exact match
Per-token accuracy is 0.95 and tokens are independent. What is exact match on a 5-token answer, and on a 20-token answer?

### 2 🟢 The Fourier sum
Show that $\sum_{f=0}^{p-1}\cos(2\pi fk/p)$ equals $p$ if $k \equiv 0 \pmod p$ and $0$ otherwise.

### 3 🟢 Parameter counts
A regular model has 1000 parameters. What is its learning coefficient, and what is the $\lambda\log n$ penalty at $n = 10^4$? Why can a neural network with 1000 parameters have a much smaller penalty?

### 4 🟡 Learning coefficients by volume
Find $\lambda$ for (a) $K = w_1^2 + w_2^4$ and (b) $K = w_1^2w_2^4$, on $[-1, 1]^2$ with a uniform prior.

### 5 🟡 When does the posterior switch?
Region α has $\lambda^\alpha = 2$, region β has $\lambda^\beta = 10$, and $L^\alpha - L^\beta = 0.01$ nats per example. Ignoring the $\log\log n$ terms, at what $n$ does the posterior move from α to β?

### 6 🟡 Why weight decay picks the circuit
A memorising solution fits $n$ training examples with squared weight norm $c_1 n$; a generalising one with $c_2$, independent of $n$. Both reach zero training loss. Which one minimises training loss plus $\frac{\gamma}{2}\|w\|^2$ for large $n$? Why does this predict that grokking needs more training data to happen at all, and why it happens faster with more data?

### 7 🟣 One-dimensional coefficients
Show that $\int_{-1}^1 e^{-nw^{2k}}\,dw \sim 2\Gamma\bigl(1 + \frac{1}{2k}\bigr)n^{-1/(2k)}$, so $\lambda = 1/(2k)$.

### 8 🟣 The singular example
Show that the area of $\{|w_1w_2| < s\}$ in $[-1, 1]^2$ is $4s(1 + \ln(1/s))$ for $0 < s \le 1$, and deduce $\lambda = 1/2$, $m = 2$ for $K = (w_1w_2)^2$.

### 9 🟡 Log-probability is smooth
With $q(N) = 1 - aN^{-b}$, show that $\log P(\text{whole answer right}) = L\log q(N) \approx -LaN^{-b}$ for large $N$: a power law in $N$ for every $L$.

### 10 🔁 Smooth loss, sharp ability
Scaling laws say the loss falls smoothly, $\mathcal L(N) = E + AN^{-\alpha}$. Explain why a smooth loss is compatible with a sudden-looking exact-match curve, and what extra information would let you forecast the exact-match curve from the loss.

### 11 🔴 The constant in front
Show that $Z(n) = \int_{[-1,1]^2}e^{-n(w_1w_2)^2}dw \approx \sqrt\pi\,n^{-1/2}\ln n$ to leading order, by integrating over $w_2$ first. Compare with the numerical value $0.0280$ at $n = 10^6$.

### 12 💻 How much data does grokking need?
Rerun the grokking experiment with weight decay 0.1 and training fractions 0.25 and 0.5. What happens?

### 13 💻 Estimate λ numerically
Extend experiment 4 to $K = (w_1^2 + w_2^2)^2$ and to $K = (w_1w_2)^2 + w_3^2$. Predict $\lambda$ and $m$ first.

### 14 🟡 Artefact or mechanism?
A lab reports that an ability appears abruptly between its 7B and 13B models. List three checks that would tell a metric artefact from a real change of mechanism.

---

## Solutions

<details><summary>1</summary>

$0.95^5 = 0.774$ and $0.95^{20} = 0.358$. The same per-token skill gives very different exact-match scores depending on the answer's length.
</details>

<details><summary>2</summary>

If $k \equiv 0$, every term is $\cos(2\pi fk/p) = 1$, total $p$. Otherwise $z = e^{2\pi ik/p} \ne 1$ is a $p$-th root of unity and $\sum_{f=0}^{p-1}z^f = (z^p - 1)/(z - 1) = 0$; the cosine sum is its real part.
</details>

<details><summary>3</summary>

$\lambda = d/2 = 500$, and $500\ln(10^4) \approx 4605$ nats. For a network many parameter settings compute the same function (rescalings, permutations, dead units), the set of near-optimal weights is large and degenerate, and $\lambda$ can be far below $d/2$.
</details>

<details><summary>4</summary>

(a) $\{w_1^2 + w_2^4 < \varepsilon\}$ has width about $\varepsilon^{1/2}$ in $w_1$ and $\varepsilon^{1/4}$ in $w_2$, so $V \propto \varepsilon^{3/4}$ and $\lambda = 3/4$ (regular in $w_1$, quartic in $w_2$: $\frac12 + \frac14$).

(b) $K = w_1^2w_2^4$ is a normal crossing with exponents $k = (1, 2)$ and a flat prior ($h = 0$), so $\lambda = \min\bigl(\frac{1}{2}, \frac{1}{4}\bigr) = \frac14$, with $m = 1$ because the minimum is attained once.
</details>

<details><summary>5</summary>

The switch happens when $0.01\,n > 8\ln n$. The smallest such $n$ is about $7.1\times10^3$ ($0.01 \cdot 7094 = 70.94$ against $8\ln 7094 = 70.93$). Before that the simpler region holds the posterior despite fitting worse.
</details>

<details><summary>6</summary>

The objectives are $\frac\gamma2c_1n$ against $\frac\gamma2c_2$, so for $n > c_2/c_1$ the generalising solution has lower regularised loss. Below that crossover memorising is cheaper and weight decay pushes towards it: no grokking. Above it, the gap $\frac\gamma2(c_1n - c_2)$, and so the pressure towards the generalising circuit, grows with $n$: more data means faster grokking. Exercise 12 shows both effects.
</details>

<details><summary>7</summary>

By symmetry it is $2\int_0^1e^{-nw^{2k}}dw$. Substitute $u = nw^{2k}$, $w = (u/n)^{1/(2k)}$, $dw = \frac{1}{2k}n^{-1/(2k)}u^{1/(2k)-1}du$: the integral is $2\cdot\frac{1}{2k}n^{-1/(2k)}\int_0^n e^{-u}u^{1/(2k)-1}du \to 2\cdot\frac{1}{2k}\Gamma\bigl(\frac{1}{2k}\bigr)n^{-1/(2k)} = 2\Gamma\bigl(1 + \frac{1}{2k}\bigr)n^{-1/(2k)}$. At $k = 2$, $n = 10^4$ this is $0.1813$, matching a numerical integral to four digits.
</details>

<details><summary>8</summary>

By symmetry, take four copies of the region in $[0,1]^2$. There, $\{xy < s\}$ is everything with $x \le s$ (area $s$), plus for $x > s$ the strip $y < s/x$ (area $\int_s^1 s/x\,dx = s\ln(1/s)$). Total $4s(1 + \ln(1/s))$. With $K = (w_1w_2)^2 < \varepsilon$ iff $|w_1w_2| < \sqrt\varepsilon$, $V(\varepsilon) = \frac14\cdot 4\sqrt\varepsilon(1 + \frac12\ln(1/\varepsilon))$ (dividing by the prior's normalisation $4$), which is $\sim\frac12\varepsilon^{1/2}\ln(1/\varepsilon)$: $\lambda = 1/2$, $m = 2$.
</details>

<details><summary>9</summary>

$\log q = \log(1 - aN^{-b}) = -aN^{-b} + O(N^{-2b})$, so $L\log q \approx -LaN^{-b}$, a power law in $N$ whose prefactor is proportional to $L$. On a log-log plot of $-\log P$ against $N$ it is a straight line of slope $-b$ for every answer length, with no threshold.
</details>

<details><summary>10</summary>

A smooth loss means a smooth per-token quality, but exact match is a steep, thresholded function of it (exercise 1), so it can look abrupt. To forecast it from the loss you need the map from loss to per-token accuracy on that task and the dependence between tokens; with those, exact match is a known non-linear function of a smooth curve. In practice people fit the per-example log-probability of the right answer, which follows a power law (exercise 9), and transform.
</details>

<details><summary>11</summary>

$\int_{-1}^1e^{-nw_1^2w_2^2}dw_2 \approx \sqrt{\pi/n}/|w_1|$ when $|w_1|\sqrt n \gg 1$ (a full Gaussian integral), and $\approx 2$ when $|w_1| \lesssim 1/\sqrt n$. So $Z \approx 2\int_{1/\sqrt n}^1\frac{\sqrt\pi}{\sqrt n\,w_1}dw_1 + O(n^{-1/2}) = \frac{2\sqrt\pi}{\sqrt n}\ln\sqrt n + O(n^{-1/2}) = \sqrt\pi\,n^{-1/2}\ln n + O(n^{-1/2})$. At $n = 10^6$ the leading term is $0.0245$; the numerical value $0.0280$ differs by an $O(n^{-1/2})$ term, which is why the measured log-slope converges slowly.
</details>

<details><summary>12</summary>

With 25% of the table the network fits the training set by step 1000, but held-out accuracy is still $0.013$ (chance is $1/47 = 0.021$) at step 16 000: no grokking. With 50% it fits by step 1250 and passes 90% held-out by step 1750. As exercise 6 predicts, below some data fraction memorising stays cheaper, and above it generalisation comes quickly.
</details>

<details><summary>13</summary>

$(w_1^2 + w_2^2)^2 < \varepsilon$ is a disc of radius $\varepsilon^{1/4}$, area $\propto\varepsilon^{1/2}$: $\lambda = 1/2$, $m = 1$, half the regular value of 1. $(w_1w_2)^2 + w_3^2$: the coefficients add for independent coordinates, $\lambda = \frac12 + \frac12 = 1$, and the multiplicity 2 of the first part carries over, so $Z \sim c\,n^{-1}\ln n$. The fitted slopes approach $-0.5$ and $-1$ only after correcting for the $\log n$ factor, as in the chapter.
</details>

<details><summary>14</summary>

(1) Rescore with continuous metrics (per-token accuracy, log-probability of the reference, partial credit) and with more intermediate model sizes; if the curve becomes smooth, the jump was the metric. (2) Look inside the models: does a new circuit, such as an induction head, appear between 7B and 13B, and does ablating it remove the ability? (3) Look at training checkpoints of one model: a real change of mechanism often shows as a bump or plateau in the loss, or a change in a progress measure, at a specific point in training.
</details>
