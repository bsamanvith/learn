# Vector calculus: divergence, curl and Stokes

The tour computed line integrals along different paths, defined divergence as outflow per unit area and
curl as circulation per unit area, checked Gauss's and Green's theorems on a draggable circle, met the
vortex that breaks them, and derived the continuity equation. This text sets up line and surface
integrals, proves the gradient theorem, Green's theorem and the divergence theorem (for simple regions),
explains Stokes's theorem as Green's theorem on a curved surface, proves the identities and the Poincaré
lemma in the plane, and derives the continuity and Fokker–Planck equations.

Notation: $\mathbf F = (F_1, F_2, F_3)$ is a $C^1$ vector field on an open set of $\mathbb R^3$ (or $\mathbb R^2$). $\nabla = (\partial_x, \partial_y, \partial_z)$.
$\nabla f$ is the gradient, $\nabla\cdot\mathbf F = \sum\partial_iF_i$ the divergence, $\nabla\times\mathbf F = (\partial_yF_3 - \partial_zF_2,\ \partial_zF_1 - \partial_xF_3,\ \partial_xF_2 - \partial_yF_1)$ the curl, and
$\Delta f = \nabla\cdot\nabla f$ the Laplacian. In the plane the "scalar curl" is $\partial_xF_2 - \partial_yF_1$. Boundaries $\partial D$ are oriented
anticlockwise (region on the left); $\mathbf n$ is the outward unit normal.

## 1. Hook: one theorem, four names

The fundamental theorem of calculus says $\int_a^bf' = f(b) - f(a)$: the integral of a derivative over an interval is
determined by the interval's boundary, two points. The gradient theorem, Green's theorem, Stokes's
theorem and the divergence theorem say the same thing for curves, flat regions, curved surfaces and solid
regions. Each pairs a derivative ($\nabla$, curl, curl, div) with a boundary one dimension down.

They are not mathematical curiosities. Gauss's law in electrostatics, the incompressibility of water,
conservation of mass and the equation that moves probability in a diffusion model are all the
divergence theorem applied to a small box.

## 2. Intuition: little boxes that cancel

Take a region and cut it into many tiny squares. For each square compute the net outflow through its four
sides. Where two squares share a side, what leaves one enters the other, so the sum over all squares of
the outflows is just the outflow through the outer boundary. On the other hand, a tiny square's outflow is
(divergence) $\times$ (area), by Taylor-expanding the field across it. That is the divergence theorem. Replace
"outflow" by "flow along the edges" and the same cancellation gives Green's theorem with the curl.

Divergence is a source density: positive where fluid is being created or expanding, negative where it
is being absorbed or compressed, zero for an incompressible flow. Curl is a rotation density: a tiny
paddle wheel placed in the flow spins at half the curl. Both are local, both are read off from first
derivatives, and both can be zero where intuition says otherwise (the vortex has no curl away from its
centre; a shear flow, which looks straight, has curl).

## 3. Definition

**Line integral.** For a $C^1$ path $\mathbf r: [a, b] \to \mathbb R^n$ with image $C$, $\int_C\mathbf F\cdot d\mathbf r = \int_a^b\mathbf F(\mathbf r(t))\cdot\mathbf r'(t)\,dt$. It is unchanged by
orientation-preserving reparametrisation and changes sign when the path is reversed (substitution).

**Conservative field.** $\mathbf F$ is conservative on $U$ if $\mathbf F = \nabla f$ for some $f$ (a *potential*; physicists use $-f$).

**Flux through a curve** (in the plane): $\oint_C\mathbf F\cdot\mathbf n\,ds = \oint_C(F_1\,dy - F_2\,dx)$ for an anticlockwise closed curve.

**Surface integral.** For a parametrised surface $\mathbf s(u, v)$, $(u, v) \in D$, the oriented area element is $\mathbf n\,dA = (\mathbf s_u\times\mathbf s_v)\,du\,dv$,
and the flux of $\mathbf F$ is $\iint_D\mathbf F(\mathbf s(u, v))\cdot(\mathbf s_u\times\mathbf s_v)\,du\,dv$.

**Simply connected.** $U$ is connected and every closed loop in $U$ can be shrunk to a point within $U$. The plane
minus a point is not.

## 4. Worked examples

### (a) Line integrals

- $\mathbf F = (y, x) = \nabla(xy)$ from $(0, 0)$ to $(1, 1)$: along $\mathbf r = (t, t)$, $\int_0^12t\,dt = 1$; along $(t, t^2)$, $\int_0^1(t^2 + 2t^2)dt = 1$.
- $\mathbf F = (-y, x)$: along $(t, t)$, $\int_0^1(-t + t)dt = 0$; along $(t, t^2)$, $\int_0^1(-t^2 + 2t^2)dt = \tfrac13$; round the unit circle, $\int_0^{2\pi}(\sin^2 + \cos^2) = 2\pi$.
- Gravity $\mathbf F = (0, -mg) = \nabla(-mgy)$: the work from height $0$ to $10$ with $m = 2$, $g = 9.81$ is $-196.2$ J on every path.

### (b) Gauss and Green on a circle

For the circle of radius $0.7$ about $(0.4, 0.2)$, numerical boundary and area integrals agree to five digits:

| field | div | curl | flux $= \iint$ div | circulation $= \iint$ curl |
|---|---|---|---|---|
| $(x, y)$ | $2$ | $0$ | $3.07876$ | $0$ |
| $(-y, x)$ | $0$ | $2$ | $0$ | $3.07876$ |
| $(y, 0)$ | $0$ | $-1$ | $0$ | $-1.53938$ |
| $(x, -y)$ | $0$ | $0$ | $0$ | $0$ |
| $(x^2, xy)$ | $3x$ | $y$ | $1.84726$ | $0.30788$ |

For the last row, $\iint3x\,dA = 3\bar x\cdot\text{area} = 3(0.4)(0.49\pi)$ because the integral of a linear function over a disc is its
value at the centre times the area.

### (c) Area from the boundary

With $\mathbf F = \tfrac12(-y, x)$ (curl $1$), Green gives $\text{area}(D) = \tfrac12\oint_{\partial D}(x\,dy - y\,dx)$. For the ellipse $(3\cos t, 2\sin t)$: $\tfrac12\int_0^{2\pi}6\,dt = 6\pi = 18.8496$.
For a polygon with vertices $(x_i, y_i)$, each edge contributes $\tfrac12(x_iy_{i+1} - x_{i+1}y_i)$: the shoelace formula.

### (d) Singular fields

- Vortex $\mathbf V = (-y, x)/r^2$: curl $= 0$ for $r > 0$ (numerically $3\times10^{-11}$ at $(1, 0.5)$); circulation round any loop enclosing $0$
  once is $2\pi$, round a loop not enclosing it $0$.
- Point source $(x, y)/r^2$ in the plane: divergence $0$ off the origin, flux $2\pi$ through any circle about it.
- Point charge in $\mathbb R^3$, $\mathbf E = \mathbf r/\lVert\mathbf r\rVert^3$: on the sphere of radius $R$, $\mathbf E\cdot\mathbf n = 1/R^2$ and the area is $4\pi R^2$, so the flux is $4\pi$ for every $R$.
  Physicists write $\nabla\cdot\mathbf E = 4\pi\delta$.

### (e) A density carried by a flow

On the line, $v(x) = -x$ moves every point towards $0$: $x(t) = x_0e^{-t}$. Starting from $\rho_0 = \mathcal N(0, 1)$, the density at time $t$
is $\mathcal N(0, e^{-2t})$. At $t = 0.5$ the standard deviation is $0.6065$ (simulated $0.6073$) and the peak rises from $0.3989$ to
$0.6577$: the flow converges ($\partial_xv = -1 < 0$), so density piles up. Plugging into $\partial_t\rho + \partial_x(\rho v)$ at $x = 0.3$ gives a residual of
$2\times10^{-11}$. Add noise, $dX = -X\,dt + \sqrt2\,dW$, and the flux $J = -xp - p'$ vanishes exactly for $p = \mathcal N(0, 1)$: that Gaussian is
stationary, and a simulation started from standard deviation $3$ reaches $1.001$ by $t = 10$.

## 5. Faded example

Check the divergence theorem for $\mathbf F = (xy, yz, zx)$ on the unit cube $[0, 1]^3$.

1. $\nabla\cdot\mathbf F = \ \_\_$, so $\int_V\nabla\cdot\mathbf F = \ \_\_$.
2. On the face $x = 1$, $\mathbf n = (1, 0, 0)$ and $\mathbf F\cdot\mathbf n = \ \_\_$; its flux is $\ \_\_$. On $x = 0$, $\mathbf F\cdot\mathbf n = \ \_\_$.
3. By symmetry the total flux is $\ \_\_$.

<details><summary>Check</summary>

1. $y + z + x$; $\tfrac12 + \tfrac12 + \tfrac12 = \tfrac32$.
2. $y$; $\int_0^1\int_0^1y\,dy\,dz = \tfrac12$; on $x = 0$, $-xy = 0$.
3. Three faces contribute $\tfrac12$ each and three contribute $0$: $\tfrac32$.
</details>

## 6. Quick checks

1. State the gradient theorem.
2. Give the physical meaning of divergence and of curl.
3. What does Green's theorem say, and what does it need?
4. Why is $\nabla\cdot(\nabla\times\mathbf A) = 0$?

<details><summary>Answers</summary>

1. $\int_C\nabla f\cdot d\mathbf r = f(\text{end}) - f(\text{start})$.
2. Divergence: net outflow per unit volume (a source density). Curl: circulation per unit area about each axis (twice the local angular velocity).
3. $\oint_{\partial D}F_1dx + F_2dy = \iint_D(\partial_xF_2 - \partial_yF_1)dA$, for $\mathbf F$ that is $C^1$ on an open set containing $D$ and its boundary.
4. Each term is a mixed second partial, and they cancel in pairs by symmetry of mixed partials.
</details>

## 7. Theory

**Theorem 1 (gradient theorem).** If $f$ is $C^1$ and $\mathbf r: [a, b] \to U$ is $C^1$ (or piecewise $C^1$), $\int_C\nabla f\cdot d\mathbf r = f(\mathbf r(b)) - f(\mathbf r(a))$.

*Proof.* $\frac d{dt}f(\mathbf r(t)) = \nabla f(\mathbf r(t))\cdot\mathbf r'(t)$ by the [chain rule](/math/calculus/multivariable-chain-rule/); integrate and apply the fundamental theorem. ∎

**Theorem 2 (conservative fields).** For a continuous $\mathbf F$ on a connected open $U$, the following are equivalent: (i) $\mathbf F = \nabla f$;
(ii) $\int_C\mathbf F\cdot d\mathbf r$ depends only on the endpoints of $C$; (iii) $\oint\mathbf F\cdot d\mathbf r = 0$ round every closed loop.

*Proof.* (i)⇒(ii) is Theorem 1, and (ii)⇔(iii) by splitting a loop into two paths. (ii)⇒(i): fix $\mathbf p_0$ and let $f(\mathbf p) = \int_{\mathbf p_0}^{\mathbf p}\mathbf F\cdot d\mathbf r$
along any path. Then $f(\mathbf p + h\mathbf e_i) - f(\mathbf p) = \int_0^hF_i(\mathbf p + t\mathbf e_i)dt$ (along a straight segment), so $\partial_if = F_i$. ∎

**Theorem 3 (Green's theorem).** Let $D \subset \mathbb R^2$ be a bounded region whose boundary is a piecewise $C^1$ closed curve, oriented
anticlockwise, and $\mathbf F$ be $C^1$ on an open set containing $D \cup \partial D$. Then $\oint_{\partial D}F_1dx + F_2dy = \iint_D(\partial_xF_2 - \partial_yF_1)\,dA$.

*Proof for a region that is both of type I and type II.* Type I: $D = \{a \le x \le b,\ g_1(x) \le y \le g_2(x)\}$. By Fubini and the
fundamental theorem in $y$, $\iint_D\partial_yF_1\,dA = \int_a^b[F_1(x, g_2(x)) - F_1(x, g_1(x))]dx$. On the boundary, the bottom curve $(x, g_1(x))$ is
traversed left to right and the top right to left, while the vertical sides have $dx = 0$; so $\oint F_1dx = \int_a^bF_1(x, g_1)dx - \int_a^bF_1(x, g_2)dx = -\iint\partial_yF_1$.
Symmetrically, writing $D$ as type II, $\oint F_2dy = \iint\partial_xF_2$. Add. ∎

Most regions can be cut into finitely many such pieces; the shared cuts are traversed twice in opposite
directions and cancel. The general Jordan-curve case needs approximation (Hubbard, ch. 6).

**Theorem 4 (divergence theorem).** For a bounded region $V \subset \mathbb R^3$ with piecewise smooth boundary and outward normal $\mathbf n$,
and $\mathbf F$ that is $C^1$ on a neighbourhood of $V$: $\oint_{\partial V}\mathbf F\cdot\mathbf n\,dA = \int_V\nabla\cdot\mathbf F\,dV$. The planar version, $\oint_{\partial D}\mathbf F\cdot\mathbf n\,ds = \iint_D\nabla\cdot\mathbf F\,dA$,
is Green's theorem applied to $(-F_2, F_1)$.

*Proof for a box.* Consider the $F_3$ term on $V = [a_1, b_1]\times[a_2, b_2]\times[a_3, b_3]$. By Fubini and the fundamental theorem in $z$,
$\int_V\partial_zF_3\,dV = \iint[F_3(x, y, b_3) - F_3(x, y, a_3)]dx\,dy$, which is the flux of $(0, 0, F_3)$ through the top ($\mathbf n = \mathbf e_3$) and bottom ($\mathbf n = -\mathbf e_3$) faces;
the other four faces have $\mathbf n \perp \mathbf e_3$. The same for $F_1$, $F_2$; add. For regions that are "simple" in each direction the
argument is the same with $a_3, b_3$ replaced by functions of $(x, y)$; general regions are cut into such pieces. ∎

**Divergence as a limit.** By Theorem 4 and continuity of $\nabla\cdot\mathbf F$, $\nabla\cdot\mathbf F(\mathbf p) = \lim_{\varepsilon\to0}\frac1{\operatorname{vol}B_\varepsilon}\oint_{\partial B_\varepsilon(\mathbf p)}\mathbf F\cdot\mathbf n\,dA$. This
coordinate-free formula is what "outflow per unit volume" means. Likewise $(\nabla\times\mathbf F)\cdot\mathbf n = \lim\frac1{\text{area}}\oint\mathbf F\cdot d\mathbf r$ round small
discs perpendicular to $\mathbf n$.

**Theorem 5 (Stokes's theorem).** For an oriented, piecewise smooth surface $S$ with boundary curve $\partial S$ oriented by the right-hand rule,
and $\mathbf F$ that is $C^1$ near $S$: $\oint_{\partial S}\mathbf F\cdot d\mathbf r = \iint_S(\nabla\times\mathbf F)\cdot\mathbf n\,dA$.

*Proof idea.* For $S$ parametrised by $\mathbf s: D \to \mathbb R^3$, pull back: $\oint_{\partial S}\mathbf F\cdot d\mathbf r = \oint_{\partial D}(\mathbf F\cdot\mathbf s_u)du + (\mathbf F\cdot\mathbf s_v)dv$. Green's theorem on $D$ turns
this into $\iint_D[\partial_u(\mathbf F\cdot\mathbf s_v) - \partial_v(\mathbf F\cdot\mathbf s_u)]du\,dv$. Expanding with the chain rule, the second derivatives $\mathbf s_{uv}$ cancel and
what remains is $(\nabla\times\mathbf F)\cdot(\mathbf s_u\times\mathbf s_v)$, by the identity $(D\mathbf F\,\mathbf a)\cdot\mathbf b - (D\mathbf F\,\mathbf b)\cdot\mathbf a = (\nabla\times\mathbf F)\cdot(\mathbf a\times\mathbf b)$. ∎

The surface does not matter, only its boundary: every surface spanning the same loop has the same flux of
$\nabla\times\mathbf F$. That is consistent with Theorem 6(ii): two such surfaces bound a region, and curls have no divergence.

**Theorem 6 (identities).** For $C^2$ $f$ and $\mathbf A$: (i) $\nabla\times\nabla f = \mathbf 0$; (ii) $\nabla\cdot(\nabla\times\mathbf A) = 0$; (iii) $\nabla\cdot(f\mathbf F) = \nabla f\cdot\mathbf F + f\nabla\cdot\mathbf F$;
(iv) $\nabla\times(\nabla\times\mathbf A) = \nabla(\nabla\cdot\mathbf A) - \Delta\mathbf A$.

*Proof.* (i) The first component is $\partial_y\partial_zf - \partial_z\partial_yf = 0$ by Clairaut's theorem. (ii) $\partial_x(\partial_yA_3 - \partial_zA_2) + \partial_y(\partial_zA_1 - \partial_xA_3) + \partial_z(\partial_xA_2 - \partial_yA_1)$:
six mixed partials cancelling in pairs. (iii) is the product rule. (iv) Expand componentwise. ∎

Numerically, with central differences at a random point, $\nabla\times\nabla f$ and $\nabla\cdot\nabla\times\mathbf A$ come out as $0$ to rounding.

**Theorem 7 (Poincaré lemma in the plane).** If $\mathbf F$ is $C^1$ on a simply connected open $U \subseteq \mathbb R^2$ (for instance a disc or any
convex set) and $\partial_xF_2 = \partial_yF_1$, then $\mathbf F$ is conservative.

*Proof for a convex $U$.* For a triangle in $U$, Green's theorem gives zero circulation. Define $f(\mathbf p)$ as the integral along the
segment from a fixed $\mathbf p_0$; the triangle with vertices $\mathbf p_0, \mathbf p, \mathbf p + h\mathbf e_i$ shows $f(\mathbf p + h\mathbf e_i) - f(\mathbf p) = \int_0^hF_i(\mathbf p + t\mathbf e_i)dt$, so $\nabla f = \mathbf F$. ∎

On $\mathbb R^2\setminus\{0\}$ the vortex shows the conclusion fails: the hole carries circulation $2\pi$. That the failure is
measured by an integral round the hole is the start of de Rham cohomology.

**Theorem 8 (continuity equation).** Let $\rho(\mathbf x, t)$ be the density of a quantity carried by a $C^1$ velocity field $\mathbf v$ with no sources.
Then $\partial_t\rho + \nabla\cdot(\rho\mathbf v) = 0$. Equivalently, along trajectories $\dot{\mathbf x} = \mathbf v$, $\frac d{dt}\log\rho(\mathbf x(t), t) = -\nabla\cdot\mathbf v(\mathbf x(t), t)$.

*Proof.* For a fixed region $V$, the rate of change of the amount inside is minus the flux out:
$\int_V\partial_t\rho\,dV = -\oint_{\partial V}\rho\mathbf v\cdot\mathbf n\,dA = -\int_V\nabla\cdot(\rho\mathbf v)\,dV$ by Theorem 4. This holds for every small ball, so the continuous integrands agree.
For the second form, $\frac d{dt}\rho(\mathbf x(t), t) = \partial_t\rho + \mathbf v\cdot\nabla\rho = -\rho\nabla\cdot\mathbf v$ by Theorem 6(iii). ∎

**The Fokker–Planck equation as a continuity equation.** For $d\mathbf X = \mathbf f(\mathbf X, t)dt + \sqrt{2D}\,d\mathbf W$ the density satisfies
$\partial_tp = -\nabla\cdot(p\mathbf f) + D\Delta p = -\nabla\cdot(p(\mathbf f - D\nabla\log p))$ (derived in the [Fokker–Planck](/math/ode/fokker-planck/) chapter). By Theorem 8, the
deterministic flow $\dot{\mathbf x} = \mathbf f - D\nabla\log p_t$ moves the density through exactly the same $p_t$. In score-based diffusion, $\nabla\log p_t$
is learned by a network, and this ODE (the probability-flow ODE) generates samples and, through the second form
of Theorem 8, exact log-likelihoods.

### Going deeper

- **Differential forms.** Line integrands are 1-forms, flux integrands 2-forms, densities 3-forms. The exterior
  derivative $d$ unifies grad, curl and div, $d^2 = 0$ unifies the identities, and all four theorems become
  $\int_Md\omega = \int_{\partial M}\omega$ in any dimension (Hubbard, ch. 6; Spivak, *Calculus on Manifolds*).
- **Helmholtz–Hodge decomposition.** A field that decays at infinity is uniquely $\nabla\phi + \nabla\times\mathbf A$: a curl-free part
  plus a divergence-free part. Fluid solvers use it to enforce incompressibility.
- **Distributions.** $\nabla\cdot(\mathbf r/\lVert\mathbf r\rVert^3) = 4\pi\delta$ and $\Delta\frac1{\lVert\mathbf r\rVert} = -4\pi\delta$ make the singular examples precise, and give Green's
  functions for Poisson's equation.
- **Liouville's theorem** in mechanics says Hamiltonian flows have zero divergence in phase space, so they
  preserve volume; the swirl in the [multiple integrals](/math/calculus/multiple-integrals/) playground is a picture of it.

## 8. Pitfalls

- **Orientation.** Green's theorem is for anticlockwise boundaries; holes in $D$ are traversed clockwise.
  Stokes uses the right-hand rule linking $\mathbf n$ and the direction round $\partial S$.
- **Singularities inside.** The theorems need $\mathbf F$ to be $C^1$ on the whole region. The vortex and point source
  break them exactly where they are undefined; cut the singularity out with a small circle and the
  theorems hold on what is left.
- **Curl-free is not conservative on a domain with holes.**
- **Divergence-free is not "nothing happens".** Rotations and shears move and deform things while preserving
  area.
- **Line integrals of scalars versus vectors.** $\int_Cf\,ds$ (arc length) does not depend on orientation; $\int_C\mathbf F\cdot d\mathbf r$ does.

## 9. Simulation

[`sims/vector_calculus.py`](/math/calculus/vector-calculus/sims/vector_calculus/) computes flux and circulation round a circle by quadrature and
compares them with the integrals of divergence and curl over the disc for five fields, evaluates the line
integrals in (a) along two paths, checks the vortex and point-source singularities, computes an ellipse's
area by Green's theorem, verifies the identities with finite differences, and simulates the continuity
equation for $v = -x$ and the stationary Ornstein–Uhlenbeck density.

## 12. Connections

- **← <Ref to="math/calculus/multiple-integrals">multiple integrals</Ref>:** flux and volume integrals, and the Fubini step in every proof above.
- **← <Ref to="math/calculus/multivariable-chain-rule">multivariable chain rule</Ref>:** the gradient theorem is the chain rule integrated.
- **→ <Ref to="math/ode/fokker-planck">the Fokker–Planck equation</Ref>:** a continuity equation for probability, and the probability-flow ODE.
- **→ [fields and Gauss's law](/physics/em/fields-and-gauss/) and [Maxwell's equations](/physics/em/maxwell/):** the divergence and curl of the electric and magnetic fields.
- **→ [Jacobians and Hessians](/math/calculus/jacobians-and-hessians/):** divergence is the trace of the Jacobian, $\nabla\cdot\mathbf F = \operatorname{tr}D\mathbf F$, which is how continuous normalising flows estimate it (Hutchinson's trace estimator).

## Further reading

- Schey, *Div, Grad, Curl, and All That*: the classic informal introduction through electrostatics.
- MIT 18.02, Unit 4: line integrals, Green's theorem, and Stokes's and the divergence theorems in space.
- Hubbard and Hubbard, *Vector Calculus, Linear Algebra, and Differential Forms*, ch. 5–6: forms and the general Stokes theorem.
- Griffiths, *Introduction to Electrodynamics*, ch. 1: vector analysis with physics in mind.
- 3Blue1Brown, *Divergence and curl*.
