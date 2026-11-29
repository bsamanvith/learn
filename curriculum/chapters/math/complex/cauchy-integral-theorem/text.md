# Cauchy's theorem and integral formula

The tour defined contour integrals, watched them vanish for holomorphic functions, derived Cauchy's
integral formula and used it to explain radii of convergence, the maximum principle and Liouville's
theorem. This text proves it all: the basic estimates, Goursat's theorem, Cauchy's theorem on discs and its
deformation form, the integral formula with all derivatives, analyticity, Morera, Liouville, the fundamental
theorem of algebra, the maximum modulus principle, and a real integral computed by moving a contour.

Notation: a *curve* is a piecewise $C^1$ map $\gamma: [a, b] \to \mathbb C$, *closed* if $\gamma(a) = \gamma(b)$. A *domain* is a
nonempty connected open set $\Omega \subseteq \mathbb C$. $D(c, r)$ is the open disc, $C(c, r)$ its boundary circle traversed once
counter-clockwise. Holomorphic means complex-differentiable at every point of an open set, as in
<Ref to="math/complex/holomorphic-functions">Holomorphic functions</Ref>; we do *not* assume $f'$ continuous. Line
integrals and Green's theorem are from <Ref to="math/calculus/vector-calculus">Vector calculus</Ref>.

## 1. Hook: rigidity

A real function can be smooth and still do anything: $e^{-1/x^2}$ (set to 0 at 0) has every derivative 0 at the origin
and is not zero. Knowing it on $[-1, 0]$ tells you nothing about $[0, 1]$. Complex-differentiable functions are
nothing like that. Knowing one on a tiny circle determines it everywhere inside; once differentiable, it is
differentiable infinitely often; if it is bounded on the whole plane, it is constant. All of this flows from one
fact: the integral of a holomorphic function round a closed loop is zero.

The payoff is practical as well as beautiful. Shifting a path of integration into the complex plane evaluates real
integrals that resist every real method, and the radius of convergence of any power series becomes visible:
the distance to the nearest point where the function stops being holomorphic.

## 2. Intuition: tiny rotations cancel

$\int_\gamma f\,dz$ adds up the steps $dz$ of the curve, each multiplied by $f$, that is, rotated by $\arg f$ and scaled by $|f|$.
If $f$ is constant, the steps round a closed loop add to zero: you come back to where you started. If $f(z) = z$,
pairs of opposite points contribute steps rotated in compensating ways; computing, $\oint z\,dz = [z^2/2] = 0$. Any
function with an antiderivative integrates to zero round loops.

A holomorphic function is, near each point, a constant plus a linear map $h \mapsto f'(z_0)h$, both of which have
antiderivatives. So round a tiny loop the integral is zero up to an error smaller than the loop's area. Tile a big
region by tiny loops: the inner edges cancel in pairs (each is traversed once in each direction), so the big loop's
integral is the sum of the tiny ones, which is zero. That is Cauchy's theorem. It fails exactly when there is a hole
in the region, a point where $f$ is not holomorphic, and the archetype is $1/z$, which picks up $2\pi i$ each time
round $0$.

## 3. Definition

**Definition 1 (contour integral, length).** For continuous $f$ on the image of $\gamma$,
$$\int_\gamma f\,dz = \int_a^b f(\gamma(t))\gamma'(t)\,dt, \qquad L(\gamma) = \int_a^b|\gamma'(t)|\,dt.$$
The integral is unchanged by an orientation-preserving reparametrisation and changes sign under reversal.

**Definition 2 (primitive).** $F$ is a *primitive* of $f$ on $\Omega$ if $F$ is holomorphic with $F' = f$.

**Definition 3 (winding number).** For a closed curve $\gamma$ and $a \notin \gamma$,
$$n(\gamma, a) = \frac1{2\pi i}\oint_\gamma\frac{dz}{z - a},$$
an integer (Theorem 9) counting how many times $\gamma$ goes round $a$ counter-clockwise.

**Definition 4 (homotopy, simply connected).** Two closed curves $\gamma_0, \gamma_1: [0,1] \to \Omega$ are *homotopic in $\Omega$*
if there is a continuous $H: [0,1]^2 \to \Omega$ with $H(\cdot, 0) = \gamma_0$, $H(\cdot, 1) = \gamma_1$ and each $H(\cdot, s)$ closed. $\Omega$ is
*simply connected* if every closed curve in it is homotopic to a constant. Discs, half-planes and the plane minus a
ray are simply connected; an annulus and $\mathbb C\setminus\{0\}$ are not. See
<a href="/math/topology/fundamental-group/">The fundamental group</a>.

**Definition 5 (entire).** A function holomorphic on all of $\mathbb C$ is *entire*.

## 4. Worked examples

### (a) $\oint z^n\,dz$ round a circle

With $z = c + re^{it}$, $dz = ire^{it}dt$:
$\oint_{C(c,r)}(z - c)^n\,dz = ir^{n+1}\int_0^{2\pi}e^{i(n+1)t}dt = 2\pi i$ if $n = -1$ and $0$ otherwise. For $n \ne -1$ this is
also clear because $(z - c)^{n+1}/(n+1)$ is a primitive.

### (b) Path dependence of $\bar z$

From 0 to $1 + i$, straight: $z = t(1 + i)$, $\bar z\,dz = t(1 - i)(1 + i)dt = 2t\,dt$, total $1$. Via 1: $\int_0^1 x\,dx + \int_0^1(1 - iy)\,i\,dy = \tfrac12 + i + \tfrac12 = 1 + i$.
The two differ by $i$, which is the integral round the triangle between them: $2i \times \text{area} = 2i\cdot\tfrac12$. (In general
$\oint\bar z\,dz = 2i\cdot\text{area}$, by Green.) For $z^2$ both paths give $(1+i)^3/3$, as $z^3/3$ is a primitive.

### (c) Cauchy's formula in use

$\oint_{|z|=2}\frac{e^z}{z - 1}dz = 2\pi i\,e$. $\oint_{|z|=2}\frac{\sin z}{(z - 1)^3}dz = \frac{2\pi i}{2!}\sin''(1) = -\pi i\sin 1$.
$\oint_{|z|=2}\frac{dz}{z^2 + 1}$: partial fractions $\frac1{z^2+1} = \frac1{2i}\left(\frac1{z - i} - \frac1{z + i}\right)$ give $\frac{2\pi i}{2i}(1 - 1) = 0$, while round $i$ alone
it is $\pi$. These are the presets in the tour's first scene.

### (d) A Gaussian integral by shifting the contour

Claim: $\int_{-\infty}^\infty e^{-x^2}\cos(2bx)\,dx = \sqrt\pi\,e^{-b^2}$. Integrate the entire function $e^{-z^2}$ round the rectangle with corners
$\pm R$, $\pm R + ib$. By Cauchy the total is 0. On the top edge $z = x + ib$: $e^{-z^2} = e^{b^2}e^{-x^2}e^{-2ibx}$. On the
vertical edges $|e^{-z^2}| = e^{-R^2 + y^2} \le e^{-R^2+b^2}$, so by ML they contribute at most $2b\,e^{b^2 - R^2} \to 0$. Letting
$R \to \infty$: $\int e^{-x^2}dx - e^{b^2}\int e^{-x^2}e^{-2ibx}dx = 0$. The imaginary part of the second integral vanishes by oddness, so
$\int e^{-x^2}\cos 2bx\,dx = e^{-b^2}\sqrt\pi$. This is the Fourier transform of a Gaussian: it is a Gaussian.

### (e) Radius of convergence by inspection

$\frac{z}{e^z - 1}$ (whose Taylor coefficients are the Bernoulli numbers over $n!$) has a removable singularity at 0 and poles at
$2\pi ik$, $k \ne 0$. So its Taylor series at 0 has radius exactly $2\pi$, a fact about the growth of Bernoulli numbers
($|B_{2n}|/(2n)! \approx 2/(2\pi)^{2n}$) obtained without computing one.

## 5. Faded example

Compute $\oint_{|z|=3}\frac{z^2}{(z - 1)(z - 2)}dz$.

1. Both 1 and 2 are inside. Partial fractions: $\frac{z^2}{(z-1)(z-2)} = 1 + \frac{-1}{z - 1} + \frac{4}{z - 2}$.
2. The constant 1 integrates to 0; $\oint\frac{dz}{z - a} = 2\pi i$ for $a$ inside.
3. Total: $2\pi i(-1 + 4) = 6\pi i$.

Now you: compute $\oint_{|z|=3/2}\frac{z^2}{(z-1)(z-2)}dz$. *(Answer: only 1 is inside, so $2\pi i\cdot(-1) = -2\pi i$. Equivalently, Cauchy's formula with
$f(z) = z^2/(z - 2)$, holomorphic on the disc, at $a = 1$: $2\pi i f(1) = -2\pi i$.)*

## 6. Quick checks

1. Why does $\oint_{|z|=1}\frac{dz}{z}$ not contradict "integrals of derivatives round loops vanish"? *($1/z$ has no primitive on $\mathbb C\setminus\{0\}$: any branch of $\log$ jumps by $2\pi i$ somewhere.)*
2. Bound $\left|\oint_{|z|=R}\frac{dz}{z^2 + 1}\right|$ for $R > 1$. *(ML: $2\pi R\cdot\frac1{R^2 - 1} \to 0$; the integral is in fact 0 for every $R > 1$.)*
3. If $f$ is entire and $|f(z)| \le |z|^2$ for large $|z|$, what can $f$ be? *(Cauchy estimates on large circles kill every Taylor coefficient beyond $z^2$: $f$ is a polynomial of degree at most 2.)*
4. Can $|e^z|$ have a maximum on the open unit disc? *(No: it is nonconstant holomorphic. On the closed disc the max is $e$, at $z = 1$.)*

## 7. Theory

**Theorem 1 (basic estimates).** $\left|\int_\gamma f\,dz\right| \le L(\gamma)\max_\gamma|f|$. If $f_n \to f$ uniformly on $\gamma$, then $\int_\gamma f_n\,dz \to \int_\gamma f\,dz$.
If $F$ is a primitive of $f$, then $\int_\gamma f\,dz = F(\gamma(b)) - F(\gamma(a))$; in particular it is 0 for closed $\gamma$.

*Proof.* For the first, pick $\theta$ with $e^{i\theta}\int_\gamma f\,dz \ge 0$; then it equals $\int\operatorname{Re}(e^{i\theta}f(\gamma)\gamma')\,dt \le \int|f||\gamma'|\,dt$. The second
follows from the first. The third: $\frac{d}{dt}F(\gamma(t)) = f(\gamma(t))\gamma'(t)$ by the chain rule, then the fundamental theorem
of calculus on each $C^1$ piece. $\square$

**Theorem 2 (Goursat).** If $f$ is holomorphic on an open set containing a closed triangle $T$, then $\oint_{\partial T}f\,dz = 0$.

*Proof.* Join the midpoints of the sides to cut $T$ into four triangles $T^{(1)}, \ldots, T^{(4)}$, oriented like $T$. The inner edges
cancel, so $\oint_{\partial T} = \sum_j\oint_{\partial T^{(j)}}$, and one of them, call it $T_1$, has $|\oint_{\partial T_1}| \ge \frac14|\oint_{\partial T}|$. Repeat:
nested triangles $T_n$ with diameter $d_n = 2^{-n}d$, perimeter $p_n = 2^{-n}p$ and $|\oint_{\partial T}f| \le 4^n|\oint_{\partial T_n}f|$. They
shrink to a point $z_0 \in T$ (compactness). Differentiability at $z_0$: $f(z) = f(z_0) + f'(z_0)(z - z_0) + \psi(z)(z - z_0)$ with
$\psi(z) \to 0$. The linear part has a primitive, so $\oint_{\partial T_n}f = \oint_{\partial T_n}\psi(z)(z - z_0)dz$, which is at most
$p_n\cdot d_n\cdot\sup_{T_n}|\psi| = 4^{-n}pd\,\varepsilon_n$ with $\varepsilon_n \to 0$. So $|\oint_{\partial T}f| \le pd\,\varepsilon_n \to 0$. $\square$

**Theorem 3 (primitives on a disc; Cauchy's theorem in a disc).** A holomorphic $f$ on a disc $D$ has a primitive there, so
$\oint_\gamma f\,dz = 0$ for every closed curve $\gamma$ in $D$. The same holds if $f$ is continuous on $D$ and holomorphic except at one point.

*Proof.* Let $c$ be the centre and $F(z) = \int_{[c, z]}f(w)\,dw$ along the segment. By Goursat applied to the triangle
$c, z, z + h$: $F(z + h) - F(z) = \int_{[z, z+h]}f(w)\,dw = hf(z) + \int_{[z,z+h]}(f(w) - f(z))dw$, and the last term is
$o(|h|)$ by continuity. So $F' = f$. For the exceptional point $p$: Goursat still holds for triangles containing $p$, by
cutting out a tiny triangle round $p$ whose integral is at most its perimeter times $\max|f|$, which tends to 0. $\square$

**Theorem 4 (Cauchy's theorem, homotopy form).** If $f$ is holomorphic on $\Omega$ and the closed curves $\gamma_0, \gamma_1$ are homotopic
in $\Omega$, then $\oint_{\gamma_0}f\,dz = \oint_{\gamma_1}f\,dz$. In particular, on a simply connected domain every loop integral is 0, and
$f$ has a primitive.

*Proof.* Let $H$ be the homotopy. $H([0,1]^2)$ is compact, so there is $\varepsilon > 0$ such that every disc of radius $\varepsilon$ centred
on it lies in $\Omega$; and by uniform continuity, a grid of small squares $Q_{jk}$ in $[0,1]^2$ with $H(Q_{jk})$ inside such a disc
$D_{jk}$. On each disc $f$ has a primitive $F_{jk}$ (Theorem 3). Replace each $H(\cdot, s_k)$ by the polygon through the grid
points (same integral, since on each small piece both paths lie in a disc with a primitive). The difference of integrals
along two consecutive polygonal curves is a sum over the grid squares of integrals round the images of their boundaries, each
zero because it lies in a disc with a primitive; the vertical sides cancel by closedness. So the integral does not change from
$s_k$ to $s_{k+1}$. On a simply connected domain, define $F(z) = \int_{z_0}^zf$ along any path: well defined by what was
just shown, and $F' = f$ as in Theorem 3. $\square$

The tour's wobble slider illustrates Theorem 4: deforming the loop without crossing a singularity leaves the integral fixed.
For non-holomorphic $\bar z$ it changes, by $2i$ times the change in area.

**Theorem 5 (Cauchy's integral formula).** Let $f$ be holomorphic on an open set containing the closed disc $\bar D(c, r)$. For
$|a - c| < r$,
$$f(a) = \frac1{2\pi i}\oint_{C(c,r)}\frac{f(z)}{z - a}\,dz.$$

*Proof.* $g(z) = \frac{f(z) - f(a)}{z - a}$ (with $g(a) = f'(a)$) is continuous on a slightly larger disc and holomorphic except at $a$, so
$\oint g = 0$ by Theorem 3. Hence $\oint\frac{f(z)}{z - a}dz = f(a)\oint\frac{dz}{z - a}$. Finally $\oint_{C(c,r)}\frac{dz}{z-a} = 2\pi i$: expand
$\frac1{z - a} = \sum_{n\ge0}\frac{(a - c)^n}{(z - c)^{n+1}}$, uniformly convergent on the circle since $|a - c| < r = |z - c|$, and integrate term by
term with example (a). $\square$

**Theorem 6 (analyticity; Cauchy's derivative formula).** With $f$ as in Theorem 5, on $D(c, r)$
$$f(a) = \sum_{n\ge0}c_n(a - c)^n, \qquad c_n = \frac{f^{(n)}(c)}{n!} = \frac1{2\pi i}\oint_{C(c,r)}\frac{f(z)}{(z - c)^{n+1}}\,dz,$$
and $f^{(n)}(a) = \frac{n!}{2\pi i}\oint\frac{f(z)}{(z-a)^{n+1}}dz$. So a holomorphic function is infinitely differentiable, its derivative is holomorphic,
and its Taylor series at $c$ converges to it on the largest open disc about $c$ contained in the domain.

*Proof.* Substitute the geometric expansion of $\frac1{z - a}$ into Theorem 5 and integrate term by term (uniform convergence on the
circle). A convergent power series is differentiable term by term (as in the holomorphic functions chapter), which gives the
derivatives and the formula for $c_n$. Any open disc in the domain contains, for each smaller radius, a closed disc to which
the argument applies. $\square$

**Corollary 7 (Cauchy estimates; Liouville).** If $|f| \le M$ on $C(c, r)$, then $|f^{(n)}(c)| \le n!\,M/r^n$. A bounded entire function is
constant.

*Proof.* ML on the derivative formula: $\frac{n!}{2\pi}\cdot2\pi r\cdot\frac M{r^{n+1}}$. If $|f| \le M$ on $\mathbb C$, $|f'(c)| \le M/r$ for all $r$, so $f' \equiv 0$,
and $f$ is constant on the connected $\mathbb C$. $\square$

More generally, an entire $f$ with $|f(z)| \le A + B|z|^k$ is a polynomial of degree $\le k$: the estimate kills every $c_n$ with $n > k$.

**Corollary 8 (fundamental theorem of algebra).** Every nonconstant polynomial $p \in \mathbb C[z]$ has a root.

*Proof.* If not, $1/p$ is entire. Since $|p(z)| \ge \frac12|a_n||z|^n$ for large $|z|$, $1/p \to 0$ at infinity, so it is bounded
(continuous on a big closed disc, small outside). By Liouville it is constant, so $p$ is. $\square$

**Theorem 9 (winding numbers).** For a closed curve $\gamma$, $n(\gamma, a)$ is an integer, constant on each connected component of
$\mathbb C\setminus\gamma$, and zero on the unbounded one.

*Proof.* Let $h(t) = \int_0^t\frac{\gamma'(s)}{\gamma(s) - a}ds$. Then $\frac{d}{dt}\left[(\gamma(t) - a)e^{-h(t)}\right] = 0$, so
$e^{h(1)} = \frac{\gamma(1) - a}{\gamma(0) - a} = 1$ and $h(1) \in 2\pi i\mathbb Z$. $n(\gamma, a)$ is continuous in $a$ and integer-valued, so constant on
components; it tends to 0 as $a \to \infty$ (ML), so it is 0 on the unbounded component. $\square$

The general Cauchy theorem (Ahlfors, ch. 4): if $f$ is holomorphic on $\Omega$ and $n(\gamma, a) = 0$ for every $a \notin \Omega$, then
$\oint_\gamma f = 0$, and $n(\gamma, a)f(a) = \frac1{2\pi i}\oint_\gamma\frac{f(z)}{z - a}dz$ for $a \in \Omega\setminus\gamma$.

**Theorem 10 (Morera).** If $f$ is continuous on $\Omega$ and $\oint_{\partial T}f\,dz = 0$ for every triangle $T \subset \Omega$, then $f$ is holomorphic.

*Proof.* On each disc in $\Omega$, $F(z) = \int_{[c,z]}f$ is a primitive (as in Theorem 3), so $F$ is holomorphic, hence by Theorem 6
infinitely differentiable, and $f = F'$ is holomorphic. $\square$

Morera makes limits easy: a locally uniform limit of holomorphic functions is holomorphic (integrals over triangles pass to the
limit, Theorem 1). So $\zeta(s) = \sum n^{-s}$ is holomorphic on $\operatorname{Re}s > 1$ without any term-by-term differentiation.

**Theorem 11 (mean value property, maximum modulus principle).** $f(c) = \frac1{2\pi}\int_0^{2\pi}f(c + re^{it})\,dt$. If $|f|$ has a local maximum
at a point of a domain $\Omega$, $f$ is constant. Consequently, if $\Omega$ is bounded and $f$ is continuous on $\bar\Omega$, holomorphic on $\Omega$,
then $\max_{\bar\Omega}|f| = \max_{\partial\Omega}|f|$.

*Proof.* The mean value property is Theorem 5 with $z = c + re^{it}$, $dz = ire^{it}dt$. If $|f(c)| \ge |f|$ near $c$, then for small $r$,
$|f(c)| \le \frac1{2\pi}\int|f(c + re^{it})|dt \le |f(c)|$, so equality holds throughout, $|f| = |f(c)|$ on each small circle, so on a disc. A
holomorphic function of constant modulus on a disc is constant (Cauchy–Riemann; or the open mapping theorem), and by the identity
theorem (zeros of nonconstant holomorphic functions are isolated, from the power series) it is constant on $\Omega$. For the last part,
$|f|$ has a maximum on the compact $\bar\Omega$; if it were only inside, $f$ would be constant and the maximum would also be on the
boundary. $\square$

Applied to $1/f$ when $f$ has no zeros, $|f|$ also has no interior minimum: that is another route to the fundamental theorem of
algebra. And taking real parts, harmonic functions satisfy the same mean value and maximum principles, which is the
<a href="/math/calculus/vector-calculus/">potential theory</a> of the Laplace equation.

### Going deeper: Cauchy's theorem as a statement about topology

Theorem 4 says $\oint_\gamma f$ depends only on the homotopy class of $\gamma$. On $\mathbb C\setminus\{0\}$ the classes are the integers (how many
times round 0), and $\frac1{2\pi i}\oint\frac{dz}z$ reads the integer off: integration detects topology. The general version replaces
homotopy by homology: a loop with winding number 0 about every hole integrates to 0 even when it cannot be shrunk, like the
commutator loop $aba^{-1}b^{-1}$ round two punctures. This is the first instance of de Rham's theorem, which pairs closed
differential forms with cycles; here $f\,dz$ is closed precisely because $f$ is holomorphic. See
<Ref to="math/topology/fundamental-group">The fundamental group</Ref> and <a href="/math/calculus/differential-forms/">differential forms</a>.

## 8. Pitfalls

- **Holomorphic on and inside.** $\oint_{|z|=1}dz/z \ne 0$ although $1/z$ is holomorphic on the circle. Cauchy needs the inside too (or simple connectivity).
- **Orientation.** Formulas are for counter-clockwise loops; clockwise flips the sign.
- **The point $a$ must be inside** in Cauchy's formula. For $a$ outside, the integral is 0.
- **Smooth on $\mathbb R$ is not holomorphic on a disc.** The radius of convergence is set by complex singularities, and $e^{-1/x^2}$ has an essential one at 0.
- **Maximum modulus is about $|f|$**, not $\operatorname{Re}f$ alone in general (though $\operatorname{Re}f$, being harmonic, also obeys it); and minimum modulus needs $f \ne 0$.
- **ML is crude.** It bounds; it doesn't compute. Use it to show pieces vanish in a limit, as with the vertical sides in example (d).

## 9. Simulation

[`sims/cauchy.py`](sims/cauchy.py) uses the trapezoid rule round circles (spectrally accurate for periodic integrands). It checks
$\oint z^n\,dz$ for $n = -4, \ldots, 3$, path independence for $z^2$ and its failure for $\bar z$ with the difference $i$, $\oint\bar z\,dz = 2\pi ir^2$, the
contour scene's presets, Cauchy's formula for $e^z$ and its first four derivatives, the Taylor coefficients of $1/(1 - z)$, the divergence
of the series of $1/(1 + x^2)$ at $x = 1.2$, Cauchy estimates, the mean value and maximum principles for the four functions of the
maximum-modulus scene, the Gaussian integral of example (d), $|\sin(iy)| = \sinh y$, and winding numbers of a doubly traversed loop.

## 12. Connections

- ← <Ref to="math/complex/holomorphic-functions">Holomorphic functions</Ref>: Cauchy–Riemann, and the local picture as a rotation and scaling.
- ← <Ref to="math/calculus/vector-calculus">Vector calculus</Ref>: line integrals and Green's theorem, the first proof of Cauchy's theorem.
- → <Ref to="math/complex/residues">Residues</Ref>: Laurent series, the residue theorem and real integrals.
- ↔ <Ref to="math/topology/fundamental-group">The fundamental group</Ref>: homotopy, winding numbers, simply connected domains.
- → <a href="/math/fourier/fourier-transform/">The Fourier transform</a>: example (d) is the Fourier transform of a Gaussian.
- → <a href="/math/complex/analytic-continuation/">Analytic continuation</a>: the identity theorem and the rigidity of holomorphic functions.

### Further reading

- Needham, *Visual Complex Analysis*, ch. 8–9: pictures of why loop integrals vanish and what Cauchy's formula means.
- Stein and Shakarchi, *Complex Analysis*, ch. 1–2: the rigorous path from Goursat to Liouville and Morera.
- Ahlfors, *Complex Analysis*, ch. 4: the general homology form of Cauchy's theorem.
