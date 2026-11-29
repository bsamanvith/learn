# Residues and contour integration

The tour expanded functions in Laurent series, sorted singularities into three kinds, stated the residue theorem
and used it on real integrals and on $\sum 1/n^2$. This text proves the Laurent expansion and the classification
(with Riemann's removable singularity theorem and Casorati–Weierstrass), the residue theorem, the argument
principle and Rouché's theorem, and works through the standard families of integrals: rational functions,
Fourier-type integrals with Jordan's lemma, trigonometric integrals, indented contours, keyholes, and sums.

Notation: $D^*(c, r) = \{0 < |z - c| < r\}$ is a punctured disc, $A(c; r, R) = \{r < |z - c| < R\}$ an annulus. Contours
are counter-clockwise. We use Cauchy's theorem, the integral formula and the estimates of
<Ref to="math/complex/cauchy-integral-theorem">Cauchy's theorem and integral formula</Ref>.

## 1. Hook: integrals that don't want to be done

$\int_{-\infty}^\infty\frac{\cos x}{1 + x^2}dx$ has no elementary antiderivative. $\int_0^\infty\frac{\sin x}x dx$ converges only conditionally.
$\sum_{n\ge1}\frac1{n^2}$ defeated the Bernoullis. Each falls to the same move: view the real line, or the integers,
as part of a closed loop in $\mathbb C$, and let Cauchy's theorem reduce the loop integral to a finite sum of local
contributions, one per singular point. The local contribution is a single Laurent coefficient, usually found by
one differentiation or one limit.

The method reaches well beyond textbook integrals: inverse Laplace transforms in control theory, the
Fourier transforms behind signal processing, asymptotic counting in combinatorics (singularity analysis of
generating functions) and the explicit formula linking primes to zeros of the zeta function are all residue
calculus.

## 2. Intuition: everything integrates to zero except $1/z$

Round a circle about $c$, $\oint(z - c)^n\,dz$ is $0$ for every integer $n \ne -1$ and $2\pi i$ for $n = -1$. So if near $c$ a function
is a sum of powers, positive and negative, $f = \sum a_n(z - c)^n$, integrating round a small loop kills every term but one:
$\oint f\,dz = 2\pi i\,a_{-1}$. That coefficient, the residue, is the only part of $f$ that a loop can detect.

By Cauchy's theorem, a big loop can be shrunk onto small loops round each singular point inside, without changing the
integral. So the big integral is $2\pi i$ times the sum of residues. Everything else is technique: choose a loop whose
integral contains the quantity you want, and whose other pieces you can show are zero or known.

## 3. Definition

**Definition 1 (Laurent series).** A *Laurent series* about $c$ is $\sum_{n=-\infty}^{\infty}a_n(z - c)^n$; it converges on an annulus
$A(c; r, R)$ when $\sum_{n\ge0}a_n(z-c)^n$ converges for $|z - c| < R$ and $\sum_{n\ge1}a_{-n}(z - c)^{-n}$ for $|z - c| > r$. The
negative part is the *principal part*.

**Definition 2 (isolated singularity).** $c$ is an *isolated singularity* of $f$ if $f$ is holomorphic on some $D^*(c, r)$ but not at
$c$ (or not defined there). With the Laurent series of $f$ on $D^*(c, r)$:
- *removable* if $a_n = 0$ for all $n < 0$;
- a *pole of order* $m \ge 1$ if $a_{-m} \ne 0$ and $a_n = 0$ for $n < -m$ (*simple* if $m = 1$);
- *essential* if $a_n \ne 0$ for infinitely many $n < 0$.

A function holomorphic on $\Omega$ except for poles is *meromorphic* on $\Omega$.

**Definition 3 (residue).** $\operatorname{Res}_cf = a_{-1}$, the coefficient of $(z - c)^{-1}$ in the Laurent series on a punctured disc
about $c$. Equivalently $\operatorname{Res}_cf = \frac1{2\pi i}\oint_{C(c,\rho)}f\,dz$ for small $\rho$.

**Definition 4 (order of a zero).** A holomorphic $f$ has a *zero of order* $k$ at $c$ if $f(c) = \cdots = f^{(k-1)}(c) = 0 \ne f^{(k)}(c)$, i.e.
$f = (z - c)^kg$ with $g(c) \ne 0$.

## 4. Worked examples

### (a) One function, three Laurent series

$f(z) = \frac1{z(z - 1)}$ is holomorphic on $0 < |z| < 1$ and on $|z| > 1$. On the first,
$f = -\frac1z\cdot\frac1{1 - z} = -\frac1z - 1 - z - z^2 - \cdots$, so $\operatorname{Res}_0f = -1$. On $|z| > 1$,
$f = \frac1{z^2}\cdot\frac1{1 - 1/z} = \frac1{z^2} + \frac1{z^3} + \cdots$, with no $1/z$ term: consistent with
$\oint_{|z|=2}f = 2\pi i(\operatorname{Res}_0 + \operatorname{Res}_1) = 2\pi i(-1 + 1) = 0$. About $c = 1$, on $0 < |z - 1| < 1$:
$f = \frac1{z-1}\cdot\frac1{1 + (z-1)} = \frac1{z-1} - 1 + (z - 1) - \cdots$, residue 1.

### (b) Computing residues

- $\frac{e^z}{z^2}$ at 0: pole of order 2, $\operatorname{Res} = \frac{d}{dz}e^z|_0 = 1$.
- $\frac{z^2 - 1}{z^2 + 1}$ at $\pm i$: $g/h'$ gives $\frac{-2}{\pm2i} = \pm i$.
- $\frac1{z^4 + 1}$ at a root $\omega$ of $z^4 = -1$: $\frac1{4\omega^3} = -\frac\omega4$.
- $\frac{\sin z}{z^4} = \frac1{z^3} - \frac1{6z} + \cdots$: residue $-\frac16$.
- $\pi\cot\pi z$ at $n \in \mathbb Z$: $\frac{\pi\cos\pi z}{\pi\cos\pi z}|_{n} = 1$.
- $e^{1/z}$ at 0: essential, $a_{-1} = 1$.

### (c) $\int_{-\infty}^\infty\frac{dx}{1 + x^4} = \frac{\pi}{\sqrt2}$

Close with the upper semicircle $\Gamma_R$. On it, $|1 + z^4| \ge R^4 - 1$, so $|\int_{\Gamma_R}| \le \frac{\pi R}{R^4 - 1} \to 0$. The poles inside are
$\omega_1 = e^{i\pi/4}$, $\omega_2 = e^{3i\pi/4}$, with residues $-\omega_k/4$. So the integral is
$2\pi i\cdot\left(-\tfrac14\right)(\omega_1 + \omega_2) = -\tfrac{\pi i}2\cdot i\sqrt2 = \tfrac{\pi}{\sqrt2}$, since $\omega_1 + \omega_2 = i\sqrt2$.

### (d) $\int_0^{2\pi}\frac{d\theta}{a + b\cos\theta} = \frac{2\pi}{\sqrt{a^2 - b^2}}$ for $a > |b|$

With $z = e^{i\theta}$: $\oint_{|z|=1}\frac{1}{a + \frac b2(z + z^{-1})}\frac{dz}{iz} = \frac2{i}\oint\frac{dz}{bz^2 + 2az + b}$. The roots of the quadratic are
$z_\pm = \frac{-a \pm\sqrt{a^2 - b^2}}b$, with $z_+z_- = 1$; only $z_+$ is inside. The residue is $\frac1{b(z_+ - z_-)} = \frac1{2\sqrt{a^2 - b^2}}$, so the
integral is $\frac2i\cdot2\pi i\cdot\frac1{2\sqrt{a^2-b^2}}$. For $a = 2$, $b = 1$: $2\pi/\sqrt3$.

### (e) $\sum_{n\ge1}\frac1{n^2} = \frac{\pi^2}6$

Let $g(z) = \frac{\pi\cot\pi z}{z^2}$ and $Q_N$ the square with corners $(N + \frac12)(\pm1 \pm i)$. On $Q_N$, $|\cot\pi z| \le 2$ (it avoids the poles by
$\frac12$), so $|\oint_{Q_N}g| \le 8(N + \frac12)\cdot\frac{2\pi}{(N + 1/2)^2} \to 0$. Inside: residues $\frac1{n^2}$ at $n \ne 0$, and at 0, from
$\pi\cot\pi z = \frac1z - \frac{\pi^2z}3 - \cdots$, the residue of $g$ is $-\frac{\pi^2}3$. So $2\sum_{n\ge1}\frac1{n^2} - \frac{\pi^2}3 = 0$. The same with
$\frac{\pi\cot\pi z}{z^2 + a^2}$ gives $\sum_{n\in\mathbb Z}\frac1{n^2 + a^2} = \frac\pi a\coth\pi a$.

## 5. Faded example

Compute $\int_{-\infty}^\infty\frac{x\sin x}{x^2 + 4}dx$.

1. It is $\operatorname{Im}\int\frac{xe^{ix}}{x^2 + 4}dx$. Use $f(z) = \frac{ze^{iz}}{z^2 + 4}$ and the upper semicircle; only $2i$ is inside.
2. The arc: $|z/(z^2 + 4)| \le \frac{R}{R^2 - 4} \to 0$, and Jordan's lemma (Theorem 7) shows $\int_{\Gamma_R}e^{iz}g(z)dz \to 0$ whenever $g \to 0$ uniformly on the arcs.
3. $\operatorname{Res}_{2i}f = \frac{2i\,e^{-2}}{4i} = \frac{e^{-2}}2$, so $\int\frac{xe^{ix}}{x^2+4}dx = 2\pi i\cdot\frac{e^{-2}}2 = \pi ie^{-2}$.

Now you: read off the answer and say why $\int\frac{x\cos x}{x^2 + 4}dx = 0$. *(Answer: the imaginary part is $\pi/e^2$. The real part is
0 because $\frac{x\cos x}{x^2+4}$ is odd, matching $\operatorname{Re}(\pi ie^{-2}) = 0$.)*

## 6. Quick checks

1. Does $\frac{z}{\sin z}$ have a pole at 0? *(No: removable, value 1. Its poles are at $k\pi$, $k \ne 0$.)*
2. Can a function have a pole at $c$ and be bounded near $c$? *(No: $|f| \sim |a_{-m}||z - c|^{-m} \to \infty$.)*
3. What is $\operatorname{Res}_0\frac{1}{z^2\sin z}$? *($\frac1{\sin z} = \frac1z + \frac z6 + \cdots$, so $\frac1{z^2\sin z} = \frac1{z^3} + \frac1{6z} + \cdots$: $\frac16$.)*
4. Why use $e^{iz}$ rather than $\cos z$ for Fourier-type integrals? *($|\cos(x + iy)| \approx \frac12e^{|y|}$ blows up on the arc; $|e^{iz}| = e^{-y} \le 1$ in the upper half plane.)*

## 7. Theory

**Theorem 1 (Laurent expansion).** If $f$ is holomorphic on $A = A(c; r, R)$, then $f(z) = \sum_{n\in\mathbb Z}a_n(z - c)^n$ on $A$, converging absolutely
and uniformly on compact subsets, with
$$a_n = \frac1{2\pi i}\oint_{C(c,\rho)}\frac{f(z)}{(z - c)^{n+1}}dz \quad\text{for any } r < \rho < R.$$
The expansion is unique.

*Proof.* Take $c = 0$ and $r < r_1 < |a| < R_1 < R$. The cycle $C(0, R_1) - C(0, r_1)$ winds once round $a$ and zero times round every point
outside $A$, so the general Cauchy formula gives $f(a) = \frac1{2\pi i}\oint_{|z|=R_1}\frac{f(z)}{z - a}dz - \frac1{2\pi i}\oint_{|z|=r_1}\frac{f(z)}{z - a}dz$. (Directly:
join the two circles by a cross-cut; the region between becomes simply connected minus $a$.) On the outer circle expand
$\frac1{z - a} = \sum_{n\ge0}\frac{a^n}{z^{n+1}}$; on the inner, $-\frac1{z - a} = \sum_{n\ge1}\frac{z^{n-1}}{a^n}$; both converge uniformly, so integrate term by term.
The coefficients are independent of the radius by Cauchy's theorem on the annulus between two circles. Uniqueness: if
$\sum a_nz^n = 0$ on a circle, multiply by $z^{-k-1}$ and integrate term by term to get $a_k = 0$. $\square$

**Theorem 2 (Riemann's removable singularity theorem).** If $f$ is holomorphic and bounded on $D^*(c, r)$, then $c$ is removable: $f$ extends
holomorphically to $D(c, r)$.

*Proof.* If $|f| \le M$, then $|a_{-n}| = \left|\frac1{2\pi i}\oint_{C(c,\rho)}f(z)(z - c)^{n-1}dz\right| \le M\rho^n$ for every small $\rho$, so $a_{-n} = 0$ for $n \ge 1$.
Define $f(c) = a_0$. $\square$

**Theorem 3 (poles).** $c$ is a pole of order $m$ iff $f(z) = \frac{g(z)}{(z - c)^m}$ near $c$ with $g$ holomorphic, $g(c) \ne 0$; iff $1/f$ has a zero of order $m$ at $c$
(after removing the singularity); and then $|f(z)| \to \infty$ as $z \to c$. The residue at a pole of order $m$ is
$$\operatorname{Res}_cf = \frac1{(m-1)!}\lim_{z\to c}\frac{d^{m-1}}{dz^{m-1}}\left[(z - c)^mf(z)\right],$$
and at a simple pole of $g/h$ with $g(c) \ne 0$, $h(c) = 0$, $h'(c) \ne 0$, it is $g(c)/h'(c)$.

*Proof.* $g(z) = (z - c)^mf(z) = a_{-m} + a_{-m+1}(z - c) + \cdots$ is holomorphic with $g(c) = a_{-m} \ne 0$, and $a_{-1}$ is the coefficient of $(z - c)^{m-1}$ in
$g$, which is $g^{(m-1)}(c)/(m-1)!$. The reciprocal statement: $1/f = (z - c)^m/g$. For $g/h$: $(z - c)\frac{g}{h} = g\cdot\frac{z - c}{h(z) - h(c)} \to \frac{g(c)}{h'(c)}$. $\square$

**Theorem 4 (Casorati–Weierstrass).** If $c$ is an essential singularity of $f$, then $f(D^*(c, \delta))$ is dense in $\mathbb C$ for every $\delta > 0$.

*Proof.* If not, some disc $D(w, \varepsilon)$ is missed, and $g = \frac1{f - w}$ is holomorphic and bounded by $1/\varepsilon$ on $D^*(c, \delta)$. By Theorem 2, $g$
extends holomorphically to $c$. If $g(c) \ne 0$, $f = w + 1/g$ is holomorphic at $c$; if $g$ has a zero of order $k$, $f$ has a pole of order $k$. Either way $c$ is
not essential. $\square$

Picard's great theorem strengthens this: in every punctured neighbourhood of an essential singularity $f$ takes every complex value, with at
most one exception, infinitely often. For $e^{1/z}$ the exception is 0. The classification by behaviour is therefore:
bounded near $c$ (removable), $|f| \to \infty$ (pole), neither (essential).

**Theorem 5 (residue theorem).** Let $f$ be holomorphic on a domain $\Omega$ except at isolated points $z_1, \ldots, z_n$, and let $\gamma$ be a closed curve
in $\Omega\setminus\{z_k\}$ with $n(\gamma, a) = 0$ for all $a \notin \Omega$. Then
$$\oint_\gamma f\,dz = 2\pi i\sum_{k=1}^nn(\gamma, z_k)\operatorname{Res}_{z_k}f.$$

*Proof.* Let $P_k$ be the principal part of $f$ at $z_k$; it converges on $\mathbb C\setminus\{z_k\}$ (the negative-power part of a Laurent series on a punctured disc
converges for all $|z - z_k| > 0$). Then $g = f - \sum_kP_k$ has only removable singularities, so it is holomorphic on $\Omega$ and $\oint_\gamma g = 0$ by
Cauchy's theorem. Finally $\oint_\gamma P_k = \sum_{n\ge1}a^{(k)}_{-n}\oint_\gamma(z - z_k)^{-n}dz = 2\pi i\,n(\gamma, z_k)a^{(k)}_{-1}$, as $(z - z_k)^{-n}$ has a primitive for
$n \ge 2$; term-by-term integration is justified by uniform convergence on $\gamma$. $\square$

**Theorem 6 (argument principle; Rouché).** Let $f$ be meromorphic on a neighbourhood of a closed disc (or a region bounded by a simple closed
curve $\gamma$), with no zeros or poles on $\gamma$. Then
$$\frac1{2\pi i}\oint_\gamma\frac{f'(z)}{f(z)}dz = Z - P,$$
the number of zeros minus the number of poles inside, counted with multiplicity; this equals the winding number of $f\circ\gamma$ about 0.
*Rouché:* if $f, g$ are holomorphic and $|g| < |f|$ on $\gamma$, then $f$ and $f + g$ have the same number of zeros inside.

*Proof.* If $f = (z - c)^kh$ with $h(c) \ne 0$ ($k$ negative for a pole), then $\frac{f'}f = \frac k{z - c} + \frac{h'}h$ with $h'/h$ holomorphic near $c$: residue $k$.
Apply Theorem 5. The substitution $w = f(z)$ gives $\oint_\gamma\frac{f'}fdz = \oint_{f\circ\gamma}\frac{dw}w$, the winding number. For Rouché, consider
$f_t = f + tg$, $t \in [0, 1]$: $|f_t| \ge |f| - |g| > 0$ on $\gamma$, so the zero count $\frac1{2\pi i}\oint f_t'/f_t$ is a continuous integer-valued function of $t$,
hence constant. $\square$

Rouché re-proves the fundamental theorem of algebra with a count: for $p(z) = z^n + \cdots$, on a large circle $|z^n| > |p(z) - z^n|$, so $p$ has
exactly $n$ zeros inside. For $z^5 + 3z + 1$: on $|z| = 1$, $|3z| = 3 > |z^5 + 1|$, so one zero in the unit disc; on $|z| = 2$, $|z^5| = 32 > 7$, so
all five in $|z| < 2$.

**Theorem 7 (Jordan's lemma).** If $g$ is continuous on the upper half plane for large $|z|$ and $M_R = \max_{\Gamma_R}|g| \to 0$, where $\Gamma_R$ is the upper
semicircle of radius $R$, then $\int_{\Gamma_R}e^{i\lambda z}g(z)dz \to 0$ for every $\lambda > 0$.

*Proof.* $|e^{i\lambda Re^{i\theta}}| = e^{-\lambda R\sin\theta}$. With $\sin\theta \ge 2\theta/\pi$ on $[0, \pi/2]$ and symmetry,
$\left|\int_{\Gamma_R}\right| \le M_RR\int_0^\pi e^{-\lambda R\sin\theta}d\theta \le 2M_RR\int_0^{\pi/2}e^{-2\lambda R\theta/\pi}d\theta < \frac{\pi M_R}\lambda \to 0$. $\square$

Jordan is what lets $\int\frac{x\sin x}{x^2+4}$ (integrand only $O(1/x)$) be done, where ML alone gives the useless bound $\pi R\cdot\frac{R}{R^2 - 4}$.

**Theorem 8 (standard integrals).** Let $P, Q$ be polynomials, $Q$ without real zeros.
(i) If $\deg Q \ge \deg P + 2$: $\int_{-\infty}^\infty\frac PQ dx = 2\pi i\sum_{\operatorname{Im}z_k > 0}\operatorname{Res}_{z_k}\frac PQ$.
(ii) If $\deg Q \ge \deg P + 1$ and $\lambda > 0$: $\int_{-\infty}^\infty\frac PQe^{i\lambda x}dx = 2\pi i\sum_{\operatorname{Im}z_k > 0}\operatorname{Res}_{z_k}\frac{P}{Q}e^{i\lambda z}$ (as an improper integral).
(iii) For $R(x, y)$ rational without poles on the unit circle: $\int_0^{2\pi}R(\cos\theta, \sin\theta)d\theta = \oint_{|z|=1}R\left(\frac{z + z^{-1}}2, \frac{z - z^{-1}}{2i}\right)\frac{dz}{iz}$.
(iv) For $0 < a < 1$: $\int_0^\infty\frac{x^{a-1}}{1 + x}dx = \frac\pi{\sin\pi a}$.
(v) If a simple pole $x_0$ lies on the real axis, the principal value integral gets an extra $\pi i\operatorname{Res}_{x_0}$ from the small semicircle that dodges it.

*Proof.* (i) ML on the arc; (ii) Jordan's lemma; (iii) substitution. (iv) Keyhole: take the branch $z^{a-1} = |z|^{a-1}e^{i(a-1)\arg z}$ with
$0 < \arg z < 2\pi$, a contour along the top of the cut from $\varepsilon$ to $R$, round $|z| = R$, back along the bottom, and round $|z| = \varepsilon$. The small and
large circles vanish (since $0 < a < 1$). On the bottom edge $z^{a-1}$ is multiplied by $e^{2\pi i(a-1)}$. The one pole, $-1 = e^{i\pi}$, has residue
$e^{i\pi(a-1)}$. So $(1 - e^{2\pi i(a - 1)})I = 2\pi ie^{i\pi(a-1)}$, and $I = \frac{2\pi i}{e^{-i\pi(a-1)} - e^{i\pi(a-1)}} = \frac{\pi}{\sin\pi a}$.
(v) On a small semicircle $z = x_0 + \varepsilon e^{i\theta}$, $\theta: \pi \to 0$, $f \approx \frac{\operatorname{Res}}{z - x_0}$ contributes $-\pi i\operatorname{Res}$; as $\varepsilon \to 0$ the
other terms vanish. $\square$

Applying (v) to $\frac{e^{iz}}z$ with a large and a small semicircle: $\operatorname{PV}\int\frac{e^{ix}}xdx - \pi i = 0$, so $\int_{-\infty}^\infty\frac{\sin x}xdx = \pi$,
Dirichlet's integral.

### Going deeper: residues as a counting machine

The sum trick of example (e) is a general principle: a function with simple poles of residue 1 at the points you want to sum over (like $\pi\cot\pi z$ at
integers, or $f'/f$ at zeros of $f$) turns a sum into a contour integral, and moving the contour turns it into something else. With $f = \zeta$, the
Riemann zeta function, and $\frac{\zeta'}{\zeta}$, this is how Riemann's explicit formula expresses the prime-counting function as a sum over the zeros
of $\zeta$; see <a href="/math/number-theory/analytic-number-theory/">Analytic number theory</a>. In combinatorics the same idea, applied to the
singularity of a generating function nearest the origin, gives asymptotic counts: the radius of convergence sets the exponential growth, and the type
of singularity sets the polynomial correction (Flajolet and Sedgewick, *Analytic Combinatorics*).

## 8. Pitfalls

- **Laurent series depend on the annulus.** $\frac1{z(z-1)}$ has residue $-1$ at 0, but its expansion on $|z| > 1$ has no $1/z$ term. Use the punctured disc at the point.
- **Use $e^{iz}$, not $\cos z$ or $\sin z$**, when closing in the upper half plane; take real or imaginary parts at the end.
- **Check the arc vanishes.** Degree difference 2 for ML; Jordan's lemma for $e^{i\lambda z}$ with degree difference 1; otherwise think again.
- **Poles on the contour** need indentation and give principal values, with a half residue.
- **Branch cuts** need a consistent branch: on a keyhole, $z^{a-1}$ differs by $e^{2\pi i(a-1)}$ on the two sides.
- **Order of a pole is not the power in the denominator.** $\frac{\sin z}{z^4}$ has a pole of order 3, and $\frac{1 - \cos z}{z^2}$ none at all.

## 9. Simulation

[`sims/residues.py`](sims/residues.py) computes Laurent coefficients as loop integrals (for $e^{1/z}$, and for $\frac1{z(z-1)}$ on both annuli),
checks the residues of example (b), and verifies numerically $\int\frac{dx}{1+x^2} = \pi$, $\int\frac{dx}{1+x^4} = \frac\pi{\sqrt2}$, $\int\frac{\cos x}{1+x^2} = \frac\pi e$, that segment
+ arc $= \pi$ for every $R > 1$ with the arc bound, $\int_0^{2\pi}\frac{d\theta}{a + b\cos\theta} = \frac{2\pi}{\sqrt{a^2-b^2}}$, Dirichlet's integral, the keyhole integral at
$a = \frac13$, $\sum\frac1{n^2} = \frac{\pi^2}6$ and $\sum\frac1{n^2+a^2} = \frac\pi a\coth\pi a$, the residue $-\frac{\pi^2}3$, the zero counts for $z^5 + 3z + 1$ by the argument principle against
numpy's roots, and the Fourier transform $\int\frac{e^{-i\xi x}}{1+x^2}dx = \pi e^{-|\xi|}$.

## 12. Connections

- ← <Ref to="math/complex/cauchy-integral-theorem">Cauchy's theorem and integral formula</Ref>: deformation of contours, and the coefficient formula behind Laurent series.
- → <Ref to="math/fourier/fourier-transform">The Fourier transform</Ref>: $\widehat{\tfrac1{1+x^2}}(\xi) = \pi e^{-|\xi|}$, and inverse transforms of rational functions.
- → <a href="/math/complex/analytic-continuation/">Analytic continuation</a>: meromorphic continuation of $\Gamma$ and $\zeta$, whose poles have known residues.
- → <a href="/math/number-theory/analytic-number-theory/">Analytic number theory</a>: the explicit formula, a residue sum over zeros of $\zeta$.
- → <a href="/math/topology/fundamental-group/">The fundamental group</a>: the argument principle as a winding number, a degree of a map of circles.

### Further reading

- Needham, *Visual Complex Analysis*, ch. 9: the geometry of Laurent series and residues.
- Stein and Shakarchi, *Complex Analysis*, ch. 3: zeros and poles, residues, Rouché and the open mapping theorem, with many integrals.
- Ahlfors, *Complex Analysis*, ch. 4 §5: the classical families of definite integrals.
