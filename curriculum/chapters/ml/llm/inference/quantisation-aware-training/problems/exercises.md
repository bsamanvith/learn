# Exercises: quantisation-aware training

Tiers: 🟢 warm-up · 🟡 core · 🔴 stretch · 🟣 proof · 🔁 callback · 💻 code. The quantiser is $\hat w = s\cdot\mathrm{clip}(\lfloor w/s\rceil, q_n, q_p)$; for $b$-bit signed integers $q_n = -2^{b-1}$ and $q_p = 2^{b-1} - 1$. The straight-through estimator (STE) sets $\partial\lfloor v\rceil/\partial v := 1$.

### QT.1 🟢 Fake quantisation by hand
With $s = 0.25$ and 3-bit codes, fake-quantise $\mathbf w = (0.37, -0.81, 1.6, 0.05)$. Which of the four latent weights receive gradient under the STE?

### QT.2 🟡 One weight, followed for longer
Grid step $\Delta = 0.25$, target $t = 0.6$, loss $(\hat w - t)^2$, learning rate $\eta = 0.1$, start at $w = 0$. Compute the first five STE steps. In the long run, what fraction of steps does $\hat w$ spend at 0.75?

### QT.3 🟣 How long at each level
In the setting of Proposition 1, let $g$ and $g + \Delta$ be the grid points around $t$. Show that the fraction of steps with $\hat w = g + \Delta$ tends to $(t - g)/\Delta$. Check your answer to QT.2.

### QT.4 🟣 LSQ on the rounding error
Take the loss $L = \sum_i(\hat w_i - w_i)^2$ and the LSQ derivative of $\hat w$ with respect to $s$. Show that every weight inside the clipping range contributes a gradient $\ge 0$ (pushing $s$ down under gradient descent), and every clipped weight a gradient $\lt 0$ (pushing $s$ up). Explain why the stationary point is the clipping trade-off from the number-formats chapter.

### QT.5 🟡 Why LSQ scales the gradient
A $4096\times4096$ weight matrix shares one step size at 4 bits. Compute LSQ's gradient scale $1/\sqrt{Nq_p}$. Without it, roughly how large would the step size's gradient be compared with one weight's, and what would go wrong?

### QT.6 🟣 Promoting partial sums
Prove the recursive-summation bound $(K - 1)u\sum|x_i| + O(u^2)$, then Proposition 2. Evaluate the worst-case relative bounds for $u = 2^{-14}$, $K = 4096$, with and without promotion every $m = 128$.

### QT.7 🟡 Rounding versus truncation
The code's 14-bit accumulator has mean relative error $9\times10^{-4}$ at $K = 4096$ when it rounds to nearest and $8.6\times10^{-2}$ when it truncates. Explain the gap: how should each error grow with $K$? Why does promotion help truncation less (0.29% remains)?

### QT.8 🟢 Tiles and blocks
For a layer with $4096\times4096$ weights and a batch of 4,096 tokens, count the FP8 scales DeepSeek-V3's scheme needs for the weights and for the input activations. With FP32 scales, what is the overhead in bits per element of each?

### QT.9 🟣 How sparse is a ternary layer?
Prove Proposition 3. Then redo it for Laplace-distributed weights, density $\frac1{2b}e^{-|w|/b}$. Which distribution gives the sparser ternary layer?

### QT.10 🟢 A ternary model's footprint
A model has 2 billion weights. Compare its weight memory in BF16, in 4 bits with a 16-bit scale per 32 weights, and in ternary packed five to a byte. Why does the packed format cost 1.6 bits and not 1.58?

### QT.11 🔴 The STE and stochastic rounding
Stochastic rounding sends $v$ to $\lfloor v\rfloor + 1$ with probability $v - \lfloor v\rfloor$ and to $\lfloor v\rfloor$ otherwise. Show that $\mathbb E[\mathrm{SR}(v)] = v$. Deduce that the STE is the exact derivative of the *expected* stochastically rounded weight. Does that make the STE an unbiased estimate of the gradient of the expected loss? (Hint: is the loss linear in $\hat w$?)

### QT.12 💻 Freezing oscillations
Extend the chapter's code: during the QAT fine-tune at 3 bits, track for each weight how often its code changed over the last 100 steps. Freeze weights that flip more than 10 times (Nagel et al., 2022) for the last 500 steps. Compare the final test error with and without freezing, and with a learning rate decayed to zero instead.

## Solutions

<details><summary>QT.1</summary>

Three-bit codes run from $-4$ to $3$. $w/s = (1.48, -3.24, 6.4, 0.2)$ rounds to $(1, -3, 6, 0)$, and clipping turns 6 into 3, so $\hat{\mathbf w} = (0.25, -0.75, 0.75, 0)$. The STE passes gradient to the first, second and fourth weights; the third is clipped ($w/s \ge q_p$), so it gets none.
</details>

<details><summary>QT.2</summary>

Each update is $w \leftarrow w - 0.2(\hat w - 0.6)$.

- Step 0: $w = 0$, $\hat w = 0$, so $w$ becomes $0.12$.
- Step 1: $\hat w = 0$ again ($0.12/0.25 = 0.48$ rounds to 0), so $w = 0.24$.
- Step 2: $\hat w = 0.25$, so $w = 0.31$.
- Step 3: $\hat w = 0.25$, so $w = 0.38$.
- Step 4: $\hat w = 0.5$, so $w = 0.40$, and it keeps rising by 0.02 a step until it passes the boundary 0.625.

After that $\hat w$ alternates between 0.5 and 0.75. The fraction at 0.75 tends to $0.4$ (the code agrees: over steps 100 to 400 it is 0.40 and the average of $\hat w$ is 0.600).
</details>

<details><summary>QT.3</summary>

By Proposition 1 the running average of $\hat w$ tends to $t$, and eventually every $\hat w_i$ is $g$ or $g + \Delta$. If a fraction $p$ of steps is at $g + \Delta$, the average is $g + p\Delta$, so $g + p\Delta = t$ and $p = (t - g)/\Delta$. For QT.2, $(0.6 - 0.5)/0.25 = 0.4$.
</details>

<details><summary>QT.4</summary>

$\partial L/\partial s = \sum_i 2(\hat w_i - w_i)\,\partial\hat w_i/\partial s$. Write $v_i = w_i/s$.

**Inside the range:** $\hat w_i - w_i = s(\lfloor v_i\rceil - v_i)$ and $\partial\hat w_i/\partial s = \lfloor v_i\rceil - v_i$, so the term is $2s(\lfloor v_i\rceil - v_i)^2 \ge 0$.

**Clipped above:** $\hat w_i = sq_p \lt w_i$ and the derivative is $q_p \gt 0$, so the term $2(sq_p - w_i)q_p$ is negative. Below the range, $\hat w_i = sq_n \gt w_i$ and the derivative is $q_n \lt 0$, so the term is negative again.

Gradient descent therefore shrinks $s$ to cut rounding error and grows it to cut clipping error. The two forces balance exactly where the derivative of the total MSE (rounding plus clipping) is zero, which is the MSE-optimal clip of the number-formats chapter: about $2.45\sigma$ for Gaussian weights at 4 bits, and the code's LSQ run reaches $2.49\sigma$.
</details>

<details><summary>QT.5</summary>

$N = 4096^2 \approx 1.68\times10^7$ and $q_p = 7$, so the scale is $1/\sqrt{1.17\times10^8} \approx 9.2\times10^{-5}$.

The step size's gradient is a sum over all $N$ weights, each term of size comparable to one weight's gradient times $q_p$. With random signs that sum grows like $\sqrt N q_p$; with aligned signs, like $Nq_p$. The step size is also a single number of the same order as one grid step. Unscaled, a plain SGD step would move $s$ thousands of times further than a weight, relative to their sizes, and training would be unstable or need a separate learning rate. The scale brings its update into proportion with the weights' (Esser et al. derive it from the ratio of update to parameter size).
</details>

<details><summary>QT.6</summary>

Let $S_k$ be the computed partial sum, $S_k = (S_{k-1} + x_k)(1 + \delta_k)$ with $|\delta_k| \le u$. Unrolling, $S_K = \sum_i x_i\prod_{k=\max(i,2)}^{K}(1 + \delta_k)$, and each product is $1 + \theta_i$ with $|\theta_i| \le (K - 1)u + O(u^2)$, since $x_1$ and $x_2$ go through $K - 1$ additions and later terms through fewer. So the error is $\sum_i x_i\theta_i$, at most $(K - 1)u\sum|x_i| + O(u^2)$. Proposition 2 follows as in the text.

With $u = 2^{-14}$: without promotion the bound is $4095\cdot2^{-14} = 0.25$ of $\sum|x_i|$, useless; with promotion every 128 it is $127\cdot2^{-14} = 0.0078$. These are worst cases; with rounding to nearest the errors have random signs and typically grow like $\sqrt K\,u$.
</details>

<details><summary>QT.7</summary>

Rounding to nearest makes each addition's error roughly zero-mean, so the errors behave like a random walk and the total grows like $\sqrt K$ times one step's error. Truncation always drops the low bits in the same direction, so every addition loses on average about half a unit in the last place of the running total, and the losses add up linearly in $K$; as the running total grows, so does its last place, which compounds the loss.

With promotion, each block of 128 starts from zero, so its running total and hence its unit in the last place stay small. But within a block truncation is still biased, and the block errors still have the same sign, so they add rather than cancel: the relative error stops growing with $K$ (0.28% at $K = 512$, 0.29% at $K = 4096$) but stays near the size of one block's bias.
</details>

<details><summary>QT.8</summary>

Weights: $(4096/128)^2 = 1024$ scales for $1.68\times10^7$ weights, $32/16384 \approx 0.002$ bits per weight. Activations: one scale per token per 128 channels, $4096\times32 = 131{,}072$ scales for $1.68\times10^7$ values, $32/128 = 0.25$ bits per element. Activation scales are much finer because activation outliers are local to tokens and channels and change every step, whereas weights change slowly.
</details>

<details><summary>QT.9</summary>

See the text for the Gaussian case. For Laplace weights, $\mathbb E|W| = b$, so $\gamma \to b$, and a weight rounds to zero iff $|W| \lt b/2$, with probability $1 - e^{-1/2} \approx 0.393$. The Laplace layer is sparser: its mass is more concentrated near zero, relative to its mean absolute value, than a Gaussian's.
</details>

<details><summary>QT.10</summary>

BF16: $2\times10^9\times2$ bytes $= 4$ GB. Four bits with a 16-bit scale per 32: $4 + 16/32 = 4.5$ bits, so 1.125 GB. Ternary packed: $3^5 = 243 \le 256$, so five weights fit in a byte, 1.6 bits each, 0.4 GB. A byte holds 256 patterns but five trits use only 243 of them; reaching $\log_2 3$ exactly would need arithmetic coding over long runs, which breaks the fast, fixed-position unpacking a matmul kernel needs.
</details>

<details><summary>QT.11</summary>

Let $f = v - \lfloor v\rfloor$. Then $\mathbb E[\mathrm{SR}(v)] = f(\lfloor v\rfloor + 1) + (1 - f)\lfloor v\rfloor = \lfloor v\rfloor + f = v$. So $\mathbb E[\hat w] = s\,\mathbb E[\mathrm{SR}(w/s)] = w$ inside the range, and its derivative with respect to $w$ is exactly 1: the STE.

That does not make the STE unbiased for $\nabla_w\mathbb E[L(\hat w)]$. If $L$ were linear in $\hat w$, $\mathbb E[L(\hat w)] = L(\mathbb E\hat w)$ and the two gradients would agree. For a curved loss, $\mathbb E[L(\hat w)] \ne L(w)$; for a quadratic, the gap is the variance term $s^2 f(1 - f)$ times the curvature, whose derivative in $w$ the STE ignores. That missing term is what would push a weight towards a grid point; its absence is why the STE dithers.
</details>

<details><summary>QT.12</summary>

Start from `quantisation-aware-training.py`, part 1. Keep the previous code of each weight, count changes in a rolling window, and after step 1,500 zero the update (or the gradient) for weights above the threshold. Expect most of the gain at 2 and 3 bits, where weights near boundaries flip most; a learning rate decayed to zero should achieve a similar effect, since Proposition 1's oscillation amplitude is proportional to $\eta$. Report the three test errors and the fraction of weights frozen.
</details>
