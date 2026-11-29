# Exercises: post-training weight quantisation

Tiers: 🟢 warm-up · 🟡 core · 🔴 stretch · 🟣 proof · 🔁 callback · 💻 code. $H = XX^\top$ throughout, and "error" means the layer-output error $\boldsymbol\delta^\top H\boldsymbol\delta$ for one row.

### WQ.1 🟢 Output error by hand
For $H = \begin{pmatrix}4 & 1\\1 & 1\end{pmatrix}$, compute the output error of $\boldsymbol\delta = (0.1, -0.2)$ and of $\boldsymbol\delta = (0.1, 0.2)$. Both have the same weight error. Why do they differ?

### WQ.2 🟢 Negative correlation
Redo the worked example ($\mathbf w = (0.4, 0.3)$, integer grid) with $H = \begin{pmatrix}1 & -0.8\\-0.8 & 1\end{pmatrix}$. Compare round-to-nearest, GPTQ's two steps, and the best grid point.

### WQ.3 🟣 Optimal Brain Surgeon
Prove Theorem 2. Then show the minimum is also $\min_{\delta_q = c}\boldsymbol\delta^\top H\boldsymbol\delta = c^2/[H^{-1}]_{qq}$ by eliminating $\delta_q$ and using the Schur complement.

### WQ.4 🟣 Compensation never hurts
Prove $[H^{-1}]_{qq} \ge 1/H_{qq}$ for positive definite $H$, with equality exactly when $H_{qj} = 0$ for all $j \ne q$. Interpret the equality case.

### WQ.5 🟣 The Cholesky identity
Let $H^{-1} = U^\top U$ with $U$ upper triangular and $F = \{j, \dots, d\}$. Prove $(H_{FF})^{-1} = U_{FF}^\top U_{FF}$, and deduce Theorem 3.

### WQ.6 🟡 What GPTQ costs
For a $8192\times8192$ layer, count the floating-point operations for the Cholesky factorisation and for GPTQ's weight updates, and estimate the time on an H100 at its peak of 989 TFLOP/s. Why is greedy OBS (which re-inverts after every weight) out of the question?

### WQ.7 🟡 AWQ on one group
A group of four weights $(0.5, 0.1, -0.2, 0.3)$ is quantised to INT4 with an absmax scale. Their inputs have energies $(1, 100, 1, 1)$. Using the uniform-error model, what is weight 2's expected contribution to the output error? Choose the largest scale $s_2$ that does not change the group's step, and give the new contribution.

### WQ.8 🟡 Pruning with OBS
In the worked example ($\mathbf w = (0.4, 0.3)$, $\rho = 0.8$), you must set one weight to zero. Use OBS saliencies $w_q^2/[H^{-1}]_{qq}$ to choose which, and give the compensated value of the other weight. Compare with the weight-magnitude rule.

### WQ.9 🟣 Spreading with Hadamard
Prove Theorem 5. Evaluate the bound on the max-to-RMS ratio for $d = 4096$ and $\delta = 0.01$.

### WQ.10 🔴 When rotation does nothing
Show that if the rows of $W$ have independent $\mathcal N(0, \sigma^2)$ entries, then so do the rows of $WR$ for any orthogonal $R$. Explain why the code finds that rotating Gaussian weights barely changes round-to-nearest's error, while rotating weights with outlier columns cuts it seven-fold.

### WQ.11 🔴 Order matters
Run GPTQ on the worked example in the order $w_2$ first, then $w_1$. Which grid point does it reach? What does this say about act-order and about GPTQ as a search?

### WQ.12 🔁 OBS is a regression
Show that when $w_q$ changes by $c$, the optimal change of the other weights is $\boldsymbol\delta_F = -c\,\boldsymbol\beta$, where $\boldsymbol\beta$ is the least-squares coefficient vector for predicting input $q$ from the other inputs over the calibration set. Check this against Theorem 2 using the block inverse of $H$.

### WQ.13 💻 GPTQ on a real layer
Take one MLP weight matrix from a small open model, collect its inputs on 128 sequences of 512 tokens, and implement GPTQ (with dampening, groups of 128, and act-order) in NumPy or PyTorch. Compare the relative output error on held-out inputs with round-to-nearest, at 4 and 3 bits. Then quantise the whole model with an existing library (GPTQ or AWQ) and measure perplexity.

## Solutions

<details><summary>WQ.1</summary>

$\boldsymbol\delta^\top H\boldsymbol\delta = 4\delta_1^2 + 2\delta_1\delta_2 + \delta_2^2$. For $(0.1, -0.2)$: $0.04 - 0.04 + 0.04 = 0.04$. For $(0.1, 0.2)$: $0.04 + 0.04 + 0.04 = 0.12$. The inputs are positively correlated, so errors of opposite sign partly cancel in the output and errors of the same sign add.
</details>

<details><summary>WQ.2</summary>

Round-to-nearest gives $(0, 0)$, $\boldsymbol\delta = (-0.4, -0.3)$, error $0.16 - 2(0.8)(0.12) + 0.09 = 0.058$. GPTQ: $q_1 = 0$, then $w_2 \leftarrow 0.3 + H_{12}(w_1 - q_1)/H_{22} = 0.3 - 0.32 = -0.02$, which rounds to 0: the same point. Checking neighbours ($(1, 0)$: 0.738; $(0, 1)$: 1.098; $(1, 1)$: 0.178) confirms $(0, 0)$ is best. With negative correlation, errors of the same sign cancel, and here both rounding errors are negative.
</details>

<details><summary>WQ.3</summary>

See the text for the Lagrangian proof. Alternatively, order the coordinates as $(q, F)$ and write $H = \begin{pmatrix}h & \mathbf b^\top\\\mathbf b & H_{FF}\end{pmatrix}$. With $\delta_q = c$, the objective $c^2h + 2c\,\mathbf b^\top\boldsymbol\delta_F + \boldsymbol\delta_F^\top H_{FF}\boldsymbol\delta_F$ is minimised at $\boldsymbol\delta_F = -cH_{FF}^{-1}\mathbf b$, with value $c^2(h - \mathbf b^\top H_{FF}^{-1}\mathbf b)$. The bracket is the Schur complement, and the block-inverse formula says $[H^{-1}]_{qq} = 1/(h - \mathbf b^\top H_{FF}^{-1}\mathbf b)$.
</details>

<details><summary>WQ.4</summary>

From WQ.3, $1/[H^{-1}]_{qq} = H_{qq} - \mathbf b^\top H_{FF}^{-1}\mathbf b \le H_{qq}$, since $H_{FF}^{-1}$ is positive definite. Equality holds iff $\mathbf b = \mathbf 0$. Then input $q$ is uncorrelated with all the others over the calibration set, no combination of other weights can mimic it, and OBS leaves them alone.
</details>

<details><summary>WQ.5</summary>

Let $V = U^{-1}$, which is upper triangular, so $H = VV^\top$. Row $i\in F$ of $V$ has zeros in columns $\lt j$, so $(VV^\top)_{FF} = V_{FF}V_{FF}^\top$. For a block upper-triangular matrix the inverse's trailing diagonal block is the inverse of the trailing block: $V_{FF} = (U_{FF})^{-1}$. Hence $(H_{FF})^{-1} = (U_{FF}^{-1})^{-\top}(U_{FF}^{-1})^{-1} = U_{FF}^\top U_{FF}$. The column of this matrix for coordinate $j$ is $U_{jj}U_{j,F}^\top$ and its diagonal entry is $U_{jj}^2$; substitute into Theorem 2 with $c = -e$.
</details>

<details><summary>WQ.6</summary>

The Cholesky factorisation (plus inverting $H$) costs on the order of $d^3/3 \approx 1.8\times10^{11}$ operations. The weight updates are a rank-one update of an $m\times d$ matrix per column, $2md^2 \approx 1.1\times10^{12}$ operations, about 1.1 ms at peak (in practice tens of milliseconds, since these updates are memory bound until lazy batching groups them). Greedy OBS needs a new $O(d^2)$ inverse update per weight and per row, since each row would choose its own order: about $md\cdot d^2 = 4.5\times10^{15}$ operations per layer, hours per layer and months for a large model.
</details>

<details><summary>WQ.7</summary>

The step is $\Delta = 0.5/7 = 0.0714$, so weight 2 contributes $\frac{\Delta^2}{12}\times100 = 0.0425$, against $0.000425$ for each of the others. With $s_2 = 5$, the scaled weight is exactly $0.5$, the group's maximum, so $\Delta$ is unchanged, and the contribution falls to $0.0425/25 = 0.0017$. A larger $s_2$ makes weight 2 the maximum and coarsens the whole group.
</details>

<details><summary>WQ.8</summary>

$[H^{-1}]_{11} = [H^{-1}]_{22} = 2.778$, so the saliencies are $0.16/2.778 = 0.058$ for $w_1$ and $0.09/2.778 = 0.032$ for $w_2$. Prune $w_2$. Its update is $\boldsymbol\delta = -0.3\,(H^{-1}\mathbf e_2)/[H^{-1}]_{22} = -0.3\,(-0.8, 1) = (0.24, -0.3)$, so $w_1$ becomes 0.64 and the error is 0.032. Pruning $w_2$ without compensation would cost $0.09$. The magnitude rule picks the same weight here, because $H$'s diagonal is constant; with unequal input energies it can pick the wrong one.
</details>

<details><summary>WQ.9</summary>

See the text. For $d = 4096$, $\delta = 0.01$: $\sqrt{2\ln(819{,}200)} = \sqrt{27.2} = 5.2$. Compare with real LLM activations, where max-to-RMS ratios in the hundreds are common.
</details>

<details><summary>WQ.10</summary>

A row $\mathbf w\sim\mathcal N(\mathbf 0, \sigma^2I)$ maps to $R^\top\mathbf w\sim\mathcal N(\mathbf 0, \sigma^2R^\top R) = \mathcal N(\mathbf 0, \sigma^2I)$, the same distribution. So rotation cannot improve the weight grid's fit, and round-to-nearest's error changes only through how $H$ looks in the new basis (0.0138 against 0.0135 in the code). With outlier columns, the weights' maximum sets each group's step; rotation brings the max-to-RMS ratio from 29 to 4.5, so the step shrinks for almost every weight, and the error falls from 0.148 to 0.022.
</details>

<details><summary>WQ.11</summary>

$q_2 = \mathrm{round}(0.3) = 0$, error $-0.3$ on $w_2$; compensate $w_1 \leftarrow 0.4 + H_{12}(0.3)/H_{11} = 0.64$, which rounds to 1. The result is $(1, 0)$ with error 0.162, the best grid point, where the other order gave 0.202. GPTQ is greedy, and its result depends on the order. Act-order is a heuristic for a good order: it rounds the inputs that matter most while there is most freedom left to compensate.
</details>

<details><summary>WQ.12</summary>

Changing $w_q$ by $c$ changes the output by $c\,\mathbf x_q^\top$ (row $q$ of $X$), and the other weights add $\boldsymbol\delta_F^\top X_F$. Minimising $\lVert c\,\mathbf x_q + X_F^\top\boldsymbol\delta_F\rVert^2$ is least squares: $\boldsymbol\delta_F = -c\,(X_FX_F^\top)^{-1}X_F\mathbf x_q = -c\,\boldsymbol\beta$. In WQ.3's notation that is $-cH_{FF}^{-1}\mathbf b$. The block inverse gives $(H^{-1})_{Fq} = -H_{FF}^{-1}\mathbf b\,[H^{-1}]_{qq}$, so Theorem 2's $c\,(H^{-1})_{Fq}/[H^{-1}]_{qq} = -cH_{FF}^{-1}\mathbf b$: the same.
</details>

<details><summary>WQ.13</summary>

Expect GPTQ to cut the layer's output error by roughly 2–5× against round-to-nearest at the same grid, more at 3 bits, with act-order helping most on layers with skewed input energies (often the MLP down-projection). Held-out error should be close to calibration error with 128 sequences; with very few sequences, $H$ is poorly estimated and dampening matters. At model level, 4-bit GPTQ or AWQ with groups of 128 typically raises perplexity by a few percent on 7B-class models, and more on small ones.
</details>
