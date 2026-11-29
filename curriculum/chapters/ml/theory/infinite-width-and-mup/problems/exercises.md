# Exercises — Infinite width, mean-field and μP

🟢 warm-up · 🟡 core · 🔴 stretch · 🟣 proof · 🔁 callback · 💻 code. Solutions at the bottom.

---

### 1 🟢 Predict the movement
Under NTK scaling the chapter's network moves its first-layer weights by 0.239 (relative) at width 64. Predict the movement at width 16 and at width 16 384.

### 2 🟢 Output size at initialisation
With $c_i \sim \mathcal N(0, 1)$, $w_i$ Gaussian and $f = n^{-a}\sum_i c_i\sigma(w_i\cdot x)$, what is the standard deviation of $f(x)$ at initialisation, as a function of $n$ and $a$?

### 3 🟢 Applying μP
A transformer is tuned at width 256 with Adam: hidden-layer learning rate $10^{-3}$. Under μP, what hidden-layer learning rate and output multiplier do you use at width 4096? What happens to the input-layer learning rate?

### 4 🟡 Why the standard parameterisation freezes
In a two-layer network with $c_i \sim \mathcal N(0, 1/n)$, $w_i \sim \mathcal N(0, I/d)$ and one learning rate $\eta$ for both layers, find how much one step changes $f$ through the output weights, what this forces $\eta$ to be, and how much the hidden weights then move.

### 5 🟡 Convex in the distribution
Show that $R(\rho) = \frac12\mathbb E\bigl[(\int\Phi(\theta; x)\,d\rho(\theta) - y)^2\bigr]$ is convex in $\rho$. Why doesn't this make training a finite network convex?

### 6 🟡 The first variation
Show that $\frac{d}{d\epsilon}R(\rho + \epsilon\nu)\big|_{\epsilon=0} = \int V(\theta; \rho)\,d\nu(\theta)$ with $V(\theta; \rho) = \mathbb E[(f_\rho(x) - y)\Phi(\theta; x)]$.

### 7 🟣 Particles follow the field
Let $R_n(\theta_1, \dots, \theta_n) = R(\rho_n)$ with $\rho_n = \frac1n\sum_i\delta_{\theta_i}$. Show $\nabla_{\theta_i}R_n = \frac1n\nabla_\theta V(\theta_i; \rho_n)$, and conclude that gradient descent with learning rate $n\eta$ moves each neuron by $-\eta\nabla_\theta V(\theta_i; \rho_n)$.

### 8 🟣 Lazy training from scale
Train $h_\alpha(w) = \alpha f(w)$ on the loss $\frac{1}{\alpha^2}\ell(\alpha f(w))$ by gradient flow, where $f(w_0) = 0$ and $\nabla f(w_0)$ has full rank. Argue that the distance $\|w - w_0\|$ travelled to fit the data is $O(1/\alpha)$, and hence that the Jacobian changes by $O(1/\alpha)$ relative to its size: large $\alpha$ is lazy.

### 9 🟡 Width-independent initial function
Under NTK scaling, compute $\operatorname{Var}f(x)$ at initialisation and show it doesn't depend on $n$.

### 10 🔁 What the lazy network predicts
In the lazy limit, training by gradient flow on squared loss to convergence gives kernel regression with the NTK. Write the resulting predictor in terms of $f_0$, the kernel $\Theta$, the training inputs $X$ and labels $y$.

### 11 🔴 μP's SGD learning rates
In a three-layer network in μP, output weights are $O(1/n)$, so the backpropagated signal $\delta$ at the last hidden layer is $O(1/n)$ per coordinate. Show that a hidden-layer step $\Delta W = -\eta\,\delta h^\top$ (with $h$ the previous layer's activations, $O(1)$ per coordinate) changes the next pre-activations $\Delta W h'$ by $O(\eta)$ per coordinate, and that the input layer needs learning rate $\eta n$ for the same effect.

### 12 💻 Widths beyond the table
Rerun experiment 1 at widths 16 and 16 384 for both scalings. Do your predictions from exercise 1 hold? What happens to the mean-field loss?

### 13 💻 Find the transfer yourself
Using the three-layer network, find for each of widths 64, 256 and 1024 the learning rate at which training first diverges, in SP and in μP.

### 14 🟡 What μP doesn't transfer
List hyperparameters or changes of scale for which μP's width argument gives no guarantee, and say what is done about each.

---

## Solutions

<details><summary>1</summary>

Movement scales like $n^{-1/2}$. Going from 64 to 16 divides the width by 4, so the movement doubles to about 0.48; going to 16 384 multiplies the width by 256, so the movement is divided by 16, to about 0.015. (The code gives 0.381 and 0.0139: at width 16 the asymptotic law is only rough.)
</details>

<details><summary>2</summary>

The $n$ terms $c_i\sigma(w_i\cdot x)$ are independent with mean 0 and variance $s^2 = \mathbb E[\sigma(w\cdot x)^2]$, so $\operatorname{Var}f = n^{-2a}\cdot ns^2$ and the standard deviation is $s\,n^{1/2-a}$: $O(1)$ for $a = \frac12$, $O(n^{-1/2})$ for $a = 1$.
</details>

<details><summary>3</summary>

The width multiplier is $m = 16$. Hidden learning rate $10^{-3}/16 = 6.25\times10^{-5}$; output multiplier $1/16$ (or output initial variance $1/\text{fan-in}^2$) with output learning rate also divided by 16; the input-layer (embedding) learning rate and the biases' stay at the tuned values.
</details>

<details><summary>4</summary>

$\partial f/\partial c_i = \sigma(w_i\cdot x) = \Theta(1)$, so $\Delta c_i = \Theta(\eta)$ and the change through the output weights is $\sum_i\Delta c_i\sigma(w_i\cdot x) = \Theta(n\eta)$, all terms aligned. For this to stay $O(1)$, $\eta = O(1/n)$. Then $\partial f/\partial w_i = c_i\sigma'x = \Theta(n^{-1/2})$, so $\Delta w_i = \Theta(\eta n^{-1/2}) = \Theta(n^{-3/2})$: the hidden features move even less than in the NTK. This is why the best SP learning rate in the code shrinks with width.
</details>

<details><summary>5</summary>

$\rho \mapsto f_\rho(x) = \int\Phi(\theta; x)\,d\rho(\theta)$ is linear, $u \mapsto \frac12(u - y)^2$ is convex, and an expectation of convex functions of a linear map is convex: $R(t\rho + (1-t)\rho') \le tR(\rho) + (1-t)R(\rho')$. A finite network is a point $\rho_n = \frac1n\sum\delta_{\theta_i}$; the set of such empirical measures with fixed $n$ is not convex (the average of two of them has $2n$ atoms), and moving the atoms is a non-convex problem.
</details>

<details><summary>6</summary>

$f_{\rho + \epsilon\nu} = f_\rho + \epsilon f_\nu$, so $R(\rho + \epsilon\nu) = \frac12\mathbb E[(f_\rho - y + \epsilon f_\nu)^2]$, whose derivative at 0 is $\mathbb E[(f_\rho - y)f_\nu] = \mathbb E[(f_\rho - y)\int\Phi(\theta; x)d\nu(\theta)] = \int\mathbb E[(f_\rho - y)\Phi(\theta; x)]\,d\nu(\theta)$ by Fubini.
</details>

<details><summary>7</summary>

$R_n = \frac12\mathbb E[(\frac1n\sum_j\Phi(\theta_j; x) - y)^2]$, so $\nabla_{\theta_i}R_n = \mathbb E[(f_{\rho_n}(x) - y)\frac1n\nabla_\theta\Phi(\theta_i; x)] = \frac1n\nabla_\theta V(\theta_i; \rho_n)$. A step with learning rate $n\eta$ is $\theta_i \leftarrow \theta_i - n\eta\cdot\frac1n\nabla_\theta V = \theta_i - \eta\nabla_\theta V(\theta_i; \rho_n)$: each particle descends the potential created by the empirical distribution, the Euler scheme for the mean-field ODE.
</details>

<details><summary>8</summary>

Near $w_0$, $h_\alpha(w) \approx \alpha J(w - w_0)$ with $J = \nabla f(w_0)$. To fit targets of size $O(1)$ the model must reach $\alpha J(w - w_0) = O(1)$, which, with $J$ of full rank, is achieved at $\|w - w_0\| = O(1/\alpha)$; the gradient flow of the rescaled loss converges at an $\alpha$-independent rate and travels about that far. Over that distance the Jacobian changes by at most $\sup\|\nabla^2f\|\cdot\|w - w_0\| = O(1/\alpha)$, while $J$ itself is $O(1)$: the linearisation stays accurate, and training is lazy as $\alpha \to \infty$ (Chizat, Oyallon and Bach, 2019).
</details>

<details><summary>9</summary>

$\operatorname{Var}f = \frac1n\sum_i\mathbb E[c_i^2]\,\mathbb E[\sigma(w_i\cdot x)^2] = \mathbb E[\sigma(w\cdot x)^2]$, independent of $n$ (the terms are independent with mean 0).
</details>

<details><summary>10</summary>

$f_\infty(x) = f_0(x) + \Theta(x, X)\,\Theta(X, X)^{-1}\bigl(y - f_0(X)\bigr)$: the initial random function plus kernel regression of the residual with the NTK.
</details>

<details><summary>11</summary>

$(\Delta Wh')_j = -\eta\,\delta_j\,(h^\top h')$. Here $\delta_j = O(1/n)$ and $h^\top h' = \sum_k h_kh'_k = O(n)$ because the coordinates are correlated through training (and $\Theta(n)$ for $h' = h$). So the change is $O(\eta)$ per coordinate: an $O(1)$ learning rate suffices. For the input layer the fan-in is the fixed input dimension $d$, so $x^\top x' = O(1)$ instead of $O(n)$, and $(\Delta W_1x')_j = -\eta_1\delta^{(1)}_j(x^\top x') = O(\eta_1/n)$; making it $O(1)$ needs $\eta_1 = \eta n$. That is μP's SGD rule.
</details>

<details><summary>12</summary>

NTK scaling: movement 0.381 at width 16 (prediction 0.48) and 0.0139 at 16 384 (prediction 0.015); the loss stays at 0.006. Mean-field: movement 0.94 and 0.96, loss 0.0035 at width 16 and 0.0014 at 16 384: wider is better and the curve converges, while the initial output shrinks like $n^{-1/2}$ (0.109 to 0.005).
</details>

<details><summary>13</summary>

From the chapter's sweep: in SP the first diverging learning rate is $2^1$ at width 64, $2^{-1}$ at 256 and $2^{-3}$ at 1024: the stability edge moves left with width. In μP it is $2^1$ at every width. The best learning rate sits just below the edge, which is why it moves in SP and not in μP.
</details>

<details><summary>14</summary>

Depth (handled by depth-μP: scaling residual branches by $1/\sqrt{L}$ and adjusting learning rates); batch size and number of training steps (follow separate empirical scaling rules, e.g. tuned on small runs and extrapolated, or the critical batch size); regularisation such as weight decay and dropout (usually retuned or scaled heuristically); data and tokeniser changes (not a width effect at all). Finite-width effects also remain: transfer is asymptotic, so very narrow proxies transfer less well.
</details>
