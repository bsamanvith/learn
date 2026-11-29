# Exercises — Why does deep learning generalise?

🟢 warm-up · 🟡 core · 🔴 stretch · 🟣 proof · 🔁 callback · 💻 code. Solutions at the bottom.

---

### 1 🟢 An Occam bound in numbers
A classifier trained on $n = 10\,000$ examples can be described in 2000 bits and has training error 2%. What does the Occam bound give for its test error at $\delta = 0.05$?

### 2 🟢 Effective ranks of a flat tail
The covariance has $k$ eigenvalues equal to 1 and then $m$ eigenvalues all equal to $\varepsilon$. Compute $r_k(\Sigma)$ and $R_k(\Sigma)$.

### 3 🟢 Using the variance formula
With $n = 100$, $\sigma^2 = 0.25$, 5 signal directions and a flat tail of $p - 5$ directions, evaluate $\sigma^2(k/n + n/R_k)$ at $p = 5000$. The code measures 0.021.

### 4 🟢 How surprising is a repeat?
How many Boolean functions of 7 inputs are there? If 20 000 functions were drawn uniformly at random, roughly what is the probability that any two coincide? The code's random networks produced a function 2.5% of the time.

### 5 🟡 Short descriptions don't fit noise
With $n = 50\,000$ random labels, bound the probability that some classifier describable in at most $49\,990$ bits fits them all.

### 6 🟡 Rescaling a ReLU network
For $f(x) = a^\top\mathrm{ReLU}(Wx)$, show that $(W, a) \mapsto (\alpha W, a/\alpha)$ with $\alpha > 0$ leaves $f$ unchanged. How does the Hessian of the loss with respect to $W$ change at a minimum? What does this say about using the largest Hessian eigenvalue as a generalisation measure?

### 7 🟡 The bias of minimum-norm interpolation
For isotropic Gaussian inputs in $\mathbb R^p$ with $p > n$ and noiseless labels $y = X\theta$, the minimum-norm interpolant is $P\theta$, where $P$ projects onto the row space of $X$. Show $\mathbb E\|(I - P)\theta\|^2 = (1 - n/p)\|\theta\|^2$. Why does this make overfitting not benign when the signal is spread over all directions?

### 8 🟣 The Occam bound
Prove the Occam bound for a countable class, and show that a prefix-free code gives a valid prior.

### 9 🟣 Random labels need long descriptions
Prove that if labels are independent fair coins, the probability that some classifier with a description of at most $k$ bits fits all $n$ labels is at most $2^{k+1-n}$. Deduce that a procedure that fits random labels with probability at least $\frac12$ outputs a classifier of at least $n - 2$ bits with probability at least $\frac14$.

### 10 🔁 Why gradient descent finds the minimum-norm interpolant
Show that gradient descent on $\|X\theta - y\|^2$ started at $\theta_0 = 0$ stays in the row space of $X$, and conclude that if it converges to an interpolant, that interpolant has minimum norm.

### 11 🔴 The tail acts as a ridge
Let the features split into $k$ signal features $Z_s$ and $m$ tail features $Z_t$ with i.i.d. $\mathcal N(0, r/m)$ entries. Show that $Z_tZ_t^\top \to rI_n$ as $m \to \infty$ with $n$ fixed, and deduce that the minimum-norm interpolant's signal coefficients converge to the ridge regression estimate on $Z_s$ with penalty $r$. Use this to explain why a large tail variance makes the risk level off.

### 12 💻 Width and random labels
Rerun experiment 1 with width 32 and with width 1024. Do both fit random labels? What happens to test accuracy with true labels?

### 13 💻 Checking the formula across n
Measure the excess risk at $p = 5000$ for $n = 50$ and $n = 200$ and compare with $\sigma^2(k/n + n/R_k)$.

### 14 🟡 Tempered, not benign
With 20% of training labels flipped, the network's test accuracy fell from 0.877 to 0.691. Suppose a classifier agrees with the clean-label network everywhere except that, near each flipped training point, it copies the flipped label, as a 1-nearest-neighbour rule would. Estimate its accuracy, and say whether the network behaves more like a benign or a tempered interpolator.

---

## Solutions

<details><summary>1</summary>

$\sqrt{(2000\ln 2 + \ln 20)/20\,000} = \sqrt{(1386.3 + 3.0)/20\,000} \approx 0.264$, so test error is at most $0.02 + 0.264 \approx 0.28$ with probability 0.95. Meaningful, but loose: a description of 2000 bits is far smaller than the network's parameter count, which is the point of compression.
</details>

<details><summary>2</summary>

The tail beyond $k$ has $m$ equal eigenvalues, so $r_k = m\varepsilon/\varepsilon = m$ and $R_k = (m\varepsilon)^2/(m\varepsilon^2) = m$. A flat tail is as "spread out" as possible: both effective ranks equal its length.
</details>

<details><summary>3</summary>

$R_5 = 4995$, so $0.25\,(0.05 + 100/4995) = 0.25 \times 0.0700 \approx 0.0175$. The measurement, 0.021, is close; the remainder is the bias from the tail acting as a ridge of size about $5/100$, plus finite-sample constants.
</details>

<details><summary>4</summary>

$2^{2^7} = 2^{128} \approx 3.4\times10^{38}$. By the birthday bound, the chance of any coincidence among 20 000 draws is about $\binom{20\,000}{2}2^{-128} \approx 6\times10^{-31}$. Random networks repeat the constant functions 2.5% of the time: their prior is far from uniform, and concentrated on simple functions.
</details>

<details><summary>5</summary>

$2^{k+1-n} = 2^{49\,991-50\,000} = 2^{-9} \approx 0.002$.
</details>

<details><summary>6</summary>

$\mathrm{ReLU}(\alpha Wx) = \alpha\,\mathrm{ReLU}(Wx)$ for $\alpha > 0$, so $(a/\alpha)^\top\alpha\,\mathrm{ReLU}(Wx) = f(x)$. Let $g(W, a)$ be the training loss. Then $g(\alpha W, a/\alpha) = g(W, a)$ for all $W, a$; differentiating twice in $W$ gives $\alpha^2\,\nabla^2_Wg(\alpha W, a/\alpha) = \nabla^2_Wg(W, a)$. So the Hessian with respect to the first layer at the rescaled minimum is $\alpha^{-2}$ times the original (and the one with respect to $a$ is $\alpha^2$ times it). Choosing $\alpha$ small makes the same function sit at an arbitrarily sharp minimum. The top eigenvalue is therefore not a property of the function and can't by itself measure generalisation; useful measures must be invariant, or tied to a prior that changes with the parameterisation.
</details>

<details><summary>7</summary>

The row space of $X$ is a uniformly random $n$-dimensional subspace (rotation invariance of the Gaussian), so $\mathbb E[P] = (n/p)I$ and $\mathbb E\|(I - P)\theta\|^2 = \theta^\top(I - \mathbb E P)\theta = (1 - n/p)\|\theta\|^2$. If the signal is spread over all $p$ directions, the interpolant misses a fraction $1 - n/p$ of it, which tends to 1 as $p$ grows: the risk tends to the null risk. Benign overfitting needs the signal concentrated on a few directions that the data resolve.
</details>

<details><summary>8</summary>

For each $h$, Hoeffding gives $\Pr[L(h) - \hat L(h) > t] \le e^{-2nt^2}$ for losses in $[0, 1]$. Set $t_h = \sqrt{(\ln(1/P(h)) + \ln(1/\delta))/2n}$, so the failure probability is $\delta P(h)$. The union bound over countably many $h$ gives total failure probability at most $\delta\sum_hP(h) \le \delta$. For a prefix-free code, Kraft's inequality says $\sum_h2^{-|c(h)|} \le 1$, so $P(h) = 2^{-|c(h)|}$ is a valid (sub-)probability, which is all the proof used.
</details>

<details><summary>9</summary>

For a fixed $h$, each label agrees with $h(x_i)$ with probability $\frac12$ independently, so $\Pr[\hat L(h) = 0] = 2^{-n}$. There are $\sum_{j\le k}2^j < 2^{k+1}$ binary strings of length at most $k$, hence fewer than $2^{k+1}$ classifiers with such descriptions; the union bound gives at most $2^{k+1-n}$. Now let $A$ be the event that the procedure fits the labels and $B$ that its output has at most $n - 3$ bits. Then $\Pr[A \cap B] \le 2^{(n-3)+1-n} = \frac14$, so $\Pr[A \cap B^c] \ge \Pr[A] - \frac14 \ge \frac14$: with probability at least $\frac14$ it fits and uses at least $n - 2$ bits.
</details>

<details><summary>10</summary>

The gradient is $2X^\top(X\theta - y)$, which lies in the row space of $X$. Starting from 0, every iterate is a sum of such vectors, so stays in the row space. Every interpolant has the form $\theta^\dagger + v$ with $\theta^\dagger = X^\top(XX^\top)^{-1}y$ in the row space and $v$ in the null space; the only interpolant in the row space is $\theta^\dagger$, which has the minimum norm since $\|\theta^\dagger + v\|^2 = \|\theta^\dagger\|^2 + \|v\|^2$.
</details>

<details><summary>11</summary>

$(Z_tZ_t^\top)_{ij} = \sum_{l=1}^m Z_{il}Z_{jl}$, a sum of $m$ independent terms with mean $(r/m)\mathbb 1[i = j]$ and variance $O(r^2/m^2)$, so it converges to $r\,\mathbb 1[i = j]$ with fluctuations $O(r/\sqrt m)$. The minimum-norm interpolant is $\hat\theta = Z^\top(Z_sZ_s^\top + Z_tZ_t^\top)^{-1}y$, so its signal part is $\hat\theta_s = Z_s^\top(Z_sZ_s^\top + rI)^{-1}y = (Z_s^\top Z_s + rI)^{-1}Z_s^\top y$ in the limit: ridge regression on the signal features with penalty $r$. The tail coefficients absorb the residual but contribute $\frac rm\|\hat\theta_t\|^2 \to 0$ to the risk. A small $r$ is a mild ridge (benign); a large $r$ shrinks the signal estimate and adds bias that doesn't vanish as $p$ grows, so the risk levels off, as with tail variance 50 in the code.
</details>

<details><summary>12</summary>

Both fit random labels: width 32 reaches 100% training accuracy at step 54, width 1024 at step 33, with test accuracy 0.51 and 0.54, chance either way. With true labels, test accuracy is 0.849 at width 32, 0.877 at width 256 and 0.906 at width 1024: the widest network, with the most capacity to memorise, generalises best, which is the puzzle in one line.
</details>

<details><summary>13</summary>

The code gives 0.036 at $n = 50$ against the formula's 0.028, and 0.019 at $n = 200$ against 0.016. The formula captures the trend in $n$ (the $k/n$ term dominates and falls) up to constants, as a bound "of order" should.
</details>

<details><summary>14</summary>

Roughly 20% of test points near a flipped training point get the wrong label where the clean network was right, and a few where it was wrong get fixed: accuracy $\approx 0.877 \times 0.8 + 0.123 \times 0.2 \approx 0.726$. The network's 0.691 is in the same range: it behaves like a tempered interpolator, which pays a cost proportional to the noise rate, not like a benign one, which would keep 0.877.
</details>
