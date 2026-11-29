# Complex numbers and the complex plane

The tour met $i$ as a quarter turn, saw multiplication rotate and scale the plane, summed the
exponential series to get Euler's formula, drew roots of unity as polygons, and watched a
polynomial's image wind round the origin. This text builds $\mathbb C$ as a field, proves the
polar form and the exponent law from the series, finds every $n$-th root, explains why the
logarithm is many-valued, and proves the fundamental theorem of algebra twice: once by a
minimum-modulus argument that is complete, once by winding numbers.

Notation: $z = x + iy$ with $x = \operatorname{Re}z$, $y = \operatorname{Im}z$ real. $\bar z = x - iy$ is the conjugate,
$|z| = \sqrt{x^2 + y^2}$ the modulus, $\arg z$ an argument (an angle with $z = |z|(\cos\theta + i\sin\theta)$,
defined up to multiples of $2\pi$), $\operatorname{Arg} z \in (-\pi, \pi]$ the principal one. $\omega_n = e^{2\pi i/n}$.

## 1. Hook: Bombelli's impossible root

In 1545 Cardano published a formula for $x^3 = px + q$:
$$
x = \sqrt[3]{\tfrac q2 + \sqrt{\tfrac{q^2}4 - \tfrac{p^3}{27}}} + \sqrt[3]{\tfrac q2 - \sqrt{\tfrac{q^2}4 - \tfrac{p^3}{27}}} .
$$
For $x^3 = 15x + 4$ it gives $x = \sqrt[3]{2 + \sqrt{-121}} + \sqrt[3]{2 - \sqrt{-121}}$, a square root of a
negative number. Yet $x = 4$ is plainly a root: $64 = 60 + 4$. Around 1572 Bombelli decided to
compute with $\sqrt{-1}$ as if it were a number, and noticed $(2 + i)^3 = 8 + 12i - 6 - i = 2 + 11i$. So
the two cube roots are $2 + i$ and $2 - i$, and their sum is 4. The imaginary parts cancel and a real
answer comes out of a calculation that passes through numbers that "don't exist".

Two questions. What are these numbers, so that calculating with them is safe? And why do they
work so well that every polynomial equation, not just cubics, has all its solutions among them?

## 2. Intuition: the plane as a number system

The real line has two operations with pictures: adding $a$ slides the line, multiplying by $a > 0$
stretches it, and multiplying by $-1$ flips it. A flip is a half turn of the line inside the plane. If we
allow quarter turns, there is a number $i$ with $i^2 = -1$, and it lives off the line, at height 1.

So complex numbers are points of the plane. Adding them is adding vectors. Multiplying by
$w$ is the similarity of the plane that sends 1 to $w$: a rotation by $\arg w$ combined with a stretch by
$|w|$. Everything else follows from this:

- the product of lengths is the length of the product, and angles add;
- dividing by $w$ undoes the rotation and stretch, so every nonzero number can be divided by;
- the points of modulus 1 are pure rotations, and $e^{i\theta}$ is the rotation by $\theta$, the only reasonable
  meaning of "exponential" for which $e^{i\alpha}e^{i\beta} = e^{i(\alpha + \beta)}$.

The limits of the picture: there is no ordering of $\mathbb C$ compatible with multiplication (is $i$
positive? Then $i^2 = -1 > 0$; negative? Then $(-i)^2 = -1 > 0$). And angles are only defined up to full
turns, which makes logarithms and roots many-valued (§7, Theorem 6).

## 3. Definition

**The field $\mathbb C$.** $\mathbb C$ is $\mathbb R^2$ with
$$
(x, y) + (u, v) = (x + u, y + v), \qquad (x, y)(u, v) = (xu - yv, xv + yu).
$$
Write $1 = (1, 0)$, $i = (0, 1)$ and $x + iy = (x, y)$. Then $i^2 = -1$, and the multiplication is the one
you get by expanding $(x + iy)(u + iv)$ and replacing $i^2$ by $-1$. $\mathbb R$ sits inside as $\{(x, 0)\}$.

**Conjugate and modulus.** $\bar z = x - iy$ and $|z| = \sqrt{z\bar z}$. Then $\overline{z + w} = \bar z + \bar w$,
$\overline{zw} = \bar z\bar w$, $\operatorname{Re}z = (z + \bar z)/2$, $\operatorname{Im}z = (z - \bar z)/2i$.

**Exponential.** For $z \in \mathbb C$,
$$
e^z = \exp z = \sum_{n=0}^\infty \frac{z^n}{n!},
$$
and $\cos z = (e^{iz} + e^{-iz})/2$, $\sin z = (e^{iz} - e^{-iz})/2i$. For real $z$ these agree with the
real functions (compare <Ref to="math/calculus/taylor-series">Taylor series</Ref>).

**Polar form.** Every $z \ne 0$ is $z = re^{i\theta}$ with $r = |z| > 0$; any such $\theta$ is an argument of $z$.

**Logarithm.** A *logarithm* of $w \ne 0$ is any $z$ with $e^z = w$. The *principal logarithm* is
$\operatorname{Log}w = \ln|w| + i\operatorname{Arg}w$. For $a \ne 0$, $a^b = e^{b\log a}$, one value for each choice of $\log a$.

## 4. Worked examples

### (a) Arithmetic both ways

$z = 3 + 4i$, $w = 1 + 2i$. Then $zw = 3 + 6i + 4i + 8i^2 = -5 + 10i$. In polar form $|z| = 5$,
$\arg z = 53.13°$, $|w| = \sqrt5 = 2.236$, $\arg w = 63.43°$, so $|zw| = 5\sqrt5 = 11.18$ and $\arg zw = 116.57°$; indeed
$|-5 + 10i| = \sqrt{125}$. Division: $z/w = z\bar w/|w|^2 = (3 + 4i)(1 - 2i)/5 = (11 - 2i)/5 = 2.2 - 0.4i$.

The identity $|z|^2|w|^2 = |zw|^2$ with $z = 1 + 2i$, $w = 3 + 4i$ says $(1^2 + 2^2)(3^2 + 4^2) = 5^2 + 10^2 = 125$: a product of
two sums of two squares is a sum of two squares (Brahmagupta–Fibonacci).

### (b) A trigonometric identity for free

$(\cos\theta + i\sin\theta)^3 = \cos^3\theta + 3i\cos^2\theta\sin\theta - 3\cos\theta\sin^2\theta - i\sin^3\theta$. By de Moivre
it equals $\cos3\theta + i\sin3\theta$. Real parts: $\cos3\theta = \cos^3\theta - 3\cos\theta(1 - \cos^2\theta) = 4\cos^3\theta - 3\cos\theta$.
The simulation checks both at $\theta = 0.7$.

### (c) Roots

$z^4 = -16 = 16e^{i\pi}$: $z = 2e^{i(\pi + 2\pi k)/4}$, $k = 0, 1, 2, 3$, which is $\pm\sqrt2 \pm \sqrt2 i$. The fifth roots of
unity: $\omega_5 = e^{2\pi i/5}$, and since $1 + \omega + \omega^2 + \omega^3 + \omega^4 = 0$, taking real parts gives
$1 + 2\cos72° + 2\cos144° = 0$. With $\cos144° = 2\cos^272° - 1$ this is a quadratic in $c = \cos72°$, $4c^2 + 2c - 1 = 0$,
so $\cos 72° = (\sqrt5 - 1)/4 = 0.30902$. This is how Gauss proved the regular 17-gon is constructible.

### (d) Factoring over $\mathbb R$ and $\mathbb C$

$z^2 - 2z + 5 = 0$ gives $z = 1 \pm \sqrt{-4} = 1 \pm 2i$. $z^4 + 1$ has roots $e^{i\pi/4}, e^{3i\pi/4}, e^{5i\pi/4}, e^{7i\pi/4}$; pairing
conjugates, $z^4 + 1 = (z^2 - \sqrt2 z + 1)(z^2 + \sqrt2z + 1)$, a factorisation over $\mathbb R$ that is invisible
without complex numbers.

### (e) Winding numbers

For $p(z) = z^3 + z + 1$ the roots are $-0.6823$ and $0.3412 \pm 1.1615i$ (moduli $0.682$ and $1.211$). The
simulation measures the winding number of $p$ on $|z| = r$: 0 for $r = 0.3$, 1 for $r = 0.7$ and $1.0$, 3 for
$r = 1.3$ and $2.0$. It always equals the number of roots inside, as the argument principle predicts.

## 5. Faded example

Find all cube roots of $-8i$ and draw them.

1. In polar form, $-8i = 8e^{i\cdot\_\_\_}$.
2. So the cube roots are $2e^{i\theta}$ with $\theta = $ ______ $+ \frac{2\pi k}{3}$, $k = 0, 1, 2$.
3. In Cartesian form: ______, ______, ______.

<details><summary>Answers</summary>

1. $-\pi/2$ (or $3\pi/2$).
2. $-\pi/6$.
3. $2e^{-i\pi/6} = \sqrt3 - i$, $2e^{i\pi/2} = 2i$, $2e^{i7\pi/6} = -\sqrt3 - i$. Check: $(2i)^3 = -8i$.

</details>

## 6. Quick checks

1. What is $|e^{x + iy}|$?
2. Is $\overline{e^z} = e^{\bar z}$?
3. How many solutions does $e^z = 1$ have?
4. If $|z| = 1$, what is $1/z$?

<details><summary>Answers</summary>

1. $e^x$, since $|e^{iy}| = 1$.
2. Yes: conjugate the series term by term (conjugation is continuous and respects sums and products).
3. Infinitely many: $z = 2\pi ik$, $k \in \mathbb Z$ (Theorem 3).
4. $\bar z$, since $z\bar z = 1$.

</details>

## 7. Theory

**Theorem 1 ($\mathbb C$ is a field, and $|\cdot|$ is multiplicative).** With the operations above, $\mathbb C$ is a field: if
$z \ne 0$ then $z^{-1} = \bar z/|z|^2$. Moreover $|zw| = |z||w|$ and $|z + w| \le |z| + |w|$.

*Proof.* The field axioms other than inverses are direct computations (associativity of multiplication
is the only tedious one; it also follows from §7 of <a href="/math/algebra/groups/">groups</a>, Exercise GR.14,
since $\mathbb C$ multiplies like the matrices $\begin{pmatrix} x & -y \\ y & x\end{pmatrix}$). $z\cdot\bar z/|z|^2 = 1$. Then
$|zw|^2 = zw\overline{zw} = z\bar zw\bar w = |z|^2|w|^2$. For the triangle inequality,
$|z + w|^2 = |z|^2 + |w|^2 + 2\operatorname{Re}(z\bar w) \le |z|^2 + |w|^2 + 2|z||w|$, using $\operatorname{Re}u \le |u|$. ∎

**Theorem 2 (the exponent law).** The series for $e^z$ converges absolutely for every $z$, and $e^{z + w} = e^ze^w$.

*Proof.* $\sum|z|^n/n! = e^{|z|} < \infty$. For absolutely convergent series the Cauchy product converges to the product
of the sums, so
$$
e^ze^w = \sum_{n}\sum_{k=0}^n\frac{z^k}{k!}\frac{w^{n-k}}{(n-k)!} = \sum_n\frac1{n!}\sum_k\binom nk z^kw^{n-k} = \sum_n\frac{(z + w)^n}{n!},
$$
by the binomial theorem (valid because $\mathbb C$ is commutative). ∎

**Theorem 3 (Euler's formula and periodicity).** For real $\theta$, $e^{i\theta} = \cos\theta + i\sin\theta$, where $\cos, \sin$ are the
real functions; $|e^{i\theta}| = 1$; and $e^z = 1$ iff $z \in 2\pi i\mathbb Z$. So $e^z$ is periodic with period $2\pi i$.

*Proof.* Split the absolutely convergent series by $n$ mod 4, using $i^{2m} = (-1)^m$:
$e^{i\theta} = \sum_m(-1)^m\theta^{2m}/(2m)! + i\sum_m(-1)^m\theta^{2m+1}/(2m+1)!$, and these are the Maclaurin series of $\cos$
and $\sin$, which converge to them on $\mathbb R$. Then $|e^{i\theta}|^2 = \cos^2\theta + \sin^2\theta = 1$. For the last claim,
$e^{x + iy} = e^x(\cos y + i\sin y) = 1$ forces $e^x = |e^z| = 1$, so $x = 0$, and then $\cos y = 1$, $\sin y = 0$, so $y \in 2\pi\mathbb Z$. ∎

**Corollary 4 (polar form, de Moivre).** Every $z \ne 0$ is $re^{i\theta}$ with $r = |z|$, and $\theta$ is unique mod $2\pi$.
$(re^{i\theta})(se^{i\varphi}) = rse^{i(\theta + \varphi)}$, and $(\cos\theta + i\sin\theta)^n = \cos n\theta + i\sin n\theta$ for every integer $n$.

*Proof.* $z/|z|$ has modulus 1, so it is $(\cos\theta, \sin\theta)$ for some $\theta$ (the real functions parametrise the unit
circle), which is $e^{i\theta}$. If $e^{i\theta} = e^{i\varphi}$ then $e^{i(\theta - \varphi)} = 1$, so $\theta - \varphi \in 2\pi\mathbb Z$. The rest is Theorem 2. ∎

So multiplication by $w = se^{i\varphi}$ is the map $re^{i\theta} \mapsto rse^{i(\theta + \varphi)}$: rotate by $\varphi$, scale by $s$. This is the
picture of the tour, now proved.

**Theorem 5 ($n$-th roots).** For $n \ge 1$ and $w = \rho e^{i\alpha} \ne 0$, the equation $z^n = w$ has exactly $n$ solutions,
$$
z_k = \rho^{1/n}e^{i(\alpha + 2\pi k)/n}, \qquad k = 0, 1, \ldots, n - 1 .
$$
The $n$-th roots of unity $\mu_n = \{\omega_n^k\}$ form a cyclic group of order $n$ under multiplication, generated by $\omega_n^k$ iff
$\gcd(k, n) = 1$, and for $n \ge 2$, $\sum_{k=0}^{n-1}\omega_n^{jk} = 0$ unless $n \mid j$, when it is $n$.

*Proof.* $z = re^{i\theta}$ solves it iff $r^n = \rho$ and $n\theta \equiv \alpha \pmod{2\pi}$ (Corollary 4), i.e. $r = \rho^{1/n}$ and $\theta \equiv (\alpha + 2\pi k)/n$
mod $2\pi$; distinct $k$ mod $n$ give distinct $\theta$ mod $2\pi$. $k \mapsto \omega_n^k$ is an isomorphism $\mathbb Z_n \to \mu_n$, so the
generator claim is Theorem 7 of the groups chapter. For the sum: if $n \nmid j$ then $u = \omega_n^j \ne 1$ and
$\sum_k u^k = (u^n - 1)/(u - 1) = 0$; if $n \mid j$ every term is 1. ∎

The last identity is *orthogonality of characters*: the vectors $(\omega^{jk})_k$ for different $j$ are orthogonal in
$\mathbb C^n$. It is why the DFT matrix is (up to $\sqrt n$) unitary
(<Ref to="math/fourier/dft-and-fft#the-dft-as-a-matrix">the DFT as a matrix</Ref>) and why
the coefficients of a <Ref to="math/fourier/fourier-series">Fourier series</Ref> can be read off one at a time.

**Theorem 6 (logarithms).** The logarithms of $w \ne 0$ are exactly $\ln|w| + i(\theta + 2\pi k)$, $k \in \mathbb Z$, where $\theta$ is any argument.
No continuous function $L$ on $\mathbb C\setminus\{0\}$ satisfies $e^{L(w)} = w$ for all $w$; the principal branch $\operatorname{Log}$ is continuous
on $\mathbb C \setminus (-\infty, 0]$ and jumps by $2\pi i$ across the negative real axis.

*Proof.* $e^{x + iy} = |w|e^{i\theta}$ iff $e^x = |w|$ and $y \equiv \theta \pmod{2\pi}$ (Theorem 3). Suppose a continuous $L$ existed. On the
unit circle, $h(t) = (L(e^{it}) - it)/2\pi i$ is continuous and integer-valued (since $e^{L(e^{it})} = e^{it}$), so constant on $[0, 2\pi]$.
But $h(2\pi) = h(0) - 1$, since $L(e^{2\pi i}) = L(1) = L(e^{0})$. Contradiction. ∎

This is the first sign of a phenomenon that runs through complex analysis: going once round the origin
changes the logarithm by $2\pi i$. Measuring that change is the *winding number*, and gluing the branches
of $\log$ together into one surface is the subject of <a href="/math/complex/riemann-surfaces/">Riemann surfaces</a>.

**Theorem 7 (fundamental theorem of algebra).** Every polynomial $p(z) = a_nz^n + \cdots + a_0$ with complex
coefficients, $n \ge 1$, $a_n \ne 0$, has a root in $\mathbb C$. Consequently $p(z) = a_n\prod_{j=1}^n(z - z_j)$.

*Proof (minimum modulus, after Argand 1806).* *Step 1: $|p|$ attains a minimum.* For $|z| = R \ge 1$,
$|p(z)| \ge |a_n|R^n - (|a_{n-1}| + \cdots + |a_0|)R^{n-1}$, which exceeds $|a_0| = |p(0)|$ once $R$ is large. On the closed disc
$|z| \le R$, $|p|$ is continuous and so attains a minimum at some $z_0$
(<Ref to="math/calculus/limits-and-continuity#ivt-evt">the extreme value theorem</Ref>, on a closed bounded set of $\mathbb R^2$),
and outside the disc $|p| > |p(0)| \ge |p(z_0)|$. So $|p(z_0)| = \min_{\mathbb C}|p|$.

*Step 2: the minimum is 0.* Suppose $p(z_0) \ne 0$. Expand round $z_0$ and divide by $p(z_0)$:
$q(h) = p(z_0 + h)/p(z_0) = 1 + bh^k + h^{k+1}r(h)$, where $b \ne 0$, $k \ge 1$ is the lowest power that appears, and $r$ is a
polynomial. Choose $h = t\eta$ with $t > 0$ and $\eta$ a $k$-th root of $-1/b$ (Theorem 5), so $b\eta^k = -1$. Then
$$
|q(t\eta)| \le |1 - t^k| + t^{k+1}|\eta|^{k+1}|r(t\eta)| = 1 - t^k + O(t^{k+1}) < 1
$$
for small $t > 0$. So $|p(z_0 + t\eta)| < |p(z_0)|$, contradicting minimality. Hence $p(z_0) = 0$.

*Factorisation.* Dividing $p(z)$ by $z - z_0$ leaves remainder $p(z_0) = 0$, so $p(z) = (z - z_0)p_1(z)$ with $\deg p_1 = n - 1$;
induct. ∎

Step 2 is exactly where $\mathbb C$ is needed: over $\mathbb R$ you can't always choose $\eta$ with $b\eta^k = -1$ (try
$k = 2$, $b = 1$: $x^2 + 1$ has its minimum 1 at $x = 0$).

**The winding-number proof (a sketch).** For $r > 0$ with no root on $|z| = r$, let $W(r)$ be the number of times
$p(re^{it})$, $0 \le t \le 2\pi$, winds round 0 (the change in a continuous choice of $\arg p(re^{it})$, divided by $2\pi$).
Then: $W$ is an integer; $W$ is locally constant in $r$ as long as no root crosses the circle (a small change in the
curve, staying away from 0, can't change an integer continuously); $W(r) = 0$ for small $r$ if $p(0) \ne 0$ (the image
stays near $p(0)$); and $W(r) = n$ for large $r$ (the image is $a_nr^ne^{int}(1 + \text{small})$). So if $p$ had no roots, $W$
would be constant on $(0, \infty)$, yet equal to both 0 and $n$. The full proof needs a careful definition of
winding number, which is done with homotopy in <a href="/math/topology/fundamental-group/">the fundamental group</a>
and with integrals in <a href="/math/complex/residues/">residues</a>, where $W(r) = \frac{1}{2\pi i}\oint_{|z|=r} p'/p\,dz$
counts the roots inside.

### Going deeper

**Conjugate pairs.** If $p$ has real coefficients then $\overline{p(z)} = p(\bar z)$, so non-real roots come in pairs
$z, \bar z$, and $(x - z)(x - \bar z) = x^2 - 2\operatorname{Re}z\,x + |z|^2$ is real. Hence every real polynomial factors over $\mathbb R$
into linear and quadratic factors, the fact behind partial fractions in calculus.

**Why there are no bigger number systems like this.** $\mathbb C$ is the end of the road for fields containing $\mathbb R$:
by the fundamental theorem, any finite extension of $\mathbb C$ is $\mathbb C$ itself. Giving up commutativity gives the
quaternions $\mathbb H$ (four dimensions), and giving up associativity the octonions (eight); by Frobenius and Hurwitz
these are the only normed division algebras over $\mathbb R$. Hamilton found $\mathbb H$ in 1843 and carved
$i^2 = j^2 = k^2 = ijk = -1$ into Broom Bridge in Dublin.

**Roots of unity in number theory.** Gauss (1796) showed $\cos(2\pi/17)$ is expressible with square roots, so the
regular 17-gon is constructible with ruler and compass, by grouping the 17th roots of unity into sums that
satisfy quadratics, as in §4(c). That idea, symmetries permuting roots, became Galois theory
(<a href="/math/algebra/galois-theory/">Galois theory</a>).

## 8. Pitfalls

- **$\sqrt{ab} = \sqrt a\sqrt b$ fails.** $1 = \sqrt{(-1)(-1)} \ne \sqrt{-1}\sqrt{-1} = -1$. With complex numbers, square roots are two-valued, and "the" square root is a branch choice.
- **$\operatorname{Log}(zw) \ne \operatorname{Log}z + \operatorname{Log}w$ in general.** $\operatorname{Log}((-1)(-1)) = 0$ but $\operatorname{Log}(-1) + \operatorname{Log}(-1) = 2\pi i$. The identity holds up to multiples of $2\pi i$.
- **$\arg$ is not a function.** Code returns `atan2(y, x)` in $(-\pi, \pi]$; adding two such angles can leave that range (the pm-cmult readout shows it).
- **No inequalities between complex numbers.** $z < w$ means nothing unless both are real. Compare moduli instead.
- **$|z|^2 \ne z^2$.** $|i|^2 = 1$, $i^2 = -1$. The modulus squared is $z\bar z$.

## 9. Simulation

[`sims/complex_numbers.py`](sims/complex_numbers.py) checks the arithmetic of §4(a) in both forms, sums the exponential
series at $i\theta$ against $\cos\theta + i\sin\theta$, verifies de Moivre and the triple-angle formula, computes $i^i$ and the
principal $\log(-1)$, sums and multiplies roots of unity, checks $\cos72° = (\sqrt5 - 1)/4$ and $\prod_{k=1}^{n-1}(1 - \omega^k) = n$, measures
winding numbers of three polynomials on circles of several radii against the number of roots inside, and
replays Bombelli's cube roots.

## 12. Connections

- ← <Ref to="math/calculus/taylor-series">Taylor series</Ref>: the series for $e^x$, $\cos x$ and $\sin x$ give Euler's formula.
- ← <Ref to="math/calculus/limits-and-continuity">Limits and continuity</Ref>: the extreme value theorem in step 1 of Theorem 7.
- ↔ <Ref to="math/linalg/eigenvectors#complex">Complex eigenvalues</Ref>: a real $2\times2$ matrix with eigenvalues $re^{\pm i\theta}$ acts as multiplication by $re^{i\theta}$ in a suitable basis.
- → <Ref to="math/fourier/fourier-series">Fourier series</Ref> and <Ref to="math/fourier/dft-and-fft#the-dft-as-a-matrix">the DFT</Ref>: built from $e^{inx}$ and $\omega^{jk}$, with orthogonality from Theorem 5.
- → <a href="/math/complex/holomorphic-functions/">Holomorphic functions</a>: differentiating in $\mathbb C$, and why $e^z$ is the only exponential.

### Further reading

- Tristan Needham, *Visual Complex Analysis*, ch. 1–2: the geometry of every operation, with Bombelli and Euler's history.
- Stein and Shakarchi, *Complex Analysis*, ch. 1: the rigorous setup, short.
- Lars Ahlfors, *Complex Analysis*, ch. 1–2: the algebra and geometry of $\mathbb C$, and the exponential and logarithm, done carefully.
