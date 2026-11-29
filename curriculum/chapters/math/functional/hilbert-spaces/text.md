# Hilbert spaces

The tour projected functions onto bases and watched the normal equations break down. This text sets up the theory properly: inner products and their inequalities, completeness and why $L^2$ has it, the projection theorem, orthonormal bases with Bessel's inequality and Parseval's identity, and the Riesz representation theorem. Each piece generalises a fact about $\mathbb R^n$ you already use, and the proofs show exactly where infinite dimensions need care.

- **Inner products.** Cauchy–Schwarz, the triangle inequality and the parallelogram law.
- **Completeness.** $\ell^2$ and $L^2$ are complete; continuous functions with the $L^2$ norm are not.
- **Projection.** A closest point exists in every closed subspace, and the error is orthogonal to it.
- **Bases.** Coefficients are inner products, and $\lVert f\rVert^2 = \sum c_k^2$ for a complete orthonormal set.
- **Riesz.** Every continuous linear functional is an inner product, which is what makes gradients and kernels work.

Every number is checked by [`sims/hilbert.py`](/math/functional/hilbert-spaces/sims/hilbert/).

Notation: $H$ is a real vector space with inner product $\langle\cdot, \cdot\rangle$ and norm $\lVert u\rVert = \sqrt{\langle u, u\rangle}$. Complex Hilbert spaces work the same way, with $\langle u, v\rangle = \overline{\langle v, u\rangle}$ and linearity in one argument only. $L^2(a, b)$ is the space of square-integrable functions on $(a, b)$, with $\langle f, g\rangle = \int_a^bfg\,dx$.

## 1. Hook: geometry for functions

Least squares in $\mathbb R^n$ is geometry. The best approximation to $b$ from the column space of $A$ is the foot of the perpendicular, and the normal equations say that the residual is orthogonal to every column (<Ref to="math/linalg/least-squares-projection#why-closest">least squares as projection</Ref>). In the early 1900s Hilbert, studying integral equations, and then Riesz, Fischer and von Neumann realised that the same geometry works when the vectors are functions. Fourier series become coordinates in an orthonormal basis, the error of a truncated series becomes the length of a perpendicular, and quantum states become unit vectors. Almost everything carries over. The one thing that does not come free is the existence of limits, so a Hilbert space is defined to have them.

## 2. Intuition: angles between functions

The integral $\int fg$ is the continuous version of $\sum_if_ig_i$: sample $f$ and $g$ on a fine grid, take the dot product of the samples, and scale by the spacing. So two functions are orthogonal when their product integrates to zero, for example $\sin x$ and $\cos x$ on $[-\pi, \pi]$, or $1$ and $x$ on $[-1, 1]$. Their angle is $\cos\theta = \langle f, g\rangle/(\lVert f\rVert\lVert g\rVert)$.

This explains the tour's puzzle. On $[0, 1]$, the angle between $x^9$ and $x^{12}$ has
$$
\cos\theta = \frac{\int_0^1x^{21}}{\sqrt{\int_0^1x^{18}\int_0^1x^{24}}} = \frac{1/22}{\sqrt{1/(19\cdot25)}} = \frac{\sqrt{475}}{22} \approx 0.9907,
$$
an angle of under 8°. A basis of nearly parallel vectors makes coordinates unstable: a tiny change in the target moves the coefficients a long way, and rounding errors are such changes. An orthonormal basis has the opposite property. Each coefficient is one inner product, and an error in one coefficient changes the approximation by exactly that much.

## 3. Definition

**Inner product.** A map $\langle\cdot, \cdot\rangle : H\times H \to \mathbb R$ that is linear in each argument, symmetric, and positive definite: $\langle u, u\rangle \ge 0$, with equality only for $u = 0$.

**Hilbert space.** An inner product space that is complete in its norm: every Cauchy sequence ($\lVert u_m - u_n\rVert \to 0$ as $m, n \to \infty$) converges to some $u \in H$.

**Examples.**
- $\mathbb R^n$ with the dot product, and $\mathbb R^n$ with $\langle u, v\rangle_A = u^\top Av$ for any symmetric positive definite $A$.
- $\ell^2$, the real sequences with $\sum_ku_k^2 < \infty$, with $\langle u, v\rangle = \sum_ku_kv_k$.
- $L^2(a, b)$; more generally $L^2(\mu)$ for any measure $\mu$, including $L^2(P)$, the random variables with finite second moment, with $\langle X, Y\rangle = \mathbb E[XY]$.
- Sobolev spaces such as $H^1(a, b)$, with $\langle f, g\rangle = \int(fg + f'g')$.

**Orthogonality.** $u \perp v$ if $\langle u, v\rangle = 0$. The orthogonal complement of a set $M$ is $M^\perp = \{v : \langle v, m\rangle = 0\ \forall m \in M\}$.

**Orthonormal set and basis.** $\{e_k\}$ is orthonormal if $\langle e_j, e_k\rangle = \delta_{jk}$. It is an orthonormal **basis** (complete orthonormal set) if its finite linear combinations are dense in $H$.

## 4. Worked examples

### (a) Normal equations against an orthonormal basis

Approximate $e^x$ on $[0, 1]$ by polynomials of degree $n$ in $L^2$. With the monomial basis the normal equations have the Hilbert matrix $H_{ij} = \frac1{i+j+1}$. With orthonormal shifted Legendre polynomials $\phi_k(x) = \sqrt{2k + 1}P_k(2x - 1)$, the coefficients are $\langle e^x, \phi_k\rangle$ and no system is solved. In double precision:

| degree | cond$(H)$ | error, normal equations | error, orthonormal |
|---|---|---|---|
| 3 | $1.6\times10^4$ | $3.3\times10^{-4}$ | $3.3\times10^{-4}$ |
| 6 | $4.8\times10^8$ | $2.5\times10^{-8}$ | $2.5\times10^{-8}$ |
| 9 | $1.6\times10^{13}$ | $3.8\times10^{-11}$ | $5.5\times10^{-13}$ |
| 12 | $4.7\times10^{17}$ | $3.6\times10^{-8}$ | $1.1\times10^{-13}$ |
| 15 | $3.1\times10^{17}$ | $5.0\times10^{-9}$ | $1.3\times10^{-13}$ |

Both methods compute the same projection in exact arithmetic. The condition number of $H$ grows like $e^{3.5n}$; once it passes $10^{16}$ the computed solution is meaningless, and the printed condition numbers at degrees 12 and 15 are themselves rounding noise.

### (b) The best quadratic for $\lvert x\rvert$

On $[-1, 1]$ the orthonormal Legendre polynomials start $\frac1{\sqrt2}$, $\sqrt{\frac32}x$, $\sqrt{\frac52}\cdot\frac{3x^2 - 1}2$. The coefficients of $\lvert x\rvert$ are $0.7071$, $0$ (by symmetry) and $0.3953$, and the projection is
$$
Pf = \frac12 + \frac58\cdot\frac{3x^2 - 1}2 = \frac3{16} + \frac{15}{16}x^2 .
$$
Its $L^2$ error is $0.1021$, against $0.2582$ for the interpolant $x^2$ through $(-1, 1)$, $(0, 0)$, $(1, 1)$. The residual is orthogonal to $1$, $x$ and $x^2$ to twelve digits, and Pythagoras holds: $\lVert f\rVert^2 = \frac23 = 0.6563 + 0.0104$. The projection is the best in $L^2$, not in every sense: its maximum error is $0.1867$, at $x = 0$.

### (c) A Cauchy sequence with no continuous limit

In $L^2(-1, 1)$, with $s = \operatorname{sign}$:

| $n$ | 1 | 10 | 100 | 1000 |
|---|---|---|---|---|
| $\lVert\tanh(nx) - s\rVert$ | 0.8612 | 0.2780 | 0.0879 | 0.0278 |
| $\lVert\tanh(nx) - \tanh(2nx)\rVert$ | 0.3410 | 0.1190 | 0.0376 | 0.0119 |

The distances shrink like $n^{-1/2}$, since $\lVert\tanh(nx) - s\rVert^2 = \frac2n\int_0^n(1 - \tanh y)^2\,dy \approx \frac{4\ln2 - 2}{n} = \frac{0.7726}{n}$. The sequence is Cauchy and converges in $L^2$ to $s$, which no continuous function equals. So $C[-1, 1]$ with the $L^2$ norm is not complete; $L^2(-1, 1)$ is its completion.

### (d) Conditional expectation as a projection

In $L^2(P)$, the functions of $X$ with finite variance form a closed subspace, and $\mathbb E[Y\mid X]$ is the projection of $Y$ onto it. With $X \sim U(-1, 1)$, $Y = X^2 + 0.1Z$ and a million samples: the best affine function of $X$ (projection onto the span of $1$ and $X$) has mean squared error $0.0990$; $\mathbb E[Y\mid X]$, estimated by averaging $Y$ in 100 bins, has $0.0100$, the noise variance. Its residual is orthogonal to every function of $X$: its inner products with $X^2$, $\sin3X$ and $\operatorname{sign}X$ are $4.5\times10^{-5}$, $4.2\times10^{-7}$ and $10^{-16}$, all within sampling error of zero.

### (e) Bessel, Parseval and the choice of basis

For $f = \operatorname{sign}(x)$ on $[-1, 1]$, the orthonormal sines $\sin k\pi x$ give $c_k = \frac4{k\pi}$ for odd $k$ and $0$ for even $k$. Since $\lVert f\rVert^2 = 2$:

| sine modes | 1 | 10 | 100 | 1000 |
|---|---|---|---|---|
| $\sum c_k^2$ | 1.62114 | 1.91921 | 1.99189 | 1.99919 |
| $\lVert f - P_nf\rVert^2$ | 0.37886 | 0.08079 | 0.00811 | 0.00081 |

The gap is exactly the squared error, and it shrinks like $8/(\pi^2n)$. In the Haar basis, $\operatorname{sign}(x) = -\sqrt2\,\psi_{00}$, where $\psi_{00} = \frac1{\sqrt2}$ on $[-1, 0)$ and $-\frac1{\sqrt2}$ on $[0, 1)$: one coefficient, no error. For the continuous $\lvert x\rvert$, cosines beat Legendre polynomials ($9.1\times10^{-4}$ against $3.4\times10^{-3}$ with 33 functions), because the even periodic extension of $\lvert x\rvert$ is continuous with coefficients decaying like $1/k^2$.

### (f) Evaluation at a point

On $L^2(0, 1)$, let $f_m = \sqrt m$ on $[0, 1/m]$ and $0$ elsewhere. Then $\lVert f_m\rVert = 1$ for every $m$, but $f_m(0) = 1, 10, 100$ for $m = 1, 100, 10^4$. So $f \mapsto f(0)$ is unbounded, and in any case $f(0)$ is not even defined for an element of $L^2$, which is an equivalence class. On the polynomials of degree $\le n$, a finite-dimensional space, evaluation is continuous, and the Riesz representer is $K_n(y, 0) = \sum_{k\le n}\phi_k(y)\phi_k(0)$. For $n = 2$ it is $9 - 36y + 30y^2$, and $\int_0^1K_2(y, 0)g(y)\,dy = g(0)$ for every quadratic $g$. Its norm is $\sqrt{K_n(0, 0)} = n + 1$ (since $\phi_k(0)^2 = 2k + 1$), which grows without bound: in the limit, evaluation is not continuous.

## 5. Faded example

Find the best approximation to $f(x) = x^2$ on $[0, 1]$ by functions $a + bx$ in $L^2$.

1. Orthonormalise $1, x$ by Gram–Schmidt: $e_0 = 1$; $x - \langle x, e_0\rangle e_0 = x - \frac12$, with $\lVert x - \frac12\rVert^2 = \frac1{12}$, so $e_1 = \sqrt{12}(x - \frac12)$.
2. Coefficients: $\langle x^2, e_0\rangle = \frac13$ and $\langle x^2, e_1\rangle = \sqrt{12}\big(\frac14 - \frac16\big) = \frac{\sqrt{12}}{12}$.
3. Projection: $Pf = \frac13 + \frac{\sqrt{12}}{12}\sqrt{12}\big(x - \frac12\big) = x - \frac16$.
4. *Your turn:* compute $\lVert f - Pf\rVert^2$ by Pythagoras, using $\lVert x^2\rVert^2 = \frac15$.
5. *Your turn:* check that $x^2 - x + \frac16$ is orthogonal to $1$ and to $x$.

*Answers:* (4) $\frac15 - \frac19 - \frac1{12} = \frac1{180}$. (5) $\int_0^1(x^2 - x + \frac16)\,dx = \frac13 - \frac12 + \frac16 = 0$ and $\int_0^1(x^3 - x^2 + \frac x6)\,dx = \frac14 - \frac13 + \frac1{12} = 0$. (It is a multiple of the shifted Legendre polynomial $P_2(2x - 1)$.)

## 6. Quick checks

1. Are $1$ and $x$ orthogonal in $L^2(0, 1)$? In $L^2(-1, 1)$? *No ($\int_0^1x = \frac12$); yes.*
2. What is the angle between $\sin x$ and $\sin2x$ in $L^2(0, \pi)$? *90°: $\int_0^\pi\sin x\sin2x\,dx = 0$.*
3. If $\{e_k\}$ is orthonormal and $f = \sum c_ke_k$, what is $\lVert f\rVert^2$? *$\sum c_k^2$.*
4. Is the set of polynomials a closed subspace of $L^2(0, 1)$? *No: it is dense (Weierstrass), so its closure is all of $L^2$, and $e^x$ is a limit of polynomials that is not a polynomial.*
5. In $L^2(P)$, what is the projection of $Y$ onto the constants? *$\mathbb EY$; the squared error is $\operatorname{Var}Y$.*
6. Which functional on $L^2(0, 1)$ has representer $g(x) = x$? *$\ell(f) = \int_0^1xf(x)\,dx$.*

## 7. Theory

### Inner product geometry

**Theorem 1 (Cauchy–Schwarz).** $\lvert\langle u, v\rangle\rvert \le \lVert u\rVert\lVert v\rVert$, with equality if and only if $u$ and $v$ are linearly dependent.

*Proof.* If $v = 0$ both sides are zero. Otherwise, for every real $t$,
$$
0 \le \lVert u - tv\rVert^2 = \lVert u\rVert^2 - 2t\langle u, v\rangle + t^2\lVert v\rVert^2 .
$$
Take $t = \langle u, v\rangle/\lVert v\rVert^2$, the minimiser: $0 \le \lVert u\rVert^2 - \langle u, v\rangle^2/\lVert v\rVert^2$. Equality forces $u = tv$. $\square$

**Corollary (triangle inequality).** $\lVert u + v\rVert^2 = \lVert u\rVert^2 + 2\langle u, v\rangle + \lVert v\rVert^2 \le (\lVert u\rVert + \lVert v\rVert)^2$. So $\lVert\cdot\rVert$ is a norm, and $\langle\cdot, \cdot\rangle$ is continuous: $\lvert\langle u_n, v_n\rangle - \langle u, v\rangle\rvert \le \lVert u_n - u\rVert\lVert v_n\rVert + \lVert u\rVert\lVert v_n - v\rVert$.

**Parallelogram law and polarisation.** Adding the expansions of $\lVert u + v\rVert^2$ and $\lVert u - v\rVert^2$ gives $\lVert u + v\rVert^2 + \lVert u - v\rVert^2 = 2\lVert u\rVert^2 + 2\lVert v\rVert^2$; subtracting gives $\langle u, v\rangle = \frac14\big(\lVert u + v\rVert^2 - \lVert u - v\rVert^2\big)$. The Jordan–von Neumann theorem (1935) says the converse: if a norm satisfies the parallelogram law, the polarisation formula defines an inner product that produces it. So the parallelogram law is exactly what "having angles" means. The $\ell^p$ norms satisfy it only for $p = 2$.

### Completeness

**Theorem 2.** $\ell^2$ is complete.

*Proof.* Let $u^{(m)}$ be Cauchy in $\ell^2$. For each coordinate $k$, $\lvert u^{(m)}_k - u^{(n)}_k\rvert \le \lVert u^{(m)} - u^{(n)}\rVert$, so $u^{(m)}_k$ is Cauchy in $\mathbb R$ and converges to some $u_k$ (<Ref to="math/calculus/real-analysis#completeness">completeness of ℝ</Ref>). Given $\varepsilon$, pick $N$ with $\lVert u^{(m)} - u^{(n)}\rVert < \varepsilon$ for $m, n \ge N$. For any finite $K$, $\sum_{k\le K}(u^{(m)}_k - u^{(n)}_k)^2 < \varepsilon^2$; let $n \to \infty$, then $K \to \infty$: $\sum_k(u^{(m)}_k - u_k)^2 \le \varepsilon^2$ for $m \ge N$. So $u^{(m)} - u \in \ell^2$, hence $u \in \ell^2$, and $u^{(m)} \to u$. $\square$

**Theorem 3 (Riesz–Fischer).** $L^2(\mu)$ is complete.

*Proof sketch.* Given a Cauchy sequence, pick a subsequence with $\lVert f_{k+1} - f_k\rVert < 2^{-k}$. Let $g = \lvert f_1\rvert + \sum_k\lvert f_{k+1} - f_k\rvert$. By the triangle inequality and monotone convergence, $\lVert g\rVert \le \lVert f_1\rVert + 1 < \infty$, so $g < \infty$ almost everywhere, and the telescoping series $f_1 + \sum(f_{k+1} - f_k)$ converges absolutely almost everywhere to some $f$ with $\lvert f\rvert \le g$. Dominated convergence gives $\lVert f_k - f\rVert \to 0$ along the subsequence, and a Cauchy sequence with a convergent subsequence converges. $\square$

The proof needs the Lebesgue integral; with the Riemann integral the space is not complete. That is one of the main reasons the Lebesgue integral exists. A useful by-product: every $L^2$-convergent sequence has a subsequence that converges almost everywhere.

### The projection theorem

**Theorem 4.** Let $K$ be a nonempty closed convex subset of a Hilbert space $H$, and $f \in H$. There is a unique $Pf \in K$ with $\lVert f - Pf\rVert = d = \inf_{g\in K}\lVert f - g\rVert$. If $K$ is a closed subspace, $Pf$ is characterised by $f - Pf \perp K$.

*Proof.* Take $g_n \in K$ with $\lVert f - g_n\rVert \to d$. Apply the parallelogram law to $f - g_n$ and $f - g_m$:
$$
\lVert g_n - g_m\rVert^2 = 2\lVert f - g_n\rVert^2 + 2\lVert f - g_m\rVert^2 - 4\Big\lVert f - \frac{g_n + g_m}2\Big\rVert^2 .
$$
By convexity $\frac{g_n + g_m}2 \in K$, so the last norm is at least $d$, and the right side is at most $2\lVert f - g_n\rVert^2 + 2\lVert f - g_m\rVert^2 - 4d^2 \to 0$. So $(g_n)$ is Cauchy. By completeness it converges, and since $K$ is closed the limit $Pf$ is in $K$, with $\lVert f - Pf\rVert = d$ by continuity of the norm. If two points achieved $d$, the same identity with $g_n$ and $g_m$ replaced by them shows their distance is 0.

For a subspace $M$: for any $g \in M$ and real $t$, $Pf + tg \in M$, so $\phi(t) = \lVert f - Pf - tg\rVert^2 = d^2 - 2t\langle f - Pf, g\rangle + t^2\lVert g\rVert^2$ is minimised at $t = 0$. Hence $\phi'(0) = -2\langle f - Pf, g\rangle = 0$. Conversely, if $f - h \perp M$ with $h \in M$, then for any $g \in M$, $\lVert f - g\rVert^2 = \lVert f - h\rVert^2 + \lVert h - g\rVert^2 \ge \lVert f - h\rVert^2$, by Pythagoras. $\square$

Both hypotheses matter. In the incomplete space $C[-1, 1]$ with the $L^2$ norm, $f = 0$ and the closed convex set $\{g : \int_0^1g - \int_{-1}^0g = 2\}$ have distance $\sqrt2$, approached by continuous functions near $\operatorname{sign}(x)$ but attained by none of them. And if $M$ is not closed, the infimum may not be attained: the polynomials are dense in $L^2$, so the distance from $e^x$ to them is 0, but $e^x$ is not a polynomial.

**Consequences.** $P$ is linear, idempotent ($P^2 = P$), self-adjoint ($\langle Pf, g\rangle = \langle f, Pg\rangle$) and has norm 1 unless $M = \{0\}$. Every $f$ splits uniquely as $Pf + (f - Pf)$, so $H = M \oplus M^\perp$, and $(M^\perp)^\perp = M$ for closed $M$. In $L^2(P)$, taking $M$ to be the $\sigma(X)$-measurable variables defines $\mathbb E[Y\mid X] = PY$ for square-integrable $Y$, and the orthogonality condition $\mathbb E[(Y - \mathbb E[Y\mid X])g(X)] = 0$ is the defining property of conditional expectation.

### Orthonormal bases

**Theorem 5 (Bessel).** If $\{e_k\}$ is orthonormal and $f \in H$, then $\sum_k\langle f, e_k\rangle^2 \le \lVert f\rVert^2$, and $P_nf = \sum_{k\le n}\langle f, e_k\rangle e_k$ is the projection onto $\operatorname{span}(e_1, \dots, e_n)$.

*Proof.* $f - P_nf$ is orthogonal to each $e_j$, $j \le n$, because $\langle f - P_nf, e_j\rangle = \langle f, e_j\rangle - \langle f, e_j\rangle = 0$. So $P_nf$ is the projection, and by Pythagoras $\lVert f\rVert^2 = \lVert P_nf\rVert^2 + \lVert f - P_nf\rVert^2 \ge \sum_{k\le n}\langle f, e_k\rangle^2$. Let $n \to \infty$. $\square$

**Theorem 6 (characterisations of a basis).** For an orthonormal sequence $\{e_k\}$ in $H$, the following are equivalent:
1. finite combinations of the $e_k$ are dense in $H$;
2. $f = \sum_k\langle f, e_k\rangle e_k$ for every $f$ (convergence in norm);
3. Parseval: $\lVert f\rVert^2 = \sum_k\langle f, e_k\rangle^2$ for every $f$;
4. if $\langle f, e_k\rangle = 0$ for every $k$, then $f = 0$.

*Proof.* (1 ⇒ 2) Given $\varepsilon$, some finite combination $g$ of $e_1, \dots, e_N$ has $\lVert f - g\rVert < \varepsilon$. For $n \ge N$, $P_nf$ is the best approximation from a space containing $g$, so $\lVert f - P_nf\rVert < \varepsilon$. (2 ⇒ 3) Continuity of the norm and $\lVert P_nf\rVert^2 = \sum_{k\le n}c_k^2$. (3 ⇒ 4) Immediate. (4 ⇒ 1) By Bessel, $\sum c_k^2 < \infty$, so the partial sums $P_nf$ are Cauchy: $\lVert P_mf - P_nf\rVert^2 = \sum_{n<k\le m}c_k^2$. By completeness they converge to some $g$, and $\langle f - g, e_k\rangle = 0$ for all $k$ by continuity of the inner product, so $f = g$ by (4). Hence $f$ is a limit of finite combinations. $\square$

Step (4 ⇒ 1) is where completeness enters: the partial sums converge only because the space has a limit for them. A Hilbert space is **separable** if it has a countable dense set. Applying Gram–Schmidt to a countable dense set gives a countable orthonormal basis, and the map $f \mapsto (\langle f, e_k\rangle)_k$ is then a linear bijection $H \to \ell^2$ that preserves inner products, by Parseval. Up to isomorphism, there is only one infinite-dimensional separable Hilbert space. The trigonometric system is a basis of $L^2(-\pi, \pi)$ (<a href="/math/fourier/fourier-series/">Fourier series</a>), the Legendre polynomials are a basis of $L^2(-1, 1)$ (Weierstrass), and the Haar functions are a basis of $L^2(0, 1)$ (step functions on dyadic intervals are dense).

### The Riesz representation theorem

**Theorem 7 (Riesz, 1907; Fréchet).** If $\ell$ is a continuous linear functional on a Hilbert space $H$, there is a unique $g \in H$ with $\ell(f) = \langle f, g\rangle$ for all $f$, and $\lVert\ell\rVert = \sup_{\lVert f\rVert\le1}\lvert\ell(f)\rvert = \lVert g\rVert$.

*Proof.* If $\ell = 0$ take $g = 0$. Otherwise its kernel $N = \{f : \ell(f) = 0\}$ is a closed subspace (by continuity) and not all of $H$. By the projection theorem, $N^\perp \ne \{0\}$; pick $z \in N^\perp$ with $\ell(z) = 1$. For any $f$, $f - \ell(f)z \in N$, so $\langle f - \ell(f)z, z\rangle = 0$, giving $\ell(f) = \langle f, z\rangle/\lVert z\rVert^2$. Set $g = z/\lVert z\rVert^2$. Uniqueness: if $\langle f, g - g'\rangle = 0$ for all $f$, take $f = g - g'$. The norm: $\lvert\ell(f)\rvert \le \lVert f\rVert\lVert g\rVert$ by Cauchy–Schwarz, with equality at $f = g$. $\square$

Three uses:

- **Gradients.** If $F : H \to \mathbb R$ is differentiable at $u$, its derivative $DF(u)$ is a continuous linear functional, and its representer is the gradient: $DF(u)[h] = \langle h, \nabla F(u)\rangle$. The gradient depends on the inner product. In $\mathbb R^n$ with $\langle u, v\rangle_A = u^\top Av$ the gradient is $A^{-1}\nabla F$, which is how preconditioning and the natural gradient arise. For $F(u) = \frac12\int u^2$ on functions, the $L^2$ gradient is $u$, while the $H^1$ gradient solves $g - g'' = u$, a smoothed version.
- **Weak solutions.** For $-u'' + u = f$ on $(0, 1)$ with zero ends, the functional $v \mapsto \int fv$ is continuous on $H^1_0$, whose inner product is $\int(u'v' + uv)$. Riesz gives a unique $u$ with $\int(u'v' + uv) = \int fv$ for all $v$: a weak solution, obtained without solving anything. This is the Lax–Milgram method in its simplest case.
- **Kernels.** Example (f) showed that evaluation is not continuous on $L^2$. A Hilbert space of functions in which every evaluation $f \mapsto f(x)$ is continuous has, by Riesz, a representer $k_x$ with $f(x) = \langle f, k_x\rangle$, and $k(x, y) = \langle k_x, k_y\rangle$ is its reproducing kernel (<Ref to="math/functional/kernels-and-rkhs">kernels and RKHS</Ref>).

In quantum mechanics a state is a unit vector $\psi$ in a complex Hilbert space, observables are self-adjoint operators, and the probability of finding the system in state $\phi$ is $\lvert\langle\phi, \psi\rangle\rvert^2$. Parseval is the statement that these probabilities add up to 1 over an orthonormal basis of outcomes (<Ref to="physics/quantum/states-as-vectors">states as vectors</Ref>).

## 8. Pitfalls

- **Assuming a closest point exists.** It needs completeness, and a closed convex set. In an incomplete space or for a non-closed subspace the infimum need not be attained.
- **Treating $L^2$ functions as functions.** An element of $L^2$ is an equivalence class, so "$f(0)$" means nothing. Point values need a stronger space, such as continuous functions or an RKHS.
- **Using a basis of nearly parallel vectors.** Monomials, radial basis functions with wide bandwidth and overcomplete dictionaries give ill-conditioned Gram matrices. Orthonormalise, or regularise.
- **Confusing a basis with a Hamel basis.** An orthonormal basis expresses each vector as a convergent infinite series. A Hamel basis needs finite combinations only, and in an infinite-dimensional Hilbert space it is uncountable and useless in practice.
- **Forgetting which inner product you are in.** Orthogonality, projections and gradients all change with the inner product. The $L^2$ and $H^1$ projections of the same function are different.
- **Expecting $L^2$ convergence to control values.** A sequence can converge in $L^2$ while failing to converge at any given point: the "typewriter" sequence of moving indicator functions does exactly that.

## 9. Simulation

[`sims/hilbert.py`](/math/functional/hilbert-spaces/sims/hilbert/) checks the following:

- normal equations with the Hilbert matrix against orthonormal Legendre projection, for degrees 3 to 15;
- the parallelogram law in the $\ell^2$, $\ell^1$ and max norms;
- the Cauchy sequence $\tanh(nx)$ and its discontinuous limit;
- the best quadratic for $\lvert x\rvert$, orthogonality of its residual, and Pythagoras;
- conditional expectation as the projection onto functions of $X$;
- Bessel and Parseval for the square wave in sines and Haar, and for $\lvert x\rvert$ in Legendre and cosines;
- the Riesz representer of evaluation on polynomials, and its growing norm.

## 12. Connections

- **← <Ref to="math/linalg/least-squares-projection#why-closest">least squares as projection</Ref>:** the finite-dimensional projection theorem and normal equations.
- **← <Ref to="math/calculus/real-analysis#completeness">real analysis</Ref>:** completeness, Cauchy sequences and the limits that make the theory work.
- **↔ <a href="/math/fourier/fourier-series/">Fourier series</a>:** the trigonometric system as an orthonormal basis of $L^2$, and Parseval.
- **→ <Ref to="math/functional/kernels-and-rkhs">kernels and RKHS</Ref>:** Hilbert spaces where evaluation is continuous, the setting for kernel methods and Gaussian processes.
- **→ <Ref to="physics/quantum/states-as-vectors">quantum states</Ref>:** states as unit vectors, probabilities as squared inner products.

## Further reading

- Kreyszig, *Introductory Functional Analysis with Applications*, ch. 3: inner product spaces, projections, orthonormal sets and Riesz.
- Axler, *Measure, Integration & Real Analysis*, ch. 8: Hilbert spaces after the Lebesgue integral, with $L^2$ completeness.
- Young, *An Introduction to Hilbert Space*: a short, readable treatment with approximation-theory examples.
