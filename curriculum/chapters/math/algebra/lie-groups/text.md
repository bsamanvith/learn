# Lie groups and Lie algebras

The tour defined matrix Lie groups, their Lie algebras and the exponential map, read the bracket off the commutator of small
rotations, and met the double cover $\mathrm{SU}(2) \to \mathrm{SO}(3)$. This text proves that the Lie algebra is a vector space closed under the
bracket, computes the Lie algebras and dimensions of the classical groups, proves $\det e^X = e^{\operatorname{tr}X}$, the one-parameter subgroup
theorem, the commutator formula and BCH to second order, shows that a homomorphism of groups induces a homomorphism of Lie algebras,
proves that $\mathrm{SU}(2) \to \mathrm{SO}(3)$ is a surjective 2-to-1 homomorphism, and classifies the irreducible representations of $\mathfrak{su}(2)$.

Notation: $M_n = M_n(\mathbb C)$, $\|\cdot\|$ the operator norm. The matrix exponential and its basic properties are from
<Ref to="math/linalg/matrix-exponential">The matrix exponential</Ref>; groups and homomorphisms from <Ref to="math/algebra/groups">Groups</Ref>;
representations, irreducibility and Schur's lemma from <Ref to="math/algebra/representation-theory">Representation theory</Ref>;
manifolds and tangent spaces from <Ref to="math/functional/manifolds">Manifolds</Ref>.

## 1. Hook: symmetry you can differentiate

A finite group is studied by its multiplication table. The rotation group has a continuum of elements, but a rotation is
determined by an axis and an angle, and a smooth family of rotations has a velocity: an angular velocity vector. Lie's insight was
that the infinitesimal motions form a linear space with one extra operation, and that this linear object determines the group
locally. That turns problems about continuous symmetry, from the hydrogen atom to robot kinematics to the Standard Model's
$\mathrm{SU}(3)\times\mathrm{SU}(2)\times\mathrm{U}(1)$, into problems about matrices and brackets.

## 2. Intuition: velocities at the identity

Move through a group along a smooth curve $\gamma(t)$ starting at $I$. Its velocity $\gamma'(0)$ is a matrix, and the constraint that defines
the group becomes a linear constraint on velocities: rotations preserve lengths, so angular velocities are antisymmetric. Velocities
can be added and scaled (combine two motions at once), and they can be exponentiated back to group elements (keep moving with
constant velocity). What is lost is commutativity, and the bracket measures it to first nonvanishing order: do $X$, then $Y$, then
undo both, and you are displaced by $[X, Y]$, times the square of the step size.

## 3. Definition

**Definition 1 (matrix Lie group).** A *matrix Lie group* is a subgroup $G$ of $\mathrm{GL}_n(\mathbb C)$ that is closed in $\mathrm{GL}_n(\mathbb C)$.

**Definition 2 (Lie algebra of $G$).** $\mathfrak g = \mathrm{Lie}(G) = \{X \in M_n : e^{tX} \in G \text{ for all } t \in \mathbb R\}$.

**Definition 3 (abstract Lie algebra).** A *Lie algebra* over a field $F$ is a vector space $\mathfrak g$ with a bilinear map $[\cdot, \cdot]$ such that $[X, X] = 0$ and
$[X, [Y, Z]] + [Y, [Z, X]] + [Z, [X, Y]] = 0$. A *homomorphism* is a linear map preserving brackets. A *representation* of $\mathfrak g$ on $V$ is a homomorphism
$\mathfrak g \to \mathfrak{gl}(V)$, where $\mathfrak{gl}(V) = \mathrm{End}(V)$ with the commutator bracket.

**Definition 4 (one-parameter subgroup).** A continuous homomorphism $\phi: (\mathbb R, +) \to G$.

**Definition 5 (adjoint maps).** For $g \in G$, $\mathrm{Ad}_g(X) = gXg^{-1}$; for $X \in \mathfrak g$, $\mathrm{ad}_X(Y) = [X, Y]$.

## 4. Worked examples

### (a) $\mathrm{SO}(2)$ and $\mathrm{U}(1)$

$\mathfrak{so}(2) = \left\{\begin{pmatrix}0 & -\theta\\ \theta & 0\end{pmatrix}\right\}$, one-dimensional with zero bracket, and $\exp$ of it is the rotation by $\theta$. $\mathfrak u(1) = i\mathbb R$ and $\exp(i\theta) = e^{i\theta}$. The
map $e^{i\theta} \mapsto$ rotation by $\theta$ is an isomorphism $\mathrm{U}(1) \cong \mathrm{SO}(2)$. Here $\exp$ is onto but not injective: its kernel $2\pi\mathbb Z$ is $\pi_1$ of the circle.

### (b) $\mathfrak{so}(3)$ and the cross product

$L_x = \begin{pmatrix}0&0&0\\0&0&-1\\0&1&0\end{pmatrix}$, $L_y = \begin{pmatrix}0&0&1\\0&0&0\\-1&0&0\end{pmatrix}$, $L_z = \begin{pmatrix}0&-1&0\\1&0&0\\0&0&0\end{pmatrix}$. For $w \in \mathbb R^3$, $\hat w = w_xL_x + w_yL_y + w_zL_z$ satisfies
$\hat wv = w\times v$, and $[\hat u, \hat v] = \widehat{u\times v}$. Direct multiplication gives $[L_x, L_y] = L_z$. The rotation by angle $\theta$ about unit $n$ is $e^{\theta\hat n}$.

### (c) $\mathfrak{sl}_2$

$H = \begin{pmatrix}1&0\\0&-1\end{pmatrix}$, $E = \begin{pmatrix}0&1\\0&0\end{pmatrix}$, $F = \begin{pmatrix}0&0\\1&0\end{pmatrix}$, with $[H, E] = 2E$, $[H, F] = -2F$, $[E, F] = H$. The complexification $\mathfrak{su}(2)\otimes\mathbb C \cong \mathfrak{sl}_2(\mathbb C)$:
$J_z = \frac12H$, $J_\pm = J_x \pm iJ_y$ correspond to $E, F$. Every representation theory computation for $\mathrm{SU}(2)$ happens here (Theorem 9).

### (d) The commutator of small rotations

With $\epsilon = 10° = 0.1745$, $e^{-\epsilon L_y}e^{-\epsilon L_x}e^{\epsilon L_y}e^{\epsilon L_x}$ is a rotation by $0.0305 \approx \epsilon^2$ about the $z$-axis (up to sign and $O(\epsilon^3)$). The simulation checks
$\|e^{X}e^{Y}e^{-X}e^{-Y} - e^{[X, Y]}\| < 2\epsilon^3$ for $X = \epsilon L_x$, $Y = \epsilon L_y$ and $\epsilon = 0.2, 0.1, 0.05$.

## 5. Faded example

Find $\mathfrak{sp}_2(\mathbb R)$, where $\mathrm{Sp}_2(\mathbb R) = \{A \in M_2(\mathbb R) : A^TJA = J\}$, $J = \begin{pmatrix}0&1\\-1&0\end{pmatrix}$.

1. Differentiate $(e^{tX})^TJe^{tX} = J$ at $t = 0$: $X^TJ + JX = 0$.
2. Write $X = \begin{pmatrix}a&b\\c&d\end{pmatrix}$: $X^TJ = \begin{pmatrix}-c & a\\ -d & b\end{pmatrix}$, $JX = \begin{pmatrix}c & d\\ -a & -b\end{pmatrix}$; the sum is $\begin{pmatrix}0 & a + d\\ -a - d & 0\end{pmatrix}$.
3. So the condition is $a + d = 0$: $\mathfrak{sp}_2(\mathbb R) = \mathfrak{sl}_2(\mathbb R)$, and in fact $\mathrm{Sp}_2(\mathbb R) = \mathrm{SL}_2(\mathbb R)$ (area-preserving = symplectic in 2D).

Now you: find the dimension of $\mathfrak{sp}_4(\mathbb R)$. *(Answer: with $J = \begin{pmatrix}0&I\\-I&0\end{pmatrix}$, $X^TJ + JX = 0$ says $JX$ is symmetric, so $X = J^{-1}S$ with $S$ symmetric $4\times4$:
dimension 10. In general $\dim\mathfrak{sp}_{2n} = n(2n + 1)$.)*

## 6. Quick checks

1. Is $\mathrm{GL}_n(\mathbb Q)$ a matrix Lie group? *(No: it is not closed in $\mathrm{GL}_n(\mathbb C)$.)*
2. What is $\mathfrak u(n)$? Is $iI$ in $\mathfrak{su}(n)$? *(Anti-Hermitian matrices; $iI$ is anti-Hermitian but has trace $in \ne 0$, so no.)*
3. Why is $\mathrm{O}(n)$ disconnected? *($\det$ is continuous with values $\pm1$.)*
4. Is the bracket of two antisymmetric matrices antisymmetric? *($[X, Y]^T = Y^TX^T - X^TY^T = YX - XY = -[X, Y]$. Yes.)*

## 7. Theory

**Theorem 1 ($\det e^X = e^{\operatorname{tr}X}$).** For every $X \in M_n$.

*Proof.* Triangularise $X = PTP^{-1}$ (Schur). Then $e^X = Pe^TP^{-1}$, $e^T$ is upper triangular with diagonal $e^{t_{ii}}$, so $\det e^X = \prod e^{t_{ii}} = e^{\operatorname{tr}T} = e^{\operatorname{tr}X}$. $\square$

**Theorem 2 (one-parameter subgroups).** Every one-parameter subgroup of $\mathrm{GL}_n(\mathbb C)$ is $t \mapsto e^{tX}$ for a unique $X$.

*Proof.* Uniqueness: $X = \phi'(0)$. Existence: let $\log$ be the inverse of $\exp$ on a neighbourhood $U$ of $I$, mapping into a ball $B_\delta$ with $\exp$ injective on
$B_{2\delta}$. By continuity pick $t_0 > 0$ with $\phi([-t_0, t_0]) \subseteq U$, and let $X = \log\phi(t_0)/t_0$. Then $Y = \log\phi(t_0/2)$ satisfies $e^{2Y} = \phi(t_0/2)^2 = \phi(t_0) = e^{t_0X}$ with
$2Y, t_0X \in B_{2\delta}$, so $\phi(t_0/2) = e^{t_0X/2}$. By induction $\phi(t_0/2^k) = e^{t_0X/2^k}$, then $\phi(mt_0/2^k) = e^{mt_0X/2^k}$ for all integers $m$, and by density and continuity
$\phi(t) = e^{tX}$. $\square$

**Theorem 3 (the Lie algebra is a Lie algebra).** $\mathfrak g$ is a real vector space, and $X, Y \in \mathfrak g \Rightarrow [X, Y] \in \mathfrak g$. Also $\mathrm{Ad}_g\mathfrak g = \mathfrak g$ for $g \in G$.

*Proof.* Scaling is clear. Sums, by the Lie product formula $e^{X+Y} = \lim_m(e^{X/m}e^{Y/m})^m$: for $X, Y \in \mathfrak g$, the right side is a limit of elements of $G$, which
is closed, and the limit is invertible, so $e^{t(X+Y)} \in G$. Ad: $e^{tgXg^{-1}} = ge^{tX}g^{-1} \in G$. Brackets: $t \mapsto e^{tX}Ye^{-tX}$ is a curve in the vector space $\mathfrak g$, so its
derivative at 0, $XY - YX$, is in $\mathfrak g$ (a finite-dimensional subspace is closed). $\square$

The Lie product formula itself follows from $e^{X/m}e^{Y/m} = \exp\left(\frac{X + Y}m + O(m^{-2})\right)$, so $(e^{X/m}e^{Y/m})^m = \exp(X + Y + O(m^{-1}))$.

**Theorem 4 (Lie algebras of the classical groups).**

| $G$ | $\mathfrak g$ | real dimension |
|---|---|---|
| $\mathrm{GL}_n(\mathbb R)$, $\mathrm{SL}_n(\mathbb R)$ | all, traceless real | $n^2$, $n^2 - 1$ |
| $\mathrm{O}(n)$, $\mathrm{SO}(n)$ | $X^T = -X$ | $\frac{n(n-1)}2$ |
| $\mathrm{U}(n)$, $\mathrm{SU}(n)$ | $X^\dagger = -X$, (traceless) | $n^2$, $n^2 - 1$ |
| $\mathrm{Sp}_{2n}(\mathbb R)$ | $X^TJ + JX = 0$ | $n(2n + 1)$ |

*Proof for $\mathrm{SO}(n)$.* If $e^{tX}$ is orthogonal for all $t$, differentiate $(e^{tX})^Te^{tX} = I$ at 0 to get $X^T + X = 0$. Conversely if $X^T = -X$ then $(e^{tX})^T = e^{tX^T} = e^{-tX}$,
so $e^{tX}$ is orthogonal, and $\det e^{tX} = e^{t\operatorname{tr}X} = 1$ (Theorem 1). Antisymmetric matrices are fixed by their $\frac{n(n-1)}2$ entries above the diagonal. The others
are the same argument with $\dagger$ or $J$, and $\det$ via Theorem 1. $\square$ The simulation computes these dimensions as null spaces of the linear conditions for
$n = 2, 3, 4$.

**Theorem 5 (commutators and BCH to second order).** For $X, Y$ near 0,
$$e^Xe^Y = \exp\left(X + Y + \tfrac12[X, Y] + O(3)\right), \qquad e^Xe^Ye^{-X}e^{-Y} = \exp\left([X, Y] + O(3)\right),$$
where $O(3)$ means terms of total degree $\ge 3$ in $X, Y$.

*Proof.* $e^Xe^Y = (I + X + \frac{X^2}2)(I + Y + \frac{Y^2}2) + O(3) = I + (X + Y) + \frac12(X^2 + 2XY + Y^2) + O(3)$. And $\exp(Z) = I + Z + \frac{Z^2}2 + O(3)$ with
$Z = X + Y + \frac12[X, Y]$ gives $I + X + Y + \frac12(XY - YX) + \frac12(X + Y)^2 + O(3) = I + X + Y + \frac12(X^2 + 2XY + Y^2) + O(3)$. They agree. For the commutator, apply the first formula
twice: $e^Xe^Y = e^{X+Y+\frac12[X,Y]}$, $e^{-X}e^{-Y} = e^{-X-Y+\frac12[X,Y]}$, and the product of these is $\exp\left(2\cdot\frac12[X, Y] + \frac12[X + Y, -X - Y] + O(3)\right) = \exp([X, Y] + O(3))$. $\square$

The full BCH series (Dynkin's formula) continues with $\frac1{12}([X, [X, Y]] - [Y, [X, Y]])$; the simulation checks it to third order. Its existence says: near $I$, the group law
is a universal formula in the bracket.

**Theorem 6 (homomorphisms differentiate).** If $\Phi: G \to H$ is a continuous homomorphism of matrix Lie groups, there is a unique real-linear $\phi: \mathfrak g \to \mathfrak h$ with
$\Phi(e^X) = e^{\phi(X)}$, and $\phi([X, Y]) = [\phi(X), \phi(Y)]$.

*Proof.* $t \mapsto \Phi(e^{tX})$ is a one-parameter subgroup of $H$, so equals $e^{t\phi(X)}$ for a unique $\phi(X) \in \mathfrak h$ (Theorem 2). Linearity: $\phi(sX) = s\phi(X)$ by reparametrising, and
$\phi(X + Y) = \phi(X) + \phi(Y)$ by applying $\Phi$ to the Lie product formula. Brackets: $\Phi(e^{tX}e^{sY}e^{-tX}) = e^{t\phi(X)}e^{s\phi(Y)}e^{-t\phi(X)}$, so $\phi(\mathrm{Ad}_{e^{tX}}Y) = \mathrm{Ad}_{e^{t\phi(X)}}\phi(Y)$;
differentiate at $t = 0$. $\square$

**Theorem 7 ($\mathrm{SU}(2) \to \mathrm{SO}(3)$).** Identify $\mathbb R^3$ with traceless Hermitian $2\times2$ matrices via $v \mapsto v\cdot\sigma$. Then $R(U)v\cdot\sigma = U(v\cdot\sigma)U^\dagger$ defines a
continuous surjective homomorphism $R: \mathrm{SU}(2) \to \mathrm{SO}(3)$ with kernel $\{\pm I\}$, and $R(e^{-i\theta n\cdot\sigma/2})$ is the rotation by $\theta$ about $n$.

*Proof.* $U(v\cdot\sigma)U^\dagger$ is again traceless Hermitian, so $R(U)$ is a real linear map of $\mathbb R^3$, and $R(UV) = R(U)R(V)$. Since $\det(v\cdot\sigma) = -|v|^2$ and conjugation preserves $\det$,
$R(U) \in \mathrm{O}(3)$; $\mathrm{SU}(2) \cong S^3$ is connected and $R(I) = I$, so $R(U) \in \mathrm{SO}(3)$. On Lie algebras (Theorem 6), $E_k = -\frac i2\sigma_k \mapsto \mathrm{ad}_{E_k}$ restricted to $\mathfrak{su}(2) \cong \mathbb R^3$,
and $[E_x, E_y] = E_z$ shows $\mathrm{ad}_{E_k} = L_k$. So $R(e^{\theta n\cdot E}) = e^{\theta n\cdot L}$, the rotation by $\theta$ about $n$: every rotation is hit. Kernel: $U$ commutes with all $\sigma_k$, hence with all
of $M_2$, so $U = \lambda I$ with $|\lambda| = 1$ and $\lambda^2 = \det U = 1$. $\square$

In particular $\theta = 2\pi$ gives $e^{-i\pi n\cdot\sigma} = -I$ but $R = I$: the loop of rotations by $\theta \in [0, 2\pi]$ about a fixed axis lifts to a path from $I$ to $-I$, which is not a loop.
So that loop is not contractible in $\mathrm{SO}(3)$, while going round twice is (it lifts to a loop in the simply connected $S^3$): $\pi_1(\mathrm{SO}(3)) = \mathbb Z/2$.

**Theorem 8 (exp is not always onto).** $\exp: \mathfrak{sl}_2(\mathbb R) \to \mathrm{SL}_2(\mathbb R)$ is not surjective.

*Proof.* $X \in \mathfrak{sl}_2(\mathbb R)$ has eigenvalues $\pm\lambda$ with $\lambda^2 = -\det X \in \mathbb R$. If $\lambda \in \mathbb R\setminus0$, $\operatorname{tr}e^X = 2\cosh\lambda \ge 2$; if $\lambda = i\mu$, $\operatorname{tr}e^X = 2\cos\mu \ge -2$;
if $\lambda = 0$, $X$ is nilpotent and $\operatorname{tr}e^X = 2$. So $\operatorname{tr}e^X \ge -2$, and $\mathrm{diag}(-2, -\frac12)$, with trace $-2.5$, is not an exponential. It is a product of two:
$e^{\pi J}\mathrm{diag}(2, \frac12)$ with $J$ the rotation generator. $\square$

**Theorem 9 (irreducible representations of $\mathfrak{sl}_2(\mathbb C)$).** For each $m \ge 0$ there is exactly one irreducible representation $V_m$ of dimension $m + 1$, up to
isomorphism. It has a basis $v_0, \ldots, v_m$ with $Hv_k = (m - 2k)v_k$, $Fv_k = v_{k+1}$ ($v_{m+1} = 0$), $Ev_k = k(m - k + 1)v_{k-1}$.

*Proof.* Let $V$ be irreducible and finite-dimensional. $H$ has an eigenvector; if $Hv = \lambda v$ then $H(Ev) = EHv + [H, E]v = (\lambda + 2)Ev$, so $E$ raises $H$-eigenvalues by 2 and $F$
lowers them by 2. Finitely many eigenvalues, so some $v_0 \ne 0$ has $Ev_0 = 0$, $Hv_0 = \lambda v_0$. Let $v_k = F^kv_0$; then $Hv_k = (\lambda - 2k)v_k$, and by induction
$Ev_k = k(\lambda - k + 1)v_{k-1}$ (use $EF = FE + H$). The nonzero $v_k$ have distinct eigenvalues, so are independent; let $v_m$ be the last nonzero one. Then
$0 = Ev_{m+1} = (m + 1)(\lambda - m)v_m$ forces $\lambda = m$. The span of the $v_k$ is invariant, hence all of $V$, and the formulas determine the action. Conversely the formulas
define a representation (check the three brackets on the basis), irreducible because any invariant subspace contains an $H$-eigenvector, hence by $E$ the vector $v_0$, hence by $F$
everything. $\square$

With $j = m/2$ and $J_z = H/2$, $V_m$ is the spin-$j$ representation: $J_z$ has eigenvalues $j, j - 1, \ldots, -j$, and the Casimir $J_x^2 + J_y^2 + J_z^2$ acts as $j(j + 1)$ (Schur's lemma; the
simulation builds the matrices for $j \le \frac52$ and checks both). Since $\mathrm{SU}(2)$ is simply connected, every representation of $\mathfrak{su}(2)$ integrates to one of $\mathrm{SU}(2)$; $e^{2\pi iJ_z}$
acts as $(-1)^{2j}$, so $V_m$ factors through $\mathrm{SO}(3)$ exactly when $m$ is even.

### Going deeper: Lie's theorems, classification and Haar measure

Lie's correspondence: connected and simply connected Lie groups correspond one to one with finite-dimensional real Lie algebras (Lie's third
theorem, with Ado's theorem that every Lie algebra is a matrix algebra), and every connected group is a quotient of the simply connected one by a
discrete central subgroup, as $\mathrm{SO}(3) = \mathrm{SU}(2)/\{\pm I\}$. Killing and Cartan classified the simple complex Lie algebras: four infinite families
$A_n = \mathfrak{sl}_{n+1}$, $B_n = \mathfrak{so}_{2n+1}$, $C_n = \mathfrak{sp}_{2n}$, $D_n = \mathfrak{so}_{2n}$, and five exceptional ones, $G_2, F_4, E_6, E_7, E_8$, encoded by Dynkin diagrams. Compact groups
carry a bi-invariant probability measure (Haar measure), so averaging works as for finite groups: every representation is a sum of irreducibles, and
characters are orthogonal (the Peter–Weyl theorem; for $\mathrm{U}(1)$ it is Fourier series). The abelian case, characters of a circle or of a finite abelian group, is
<a href="/math/fourier/harmonic-analysis-on-groups/">harmonic analysis on groups</a>.

## 8. Pitfalls

- **$e^{X+Y} \ne e^Xe^Y$ unless $XY = YX$.** The difference starts with $\frac12[X, Y]$.
- **The Lie algebra of a complex group need not be complex.** $\mathfrak{su}(n)$ is a real vector space: $iX$ is Hermitian, not anti-Hermitian. Complexify it ($\mathfrak{su}(2)\otimes\mathbb C = \mathfrak{sl}_2(\mathbb C)$) before diagonalising.
- **Physicists' conventions.** Physics writes $U = e^{-i\theta J}$ with $J$ Hermitian, so their "Lie algebra" is $i\mathfrak g$ and $[J_x, J_y] = iJ_z$. Mathematicians' $[L_x, L_y] = L_z$ is the same fact.
- **The same Lie algebra, different groups.** $\mathrm{SU}(2)$ and $\mathrm{SO}(3)$ share $\mathfrak{so}(3)$; $\mathbb R$ and $\mathrm{U}(1)$ share $\mathbb R$. The algebra determines the group only locally (or up to covers).
- **$\exp$ can fail to be onto or one-to-one.** Onto fails for $\mathrm{SL}_2(\mathbb R)$; one-to-one fails whenever the group has circles in it, e.g. $e^{2\pi L_z} = I$.
- **The commutator of small rotations is second order.** At $\epsilon = 10°$, the gap is $1.75°$, not $10°$; at $1°$ it is $0.0175°$. Test intuition with the scene's slider.

## 9. Simulation

[`sims/lie.py`](sims/lie.py) builds a small complex-matrix toolkit with exp by scaling and squaring; checks the $\mathfrak{so}(3)$ brackets, Rodrigues' formula, $\operatorname{tr}R = 1 + 2\cos\theta$, the fixed axis,
$[\hat u, \hat v] = \widehat{u\times v}$ and the Jacobi identity; checks that the group commutator of $e^{\epsilon L_x}$, $e^{\epsilon L_y}$ is $e^{\epsilon^2L_z} + O(\epsilon^3)$, and that the scene's gap is $\epsilon^2|e_z\times p_0|$ to relative
$O(\epsilon)$; checks BCH to third order and $\det e^A = e^{\operatorname{tr}A}$; computes the dimensions of $\mathfrak{so}(n)$, $\mathfrak{sl}_n$, $\mathfrak{su}(n)$, $\mathfrak u(n)$ for $n \le 4$; checks that $\mathrm{Ad}: \mathrm{SU}(2) \to \mathrm{SO}(3)$ is a homomorphism
sending $e^{-i\theta n\cdot\sigma/2}$ to the rotation by $\theta$ about $n$ and $-I$ to $I$; checks $\operatorname{tr}e^X \ge -2$ on 2000 random $X \in \mathfrak{sl}_2(\mathbb R)$; and builds the spin-$j$ matrices for $j \le \frac52$,
checking the bracket, the Casimir $j(j + 1)$ and $e^{2\pi iJ_z} = (-1)^{2j}$.

## 12. Connections

- ← <Ref to="math/linalg/matrix-exponential">The matrix exponential</Ref>: $e^A$, one-parameter flows, $\det e^A = e^{\operatorname{tr}A}$.
- ← <Ref to="math/algebra/groups">Groups</Ref>: homomorphisms, kernels and quotients, now with topology.
- ← <Ref to="math/algebra/representation-theory">Representation theory</Ref>: the finite-group theory that compact Lie groups extend, via Haar measure.
- ← <Ref to="math/functional/manifolds">Manifolds</Ref>: tangent spaces; a Lie algebra is the tangent space at the identity.
- → <Ref to="math/topology/fundamental-group">The fundamental group</Ref>: $\pi_1(\mathrm{SO}(3)) = \mathbb Z/2$ and the universal cover $\mathrm{SU}(2)$.
- → <Ref to="physics/quantum/spin-and-qubits">Spin and qubits</Ref>: spin-$j$ representations, Pauli matrices, the $4\pi$ periodicity of spinors.
- → <Ref to="ml/arch/equivariant-networks">Equivariant networks</Ref>: features that transform in irreducible representations of $\mathrm{SO}(3)$ and $\mathrm{SE}(3)$.

### Further reading

- Hall, *Lie Groups, Lie Algebras, and Representations*, ch. 1–4: matrix groups, exp, BCH, $\mathfrak{sl}_2$ representations.
- Stillwell, *Naive Lie Theory*: quaternions, $\mathrm{SU}(2)$, $\mathrm{SO}(3)$ and tangent spaces with only linear algebra.
- Artin, *Algebra*, ch. 9: linear groups, the spin homomorphism, and one-parameter groups.
- Fulton and Harris, *Representation Theory*, Lectures 7–11: Lie groups and the representations of $\mathfrak{sl}_2(\mathbb C)$.
