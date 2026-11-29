# Fields and field extensions

The tour measured extensions by their dimension, met minimal polynomials, proved that the cube
cannot be doubled, and built the field with 8 elements. This text gives the definitions and
proofs: the tower law, the structure of simple extensions $K(\alpha) \cong K[x]/(m_\alpha)$,
irreducibility tests, splitting fields, Wantzel's theorem on constructible numbers, and the
classification of finite fields.

Notation: $K, L, M$ are fields. $K[x]$ is the polynomial ring, a Euclidean domain (division with
remainder by degree), so every ideal is principal and irreducible polynomials generate maximal ideals;
see <Ref to="math/algebra/rings-and-ideals">Rings and ideals</Ref>. Degree, basis and dimension
are as in <Ref to="math/linalg/vector-spaces">Vector spaces</Ref>. $\mathbb F_p = \mathbb Z/p$.

## 1. Hook: three problems from Greece

Greek geometers left three construction problems for straightedge and compass: double the cube,
trisect an arbitrary angle, and square the circle. Every attempt failed for two thousand years,
because the problems are impossible, and the proofs, when they came (Wantzel 1837 for the first two,
Lindemann 1882 for the third), were not geometry at all. They were about the size of fields.

The same ideas, applied to fields with finitely many elements, run the error correction in a QR
code and the arithmetic of the AES cipher. Both uses rest on one construction: given a polynomial
with no root, build a field in which it has one.

## 2. Intuition: a field extension is a vector space

$\mathbb Q(\sqrt2)$ is the smallest field containing $\mathbb Q$ and $\sqrt2$. Its elements are
$a + b\sqrt2$: sums and products of these are again of this form (since $\sqrt2^2 = 2$), and so are
inverses. You can think of $a + b\sqrt2$ as the vector $(a, b)$. So $\mathbb Q(\sqrt2)$ is a
2-dimensional vector space over $\mathbb Q$, with a multiplication on top.

Now adjoin $\sqrt3$ as well. Inside $\mathbb Q(\sqrt2)$ the number $\sqrt3$ is new (if
$\sqrt3 = a + b\sqrt2$, squaring forces $ab = 0$ and then $\sqrt3$ or $\sqrt{3/2}$ is rational), and it
satisfies $x^2 - 3$ over $\mathbb Q(\sqrt2)$. So $\mathbb Q(\sqrt2, \sqrt3)$ is 2-dimensional over
$\mathbb Q(\sqrt2)$, hence 4-dimensional over $\mathbb Q$, with basis $1, \sqrt2, \sqrt3, \sqrt6$.
Dimensions multiply up a tower, the way the number of squares on a chessboard is rows times
columns.

That one fact, degrees multiply, is enough to prove that ruler and compass cannot build $\sqrt[3]2$:
they only ever multiply the degree by 2.

## 3. Definition

**Definition 1 (field, characteristic).** A *field* is a commutative ring with $1 \ne 0$ in which
every nonzero element is a unit. The *characteristic* of $K$ is the least $p \ge 1$ with
$p\cdot 1 = 0$, or 0 if there is none. It is 0 or a prime (if $p = ab$ then $(a\cdot1)(b\cdot1) = 0$, and
a field has no zero divisors). The smallest subfield, the *prime field*, is $\mathbb Q$ or
$\mathbb F_p$.

**Definition 2 (extension, degree).** If $K$ is a subfield of $L$, we write $L/K$ and call $L$ an
*extension* of $K$. $L$ is a $K$-vector space; its dimension $[L:K]$ is the *degree*. The extension is
*finite* if the degree is.

**Definition 3 (generated subfield).** For $\alpha_1, \ldots, \alpha_n \in L$, $K(\alpha_1, \ldots, \alpha_n)$
is the smallest subfield of $L$ containing $K$ and the $\alpha_i$. An extension $K(\alpha)/K$ is
*simple*.

**Definition 4 (algebraic, minimal polynomial).** $\alpha \in L$ is *algebraic* over $K$ if
$f(\alpha) = 0$ for some nonzero $f \in K[x]$, and *transcendental* otherwise. The *minimal polynomial*
$m_\alpha$ is the monic generator of the ideal $\{f \in K[x] : f(\alpha) = 0\}$, the kernel of evaluation
$K[x] \to L$, $f \mapsto f(\alpha)$. The *degree of $\alpha$* is $\deg m_\alpha$.

The kernel is an ideal of the principal ideal domain $K[x]$, so it has a monic generator, and that
generator is irreducible: if $m_\alpha = gh$ then $g(\alpha)h(\alpha) = 0$ in a field, so one factor
kills $\alpha$ and has smaller degree unless the other is a constant.

**Definition 5 (splitting field).** A *splitting field* of $f \in K[x]$ is an extension $L$ in which
$f$ factors into linear factors and which is generated over $K$ by the roots of $f$.

## 4. Worked examples

### (a) Inverting in $\mathbb Q(\sqrt[3]2)$

Let $\theta = \sqrt[3]2$, with basis $1, \theta, \theta^2$. To invert $1 + \theta$: from
$\theta^3 + 1 = 3$ and $\theta^3 + 1 = (\theta + 1)(\theta^2 - \theta + 1)$,
$$\frac1{1 + \theta} = \frac{\theta^2 - \theta + 1}{3}.$$
In general, Bézout in $\mathbb Q[x]$: $\gcd(x + 1, x^3 - 2) = 1$, so $u(x)(x+1) + v(x)(x^3 - 2) = 1$
for some $u, v$, and $u(\theta)$ is the inverse. That is how every inverse in $K[x]/(f)$ is computed.

### (b) The minimal polynomial of $\sqrt2 + \sqrt3$

Let $\beta = \sqrt2 + \sqrt3$. Then $(\beta - \sqrt2)^2 = 3$, so $\beta^2 - 1 = 2\sqrt2\beta$, and
squaring, $(\beta^2 - 1)^2 = 8\beta^2$: $\beta^4 - 10\beta^2 + 1 = 0$. Is $f = x^4 - 10x^2 + 1$
irreducible? It has no rational root (only $\pm1$ are candidates, and $f(\pm1) = -8$). A factorisation
into monic quadratics over $\mathbb Z$ (enough, by Gauss's lemma, Theorem 4) would be
$(x^2 + ax + b)(x^2 - ax + c)$ with $bc = 1$, $a(c - b) = 0$ and $b + c - a^2 = -10$. If $a = 0$, then
$b + c = -10$ and $bc = 1$, impossible in integers; if $b = c = \pm1$, then $a^2 = 12$ or $8$. So $f$ is
irreducible, $[\mathbb Q(\beta):\mathbb Q] = 4$, and since $\mathbb Q(\beta) \subseteq \mathbb Q(\sqrt2, \sqrt3)$, which
has degree 4, they are equal. Indeed $\sqrt2 = (\beta^3 - 9\beta)/2$.

### (c) Degree of a splitting field

$x^3 - 2$ has roots $\theta, \theta\omega, \theta\omega^2$, $\omega = e^{2\pi i/3}$. Its splitting field is
$L = \mathbb Q(\theta, \omega)$. $[\mathbb Q(\theta):\mathbb Q] = 3$; $\omega$ is a root of $x^2 + x + 1$, which has
no root in the real field $\mathbb Q(\theta)$, so $[L : \mathbb Q(\theta)] = 2$ and $[L : \mathbb Q] = 6$.
For comparison, the splitting field of $x^4 - 1$ is $\mathbb Q(i)$, of degree only 2.

### (d) $\cos 20°$ and the trisection

$\cos 3\theta = 4\cos^3\theta - 3\cos\theta$. With $\theta = 20°$ and $c = \cos 20°$: $4c^3 - 3c = \tfrac12$.
Put $x = 2c$: $x^3 - 3x - 1 = 0$. Rational roots would be $\pm1$, and $1 - 3 - 1 = -3$,
$-1 + 3 - 1 = 1$, so there are none and the cubic is irreducible. So $\cos 20°$ has degree 3 and is
not constructible (Theorem 7). A $60°$ angle is constructible (an equilateral triangle) but its
third is not.

### (e) $\mathbb F_8$ by hand

$f = x^3 + x + 1$ has no root in $\mathbb F_2$ ($f(0) = f(1) = 1$), so it is irreducible and
$\mathbb F_8 = \mathbb F_2[x]/(f)$. Write $\alpha$ for the class of $x$, so $\alpha^3 = \alpha + 1$ (signs
don't matter in characteristic 2). The powers:

| $e$ | 0 | 1 | 2 | 3 | 4 | 5 | 6 |
|---|---|---|---|---|---|---|---|
| $\alpha^e$ | $1$ | $\alpha$ | $\alpha^2$ | $\alpha + 1$ | $\alpha^2 + \alpha$ | $\alpha^2 + \alpha + 1$ | $\alpha^2 + 1$ |

and $\alpha^7 = \alpha^3 + \alpha = 1$. All 7 nonzero elements appear: $\alpha$ is a *primitive element*.
Multiplying is adding exponents mod 7: $(\alpha + 1)(\alpha^2 + \alpha + 1) = \alpha^3\alpha^5 = \alpha^8 = \alpha$.
Adding is adding coefficient vectors mod 2: $\alpha^3 + \alpha^5 = (\alpha + 1) + (\alpha^2 + \alpha + 1) = \alpha^2$. There is no simple rule for the exponent of a sum: that is what makes the discrete logarithm hard.

## 5. Faded example

Find $[\mathbb Q(\sqrt[4]2, i):\mathbb Q]$, the splitting field of $x^4 - 2$.

1. $x^4 - 2$ is Eisenstein at 2, so irreducible: $[\mathbb Q(\sqrt[4]2):\mathbb Q] = 4$.
2. $\mathbb Q(\sqrt[4]2) \subset \mathbb R$ and $i \notin \mathbb R$, while $i$ is a root of $x^2 + 1$. So $[\mathbb Q(\sqrt[4]2, i):\mathbb Q(\sqrt[4]2)] = 2$.
3. The tower law gives $4 \cdot 2 = 8$. The roots $\pm\sqrt[4]2, \pm i\sqrt[4]2$ all lie in this field, and any field containing them contains $i = (i\sqrt[4]2)/\sqrt[4]2$, so this is the splitting field.

Now you: find $[\mathbb Q(\sqrt2, \sqrt[3]2):\mathbb Q]$. *(Answer: 6. The degree is divisible by 2 and by 3, so by 6,
and at most $2 \cdot 3 = 6$ since $\sqrt[3]2$ has degree $\le 3$ over $\mathbb Q(\sqrt2)$. In fact
$\mathbb Q(\sqrt2, \sqrt[3]2) = \mathbb Q(\sqrt[6]2)$.)*

## 6. Quick checks

1. Why is $[L:K] = 1$ only when $L = K$? *(A 1-dimensional space is spanned by any nonzero vector, say 1, so $L = K\cdot1$.)*
2. Is $\pi$ algebraic over $\mathbb Q(\pi^2)$? *(Yes: it is a root of $x^2 - \pi^2$. Being algebraic depends on the base field.)*
3. Why does $\mathbb F_4$ not contain $\mathbb F_8$ or the other way round? *(Their orders $2^2$ and $2^3$: if $\mathbb F_{p^d} \subseteq \mathbb F_{p^n}$ then $p^n = (p^d)^{[\,:\,]}$, so $d \mid n$.)*
4. How many elements of $\mathbb F_9^\times$ are primitive? *(It is cyclic of order 8, so $\varphi(8) = 4$.)*

## 7. Theory

**Theorem 1 (tower law).** If $K \subseteq L \subseteq M$ and $(\ell_i)_{i \in I}$ is a basis of $L/K$, $(m_j)_{j\in J}$
a basis of $M/L$, then $(\ell_i m_j)$ is a basis of $M/K$. In particular $[M:K] = [M:L][L:K]$, finite
iff both factors are.

*Proof.* Spanning: $z \in M$ is $\sum_j b_j m_j$ with $b_j \in L$, and each $b_j = \sum_i a_{ij}\ell_i$ with
$a_{ij} \in K$, so $z = \sum_{i,j} a_{ij}\ell_i m_j$. Independence: if $\sum a_{ij}\ell_i m_j = 0$, then
$\sum_j(\sum_i a_{ij}\ell_i)m_j = 0$ with coefficients in $L$, so each $\sum_i a_{ij}\ell_i = 0$, so each
$a_{ij} = 0$. $\square$

**Theorem 2 (simple extensions).** Let $\alpha$ be algebraic over $K$ with minimal polynomial $m$ of
degree $d$. Then evaluation induces an isomorphism $K[x]/(m) \cong K(\alpha)$, and $1, \alpha, \ldots, \alpha^{d-1}$
is a basis, so $[K(\alpha):K] = d$. If $\alpha$ is transcendental, $K(\alpha) \cong K(x)$, the field of
rational functions, and $[K(\alpha):K] = \infty$.

*Proof.* Evaluation $K[x] \to L$ has kernel $(m)$, so its image $K[\alpha]$ is $\cong K[x]/(m)$. As $m$ is
irreducible and $K[x]$ is a PID, $(m)$ is maximal, so $K[\alpha]$ is a field; it contains $K$ and $\alpha$ and
lies in every such field, so it is $K(\alpha)$. Division by $m$ leaves a remainder of degree $< d$, so
every element is a combination of $1, \ldots, \alpha^{d-1}$, and these are independent since no nonzero
polynomial of degree $< d$ kills $\alpha$. If $\alpha$ is transcendental the evaluation map is injective,
$K[\alpha] \cong K[x]$, and its field of fractions $K(\alpha) \cong K(x)$ contains the independent
$1, \alpha, \alpha^2, \ldots$. $\square$

**Corollary 3.** $\alpha$ is algebraic over $K$ iff $[K(\alpha):K] < \infty$. Every element of a finite
extension $L/K$ is algebraic, of degree dividing $[L:K]$. If $\alpha, \beta$ are algebraic, so are
$\alpha \pm \beta$, $\alpha\beta$ and $\alpha/\beta$: the algebraic numbers form a field.

*Proof.* If $[L:K] = n$, the $n+1$ elements $1, \alpha, \ldots, \alpha^n$ are dependent: that is a nonzero
polynomial killing $\alpha$. The degree divides $n$ by the tower law for $K \subseteq K(\alpha) \subseteq L$. For
the last part, $K(\alpha, \beta)$ has degree at most $\deg\alpha\cdot\deg\beta$ (since $\beta$ is algebraic of
degree $\le \deg\beta$ over $K(\alpha)$), so everything in it is algebraic. $\square$

So $\sqrt2 + \sqrt[3]5$ is algebraic without anyone computing its minimal polynomial (degree 6).

**Theorem 4 (irreducibility tests).**
(i) A polynomial of degree 2 or 3 over a field is irreducible iff it has no root there.
(ii) *Rational root test:* a rational root $r/s$ (lowest terms) of $a_nx^n + \cdots + a_0 \in \mathbb Z[x]$ has $r \mid a_0$, $s \mid a_n$.
(iii) *Gauss's lemma:* a primitive $f \in \mathbb Z[x]$ that factors over $\mathbb Q$ factors over $\mathbb Z$ into factors of the same degrees.
(iv) *Eisenstein:* if a prime $p$ divides $a_0, \ldots, a_{n-1}$, not $a_n$, and $p^2 \nmid a_0$, then $f$ is irreducible over $\mathbb Q$.
(v) *Reduction:* if $p \nmid a_n$ and $f \bmod p$ is irreducible over $\mathbb F_p$, then $f$ is irreducible over $\mathbb Q$.

*Proof.* (i) A factorisation of a degree-2 or 3 polynomial has a linear factor. (ii) Clear
denominators in $f(r/s) = 0$: $a_nr^n = -s(\ldots)$ and $a_0s^n = -r(\ldots)$, and $\gcd(r,s) = 1$.
(iii) The product of two primitive polynomials is primitive: if a prime $p$ divided every coefficient
of $gh$, then $\bar g\bar h = 0$ in the domain $\mathbb F_p[x]$, so $p$ divides all coefficients of $g$ or
of $h$. Now if $f = gh$ over $\mathbb Q$, scale $g, h$ to primitive integer polynomials $g_0, h_0$: $f = c\,g_0h_0$
with $c \in \mathbb Q$, and comparing contents, $c = \pm1$. (iv) Suppose $f = gh$ in $\mathbb Z[x]$ (enough by (iii)),
nonconstant. Mod $p$, $\bar f = \bar a_nx^n = \bar g\bar h$, so by unique factorisation in $\mathbb F_p[x]$,
$\bar g = bx^k$ and $\bar h = cx^{n-k}$ with $k, n-k \ge 1$. Then $p$ divides both constant terms of $g$ and $h$,
and $p^2 \mid a_0$, a contradiction. (v) A factorisation over $\mathbb Z$ (by (iii)) reduces to one mod $p$ with
the same degrees, since $p \nmid a_n$. $\square$

Eisenstein at $p$ shows $x^n - p$ is irreducible for every $n$, so $\mathbb Q$ has extensions of every degree.
For the cyclotomic polynomial $\Phi_p = x^{p-1} + \cdots + 1 = (x^p - 1)/(x - 1)$, substitute $x + 1$:
$((x+1)^p - 1)/x = x^{p-1} + \binom p1x^{p-2} + \cdots + \binom p{p-1}$, Eisenstein at $p$. So
$[\mathbb Q(e^{2\pi i/p}):\mathbb Q] = p - 1$.

**Theorem 5 (Kronecker; splitting fields).** Every nonconstant $f \in K[x]$ has a root in some finite
extension of $K$, and a splitting field of degree at most $(\deg f)!$. Splitting fields are unique up to an
isomorphism that fixes $K$.

*Proof.* Let $g$ be an irreducible factor of $f$. Then $L = K[x]/(g)$ is a field of degree $\deg g$ over $K$,
and the class of $x$ is a root of $g$, hence of $f$. Over $L$, $f = (x - \alpha)f_1$; repeat with $f_1$, of degree
one less. The degrees multiply to at most $n!$. Uniqueness: one proves by induction that an isomorphism
$\sigma: K \to K'$ extends to splitting fields of $f$ and $\sigma f$; the step is that $K(\alpha) \cong K[x]/(g) \cong K'[x]/(\sigma g) \cong K'(\alpha')$
for any root $\alpha'$ of $\sigma g$. $\square$

**Theorem 6 (constructible numbers).** Call $z \in \mathbb C$ *constructible* if it can be reached from
$0$ and $1$ by drawing lines through two constructed points and circles with a constructed centre
through a constructed point, and taking intersections. The constructible numbers form a subfield of
$\mathbb C$ closed under square roots, and $z$ is constructible iff there is a tower
$\mathbb Q = K_0 \subset K_1 \subset \cdots \subset K_r$ with $z \in K_r$ and each $[K_{i+1}:K_i] = 2$.

*Proof sketch.* ($\Rightarrow$) Let $K$ be a field containing the coordinates of the points constructed
so far, closed under complex conjugation. A line through two such points has an equation with
coefficients in $K\cap\mathbb R$, a circle too. Intersecting two lines needs only field operations;
a line and a circle, or two circles (subtract the equations to get a line), lead to a quadratic
equation over $K$, so to $K(\sqrt{\Delta})$ with $[K(\sqrt\Delta):K] \le 2$. ($\Leftarrow$) Sums, products,
quotients and square roots of constructible lengths are constructible by the classical similar-triangle
and semicircle constructions (for $\sqrt a$: the altitude of a right triangle on a diameter $1 + a$).
$\square$

**Theorem 7 (Wantzel).** A constructible number is algebraic of degree a power of 2. Hence $\sqrt[3]2$ and
$\cos 20°$ are not constructible: the cube cannot be doubled and the angle $60°$ cannot be trisected.
Since $\pi$ is transcendental (Lindemann), $\sqrt\pi$ is not constructible and the circle cannot be squared.

*Proof.* With the tower of Theorem 6, $[K_r:\mathbb Q] = 2^r$, and $\deg z$ divides it (Corollary 3). $\square$

The converse fails: there are numbers of degree 4 that are not constructible (a root of an
irreducible quartic whose splitting field has Galois group $S_4$). The exact criterion needs Galois
theory: $z$ is constructible iff the splitting field of $m_z$ has degree a power of 2. For the regular
$n$-gon this gives **Gauss–Wantzel**: constructible iff $\varphi(n)$ is a power of 2, i.e.
$n = 2^k p_1\cdots p_m$ for distinct Fermat primes $p_i = 2^{2^j} + 1$. The only Fermat primes known are
3, 5, 17, 257 and 65537.

**Theorem 8 (finite fields).** Let $F$ be a finite field.
(i) $F$ has $p^n$ elements, where $p = \operatorname{char}F$ and $n = [F:\mathbb F_p]$.
(ii) The multiplicative group $F^\times$ is cyclic.
(iii) Every element of $F$ is a root of $x^{q} - x$, $q = |F|$, and $x^q - x = \prod_{a \in F}(x - a)$.
(iv) For every prime power $q = p^n$ there is a field with $q$ elements, and any two are isomorphic.
(v) The subfields of $\mathbb F_{p^n}$ are exactly one $\mathbb F_{p^d}$ for each $d \mid n$.

*Proof.* (i) $F$ has characteristic $p$ (otherwise it contains $\mathbb Q$) and is an $n$-dimensional
$\mathbb F_p$-space. (ii) Let $m$ be the exponent of the finite abelian group $F^\times$ (the lcm of orders).
Some element has order exactly $m$ (in a finite abelian group, if $g, h$ have coprime orders $a, b$ then $gh$
has order $ab$; build up the lcm prime by prime). Every element is a root of $x^m - 1$, which has at most
$m$ roots in a field, so $q - 1 \le m$; also $m \le q - 1$. So the element of order $m$ generates.
(iii) $a^{q-1} = 1$ for $a \ne 0$ by Lagrange, so $a^q = a$ for all $a$; the $q$ distinct roots account for
the whole degree $q$. (iv) Let $L$ be a splitting field of $f = x^q - x$ over $\mathbb F_p$. Its derivative is
$qx^{q-1} - 1 = -1$, so $f$ has no repeated roots: $q$ distinct roots. The set of roots is a field, because
$a \mapsto a^p$ is a ring homomorphism in characteristic $p$ ($(a+b)^p = a^p + b^p$, the middle binomial
coefficients being divisible by $p$), so $a \mapsto a^q$ is too, and its fixed points form a subring of a field
closed under inverses. So $L$ is exactly the $q$ roots. Any field with $q$ elements is, by (iii), a splitting
field of $x^q - x$, hence isomorphic to $L$ (Theorem 5). (v) If $\mathbb F_{p^d} \subseteq \mathbb F_{p^n}$, the tower law gives
$n = d\cdot[\,\mathbb F_{p^n}:\mathbb F_{p^d}]$. Conversely if $d \mid n$, then $p^d - 1 \mid p^n - 1$, so the cyclic
group $\mathbb F_{p^n}^\times$ has a unique subgroup of order $p^d - 1$, and with 0 it is the set of roots of
$x^{p^d} - x$, a field by the argument in (iv). $\square$

The map $\phi(a) = a^p$, the **Frobenius**, is an automorphism of $\mathbb F_{p^n}$ (injective, hence onto
a finite set) fixing exactly $\mathbb F_p$ (the roots of $x^p - x$). Its powers $\phi, \phi^2, \ldots, \phi^n = \mathrm{id}$ are all
the automorphisms: the Galois group of $\mathbb F_{p^n}/\mathbb F_p$ is cyclic of order $n$.

**Corollary 9 (counting irreducibles).** $x^{p^n} - x$ is the product of all monic irreducible polynomials
over $\mathbb F_p$ of degree dividing $n$. So if $N_d$ is the number of monic irreducibles of degree $d$,
$$p^n = \sum_{d \mid n} d\,N_d, \qquad N_n = \frac1n\sum_{d\mid n}\mu(d)\,p^{n/d}$$
by Möbius inversion. Over $\mathbb F_2$: $N_1, \ldots, N_8 = 2, 1, 2, 3, 6, 9, 18, 30$.

*Proof.* An irreducible $g$ of degree $d$ has a root $\alpha$ generating $\mathbb F_{p^d}$; if $d \mid n$ this sits inside
$\mathbb F_{p^n}$, so $\alpha$ is a root of $x^{p^n} - x$ and $g = m_\alpha$ divides it. Conversely a monic irreducible factor
of $x^{p^n} - x$ is the minimal polynomial of an element of $\mathbb F_{p^n}$, whose degree divides $n$. There are
no repeated factors (the derivative is $-1$). Comparing degrees gives the sum. $\square$

So $N_n \approx p^n/n$: a random monic polynomial of degree $n$ is irreducible with probability about $1/n$,
the polynomial prime number theorem, and why finding an irreducible polynomial by trial is cheap.

### Going deeper: towards Galois

Every question so far was answered by one number, the degree. Galois theory adds a group: the
automorphisms of $L$ fixing $K$. For a splitting field of a polynomial without repeated roots it has order
exactly $[L:K]$, and its subgroups match the intermediate fields, reversing inclusion. The splitting field
of $x^3 - 2$, of degree 6, has group $S_3$, permuting the three cube roots; its three subgroups of order 2
match the three fields $\mathbb Q(\theta\omega^k)$ of degree 3, and $A_3$ matches $\mathbb Q(\omega)$. This is the tool that
decides which polynomials are solvable by radicals (not $x^5 - 4x + 2$, with group $S_5$) and which
numbers of degree $2^s$ are constructible. See <a href="/math/algebra/galois-theory/">Galois theory</a>.

## 8. Pitfalls

- **Irreducible depends on the field.** $x^2 + 1$ is irreducible over $\mathbb R$, not over $\mathbb C$; over $\mathbb F_p$ it is
  irreducible iff $p \equiv 3 \pmod 4$. Always say "over $K$".
- **No root is not irreducible in degree $\ge 4$.** $(x^2 + 1)^2$ has no rational root and is reducible.
  The "no root" test is only for degree 2 and 3.
- **$\mathbb F_4 \ne \mathbb Z/4$.** $\mathbb Z/4$ has the zero divisor 2. The field with 4 elements is $\mathbb F_2[x]/(x^2+x+1)$.
- **Irreducible is not primitive.** Over $\mathbb F_3$, $x^2 + 1$ is irreducible but $x$ has order 4 in the
  quotient, not 8. AES's polynomial is irreducible but $x$ has order 51; the generator used is $x + 1$.
- **Degree $2^s$ does not imply constructible.** Theorem 7 is a necessary condition only.
- **The tower law needs a tower.** $[\mathbb Q(\alpha,\beta):\mathbb Q]$ can be less than $\deg\alpha\deg\beta$: for
  $\alpha = \sqrt[3]2$ and $\beta = \omega\sqrt[3]2$ it is 6, not 9.

## 9. Simulation

[`sims/fields.py`](sims/fields.py) is plain Python with exact fractions and arithmetic mod $p$. It checks the
inverses in $\mathbb Q(\sqrt2)$, the irreducibility of $x^4 - 10x^2 + 1$, $x^3 - 2$, $x^3 - 3x - 1$ and
$x^3 + x^2 - 2x - 1$, the identity $2\cos(2\pi/5) = (\sqrt5 - 1)/2$, and the constructible $n$-gons up to 30
(both by $\varphi(n)$ and by Fermat primes). It counts irreducible polynomials over $\mathbb F_2, \mathbb F_3, \mathbb F_5$ by brute
force against the Möbius formula, rebuilds the power table of $\mathbb F_8$ and the factorisation of $x^8 - x$,
checks the Frobenius and the subfields of $\mathbb F_{16}$, counts primitive elements, and verifies that AES's
polynomial is irreducible, that $x$ has order 51 and $x + 1$ order 255, and that $\texttt{0x53}\cdot\texttt{0xCA} = 1$.

## 12. Connections

- ← <Ref to="math/algebra/rings-and-ideals">Rings and ideals</Ref>: $K[x]/(f)$ is a field because $(f)$ is maximal; Euclid's algorithm computes inverses.
- ← <Ref to="math/linalg/vector-spaces">Vector spaces</Ref>: degree is dimension, and the tower law is about products of bases.
- → <Ref to="math/algebra/galois-theory">Galois theory</Ref>: the automorphism group of an extension, solvability by radicals.
- → <Ref to="math/information/error-correcting-codes">Error-correcting codes</Ref>: Reed–Solomon and BCH codes over $\mathbb F_{2^m}$.
- → <a href="/math/number-theory/quadratic-reciprocity/">Quadratic reciprocity</a>: the Legendre symbol is the question whether $x^2 - a$ splits over $\mathbb F_p$.
- → <a href="/math/number-theory/algebraic-number-theory/">Algebraic number theory</a>: number fields are finite extensions of $\mathbb Q$.

### Further reading

- Artin, *Algebra*, ch. 15: degrees, constructions and finite fields with economical proofs.
- Stewart, *Galois Theory*: the history and the theory together, from Babylonian quadratics to Galois.
- Lidl and Niederreiter, *Finite Fields*: everything about $\mathbb F_q$, including how to find primitive polynomials and the applications to codes.
- Dummit and Foote, *Abstract Algebra*, ch. 13: the full treatment, with separability and cyclotomic fields.
