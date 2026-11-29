# Conformal maps and the Riemann mapping theorem

The tour watched holomorphic maps bend grids while keeping right angles, met the Möbius maps and the automorphisms of the
disc, stated the Riemann mapping theorem and used conformal maps to solve flow and heat problems. This text proves that
holomorphic maps with nonzero derivative are conformal, the circle-preserving and three-point properties of Möbius maps,
Schwarz's lemma and the Schwarz–Pick lemma, the classification of automorphisms of the disc and half-plane, Montel's and
Hurwitz's theorems, the Riemann mapping theorem, and the transfer of harmonic functions.

Notation: $\mathbb D = \{|z| < 1\}$, $\mathbb H = \{\operatorname{Im}z > 0\}$, $\hat{\mathbb C} = \mathbb C \cup \{\infty\}$ is the Riemann sphere. A *region* is a nonempty connected open set.
A *conformal map* (or biholomorphism) between regions is a holomorphic bijection; its inverse is then holomorphic (Theorem 1).
Holomorphic functions, power series and the Cauchy–Riemann equations are from
<Ref to="math/complex/holomorphic-functions">Holomorphic functions</Ref>; the maximum modulus principle, Cauchy's estimates and the
argument principle from <Ref to="math/complex/cauchy-integral-theorem">Cauchy's theorem</Ref>.

## 1. Hook: transplanting solutions

Laplace's equation $\Delta u = 0$ governs steady heat flow, electrostatic potentials and ideal fluid flow. In a disc it is solved
by Poisson's formula; in a half-plane by an explicit integral. In the region round an aircraft wing, or outside two charged
plates, there is no formula. But in two dimensions harmonic functions are real parts of holomorphic functions, and a holomorphic
change of variables keeps them harmonic. So a single map from the hard region to the disc moves every solution across. Riemann
claimed in his 1851 thesis that such a map always exists for simply connected regions. The claim took fifty years to prove, and
the proof is one of the best uses of compactness in analysis.

## 2. Intuition: infinitesimally, a holomorphic map is a similarity

At a point where $f'(z_0) = re^{i\theta} \ne 0$, the map sends a tiny vector $h$ to approximately $f'(z_0)h$: rotate by $\theta$, scale by $r$, the same
for every direction. Tiny circles go to tiny circles, tiny squares to tiny squares, and angles between curves are kept. A map with
this property in every direction must satisfy the Cauchy–Riemann equations, so in the plane, conformal and holomorphic-with-nonzero-derivative
mean the same thing. (In three or more dimensions, Liouville's theorem says the only conformal maps are Möbius maps: the plane is special.)

Globally, conformal maps can be very flexible (a disc can be bent onto a square, or a starfish) or very rigid (the only conformal maps
of the disc onto itself form a 3-parameter family). Schwarz's lemma is the source of the rigidity, and the Riemann mapping theorem the
source of the flexibility.

## 3. Definition

**Definition 1 (conformal at a point).** A map $f$ defined near $z_0$ is *conformal at $z_0$* if it is real-differentiable there with derivative a nonzero
multiple of a rotation: $df_{z_0}(h) = ah$ for some $a \in \mathbb C\setminus\{0\}$. Equivalently it preserves angles and orientation between curves through $z_0$.

**Definition 2 (Möbius transformation).** $T(z) = \frac{az + b}{cz + d}$ with $a, b, c, d \in \mathbb C$, $ad - bc \ne 0$, as a map $\hat{\mathbb C} \to \hat{\mathbb C}$ with $T(-d/c) = \infty$ and
$T(\infty) = a/c$ (both $\infty$ when $c = 0$).

**Definition 3 (cross ratio).** For distinct $z_1, z_2, z_3, z_4 \in \hat{\mathbb C}$, $[z_1, z_2, z_3, z_4] = \frac{(z_1 - z_3)(z_2 - z_4)}{(z_1 - z_4)(z_2 - z_3)}$, with factors involving $\infty$ dropped.

**Definition 4 (conformally equivalent).** Regions $\Omega, \Omega'$ are conformally equivalent if there is a holomorphic bijection $\Omega \to \Omega'$. $\mathrm{Aut}(\Omega)$ is the group
of holomorphic bijections $\Omega \to \Omega$.

**Definition 5 (normal family).** A family $\mathcal F$ of holomorphic functions on $\Omega$ is *normal* if every sequence in $\mathcal F$ has a subsequence converging uniformly on
compact subsets of $\Omega$.

## 4. Worked examples

### (a) The Cayley map and the half-plane

$C(z) = \frac{z - i}{z + i}$ has $|C(z)| < 1$ iff $|z - i| < |z + i|$ iff $z$ is closer to $i$ than to $-i$ iff $\operatorname{Im}z > 0$. So $C$ maps $\mathbb H$ onto $\mathbb D$, the real line onto
the circle minus $\{1\}$, $\infty \mapsto 1$ and $i \mapsto 0$. Its inverse is $w \mapsto i\frac{1 + w}{1 - w}$.

### (b) A strip and a half-disc

$e^z$ maps the strip $\{0 < \operatorname{Im}z < \pi\}$ onto $\mathbb H$ (the line $\operatorname{Im}z = y$ goes to the ray at angle $y$), so $C(e^z)$ maps the strip onto $\mathbb D$. The upper half-disc
$\{|z| < 1, \operatorname{Im}z > 0\}$ goes to the first quadrant under $\frac{1 + z}{1 - z}$ (a Möbius map sending $-1, 0, 1$ to $0, 1, \infty$; the real segment goes to the positive
axis and the semicircle to the positive imaginary axis), then to $\mathbb H$ under $z^2$, then to $\mathbb D$ under $C$.

### (c) The slit plane

$\mathbb C\setminus(-\infty, 0]$ goes onto the right half-plane under the principal square root, then onto $\mathbb H$ by multiplying by $i$. So the slit plane is
conformally a disc, although its complement is a whole ray. By contrast $\mathbb C\setminus\{0\}$ is not simply connected, and $\mathbb C$ itself is not equivalent
to $\mathbb D$ (Liouville).

### (d) Flow past a cylinder

The complex potential $F(z) = U(z + R^2/z)$ on $|z| > R$ has velocity field $\overline{F'(z)} = U\overline{(1 - R^2/z^2)}$: equal to $U$ far away, zero at the *stagnation
points* $\pm R$, and of speed $2U$ at $\pm iR$. On $|z| = R$, $z + R^2/z = 2R\cos\theta$ is real, so $\operatorname{Im}F = 0$: the cylinder is a streamline and fluid flows round it.
Bernoulli's law $p + \frac12\rho|v|^2 = $ const gives the pressure coefficient $1 - 4\sin^2\theta$ on the surface, which is symmetric front to back and top to bottom: zero drag and zero lift
(d'Alembert's paradox, resolved by viscosity). Adding circulation $\frac{\Gamma}{2\pi i}\log z$ and mapping by a shifted Joukowski map gives an airfoil with lift $\rho U\Gamma$.

### (e) A Dirichlet problem

Find $u$ harmonic in $\mathbb H$, equal to 1 on the positive real axis and 0 on the negative. $\arg z = \operatorname{Im}\log z$ is harmonic in $\mathbb H$ and runs from 0 to $\pi$,
so $u = 1 - \frac{\arg z}\pi$. Transplanted to $\mathbb D$ by $C^{-1}$, this solves the disc problem with boundary values 1 on the lower semicircle and 0 on the upper:
$u(0) = u(i) = \frac12$, the average, as the mean value property demands.

## 5. Faded example

Map the upper half-disc $\{|z| < 1, \operatorname{Im}z > 0\}$ onto $\mathbb D$, sending $\frac i2$ to 0.

1. $M(z) = \frac{1 + z}{1 - z}$ maps it onto the first quadrant, with $M(\frac i2) = \frac{1 + i/2}{1 - i/2} = \frac{(1 + i/2)^2}{5/4} = \frac35 + \frac45i$.
2. $z^2$ maps the quadrant onto $\mathbb H$, sending that point to $w_0 = (\frac35 + \frac45i)^2 = -\frac7{25} + \frac{24}{25}i$.
3. $z \mapsto \frac{z - w_0}{z - \bar w_0}$ maps $\mathbb H$ onto $\mathbb D$ and $w_0 \mapsto 0$ (the Cayley map adapted to $w_0$).

Now you: map the slit disc $\mathbb D\setminus[0, 1)$ onto $\mathbb D$. *(Answer: $z \mapsto -z$ moves the slit to $(-1, 0]$; the principal square root maps $\mathbb D\setminus(-1, 0]$ onto the right half-disc;
multiplying by $i$ gives the upper half-disc; then use steps 1–3.)*

## 6. Quick checks

1. Why must an injective holomorphic map have $f' \ne 0$? *(If $f'(z_0) = 0$, $f - f(z_0)$ has a zero of order $k \ge 2$ at $z_0$, and by the argument principle $f$ takes nearby values $k$ times near $z_0$.)*
2. How many Möbius maps send $1, 2, 3$ to $0, 1, \infty$? *(Exactly one: $T(z) = \frac{z - 1}{z - 3}\cdot\frac{2 - 3}{2 - 1} = \frac{1 - z}{z - 3}$.)*
3. What is $\mathrm{Aut}(\mathbb C)$? *(The maps $az + b$, $a \ne 0$: an injective entire function has a pole at $\infty$, hence is a polynomial, hence of degree 1.)*
4. Can an annulus $\{1 < |z| < 2\}$ be mapped conformally onto $\{1 < |z| < 3\}$? *(No: annuli $r < |z| < R$ are equivalent only if $R/r$ agrees. The modulus is a conformal invariant.)*

## 7. Theory

**Theorem 1 (holomorphic means conformal).** If $f$ is holomorphic at $z_0$ with $f'(z_0) \ne 0$, then $f$ is conformal at $z_0$ and is a bijection from a neighbourhood
of $z_0$ onto a neighbourhood of $f(z_0)$ with holomorphic inverse. Conversely, a $C^1$ map conformal at every point of a region is holomorphic.

*Proof.* Holomorphy means $df_{z_0}(h) = f'(z_0)h$, multiplication by a nonzero complex number, which rotates and scales; if $\gamma_1, \gamma_2$ are curves through $z_0$ with tangent vectors $v_1, v_2$,
the image curves have tangents $f'(z_0)v_1, f'(z_0)v_2$ and $\arg$ of their ratio is unchanged. The real Jacobian is $|f'(z_0)|^2 > 0$, so the inverse function theorem
gives a local $C^1$ inverse, whose derivative is again multiplication by $1/f'$: holomorphic. Conversely, a real-linear map $\mathbb R^2 \to \mathbb R^2$ that preserves angles and orientation
is $h \mapsto ah$, and $df = a\,dz$ is the Cauchy–Riemann condition. $\square$

**Theorem 2 (Möbius maps).** (i) Möbius maps form a group under composition, isomorphic to $PSL_2(\mathbb C)$ via $\begin{pmatrix}a&b\\c&d\end{pmatrix} \mapsto T$. (ii) Each is a composition of
translations, rotation-dilations $z \mapsto az$ and the inversion $z \mapsto 1/z$. (iii) They send circles and lines in $\hat{\mathbb C}$ to circles and lines. (iv) For distinct $z_2, z_3, z_4$
and distinct $w_2, w_3, w_4$ there is exactly one Möbius $T$ with $T(z_k) = w_k$, and $T$ preserves cross ratios.

*Proof.* (i) Composing fractions multiplies matrices; scalar matrices give the identity. (ii) If $c = 0$, $T = \frac ad z + \frac bd$. Otherwise $T(z) = \frac ac - \frac{ad - bc}{c^2}\cdot\frac1{z + d/c}$.
(iii) Circles and lines are the sets $A|z|^2 + \bar Bz + B\bar z + D = 0$ with $A, D$ real and $|B|^2 > AD$ (a line when $A = 0$). Under $w = 1/z$, multiplying by $|w|^2$ gives $A + \bar B\bar w + Bw + D|w|^2 = 0$,
the same kind of equation. Translations and $az$ obviously preserve circles and lines. (iv) $S(z) = [z, z_2, z_3, z_4]$ is a Möbius map with $z_2, z_3, z_4 \mapsto 1, 0, \infty$.
If $T$ fixes $0, 1, \infty$ then $T(\infty) = \infty$ forces $c = 0$, $T(0) = 0$ forces $b = 0$, and $T(1) = 1$ gives $T = \mathrm{id}$. So the map is $S_w^{-1}\circ S_z$, unique, and
$[Tz_1, Tz_2, Tz_3, Tz_4] = S_w(Tz_1) = S_z(z_1)$. $\square$

**Theorem 3 (Schwarz's lemma).** If $f: \mathbb D \to \mathbb D$ is holomorphic with $f(0) = 0$, then $|f(z)| \le |z|$ on $\mathbb D$ and $|f'(0)| \le 1$. If $|f(z_0)| = |z_0|$ for some $z_0 \ne 0$ or
$|f'(0)| = 1$, then $f(z) = e^{i\theta}z$.

*Proof.* $g(z) = f(z)/z$ for $z \ne 0$, $g(0) = f'(0)$, is holomorphic (the singularity is removable since $f(z) = f'(0)z + O(z^2)$). For $|z| \le r < 1$ the maximum modulus principle
gives $|g(z)| \le \max_{|w| = r}|f(w)|/r < 1/r$. Let $r \to 1$: $|g| \le 1$. If $|g(z_0)| = 1$ at an interior point, $g$ is a constant of modulus 1. $\square$

**Theorem 4 (automorphisms of the disc and half-plane).** $\mathrm{Aut}(\mathbb D) = \{e^{i\theta}\varphi_a : \theta \in \mathbb R, |a| < 1\}$ with $\varphi_a(z) = \frac{z - a}{1 - \bar az}$, and
$\mathrm{Aut}(\mathbb H) = \{\frac{az + b}{cz + d} : a, b, c, d \in \mathbb R, ad - bc = 1\} \cong PSL_2(\mathbb R)$.

*Proof.* For $|z| = 1$, $|1 - \bar az| = |\bar z - \bar a| = |z - a|$, so $|\varphi_a| = 1$ on the circle; $\varphi_a$ is holomorphic on a neighbourhood of $\bar{\mathbb D}$ (its pole $1/\bar a$ is outside)
and not constant, so by the maximum principle $|\varphi_a| < 1$ on $\mathbb D$. It has inverse $\varphi_{-a}$, so $\varphi_a \in \mathrm{Aut}(\mathbb D)$. Given $f \in \mathrm{Aut}(\mathbb D)$, let $a = f^{-1}(0)$ and $h = f\circ\varphi_a^{-1}$, an
automorphism fixing 0. Schwarz for $h$ and $h^{-1}$ gives $|h'(0)| \le 1$ and $|1/h'(0)| \le 1$, so $|h'(0)| = 1$ and $h$ is a rotation. For $\mathbb H$, conjugate by the Cayley map: real
matrices preserve $\mathbb H$ (since $\operatorname{Im}T(z) = \frac{\operatorname{Im}z}{|cz + d|^2}$ when $ad - bc = 1$), they act transitively, and the stabiliser of $i$ is the rotation group $SO(2)$, matching
the stabiliser of 0 in $\mathrm{Aut}(\mathbb D)$. $\square$

**Theorem 5 (Schwarz–Pick).** If $f: \mathbb D \to \mathbb D$ is holomorphic, then for all $z, w \in \mathbb D$
$$\left|\frac{f(z) - f(w)}{1 - \overline{f(w)}f(z)}\right| \le \left|\frac{z - w}{1 - \bar wz}\right|, \qquad \frac{|f'(z)|}{1 - |f(z)|^2} \le \frac1{1 - |z|^2},$$
with equality everywhere iff $f \in \mathrm{Aut}(\mathbb D)$. So holomorphic self-maps do not increase the hyperbolic metric $\frac{2|dz|}{1 - |z|^2}$, and automorphisms are its isometries.

*Proof.* Apply Schwarz to $\varphi_{f(w)}\circ f\circ\varphi_w^{-1}$, which fixes 0, at the point $\varphi_w(z)$. For the infinitesimal version divide by $|z - w|$ and let $z \to w$. $\square$

**Theorem 6 (Montel).** A family $\mathcal F$ of holomorphic functions on $\Omega$ that is uniformly bounded on each compact subset is normal.

*Proof.* On a closed disc $\bar D(z_0, 2r) \subseteq \Omega$ with $|f| \le M$, Cauchy's estimate gives $|f'| \le M/r$ on $D(z_0, r)$, so $\mathcal F$ is equicontinuous there. Cover $\Omega$ by
countably many such discs and exhaust it by compacts; Arzelà–Ascoli on each compact and a diagonal argument give a subsequence converging uniformly on every compact. The limit
is holomorphic because uniform limits preserve Cauchy's integral formula (Morera). $\square$

**Theorem 7 (Hurwitz).** If injective holomorphic $f_n \to f$ uniformly on compacts in a region $\Omega$, then $f$ is injective or constant.

*Proof.* Suppose $f(z_1) = f(z_2) = c$ with $z_1 \ne z_2$ and $f$ not constant. Choose disjoint small discs $D_1, D_2$ round $z_1, z_2$ with $f - c$ nonzero on their boundary circles. By the argument
principle, the number of zeros of $f_n - c_n$ in $D_k$, $c_n = c$, is $\frac1{2\pi i}\oint\frac{f_n'}{f_n - c}$, which converges to the corresponding integral for $f$, at least 1. So for large $n$, $f_n - c$
has zeros in both $D_1$ and $D_2$, contradicting injectivity. $\square$

**Theorem 8 (Riemann mapping theorem).** Let $\Omega \subsetneq \mathbb C$ be a simply connected region and $z_0 \in \Omega$. There is a unique conformal bijection $F: \Omega \to \mathbb D$ with $F(z_0) = 0$ and $F'(z_0) > 0$.

*Proof.* *Uniqueness:* if $F, G$ both work, $G\circ F^{-1} \in \mathrm{Aut}(\mathbb D)$ fixes 0 with positive derivative; by Theorem 4 it is a rotation with positive derivative, the identity.

*Step 1: $\mathcal F \ne \emptyset$.* Let $\mathcal F = \{f: \Omega \to \mathbb D$ holomorphic and injective, $f(z_0) = 0\}$. Pick $a \notin \Omega$. Then $z - a$ is nonvanishing on the simply connected $\Omega$, so it has a
holomorphic square root $h$ ($h^2 = z - a$), which is injective, and $h(z) \ne -h(w)$ for all $z, w$ (else squaring gives $z = w$ and then $h(z) = 0$, impossible). By the open mapping theorem $h(\Omega)$ contains a disc
$D(h(z_0), \rho)$, so $h(\Omega)$ misses $D(-h(z_0), \rho)$, and $f_1 = \frac{\rho}{h - (-h(z_0))}$ maps $\Omega$ injectively into $\mathbb D$. Compose with an automorphism to send $z_0 \mapsto 0$.

*Step 2: a maximiser.* Let $s = \sup_{f\in\mathcal F}|f'(z_0)| \in (0, \infty]$ (finite by Cauchy's estimate on a disc round $z_0$). Take $f_n \in \mathcal F$ with $|f_n'(z_0)| \to s$. By Montel a subsequence converges
uniformly on compacts to $F$, with $|F'(z_0)| = s > 0$, so $F$ is not constant, hence injective by Hurwitz, and $|F| \le 1$ with $|F| < 1$ by the maximum principle. So $F \in \mathcal F$.

*Step 3: $F$ is onto.* Suppose $F$ misses $w \in \mathbb D$. Then $\varphi_w\circ F$ is nonvanishing on simply connected $\Omega$, so has a holomorphic square root $g$, injective, into $\mathbb D$. Let $G = \varphi_{g(z_0)}\circ g \in \mathcal F$.
Then $F = \varphi_w^{-1}\circ q\circ\varphi_{g(z_0)}^{-1}\circ G = \Psi\circ G$ with $q(\zeta) = \zeta^2$, where $\Psi: \mathbb D \to \mathbb D$ fixes 0 and is not injective (it contains the squaring). By Schwarz, $|\Psi'(0)| < 1$,
so $|F'(z_0)| = |\Psi'(0)||G'(z_0)| < |G'(z_0)|$, contradicting maximality. Finally rotate so that $F'(z_0) > 0$. $\square$

Simple connectivity was used only to take square roots of nonvanishing holomorphic functions: lift through the covering $z \mapsto z^2$ of $\mathbb C\setminus\{0\}$, as in
<Ref to="math/topology/fundamental-group">The fundamental group</Ref>.

**Theorem 9 (transplanting harmonic functions).** If $f: \Omega \to \Omega'$ is holomorphic and $u$ is harmonic on $\Omega'$, then $u\circ f$ is harmonic on $\Omega$.

*Proof.* Locally $u = \operatorname{Re}g$ for a holomorphic $g$ (on a disc every harmonic function has a harmonic conjugate). Then $u\circ f = \operatorname{Re}(g\circ f)$, the real part of a holomorphic function. $\square$

### Going deeper: boundaries, uniformisation and the hyperbolic plane

*Carathéodory's theorem*: if $\partial\Omega$ is a Jordan curve, the Riemann map extends to a homeomorphism $\bar\Omega \to \bar{\mathbb D}$, so boundary values make sense. For polygons the map is explicit:
the *Schwarz–Christoffel* formula $f(z) = A\int^z\prod_k(w - w_k)^{\alpha_k - 1}dw + B$ maps $\mathbb H$ onto a polygon with interior angles $\pi\alpha_k$; for the square it gives
$\int_0^z(1 - w^4)^{-1/2}dw$, whose corners sit at $\pm K, \pm iK$ with $K = \frac{\Gamma(1/4)^2}{4\sqrt{2\pi}} \approx 1.3110$. The *uniformisation theorem* extends Riemann's theorem: every simply connected Riemann surface
is conformally $\hat{\mathbb C}$, $\mathbb C$ or $\mathbb D$, which is why most surfaces carry a hyperbolic metric. The disc with metric $\frac{2|dz|}{1 - |z|^2}$ and isometry group $\mathrm{Aut}(\mathbb D)$ is the Poincaré model of
<Ref to="math/geometry/hyperbolic-geometry">hyperbolic geometry</Ref>. The *Bieberbach conjecture* $|a_n| \le n$ for injective $f = z + a_2z^2 + \cdots$ on $\mathbb D$ was proved by de Branges in 1985.

## 8. Pitfalls

- **Zeros of $f'$.** At a zero of $f'$ of order $k - 1$ angles are multiplied by $k$, and $f$ is $k$-to-one nearby; $z^2$ is not conformal at 0.
- **Conformal locally is not injective globally.** $e^z$ is conformal everywhere and $2\pi i$-periodic. The Riemann map must be injective on the whole region.
- **Orientation.** $z \mapsto \bar z$ preserves the size of angles but reverses their orientation; it is anticonformal, not holomorphic.
- **The whole plane is not a disc.** Liouville: bounded entire functions are constant. Every other simply connected region is.
- **Circles go to circles, centres don't go to centres.** A Möbius image of a circle is a circle, but the image of its centre is generally not the new centre (see the scene).
- **Doubly connected regions have moduli.** The Riemann mapping theorem says nothing about annuli; two annuli are equivalent only if their radius ratios agree.

## 9. Simulation

[`sims/conformal.py`](sims/conformal.py) checks numerically that $e^z$, $z^2$, $z + 1/z$ and the Cayley map keep angles at random points and that $z^2$ doubles them at 0; that a Möbius map sends circles
to circles and preserves the cross ratio; that $\varphi_a$ preserves the circle and the disc with $|\varphi_a'(0)| = 1 - |a|^2$; the Schwarz–Pick inequality for a Blaschke product; the
Cayley, exponential and squaring maps on random points; the Joukowski map's image; stagnation points, top speed and zero drag and lift for the cylinder; the harmonic function
$1 - \arg z/\pi$; and the corners of the Schwarz–Christoffel square against $\Gamma(1/4)^2/(4\sqrt{2\pi})$.

## 12. Connections

- ← <Ref to="math/complex/holomorphic-functions">Holomorphic functions</Ref>: the derivative as rotation and scaling, Cauchy–Riemann, power series.
- ← <Ref to="math/complex/cauchy-integral-theorem">Cauchy's theorem</Ref>: maximum modulus for Schwarz, Cauchy's estimates for Montel, the argument principle for Hurwitz.
- ↔ <Ref to="math/topology/fundamental-group">The fundamental group</Ref>: simply connected regions are where nonvanishing functions have square roots and logarithms.
- → <Ref to="math/geometry/hyperbolic-geometry">Hyperbolic geometry</Ref>: the disc and its automorphisms are the Poincaré model.
- → <a href="/math/complex/residues/">Residues</a>: contour methods and conformal maps together compute flows, potentials and integrals.

### Further reading

- Needham, *Visual Complex Analysis*, ch. 3–4 and 12: Möbius maps, conformality and flows, all in pictures.
- Stein and Shakarchi, *Complex Analysis*, ch. 8: the Riemann mapping theorem with full proof, and Schwarz–Christoffel.
- Ahlfors, *Complex Analysis*, ch. 3 and 6: the classical account of linear fractional maps and the mapping theorem.
