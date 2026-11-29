# Exercises — Loss landscapes of deep networks

🟢 warm-up · 🟡 core · 🔴 stretch · 🟣 proof · 🔁 callback · 💻 code. Solutions at the bottom.

---

### 1 🟢 Counting symmetries
How many function-preserving permutations does a ReLU network with hidden layers of widths 10, 20 and 30 have? Does ReLU have a sign-flip symmetry like tanh?

### 2 🟢 Stability
A minimum has sharpness 50. What is the largest step size for which gradient descent can converge to it?

### 3 🟢 SAM's perturbation
Show that the first-order maximiser of $L(\theta + \delta)$ over $\|\delta\| \le \rho$ is $\delta = \rho\nabla L/\|\nabla L\|$, and that $\max_{\|\delta\| \le \rho}L(\theta + \delta) \approx L(\theta) + \rho\|\nabla L(\theta)\|$.

### 4 🟡 A sharp ball
At a minimum with Hessian $H$, show $\max_{\|\delta\| \le \rho}\bigl(L(\theta^* + \delta) - L(\theta^*)\bigr) \approx \frac12\rho^2\lambda_{\max}(H)$. Why does a random direction of length $\rho$ in $P$ dimensions typically increase the loss by only about $\frac{\rho^2}{2P}\operatorname{tr}H$?

### 5 🟡 The ab model
For $L(a, b) = \frac12(ab - 1)^2$, compute the Hessian at a point on $ab = 1$ and show its eigenvalues are $0$ and $a^2 + b^2$. Which minimum is flattest?

### 6 🟡 Bézier gradients
Show that the gradient of $L(\phi_c(t))$ with respect to the control point $c$ of $\phi_c(t) = (1 - t)^2\theta_A + 2t(1 - t)c + t^2\theta_B$ is $2t(1 - t)\nabla L(\phi_c(t))$.

### 7 🟡 Interpolating a linear model
For a linear model with convex loss, show that the straight line between two minimisers has loss no higher than the endpoints. Why does this fail for networks?

### 8 🟣 Rescaling the Hessian
Prove: if $L(T\theta) = L(\theta)$ for all $\theta$ with $T$ invertible and linear, then $\nabla L(T\theta) = T^{-\top}\nabla L(\theta)$ and $\nabla^2L(T\theta) = T^{-\top}\nabla^2L(\theta)T^{-1}$.

### 9 🟣 Unstable fixed points
Show that for the quadratic $L(\theta) = \frac12\theta^\top H\theta$ with $\lambda_{\max}(H) > 2/\eta$, gradient descent converges to 0 only from starting points orthogonal to every eigenvector with eigenvalue above $2/\eta$.

### 10 🟣 Normalised sharpness
Propose a sharpness measure invariant to the rescaling $(\alpha W_1, W_2/\alpha)$ and prove its invariance. (Hint: weight the Hessian blocks by the layer norms.)

### 11 🔴 Batch normalisation and sharpness
For a layer followed by batch normalisation, $L(cW) = L(W)$ for all $c > 0$. Show that $\nabla L(W) \perp W$ and $\nabla^2L(cW) = c^{-2}\nabla^2L(W)$. What happens to the sharpness as weight decay shrinks $\|W\|$ during training?

### 12 🔴 Catapults
In the $ab$ model, start at $(3, 0.15)$ with $\eta = 0.3$. Simulate a few steps by hand or in code and explain why the iterate leaves the region near the sharp minimum it is closest to.

### 13 🔁 Saddles
Using [nonconvex optimisation](/math/optimisation/nonconvex-optimisation/), explain why random-direction slices of a high-dimensional loss rarely show saddle points even though saddles are abundant.

### 14 💻 Filter-normalised slices
Extend the code to plot a 2D filter-normalised slice around network A and around a network trained with a much larger learning rate. Compare the shapes, then compare the unnormalised slices.

---

## Solutions

<details><summary>1</summary>

$10! \times 20! \times 30!$, about $3.6 \times 10^6 \times 2.4 \times 10^{18} \times 2.7 \times 10^{32} \approx 2.3 \times 10^{57}$. ReLU is not odd, so there is no sign flip; instead there is a continuous positive rescaling symmetry per unit.
</details>

<details><summary>2</summary>

$\eta < 2/50 = 0.04$.
</details>

<details><summary>3</summary>

To first order $L(\theta + \delta) \approx L(\theta) + \delta^\top\nabla L$, maximised over the ball by aligning $\delta$ with $\nabla L$ (Cauchy–Schwarz): $\delta = \rho\nabla L/\|\nabla L\|$, giving $L + \rho\|\nabla L\|$.
</details>

<details><summary>4</summary>

At a minimum the gradient vanishes, so $L(\theta^* + \delta) - L(\theta^*) \approx \frac12\delta^\top H\delta$, maximised by the top eigenvector: $\frac12\rho^2\lambda_{\max}$. For $\delta = \rho u$ with $u$ uniform on the sphere, $\mathbb E[u^\top Hu] = \operatorname{tr}H/P$, so the typical increase is $\frac{\rho^2}{2P}\operatorname{tr}H$, tiny when only a few eigenvalues are large: random slices hide sharp directions.
</details>

<details><summary>5</summary>

$\nabla^2L = \begin{pmatrix}b^2 & 2ab - 1\\ 2ab - 1 & a^2\end{pmatrix}$, which on $ab = 1$ is $\begin{pmatrix}b^2 & 1\\ 1 & a^2\end{pmatrix}$ with determinant $a^2b^2 - 1 = 0$ and trace $a^2 + b^2$. So the eigenvalues are $0$ (along the hyperbola) and $a^2 + b^2 = a^2 + a^{-2} \ge 2$, with equality at $a = b = \pm1$.
</details>

<details><summary>6</summary>

By the chain rule, $\partial\phi_c(t)/\partial c = 2t(1 - t)I$, so $\nabla_cL(\phi_c(t)) = 2t(1 - t)\nabla L(\phi_c(t))$.
</details>

<details><summary>7</summary>

If $L$ is convex in $\theta$ (true for a linear model with convex loss), $L((1 - t)\theta_A + t\theta_B) \le (1 - t)L(\theta_A) + tL(\theta_B)$. A network's loss is not convex in its weights, and permutation symmetry alone makes it non-convex: the average of two permuted copies of the same minimum is usually not a minimum.
</details>

<details><summary>8</summary>

Differentiate $L(T\theta) = L(\theta)$: $T^\top\nabla L(T\theta) = \nabla L(\theta)$, so $\nabla L(T\theta) = T^{-\top}\nabla L(\theta)$. Differentiate again: $T^\top\nabla^2L(T\theta)T = \nabla^2L(\theta)$, so $\nabla^2L(T\theta) = T^{-\top}\nabla^2L(\theta)T^{-1}$. For $T = T_\alpha$ (diagonal) this is $T^{-1}HT^{-1}$.
</details>

<details><summary>9</summary>

$\theta_t = (I - \eta H)^t\theta_0$. In the eigenbasis, component $i$ is multiplied by $(1 - \eta\lambda_i)^t$, which diverges in modulus when $\lambda_i > 2/\eta$ unless that component is zero. So convergence requires $\theta_0$ orthogonal to all such eigenvectors, a set of measure zero.
</details>

<details><summary>10</summary>

One option: $\tilde S(\theta) = \lambda_{\max}(D_\theta H D_\theta)$ with $D_\theta = \operatorname{diag}(\|W_1\|I, \|W_2\|I)$. Under $T_\alpha$, $D_{T\theta} = T_\alpha D_\theta$ (block norms scale by $\alpha$ and $1/\alpha$) and $H \mapsto T_\alpha^{-1}HT_\alpha^{-1}$, so $D_{T\theta}H'D_{T\theta} = D_\theta HD_\theta$ (diagonal matrices commute). Invariant.
</details>

<details><summary>11</summary>

Differentiate $L(cW) = L(W)$ in $c$ at $c = 1$: $W^\top\nabla L(W) = 0$. Apply exercise 8 with $T = cI$: $\nabla^2L(cW) = c^{-2}\nabla^2L(W)$. Weight decay shrinks $\|W\|$, so the sharpness grows like $1/\|W\|^2$, and the effective learning rate $\eta/\|W\|^2$ grows with it; training settles where these balance (see the scale-invariance section of training deep networks).
</details>

<details><summary>12</summary>

At $(3, 0.15)$ the nearest minima have sharpness about $a^2 + a^{-2} \approx 9 > 2/0.3 = 6.7$, so they are unstable: the iterate overshoots along the sharp direction, grows in oscillation, and is thrown towards more balanced $(a, b)$, where it lands near a minimum with sharpness below 6.7 (the code above ends at $(1.505, 0.664)$, sharpness 2.71).
</details>

<details><summary>13</summary>

A saddle has some negative-curvature directions, but often only a few out of millions. A random direction has expected curvature $\operatorname{tr}H/P$, dominated by the many nonnegative eigenvalues, so the slice looks like a minimum. Saddles show up only in slices that include the negative eigenvectors.
</details>

<details><summary>14</summary>

The large-learning-rate network typically looks wider in the filter-normalised slice (consistent with the edge-of-stability ceiling $2/\eta$). Without normalisation, the comparison can flip, because the two networks' weight norms differ.
</details>
