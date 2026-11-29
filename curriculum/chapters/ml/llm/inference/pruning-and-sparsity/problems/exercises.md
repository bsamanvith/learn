# Exercises: pruning and sparsity

Tiers: 🟢 warm-up · 🟡 core · 🔴 stretch · 🟣 proof · 🔁 callback · 💻 code. As in the text, a layer has weights $W\in\mathbb R^{m\times d}$, calibration inputs $X\in\mathbb R^{d\times n}$ and $H = XX^\top$; pruning row $\mathbf w$ by $\boldsymbol\delta$ costs $\boldsymbol\delta^\top H\boldsymbol\delta$. The 8B model has 32 layers, hidden size 4,096 and 14,336 MLP neurons per layer, and 7.5B parameters in matrix multiplies.

### PS.1 🟢 Magnitude against Wanda
A layer has input norms $\lVert X_j\rVert = (1, 1, 10, 1)$ and one row $\mathbf w = (0.4, -0.3, 0.05, 0.2)$. Prune half the row by magnitude and by Wanda. What does each cost, ignoring correlations between inputs?

### PS.2 🟣 Compensation never hurts
Prove that $[H^{-1}]_{qq} \ge 1/H_{qq}$ for positive definite $H$, with equality if and only if input $q$ is uncorrelated with the others ($H_{qk} = 0$ for $k \ne q$). Interpret the ratio $w_q^2H_{qq}/\rho_q$.

### PS.3 🟡 OBS by hand
Repeat the worked example with $\mathbf w = (0.4, 0.2)$ and $H = \begin{pmatrix}1 & 0.9\\0.9 & 1\end{pmatrix}$. Which weight does OBS prune, what is the new value of the other, and how does the cost compare with not compensating?

### PS.4 🟣 Pruning several weights at once
Show that the cheapest way to set the weights in a set $S$ to zero, letting the rest move freely, costs $\mathbf w_S^\top\big([H^{-1}]_{SS}\big)^{-1}\mathbf w_S$. Check that it reduces to $\rho_q$ when $S = \{q\}$. Why is it not the sum of the individual saliencies?

### PS.5 🟡 Storing sparse matrices
Compute the bits per weight and compression against dense for 2:4 sparsity with 8-bit and 4-bit values. Then compare a compressed-sparse-row format at 50% sparsity with 16-bit values and 16-bit column indices. At what sparsity does that format break even?

### PS.6 🔴 How many bits does a 2:4 mask need?
Count the 2:4 patterns of one group of four. What is the minimum number of bits per weight to store the mask, and how much does the hardware's two 2-bit indices per group spend?

### PS.7 🟢 Iterative magnitude pruning
Each round keeps 60% of the surviving weights. How many rounds reach 10% density? If each round retrains for $T$ steps, how does the total cost compare with training the dense network once?

### PS.8 🟡 Structured pruning of the MLP
How many of the 8B model's parameters are in its MLPs? If structured pruning removes half the MLP neurons in every layer, what is the new size, and by what factor does decoding at batch 1 speed up, if it is limited by reading weights?

### PS.9 🟣 Batch kills activation sparsity
Prove Proposition 4. Then suppose each neuron fires independently on each token with probability 0.159. Show that the fraction of neurons active on at least one of $B$ tokens is $1 - 0.841^B$, and evaluate it for $B = 4$ and 16.

### PS.10 🟡 Decoding with a neuron predictor
In the 8B model, a predictor that costs 2% of the MLP's weight reads lets each decoding step skip half the MLP neurons. What fraction of the weight bytes does each step read, and what speed-up does that give at batch 1?

### PS.11 🔁 Prune and quantise in one pass
Using the GPTQ update theorem, describe a single column-by-column pass that prunes some weights and quantises the rest. What is the "error" $e$ for a pruned weight and for a kept one? Why is the joint pass better than pruning with SparseGPT and then quantising with GPTQ?

### PS.12 💻 Wanda on a real model
Load a small open model, collect the input norms $\lVert X_j\rVert$ of every linear layer on 128 sequences of text, and prune each layer to 50% by magnitude and by Wanda (per output row). Compare perplexity on held-out text. Then try 2:4, and time a forward pass of the dense and pruned models. Did anything get faster?

## Solutions

<details><summary>PS.1</summary>

Magnitude removes the two smallest, $0.05$ and $0.2$, costing $0.05^2\cdot100 + 0.2^2\cdot1 = 0.25 + 0.04 = 0.29$. Wanda scores $(0.4, 0.3, 0.5, 0.2)$ and removes $0.2$ and $-0.3$, costing $0.04 + 0.09 = 0.13$. The weight on the loud channel is small but carries the most output.
</details>

<details><summary>PS.2</summary>

Order the coordinates so that $q$ comes first and write $H = \begin{pmatrix}a & \mathbf b^\top\\ \mathbf b & C\end{pmatrix}$ with $a = H_{qq}$. By the block inverse, $[H^{-1}]_{qq} = 1/(a - \mathbf b^\top C^{-1}\mathbf b)$. Since $C$ is positive definite, $\mathbf b^\top C^{-1}\mathbf b \ge 0$, with equality iff $\mathbf b = 0$. Hence $[H^{-1}]_{qq} \ge 1/a$, with equality iff $H_{qk} = 0$ for all $k \ne q$.

$a - \mathbf b^\top C^{-1}\mathbf b$ is the squared residual of predicting input $q$ from the others by least squares. So $w_q^2H_{qq}/\rho_q$ $= H_{qq}/(H_{qq} - \mathbf b^\top C^{-1}\mathbf b)$ $= 1/(1 - R^2)$, where $R^2$ is the fraction of input $q$'s energy explained by the other inputs. Compensation helps most when the pruned input is predictable from the rest.
</details>

<details><summary>PS.3</summary>

$\det H = 0.19$ and $[H^{-1}]_{11} = [H^{-1}]_{22} = 1/0.19 = 5.263$. Saliencies: $\rho_1 = 0.16/5.263 = 0.0304$, $\rho_2 = 0.04/5.263 = 0.0076$. Prune $w_2$. The update is $\boldsymbol\delta^* = -w_2H^{-1}\mathbf e_2/[H^{-1}]_{22} = -0.2\,(-0.9, 1) = (0.18, -0.2)$, so $w_1$ becomes $0.58$. Check: $0.0324 - 2(0.9)(0.036) + 0.04 = 0.0076$. Without compensation the cost is $0.04$, five times more ($1/(1 - 0.81) = 5.26$, as PS.2 predicts with $R^2 = 0.81$).
</details>

<details><summary>PS.4</summary>

Minimise $\boldsymbol\delta^\top H\boldsymbol\delta$ subject to $E_S^\top\boldsymbol\delta = -\mathbf w_S$, where $E_S$ has the columns $\mathbf e_q$, $q\in S$. The Lagrangian condition is $H\boldsymbol\delta = E_S\boldsymbol\lambda$, so $\boldsymbol\delta = H^{-1}E_S\boldsymbol\lambda$; the constraint gives $[H^{-1}]_{SS}\boldsymbol\lambda = -\mathbf w_S$. The cost is $\boldsymbol\lambda^\top E_S^\top H^{-1}E_S\boldsymbol\lambda = \boldsymbol\lambda^\top[H^{-1}]_{SS}\boldsymbol\lambda = \mathbf w_S^\top([H^{-1}]_{SS})^{-1}\mathbf w_S$. For $S = \{q\}$ this is $w_q^2/[H^{-1}]_{qq} = \rho_q$.

It is not additive because the off-diagonal entries of $[H^{-1}]_{SS}$ couple the weights: two weights on correlated inputs can each be cheap to remove alone, when the other compensates, but expensive to remove together. This is why greedy OBS recomputes saliencies after each removal, and why SparseGPT chooses its mask block by block from updated weights.
</details>

<details><summary>PS.5</summary>

Per group of four: two values and two 2-bit indices. 8-bit values: $(16 + 4)/4 = 5$ bits per weight, $8/5 = 1.6\times$ smaller. 4-bit values: $(8 + 4)/4 = 3$ bits, $1.33\times$.

CSR with 16-bit values and indices stores 32 bits per nonzero (plus row pointers, negligible), so at 50% sparsity it uses 16 bits per weight: no saving. It breaks even at 50% and saves only above it; at 80% sparsity it uses 6.4 bits per weight.
</details>

<details><summary>PS.6</summary>

$\binom42 = 6$ patterns (exactly two kept; masks with fewer nonzeros can be stored as one of these with a zero value). The minimum is $\log_2 6 = 2.585$ bits per group, $0.646$ bits per weight. Two 2-bit indices spend 4 bits per group, 1 bit per weight, about 55% more, in exchange for trivial decoding in hardware.
</details>

<details><summary>PS.7</summary>

$0.6^k \le 0.1$ needs $k \ge \ln 0.1/\ln 0.6 = 4.5$, so 5 rounds (density $0.6^5 = 7.8\%$), plus the final training of the ticket. Each round is a full training run, so finding the ticket costs about five to six times a dense training run. This is why lottery tickets are a scientific finding about trainability, not a way to save training compute.
</details>

<details><summary>PS.8</summary>

Each layer's MLP has three matrices of $4096\times14336$: $1.76\times10^8$ parameters, so $5.64$B over 32 layers. The attention and other matmuls hold the remaining $1.87$B. Removing half the neurons leaves $1.87 + 2.82 = 4.69$B, so decoding reads $4.69/7.5 = 62.5\%$ of the bytes and runs about $1.6\times$ faster. The quality loss is large, which is why such a model is then distilled.
</details>

<details><summary>PS.9</summary>

See the text for Proposition 4. A neuron is idle on all $B$ tokens with probability $0.841^B$, by independence, so the expected fraction active on at least one token is $1 - 0.841^B$: 50% for $B = 4$ and 94% for $B = 16$. With 16 tokens in the batch, the weights of 94% of the neurons must be read anyway; activation sparsity is a single-stream optimisation. (Real tokens are correlated, which helps a little.)
</details>

<details><summary>PS.10</summary>

The MLPs hold $5.64$B parameters and the rest $1.87$B (PS.8). Each step reads $1.87 + 5.64\times(0.5 + 0.02) = 4.80$B, 64% of $7.5$B, so the speed-up is $1/0.64 = 1.56\times$. It falls short of 2× because attention and the other projections are not sparse; Deja Vu also skipped attention heads for that reason.
</details>

<details><summary>PS.11</summary>

Process columns in order, as in GPTQ. For column $j$, decide (by the block's saliencies) whether weight $j$ of each row is pruned. If pruned, its new value is 0 and $e = w_j$; if kept, its new value is its quantised value and $e = w_j - \hat w_j$. Either way, the remaining free weights receive $\boldsymbol\delta_F = -(e/U_{jj})U_{j,F}$. This is what SparseGPT does for joint sparsity and quantisation.

Done in sequence, the GPTQ pass cannot compensate for pruned weights' errors that SparseGPT already pushed onto weights it has since quantised, and the SparseGPT pass chooses a mask without knowing that the kept weights will be rounded. In one pass, every column's error, whichever kind, is absorbed by the columns that are still free.
</details>

<details><summary>PS.12</summary>

Use forward hooks to accumulate $\sum_t x_{jt}^2$ for every linear layer's input. Prune each weight matrix by $|W_{ij}|\sqrt{\sum_t x_{jt}^2}$ within rows. Expect magnitude pruning to raise perplexity sharply at 50%, and Wanda to stay close to the dense model on models of a few billion parameters (much less so on models under 1B). Storing zeros in a dense tensor changes nothing about speed; 2:4 needs a semi-structured sparse tensor type and kernels, and even then expect well under 2×.
</details>
