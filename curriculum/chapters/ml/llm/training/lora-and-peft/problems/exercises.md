# Exercises: LoRA and parameter-efficient fine-tuning

Tiers: 🟢 warm-up · 🟡 core · 🔴 stretch · 🟣 proof · 🔁 callback · 💻 code.

### LP.1 🟢 Counting
How many parameters does rank-8 LoRA add to a $4{,}096\times11{,}008$ MLP projection, and what fraction of the matrix is that?

### LP.2 🟣 Gradients
Prove Proposition 1. What would happen if both $A$ and $B$ were initialised to zero?

### LP.3 🟣 The best rank-r update
Prove Proposition 2. Why does the input covariance appear, and what does it mean that directions of the update acting on rarely used input directions matter little?

### LP.4 🟡 How much rank?
For singular values $\sigma_i \propto i^{-1}$ on 256 dimensions, what is the smallest rank keeping 90% of the squared Frobenius norm, and 99%? For $\sigma_i \propto i^{-1/2}$, what rank keeps 90%?

### LP.5 🟡 Memory
Using Proposition 3, compute the memory (excluding activations) to fine-tune a 70B model fully, and the memory for its 4-bit QLoRA base at 4.127 bits per weight.

### LP.6 🟡 Double quantisation
Derive the 0.5 and 0.127 bits per weight of block scales with and without double quantisation, and the memory double quantisation saves on a 65B model.

### LP.7 🟢 Unmerged inference
If adapters are not merged, each adapted matrix costs an extra $2r(d+k)$ FLOPs per token on top of $2dk$. What is the overhead for $r = 16$ and $d = k = 4{,}096$?

### LP.8 🔴 Why $\sqrt r$?
Suppose after training each of the $r$ rank-one terms $b_ja_j^\top x$ of $BAx$ has a size of the same order and they are roughly independent. Show that $\lVert\frac{\alpha}{r}BAx\rVert$ scales like $1/\sqrt r$, and that $\frac{\alpha}{\sqrt r}$ keeps it constant. When would the terms instead add up coherently, and what scaling would that suggest?

### LP.9 🟡 Many adapters
A service hosts 1,000 fine-tunes of an 8B model. Compare the storage for 1,000 full bf16 copies with 1,000 rank-16 adapters of 42M parameters each in bf16.

### LP.10 🔁 Learning less, forgetting less
Explain the code's results for section 2: why does the change on the broader input distribution fall as the rank falls, and why does LoRA reach the Eckart–Young bound rather than something worse?

### LP.11 🟣 DoRA
For $W' = m\odot V/\lVert V\rVert_c$, show that the norm of column $j$ of $W'$ is $m_j$, and that the gradient with respect to column $v_j$ of $V$ is orthogonal to $v_j$. What does that mean for how $V$ evolves?

### LP.12 💻 The rank of full fine-tuning
Fully fine-tune a small open model on an instruction data set for a few hundred steps, compute $W_\text{after} - W_\text{before}$ for several layers, and plot their singular values. What rank holds 90% of the squared norm? Compare LoRA at that rank with full fine-tuning.

---

## Solutions

<details><summary>LP.1</summary>

$8\times(4{,}096 + 11{,}008) = 120{,}832$, against $45{,}088{,}768$ in the matrix: 0.27%.
</details>

<details><summary>LP.2</summary>

See the text for the proof. With $A = B = 0$, both gradients $cGA^\top$ and $cB^\top G$ vanish, so gradient descent never moves: $A = B = 0$ is a stationary point (a saddle). One factor must be non-zero to break the symmetry.
</details>

<details><summary>LP.3</summary>

See the text for the proof. The error is measured on actual inputs, so what matters is $\Delta^\star\Sigma^{1/2}$. A large component of $\Delta^\star$ acting on an input direction of tiny variance changes outputs little, so it has small singular values after weighting and a low-rank update can ignore it. This is why low rank works better when task inputs occupy few directions.
</details>

<details><summary>LP.4</summary>

$\sigma_i \propto i^{-1}$: rank 6 keeps 90%, rank 49 keeps 99%. $\sigma_i \propto i^{-1/2}$: rank 139 is needed for 90%, more than half the dimension. Slowly decaying spectra are what defeats LoRA.
</details>

<details><summary>LP.5</summary>

Full: $16\times70\times10^9$ $= 1.12\times10^{12}$ bytes $\approx 1{,}043$ GiB, about 14 GPUs of 80 GB before activations. QLoRA base: $70\times10^9\times4.127/8 \approx 3.6\times10^{10}$ bytes $\approx 33.6$ GiB.
</details>

<details><summary>LP.6</summary>

One fp32 scale (32 bits) per 64 weights is $32/64 = 0.5$ bits per weight. With 8-bit scales plus one fp32 scale per 256 of those, it is $8/64 + 32/(64\times256)$ $= 0.125 + 0.002$ $= 0.127$. The saving is 0.373 bits per weight, $65\times10^9\times0.373/8 \approx 3.0$ GB on a 65B model.
</details>

<details><summary>LP.7</summary>

$r(d+k)/(dk)$ $= 16\times8192/4096^2$ $= 0.78\%$ of the matrix's FLOPs. Small in FLOPs, but the extra small matrix multiplications are memory-bound and add latency, which is why merging or batched kernels are used.
</details>

<details><summary>LP.8</summary>

A sum of $r$ independent terms of comparable size $s$ has size about $s\sqrt r$, so $\frac{\alpha}{r}\cdot s\sqrt r$ $= \alpha s/\sqrt r$, which shrinks with $r$; with $\frac{\alpha}{\sqrt r}$ it is $\alpha s$, independent of $r$. If the terms were aligned (all pushing the output the same way), the sum would be $rs$ and $\alpha/r$ would be the stable choice. Which regime holds depends on training dynamics and the optimiser, which is why the choice of scaling is debated.
</details>

<details><summary>LP.9</summary>

Full copies: $1000\times16$ GB $= 16$ TB. Adapters: $1000\times42\times10^6\times2$ bytes $\approx 84$ GB, plus one 16 GB base.
</details>

<details><summary>LP.10</summary>

Every update changes outputs on the broader inputs through its action on all input directions. A rank-$r$ update can only act through $r$ directions, and Adam on LoRA finds the best ones for the new task, so with fewer directions it changes less elsewhere, and also fits less. Reaching the Eckart–Young bound reflects the fact that the low-rank least-squares problem has no spurious local minima: every local minimum of $\lVert(BA - \Delta)\Sigma^{1/2}\rVert_F$ is global.
</details>

<details><summary>LP.11</summary>

$\lVert m_jv_j/\lVert v_j\rVert\rVert$ $= m_j$. The Jacobian of $v \mapsto v/\lVert v\rVert$ is $(I - vv^\top/\lVert v\rVert^2)/\lVert v\rVert$, a projection orthogonal to $v$, so the gradient with respect to $v_j$ is orthogonal to $v_j$. Gradient steps on $V$ therefore rotate its columns (and, to second order, lengthen them) without directly changing the output norms, which are controlled by $m$: magnitude and direction are learned separately.
</details>

<details><summary>LP.12</summary>

Expect full fine-tuning updates whose spectra decay slowly, with 90% of the squared norm needing ranks in the hundreds for large matrices, consistent with Biderman et al.; LoRA at that rank comes close to full fine-tuning on in-domain tasks.
</details>
