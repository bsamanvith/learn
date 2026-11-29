# The multivariable chain rule

The tour zoomed in on a curved map until it turned into a matrix, multiplied matrices to differentiate
compositions, summed over paths in a graph, and compared the two ends from which a product of
Jacobians can be multiplied. This text defines the derivative of a map between spaces of any
dimension, proves when partial derivatives are enough to have one, proves the chain rule and its
"sum over paths" form, and works out what forward and reverse mode cost.

Notation: vectors are bold, $\lVert\cdot\rVert$ is the Euclidean norm, and for a matrix it's the operator norm.
For $f: \mathbb R^n \to \mathbb R^m$, write $f = (f_1, \dots, f_m)$. $o(\lVert\mathbf h\rVert)$ means a quantity $\mathbf r(\mathbf h)$ with $\lVert\mathbf r(\mathbf h)\rVert/\lVert\mathbf h\rVert \to 0$ as $\mathbf h \to \mathbf 0$.

## 1. Hook: a million knobs, one number

A language model has a billion weights $\mathbf w$ and one number to make small, the loss $L(\mathbf w)$. Training
needs $\nabla L$, a billion partial derivatives, at every step. Computing them one at a time by
nudging each weight would cost a billion forward passes per step. In practice the whole gradient costs
about as much as two or three forward passes.

Both facts come from the chain rule. The network is a composition $L = \ell\circ f_D\circ\cdots\circ f_1$, so its derivative
is a product of $D + 1$ matrices. The order in which you multiply them is the difference between a
billion passes and three.

## 2. Intuition: zoom in until it's a matrix

In one variable, the derivative says that near $x$ the graph of $f$ looks like a line of slope $f'(x)$: zoom in,
and the curve straightens out. The same is true in any dimension. Near a point $\mathbf x$, a smooth map
$f: \mathbb R^n \to \mathbb R^m$ looks like a linear map. A small grid around $\mathbf x$ is sent to a slightly bent grid, and as
you zoom in the bending disappears faster than the grid shrinks, leaving a grid of parallelograms. A linear map is a matrix,
so the derivative of $f$ at $\mathbf x$ is an $m\times n$ matrix, the **Jacobian** $Df(\mathbf x)$.

Composition is now easy to picture. If $f$ is nearly the matrix $A$ near $\mathbf x$, and $g$ is nearly the matrix $B$
near $f(\mathbf x)$, then a small step $\mathbf h$ becomes $A\mathbf h$ after $f$ and $BA\mathbf h$ after $g$. So $g\circ f$ is nearly $BA$. That is
the whole chain rule. The one-variable rule $(g\circ f)' = g'(f(x))f'(x)$ is the $1\times1$ case.

Limits of the picture: "nearly linear" can fail even when every partial derivative exists (§7,
Example 2). And "nearly" means up to an error that is small *relative to* $\lVert\mathbf h\rVert$, not small in absolute terms.

## 3. Definition

**Derivative.** $f: U \to \mathbb R^m$, with $U \subseteq \mathbb R^n$ open, is **differentiable** at $\mathbf x \in U$ if there is a linear map, written as
an $m\times n$ matrix $Df(\mathbf x)$, with

$$
f(\mathbf x + \mathbf h) = f(\mathbf x) + Df(\mathbf x)\,\mathbf h + o(\lVert\mathbf h\rVert) \qquad (\mathbf h \to \mathbf 0).
$$

$Df(\mathbf x)$ is the **(total) derivative**, or **Jacobian matrix**. Theorem 1 shows its entries are the partial derivatives,
$[Df(\mathbf x)]_{ij} = \partial f_i/\partial x_j(\mathbf x)$. Row $i$ is the gradient of the component $f_i$, transposed. For a scalar function ($m = 1$) the
Jacobian is the row vector $\nabla f(\mathbf x)^\top$.

**Chain rule.** If $f$ is differentiable at $\mathbf x$ and $g$ is differentiable at $f(\mathbf x)$, then $g\circ f$ is differentiable at $\mathbf x$, and

$$
D(g\circ f)(\mathbf x) = Dg\big(f(\mathbf x)\big)\,Df(\mathbf x), \qquad \frac{\partial(g\circ f)_i}{\partial x_j} = \sum_{k=1}^m\frac{\partial g_i}{\partial y_k}\Big|_{f(\mathbf x)}\frac{\partial f_k}{\partial x_j}\Big|_{\mathbf x} .
$$

**Computation graph.** A directed acyclic graph whose nodes are variables. Each non-input node $v$ is a
differentiable function of its parents. The **local partial** on the edge $u \to v$ is $\partial v/\partial u$ with the other parents held
fixed. For an output $z$, the **adjoint** of a node is $\bar v = \partial z/\partial v$, the derivative of $z$ with respect to $v$ treated as an input.

## 4. Worked examples

### (a) The hot plate

$T = x^2y$ along $(\cos t, \sin t)$. $DT = (2xy,\ x^2)$ and $D\gamma = (-\sin t,\ \cos t)^\top$. At $t = \pi/4$, $x = y = \tfrac{\sqrt2}2$:

$$
\frac{dT}{dt} = 2\cdot\tfrac12\cdot\big(-\tfrac{\sqrt2}2\big) + \tfrac12\cdot\tfrac{\sqrt2}2 = -\tfrac{\sqrt2}4 \approx -0.3536 .
$$

Directly: $T(t) = \cos^2t\sin t$, $T' = -2\cos t\sin^2t + \cos^3t$, which at $\pi/4$ is $-2\big(\tfrac{\sqrt2}2\big)^3 + \big(\tfrac{\sqrt2}2\big)^3 = -0.3536$. ✓

### (b) Polar coordinates

$P(r, \theta) = (r\cos\theta, r\sin\theta)$ has

$$
DP = \begin{pmatrix}\cos\theta & -r\sin\theta \\ \sin\theta & r\cos\theta\end{pmatrix}, \qquad \det DP = r .
$$

For $g(x, y) = x^2 + y^2$, $D(g\circ P) = (2x, 2y)\,DP = (2x\cos\theta + 2y\sin\theta,\ -2xr\sin\theta + 2yr\cos\theta) = (2r, 0)$, as it must be,
since $g\circ P = r^2$.

### (c) A two-layer network, backwards

$\mathbf z = W_1\mathbf x$, $\mathbf h = \tanh\mathbf z$, $y = \mathbf w_2^\top\mathbf h$, $L = \tfrac12(y - t)^2$, with

$$
\mathbf x = \begin{pmatrix}1\\2\end{pmatrix}, \quad W_1 = \begin{pmatrix}0.5 & -0.3\\ 0.2 & 0.4\end{pmatrix}, \quad \mathbf w_2 = \begin{pmatrix}1\\-2\end{pmatrix}, \quad t = 0 .
$$

Forward: $\mathbf z = (-0.1, 1.0)$, $\mathbf h = (-0.09967, 0.76159)$, $y = -1.62286$, $L = 1.31683$.

Backward, multiplying Jacobians from the loss end, one adjoint at a time:

| adjoint | rule | value |
|---|---|---|
| $\bar y$ | $y - t$ | $-1.62286$ |
| $\bar{\mathbf h}$ | $\bar y\,\mathbf w_2$ | $(-1.62286,\ 3.24571)$ |
| $\bar{\mathbf z}$ | $\bar{\mathbf h}\odot(1 - \mathbf h^2)$ | $(-1.60674,\ 1.36312)$ |
| $\bar W_1$ | $\bar{\mathbf z}\,\mathbf x^\top$ | $\begin{pmatrix}-1.60674 & -3.21347\\ 1.36312 & 2.72623\end{pmatrix}$ |
| $\bar{\mathbf w}_2$ | $\bar y\,\mathbf h$ | $(0.16175,\ -1.23596)$ |
| $\bar{\mathbf x}$ | $W_1^\top\bar{\mathbf z}$ | $(-0.53074,\ 1.02727)$ |

The Jacobian of $\tanh$ is the diagonal matrix $\operatorname{diag}(1 - \mathbf h^2)$, so multiplying by it is an elementwise product.
No Jacobian bigger than a vector is ever formed. Central finite differences agree with $\bar W_1$ to 8 digits.

### (d) The product rule is two paths

$z = u\,v$ with $u = x^2$, $v = \sin x$. Two paths lead from $x$ to $z$:

$$
\frac{dz}{dx} = \underbrace{\frac{\partial z}{\partial u}\frac{du}{dx}}_{v\cdot2x} + \underbrace{\frac{\partial z}{\partial v}\frac{dv}{dx}}_{u\cdot\cos x} = 2x\sin x + x^2\cos x .
$$

At $x = 1$: $1.68294 + 0.54030 = 2.22324$. The product rule is the chain rule applied to $(x, x) \mapsto x\cdot x$.

### (e) Forward or reverse?

A map $\mathbb R^{1000} \to \mathbb R^{1000} \to \mathbb R^{1000} \to \mathbb R$ with dense Jacobians $J_1, J_2$ ($1000\times1000$) and $J_3$ ($1\times1000$). Left to
right, $(J_3J_2)J_1$: a row vector times two square matrices, $10^6 + 10^6 = 2\times10^6$ multiplications. Right to left,
$J_3(J_2J_1)$: a square matrix product first, $10^9$, then $10^6$. Reverse mode is 500 times cheaper, because
the output is one number.

## 5. Faded example

$f(x, y) = (x^2, xy)$ and $g(u, v) = \sin u + v^2$. Find $\nabla(g\circ f)$ at $(1, 1)$.

1. $Df(x, y) = \underline{\quad}$, so at $(1, 1)$, $Df = \underline{\quad}$, and $f(1, 1) = \underline{\quad}$.
2. $Dg(u, v) = \underline{\quad}$, evaluated at $f(1, 1)$: $\underline{\quad}$.
3. $D(g\circ f) = Dg\,Df = \underline{\quad}$.
4. Check by writing $g\circ f$ out: $\underline{\quad}$.

<details><summary>Check</summary>

1. $\begin{pmatrix}2x & 0\\ y & x\end{pmatrix}$, $\begin{pmatrix}2 & 0\\ 1 & 1\end{pmatrix}$, $(1, 1)$.
2. $(\cos u,\ 2v)$, so $(\cos1,\ 2) = (0.5403, 2)$.
3. $(2\cos1 + 2,\ 2) = (3.0806, 2)$.
4. $g\circ f = \sin(x^2) + x^2y^2$, gradient $(2x\cos x^2 + 2xy^2,\ 2x^2y) = (2\cos1 + 2, 2)$. ✓
</details>

## 6. Quick checks

1. What shape is the Jacobian of $f: \mathbb R^3 \to \mathbb R^2$?
2. Write the chain rule for $h(t) = f(\mathbf x(t))$ with $f: \mathbb R^n \to \mathbb R$.
3. A variable is used twice in a computation. How does that show up in its adjoint?
4. Why is the gradient of a scalar loss computed in reverse mode?

<details><summary>Answers</summary>

1. $2\times3$: one row per output, one column per input.
2. $h'(t) = \nabla f(\mathbf x(t))\cdot\mathbf x'(t)$.
3. As a sum: one term for each place it was used (each outgoing edge).
4. Reverse mode costs about one evaluation per *output*; forward mode about one per *input*. A loss has one output and many inputs.
</details>

## 7. Theory

**Theorem 1 (the derivative is unique, and made of partials).** If $f$ is differentiable at $\mathbf x$, then $Df(\mathbf x)$ is
unique, every partial derivative exists, and $[Df(\mathbf x)]_{ij} = \partial f_i/\partial x_j(\mathbf x)$. More generally the directional
derivative in direction $\mathbf u$ exists and equals $Df(\mathbf x)\mathbf u$.

*Proof.* Put $\mathbf h = t\mathbf u$ in the definition: $\big(f(\mathbf x + t\mathbf u) - f(\mathbf x)\big)/t = Df(\mathbf x)\mathbf u + o(|t|)/t \to Df(\mathbf x)\mathbf u$ as $t \to 0$. So the
directional derivative exists and equals $Df(\mathbf x)\mathbf u$. With $\mathbf u = \mathbf e_j$ the left side's $i$-th entry is $\partial f_i/\partial x_j$, and the
right side's is $[Df(\mathbf x)]_{ij}$. A matrix is determined by its action on the $\mathbf e_j$, so it's unique. ∎

**Example 2 (partial derivatives are not enough).** Let $f(x, y) = x^2y/(x^2 + y^2)$ with $f(0, 0) = 0$. Along any unit
vector $\mathbf u$, $f(t\mathbf u)/t = u_1^2u_2$, so every directional derivative at $\mathbf 0$ exists and $\partial_\mathbf uf(\mathbf 0) = u_1^2u_2$. Both partials are $0$.
If $f$ were differentiable, Theorem 1 would force $\partial_\mathbf uf(\mathbf 0) = (0, 0)\cdot\mathbf u = 0$ for every $\mathbf u$, but along $\mathbf u = (1, 1)/\sqrt2$ it is
$2^{-3/2} \approx 0.354$. So $f$ is not differentiable at $\mathbf 0$, though it is continuous and has every directional derivative. A
derivative must be *linear* in the direction, and $u_1^2u_2$ is not.

**Theorem 3 (continuous partials suffice).** If every $\partial f_i/\partial x_j$ exists near $\mathbf x$ and is continuous at $\mathbf x$, then $f$
is differentiable at $\mathbf x$.

*Proof.* It suffices to treat one component, so let $m = 1$. Move from $\mathbf x$ to $\mathbf x + \mathbf h$ one coordinate at a time through
$\mathbf p_0 = \mathbf x$, $\mathbf p_j = \mathbf x + h_1\mathbf e_1 + \dots + h_j\mathbf e_j$. On the $j$-th leg only $x_j$ changes, so by the one-variable mean value
theorem $f(\mathbf p_j) - f(\mathbf p_{j-1}) = h_j\,\partial_jf(\mathbf q_j)$ for some $\mathbf q_j$ on that leg. Then

$$
\Big|f(\mathbf x + \mathbf h) - f(\mathbf x) - \sum_jh_j\,\partial_jf(\mathbf x)\Big| = \Big|\sum_jh_j\big(\partial_jf(\mathbf q_j) - \partial_jf(\mathbf x)\big)\Big| \le \lVert\mathbf h\rVert\Big(\sum_j|\partial_jf(\mathbf q_j) - \partial_jf(\mathbf x)|^2\Big)^{1/2}
$$

by Cauchy–Schwarz. Each $\mathbf q_j \to \mathbf x$ as $\mathbf h \to \mathbf 0$, and the partials are continuous, so the bracket tends to $0$. ∎

This is why the condition is rarely checked in practice: the functions in a network (sums, products, $\tanh$,
$\exp$, $\log$, softmax) have continuous partials wherever they are defined. ReLU's kink at $0$ is the
exception (§8).

**Theorem 4 (chain rule).** If $f$ is differentiable at $\mathbf x$ and $g$ at $\mathbf y = f(\mathbf x)$, then $g\circ f$ is differentiable at $\mathbf x$ with
$D(g\circ f)(\mathbf x) = Dg(\mathbf y)\,Df(\mathbf x)$.

*Proof.* Write $A = Df(\mathbf x)$, $B = Dg(\mathbf y)$ and the two remainders

$$
f(\mathbf x + \mathbf h) = \mathbf y + A\mathbf h + \mathbf r(\mathbf h), \qquad g(\mathbf y + \mathbf k) = g(\mathbf y) + B\mathbf k + \mathbf s(\mathbf k),
$$

with $\lVert\mathbf r(\mathbf h)\rVert/\lVert\mathbf h\rVert \to 0$ and $\lVert\mathbf s(\mathbf k)\rVert/\lVert\mathbf k\rVert \to 0$ (set $\mathbf s(\mathbf 0) = \mathbf 0$). Put $\mathbf k = A\mathbf h + \mathbf r(\mathbf h)$. Then

$$
g(f(\mathbf x + \mathbf h)) = g(\mathbf y) + BA\mathbf h + \underbrace{B\mathbf r(\mathbf h) + \mathbf s(\mathbf k)}_{\text{remainder}} .
$$

First, $\lVert B\mathbf r(\mathbf h)\rVert \le \lVert B\rVert\lVert\mathbf r(\mathbf h)\rVert = o(\lVert\mathbf h\rVert)$. Second, $\lVert\mathbf k\rVert \le (\lVert A\rVert + 1)\lVert\mathbf h\rVert$ for small $\mathbf h$, so $\mathbf k \to \mathbf 0$ and

$$
\frac{\lVert\mathbf s(\mathbf k)\rVert}{\lVert\mathbf h\rVert} \le \frac{\lVert\mathbf s(\mathbf k)\rVert}{\lVert\mathbf k\rVert}\,(\lVert A\rVert + 1) \to 0
$$

(when $\mathbf k = \mathbf 0$ the term is $0$). So the remainder is $o(\lVert\mathbf h\rVert)$, and $BA$ is the derivative. ∎

**Theorem 5 (sum over paths).** In a computation graph with input $x$ and output $z$ (both scalars),

$$
\frac{\partial z}{\partial x} = \sum_{\text{paths } x = v_0 \to v_1 \to \dots \to v_\ell = z}\ \prod_{i=1}^\ell\frac{\partial v_i}{\partial v_{i-1}} .
$$

Equivalently, the adjoints satisfy $\bar z = 1$ and $\bar u = \sum_{v:\,u\to v}\bar v\,\dfrac{\partial v}{\partial u}$.

*Proof.* Order the nodes topologically. We prove the adjoint recursion, from which the path sum follows
by expanding it. Fix a node $u$ and perturb it by $\delta$, holding everything not downstream of $u$ fixed.
The children $v$ of $u$ change by $\frac{\partial v}{\partial u}\delta + o(\delta)$, and $z$ depends on $u$ only through its children (every path from $u$
to $z$ passes through one). By the chain rule (Theorem 4) applied to the map
$u \mapsto (\text{children of }u) \mapsto z$, $\bar u = \sum_v\frac{\partial z}{\partial v}\frac{\partial v}{\partial u}$, where $\partial z/\partial v$ is the derivative of $z$ with respect to $v$ with $v$'s own parents held fixed. That is
$\bar v$. Unrolling the recursion from $z$ backwards turns each term into a product along one path. ∎

The number of paths can be exponential in the depth: a chain of $D$ "diamonds" (each node feeding two nodes
that rejoin) has $2^D$ paths. The recursion visits each edge once. That is reverse mode.

**Theorem 6 (cost of the two modes).** Let $F = f_D\circ\cdots\circ f_1: \mathbb R^n \to \mathbb R^m$, and suppose a Jacobian–vector product $J_i\mathbf v$
and a vector–Jacobian product $\mathbf u^\top J_i$ each cost a constant multiple of evaluating $f_i$. Then

- **forward mode** computes $DF\,\mathbf v$ for one direction $\mathbf v$ in one sweep, $J_D(\cdots(J_2(J_1\mathbf v)))$, so the full Jacobian takes $n$ sweeps;
- **reverse mode** computes $\mathbf u^\top DF$ for one weighting $\mathbf u$ in one sweep, $((\mathbf u^\top J_D)J_{D-1})\cdots J_1$, so the full Jacobian takes $m$ sweeps.

For $m = 1$, the whole gradient costs a constant times one evaluation of $F$, independently of $n$.

*Proof.* Each sweep is $D$ products of the stated kind. The $j$-th column of $DF$ is $DF\,\mathbf e_j$, and the $i$-th row is $\mathbf e_i^\top DF$. ∎

The hypothesis holds for the operations networks are made of. For $\mathbf h = \sigma(W\mathbf x)$ the VJP with an incoming $\bar{\mathbf h}$ is
$\bar{\mathbf x} = W^\top(\sigma'\odot\bar{\mathbf h})$, one matrix–vector product, the same as the forward pass. That the constant is small
and independent of $n$ is the **cheap gradient principle** (Baur and Strassen 1983 for arithmetic circuits;
Griewank and Walther ch. 4). The price is memory: reverse mode needs the forward pass's intermediate
values, in reverse order, so it stores them.

### Going deeper

- **Beyond $\mathbb R^n$.** The definition works verbatim between normed spaces (the *Fréchet derivative*), and
  Theorem 4's proof only used norms. That is how one differentiates with respect to a whole matrix
  ([matrix calculus](/math/calculus/matrix-calculus/)) or a function (the calculus of variations).
- **Dual numbers.** Forward mode is arithmetic in $\mathbb R[\varepsilon]/(\varepsilon^2)$: evaluate $f(x + \varepsilon)$ and read off $f(x) + f'(x)\varepsilon$, since
  $(a + b\varepsilon)(c + d\varepsilon) = ac + (ad + bc)\varepsilon$ is the product rule.
- **The best order.** For a chain, the cheapest bracketing of $J_D\cdots J_1$ is the classical *matrix-chain ordering*
  problem, solved by dynamic programming in $O(D^3)$ (the tour's green bar). For a general graph, finding
  the cheapest elimination order is NP-complete (Naumann 2008).
- **Memory.** Checkpointing stores only some forward values and recomputes the rest during the
  backward sweep; with $O(\log D)$ checkpoints the recomputation is only a $\log D$ factor (Griewank's "revolve").
- **Higher derivatives.** The second derivative of a composition is not a product: Faà di Bruno's formula
  adds a term $Dg\,D^2f$. See [Jacobians and Hessians](/math/calculus/jacobians-and-hessians/).
- **The inverse function theorem.** If $Df(\mathbf x)$ is invertible and $f$ is $C^1$, then $f$ is invertible near $\mathbf x$ with
  $D(f^{-1}) = (Df)^{-1}$, which the chain rule gives once you know the inverse is differentiable.

## 8. Pitfalls

- **Partial versus total.** For $f(x, y(x))$, $\partial f/\partial x$ holds $y$ fixed, while $df/dx = \partial f/\partial x + \frac{\partial f}{\partial y}y'(x)$ follows the path. Writing
  $\partial$ when you mean $d$ drops a path.
- **A variable used twice.** Weight sharing (a convolution, a tied embedding, an RNN's repeated
  weights) means several edges leave the same node, and its adjoint is the *sum* of their contributions.
  Overwriting instead of accumulating is a classic hand-written backprop bug.
- **Shapes and transposes.** The Jacobian of a scalar function is a *row*; the gradient is the column
  $\nabla f = Df^\top$. In backprop the adjoints are rows multiplied on the left, which in column form becomes
  $\bar{\mathbf x} = J^\top\bar{\mathbf y}$. If the shapes don't match, a transpose is missing.
- **Partials existing is not differentiability.** Example 2. In practice: frameworks report a "gradient" for ReLU at $0$
  (usually $0$), which is a convention, not a derivative. It is harmless because the kink has measure zero.
- **Forward mode is not wrong, just expensive for losses.** For a map with few inputs and many outputs
  (a sensitivity analysis of a simulation with respect to three parameters) forward mode wins.

## 9. Simulation

[`sims/chain_rule.py`](/math/calculus/multivariable-chain-rule/sims/chain_rule/) checks the hot plate, the polar example, the
faded example and Example 2's failure of linearity, runs the two-layer network forward and backward
against finite differences, builds a tiny reverse-mode autodiff (forty lines) that differentiates the tour's
$z = a\sin b$, and times forward against reverse mode on a deep chain.

## 12. Connections

- **← <Ref to="math/calculus/gradients">gradients</Ref>:** the gradient is the transposed Jacobian of a scalar function, and the hot plate is a directional derivative along a curve.
- **← <Ref to="math/linalg/matrices-as-maps">matrices as maps</Ref>:** the chain rule is the statement that composing linear maps multiplies their matrices, applied to the best linear approximations.
- **→ <Ref to="ml/nn/backpropagation">backpropagation</Ref>:** Example (c) is backprop for a two-layer network, and Theorem 5's adjoint recursion is backprop on any graph.
- **→ <Ref to="computing/autodiff/forward-and-reverse-mode">forward and reverse mode</Ref>:** Theorem 6, implemented with dual numbers and a tape.
- **→ [Jacobians and Hessians](/math/calculus/jacobians-and-hessians/)** and **[matrix calculus](/math/calculus/matrix-calculus/)**: the Jacobian studied for its own sake, and gradients with respect to whole matrices.

## Further reading

- Hubbard and Hubbard, *Vector Calculus, Linear Algebra, and Differential Forms*, §1.7–1.9: the derivative as a linear map, done carefully.
- Deisenroth, Faisal and Ong, *Mathematics for Machine Learning*, ch. 5: the same in ML notation, ending with backpropagation.
- Baydin, Pearlmutter, Radul and Siskind, "Automatic differentiation in machine learning: a survey" (JMLR 2018).
- Griewank and Walther, *Evaluating Derivatives*, ch. 3–4: the theory of forward and reverse mode, with costs.
- Spivak, *Calculus on Manifolds*, ch. 2: every proof, in thirty pages.
