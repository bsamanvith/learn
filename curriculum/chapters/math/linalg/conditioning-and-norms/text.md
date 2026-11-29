# Norms and conditioning

The tour met a linear system that turned a $0.0001$ change in the data into a 100% change in the
answer, and a gradient descent that crawled because its bowl was stretched. Both are measured by
one number, the condition number. This text defines vector and matrix norms properly, proves
that all norms on $\mathbb R^n$ are equivalent, computes the common operator norms, proves the
perturbation bounds for linear systems (for errors in $\mathbf b$ and in $A$), shows that $1/\kappa$ is
the distance to singularity, and proves the $(\kappa - 1)/(\kappa + 1)$ rate of gradient descent on a
quadratic and how preconditioning beats it.

Notation: $A \in \mathbb R^{n\times n}$ is invertible unless said otherwise, with singular values
$\sigma_1 \ge \dots \ge \sigma_n > 0$. For symmetric positive definite $H$, $\lambda_{\max}$ and $\lambda_{\min}$ are its extreme eigenvalues.

## 1. Hook: the answer that wasn't there

You measure $\mathbf b$ to five significant figures and solve $A\mathbf x = \mathbf b$ in double precision, sixteen figures.
How many figures of $\mathbf x$ can you trust? It isn't five, and it isn't sixteen. For

$$
B = \begin{pmatrix} 1 & 1 \\ 1 & 1.0001\end{pmatrix}
$$

it's *none*: changing $\mathbf b$ from $(2, 2.0001)$ to $(2, 2.0002)$, a relative change of $3.5\times10^{-5}$, moves $\mathbf x$ from $(1, 1)$
to $(0, 2)$. The arithmetic was exact both times. The sensitivity is a property of $B$, the same for every algorithm, and the
condition number $\kappa(B) \approx 40{,}000$ predicts it. The way to trust a computed answer is to know $\kappa$.

## 2. Intuition: a map that squashes one direction

$A$ maps the unit sphere to an ellipsoid with semi-axes $\sigma_1 \ge \dots \ge \sigma_n$ (<Ref to="math/linalg/svd#geometry">the SVD's geometry</Ref>). Solving
$A\mathbf x = \mathbf b$ runs that map backwards, and $A^{-1}$ stretches by $1/\sigma_n$ in the direction $A$ squashed most. So:

- An error in $\mathbf b$ along $\mathbf u_n$ is magnified by $1/\sigma_n$ in $\mathbf x$.
- A right-hand side along $\mathbf u_1$ gives the smallest possible $\mathbf x$, of size $\lVert\mathbf b\rVert/\sigma_1$.

The worst *relative* amplification is the ratio of the two, $\sigma_1/\sigma_n = \kappa$. When the columns of $A$ are nearly parallel, the
ellipse is a thin cigar and $\kappa$ is large. That's the whole story; the rest is making it precise and
measuring size in other ways.

The same picture explains gradient descent. A quadratic bowl with Hessian $H$ is steep along one eigenvector and shallow along
another. One step size has to serve both: small enough not to overshoot in the steep direction, so too small to make progress
in the shallow one.

## 3. Definition

**Norm.** A function $\lVert\cdot\rVert: \mathbb R^n \to [0, \infty)$ with (i) $\lVert\mathbf x\rVert = 0 \iff \mathbf x = \mathbf 0$, (ii) $\lVert c\mathbf x\rVert = |c|\,\lVert\mathbf x\rVert$, (iii) $\lVert\mathbf x + \mathbf y\rVert \le \lVert\mathbf x\rVert + \lVert\mathbf y\rVert$.
The $p$-norms are $\lVert\mathbf x\rVert_p = (\sum_i|x_i|^p)^{1/p}$ for $1 \le p < \infty$, and $\lVert\mathbf x\rVert_\infty = \max_i|x_i|$.

**Operator (induced) norm.** Given a vector norm, $\lVert A\rVert = \max_{\mathbf x\ne\mathbf 0}\lVert A\mathbf x\rVert/\lVert\mathbf x\rVert = \max_{\lVert\mathbf x\rVert = 1}\lVert A\mathbf x\rVert$.
It satisfies the norm axioms on matrices plus $\lVert A\mathbf x\rVert \le \lVert A\rVert\,\lVert\mathbf x\rVert$ and $\lVert AB\rVert \le \lVert A\rVert\,\lVert B\rVert$ (submultiplicativity).

**Frobenius norm.** $\lVert A\rVert_F = (\sum_{ij}a_{ij}^2)^{1/2} = \sqrt{\operatorname{tr}A^\top A} = (\sum_i\sigma_i^2)^{1/2}$. Submultiplicative, but not an operator norm ($\lVert I\rVert_F = \sqrt n$).

**Condition number.** $\kappa(A) = \lVert A\rVert\,\lVert A^{-1}\rVert$, with $\kappa(A) = \infty$ for singular $A$. In the 2-norm, $\kappa_2(A) = \sigma_1/\sigma_n$.
For rectangular $A$ with independent columns, $\kappa_2(A) = \sigma_1/\sigma_{\min}$. Always $\kappa \ge \lVert AA^{-1}\rVert = 1$.

**Condition of a quadratic.** For $f(\mathbf w) = \frac12\mathbf w^\top H\mathbf w - \mathbf c^\top\mathbf w$ with $H \succ 0$, $\kappa = \lambda_{\max}(H)/\lambda_{\min}(H)$, which equals $\kappa_2(H)$.

## 4. Worked examples

### (a) Three norms of one vector

$\mathbf x = (3, -4, 1)$: $\lVert\mathbf x\rVert_1 = 8$, $\lVert\mathbf x\rVert_2 = \sqrt{26} \approx 5.099$, $\lVert\mathbf x\rVert_\infty = 4$. The chain
$\lVert\mathbf x\rVert_\infty \le \lVert\mathbf x\rVert_2 \le \lVert\mathbf x\rVert_1 \le \sqrt3\lVert\mathbf x\rVert_2$ reads $4 \le 5.10 \le 8 \le 8.83$ ✓ (Theorem 1).

### (b) Four norms of one matrix

$A = \begin{pmatrix} 1 & 2 \\ 3 & 4\end{pmatrix}$, $A^{-1} = \begin{pmatrix} -2 & 1 \\ 1.5 & -0.5\end{pmatrix}$.

- $\lVert A\rVert_1$ = largest absolute column sum $= \max(4, 6) = 6$; $\lVert A\rVert_\infty$ = largest absolute row sum $= \max(3, 7) = 7$ (Theorem 2).
- $\lVert A\rVert_2 = \sigma_1 = 5.465$, $\sigma_2 = 0.366$ (so $\sigma_1\sigma_2 = 2 = |\det A|$), and $\lVert A\rVert_F = \sqrt{1 + 4 + 9 + 16} = \sqrt{30} = 5.477$.
- $\kappa_2(A) = 5.465/0.366 = 14.93$; $\kappa_1(A) = 6\cdot\max(3.5, 1.5) = 21$. Different norms, similar size.

### (c) The hook, quantified

$B = \begin{pmatrix} 1 & 1 \\ 1 & 1.0001\end{pmatrix}$ has $\kappa_2(B) = 40{,}002$. With $\mathbf b = (2, 2.0001)$ and $\delta\mathbf b = (0, 0.0001)$,
$\lVert\delta\mathbf b\rVert/\lVert\mathbf b\rVert = 3.54\times10^{-5}$ and $\lVert\delta\mathbf x\rVert/\lVert\mathbf x\rVert = \lVert(-1, 1)\rVert/\lVert(1, 1)\rVert = 1$. The amplification is $28{,}285$,
within the bound $40{,}002$ of Theorem 4 (not equal to it, because this $\mathbf b$ isn't exactly along $\mathbf u_1$).
And $\sigma_2(B) = 5.0\times10^{-5}$: a change of that size in the entries makes $B$ exactly singular (Theorem 6).

### (d) Digits lost: Hilbert matrices

$H_n = \big(1/(i + j - 1)\big)$ is symmetric positive definite and notoriously ill-conditioned. Solving $H_n\mathbf x = H_n\mathbf 1$ with
`numpy.linalg.solve` (the true answer is $\mathbf 1$):

| $n$ | $\kappa_2(H_n)$ | max error | correct digits | $16 - \log_{10}\kappa$ |
|---|---|---|---|---|
| 4 | $1.6\times10^4$ | $5\times10^{-14}$ | 13.3 | 11.8 |
| 6 | $1.5\times10^7$ | $7\times10^{-11}$ | 10.2 | 8.8 |
| 8 | $1.5\times10^{10}$ | $1\times10^{-7}$ | 6.9 | 5.8 |
| 10 | $1.6\times10^{13}$ | $2\times10^{-5}$ | 4.6 | 2.8 |
| 12 | $1.6\times10^{16}$ | $0.28$ | 0.6 | $-0.2$ |

The rule "lose about $\log_{10}\kappa$ digits" is a worst case; real errors are often a digit or two better, but the trend is exact.

### (e) Gradient descent at $\kappa = 10$ and $100$

For $f = \frac12(w_1^2 + \kappa w_2^2)$ with the best fixed step $\eta = 2/(1 + \kappa)$, the error contracts by $(\kappa - 1)/(\kappa + 1)$ per step
(Theorem 8): $0.818$ at $\kappa = 10$, $0.980$ at $\kappa = 100$. To reduce $f$ by $10^6$ takes $35$ and $346$ steps, matching
$\lceil\ln10^{-6}/(2\ln\rho)\rceil$ exactly and the estimate $\kappa\ln(10^6)/4$ closely. A step above $2/\lambda_{\max} = 2/\kappa$ diverges: at $2.1/\kappa$,
the steep coordinate is multiplied by $-1.1$ each step.

## 5. Faded example

$C = \begin{pmatrix} 2 & 0 \\ 0 & 0.01\end{pmatrix}$.

1. $\lVert C\rVert_2 = \underline{\quad}$, $\lVert C^{-1}\rVert_2 = \underline{\quad}$, so $\kappa_2(C) = \underline{\quad}$.
2. With $\mathbf b = (2, 0.01)$, $\mathbf x = \underline{\quad}$. With $\delta\mathbf b = (0, 0.001)$, $\delta\mathbf x = \underline{\quad}$, and the relative errors are $\underline{\quad}$ in $\mathbf b$ and $\underline{\quad}$ in $\mathbf x$.
3. To make the amplification as large as possible, choose $\mathbf b$ along $\underline{\quad}$ and $\delta\mathbf b$ along $\underline{\quad}$. Check that the amplification is then exactly $\kappa$.

<details><summary>Check</summary>

1. $2$, $100$, $200$.
2. $\mathbf x = (1, 1)$; $\delta\mathbf x = (0, 0.1)$; relative errors $0.001/2.000025 \approx 5.0\times10^{-4}$ and $0.1/\sqrt2 \approx 0.0707$, an amplification of about $141$.
3. $\mathbf b$ along $\mathbf e_1$ (the most-stretched direction, $\mathbf u_1$) and $\delta\mathbf b$ along $\mathbf e_2$ ($\mathbf u_2$). With $\mathbf b = (2, 0)$, $\mathbf x = (1, 0)$; $\delta\mathbf b = (0, 0.002)$ gives $\delta\mathbf x = (0, 0.2)$. Relative errors $0.001$ and $0.2$: amplification $200 = \kappa$ ✓.
</details>

## 6. Quick checks

1. What is $\kappa_2$ of an orthogonal matrix? Of $cA$ for a scalar $c \ne 0$?
2. Is a matrix with a tiny determinant necessarily ill-conditioned?
3. What is $\lVert\mathbf u\mathbf v^\top\rVert_2$ for vectors $\mathbf u, \mathbf v$?
4. For symmetric positive definite $H$, express $\kappa_2(H)$ in eigenvalues.

<details><summary>Answers</summary>

1. $1$; $\kappa(cA) = \kappa(A)$, since scaling changes $\lVert A\rVert$ and $\lVert A^{-1}\rVert$ inversely.
2. No. $10^{-3}I_{10}$ has determinant $10^{-30}$ and $\kappa = 1$. The determinant measures volume, not closeness to singularity; $\sigma_n/\sigma_1$ does.
3. $\lVert\mathbf u\rVert\,\lVert\mathbf v\rVert$: it's rank one with that single singular value.
4. $\lambda_{\max}/\lambda_{\min}$, since for SPD matrices singular values are eigenvalues.
</details>

## 7. Theory

**Theorem 1 (all norms on $\mathbb R^n$ are equivalent).** For any two norms $\lVert\cdot\rVert_a$, $\lVert\cdot\rVert_b$ on $\mathbb R^n$ there are constants $0 < c \le C$ with
$c\lVert\mathbf x\rVert_b \le \lVert\mathbf x\rVert_a \le C\lVert\mathbf x\rVert_b$ for all $\mathbf x$. For the $p$-norms:

$$
\lVert\mathbf x\rVert_\infty \le \lVert\mathbf x\rVert_2 \le \lVert\mathbf x\rVert_1 \le \sqrt n\,\lVert\mathbf x\rVert_2 \le n\,\lVert\mathbf x\rVert_\infty .
$$

*Proof.* It suffices to compare any norm $\lVert\cdot\rVert$ with $\lVert\cdot\rVert_2$. Upper bound: $\lVert\mathbf x\rVert = \lVert\sum x_i\mathbf e_i\rVert \le \sum|x_i|\lVert\mathbf e_i\rVert \le M\lVert\mathbf x\rVert_2$ with
$M = (\sum\lVert\mathbf e_i\rVert^2)^{1/2}$, by the triangle inequality and Cauchy–Schwarz. So $\lVert\cdot\rVert$ is continuous (indeed $M$-Lipschitz) with respect to $\lVert\cdot\rVert_2$.
Lower bound: on the compact unit sphere $\{\lVert\mathbf x\rVert_2 = 1\}$ the continuous function $\lVert\mathbf x\rVert$ attains a minimum $m$, which is positive because a norm vanishes
only at $\mathbf 0$. By homogeneity $\lVert\mathbf x\rVert \ge m\lVert\mathbf x\rVert_2$ everywhere. The explicit chain: $\max_i|x_i|^2 \le \sum x_i^2$; $(\sum|x_i|)^2 = \sum x_i^2 + \sum_{i\ne j}|x_ix_j| \ge \sum x_i^2$;
Cauchy–Schwarz with $\mathbf 1$ gives $\sum|x_i| \le \sqrt n\lVert\mathbf x\rVert_2$; and $\sum x_i^2 \le n\max x_i^2$. ∎

So "converges", "small" and "continuous" mean the same in every norm on $\mathbb R^n$, though the constants grow with $n$. In infinite
dimensions this fails, which is why functional analysis has to choose its norms carefully.

**Theorem 2 (formulas for operator norms).** $\lVert A\rVert_1 = \max_j\sum_i|a_{ij}|$ (largest column sum), $\lVert A\rVert_\infty = \max_i\sum_j|a_{ij}|$
(largest row sum), and $\lVert A\rVert_2 = \sigma_1(A)$.

*Proof.* $\infty$-norm: $|(A\mathbf x)_i| \le \sum_j|a_{ij}||x_j| \le (\sum_j|a_{ij}|)\lVert\mathbf x\rVert_\infty$, and equality holds for row $i^*$ with the largest sum at $x_j = \operatorname{sign}(a_{i^*j})$.
1-norm: $\lVert A\mathbf x\rVert_1 \le \sum_j|x_j|\sum_i|a_{ij}| \le (\max_j\sum_i|a_{ij}|)\lVert\mathbf x\rVert_1$, with equality at $\mathbf x = \mathbf e_{j^*}$.
2-norm: $\lVert A\mathbf x\rVert_2^2 = \mathbf x^\top A^\top A\mathbf x \le \lambda_{\max}(A^\top A)\lVert\mathbf x\rVert^2 = \sigma_1^2\lVert\mathbf x\rVert^2$ by the Rayleigh quotient, with equality at $\mathbf v_1$. ∎

Also $\lVert A\rVert_2 \le \lVert A\rVert_F \le \sqrt{\operatorname{rank}A}\,\lVert A\rVert_2$ and $\lVert A\rVert_2^2 \le \lVert A\rVert_1\lVert A\rVert_\infty$ (Exercise CN.9), useful because the 1- and $\infty$-norms are cheap.

**Theorem 3 (spectral radius).** For any operator norm, $|\lambda| \le \lVert A\rVert$ for every eigenvalue $\lambda$, so the spectral radius $\rho(A) = \max|\lambda_i| \le \lVert A\rVert$.
For symmetric $A$, $\rho(A) = \lVert A\rVert_2$.

*Proof.* If $A\mathbf v = \lambda\mathbf v$ with $\mathbf v \ne \mathbf 0$ (complex, using the complex extension of the norm), $|\lambda|\lVert\mathbf v\rVert = \lVert A\mathbf v\rVert \le \lVert A\rVert\lVert\mathbf v\rVert$.
For symmetric $A$ the singular values are the $|\lambda_i|$. ∎

**Theorem 4 (perturbing the right-hand side).** If $A\mathbf x = \mathbf b \ne \mathbf 0$ and $A(\mathbf x + \delta\mathbf x) = \mathbf b + \delta\mathbf b$, then

$$
\frac{\lVert\delta\mathbf x\rVert}{\lVert\mathbf x\rVert} \le \kappa(A)\,\frac{\lVert\delta\mathbf b\rVert}{\lVert\mathbf b\rVert},
$$

and in the 2-norm equality holds for $\mathbf b \parallel \mathbf u_1$, $\delta\mathbf b \parallel \mathbf u_n$.

*Proof.* $\delta\mathbf x = A^{-1}\delta\mathbf b$, so $\lVert\delta\mathbf x\rVert \le \lVert A^{-1}\rVert\lVert\delta\mathbf b\rVert$; and $\lVert\mathbf b\rVert = \lVert A\mathbf x\rVert \le \lVert A\rVert\lVert\mathbf x\rVert$, so $1/\lVert\mathbf x\rVert \le \lVert A\rVert/\lVert\mathbf b\rVert$.
Multiply. For equality: $\mathbf b = \mathbf u_1$ gives $\mathbf x = \mathbf v_1/\sigma_1$, and $\delta\mathbf b = \varepsilon\mathbf u_n$ gives $\delta\mathbf x = \varepsilon\mathbf v_n/\sigma_n$; the ratio of relative errors is $\sigma_1/\sigma_n$. ∎

**Theorem 5 (perturbing the matrix).** If $(A + \delta A)(\mathbf x + \delta\mathbf x) = \mathbf b$ and $\kappa(A)\frac{\lVert\delta A\rVert}{\lVert A\rVert} < 1$, then

$$
\frac{\lVert\delta\mathbf x\rVert}{\lVert\mathbf x\rVert} \le \frac{\kappa(A)\,\lVert\delta A\rVert/\lVert A\rVert}{1 - \kappa(A)\,\lVert\delta A\rVert/\lVert A\rVert} .
$$

*Proof.* Subtract $A\mathbf x = \mathbf b$: $A\,\delta\mathbf x = -\delta A(\mathbf x + \delta\mathbf x)$, so $\lVert\delta\mathbf x\rVert \le \lVert A^{-1}\rVert\lVert\delta A\rVert(\lVert\mathbf x\rVert + \lVert\delta\mathbf x\rVert)$.
Write $\epsilon = \lVert A^{-1}\rVert\lVert\delta A\rVert = \kappa\lVert\delta A\rVert/\lVert A\rVert < 1$; then $(1 - \epsilon)\lVert\delta\mathbf x\rVert \le \epsilon\lVert\mathbf x\rVert$. (Invertibility of $A + \delta A$ follows from Theorem 6.) ∎

To first order, relative errors in $A$ are also amplified by $\kappa$. Together with *backward stability* (a good algorithm such as Gaussian
elimination with partial pivoting computes the exact solution of a system with $\lVert\delta A\rVert/\lVert A\rVert$ a modest multiple of $\varepsilon_{\text{mach}} \approx 10^{-16}$),
this gives the rule of thumb: **forward error $\lesssim \kappa\cdot\varepsilon_{\text{mach}}$**, i.e. about $\log_{10}\kappa$ digits lost. This is the content of
<Ref to="computing/numerical/linear-solvers">linear solvers</Ref>.

**Theorem 6 (distance to singularity).** $\min\{\lVert\delta A\rVert_2 : A + \delta A \text{ singular}\} = \sigma_n$, so

$$
\frac{1}{\kappa_2(A)} = \min\Big\{\frac{\lVert\delta A\rVert_2}{\lVert A\rVert_2} : A + \delta A \text{ singular}\Big\}.
$$

*Proof.* If $\lVert\delta A\rVert_2 < \sigma_n$, then for unit $\mathbf x$, $\lVert(A + \delta A)\mathbf x\rVert \ge \lVert A\mathbf x\rVert - \lVert\delta A\mathbf x\rVert > \sigma_n - \sigma_n = 0$, so $A + \delta A$ is invertible.
And $\delta A = -\sigma_n\mathbf u_n\mathbf v_n^\top$ (norm $\sigma_n$) kills $\mathbf v_n$. This is <Ref to="math/linalg/svd#eckart-young">Eckart–Young</Ref> with $k = n - 1$. ∎

**Theorem 7 (squaring).** For $X$ with independent columns, $\kappa_2(X^\top X) = \kappa_2(X)^2$; for symmetric positive definite $H$, $\kappa_2(H^{1/2}) = \sqrt{\kappa_2(H)}$.
(The singular values of $X^\top X$ are $\sigma_i^2$.) This is why the normal equations of least squares lose twice the digits of QR.

**Theorem 8 (gradient descent on a quadratic).** Let $f(\mathbf w) = \frac12\mathbf w^\top H\mathbf w - \mathbf c^\top\mathbf w$ with $H \succ 0$, minimiser $\mathbf w^* = H^{-1}\mathbf c$, and iterate
$\mathbf w_{k+1} = \mathbf w_k - \eta\nabla f(\mathbf w_k)$. Then $\mathbf e_k = \mathbf w_k - \mathbf w^*$ satisfies $\mathbf e_{k+1} = (I - \eta H)\mathbf e_k$ and

$$
\lVert\mathbf e_k\rVert_2 \le \rho(\eta)^k\lVert\mathbf e_0\rVert_2, \qquad \rho(\eta) = \max\big(|1 - \eta\lambda_{\min}|,\ |1 - \eta\lambda_{\max}|\big).
$$

It converges for every start iff $0 < \eta < 2/\lambda_{\max}$. The best fixed step is $\eta^* = 2/(\lambda_{\min} + \lambda_{\max})$, giving

$$
\rho(\eta^*) = \frac{\kappa - 1}{\kappa + 1}, \qquad \kappa = \frac{\lambda_{\max}}{\lambda_{\min}} .
$$

*Proof.* $\nabla f(\mathbf w_k) = H\mathbf w_k - \mathbf c = H\mathbf e_k$, which gives the recursion. $I - \eta H$ is symmetric with eigenvalues $1 - \eta\lambda_i$, so its 2-norm is
$\max_i|1 - \eta\lambda_i| = \rho(\eta)$ (the max over $[\lambda_{\min}, \lambda_{\max}]$ of the linear function's absolute value is at an endpoint); hence $\lVert\mathbf e_{k+1}\rVert \le \rho\lVert\mathbf e_k\rVert$,
with equality along the corresponding eigenvector, so $\rho < 1$ is also necessary. $|1 - \eta\lambda_{\max}| < 1$ iff $0 < \eta < 2/\lambda_{\max}$, which also gives
$|1 - \eta\lambda_{\min}| < 1$. $\rho(\eta)$ is minimised where the two terms balance, $1 - \eta\lambda_{\min} = \eta\lambda_{\max} - 1$, i.e. $\eta^*$, and then
$\rho = 1 - 2\lambda_{\min}/(\lambda_{\min} + \lambda_{\max}) = (\kappa - 1)/(\kappa + 1)$. ∎

Since $\ln\frac{\kappa - 1}{\kappa + 1} \approx -2/\kappa$ for large $\kappa$, reaching accuracy $\epsilon$ in $\lVert\mathbf e\rVert$ takes about $\frac\kappa2\ln\frac1\epsilon$ steps: **linear in $\kappa$**. The same rate,
with $\kappa = L/\mu$, holds for any $\mu$-strongly convex function with $L$-Lipschitz gradient (<Ref to="math/optimisation/gd-rates">gradient descent rates</Ref>).

**Theorem 9 (preconditioning).** For SPD $P$, gradient descent on $g(\mathbf z) = f(P^{-1/2}\mathbf z)$ is the iteration $\mathbf w_{k+1} = \mathbf w_k - \eta P^{-1}\nabla f(\mathbf w_k)$
in the original variables, and it converges at the rate of Theorem 8 with $\kappa$ replaced by $\kappa(P^{-1/2}HP^{-1/2})$. With $P = H$ that is $1$: one step of size $\eta = 1$ is Newton's method.

*Proof.* $g(\mathbf z) = \frac12\mathbf z^\top P^{-1/2}HP^{-1/2}\mathbf z - \dots$ has Hessian $\tilde H = P^{-1/2}HP^{-1/2}$. A step $\mathbf z \leftarrow \mathbf z - \eta\nabla g(\mathbf z) = \mathbf z - \eta P^{-1/2}\nabla f(P^{-1/2}\mathbf z)$
becomes $\mathbf w \leftarrow \mathbf w - \eta P^{-1}\nabla f(\mathbf w)$ under $\mathbf w = P^{-1/2}\mathbf z$. Apply Theorem 8 to $\tilde H$. ∎

A good preconditioner is cheap to apply and makes $\tilde H$ close to a multiple of $I$. Diagonal (Jacobi) scaling, $P = \operatorname{diag}(H)$, already
turns $\begin{pmatrix} 10^4 & 30 \\ 30 & 1\end{pmatrix}$ ($\kappa \approx 11{,}000$) into $\begin{pmatrix} 1 & 0.3 \\ 0.3 & 1\end{pmatrix}$ ($\kappa \approx 1.86$). For least squares, standardising the features is exactly this.

### Going deeper

**Condition of a problem, not just of a matrix.** For a differentiable map $F$ from data to answer, the relative condition number at $\mathbf d$ is
$\kappa_F(\mathbf d) = \lVert J_F(\mathbf d)\rVert\,\lVert\mathbf d\rVert/\lVert F(\mathbf d)\rVert$, the worst relative amplification of small relative errors. Theorem 4 is the case $F(\mathbf b) = A^{-1}\mathbf b$, maximised over $\mathbf b$.
Subtracting nearly equal numbers ($F(a, b) = a - b$ with $a \approx b$) has $\kappa_F \approx |a|/|a - b|$: catastrophic cancellation is ill-conditioning.

**Eigenvalues.** For diagonalisable $A = S\Lambda S^{-1}$, every eigenvalue of $A + E$ lies within $\kappa(S)\lVert E\rVert$ of some eigenvalue of $A$ (Bauer–Fike). So the sensitivity
of eigenvalues is governed by the conditioning of the *eigenvector matrix*: perfect ($\kappa(S) = 1$) for symmetric matrices, as Weyl's inequality says, and terrible near defective matrices.

**Beating $\kappa$: acceleration.** In the worst case (high dimension), no method that only combines gradients can converge faster than the rate
$\frac{\sqrt\kappa - 1}{\sqrt\kappa + 1}$ (Nesterov's lower bound), and heavy-ball momentum, Nesterov's method and conjugate gradients
come within a constant of it: square-root dependence, so $\kappa = 10^4$ costs about 100 times
fewer steps (<a href="/math/optimisation/momentum-and-adam/">momentum and Adam</a>). The proofs use Chebyshev polynomials: after $k$ steps, a Krylov method's error is
$p(H)\mathbf e_0$ for a degree-$k$ polynomial with $p(0) = 1$, and the best such polynomial on $[\lambda_{\min}, \lambda_{\max}]$ is a scaled Chebyshev polynomial.

## 8. Pitfalls

- **Judging conditioning by the determinant.** $\det(10^{-3}I_{10}) = 10^{-30}$ with $\kappa = 1$; $\begin{pmatrix} 1 & 10^6 \\ 0 & 1\end{pmatrix}$ has determinant 1 and $\kappa \approx 10^{12}$.
- **Blaming the algorithm for an ill-conditioned problem.** If $\kappa = 10^{14}$, no algorithm in double precision gives more than two digits. Reformulate (rescale, regularise, use more precision), don't just switch solvers.
- **Computing $A^{-1}$ to solve a system.** It's slower and usually less accurate than factorising (LU, QR, Cholesky) and back-substituting.
- **Squaring κ by accident.** Normal equations, $X^\top X$ in PCA, Gram matrices: each squares $\kappa$. Prefer QR or the SVD of $X$.
- **Choosing a step size by trial without looking at curvature.** The ceiling is $2/\lambda_{\max}$: one steep direction caps the step for all of them. Learning-rate warmup and gradient clipping exist partly because $\lambda_{\max}$ of a network's Hessian changes during training.
- **Thinking a small residual means a small error.** $\lVert A\hat{\mathbf x} - \mathbf b\rVert/\lVert\mathbf b\rVert$ can be $10^{-16}$ while $\lVert\hat{\mathbf x} - \mathbf x\rVert/\lVert\mathbf x\rVert$ is up to $\kappa$ times larger.

## 9. Simulation

[`sims/conditioning.py`](/math/linalg/conditioning-and-norms/sims/conditioning/) computes the three vector norms of example (a), the four matrix norms
and two condition numbers of (b), the hook's two systems and the nearest singular matrix, the Hilbert table, gradient descent at $\kappa = 10$ and
$100$ with the predicted and observed step counts and the divergence threshold, Jacobi preconditioning, $\kappa(X^\top X) = \kappa(X)^2$ for a polynomial
design, and the faded example.

## 12. Connections

- **← <Ref to="math/linalg/svd">the SVD</Ref>:** every quantity here is read off the singular values.
- **← <a href="/math/linalg/spectral-theorem/">the spectral theorem</a>:** for SPD matrices, $\kappa = \lambda_{\max}/\lambda_{\min}$, and Theorem 8 diagonalises $I - \eta H$.
- **→ <Ref to="math/optimisation/gd-rates">gradient descent rates</Ref>:** the same $(\kappa - 1)/(\kappa + 1)$ for strongly convex functions, with $\kappa = L/\mu$.
- **→ <Ref to="computing/numerical/linear-solvers">linear solvers</Ref>:** backward stability, pivoting, and why forward error is about $\kappa\,\varepsilon_{\text{mach}}$.
- **→ <a href="/math/linalg/least-squares-projection/">least squares</a>:** QR versus the normal equations is Theorem 7.
- **→ <a href="/ml/classical/regularisation/">regularisation</a>:** ridge's $\lambda I$ caps the condition number of $X^\top X + \lambda I$ at $(\sigma_1^2 + \lambda)/(\sigma_n^2 + \lambda)$.

## Further reading

- Trefethen and Bau, *Numerical Linear Algebra*, Lectures 3 and 12–15: norms, conditioning, and stability, short and sharp.
- Higham, *Accuracy and Stability of Numerical Algorithms*, ch. 6–7: the definitive treatment of norms and perturbation theory.
- Nocedal and Wright, *Numerical Optimization*, §3.3: convergence rates of steepest descent and the role of the condition number.
- Strang, MIT 18.065 Lecture 8 (video): norms of vectors and matrices, lectured.
