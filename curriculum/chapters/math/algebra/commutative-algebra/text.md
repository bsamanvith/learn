# Commutative algebra

The tour met Noetherian rings and Hilbert's basis theorem, localisation and local rings, the Nullstellensatz, and Gröbner bases.
This text proves the equivalent forms of the Noetherian condition and the basis theorem, constructs $S^{-1}R$ and proves the prime
correspondence and the local–global principle, proves Dickson's lemma, the division algorithm, existence of Gröbner bases, Buchberger's
criterion and the elimination theorem, and proves the weak Nullstellensatz over $\mathbb C$ and the strong one by the Rabinowitsch trick.

Notation: rings are commutative with $1$; $k$ is a field; $k[x] = k[x_1, \ldots, x_n]$; $x^\alpha = x_1^{\alpha_1}\cdots x_n^{\alpha_n}$ for $\alpha \in \mathbb N^n$. Ideals, quotients, prime and
maximal ideals are from <Ref to="math/algebra/rings-and-ideals">Rings, ideals and factorisation</Ref>; modules from <Ref to="math/algebra/modules">Modules</Ref>;
row reduction from <Ref to="math/linalg/systems-and-elimination">Systems and elimination</Ref>.

## 1. Hook: equations as ideals

A system $f_1 = \cdots = f_s = 0$ has consequences: anything of the form $a_1f_1 + \cdots + a_sf_s$ vanishes wherever the system does. Those
consequences form the ideal $I = (f_1, \ldots, f_s)$, and the solution set $V(I)$ depends only on $I$, not on the generators. So questions about
equations become questions about ideals. Is this polynomial a consequence of those? (Ideal membership.) Are there any solutions?
(Is $1 \in I$?) How many? (The dimension of $k[x]/I$.) What do the solutions look like near a point? (Localise.) Commutative algebra answers
these, and Gröbner bases make the answers computable.

## 2. Intuition: the dictionary and the algorithm

Two pictures run side by side. The **geometric** one: an ideal cuts out a shape $V(I)$, bigger ideals cut out smaller shapes, and functions
on the shape are $k[x]/I(V)$. The **algebraic** one: rings, ideals and modules, manipulated by exact rules. The Nullstellensatz says that over
$\mathbb C$ the two pictures carry the same information, once you remember that $f^2 = 0$ and $f = 0$ have the same zeros (radicals). Localisation is a
microscope: invert everything that does not vanish at a point, and only the local behaviour survives.

The computational picture is Gaussian elimination made nonlinear. For linear equations, row echelon form makes membership and solving
trivial. For polynomials, a monomial order says which term is "leading", division cancels leading terms, and a Gröbner basis is a
generating set in echelon form: every leading term in the ideal is a multiple of a leading term in the basis.

## 3. Definitions

**Definition 1 (Noetherian).** A ring $R$ is *Noetherian* if every ideal is finitely generated. An $R$-module $M$ is Noetherian if every submodule is
finitely generated.

**Definition 2 (localisation).** A subset $S \subseteq R$ is *multiplicative* if $1 \in S$ and $st \in S$ whenever $s, t \in S$. On $R\times S$ set $(r, s) \sim (r', s')$ if $t(rs' - r's) = 0$
for some $t \in S$. The classes $\frac rs$ form the ring $S^{-1}R$ with the usual fraction rules, and $r \mapsto \frac r1$ is a homomorphism. For a module, $S^{-1}M$ is
defined the same way. For a prime $\mathfrak p$, $R_{\mathfrak p} = (R\setminus\mathfrak p)^{-1}R$. A ring is *local* if it has exactly one maximal ideal.

**Definition 3 (varieties and ideals).** For $I \subseteq k[x]$, $V(I) = \{a \in k^n : f(a) = 0 \ \forall f \in I\}$, an *algebraic set*. For $X \subseteq k^n$, $I(X) = \{f : f(a) = 0 \ \forall a \in X\}$. The
*radical* of $I$ is $\sqrt I = \{f : f^m \in I \text{ for some } m \ge 1\}$; $I$ is *radical* if $\sqrt I = I$.

**Definition 4 (monomial order).** A total order $>$ on monomials (equivalently on $\mathbb N^n$) such that $\alpha > \beta \Rightarrow \alpha + \gamma > \beta + \gamma$, and which is a well-order.
*Lex*: $\alpha >_{\mathrm{lex}} \beta$ if the leftmost nonzero entry of $\alpha - \beta$ is positive. *Grlex*: compare total degree first, break ties by lex. For $f \ne 0$, $\mathrm{LM}(f)$, $\mathrm{LC}(f)$ and
$\mathrm{LT}(f) = \mathrm{LC}(f)\mathrm{LM}(f)$ are its largest monomial, its coefficient and their product. For an ideal, $\mathrm{LT}(I) = \{\mathrm{LT}(f) : f \in I\setminus0\}$.

**Definition 5 (Gröbner basis, S-polynomial).** A finite $G = \{g_1, \ldots, g_t\} \subseteq I$ is a *Gröbner basis* of $I$ if $(\mathrm{LT}(g_1), \ldots, \mathrm{LT}(g_t)) = (\mathrm{LT}(I))$. It is *reduced* if each
$g_i$ is monic and no term of $g_i$ is divisible by $\mathrm{LT}(g_j)$ for $j \ne i$. With $x^\gamma = \mathrm{lcm}(\mathrm{LM}(f), \mathrm{LM}(g))$, the *S-polynomial* is $S(f, g) = \frac{x^\gamma}{\mathrm{LT}(f)}f - \frac{x^\gamma}{\mathrm{LT}(g)}g$.

**Definition 6 (elimination ideal).** For $I \subseteq k[x_1, \ldots, x_n]$, the $l$-th elimination ideal is $I_l = I \cap k[x_{l+1}, \ldots, x_n]$.

## 4. Worked examples

### (a) A Gröbner basis by hand

$I = (f_1, f_2)$ with $f_1 = x^2 + y^2 - 4$ and $f_2 = xy - 1$, lex with $x > y$ (the scene's circle and hyperbola). $\mathrm{LT}(f_1) = x^2$, $\mathrm{LT}(f_2) = xy$, lcm $x^2y$:
$S(f_1, f_2) = yf_1 - xf_2 = y^3 - 4y + x$, whose leading term in lex is $x$ (any power of $x$ beats any power of $y$). No leading term divides $x$, so
add $f_3 = x + y^3 - 4y$. Next $S(f_2, f_3) = f_2 - yf_3 = -y^4 + 4y^2 - 1$; nothing divides $y^4$, so add $f_4 = y^4 - 4y^2 + 1$. Now $S(f_1, f_3) = f_1 - xf_3 = -xy^3 + 4xy + y^2 - 4$,
and division by $f_2$ (twice) gives $0$; the remaining pairs also reduce to $0$. Since $\mathrm{LT}(f_3) = x$ divides $x^2$ and $xy$, $f_1, f_2$ are redundant. The reduced basis is

$$G = \{x + y^3 - 4y,\ y^4 - 4y^2 + 1\}.$$

It is triangular: $y^2 = 2 \pm \sqrt3$ gives four real $y$, and $x = 4y - y^3$ for each. The monomials not divisible by $x$ or $y^4$ are $1, y, y^2, y^3$,
so $\dim_k k[x, y]/I = 4$: four points, as Bézout predicts for two conics.

### (b) Local rings

$\mathbb Z_{(p)} = \{\frac ab : p \nmid b\}$. A fraction $\frac ab$ in lowest terms is a unit iff $p \nmid a$, so the non-units are $p\mathbb Z_{(p)}$, which is an ideal: $\mathbb Z_{(p)}$ is local. Every
nonzero element is $p^ku$ with $u$ a unit, so every nonzero ideal is $p^k\mathbb Z_{(p)}$. Similarly $k[x]_{(x)}$, rational functions with denominator not divisible by $x$,
is local with maximal ideal $(x)$, and $k[x, y]_{(x, y)}$ is the ring of rational functions defined at the origin.

### (c) Non-Noetherian rings

$k[x_1, x_2, \ldots]$ has the strictly ascending chain $(x_1) \subsetneq (x_1, x_2) \subsetneq \cdots$. The ring of continuous functions $C([0, 1])$ has the chain
$I_m = \{f : f = 0 \text{ on } [0, \frac1m]\}$, ascending and never stabilising. And the subring $k[x, xy, xy^2, \ldots] \subseteq k[x, y]$ is not Noetherian: the ideal generated by
all $xy^i$ needs infinitely many generators, although $k[x, y]$ is Noetherian.

### (d) Elimination: the twisted cubic

The curve $(t, t^2, t^3)$ is the image of $V(x - t, y - t^2, z - t^3) \subseteq k^4$ under projection away from $t$. In a lex Gröbner basis with $t > x > y > z$, the elements
free of $t$ generate $I_1$ (Theorem 10), and dividing by them shows that $I_1$ contains $y - x^2$, $z - xy$, $xz - y^2$ and $y^3 - z^2$. The first two already cut out the curve, since $z - x^3 = (z - xy) + x(y - x^2)$:
the twisted cubic is $\{y = x^2,\ z = x^3\}$. This is *implicitisation*: from a parametrisation to equations.

## 5. Faded example

Find a grlex Gröbner basis of $I = (x^3 - 2xy,\ x^2y - 2y^2 + x)$ (Cox–Little–O'Shea §2.7), with $x > y$.

1. $\mathrm{LT}(f_1) = x^3$, $\mathrm{LT}(f_2) = x^2y$. $S(f_1, f_2) = yf_1 - xf_2 = -2xy^2 - (-2xy^2 + x^2) = -x^2$. No leading term divides $x^2$: add $f_3 = x^2$.
2. $S(f_1, f_3) = f_1 - xf_3 = -2xy$: add $f_4 = xy$. $S(f_2, f_3) = f_2 - yf_3 = -2y^2 + x$, with grlex leading term $y^2$: add $f_5 = y^2 - \frac12x$.
3. Check the new pairs: $S(f_3, f_4) = yx^2 - x\cdot xy = 0$; $S(f_3, f_5) = y^2f_3 - x^2f_5 = \frac12x^3 \to 0$ by $f_3$; $S(f_4, f_5) = yf_4 - xf_5 = \frac12x^2 \to 0$. And $f_1 \to 0$, $f_2 \to 0$ by $f_3, f_4, f_5$, so they
   are redundant.
4. Reduced basis: $\{x^2,\ xy,\ y^2 - \frac12x\}$.

Now you: is $xy^2 - x \in I$? *(Divide: $xy^2$ is divisible by $\mathrm{LT}(f_4) = xy$, leaving $-x$, which no leading term divides. The remainder $-x \ne 0$, and by
Theorem 7 the remainder is unique, so $xy^2 - x \notin I$. The quotient $k[x, y]/I$ has basis $1, x, y$: the only point is the origin, with multiplicity 3.)*

## 6. Quick checks

1. Is every PID Noetherian? *(Yes: every ideal is generated by one element.)*
2. In $S^{-1}R$, what happens if $0 \in S$? *(Every $\frac rs = \frac01$ since $0\cdot(r\cdot1 - 0\cdot s) = 0$: the zero ring.)*
3. Is $x^2 > xy$ in lex? In grlex? *(Lex: yes, compare $x$-exponents $2 > 1$. Grlex: same degree, ties broken by lex, so yes.)*
4. What is $V(xy)$ in $\mathbb C^2$, and $I(V(xy))$? *(The two axes; $(xy)$, which is already radical.)*

## 7. Theory

### Noetherian rings

**Theorem 1.** For a ring $R$ the following are equivalent: (i) every ideal is finitely generated; (ii) every ascending chain of ideals
$I_1 \subseteq I_2 \subseteq \cdots$ is eventually constant (ACC); (iii) every nonempty set of ideals has a maximal element.

*Proof.* (i)⇒(ii): $J = \bigcup I_m$ is an ideal (the chain is nested), so $J = (a_1, \ldots, a_r)$; each $a_i$ lies in some $I_{m_i}$, and for $m \ge \max m_i$, $J \subseteq I_m \subseteq J$.
(ii)⇒(iii): if a nonempty family had no maximal element, choose $I_1$ in it and, repeatedly, $I_{m+1} \supsetneq I_m$ in it (dependent choice), contradicting ACC.
(iii)⇒(i): given $I$, the family of finitely generated ideals contained in $I$ is nonempty (it contains $(0)$), so has a maximal element $J$. If $a \in I\setminus J$
then $J + (a) \subseteq I$ is finitely generated and strictly larger. So $J = I$. $\square$

**Proposition 2.** If $R$ is Noetherian, so are $R/I$ and $S^{-1}R$.

*Proof.* Ideals of $R/I$ are $J/I$ for ideals $J \supseteq I$; generators of $J$ give generators of $J/I$. For $S^{-1}R$: every ideal $\mathfrak a$ of $S^{-1}R$ is $S^{-1}(\mathfrak a^c)$ where
$\mathfrak a^c = \{r : \frac r1 \in \mathfrak a\}$ (if $\frac rs \in \mathfrak a$ then $\frac r1 = s\cdot\frac rs \in \mathfrak a$), and generators of $\mathfrak a^c$ generate $\mathfrak a$. $\square$

**Theorem 3 (Hilbert's basis theorem).** If $R$ is Noetherian, then $R[x]$ is Noetherian. Hence $k[x_1, \ldots, x_n]$, $\mathbb Z[x_1, \ldots, x_n]$, and every finitely generated
algebra over a field or over $\mathbb Z$, are Noetherian.

*Proof.* Let $I \subseteq R[x]$ be an ideal. For $d \ge 0$, let $L_d = \{0\} \cup \{\text{leading coefficients of elements of } I \text{ of degree } d\}$. Each $L_d$ is an ideal of $R$ (sums and
$R$-multiples of degree-$d$ elements of $I$ are in $I$; if leading terms cancel, the coefficient is $0$), and $L_d \subseteq L_{d+1}$ (multiply by $x$). By ACC, $L_d = L_N$ for $d \ge N$.
For each $d \le N$, $L_d$ is finitely generated; choose $f_{d, 1}, \ldots, f_{d, r_d} \in I$ of degree $d$ whose leading coefficients generate $L_d$. Let $J$ be the ideal generated by
all these finitely many $f_{d, j}$; $J \subseteq I$. Suppose $f \in I\setminus J$ has the least possible degree $e$, leading coefficient $c \in L_e$. If $e \le N$, write $c = \sum a_jc_{e, j}$
and set $g = f - \sum a_jf_{e, j}$; if $e > N$, write $c = \sum a_jc_{N, j}$ and set $g = f - \sum a_jx^{e - N}f_{N, j}$. Either way $g \in I\setminus J$ has degree $< e$, contradicting minimality.
So $I = J$. The last sentence follows by induction on $n$ and Proposition 2. $\square$

### Localisation

**Proposition 4.** $\sim$ in Definition 2 is an equivalence relation and $S^{-1}R$ is a ring. The map $\iota: R \to S^{-1}R$ sends $S$ to units, and it is universal: any
homomorphism $\phi: R \to A$ sending $S$ to units factors uniquely as $\phi = \psi\iota$, $\psi(\frac rs) = \phi(r)\phi(s)^{-1}$. $\ker\iota = \{r : tr = 0 \text{ for some } t \in S\}$.

*Proof.* Transitivity is where $t$ is needed: if $t(rs' - r's) = 0$ and $t'(r's'' - r''s') = 0$, multiply the first by $t's''$ and the second by $ts$ and add:
$tt's'(rs'' - r''s) = 0$, and $tt's' \in S$. The operations $\frac rs + \frac{r'}{s'} = \frac{rs' + r's}{ss'}$, $\frac rs\cdot\frac{r'}{s'} = \frac{rr'}{ss'}$ are well defined by similar computations. For the
universal property, $\psi$ is forced by $\psi(\frac r1) = \phi(r)$ and $\psi(\frac s1)\psi(\frac1s) = 1$, and it is well defined because $t(rs' - r's) = 0$ implies $\phi(t)(\phi(r)\phi(s') - \phi(r')\phi(s)) = 0$ with
$\phi(t)$ a unit. The kernel: $\frac r1 = \frac01$ iff $tr = 0$ for some $t \in S$. $\square$

**Theorem 5 (primes of $S^{-1}R$).** $\mathfrak p \mapsto S^{-1}\mathfrak p$ and $\mathfrak P \mapsto \iota^{-1}(\mathfrak P)$ are inverse, inclusion-preserving bijections between the primes of $R$ disjoint from $S$ and
the primes of $S^{-1}R$. In particular $R_{\mathfrak p}$ is local with maximal ideal $\mathfrak pR_{\mathfrak p}$, and $R_{\mathfrak p}/\mathfrak pR_{\mathfrak p} \cong \operatorname{Frac}(R/\mathfrak p)$.

*Proof.* Contractions of primes are prime, and $\iota^{-1}(\mathfrak P)$ misses $S$ since $\mathfrak P$ contains no units. If $\mathfrak p \cap S = \emptyset$, $S^{-1}\mathfrak p$ is proper and prime: if $\frac ab\cdot\frac{a'}{b'} \in S^{-1}\mathfrak p$, then
$\frac{aa'}{bb'} = \frac pu$ with $p \in \mathfrak p$, $u \in S$, so $t(aa'u - pbb') = 0$ for some $t \in S$, so $aa'(tu) \in \mathfrak p$ and $tu \notin \mathfrak p$, so $a$ or $a' \in \mathfrak p$. The same argument shows
$\iota^{-1}(S^{-1}\mathfrak p) = \mathfrak p$, and $S^{-1}\iota^{-1}(\mathfrak P) = \mathfrak P$ by the computation in Proposition 2. For $S = R\setminus\mathfrak p$, the primes of $R_{\mathfrak p}$ correspond to primes contained in $\mathfrak p$, so
$\mathfrak pR_{\mathfrak p}$ is the largest, hence the unique maximal ideal; directly, $\frac ab$ with $a \notin \mathfrak p$ has inverse $\frac ba$. $\square$

**Theorem 6 (local–global).** For an $R$-module $M$, the following are equivalent: $M = 0$; $M_{\mathfrak p} = 0$ for all primes $\mathfrak p$; $M_{\mathfrak m} = 0$ for all maximal $\mathfrak m$. Moreover
$S^{-1}$ is exact: if $M' \to M \to M''$ is exact, so is $S^{-1}M' \to S^{-1}M \to S^{-1}M''$.

*Proof.* Suppose $x \in M$, $x \ne 0$. Its annihilator $\mathrm{Ann}(x)$ is a proper ideal ($1\cdot x \ne 0$), so lies in a maximal ideal $\mathfrak m$. If $\frac x1 = 0$ in $M_{\mathfrak m}$, then $tx = 0$ for some
$t \notin \mathfrak m$, but $t \in \mathrm{Ann}(x) \subseteq \mathfrak m$. So $M_{\mathfrak m} \ne 0$. Exactness: if $\frac ms \mapsto 0$ in $S^{-1}M''$, then $tg(m) = 0$ for some $t \in S$, so $g(tm) = 0$, $tm = f(m')$, and
$\frac ms = f\left(\frac{m'}{ts}\right)$. $\square$

Applied to kernels and cokernels: a module map is injective (surjective) iff it is at every maximal ideal. Localisation also preserves
finite sums, intersections and quotients of ideals, by exactness.

### Gröbner bases

**Lemma (Dickson).** Every monomial ideal $(x^\alpha : \alpha \in A)$, $A \subseteq \mathbb N^n$, is generated by finitely many of the $x^\alpha$. Equivalently, every subset of $\mathbb N^n$ has finitely many
minimal elements for the coordinatewise order, and every element is above one of them.

*Proof.* Induction on $n$; $n = 1$ is the least element. For $n > 1$, write $\alpha = (\alpha', j)$ with $j$ the last exponent. Let $A' = \{\alpha' : (\alpha', j) \in A \text{ for some } j\}$; by induction
finitely many $\alpha'_1, \ldots, \alpha'_r$ generate it, coming from $(\alpha'_i, j_i) \in A$. Let $m = \max j_i$. For each $j < m$, the slice $A'_j = \{\alpha' : (\alpha', j) \in A\}$ is generated by finitely
many elements, by induction. The finite set $\{(\alpha'_i, j_i)\} \cup \{(\beta, j) : j < m, \beta \text{ a generator of } A'_j\}$ generates: for $(\alpha', j) \in A$ with $j \ge m$, some $\alpha'_i \le \alpha'$ and $j_i \le m \le j$;
for $j < m$, use the slice. $\square$

Dickson's lemma also shows that the well-order condition in Definition 4 is automatic once $1$ is the smallest monomial. Then the order refines
divisibility ($x^{\alpha + \gamma} \ge x^\alpha$), and in a strictly decreasing sequence the terms' minimal elements under divisibility all occur by some index $N$; the
next term is divisible by one of them, so it is larger than that earlier term, a contradiction.

**Theorem 7 (division algorithm).** Fix a monomial order and $g_1, \ldots, g_t \ne 0$. Every $f$ can be written $f = q_1g_1 + \cdots + q_tg_t + r$, where no term of $r$ is divisible by any
$\mathrm{LT}(g_i)$, and $\mathrm{LM}(q_ig_i) \le \mathrm{LM}(f)$. If $G$ is a Gröbner basis of $I$, then $r$ is unique, and $f \in I \iff r = 0$.

*Proof.* Run: while $p \ne 0$, if some $\mathrm{LT}(g_i)$ divides $\mathrm{LT}(p)$, take the first such $i$, add $\frac{\mathrm{LT}(p)}{\mathrm{LT}(g_i)}$ to $q_i$ and subtract it times $g_i$ from $p$; otherwise move $\mathrm{LT}(p)$ to $r$.
Each step strictly lowers $\mathrm{LM}(p)$, and a monomial order is a well-order, so it stops; the invariant $f = \sum q_ig_i + p + r$ gives the identity. Uniqueness for a
Gröbner basis: if $r, r'$ are two remainders, $r - r' \in I$; if nonzero, $\mathrm{LT}(r - r') \in (\mathrm{LT}(I)) = (\mathrm{LT}(g_i))$ is divisible by some $\mathrm{LT}(g_i)$ (a monomial lies in a monomial ideal iff
one generator divides it), but it is a term of $r$ or $r'$. Membership: $f \in I \iff r = f - \sum q_ig_i \in I \iff r = 0$, by the same argument. $\square$

**Theorem 8 (existence; Hilbert again).** Every ideal $I \ne 0$ of $k[x]$ has a Gröbner basis, and any Gröbner basis generates $I$.

*Proof.* By Dickson, $(\mathrm{LT}(I))$ is generated by finitely many $\mathrm{LM}(g_1), \ldots, \mathrm{LM}(g_t)$ with $g_i \in I$. For $f \in I$, divide by the $g_i$: the remainder $r \in I$ has no term divisible by
any $\mathrm{LT}(g_i)$, so $r = 0$ by the uniqueness argument; hence $f \in (g_1, \ldots, g_t)$. $\square$

This is a second proof that $k[x]$ is Noetherian. The reduced Gröbner basis of $I$ for a given order is unique, so it is a canonical
form: two ideals are equal iff their reduced bases are.

**Theorem 9 (Buchberger's criterion).** $G = \{g_1, \ldots, g_t\}$ is a Gröbner basis of $I = (G)$ iff for all $i < j$ the remainder of $S(g_i, g_j)$ on division by $G$ is $0$.

*Proof sketch.* Necessity is Theorem 7. Sufficiency: take $f = \sum h_ig_i \in I$; among all such expressions choose one minimising $\delta = \max_i \mathrm{LM}(h_ig_i)$ (well-order). If
$\mathrm{LM}(f) = \delta$, then $\mathrm{LT}(f)$ is divisible by some $\mathrm{LT}(g_i)$, as needed. Otherwise the leading terms of the $h_ig_i$ with $\mathrm{LM}(h_ig_i) = \delta$ cancel. A sum of terms
$c_ix^{\alpha_i}g_i$ with equal leading monomial $\delta$ and $\sum c_i\mathrm{LC}(g_i) = 0$ is a combination of $x^{\delta - \gamma_{ij}}S(g_i, g_j)$ (a telescoping identity, CLO §2.6 Lemma 5). Each
$S(g_i, g_j)$ reduces to $0$, so $S(g_i, g_j) = \sum_l a_lg_l$ with $\mathrm{LM}(a_lg_l) \le \mathrm{LM}(S(g_i, g_j)) < \gamma_{ij}$. Substituting gives an expression for $f$ with smaller $\delta$, a contradiction. $\square$

**Buchberger's algorithm** starts from $G = F$ and, for each pair, adds the remainder of $S(g_i, g_j)$ if nonzero. Each addition strictly enlarges
$(\mathrm{LT}(G))$ (the remainder's leading term is divisible by no $\mathrm{LT}(g_i)$), so by ACC it stops, and then Theorem 9 applies. If $\mathrm{LM}(f)$ and $\mathrm{LM}(g)$ are coprime,
$S(f, g)$ always reduces to $0$ (Buchberger's first criterion), so such pairs can be skipped.

**Theorem 10 (elimination).** Let $G$ be a Gröbner basis of $I$ for lex with $x_1 > \cdots > x_n$. Then $G_l = G \cap k[x_{l+1}, \ldots, x_n]$ is a Gröbner basis of $I_l$.

*Proof.* $G_l \subseteq I_l$. Let $f \in I_l$, $f \ne 0$. Some $\mathrm{LT}(g)$, $g \in G$, divides $\mathrm{LT}(f)$, which involves only $x_{l+1}, \ldots, x_n$; so $\mathrm{LT}(g)$ does too. In lex, every monomial
involving one of $x_1, \ldots, x_l$ is larger than every monomial that does not; since $\mathrm{LT}(g)$ is the largest term of $g$, no term of $g$ involves $x_1, \ldots, x_l$, so $g \in G_l$.
Hence $(\mathrm{LT}(I_l)) = (\mathrm{LT}(G_l))$. $\square$

So a lex Gröbner basis of a system with finitely many solutions contains a polynomial in $x_n$ alone, then polynomials in $x_{n-1}, x_n$, and
so on: solve the last one, and back-substitute. Over an algebraically closed field, every partial solution extends when the relevant
leading coefficient does not vanish there (the extension theorem).

### The Nullstellensatz

**Theorem 11 (weak Nullstellensatz).** Let $k$ be algebraically closed. Every maximal ideal of $k[x_1, \ldots, x_n]$ has the form $\mathfrak m_a = (x_1 - a_1, \ldots, x_n - a_n)$. Consequently, if $I \ne (1)$
then $V(I) \ne \emptyset$.

*Proof for $k = \mathbb C$.* First, $\mathfrak m_a$ is maximal: it is the kernel of the surjection $f \mapsto f(a)$ onto the field $\mathbb C$. Now let $\mathfrak m$ be maximal and $K = \mathbb C[x]/\mathfrak m$, a field
containing $\mathbb C$. The images of the countably many monomials span $K$, so $\dim_{\mathbb C}K$ is countable. Suppose $t \in K\setminus\mathbb C$. If $t$ were algebraic over $\mathbb C$, its minimal
polynomial would split into linear factors over the algebraically closed $\mathbb C$ and one of them would vanish at $t$ in the field $K$, giving $t \in \mathbb C$. So $t$ is
transcendental, $\mathbb C(t) \subseteq K$, and the uncountably many elements $\frac1{t - c}$, $c \in \mathbb C$, are linearly independent (clearing denominators in a relation
$\sum_i\frac{\lambda_i}{t - c_i} = 0$ and evaluating at $t = c_j$ gives $\lambda_j = 0$). That contradicts countable dimension. So $K = \mathbb C$; let $a_i \in \mathbb C$ be the image of $x_i$. Then $x_i - a_i \in \mathfrak m$, so
$\mathfrak m_a \subseteq \mathfrak m$, and equality holds because $\mathfrak m_a$ is maximal. Finally, if $I \ne (1)$, then $I \subseteq \mathfrak m$ for some maximal $\mathfrak m = \mathfrak m_a$ (Zorn, or ACC), and every $f \in I$ has $f(a) = 0$. $\square$

For a general algebraically closed $k$ the same conclusion follows from **Zariski's lemma**: a finitely generated $k$-algebra that is a field is a
finite extension of $k$ (Atiyah–Macdonald Prop. 7.9). Then $K$ is algebraic over $k$, hence equal to $k$.

**Theorem 12 (strong Nullstellensatz).** If $k$ is algebraically closed, $I(V(I)) = \sqrt I$ for every ideal $I \subseteq k[x_1, \ldots, x_n]$.

*Proof (Rabinowitsch).* $\supseteq$: if $f^m \in I$ then $f^m$, hence $f$, vanishes on $V(I)$. $\subseteq$: let $f$ vanish on $V(I)$; by Hilbert, $I = (f_1, \ldots, f_s)$. In $k[x_1, \ldots, x_n, t]$,
the ideal $J = (f_1, \ldots, f_s, 1 - tf)$ has no zeros: at a common zero of the $f_i$, $f = 0$, so $1 - tf = 1$. By Theorem 11, $1 \in J$:
$$1 = \sum_i a_i(x, t)f_i(x) + b(x, t)(1 - tf(x)).$$
This is an identity of polynomials, so it survives substituting $t = 1/f$ in the field $k(x)$ (assume $f \ne 0$): $1 = \sum_i a_i(x, 1/f)f_i$. Multiplying by $f^N$, with $N$ the largest
power of $t$ that occurs, clears denominators: $f^N = \sum_i\tilde a_i(x)f_i \in I$. $\square$

**Corollary 13 (the dictionary).** For $k$ algebraically closed, $V$ and $I$ are mutually inverse, inclusion-reversing bijections

$$\{\text{radical ideals of } k[x]\} \leftrightarrow \{\text{algebraic subsets of } k^n\},$$

under which prime ideals correspond to irreducible sets and maximal ideals to points. $V(I) = \emptyset \iff 1 \in I$; and if $V(I)$ is finite, then $\dim_kk[x]/I < \infty$,
with $\dim_kk[x]/\sqrt I = \#V(I)$.

*Proof.* $I(V(J)) = \sqrt J = J$ for radical $J$, and $V(I(X)) = X$ for an algebraic set $X = V(J)$: $X \subseteq V(I(X))$ always, and $I(X) \supseteq J$ gives $V(I(X)) \subseteq V(J) = X$. Primes ↔ irreducibles: $X = X_1 \cup X_2$
properly iff there are $f_i \in I(X_i)\setminus I(X)$, and $f_1f_2 \in I(X)$. For finite $V(I) = \{p_1, \ldots, p_m\}$: $\sqrt I = I(\{p_1, \ldots, p_m\}) = \bigcap\mathfrak m_{p_j}$, and the Chinese remainder theorem gives
$k[x]/\sqrt I \cong k^m$. Also each coordinate $x_i$ takes finitely many values on $V$, so $\prod_j(x_i - p_{j,i})$ lies in $\sqrt I$, a power lies in $I$, and $k[x]/I$ is spanned
by finitely many monomials. $\square$

In Gröbner terms: $\dim_kk[x]/I$ is the number of *standard monomials*, those divisible by no $\mathrm{LT}(g)$, $g \in G$, because by Theorem 7 the remainders are
exactly the linear combinations of standard monomials. That is how the scenes count points. For non-radical $I$ the excess
$\dim k[x]/I - \dim k[x]/\sqrt I$ counts multiplicity: tangency, as in the scene's parabola and tangent line.

## 8. Pitfalls

- **The Nullstellensatz needs an algebraically closed field.** Over $\mathbb R$, $(x^2 + 1)$ has no zeros, and $(x^2 + y^2)$ is prime with $V = \{0\}$, so $I(V) = (x, y) \ne \sqrt{(x^2 + y^2)}$.
- **Division remainders depend on the order of the divisors** unless they form a Gröbner basis. Dividing $x^2y + xy^2 + y^2$ by $(xy - 1, y^2 - 1)$ in lex gives $x + y + 1$; by $(y^2 - 1, xy - 1)$ it gives $2x + 1$.
- **Gröbner bases depend on the order.** Lex eliminates but can produce huge bases; grevlex is usually far faster. Change order with FGLM rather than recomputing.
- **Subrings of Noetherian rings need not be Noetherian**, though quotients and localisations are.
- **Localisation can lose information.** It kills every element annihilated by something in $S$: $S^{-1}(\mathbb Z/6)$ with $S = \{1, 2, 4\}$ is $\mathbb Z/3$, and inverting $0$ gives the zero ring.
- **$\dim k[x]/I$ counts with multiplicity.** $(x^2, y)$ has one point and quotient dimension 2. Count points with $\sqrt I$.

## 9. Simulation

[`sims/groebner.py`](sims/groebner.py) implements polynomials over $\mathbb Q$ with exact fractions, division and Buchberger's algorithm with reduction; checks the three lex bases in
the Gröbner scene and their quotient dimensions $2, 4, 9$, and that the four real solutions of the circle and hyperbola satisfy both equations; checks that $(x^2, y)$ and
$(y - x^2, y)$ have the same basis, quotient dimension 2 against 1 for the radical, and that $x \in \sqrt{(x^2, y)}$ and $1 + x \notin$ by the Rabinowitsch trick; checks that
inconsistent systems have basis $\{1\}$; eliminates $t$ from the twisted cubic; reproduces the grlex example of §5 and its membership test; checks Dickson's lemma on two
monomial sets; checks that $\mathbb Z_{(5)}$ is local on a grid of fractions; and checks the implicitisations and division remainders of exercises CA.4, CA.5 and CA.15.

## 12. Connections

- ← <Ref to="math/algebra/rings-and-ideals">Rings, ideals and factorisation</Ref>: ideals, quotients, primes and maximal ideals, PIDs.
- ← <Ref to="math/algebra/modules">Modules</Ref>: Noetherian modules, localisation of modules, exactness.
- ← <Ref to="math/linalg/systems-and-elimination">Systems and elimination</Ref>: for linear generators, Buchberger's algorithm is Gaussian elimination and the reduced basis is reduced row echelon form.
- → <Ref to="math/geometry/algebraic-geometry">Algebraic geometry</Ref>: varieties, coordinate rings, local rings at points, and $\mathrm{Spec}$.
- → <Ref to="math/number-theory/algebraic-number-theory">Algebraic number theory</Ref>: rings of integers are Noetherian of dimension 1; localised at a prime they are discrete valuation rings, like $\mathbb Z_{(p)}$.

### Further reading

- Atiyah and Macdonald, *Introduction to Commutative Algebra*, ch. 1, 3, 5, 6, 7: the compact classic, including Zariski's lemma.
- Cox, Little and O'Shea, *Ideals, Varieties, and Algorithms*, ch. 1–4: Gröbner bases, elimination and the Nullstellensatz with computation throughout.
- Dummit and Foote, *Abstract Algebra*, ch. 15: Noetherian rings, Gröbner bases, the Nullstellensatz and localisation, with exercises.
- Artin, *Algebra*, ch. 11: polynomial rings, the basis theorem and the Nullstellensatz in a first course.
