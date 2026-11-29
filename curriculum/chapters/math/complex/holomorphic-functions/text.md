# Holomorphic functions and Cauchy–Riemann

The tour dragged tiny squares through complex functions and watched which ones came out as
squares. This text defines the complex derivative, proves that it exists exactly when the
Cauchy–Riemann equations hold, derives the first consequences (harmonic parts, rigidity), proves
that power series are holomorphic with term-by-term derivatives, and shows that holomorphic maps
are conformal.

Notation: $z = x + iy$, $f = u + iv$ with $u, v$ real-valued; $\Omega$ is an open subset of
$\mathbb C$; $D(z_0, r)$ is the open disc. Subscripts are partial derivatives, $u_x = \partial u/\partial x$.
We use the geometry of complex multiplication from <Ref to="math/complex/complex-numbers">Complex numbers</Ref>
and the Jacobian matrix from <Ref to="math/calculus/jacobians-and-hessians">Jacobians and Hessians</Ref>.

## 1. Hook: one limit, every direction

The derivative of a real function is a limit as $h \to 0$ along a line, from two sides. In
$\mathbb C$ the same formula
$$f'(z_0) = \lim_{h \to 0} \frac{f(z_0 + h) - f(z_0)}{h}, \qquad h \in \mathbb C,$$
asks for one limit as $h$ approaches 0 from infinitely many directions, along spirals, along
anything. For $f(z) = \bar z$ the quotient is $\bar h/h = e^{-2i\arg h}$: it is 1 along the real
axis, $-1$ along the imaginary axis, and it takes every value on the unit circle. So the simplest
reflection of the plane has no complex derivative at any point, though as a map of $\mathbb R^2$ it
is linear, hence as smooth as can be.

Demanding a complex derivative turns out to be so strong that holomorphic functions are
automatically infinitely differentiable, equal to their Taylor series, determined everywhere by
their values on any small disc, and preserve angles. This chapter starts the proof of all that.

## 2. Intuition: an amplitwist at every point

A real differentiable map $F: \mathbb R^2 \to \mathbb R^2$ is approximated near $z_0$ by its Jacobian,
which can turn, stretch differently in different directions, shear and reflect. A complex
differentiable map is approximated by $h \mapsto f'(z_0)h$, multiplication by one complex number:
a rotation by $\arg f'(z_0)$ combined with a scaling by $|f'(z_0)|$ (Needham calls this an
*amplitwist*). So infinitesimally a holomorphic map is a similarity: small squares go to small
squares, small circles to small circles, and angles are preserved.

The Cauchy–Riemann equations are just the statement "the Jacobian is a rotation-scaling matrix",
$$\begin{pmatrix} u_x & u_y \\ v_x & v_y \end{pmatrix} = \begin{pmatrix} a & -b \\ b & a \end{pmatrix}.$$

## 3. Definition

**Definition 1.** $f: \Omega \to \mathbb C$ is *complex differentiable* at $z_0 \in \Omega$ if
$f'(z_0) = \lim_{h \to 0} (f(z_0+h) - f(z_0))/h$ exists. It is *holomorphic on $\Omega$* if it is complex
differentiable at every point of $\Omega$, and *entire* if holomorphic on $\mathbb C$.

Equivalently, $f(z_0 + h) = f(z_0) + f'(z_0)h + o(|h|)$. As in real analysis, complex differentiability
implies continuity, and the sum, product, quotient (where the denominator is nonzero) and chain rules
hold with the same proofs. Since $z \mapsto z$ and constants are holomorphic, so are polynomials,
with $(z^n)' = nz^{n-1}$, and rational functions away from their poles.

**Theorem 1 (Cauchy–Riemann).** Let $f = u + iv$ on $\Omega$ and $z_0 = x_0 + iy_0 \in \Omega$. Then $f$ is
complex differentiable at $z_0$ if and only if $f$ is real differentiable at $(x_0, y_0)$ and
$$u_x = v_y, \qquad u_y = -v_x \qquad \text{at } (x_0, y_0).$$
In that case $f'(z_0) = u_x + iv_x = v_y - iu_y$.

*Proof.* Identify $\mathbb C$ with $\mathbb R^2$. A real-linear map $L: \mathbb R^2 \to \mathbb R^2$ is
multiplication by a complex number $c = a + bi$ iff its matrix is $\begin{pmatrix} a & -b\\ b & a\end{pmatrix}$:
indeed $c(x + iy) = (ax - by) + i(bx + ay)$, and conversely a matrix of that form is multiplication by $a + bi$.

If $f'(z_0) = c$ exists, then $f(z_0 + h) - f(z_0) - ch = o(|h|)$, which says $f$ is real differentiable
with derivative "multiply by $c$", whose matrix has the form above. Comparing with the Jacobian,
$u_x = a = v_y$ and $v_x = b = -u_y$.

Conversely, if $f$ is real differentiable with Jacobian $J$ satisfying the equations, then $J$ has
the form above with $a = u_x$, $b = v_x$, so $J h = ch$ with $c = u_x + iv_x$, and
$f(z_0 + h) - f(z_0) - ch = o(|h|)$, i.e. $f'(z_0) = c$. $\square$

**Corollary 2.** If $u$ and $v$ have continuous first partial derivatives on $\Omega$ satisfying the
Cauchy–Riemann equations, then $f$ is holomorphic on $\Omega$.

*Proof.* Continuous partials imply real differentiability (a standard theorem of multivariable
calculus); apply Theorem 1. $\square$

A compact form: with the *Wirtinger derivatives* $\partial_z = \tfrac12(\partial_x - i\partial_y)$ and
$\partial_{\bar z} = \tfrac12(\partial_x + i\partial_y)$, the Cauchy–Riemann equations are the single equation
$\partial f/\partial\bar z = 0$, and then $f' = \partial f/\partial z$. Informally: holomorphic functions are the
ones that "do not depend on $\bar z$". Indeed $x = (z + \bar z)/2$ and $y = (z - \bar z)/(2i)$, and
$|z|^2 = z\bar z$ has $\partial_{\bar z}|z|^2 = z$, which vanishes only at 0.

## 4. Worked examples

### (a) $z^2$ and $z^3$

$z^2 = (x^2 - y^2) + i(2xy)$: $u_x = 2x = v_y$, $u_y = -2y = -v_x$. $f' = u_x + iv_x = 2x + 2iy = 2z$.
At $z_0 = 0.8 + 0.5i$ the Jacobian is $\begin{pmatrix}1.6 & -1\\ 1 & 1.6\end{pmatrix}$: multiplication by
$1.6 + i$, a turn by $32°$ and a stretch by $1.89$. For $z^3$, $u = x^3 - 3xy^2$, $v = 3x^2y - y^3$,
and the equations hold identically.

### (b) The exponential

$e^z = e^x(\cos y + i\sin y)$, so $u = e^x\cos y$, $v = e^x\sin y$. $u_x = e^x\cos y = v_y$ and
$u_y = -e^x\sin y = -v_x$. All partials are continuous, so $e^z$ is entire with $(e^z)' = u_x + iv_x = e^z$.
It follows that $\sin z = (e^{iz} - e^{-iz})/2i$ and $\cos z$ are entire with the usual derivatives.

### (c) Functions that fail

$\bar z$: $u = x$, $v = -y$, $u_x = 1 \ne v_y = -1$. Nowhere differentiable.
$\operatorname{Re} z$: $u_x = 1 \ne v_y = 0$. Nowhere.
$|z|^2$: $u = x^2 + y^2$, $v = 0$; the equations $2x = 0$, $2y = 0$ hold only at the origin, so it is
complex differentiable at 0 only, and holomorphic on no open set.
$x + 0.4y^2 + 2iy$: $u_x = 1 \ne v_y = 2$. It stretches vertical directions twice as much as
horizontal ones, turning squares into rectangles.

### (d) Finding a harmonic conjugate

Given $u = x^3 - 3xy^2 + y$, find $v$ with $u + iv$ holomorphic. $v_y = u_x = 3x^2 - 3y^2$ gives
$v = 3x^2y - y^3 + c(x)$. Then $v_x = 6xy + c'(x)$ must equal $-u_y = 6xy - 1$, so $c' = -1$,
$v = 3x^2y - y^3 - x + C$, and $f = z^3 - iz + iC$.

## 5. Faded example

Show that $f(z) = 1/z$ is holomorphic on $\mathbb C \setminus \{0\}$ using Cauchy–Riemann.

1. $1/z = \bar z/|z|^2$, so $u = x/(x^2 + y^2)$ and $v = -y/(x^2 + y^2)$.
2. $u_x = (y^2 - x^2)/(x^2+y^2)^2$ and $v_y = -\big((x^2 + y^2) - 2y^2\big)/(x^2 + y^2)^2 = (y^2 - x^2)/(x^2+y^2)^2$. Equal.
3. Now you: check $u_y = -v_x$ and compute $f' = u_x + iv_x$. *(Answer: $u_y = -2xy/(x^2+y^2)^2$ and
   $v_x = 2xy/(x^2+y^2)^2$; $f' = \big((y^2 - x^2) + 2ixy\big)/|z|^4 = -\bar z^2/|z|^4 = -1/z^2$.)*

## 6. Quick checks

1. Is $f(z) = z\bar z^2$ holomorphic anywhere? *(It equals $|z|^2\bar z$; $\partial_{\bar z} f = 2z\bar z = 2|z|^2$, zero only at 0: differentiable only at 0.)*
2. If $f$ is holomorphic and real-valued on a disc, what is $f$? *(Constant: $v = 0$ forces $u_x = u_y = 0$.)*
3. What is the Jacobian determinant of a holomorphic map, in terms of $f'$? *($u_xv_y - u_yv_x = u_x^2 + v_x^2 = |f'|^2 \ge 0$: holomorphic maps preserve orientation.)*
4. Radius of convergence of $\sum n! z^n$ and of $\sum z^n/n^2$? *(0, since $(n!)^{1/n} \to \infty$; and 1.)*

## 7. Theory

**Theorem 3 (rigidity, first version).** Let $f$ be holomorphic on a connected open set $\Omega$.
(a) If $f' \equiv 0$ then $f$ is constant. (b) If $\operatorname{Re} f$, or $\operatorname{Im} f$, or $|f|$ is constant, then $f$ is constant.

*Proof.* (a) $f' = u_x + iv_x = 0$ and by Cauchy–Riemann $u_y = v_y = 0$; all partials vanish, so
$u, v$ are constant along horizontal and vertical segments, and a connected open set is connected by
such polygonal paths. (b) If $u$ is constant, $u_x = u_y = 0$, so $v_x = v_y = 0$ and $f' = 0$. If $|f|^2 = u^2 + v^2 = c$:
if $c = 0$ we are done; otherwise differentiate, $uu_x + vv_x = 0$ and $uu_y + vv_y = 0$, which with
Cauchy–Riemann read $uu_x - vu_y = 0$, $uu_y + vu_x = 0$. This linear system in $(u_x, u_y)$ has
determinant $u^2 + v^2 = c \ne 0$, so $u_x = u_y = 0$, and similarly $v$. $\square$

**Theorem 4 (harmonic parts).** If $f = u + iv$ is holomorphic and $u, v \in C^2$, then
$\Delta u = u_{xx} + u_{yy} = 0$ and $\Delta v = 0$. Moreover the level curves of $u$ and $v$ cross at
right angles wherever $f' \ne 0$.

*Proof.* $u_{xx} = (v_y)_x = (v_x)_y = (-u_y)_y = -u_{yy}$, using equality of mixed partials for $C^2$
functions; similarly for $v$. For the second claim, $\nabla u \cdot \nabla v = u_xv_x + u_yv_y = u_xv_x - v_xu_x = 0$,
and $|\nabla u| = |\nabla v| = |f'| \ne 0$. $\square$

The $C^2$ assumption is automatically true: Cauchy's integral formula
(<Ref to="math/complex/cauchy-integral-theorem">Cauchy's integral theorem</Ref>) shows every
holomorphic function is infinitely differentiable.

### Power series

**Theorem 5 (Cauchy–Hadamard).** For a power series $\sum_{n \ge 0} a_n(z - z_0)^n$ let
$1/R = \limsup_{n\to\infty} |a_n|^{1/n}$ (with $1/0 = \infty$, $1/\infty = 0$). The series converges
absolutely for $|z - z_0| < R$, uniformly on each smaller closed disc, and diverges for $|z - z_0| > R$.

*Proof.* If $|z - z_0| = r < R$, pick $r < \rho < R$. Then $|a_n| < \rho^{-n}$ for all large $n$ (since
$\limsup |a_n|^{1/n} < 1/\rho$), so $|a_n(z - z_0)^n| < (r/\rho)^n$: comparison with a geometric series,
uniform for $|z - z_0| \le r$. If $|z - z_0| > R$, then $|a_n||z - z_0|^n > 1$ for infinitely many $n$
(as $|a_n|^{1/n} > 1/|z - z_0|$ infinitely often), so the terms do not tend to 0. $\square$

**Theorem 6 (power series are holomorphic).** $f(z) = \sum a_nz^n$ (take $z_0 = 0$) is holomorphic on
$D(0, R)$, and $f'(z) = \sum n a_n z^{n-1}$, a series with the same radius. Hence $f$ is infinitely
differentiable on the disc and $a_n = f^{(n)}(0)/n!$.

*Proof.* $\limsup |na_n|^{1/n} = \limsup |a_n|^{1/n}$ since $n^{1/n} \to 1$, so $g(z) = \sum na_nz^{n-1}$ has
radius $R$. Fix $|z_0| < r < R$ and $h \ne 0$ with $|z_0 + h| < r$, and write $w = z_0 + h$. Since
$\frac{w^n - z_0^n}{w - z_0} = \sum_{k=0}^{n-1} w^kz_0^{n-1-k}$, we have
$\frac{w^n - z_0^n}{h} - nz_0^{n-1} = \sum_{k=1}^{n-1} z_0^{n-1-k}(w^k - z_0^k)$, and
$|w^k - z_0^k| \le k r^{k-1}|h|$ (the same identity again, with every term at most $r^{k-1}$). Hence
$$\left|\frac{w^n - z_0^n}{h} - nz_0^{n-1}\right| \le |h|\,r^{n-2}\sum_{k=1}^{n-1} k = |h|\,\tfrac{n(n-1)}{2}\,r^{n-2},$$
and summing over $n$ with the coefficients $a_n$,
$$\left|\frac{f(z_0 + h) - f(z_0)}{h} - g(z_0)\right| \le |h|\sum_n |a_n|\tfrac{n(n-1)}2 r^{n-2},$$
and the last series converges (it is the second derived series at radius $r < R$). Let $h \to 0$. Repeating
gives all derivatives, and evaluating the $n$-th at 0 gives $n!\,a_n$. $\square$

So $e^z = \sum z^n/n!$ ($R = \infty$), $\frac{1}{1 - z} = \sum z^n$ ($R = 1$), and their derivatives are as
expected. The converse, that every holomorphic $f$ on $D(z_0, r)$ is given there by its Taylor series,
is proved in the next chapter from Cauchy's formula. Together:

> holomorphic on $\Omega$ $\iff$ locally a convergent power series (*analytic*) on $\Omega$,

and the Taylor series at $z_0$ converges on the largest disc around $z_0$ contained in the domain. This
explains the real puzzle in the tour: $1/(1 + x^2)$ is real-analytic on all of $\mathbb R$, but its series
$1 - x^2 + x^4 - \cdots$ has radius 1, because $1/(1 + z^2)$ has poles at $\pm i$, at distance 1 from 0.

### Conformality

**Theorem 7.** Let $f$ be holomorphic near $z_0$ with $f'(z_0) \ne 0$. If $\gamma_1, \gamma_2$ are smooth curves
through $z_0$ with nonzero tangent vectors $\gamma_1'(0), \gamma_2'(0)$, then the image curves have tangent
vectors $f'(z_0)\gamma_j'(0)$, and the angle from the first to the second is the same as before, with
the same orientation.

*Proof.* By the chain rule $(f \circ \gamma_j)'(0) = f'(z_0)\gamma_j'(0)$. The angle from $w_1$ to $w_2$ is
$\arg(w_2/w_1)$, and $\dfrac{f'(z_0)\gamma_2'(0)}{f'(z_0)\gamma_1'(0)} = \dfrac{\gamma_2'(0)}{\gamma_1'(0)}$. $\square$

Conversely, if $F$ is real differentiable at $z_0$ with invertible Jacobian that preserves angles and
orientation, the Jacobian is a positive multiple of a rotation, which is the Cauchy–Riemann form; so
"conformal" and "holomorphic with nonzero derivative" are the same thing for $C^1$ maps. Reflections like
$\bar z$ preserve the size of angles but reverse orientation (*anti-conformal*).

At a critical point conformality fails in a controlled way: if $f(z_0 + h) = f(z_0) + a_k h^k + O(h^{k+1})$
with $a_k \ne 0$, $k \ge 2$, then directions are multiplied by $k$ in angle: $\arg(a_kh^k) = \arg a_k + k\arg h$.
$z^2$ at 0 doubles angles, as the tour shows.

### Going deeper

- **Identity theorem.** If $f$ is analytic on a connected $\Omega$ and its zeros have a limit point in
  $\Omega$, then $f \equiv 0$. Proof idea: near a zero $z_0$ with $f \not\equiv 0$ write
  $f(z) = (z - z_0)^m g(z)$ with $g(z_0) \ne 0$; by continuity $g \ne 0$ nearby, so the zero is isolated.
  Consequence: an analytic function is determined by its values on any segment, so the familiar
  identities ($\sin^2 + \cos^2 = 1$, $e^{a+b} = e^ae^b$) extend from $\mathbb R$ to $\mathbb C$ for free.
- **Looman–Menchoff.** Cauchy–Riemann at a single point does not give differentiability without real
  differentiability: $f(z) = e^{-z^{-4}}$, $f(0) = 0$, has partials satisfying the equations at 0 but is not even
  continuous there. If $f$ is continuous on $\Omega$ and its partials exist and satisfy Cauchy–Riemann at every
  point, then $f$ is holomorphic (a deep theorem).
- **Harmonic conjugates.** On a simply connected domain every harmonic $u$ is the real part of a holomorphic
  $f$, unique up to adding an imaginary constant. On $\mathbb C \setminus \{0\}$, $u = \log|z|$ has no single-valued
  conjugate: it would be $\arg z$. This is the first glimpse of topology inside analysis.

## 8. Pitfalls

- **"Differentiable in $x$ and $y$" is not enough.** $\bar z$ is linear as a real map. The complex derivative
  needs the Jacobian to be a rotation-scaling.
- **Complex differentiable at a point is not holomorphic.** $|z|^2$ is complex differentiable at 0 only; holomorphy
  is about open sets, and only then do the strong theorems apply.
- **Real-analytic is weaker.** $1/(1 + x^2)$ and $e^{-1/x^2}$ (smooth, not analytic at 0) show that real smoothness
  gives no control of the radius; in $\mathbb C$ the radius is the distance to the nearest singularity.
- **Conformal only where $f' \ne 0$.** $z^2$ is holomorphic everywhere but doubles angles at the origin.
- **Bounded on $\mathbb R$ is not bounded on $\mathbb C$.** $\sin(iy) = i\sinh y$ grows without bound; indeed a bounded entire
  function is constant (Liouville, next chapter).

## 9. Simulation

[`sims/holomorphic.py`](sims/holomorphic.py) computes Jacobians by finite differences and checks the
Cauchy–Riemann residual for five holomorphic and four non-holomorphic functions; confirms the
Jacobian of $z^2$ at $0.8 + 0.5i$ is multiplication by $1.6 + i$; shows the difference quotient of $\bar z$
in three directions; checks that $\operatorname{Re} z^2$, $\operatorname{Re} e^z$ and $\operatorname{Im} z^2$ are harmonic;
watches the Taylor series of $1/(1+x^2)$ diverge at $x = 1.05$; recovers the coefficients $1/n!$ of $e^z$
from its values on a circle with an FFT (a discrete Cauchy formula); measures image angles under
$z^2$, $e^z$, $\sin z$, at the critical point of $z^2$ and under $\bar z$; and checks that
$(z - i)/(z + i)$ maps the upper half plane into the disc.

## 12. Connections

- ← <Ref to="math/complex/complex-numbers">Complex numbers</Ref>: multiplication as rotation and scaling.
- ← <Ref to="math/calculus/jacobians-and-hessians">Jacobians</Ref>: the real derivative of a map of the plane.
- → <Ref to="math/complex/cauchy-integral-theorem">Cauchy's integral theorem</Ref>: Cauchy–Riemann plus Green's theorem makes loop integrals vanish, and the integral formula gives power series.
- → <a href="/math/complex/conformal-maps/">Conformal maps</a>: Möbius transformations and the Riemann mapping theorem.
- → <a href="/math/fourier/fourier-series/">Fourier series</a>: on the unit circle a power series $\sum a_nz^n$ is a Fourier series $\sum a_ne^{in\theta}$, and the FFT computes Taylor coefficients.

### Further reading

- Needham, *Visual Complex Analysis*, ch. 4–5: the amplitwist, Cauchy–Riemann and conformality in pictures.
- Stein and Shakarchi, *Complex Analysis*, ch. 1: the rigorous course, including power series.
- Ahlfors, *Complex Analysis*, ch. 2–3: analytic functions and the geometry of elementary maps.
