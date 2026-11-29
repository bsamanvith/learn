# Galois theory

The tour met the Galois group as the permutations of the roots that respect every rational equation, matched its subgroups
with intermediate fields, and used the simplicity of $A_5$ to show the quintic has no formula. This text proves the bound
$|\mathrm{Gal}(L/K)| \le [L:K]$, Artin's theorem on fixed fields, the equivalent descriptions of Galois extensions, the
fundamental theorem, the Galois groups of finite and cyclotomic fields, Galois's criterion for solvability by radicals, and
the theorem that $x^5 - 4x + 2$ has group $S_5$.

Notation: all fields have characteristic 0 or are finite, so every irreducible polynomial is separable (has distinct roots;
see §7, Theorem 3). $L/K$ is a finite extension, and $[L:K]$, minimal polynomials, splitting fields and the tower law are
as in <Ref to="math/algebra/fields-and-polynomials">Fields and field extensions</Ref>. Groups acting on sets, orbits,
stabilisers and normal subgroups come from <Ref to="math/algebra/group-actions">Group actions</Ref>.

## 1. Hook: the formulas that stop at four

Babylonian scribes solved quadratics. Del Ferro, Tartaglia and Cardano solved cubics around 1530, and Ferrari reduced the
quartic to a cubic. For the next 250 years the quintic resisted. Lagrange (1770) saw why the earlier formulas worked: each
one builds a function of the roots that takes few values when the roots are permuted, and solves for it. For the quintic
every such function takes too many values. Ruffini (1799) and Abel (1824) proved that no formula exists. Galois (1830–32)
explained *which* equations can be solved: attach to each polynomial a group, and the polynomial is solvable by radicals
exactly when the group is built from abelian pieces.

The same theory decides which regular polygons can be constructed with ruler and compass, describes every finite field,
and is the starting point of modern number theory.

## 2. Intuition: symmetries you cannot break with rational equations

Think of the roots of $f \in \mathbb Q[x]$ as points that $\mathbb Q$ can only describe through polynomial equations with rational
coefficients. If swapping two roots turns every true equation into a true equation, $\mathbb Q$ cannot tell them apart. The
permutations with this property form a group, and the *bigger* the group, the *less* the rationals know about the roots.

Adjoining a new number to the base field breaks some of this symmetry: once $\sqrt{-3}$ is available, complex conjugation of
the cube roots of 2 no longer respects all equations. The fundamental theorem makes this exact: fields between $\mathbb Q$ and
the splitting field are the same thing as subgroups of the Galois group, the subgroup being the symmetry that survives.

Solving by radicals adjoins roots $\sqrt[n]a$ one at a time, and each such step breaks the symmetry down by a *cyclic*
quotient: the $n$th roots of $a$ are permuted by multiplying by roots of unity, which commute. So a polynomial can be
solved by radicals only if its group can be taken apart into abelian layers. $S_5$ cannot.

## 3. Definition

**Definition 1 (automorphism group).** For an extension $L/K$, $\mathrm{Gal}(L/K) = \mathrm{Aut}(L/K)$ is the group of field automorphisms
$\sigma: L \to L$ with $\sigma(a) = a$ for all $a \in K$, under composition.

**Definition 2 (fixed field).** For a group $H$ of automorphisms of $L$, $L^H = \{x \in L : \sigma(x) = x \text{ for all } \sigma \in H\}$, a subfield of $L$.

**Definition 3 (Galois extension).** A finite extension $L/K$ is *Galois* if $L^{\mathrm{Gal}(L/K)} = K$. Equivalently (Theorem 4),
$L$ is the splitting field over $K$ of a separable polynomial; or $|\mathrm{Gal}(L/K)| = [L:K]$; or $L/K$ is *normal* (every
irreducible $g \in K[x]$ with a root in $L$ splits in $L$) and *separable*.

**Definition 4 (Galois group of a polynomial).** For separable $f \in K[x]$ with splitting field $L$, $\mathrm{Gal}(f) = \mathrm{Gal}(L/K)$, viewed as a
group of permutations of the roots $\alpha_1, \ldots, \alpha_n$ of $f$.

**Definition 5 (radical extension, solvable group).** $L/K$ is *radical* if there is a tower $K = K_0 \subseteq \cdots \subseteq K_r = L$ with
$K_{i+1} = K_i(\beta_i)$ and $\beta_i^{n_i} \in K_i$. A polynomial is *solvable by radicals* if its splitting field lies in a radical extension.
A group $G$ is *solvable* if it has a chain $G = G_0 \trianglerighteq G_1 \trianglerighteq \cdots \trianglerighteq G_r = 1$ with each $G_{i+1}$ normal in $G_i$
and each $G_i/G_{i+1}$ abelian.

## 4. Worked examples

### (a) $\mathbb Q(\sqrt2, \sqrt3)$: the group $V_4$

$[\mathbb Q(\sqrt2, \sqrt3):\mathbb Q] = 4$, since $\sqrt3 \notin \mathbb Q(\sqrt2)$ (if $\sqrt3 = a + b\sqrt2$, squaring gives $ab = 0$, and neither $a$ nor $b$ can be 0).
An automorphism sends $\sqrt2 \mapsto \pm\sqrt2$ and $\sqrt3 \mapsto \pm\sqrt3$, and all four choices occur because the field is the splitting field of
$(x^2 - 2)(x^2 - 3)$ and $|\mathrm{Gal}| = 4$ (Theorem 4). So $\mathrm{Gal} = \{1, \sigma, \tau, \sigma\tau\} \cong (\mathbb Z/2)^2$ with $\sigma: \sqrt2 \mapsto -\sqrt2$ and $\tau: \sqrt3 \mapsto -\sqrt3$.
Its three subgroups of order 2 fix $\mathbb Q(\sqrt3)$, $\mathbb Q(\sqrt2)$ and $\mathbb Q(\sqrt6)$; there are no other intermediate fields. The element $\sqrt2 + \sqrt3$
is moved by every non-identity $\sigma$, so it lies in no proper subfield: it is a *primitive element*, $\mathbb Q(\sqrt2 + \sqrt3) = \mathbb Q(\sqrt2, \sqrt3)$, and its four
images $\pm\sqrt2\pm\sqrt3$ are the roots of its minimal polynomial $x^4 - 10x^2 + 1$.

### (b) $x^3 - 2$: the group $S_3$

The splitting field is $L = \mathbb Q(\sqrt[3]2, \omega)$ with $\omega = e^{2\pi i/3}$, of degree $3\cdot2 = 6$. An automorphism is fixed by $\sqrt[3]2 \mapsto \omega^j\sqrt[3]2$
($3$ choices) and $\omega \mapsto \omega^{\pm1}$ (2 choices), and since $|\mathrm{Gal}| = 6$ all six occur. Acting on the roots $\sqrt[3]2, \omega\sqrt[3]2, \omega^2\sqrt[3]2$ they
give all of $S_3$. With $\sigma: \sqrt[3]2 \mapsto \omega\sqrt[3]2, \omega \mapsto \omega$ (a 3-cycle) and $\tau$ = complex conjugation:

| subgroup | order | fixed field | degree over $\mathbb Q$ | normal? |
|---|---|---|---|---|
| $1$ | 1 | $L$ | 6 | yes |
| $\langle\tau\rangle$ | 2 | $\mathbb Q(\sqrt[3]2)$ | 3 | no |
| $\langle\sigma^2\tau\rangle$ | 2 | $\mathbb Q(\omega\sqrt[3]2)$ | 3 | no |
| $\langle\sigma\tau\rangle$ | 2 | $\mathbb Q(\omega^2\sqrt[3]2)$ | 3 | no |
| $\langle\sigma\rangle = A_3$ | 3 | $\mathbb Q(\omega) = \mathbb Q(\sqrt{-3})$ | 2 | yes |
| $S_3$ | 6 | $\mathbb Q$ | 1 | yes |

The three cubic fields are conjugate (isomorphic, but different subsets of $\mathbb C$) and none is Galois over $\mathbb Q$, matching the three
conjugate non-normal subgroups of order 2. $\mathbb Q(\omega)$ is Galois with group $S_3/A_3 \cong \mathbb Z/2$.

### (c) $x^4 - 2$: the group $D_4$

Let $\alpha = \sqrt[4]2$. The roots are $\alpha, i\alpha, -\alpha, -i\alpha$, the corners of a square, and $L = \mathbb Q(\alpha, i)$ has degree $4\cdot2 = 8$ ($x^4 - 2$ is
Eisenstein, and $i \notin \mathbb Q(\alpha) \subset \mathbb R$). Let $r: \alpha \mapsto i\alpha, i \mapsto i$ (rotation of the square, order 4) and $s$ = complex conjugation (a
reflection). Then $srs^{-1} = r^{-1}$, and $\mathrm{Gal} = \langle r, s\rangle \cong D_4$, of order 8. Its 10 subgroups and their fixed fields:

| order | subgroups | fixed fields |
|---|---|---|
| 1 | $1$ | $\mathbb Q(\alpha, i)$ |
| 2 | $\langle s\rangle, \langle r^2s\rangle, \langle r^2\rangle, \langle rs\rangle, \langle r^3s\rangle$ | $\mathbb Q(\alpha), \mathbb Q(i\alpha), \mathbb Q(\sqrt2, i), \mathbb Q((1+i)\alpha), \mathbb Q((1-i)\alpha)$ |
| 4 | $\langle r^2, s\rangle, \langle r\rangle, \langle r^2, rs\rangle$ | $\mathbb Q(\sqrt2), \mathbb Q(i), \mathbb Q(i\sqrt2)$ |
| 8 | $D_4$ | $\mathbb Q$ |

To check one: $rs(\alpha) = r(\alpha) = i\alpha$ and $rs(i) = r(-i) = -i$, so $rs((1 + i)\alpha) = i\alpha + (-i)(i\alpha) = (1 + i)\alpha$. The element is fixed by
$\langle rs\rangle$ and moved by $r$, so its fixed group is exactly $\langle rs\rangle$, and $[\mathbb Q((1+i)\alpha):\mathbb Q] = 8/2 = 4$. The normal subgroups are $1$, $\langle r^2\rangle$, the
three of order 4 and $D_4$; correspondingly $\mathbb Q(\sqrt2, i)$, $\mathbb Q(\sqrt2)$, $\mathbb Q(i)$ and $\mathbb Q(i\sqrt2)$ are Galois over $\mathbb Q$ and $\mathbb Q(\alpha)$ is not.

### (d) Cyclotomic fields and the 17-gon

Let $\zeta = e^{2\pi i/n}$. Every automorphism of $\mathbb Q(\zeta)$ sends $\zeta$ to another primitive $n$th root of unity $\zeta^a$, $\gcd(a, n) = 1$, and $\sigma_a\sigma_b = \sigma_{ab}$.
Since $\Phi_n$ is irreducible, all $\varphi(n)$ choices occur: $\mathrm{Gal}(\mathbb Q(\zeta_n)/\mathbb Q) \cong (\mathbb Z/n)^\times$, an abelian group.

For $n = 5$ the group is $(\mathbb Z/5)^\times = \langle 2\rangle \cong \mathbb Z/4$, with a unique subgroup $\{1, 4\}$ of order 2. Its fixed field is generated by
$\zeta + \zeta^4 = 2\cos 72° = \frac{-1 + \sqrt5}2$, and the Gauss sum $\zeta - \zeta^2 - \zeta^3 + \zeta^4 = \sqrt5$. For $n = 17$, $(\mathbb Z/17)^\times$ is cyclic of order $16 = 2^4$
(generated by 3), so there is a chain of subgroups of orders $16, 8, 4, 2, 1$, and $\cos(2\pi/17)$ lies at the top of a tower of four quadratic
extensions. That is Gauss's construction of the 17-gon.

### (e) Finite fields

$\mathbb F_{p^n}/\mathbb F_p$ is Galois: $\mathbb F_{p^n}$ is the splitting field of the separable polynomial $x^{p^n} - x$. The *Frobenius* $\phi(x) = x^p$ is an automorphism
($(x + y)^p = x^p + y^p$ in characteristic $p$, and it is injective on a finite set). Its fixed points are the roots of $x^p - x$, which are $\mathbb F_p$,
and $\phi^k = \mathrm{id}$ only if every element is a root of $x^{p^k} - x$, which needs $k \ge n$. So $\phi$ has order $n = [\mathbb F_{p^n}:\mathbb F_p]$ and
$\mathrm{Gal}(\mathbb F_{p^n}/\mathbb F_p) = \langle\phi\rangle \cong \mathbb Z/n$. Subgroups $\langle\phi^d\rangle$, $d \mid n$, correspond to the subfields $\mathbb F_{p^d}$.

## 5. Faded example

Find the Galois group of $f = x^3 - 3x + 1$ over $\mathbb Q$.

1. Irreducible: a rational root would be $\pm1$, and $f(1) = -1$, $f(-1) = 3$. So $3 \mid |\mathrm{Gal}|$ and $\mathrm{Gal}$ is $A_3$ or $S_3$.
2. The discriminant of $x^3 + px + q$ is $\Delta = -4p^3 - 27q^2$; here $\Delta = 108 - 27 = 81 = 9^2$.
3. $\sqrt\Delta = \prod_{i<j}(\alpha_i - \alpha_j)$ is fixed by even permutations and negated by odd ones. It is rational, so every element of $\mathrm{Gal}$ is even: $\mathrm{Gal} = A_3 \cong \mathbb Z/3$.

Now you: find the Galois group of $x^3 - 2$ this way. *(Answer: $\Delta = -27\cdot4 = -108$, not a rational square, so $\mathrm{Gal} \not\subseteq A_3$: it is $S_3$, and the quadratic
subfield is $\mathbb Q(\sqrt{-108}) = \mathbb Q(\sqrt{-3})$.)*

## 6. Quick checks

1. Why is $|\mathrm{Gal}(\mathbb Q(\sqrt[3]2)/\mathbb Q)| = 1$? *(Only one root of $x^3 - 2$ lies in $\mathbb R \supset \mathbb Q(\sqrt[3]2)$, and $\sigma(\sqrt[3]2)$ must be a root in the field.)*
2. If $\mathrm{Gal}(L/\mathbb Q) \cong \mathbb Z/12$, how many fields lie between? *(One per divisor of 12: six, including $\mathbb Q$ and $L$.)*
3. Can a Galois extension of $\mathbb Q$ of degree 6 have exactly one intermediate field of degree 3? *(Yes if the group is $\mathbb Z/6$; for $S_3$ there are three conjugate ones.)*
4. Why can't $\cos 20°$ be constructed? *(Its minimal polynomial $8x^3 - 6x - 1$ has degree 3, and constructible numbers lie in 2-power towers; in Galois terms, the group of the splitting field is not a 2-group.)*

## 7. Theory

**Theorem 1 (embeddings).** Let $\iota: K \to \Omega$ be an embedding into an algebraically closed field (or any field in which the relevant polynomials split), and
$L/K$ finite. Then $\iota$ extends to at most $[L:K]$ embeddings $L \to \Omega$, with equality if every element of $L$ has a separable minimal polynomial over $K$.
In particular $|\mathrm{Aut}(L/K)| \le [L:K]$.

*Proof.* For $L = K(\alpha)$ with minimal polynomial $m$ of degree $d$: an extension is fixed by the image of $\alpha$, which must be a root of $\iota m$, and each of the
$\le d$ roots works because $K(\alpha) \cong K[x]/(m)$. If $m$ is separable there are exactly $d$ roots. In general write $L = K(\alpha_1, \ldots, \alpha_r)$ and extend one
generator at a time; the counts multiply, and so do the degrees, by the tower law. Automorphisms of $L$ over $K$ are embeddings $L \to L \subseteq \Omega$. $\square$

**Theorem 2 (Artin).** If $H$ is a finite group of automorphisms of a field $L$, then $[L:L^H] = |H|$, and $\mathrm{Gal}(L/L^H) = H$.

*Proof.* Let $H = \{\sigma_1 = 1, \ldots, \sigma_n\}$ and $F = L^H$. Suppose $x_1, \ldots, x_m \in L$ with $m > n$. The $n$ linear equations $\sum_j\sigma_i(x_j)c_j = 0$ in $m$ unknowns
have a nonzero solution $c \in L^m$; choose one with fewest nonzero entries, scaled so that some $c_k = 1$. Applying $\tau \in H$ permutes the equations, so $\tau(c)$
is also a solution, and $c - \tau(c)$ is a solution with fewer nonzero entries (the $k$th vanishes), hence 0. So every $c_j \in F$, and the equation for $\sigma_1 = 1$
says $\sum c_jx_j = 0$: the $x_j$ are linearly dependent over $F$. Hence $[L:F] \le n$. Conversely $H \subseteq \mathrm{Aut}(L/F)$, which has at most $[L:F]$ elements by
Theorem 1. So $[L:F] = n$ and $\mathrm{Aut}(L/F) = H$. $\square$

**Theorem 3 (separability).** An irreducible $f \in K[x]$ has a repeated root only if $f' = 0$. In characteristic 0 that is impossible; over a finite field every irreducible
$f$ is separable too.

*Proof.* A repeated root $\alpha$ is a root of $\gcd(f, f')$, which is then a nonconstant divisor of the irreducible $f$, so $f \mid f'$, forcing $f' = 0$. In characteristic 0
that means $f$ is constant. Over $\mathbb F_q$, $f' = 0$ means $f = g(x^p)$, and since the Frobenius is surjective on $\mathbb F_q$, $g(x^p) = h(x)^p$ for some $h$: not irreducible. $\square$

**Theorem 4 (Galois extensions).** For finite $L/K$ with $G = \mathrm{Aut}(L/K)$, the following are equivalent:
(i) $L^G = K$; (ii) $|G| = [L:K]$; (iii) $L$ is the splitting field of a separable polynomial over $K$; (iv) $L/K$ is normal and separable.

*Proof.* (i)⇒(ii) by Theorem 2. (ii)⇒(i): $K \subseteq L^G$ and $[L:L^G] = |G| = [L:K]$, so $L^G = K$. (i)⇒(iv): for $\alpha \in L$ let $\alpha_1, \ldots, \alpha_k$ be its distinct images
under $G$; $g = \prod(x - \alpha_i)$ has coefficients fixed by $G$, so in $K$, and $g(\alpha) = 0$, so the minimal polynomial divides $g$: it is separable and splits in $L$.
(iv)⇒(iii): $L$ is the splitting field of the product of the minimal polynomials of a basis. (iii)⇒(ii): by Theorem 1 the identity of $K$ extends to exactly $[L:K]$
embeddings of $L$ into $L$ (all roots lie in $L$, and each embedding of a splitting field maps it onto itself). $\square$

**Theorem 5 (fundamental theorem of Galois theory).** Let $L/K$ be finite Galois with group $G$. Then:
(i) $H \mapsto L^H$ and $M \mapsto \mathrm{Gal}(L/M)$ are mutually inverse inclusion-reversing bijections between subgroups $H \le G$ and fields $K \subseteq M \subseteq L$;
(ii) $[L:L^H] = |H|$ and $[L^H:K] = [G:H]$;
(iii) $\mathrm{Gal}(L/\sigma M) = \sigma\,\mathrm{Gal}(L/M)\,\sigma^{-1}$;
(iv) $M/K$ is Galois iff $\mathrm{Gal}(L/M)$ is normal in $G$, and then $\mathrm{Gal}(M/K) \cong G/\mathrm{Gal}(L/M)$ via restriction.

*Proof.* (i) $L/M$ is Galois (a splitting field over $K$ of a separable polynomial is one over $M$), so $L^{\mathrm{Gal}(L/M)} = M$ by Theorem 4(i). And $\mathrm{Gal}(L/L^H) = H$ by
Theorem 2. Inclusions reverse because fixing more elements is a stronger condition. (ii) is Theorem 2 and the tower law. (iii) $\tau$ fixes $\sigma M$ iff $\sigma^{-1}\tau\sigma$
fixes $M$. (iv) If $H = \mathrm{Gal}(L/M)$ is normal then $\sigma M = M$ for every $\sigma \in G$, by (iii) and (i), so restriction gives a homomorphism $G \to \mathrm{Aut}(M/K)$ with
kernel $H$; its image has $[G:H] = [M:K]$ elements, so $|\mathrm{Aut}(M/K)| \ge [M:K]$, and Theorem 1 gives equality and that $M/K$ is Galois. Conversely if $M/K$ is
Galois, $M$ is a splitting field, so every $\sigma \in G$ maps $M$ to itself (it permutes the roots), and $\sigma H\sigma^{-1} = \mathrm{Gal}(L/\sigma M) = H$. $\square$

**Theorem 6 (cyclotomic fields).** $\mathrm{Gal}(\mathbb Q(\zeta_n)/\mathbb Q) \cong (\mathbb Z/n)^\times$ via $\sigma_a(\zeta) = \zeta^a$.

*Proof.* $\sigma \mapsto a$ with $\sigma(\zeta) = \zeta^a$ is an injective homomorphism into $(\mathbb Z/n)^\times$. It is onto because the cyclotomic polynomial $\Phi_n$, whose roots are the
$\varphi(n)$ primitive $n$th roots of unity, is irreducible over $\mathbb Q$, so $[\mathbb Q(\zeta):\mathbb Q] = \varphi(n)$. For prime $n = p$ irreducibility follows from Eisenstein applied to
$\Phi_p(x + 1)$; the general case is Gauss's theorem (proof in Dummit and Foote §13.6, by reducing mod primes $p \nmid n$ and using the Frobenius). $\square$

**Theorem 7 (Galois's criterion, easy half).** Over a field $K$ of characteristic 0, if $f$ is solvable by radicals then $\mathrm{Gal}(f)$ is solvable.

*Proof.* (1) *Make the tower Galois.* Let $K = K_0 \subseteq \cdots \subseteq K_r$ be radical with $\beta_i^{n_i} \in K_{i-1}$ and the splitting field of $f$ inside $K_r$. Let $N = \prod n_i$ and
adjoin a primitive $N$th root of unity $\zeta$ first. Replace $K_r$ by its Galois closure over $K$: it is obtained by adjoining all conjugates $\tau(\beta_i)$, each again
a radical over the previous field. We get a radical tower $K \subseteq K(\zeta) = F_0 \subseteq F_1 \subseteq \cdots \subseteq F_s = E$ with $E/K$ Galois and each step $F_{j} = F_{j-1}(\gamma_j)$,
$\gamma_j^{m_j} \in F_{j-1}$, $m_j \mid N$.
(2) *Each step is abelian.* $K(\zeta)/K$ has group embedding in $(\mathbb Z/N)^\times$ (as in Theorem 6), abelian. If $F$ contains the $m$th roots of unity and $\gamma^m = a \in F$,
then $F(\gamma)$ is the splitting field of $x^m - a$, whose roots are $\zeta^k\gamma$; any $\sigma \in \mathrm{Gal}(F(\gamma)/F)$ has $\sigma(\gamma) = \zeta^{k_\sigma}\gamma$, and $\sigma \mapsto k_\sigma$ is an injective
homomorphism into $\mathbb Z/m$. So each step is Galois with abelian group.
(3) *Translate.* With $G = \mathrm{Gal}(E/K)$ and $G_j = \mathrm{Gal}(E/F_j)$, Theorem 5(iv) gives $G_{j} \trianglelefteq G_{j-1}$ with $G_{j-1}/G_j \cong \mathrm{Gal}(F_j/F_{j-1})$, abelian, and the same for
$G/G_0$. So $G$ is solvable. $\mathrm{Gal}(f)$ is a quotient of $G$ (Theorem 5(iv), the splitting field being Galois), and quotients of solvable groups are solvable. $\square$

The converse also holds: if $\mathrm{Gal}(f)$ is solvable, refine its chain to one with cyclic quotients of prime order $p$, adjoin $p$th roots of unity, and show that a
cyclic extension of degree $p$ of a field containing them is $F(\sqrt[p]a)$. The element is a *Lagrange resolvent* $\sum_k\zeta^{-k}\sigma^k(\theta)$, which $\sigma$ multiplies by
$\zeta$, so its $p$th power is fixed by $\sigma$ (Hilbert's Theorem 90 in Kummer form). The quartic formula is this construction for $S_4 \trianglerighteq A_4 \trianglerighteq V_4 \trianglerighteq 1$.

**Theorem 8.** $A_5$ is simple, so $S_n$ is not solvable for $n \ge 5$.

*Proof.* The conjugacy classes of $A_5$ are: the identity (1), double transpositions (15), 3-cycles (20), and two classes of 5-cycles (12 each). A normal subgroup is a
union of classes including $\{1\}$, of size dividing 60. The sums $1 + $ (a subset of $\{15, 20, 12, 12\}$) are 1, 13, 16, 21, 25, 28, 33, 36, 40, 45, 48 and 60; only 1 and 60 divide 60.
For $n \ge 5$ the derived subgroup of $S_n$ is $A_n$ and that of $A_n$ is $A_n$ (it is generated by 3-cycles, each a commutator of 3-cycles), so the derived series stops at $A_n \ne 1$.
A group is solvable exactly when its derived series reaches 1. $\square$

**Theorem 9.** If $f \in \mathbb Q[x]$ is irreducible of prime degree $p$ and has exactly $p - 2$ real roots, then $\mathrm{Gal}(f) \cong S_p$.

*Proof.* $p = [\mathbb Q(\alpha):\mathbb Q]$ divides $|\mathrm{Gal}|$ (tower law), so by Cauchy's theorem $\mathrm{Gal}$ contains an element of order $p$, which in $S_p$ is a $p$-cycle. Complex
conjugation restricts to an automorphism of the splitting field that fixes the $p - 2$ real roots and swaps the two non-real ones: a transposition. In $S_p$, a $p$-cycle and a
transposition $(a\,b)$ generate everything: some power of the cycle sends $a \mapsto b$ and is again a $p$-cycle, so relabel it $(1\,2\,\cdots\,p)$ with the transposition $(1\,2)$, and
conjugating $(1\,2)$ by powers of the cycle gives all $(k\ k{+}1)$, which generate $S_p$. $\square$

For $x^5 - 4x + 2$: Eisenstein at 2 gives irreducibility, and the signs of $f(-2), f(-1), f(0), f(1), f(2) = -22, 5, 2, -1, 26$ give three real roots
($\approx -1.5185, 0.5085, 1.2436$); there are no more, since $f' = 5x^4 - 4$ has only two real zeros, so $f$ has at most three. So $\mathrm{Gal} = S_5$, and by Theorems 7 and 8 the roots are not expressible by radicals.

### Going deeper: Frobenius elements, Chebotarev and infinite Galois theory

*Dedekind's theorem*: if $f \in \mathbb Z[x]$ is monic and separable mod a prime $p$, and $f$ factors mod $p$ into irreducibles of degrees $d_1, \ldots, d_k$, then $\mathrm{Gal}(f)$ contains
a permutation of cycle type $(d_1, \ldots, d_k)$, the *Frobenius at $p$*. For $x^5 - 4x + 2$, mod 3 it is irreducible (a 5-cycle) and mod 7 it factors as degrees $2 + 3$,
whose cube is a transposition, giving $S_5$ again. *Chebotarev's density theorem* says every cycle type occurs for a proportion of primes equal to its share of the group,
which makes this a practical algorithm and the bridge to <Ref to="math/number-theory/algebraic-number-theory">algebraic number theory</Ref>. For infinite extensions, such as
$\overline{\mathbb Q}/\mathbb Q$, the correspondence holds with *closed* subgroups in the Krull topology, and $\mathrm{Gal}(\overline{\mathbb Q}/\mathbb Q)$ is the central object of the Langlands programme.

## 8. Pitfalls

- **Not every extension is Galois.** $\mathbb Q(\sqrt[3]2)/\mathbb Q$ has degree 3 and trivial automorphism group. Use the splitting field.
- **The group depends on the base field.** $\mathrm{Gal}(x^3 - 2)$ is $S_3$ over $\mathbb Q$ and $\mathbb Z/3$ over $\mathbb Q(\omega)$.
- **Inclusion reverses.** The trivial subgroup matches the biggest field; bigger subgroups fix smaller fields.
- **Not every permutation of roots is allowed.** The group of $x^4 - 2$ has 8 elements, not 24; it must preserve every algebraic relation, such as $\alpha + (-\alpha) = 0$.
- **"No formula" is not "no roots".** The roots of $x^5 - 4x + 2$ exist, are computable to any precision, and can be written with other functions (Bring radicals, elliptic modular functions). Only radicals fail.
- **Separability.** In characteristic $p$, $x^p - t$ over $\mathbb F_p(t)$ is irreducible with a single root of multiplicity $p$; such extensions are not Galois. Everything here assumes characteristic 0 or finite fields.

## 9. Simulation

[`sims/galois.py`](sims/galois.py) builds the automorphisms of the splitting fields of $x^3 - 2$ and $x^4 - 2$ from their action on generators and checks that they are $S_3$ and $D_4$;
enumerates the 10 subgroups of $D_4$ and confirms each fixed field in the table by evaluating the named element numerically under every automorphism; finds the normal
subgroups; checks the discriminants $-108$ and $81$ and that $x \mapsto x^2 - 2$ cycles the roots $2\cos(2\pi k/9)$; checks the Gauss sum $\sqrt5$ and that 3 generates $(\mathbb Z/17)^\times$;
computes derived series of $S_4$, $S_5$ and $A_5$ and the class sizes of $A_5$; finds the real roots of $x^5 - 4x + 2$; and factors it mod primes to see the 5-cycle and transposition.

## 12. Connections

- ← <Ref to="math/algebra/fields-and-polynomials">Fields and field extensions</Ref>: degrees, the tower law, minimal polynomials, splitting fields and finite fields.
- ← <Ref to="math/algebra/group-actions">Group actions</Ref>: the group acts on the roots; orbits are the sets of conjugates, stabilisers fix intermediate fields.
- ↔ <Ref to="math/algebra/quotients-and-isomorphism-theorems">Quotients and the isomorphism theorems</Ref>: normal subgroups and quotients become Galois subextensions; composition series become radical towers.
- → <Ref to="math/number-theory/algebraic-number-theory">Algebraic number theory</Ref>: Frobenius elements, decomposition groups and class field theory.
- → <a href="/math/number-theory/quadratic-reciprocity/">Quadratic reciprocity</a>: the quadratic subfield of $\mathbb Q(\zeta_p)$ is $\mathbb Q(\sqrt{p^*})$, and reciprocity is a statement about Frobenius elements there.

### Further reading

- Stewart, *Galois Theory*: the history, the radical-solution story and every proof, at a gentle pace.
- Artin, *Algebra*, ch. 16: the main theorem, cubics and quartics, and the quintic in a first course.
- Dummit and Foote, *Abstract Algebra*, ch. 14: the comprehensive treatment, including computing Galois groups.
- Lang, *Algebra*, ch. VI: the graduate account, with infinite Galois theory and Kummer theory.
