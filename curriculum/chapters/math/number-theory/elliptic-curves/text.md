# Elliptic curves

The tour added points on a cubic curve with chords and tangents, met Mordell's theorem on rational points, counted points over
finite fields, and saw why elliptic curves secure key exchange and prove Fermat's last theorem. This text derives the addition
formulas, explains why the law is a group, works out torsion and rational points on explicit curves, proves the point-count formula
over $\mathbb F_p$ and the supersingular count for $y^2 = x^3 - x$, sketches the proofs of Mordell's and Hasse's theorems, and explains
the discrete logarithm and the road from Frey's curve to Fermat.

Notation: $K$ is a field of characteristic not 2 or 3 ($\mathbb Q$, $\mathbb R$, $\mathbb C$ or $\mathbb F_p$, $p \ge 5$). Arithmetic mod $p$, inverses and the Legendre symbol
are from <Ref to="math/number-theory/modular-arithmetic">Modular arithmetic</Ref>; abelian groups, orders and Lagrange's theorem from
<Ref to="math/algebra/groups">Groups</Ref>.

## 1. Hook: Diophantine equations with a structure

Most Diophantine equations are hopeless one by one. Equations of degree 2 in two variables are completely understood: a conic with
one rational point has infinitely many, found by drawing lines through it. Degree 3 is the frontier. A cubic curve can have no rational
points, finitely many, or infinitely many, and Poincaré noticed in 1901 that lines through known points give new ones, in a way that
makes the points a group. Mordell proved in 1922 that the group is finitely generated, so all rational points come from finitely many.
A century later, the rank of this group is the subject of the Birch and Swinnerton-Dyer conjecture, its analogue over finite fields is
the backbone of public-key cryptography, and the modularity of these curves proved Fermat's last theorem.

## 2. Intuition: three points on a line sum to zero

A line meets a cubic curve in three points (counting multiplicity and the point at infinity). So any two points determine a third, and
"$P + Q + R = 0$ whenever $P, Q, R$ are collinear" is a natural rule. Taking the point $O$ at infinity (on every vertical line) as zero,
$-P$ is the reflection of $P$, and $P + Q$ is the reflection of the third point. Commutativity is obvious (the line through $P, Q$ is the line
through $Q, P$). Associativity is the miracle, and it is a theorem about cubic curves: if eight of the nine intersection points of two
cubics lie on a third cubic, so does the ninth.

Over $\mathbb R$ the picture shows the law; over $\mathbb F_p$ the same formulas apply to a cloud of points with no picture at all, and over $\mathbb C$ the
curve is a torus $\mathbb C/\Lambda$ and the group law is addition of complex numbers mod a lattice.

## 3. Definition

**Definition 1 (elliptic curve).** An elliptic curve over $K$ is $E: y^2 = x^3 + ax + b$ with $a, b \in K$ and $\Delta = -16(4a^3 + 27b^2) \ne 0$, together with a point $O$ at infinity. For a field
$L \supseteq K$, $E(L) = \{(x, y) \in L^2 : y^2 = x^3 + ax + b\}\cup\{O\}$.

**Definition 2 (group law).** $O$ is the identity and $-(x, y) = (x, -y)$. For $P = (x_1, y_1)$, $Q = (x_2, y_2)$ with $Q \ne -P$: let $\lambda = \frac{y_2 - y_1}{x_2 - x_1}$ if $x_1 \ne x_2$, and
$\lambda = \frac{3x_1^2 + a}{2y_1}$ if $P = Q$. Then $P + Q = (x_3, y_3)$ with
$$x_3 = \lambda^2 - x_1 - x_2, \qquad y_3 = \lambda(x_1 - x_3) - y_1.$$
And $P + (-P) = O$.

**Definition 3 (torsion, rank).** $P$ has *order* $n$ if $nP = O$ and $n$ is minimal. $E(K)_{\mathrm{tors}}$ is the subgroup of points of finite order. If $E(\mathbb Q) \cong \mathbb Z^r\oplus E(\mathbb Q)_{\mathrm{tors}}$, $r$ is the *rank*.

**Definition 4 (trace of Frobenius).** For $E$ over $\mathbb F_p$, $a_p = p + 1 - \#E(\mathbb F_p)$.

## 4. Worked examples

### (a) Doubling on Bachet's curve

$y^2 = x^3 - 2$ contains $P = (3, 5)$. The tangent has $\lambda = \frac{3\cdot9}{2\cdot5} = \frac{27}{10}$, so $x(2P) = \frac{729}{100} - 6 = \frac{129}{100}$ and $y(2P) = \frac{27}{10}(3 - \frac{129}{100}) - 5 = -\frac{383}{1000}$.
Bachet found this in 1621. The denominators grow quadratically in the number of digits ($x(3P)$ already has a 5-digit denominator), and $P$ has infinite order.

### (b) Torsion on $y^2 = x^3 + 1$

$T = (2, 3)$: $\lambda = \frac{12}{6} = 2$, $2T = (4 - 4, 2(2 - 0) - 3) = (0, 1)$. Then $3T = T + 2T$: $\lambda = \frac{1 - 3}{0 - 2} = 1$, $x = 1 - 2 - 0 = -1$, $y = 1\cdot(2 + 1) - 3 = 0$: $3T = (-1, 0)$,
a point of order 2. So $T$ has order 6, and its multiples are $(2, 3), (0, 1), (-1, 0), (0, -1), (2, -3), O$. These are all the rational points: $E(\mathbb Q) \cong \mathbb Z/6$, rank 0.

### (c) $y^2 = x^3 + 17$

$P_1 = (-2, 3)$ and $P_2 = (-1, 4)$ generate $E(\mathbb Q) \cong \mathbb Z^2$. For instance $P_1 + P_2$: $\lambda = 1$, $x = 1 + 2 + 1 = 4$, $y = (-2 - 4) - 3 = -9$, giving $(4, -9)$, so $(4, 9)$ is
$-(P_1 + P_2)$. The combinations $mP_1 + nP_2$ with $|m|, |n| \le 4$ produce all eight integral points with $y > 0$: $x = -2, -1, 2, 4, 8, 43, 52, 5234$ (Nagell proved there are no others).
Note $5234^3 + 17 = 378661^2$.

### (d) Counting points over $\mathbb F_5$

$y^2 = x^3 + x + 1$ ($\Delta = -16\cdot31 \not\equiv 0 \pmod 5$). The squares mod 5 are $0, 1, 4$. For $x = 0, 1, 2, 3, 4$, $x^3 + x + 1 \equiv 1, 3, 1, 1, 4$: squares except at $x = 1$. Each nonzero square
gives two points: $8$ affine points, plus $O$, so $N = 9$, within Hasse's bound $|9 - 6| \le 2\sqrt5 \approx 4.47$. The point $(0, 1)$ has order 9, so $E(\mathbb F_5) \cong \mathbb Z/9$.

### (e) Congruent numbers

$n$ is *congruent* if it is the area of a right triangle with rational sides. If $a^2 + b^2 = c^2$ and $ab/2 = n$, then $x = \frac{n(a + c)}b$, $y = \frac{2n^2(a + c)}{b^2}$ is a point on $y^2 = x^3 - n^2x$ (for $3, 4, 5$: $(12, 36)$). Conversely a point with $y \ne 0$ gives the triangle $\left|\frac{x^2 - n^2}y\right|, \left|\frac{2nx}y\right|, \left|\frac{x^2 + n^2}y\right|$. For $n = 6$, $(-3, 9)$ gives $(3, 4, 5)$; for $n = 5$, $(-4, 6)$ gives $(\frac32, \frac{20}3, \frac{41}6)$.
The points with $y = 0$ are the torsion $(0, 0), (\pm n, 0)$, so $n$ is congruent exactly when the rank is positive. Tunnell's theorem (1983) decides this, assuming Birch–Swinnerton-Dyer.

## 5. Faded example

Compute $2P_2$ for $P_2 = (-1, 4)$ on $y^2 = x^3 + 17$.

1. Tangent slope: $\lambda = \frac{3x_1^2 + a}{2y_1} = \frac{3}{8}$.
2. $x_3 = \lambda^2 - 2x_1 = \frac9{64} + 2 = \frac{137}{64}$.
3. $y_3 = \lambda(x_1 - x_3) - y_1 = \frac38(-1 - \frac{137}{64}) - 4 = -\frac{603}{512} - \frac{2048}{512} = -\frac{2651}{512}$. Check: $(\frac{137}{64})^3 + 17 = \frac{7027801}{262144} = (\frac{2651}{512})^2$.

Now you: compute $P_1 + P_2$ for $P_1 = (-2, 3)$. *(Answer: $\lambda = \frac{4 - 3}{-1 + 2} = 1$, $x_3 = 1 + 2 + 1 = 4$, $y_3 = 1\cdot(-2 - 4) - 3 = -9$: $(4, -9)$.)*

## 6. Quick checks

1. What are the points of order 2 on $y^2 = (x - e_1)(x - e_2)(x - e_3)$? *($(e_i, 0)$: the tangent there is vertical. Over a field containing all three roots, $E[2] \cong (\mathbb Z/2)^2$.)*
2. Why is $\lambda$ finite in the doubling formula? *(If $y_1 = 0$ the point has order 2 and $2P = O$; otherwise $2y_1 \ne 0$.)*
3. How many points does $y^2 = x^3 - x$ have over $\mathbb F_7$? *($7 \equiv 3 \pmod 4$, so exactly $p + 1 = 8$.)*
4. Why does cryptography use curves whose group order has a large prime factor? *(Pohlig–Hellman reduces the discrete log to its prime-order pieces; a group of smooth order is easy.)*

## 7. Theory

**Theorem 1 (the addition formulas).** If $P \ne -Q$ are on $E$, the line through them (the tangent if $P = Q$) meets $E$ in exactly one further point $R$, counted with multiplicity, and $P + Q = -R$ is given by Definition 2.

*Proof.* Substitute $y = \lambda x + \nu$ into $y^2 = x^3 + ax + b$: $x^3 - \lambda^2x^2 + (a - 2\lambda\nu)x + (b - \nu^2) = 0$. This cubic has roots $x_1, x_2$ (a double root $x_1$ for the tangent, which is what the
derivative formula $2yy' = 3x^2 + a$ ensures), so its third root is $x_3 = \lambda^2 - x_1 - x_2$, from the sum of the roots. Then $R = (x_3, \lambda x_3 + \nu)$ and $-R = (x_3, -\lambda x_3 - \nu)$, and $-\lambda x_3 - \nu = \lambda(x_1 - x_3) - y_1$. $\square$

**Theorem 2 (group).** $E(K)$ with this law is an abelian group.

*Proof (outline).* Identity, inverses and commutativity are immediate from the formulas. Associativity can be checked by brute-force algebra on the formulas (a computer algebra system does it in
seconds), or geometrically: for $P, Q, R$ the six lines defining $(P + Q) + R$ and $P + (Q + R)$ form two cubics (products of three lines) meeting $E$ in nine points, eight of which are common. The
Cayley–Bacharach theorem says the ninth points agree, which is the identity $(P + Q) + R = P + (Q + R)$. Alternatively, over $\mathbb C$ the Weierstrass $\wp$-function identifies $E(\mathbb C)$ with $\mathbb C/\Lambda$
and the law with addition, which is associative; the formulas being polynomial identities, they then hold over every field. The simulation checks 216 triples on $y^2 = x^3 + 17$. $\square$

**Theorem 3 (Nagell–Lutz; stated).** If $a, b \in \mathbb Z$ and $P = (x, y) \in E(\mathbb Q)$ has finite order, then $x, y \in \mathbb Z$, and either $y = 0$ or $y^2$ divides $4a^3 + 27b^2$.

*Idea.* Show by a $p$-adic estimate that a point whose coordinates have $p$ in the denominator generates an infinite subgroup (the points with $p^k$ in the denominator form a chain of subgroups
isomorphic to $p^k\mathbb Z_p$). For the divisibility: $2P$ is also torsion, hence integral, so $x(2P) = \lambda^2 - 2x$ forces the rational $\lambda = \frac{f'(x)}{2y}$ to be an integer, and $y \mid f'(x)$, where $f = x^3 + ax + b$. With $y^2 = f(x)$ and the polynomial identity $(3x^2 + 4a)f'(x)^2 - 27f(x)(x^3 + ax - b) = 4a^3 + 27b^2$, $y^2$ divides the right side. (Silverman–Tate, ch. 2.)

**Theorem 4 (Mordell; outline).** $E(\mathbb Q)$ is finitely generated.

*Outline.* (1) *Heights.* Let $h(P) = \log\max(|m|, |n|)$ for $x(P) = m/n$ in lowest terms. There are finitely many points of bounded height; $h(2P) \ge 4h(P) - c$ and $h(P + Q_0) \le 2h(P) + c'$ for fixed $Q_0$.
(2) *Weak Mordell.* $E(\mathbb Q)/2E(\mathbb Q)$ is finite: when $E$ has a rational point of order 2, the map $(x, y) \mapsto x \bmod (\mathbb Q^\times)^2$ (after moving the 2-torsion point to $x = 0$) is a homomorphism to
$\mathbb Q^\times/(\mathbb Q^\times)^2$ whose image lies in the finite set of classes of divisors of $b$. (3) *Descent.* Let $Q_1, \ldots, Q_s$ represent $E(\mathbb Q)/2E(\mathbb Q)$. Any $P$ can be written $P = Q_{i_1} + 2P_1$,
$P_1 = Q_{i_2} + 2P_2$, …, and the height inequalities force $h(P_k)$ below a bound after finitely many steps. So $E(\mathbb Q)$ is generated by the $Q_i$ and the finitely many points of small height. $\square$

**Theorem 5 (counting over $\mathbb F_p$).** $\#E(\mathbb F_p) = p + 1 + \sum_{x\in\mathbb F_p}\left(\frac{x^3 + ax + b}p\right)$, where $\left(\frac\cdot p\right)$ is the Legendre symbol. So $a_p = -\sum_x\left(\frac{x^3 + ax + b}p\right)$.

*Proof.* For each $x$, the number of $y$ with $y^2 = c$ is $1 + \left(\frac cp\right)$ (2 if $c$ is a nonzero square, 1 if $c = 0$, 0 otherwise). Sum over $x$ and add $O$. $\square$

**Corollary 6 (supersingular curve).** If $p \equiv 3 \pmod 4$, $y^2 = x^3 - x$ has exactly $p + 1$ points over $\mathbb F_p$.

*Proof.* $f(x) = x^3 - x$ is odd, so $\left(\frac{f(-x)}p\right) = \left(\frac{-1}p\right)\left(\frac{f(x)}p\right) = -\left(\frac{f(x)}p\right)$, since $-1$ is not a square mod $p$. The terms for $x$ and $-x$ cancel ($x = 0$ gives 0), so the sum is 0. $\square$

**Theorem 7 (Hasse, 1933; outline).** $|a_p| \le 2\sqrt p$.

*Outline.* The Frobenius map $\phi(x, y) = (x^p, y^p)$ is an endomorphism of $E$ over $\overline{\mathbb F_p}$ whose fixed points are exactly $E(\mathbb F_p)$, so $\#E(\mathbb F_p) = \deg(1 - \phi)$, the number of points in the kernel of the
separable map $1 - \phi$. The degree is a positive definite quadratic form on the ring of endomorphisms, with $\deg\phi = p$; so $\deg(m - n\phi) = m^2 - a_pmn + pn^2 \ge 0$ for all integers $m, n$, and the
discriminant condition $a_p^2 - 4p \le 0$ is Hasse's bound. Equivalently, $\phi$ satisfies $\phi^2 - a_p\phi + p = 0$, whose roots are complex conjugates of absolute value $\sqrt p$: the Riemann hypothesis for $E$. $\square$

**Theorem 8 (structure over $\mathbb F_p$; stated).** $E(\mathbb F_p) \cong \mathbb Z/n_1\times\mathbb Z/n_2$ with $n_1 \mid n_2$ and $n_1 \mid p - 1$. For $y^2 = x^3 + 2x + 3$ over $\mathbb F_{97}$, $N = 100$ and there are three points of order 2,
so the group is $\mathbb Z/2\times\mathbb Z/50$.

### Cryptography

*Elliptic-curve Diffie–Hellman.* Public: a prime $p$, a curve $E$ over $\mathbb F_p$, a point $G$ of large prime order $n$. Alice publishes $aG$, Bob $bG$, both compute $abG$. *ECDSA* signs a hash $h$ with
secret $d$ (public $Q = dG$): pick random $k$, let $r = x(kG) \bmod n$ and $s = k^{-1}(h + rd) \bmod n$; verification checks $x(s^{-1}hG + s^{-1}rQ) = r$. Reusing $k$ leaks $d$, which is how the PlayStation 3 signing key
was recovered in 2010. Security rests on the *elliptic-curve discrete logarithm problem*: given $G$ and $kG$, find $k$. Generic algorithms (baby-step giant-step, Pollard's rho) need about $\sqrt n$
operations, and for well-chosen curves nothing better is known, unlike for $\mathbb F_p^\times$, where index calculus is subexponential. This is why a 256-bit curve matches a 3072-bit RSA modulus.
Bitcoin's secp256k1 is $y^2 = x^3 + 7$ over $p = 2^{256} - 2^{32} - 977$ with a generator of prime order $n \approx p$; the simulation checks $nG = O$. Curves are avoided if $n$ is smooth (Pohlig–Hellman),
if $n = p$ (anomalous curves, Smart's attack), or if $n$ divides $p^k - 1$ for small $k$ (the MOV attack moves the problem into $\mathbb F_{p^k}^\times$). More in
<Ref to="computing/security/public-key-crypto">public-key cryptography</Ref>.

### Fermat's last theorem

Suppose $a^p + b^p = c^p$ with $p \ge 5$ prime and $abc \ne 0$, coprime. Frey (1985) considered $E: y^2 = x(x - a^p)(x + b^p)$. Its discriminant is $16(a^pb^pc^p)^2$, and it is *semistable*. Serre conjectured and
Ribet proved (1986) that such a curve cannot be *modular*: there is no weight-2 modular form whose coefficients are the $a_\ell$ of $E$, because its mod-$p$ representation would come from a level-2
form, and there are none. Wiles (1995), with Taylor, proved that every semistable elliptic curve over $\mathbb Q$ is modular. So $E$ cannot exist. The full *modularity theorem* (Breuil, Conrad, Diamond,
Taylor, 2001) covers all curves over $\mathbb Q$: the counts $a_p = p + 1 - \#E(\mathbb F_p)$ are always the Fourier coefficients of a modular form.

### Going deeper: $L$-functions and BSD

Package the counts into $L(E, s) = \prod_p(1 - a_pp^{-s} + p^{1-2s})^{-1}$ (for good primes). Modularity makes it extend to all of $\mathbb C$. The *Birch–Swinnerton-Dyer conjecture* says the rank $r$ of $E(\mathbb Q)$
equals the order of vanishing of $L(E, s)$ at $s = 1$, with a formula for the leading coefficient involving the torsion, the regulator of heights, and the conjectural Tate–Shafarevich group. It is known
when the order of vanishing is 0 or 1 (Gross–Zagier, Kolyvagin). It is one of the Clay Millennium Problems. The field-theoretic background (division points, Galois representations on $E[n]$) connects to
<Ref to="math/algebra/fields-and-polynomials">Fields and field extensions</Ref> and Galois theory.

## 8. Pitfalls

- **Singular cubics are not elliptic curves.** $y^2 = x^3$ (cusp) and $y^2 = x^2(x + 1)$ (node) have $\Delta = 0$; their nonsingular points form the groups $(K, +)$ and $K^\times$ (or a twist), and the chord–tangent law fails at the singular point.
- **Don't forget $O$.** Point counts include the point at infinity; $\#E(\mathbb F_5) = 9$ in §4(d), not 8.
- **The reflection.** $P + Q$ is the reflection of the third intersection point, not the point itself; without the reflection the operation has no identity.
- **Characteristic 2 and 3.** The short form $y^2 = x^3 + ax + b$ needs $2, 3$ invertible; over $\mathbb F_{2^k}$ use the general Weierstrass form $y^2 + a_1xy + a_3y = x^3 + a_2x^2 + a_4x + a_6$.
- **Integer coordinates are not torsion.** $(3, 5)$ on $y^2 = x^3 - 2$ is integral but of infinite order; Nagell–Lutz goes only one way.
- **Rank is hard.** Mordell's proof is not an algorithm; descent usually works but is not proven to terminate without finiteness of the Tate–Shafarevich group.

## 9. Simulation

[`sims/elliptic.py`](sims/elliptic.py) implements the group law over $\mathbb Q$ (exact fractions) and over $\mathbb F_p$; checks associativity on 216 triples; finds the integral points of $y^2 = x^3 + 17$ from small
combinations of $(-2, 3)$ and $(-1, 4)$; doubles $(3, 5)$ on Bachet's curve; finds the order-6 torsion on $y^2 = x^3 + 1$; builds the congruent-number triangles for 5 and 6; checks Hasse's bound for
over a thousand curves; counts $y^2 = x^3 + 2x + 3$ over $\mathbb F_{97}$ and the orders of its points; runs a toy ECDH; checks $nG = O$ on secp256k1; computes the Frey discriminant; solves the
cannonball problem by chords; checks the $\mathbb F_5$ example, the supersingular count, and the character-sum formula.

## 12. Connections

- ← <Ref to="math/number-theory/modular-arithmetic">Modular arithmetic</Ref>: inverses mod $p$ and the Legendre symbol for point counts.
- ← <Ref to="math/algebra/groups">Groups</Ref>: abelian groups, orders, Lagrange; finitely generated abelian groups for Mordell.
- ↔ <Ref to="math/algebra/fields-and-polynomials">Fields and field extensions</Ref>: curves over $\mathbb Q$, $\mathbb F_p$ and their extensions; division fields.
- → <Ref to="computing/security/public-key-crypto">Public-key cryptography</Ref>: ECDH, ECDSA and EdDSA.
- → <a href="/math/number-theory/quadratic-reciprocity/">Quadratic reciprocity</a>: point counts are character sums of Legendre symbols.

### Further reading

- Silverman and Tate, *Rational Points on Elliptic Curves*: the undergraduate classic, with full proofs of Nagell–Lutz and Mordell (for curves with 2-torsion).
- Washington, *Elliptic Curves: Number Theory and Cryptography*: the group law, finite fields, cryptographic attacks, and an outline of Fermat.
- Ireland and Rosen, *A Classical Introduction to Modern Number Theory*, ch. 18–19: point counts and the zeta function.
