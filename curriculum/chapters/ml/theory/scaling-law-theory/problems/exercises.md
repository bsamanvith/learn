# Exercises — Why scaling laws?

🟢 warm-up · 🟡 core · 🔴 stretch · 🟣 proof · 🔁 callback · 💻 code. Solutions at the bottom.

---

### 1 🟢 Ten times bigger
Kaplan et al. found $L(N) \approx (N_c/N)^{0.076}$. By what factor does the loss fall when the model is made 10 times bigger? How many times bigger must it be to halve the loss?

### 2 🟢 Chinchilla's budget
Chinchilla has 70B parameters and was trained on 1.4T tokens. Estimate its training compute, and its tokens per parameter.

### 3 🟢 Repeated data
With $R^\star = 15.4$, how much fresh data are 8 epochs over $U$ unique tokens worth? And 10 epochs?

### 4 🟢 Reading exponents
Eigenvalues of a kernel on some dataset decay like $k^{-1.3}$. What model-limited scaling exponent does the spectral model predict? If the target puts all its weight on the top 50 directions instead, what happens to the scaling law?

### 5 🟡 Tail sums numerically
For $a = 0.5$ and $N = 100$, evaluate the lower and upper bounds $(N+1)^{-a}/a$ and $N^{-a}/a$ on $\sum_{k>N}k^{-1.5}$. How close are they?

### 6 🟡 Doubling data in the quantisation model
With Zipf exponent $a = 1$, by what factor does the data-limited excess loss shrink when the data doubles? And when the model size doubles?

### 7 🟡 How fast does the optimum improve?
Show that at the compute-optimal split the reducible loss $AN^{\star-\alpha} + BD^{\star-\beta}$ falls like $C^{-\alpha\beta/(\alpha+\beta)}$. Evaluate the exponent for $\alpha = 0.34$, $\beta = 0.28$.

### 8 🟣 The tail-sum bounds
Prove that for $a > 0$ and integer $N \ge 1$, $(N+1)^{-a}/a \le \sum_{k>N}k^{-(1+a)} \le N^{-a}/a$.

### 9 🟣 Compute-optimal allocation
Minimise $f(N) = AN^{-\alpha} + B(K/N)^{-\beta}$ over $N > 0$. Find $N^\star$ in closed form, show it is a minimum, and show the two terms are in ratio $\beta : \alpha$ there.

### 10 🔁 Why D samples resolve about D directions
Using what you know about sample covariance matrices, explain why the minimum-norm least-squares fit from $D$ samples in $d \gg D$ dimensions cannot estimate the coefficients of more than $D$ directions, and why with a decaying spectrum those are roughly the top $D$.

### 11 🔴 Exponents from intrinsic dimension
Sharma and Kaplan argue that a model with $N$ parameters splits a $d$-dimensional data manifold into pieces of size $N^{-1/d}$, and that with a piecewise-linear fit the squared error per piece scales like (size)$^4$. Derive the exponent in $N$. What intrinsic dimension does Kaplan's $\alpha_N \approx 0.076$ suggest?

### 12 💻 A steeper spectrum
Rerun experiment 1 of the code with $a = 1$. Do both fitted exponents move to about $-1$? Which needs a longer spectrum to be accurate, and why?

### 13 💻 The refitted Chinchilla law
Besiroglu et al. (2024) refitted Hoffmann et al.'s data and report $E = 1.82$, $A = 482.01$, $B = 2085.43$, $\alpha = 0.3478$, $\beta = 0.3658$. Rerun experiment 3 with these constants. What tokens-per-parameter ratio do you get at $10^{21}$, $10^{23}$ and $10^{25}$ FLOPs?

### 14 🟡 Running out of text
Using the playground's law with $U = 10^{12}$ unique tokens, compare the best model at $C = 10^{26}$ FLOPs with fresh and with repeated data. How many epochs does the repeated run use, and why does it pick a larger model?

---

## Solutions

<details><summary>1</summary>

Ten times bigger multiplies the loss by $10^{-0.076} \approx 0.84$, a 16% drop. Halving needs $k^{-0.076} = \frac12$, so $k = 2^{1/0.076} = 2^{13.2} \approx 9000$: about four orders of magnitude.
</details>

<details><summary>2</summary>

$C \approx 6ND = 6 \times 7\times10^{10} \times 1.4\times10^{12} \approx 5.9\times10^{23}$ FLOPs, and $1.4\text{T}/70\text{B} = 20$ tokens per parameter.
</details>

<details><summary>3</summary>

8 epochs means $R = 7$: $D' = U(1 + 15.4(1 - e^{-7/15.4})) \approx 6.63\,U$, 83% of the tokens seen. 10 epochs, $R = 9$: $D' \approx 7.82\,U$, 78%.
</details>

<details><summary>4</summary>

$1 + a = 1.3$, so $a = 0.3$ and $L(N) \propto N^{-0.3}$. If the target lives only on the top 50 directions, the loss is exactly zero once $N \ge 50$: no power law, just a cliff. The spectral argument needs the target to have comparable weight on every direction (or weights that themselves decay as a power, which changes the exponent).
</details>

<details><summary>5</summary>

$101^{-0.5}/0.5 = 0.19901$ and $100^{-0.5}/0.5 = 0.2$; the true sum is 0.19887 (it sits just below the lower bound because the sum here is truncated at $10^7$ terms, which removes about $2\times10^{-4}$). The bounds differ by under 0.5%: a factor $(1 + 1/N)^{-a}$.
</details>

<details><summary>6</summary>

Data: exponent $a/(a+1) = \frac12$, so the loss is multiplied by $2^{-1/2} \approx 0.71$. Model: exponent $a = 1$, so it halves.
</details>

<details><summary>7</summary>

At the optimum, $AN^{\star-\alpha} = \frac{\beta}{\alpha}BD^{\star-\beta}$ and both terms are proportional to $N^{\star-\alpha} \propto C^{-\alpha\beta/(\alpha+\beta)}$ (equivalently $D^{\star-\beta} \propto C^{-\alpha\beta/(\alpha+\beta)}$). With $\alpha = 0.34$, $\beta = 0.28$ the exponent is $0.0952/0.62 \approx 0.154$.
</details>

<details><summary>8</summary>

$g(x) = x^{-(1+a)}$ is decreasing, so for each $k$, $\int_k^{k+1}g \le g(k) \le \int_{k-1}^k g$. Summing over $k \ge N+1$: $\int_{N+1}^\infty g \le \sum_{k>N}g(k) \le \int_N^\infty g$. The integrals are $(N+1)^{-a}/a$ and $N^{-a}/a$, both finite because $a > 0$.
</details>

<details><summary>9</summary>

$f(N) = AN^{-\alpha} + BK^{-\beta}N^{\beta}$, so $f'(N) = -\alpha AN^{-\alpha-1} + \beta BK^{-\beta}N^{\beta-1}$. Setting it to zero: $\alpha AN^{-\alpha} = \beta BK^{-\beta}N^{\beta}$, i.e. $N^{\alpha+\beta} = \frac{\alpha A}{\beta B}K^\beta$ and $N^\star = (\alpha A/\beta B)^{1/(\alpha+\beta)}K^{\beta/(\alpha+\beta)}$. With $D = K/N$ the equation reads $\alpha AN^{-\alpha} = \beta BD^{-\beta}$, so the terms are in ratio $AN^{-\alpha} : BD^{-\beta} = \beta : \alpha$. It is a minimum because $f \to \infty$ as $N \to 0$ and as $N \to \infty$, and $f'$ changes sign once ($N^{\alpha+\beta}$ is increasing); also $f'' > 0$ everywhere as both terms are convex in $N$.
</details>

<details><summary>10</summary>

The fit is $\hat w = X^\top(XX^\top)^{-1}y$, which lies in the row space of the $D\times d$ data matrix $X$: a $D$-dimensional subspace. So at most $D$ coefficient combinations are estimated and the orthogonal complement is set to zero. With a decaying spectrum, the rows of $X$ are dominated by the high-variance directions; the sample covariance $X^\top X/D$ estimates the top eigenvalues well (they are separated from the bulk, as in spiked models) while the many small ones are lumped into a Marchenko–Pastur-like bulk that acts as an effective ridge. So the fit recovers roughly the top $D$ directions and leaves a tail sum, $\propto D^{-a}$.
</details>

<details><summary>11</summary>

Piece size $s = N^{-1/d}$, squared error per piece $\propto s^4 = N^{-4/d}$, so $\alpha_N = 4/d$. Then $\alpha_N \approx 0.076$ gives $d \approx 4/0.076 \approx 53$. Sharma and Kaplan estimated intrinsic dimensions of this order from the networks' activations and found rough agreement; it is an order-of-magnitude argument, not a precise prediction.
</details>

<details><summary>12</summary>

Set `a = 1.0`. The model-limited tail $\sum_{k>N}k^{-2} \approx 1/N$ gives an exponent close to $-1$. The data-limited fit also moves towards $-1$, but finite $d$ matters more: with steeper decay the missing tail beyond $d$ is small, yet the estimation noise from the many tiny directions is relatively larger at small $D$, so use larger $D$ values or more repeats for a clean slope. The model-limited calculation is exact once the long spectrum is used; a short spectrum would bias it, as the chapter's code comments note.
</details>

<details><summary>13</summary>

The ratio is about 22 at $10^{21}$, 19 at $10^{23}$ and 17 at $10^{25}$ FLOPs: close to the 20 tokens per parameter that Hoffmann et al.'s other two methods gave, unlike the published constants (50 to 122). Here $\beta > \alpha$ slightly, so $N^\star \propto C^{0.51}$ and the ratio drifts down slowly with scale.
</details>

<details><summary>14</summary>

With fresh data the best model has about $3.3\times10^{11}$ parameters on $5\times10^{13}$ tokens. With $U = 10^{12}$ the best model has about $8.3\times10^{11}$ parameters on $2\times10^{13}$ tokens, about 20 epochs. Repetition makes data less valuable per token, so the optimum shifts compute towards parameters, whose term is unaffected. The loss is slightly worse (1.816 against 1.799). Muennighoff et al. also fit a decay for excess parameters, which the playground leaves out.
</details>
