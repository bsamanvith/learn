# Matrix calculus

The tour introduced one convention (a gradient has the shape of its variable), one technique (write
the differential, rearrange it into a trace, read off the gradient) and one test (finite differences). This
text proves that the technique always works, derives the differentials of products, inverses and
determinants, works through the gradients that appear in every network, explains vector–Jacobian
products as the chain rule in matrix form, and analyses the error of a numerical gradient check.

Notation: $\langle A, B\rangle = \operatorname{tr}(A^\top B) = \sum_{ij}A_{ij}B_{ij}$ is the **Frobenius inner product** of two matrices of the same
shape, and $\lVert A\rVert_F^2 = \langle A, A\rangle$. $\odot$ is the elementwise product. $\varepsilon = 2^{-52} \approx 2.2\times10^{-16}$ is machine epsilon in double
precision. All functions here are differentiable on the open sets where they are defined (for $\log\det$,
the matrices with positive determinant).

## 1. Hook: one formula for every layer

A fully connected layer maps a batch $X$ ($n\times d$) through weights $W$ ($K\times d$) to $Z = XW^\top$. Training needs
$\nabla_WL$: $Kd$ numbers, each a sum over the batch. Written with indices,

$$
\frac{\partial L}{\partial W_{kj}} = \sum_{i,k'}\frac{\partial L}{\partial Z_{ik'}}\frac{\partial Z_{ik'}}{\partial W_{kj}} = \sum_i\frac{\partial L}{\partial Z_{ik}}X_{ij},
$$

which, once you spot it, is the $(k, j)$ entry of $G^\top X$ with $G = \nabla_ZL$. Index bookkeeping like this is
where gradients go wrong. The trace method below gets $\nabla_WL = G^\top X$ in one line, without indices, and
works the same way for a log-determinant, an inverse or an attention layer.

## 2. Intuition: a gradient is what you dot with a nudge

In one variable, $df = f'(x)\,dx$: the derivative is the number that turns a small change of input into the
change of output. For a function of a vector, $df = \nabla f\cdot d\mathbf x$: the gradient is the vector you dot with the
nudge. For a function of a matrix, the "dot product" of two matrices is $\sum_{ij}A_{ij}B_{ij} = \operatorname{tr}(A^\top B)$, so

$$
df = \operatorname{tr}\big(\nabla_Xf^\top\,dX\big).
$$

That gives a recipe. Compute $df$ using rules like the product rule (keeping the order of matrix
factors, since $AB \ne BA$). Massage it into the shape $\operatorname{tr}(G^\top dX)$ using the facts that a scalar is its own trace,
$\operatorname{tr}(A^\top) = \operatorname{tr}A$, and the trace is unchanged by cyclic shifts. Whatever sits in the place of $G$ is the gradient.

Limits of the picture: the recipe gives gradients of *scalar* functions. For a matrix-valued function of a
matrix, the derivative is a linear map between matrix spaces (a 4-index object), and the useful thing to
compute is its action on a direction or its transpose's action on an incoming gradient (§7, Theorem 6).

## 3. Definition

**Gradient.** For $f: \mathbb R^{m\times n} \to \mathbb R$ differentiable at $X$, the **gradient** $\nabla_Xf \in \mathbb R^{m\times n}$ is the matrix with
$(\nabla_Xf)_{ij} = \partial f/\partial X_{ij}$. Equivalently (Theorem 1) it is the unique matrix $G$ with

$$
f(X + H) = f(X) + \langle G, H\rangle + o(\lVert H\rVert_F).
$$

**Differential.** The **differential** $df = \langle\nabla_Xf, dX\rangle$ is the linear part of the change of $f$, where $dX$ stands for an
arbitrary direction. For matrix-valued $F$, $dF$ is the linear part of $F(X + dX) - F(X)$, a matrix depending
linearly on $dX$. Differentials compose by the chain rule: if $Y = F(X)$ then $df(Y) = \langle\nabla_Yf, dY\rangle$ with $dY = dF$.

**Vector–Jacobian product.** For $Y = F(X)$ and an incoming gradient $\bar Y = \nabla_YL$ of some scalar $L$, the
**VJP** is $\bar X = \nabla_XL$, defined by $\langle\bar Y, dY\rangle = \langle\bar X, dX\rangle$ for all $dX$. In vector form, $\bar{\mathbf x} = J^\top\bar{\mathbf y}$.

## 4. Worked examples

### (a) Least squares

$f(\mathbf w) = \lVert X\mathbf w - \mathbf y\rVert^2 = \mathbf r^\top\mathbf r$ with $\mathbf r = X\mathbf w - \mathbf y$. Then $d\mathbf r = X\,d\mathbf w$ and $df = d\mathbf r^\top\mathbf r + \mathbf r^\top d\mathbf r = 2\mathbf r^\top X\,d\mathbf w$, so

$$
\nabla_\mathbf wf = 2X^\top(X\mathbf w - \mathbf y).
$$

Setting it to zero gives the normal equations $X^\top X\mathbf w = X^\top\mathbf y$. Differentiating again,
$d(\nabla f) = 2X^\top X\,d\mathbf w$: the Hessian is $2X^\top X$.

### (b) Quadratic forms and traces

- $f = \mathbf w^\top M\mathbf w$: $df = d\mathbf w^\top M\mathbf w + \mathbf w^\top M\,d\mathbf w = \mathbf w^\top(M + M^\top)\,d\mathbf w$, so $\nabla f = (M + M^\top)\mathbf w$, which is $2M\mathbf w$ for symmetric $M$.
- $f = \operatorname{tr}(BWC)$: $df = \operatorname{tr}(B\,dW\,C) = \operatorname{tr}(CB\,dW)$, so $G^\top = CB$ and $\nabla_Wf = B^\top C^\top$.
- $f = \mathbf a^\top X\mathbf b$: $df = \mathbf a^\top dX\,\mathbf b = \operatorname{tr}(\mathbf b\mathbf a^\top dX)$, so $\nabla_Xf = \mathbf a\mathbf b^\top$.
- $f = \lVert AXB - C\rVert_F^2$: with $R = AXB - C$, $df = 2\operatorname{tr}(R^\top A\,dX\,B) = 2\operatorname{tr}(BR^\top A\,dX)$, so $\nabla_Xf = 2A^\top RB^\top$.

### (c) A linear layer

$Z = XW^\top$ feeds a scalar loss with $G = \nabla_ZL$. Then

$$
dL = \operatorname{tr}(G^\top dZ) = \operatorname{tr}(G^\top X\,dW^\top) + \operatorname{tr}(G^\top dX\,W^\top).
$$

For the first term, transpose inside the trace: $\operatorname{tr}(G^\top X\,dW^\top) = \operatorname{tr}(dW\,X^\top G) = \operatorname{tr}\big((G^\top X)^\top dW\big)$, so $\nabla_WL = G^\top X$. For the
second, cycle: $\operatorname{tr}(W^\top G^\top dX) = \operatorname{tr}\big((GW)^\top dX\big)$, so $\nabla_XL = GW$. Shapes: $G^\top X$ is $(K\times n)(n\times d) = K\times d$ like $W$, and
$GW$ is $(n\times K)(K\times d) = n\times d$ like $X$. ✓ The bias $\mathbf b$ in $Z = XW^\top + \mathbf 1\mathbf b^\top$ gets $\nabla_\mathbf bL = G^\top\mathbf 1$, the column sums of $G$.

### (d) Softmax with cross-entropy

$L = -\log p_y$ with $p_i = e^{z_i}/\sum_je^{z_j}$. Write $L = \log\sum_je^{z_j} - z_y$. Then

$$
dL = \frac{\sum_je^{z_j}dz_j}{\sum_je^{z_j}} - dz_y = (\mathbf p - \mathbf e_y)^\top d\mathbf z \quad\Longrightarrow\quad \nabla_\mathbf zL = \mathbf p - \mathbf e_y .
$$

For $\mathbf z = (2, 1, 0.1)$ and $y = 1$: $\mathbf p = (0.659, 0.242, 0.099)$, $L = 0.417$, gradient $(-0.341, 0.242, 0.099)$. Over a batch with
one-hot labels $Y$, $\nabla_ZL = (P - Y)/n$ for the mean loss, and (c) then gives the gradient of softmax regression,
$\nabla_WL = (P - Y)^\top X/n$.

### (e) Attention scores

$S = QK^\top/\sqrt d$ with an incoming $G = \nabla_SL$. This is (c) twice: $\nabla_QL = GK/\sqrt d$ and $\nabla_KL = G^\top Q/\sqrt d$. The
sim checks both against finite differences (agreement to $3\times10^{-10}$).

### (f) The covariance of a Gaussian

For zero-mean data $\mathbf x_1, \dots, \mathbf x_n$, the negative log-likelihood of $\mathcal N(\mathbf 0, \Sigma)$ is, up to a constant,

$$
L(\Sigma) = \frac n2\log\det\Sigma + \frac12\operatorname{tr}(\Sigma^{-1}K), \qquad K = \sum_i\mathbf x_i\mathbf x_i^\top .
$$

By the log-det and inverse rules,

$$
dL = \frac n2\operatorname{tr}(\Sigma^{-1}d\Sigma) - \frac12\operatorname{tr}(\Sigma^{-1}d\Sigma\,\Sigma^{-1}K) = \frac12\operatorname{tr}\Big(\big(n\Sigma^{-1} - \Sigma^{-1}K\Sigma^{-1}\big)d\Sigma\Big).
$$

This vanishes for every symmetric $d\Sigma$ exactly when $n\Sigma^{-1} = \Sigma^{-1}K\Sigma^{-1}$, that is, $\hat\Sigma = K/n$: the maximum-likelihood
covariance is the sample covariance.

## 5. Faded example

Find $\nabla_X$ of $f(X) = \operatorname{tr}(X^\top AX)$ for a square matrix $A$.

1. $df = \operatorname{tr}(\underline{\quad}) + \operatorname{tr}(\underline{\quad})$ by the product rule.
2. The first term equals $\operatorname{tr}(\underline{\quad}\;dX)$ after transposing inside the trace.
3. So $df = \operatorname{tr}\big(\underline{\quad}\;dX\big)$ and $\nabla_Xf = \underline{\quad}$.
4. Shape check for $X \in \mathbb R^{m\times n}$, $A \in \mathbb R^{m\times m}$: $\underline{\quad}$.

<details><summary>Check</summary>

1. $\operatorname{tr}(dX^\top AX) + \operatorname{tr}(X^\top A\,dX)$.
2. $\operatorname{tr}(dX^\top AX) = \operatorname{tr}(X^\top A^\top dX)$.
3. $\operatorname{tr}\big(X^\top(A + A^\top)dX\big)$, so $G^\top = X^\top(A + A^\top)$ and $\nabla_Xf = (A + A^\top)X$.
4. $(m\times m)(m\times n) = m\times n$, the shape of $X$. ✓
</details>

## 6. Quick checks

1. What is $\nabla_X\operatorname{tr}(X)$? And $\nabla_X\lVert X\rVert_F^2$?
2. Differentiate $X^{-1}$.
3. What is the VJP of $\mathbf y = \sigma(\mathbf x)$ (elementwise) with incoming $\bar{\mathbf y}$?
4. Why is the one-sided difference $(f(x + h) - f(x))/h$ a poor gradient check?

<details><summary>Answers</summary>

1. $I$; $2X$.
2. $-X^{-1}\,dX\,X^{-1}$.
3. $\bar{\mathbf x} = \sigma'(\mathbf x)\odot\bar{\mathbf y}$.
4. Its truncation error is $O(h)$, not $O(h^2)$; the best it can do is about $\sqrt\varepsilon \approx 10^{-8}$ relative error, against about $10^{-11}$ for the central difference.
</details>

## 7. Theory

**Theorem 1 (the gradient is the Riesz representative).** $\langle\cdot,\cdot\rangle$ is an inner product on $\mathbb R^{m\times n}$, and every
linear functional $\ell$ on $\mathbb R^{m\times n}$ is $\ell(H) = \langle G, H\rangle$ for exactly one $G$, namely $G_{ij} = \ell(E_{ij})$. Consequently $f$ is
differentiable at $X$ with gradient $G$ if and only if $f(X + H) = f(X) + \langle G, H\rangle + o(\lVert H\rVert_F)$, and then $G_{ij} = \partial f/\partial X_{ij}$.

*Proof.* $\langle A, B\rangle = \sum A_{ij}B_{ij}$ is the dot product of the matrices flattened to vectors, so it is an inner product. A
linear $\ell$ is determined by its values on the basis $E_{ij}$, and $\ell(H) = \sum_{ij}H_{ij}\ell(E_{ij}) = \langle G, H\rangle$. If also $\ell = \langle G', \cdot\rangle$ then
$\langle G - G', H\rangle = 0$ for $H = G - G'$, so $G = G'$. The last claim is the definition of the derivative in $\mathbb R^{mn}$ with
Theorem 1 of the [chain rule chapter](/math/calculus/multivariable-chain-rule/). ∎

This is why the recipe is safe: however you rearrange $df$, if you reach $\operatorname{tr}(G^\top dX)$ with $G$ independent of $dX$, that
$G$ *is* the gradient. There is no second answer.

**Lemma 2 (trace identities).** $\operatorname{tr}(AB) = \operatorname{tr}(BA)$ whenever both products are square; hence
$\operatorname{tr}(ABC) = \operatorname{tr}(BCA) = \operatorname{tr}(CAB)$. Also $\operatorname{tr}(A^\top) = \operatorname{tr}A$ and $\operatorname{tr}(A^\top B) = \operatorname{tr}(B^\top A) = \operatorname{tr}(AB^\top)$.

*Proof.* $\operatorname{tr}(AB) = \sum_i\sum_jA_{ij}B_{ji} = \sum_j\sum_iB_{ji}A_{ij} = \operatorname{tr}(BA)$. The rest follows. ∎

Note what is *not* allowed: $\operatorname{tr}(ABC) \ne \operatorname{tr}(ACB)$ in general. Only cyclic shifts.

**Theorem 3 (rules for differentials).** For differentiable matrix functions and constant $A$, $B$:

1. $d(AXB) = A\,dX\,B$ and $d(X + Y) = dX + dY$;
2. $d(XY) = dX\,Y + X\,dY$;
3. $d(X^\top) = (dX)^\top$, $d\operatorname{tr}X = \operatorname{tr}dX$;
4. $d(X^{-1}) = -X^{-1}\,dX\,X^{-1}$ for invertible $X$;
5. $d\det X = \det X\,\operatorname{tr}(X^{-1}dX)$ (Jacobi's formula), so $d\log\det X = \operatorname{tr}(X^{-1}dX)$ and $\nabla_X\log\det X = X^{-\top}$;
6. $d\,\sigma(X) = \sigma'(X)\odot dX$ for a function $\sigma$ applied elementwise.

*Proof.* (1)–(3) and (6) are linearity and the one-variable rules entry by entry; for (2),
$(X + dX)(Y + dY) - XY = dX\,Y + X\,dY + dX\,dY$ and the last term is second order. (4): differentiate $XX^{-1} = I$
with (2): $dX\,X^{-1} + X\,d(X^{-1}) = 0$, and solve. (5): for small $E$, expand $\det(I + E)$ as a sum over
permutations. The identity permutation contributes $\prod(1 + E_{ii}) = 1 + \operatorname{tr}E + O(\lVert E\rVert^2)$, and every other permutation
moves at least two indices, so contributes a product of at least two entries of $E$, which is $O(\lVert E\rVert^2)$.
So $\det(I + E) = 1 + \operatorname{tr}E + O(\lVert E\rVert^2)$, and

$$
\det(X + dX) = \det X\,\det(I + X^{-1}dX) = \det X\,\big(1 + \operatorname{tr}(X^{-1}dX)\big) + O(\lVert dX\rVert^2). \qquad ∎
$$

**Theorem 4 (vectorisation).** $\operatorname{vec}$ stacks the columns of a matrix. Then
$\operatorname{vec}(AXB) = (B^\top\otimes A)\operatorname{vec}X$, so the Jacobian of $X \mapsto AXB$ is the Kronecker product $B^\top\otimes A$.

*Proof.* Column $j$ of $AXB$ is $AX\mathbf b_j = \sum_kB_{kj}A\mathbf x_k$, where $\mathbf x_k$ is column $k$ of $X$. In block form that is row $j$ of
$B^\top\otimes A$ (blocks $B_{kj}A$) times $\operatorname{vec}X$. ∎

Theorem 4 says why nobody builds these Jacobians: for $W \mapsto XW^\top$ with a batch of $n = 512$ and $d = K = 4096$
the Jacobian has $512\cdot4096\times4096\cdot4096 \approx 3.5\times10^{13}$ entries, while the VJP of (c) costs one matrix product.

**Theorem 5 (second differential and Hessian).** If $d(df) = \langle dX, \mathcal H[dX]\rangle$ for a linear map $\mathcal H$ when $dX$ is
held fixed (so $d^2X = 0$), then $\mathcal H$ is the Hessian of $f$ at $X$ viewed as a symmetric linear map on matrices, and
$f(X + H) = f(X) + \langle\nabla f, H\rangle + \tfrac12\langle H, \mathcal H[H]\rangle + o(\lVert H\rVert^2)$ when $f$ is $C^2$.

*Proof.* In flattened coordinates, $d(df) = \sum_{ij,kl}\frac{\partial^2f}{\partial X_{ij}\partial X_{kl}}dX_{ij}dX_{kl}$ is the Hessian quadratic form, and the
expansion is Taylor's theorem in $\mathbb R^{mn}$ ([Taylor series](/math/calculus/taylor-series/)). ∎

Example: for $f = \tfrac12\lVert X\mathbf w - \mathbf y\rVert^2$, $df = \mathbf r^\top X\,d\mathbf w$ and $d(df) = d\mathbf w^\top X^\top X\,d\mathbf w$, so the Hessian is $X^\top X$. For
$f = -\log\det\Sigma$, $d(df) = d\big(-\operatorname{tr}(\Sigma^{-1}d\Sigma)\big) = \operatorname{tr}(\Sigma^{-1}d\Sigma\,\Sigma^{-1}d\Sigma) > 0$ for symmetric $d\Sigma \ne 0$ and $\Sigma \succ 0$: $-\log\det$
is strictly convex on positive definite matrices.

**Theorem 6 (backpropagation is a chain of VJPs).** Let $L = \ell(F_D(\cdots F_1(X_0)))$ with intermediate $X_k = F_k(X_{k-1})$.
Set $\bar X_D = \nabla_{X_D}\ell$ and let $\bar X_{k-1}$ be the VJP of $F_k$ at $X_{k-1}$ with $\bar X_k$. Then $\bar X_k = \nabla_{X_k}L$ for every $k$.

*Proof.* Backwards induction. Assume $\bar X_k = \nabla_{X_k}L$, so $dL = \langle\bar X_k, dX_k\rangle$ for perturbations entering at $X_k$. A
perturbation $dX_{k-1}$ causes $dX_k = dF_k$, and by definition of the VJP $\langle\bar X_k, dF_k\rangle = \langle\bar X_{k-1}, dX_{k-1}\rangle$. So
$dL = \langle\bar X_{k-1}, dX_{k-1}\rangle$, and by Theorem 1, $\bar X_{k-1} = \nabla_{X_{k-1}}L$. ∎

**Theorem 7 (error of finite differences).** Suppose $|f''| \le M_2$ and $|f'''| \le M_3$ near $x$, and each evaluation of $f$
returns $f(1 + \delta)$ with $|\delta| \le \varepsilon$. Then

$$
\Big|\frac{\tilde f(x + h) - \tilde f(x)}{h} - f'(x)\Big| \le \frac{M_2h}{2} + \frac{2\varepsilon|f|}{h}, \qquad \Big|\frac{\tilde f(x + h) - \tilde f(x - h)}{2h} - f'(x)\Big| \le \frac{M_3h^2}{6} + \frac{\varepsilon|f|}{h},
$$

to first order in $\varepsilon$, with $|f|$ the size of $f$ near $x$. The bounds are smallest at $h^* = 2\sqrt{\varepsilon|f|/M_2}$ (error about $2\sqrt{\varepsilon|f|M_2}$) and at
$h^* = (3\varepsilon|f|/M_3)^{1/3}$ (error of order $\varepsilon^{2/3}$).

*Proof.* Taylor with remainder: $f(x \pm h) = f(x) \pm hf'(x) + \tfrac{h^2}2f''(x) \pm \tfrac{h^3}6f'''(\xi_\pm)$. The one-sided quotient therefore
differs from $f'(x)$ by $\tfrac h2f''(\xi)$; in the central quotient the $h^2$ terms cancel and the difference is
$\tfrac{h^2}{12}(f'''(\xi_+) + f'''(\xi_-))$, at most $M_3h^2/6$. The rounding errors in the two evaluations are at most $\varepsilon|f|$ each, divided by
$h$ or $2h$. Minimise $ah + b/h$ at $h = \sqrt{b/a}$ and $ah^2 + b/h$ at $h = (b/2a)^{1/3}$. ∎

For $f = \sin$ at $x = 1$ ($|f| = 0.84$, $M_3 \approx \cos1 = 0.54$): $h^* \approx 1.0\times10^{-5}$ and the error bound is about $3\times10^{-11}$, which the sim
confirms. The one-sided difference bottoms out near $h \approx 3\times10^{-8}$ at about $2.5\times10^{-8}$.

### Going deeper

- **The complex step.** For $f$ analytic and real on the real line, $f(x + ih) = f(x) + ihf'(x) - \tfrac{h^2}2f''(x) - \tfrac{ih^3}6f'''(x) + \dots$, so
  $\operatorname{Im}f(x + ih)/h = f'(x) - \tfrac{h^2}6f'''(x) + \dots$ with **no subtraction**. Take $h = 10^{-20}$ and the error is below machine precision
  (Squire and Trapp 1998). It needs code that accepts complex numbers, and fails on $|x|$, $\max$ and anything
  that isn't analytic.
- **Layouts.** Some texts use "numerator layout" (the derivative of a scalar by a column vector is a row). This
  chapter uses the layout every deep-learning framework uses: gradients have the shape of the variable.
  Tables from different sources differ by transposes for this reason.
- **Eigenvalues.** For symmetric $A$ with a simple eigenvalue $\lambda$ and unit eigenvector $\mathbf q$: $d\lambda = \mathbf q^\top dA\,\mathbf q$, so
  $\nabla_A\lambda = \mathbf q\mathbf q^\top$. The derivative of the eigenvector blows up like $1/(\lambda_i - \lambda_j)$ as eigenvalues collide, which is why
  backpropagating through an SVD or eigendecomposition is numerically delicate.
- **Matrix functions.** The derivative of $\exp(X)$ or $X^{1/2}$ is a linear map with its own formula (Daleckii–Krein,
  or the integral $d\,e^X = \int_0^1e^{sX}dX\,e^{(1-s)X}ds$). Magnus and Neudecker develop the general theory.
- **Implicit layers.** If $\mathbf z^*$ solves $g(\mathbf z, \theta) = 0$, the implicit function theorem gives
  $\partial\mathbf z^*/\partial\theta = -(\partial_\mathbf zg)^{-1}\partial_\theta g$, and the VJP needs one linear solve with $(\partial_\mathbf zg)^\top$. Deep equilibrium models and
  differentiable optimisation layers are built on this.

## 8. Pitfalls

- **Dropping the order.** $d(X^2) = dX\,X + X\,dX$, not $2X\,dX$, unless $X$ and $dX$ commute.
- **Non-cyclic permutations.** $\operatorname{tr}(ABC) = \operatorname{tr}(CAB)$, but $\operatorname{tr}(ABC) \ne \operatorname{tr}(BAC)$.
- **Symmetric variables.** If $\Sigma$ is constrained to be symmetric, the gradient over symmetric matrices is the
  symmetric part of the unconstrained one. Tables sometimes give $2G - \operatorname{diag}(G)$, which describes the
  derivative with respect to the independent entries, a different thing. Use the unconstrained gradient
  and symmetrise.
- **Softmax overflow.** Compute $\log\sum e^{z_j}$ as $m + \log\sum e^{z_j - m}$ with $m = \max z$. The gradient $\mathbf p - \mathbf e_y$ is unchanged.
- **Gradient checks in single precision.** With $\varepsilon \approx 6\times10^{-8}$ the central difference bottoms out near $10^{-5}$, so
  check gradients in double precision, on a small input, with random (not symmetric or zero) values.

## 9. Simulation

[`sims/matrix_calculus.py`](/math/calculus/matrix-calculus/sims/matrix_calculus/) checks every gradient in §4 and the faded
example against central differences, verifies Jacobi's formula and the vectorisation identity, shows that
the Gaussian NLL's gradient vanishes at the sample covariance, checks a two-layer VJP against the explicit
Jacobian, and tabulates the error of the one-sided, central and complex-step derivatives against $h$.

## 12. Connections

- **← <Ref to="math/calculus/multivariable-chain-rule">the chain rule</Ref>** and **<Ref to="math/calculus/gradients">gradients</Ref>:** this chapter is the chain rule with matrices as variables.
- **→ <Ref to="ml/nn/backpropagation">backpropagation</Ref>:** Theorem 6, with the VJPs of (c) and (d).
- **→ <Ref to="ml/classical/softmax-regression">softmax regression</Ref>:** its gradient is (d) combined with (c).
- **→ <Ref to="math/statistics/likelihood">likelihood</Ref>:** (f) is the matrix version of $\hat\sigma^2 = \frac1n\sum x_i^2$.
- **→ <Ref to="ml/arch/attention">attention</Ref>:** (e) is the backward pass of the attention scores.
- **→ [Jacobians and Hessians](/math/calculus/jacobians-and-hessians/):** Theorem 5 computes Hessians the same way.

## Further reading

- Minka, "Old and new matrix algebra useful for statistics" (2000): the differential-and-trace method in a few pages.
- Petersen and Pedersen, *The Matrix Cookbook*: a table of identities to check your answers against.
- Magnus and Neudecker, *Matrix Differential Calculus with Applications in Statistics and Econometrics*: the rigorous treatment.
- Deisenroth, Faisal and Ong, *Mathematics for Machine Learning*, ch. 5.
- Squire and Trapp, "Using complex variables to estimate derivatives of real functions" (SIAM Review 1998).
