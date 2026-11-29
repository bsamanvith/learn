# Groups and symmetry

The tour turned and flipped polygons and found that the moves combine in a closed, reversible
way. This text makes that precise. It defines groups and their homomorphisms, works through the
standard examples, proves Lagrange's theorem and its consequences, classifies the subgroups of a
cyclic group, and proves Cayley's theorem, that every group is a group of permutations.

Notation: $G, H$ are groups, $e$ (or $e_G$) is the identity, $|G|$ is the number of elements,
$\operatorname{ord}(g)$ is the order of an element. For a set $X$, $\operatorname{Sym}(X)$ is the set
of bijections $X \to X$, and $S_n = \operatorname{Sym}(\{1, \ldots, n\})$. We write $\mathbb Z_n$ for
the integers mod $n$ under addition.

## 1. Hook: what do a square, a shuffle and a matrix have in common?

Three questions that look unrelated:

- A square has symmetries (rigid motions that put it back on itself). If you do two of them in a
  row, which symmetry do you get, and how many are there?
- Shuffle four cards by a fixed rule, again and again. After how many shuffles are they back in
  order, and could the answer be 5?
- The $2\times 2$ rotation matrices $R_\theta$ satisfy $R_\alpha R_\beta = R_{\alpha+\beta}$. What
  else satisfies "combining two gives a third of the same kind"?

Each is about a set of things that can be **combined** and **undone**. The second question has a
surprising answer that needs no experiment at all: a shuffle of four cards returns to the start
after 1, 2, 3 or 4 shuffles, never 5, because 5 does not divide $4! = 24$ (Corollary 6). That
answer comes from a theorem about every group at once, and that is the point of the abstraction.

## 2. Intuition: keep the combining, forget the object

A symmetry of an object is a transformation that leaves it looking the same. Symmetries have three
properties that need nothing about the object:

1. Doing one symmetry and then another is again a symmetry.
2. Doing nothing is a symmetry.
3. Every symmetry can be undone, and the undoing is a symmetry.

A **group** is what is left when you keep only these properties, plus the bookkeeping fact that
doing three things in a row doesn't depend on how you bracket them. Any theorem proved from the
axioms then holds for every kind of symmetry: of polygons, of crystals, of equations, of
solutions to differential equations, of the Rubik's cube.

Two cautions. First, the order of combining matters in general: a turn followed by a flip is not a
flip followed by a turn (slide 2 of the tour). Second, the group is the set *with* its operation:
$\{0, 1, 2, 3\}$ is a group under addition mod 4 and not under multiplication mod 4 (0 has no
inverse).

## 3. Definition

**Group.** A group is a set $G$ with a binary operation $G \times G \to G$, $(g, h) \mapsto gh$, such that

1. (associativity) $(gh)k = g(hk)$ for all $g, h, k$;
2. (identity) there is $e \in G$ with $eg = ge = g$ for all $g$;
3. (inverses) for each $g$ there is $g^{-1}$ with $gg^{-1} = g^{-1}g = e$.

Closure is built into "binary operation $G \times G \to G$" (<Ref to="math/proof/sets-and-functions">a function</Ref>
whose values lie in $G$), but in practice it is the first thing to check. $G$ is **abelian** if also
$gh = hg$ for all $g, h$; abelian groups are often written additively, with $+$, $0$ and $-g$.

Powers are defined by $g^0 = e$, $g^{k+1} = g^kg$, $g^{-k} = (g^{-1})^k$, and the usual laws
$g^ag^b = g^{a+b}$, $(g^a)^b = g^{ab}$ hold (by induction). The **order** of $g$, $\operatorname{ord}(g)$,
is the least $k \ge 1$ with $g^k = e$, or $\infty$ if there is none.

**Subgroup.** $H \subseteq G$ is a *subgroup*, $H \le G$, if it is a group under the operation of $G$.
For $g \in G$, the *cyclic subgroup* is $\langle g\rangle = \{g^k : k \in \mathbb Z\}$. $G$ is *cyclic* if
$G = \langle g\rangle$ for some $g$.

**Cosets.** For $H \le G$ and $g \in G$, the *left coset* is $gH = \{gh : h \in H\}$. The number of
left cosets is the *index* $[G : H]$.

**Homomorphism.** A map $\varphi: G \to H$ with $\varphi(gg') = \varphi(g)\varphi(g')$ for all $g, g'$. Its
*kernel* is $\ker\varphi = \{g : \varphi(g) = e_H\}$ and its *image* is $\varphi(G)$. A bijective homomorphism
is an *isomorphism*, and $G \cong H$ means one exists.

**Normal subgroup.** $N \le G$ is *normal*, $N \trianglelefteq G$, if $gng^{-1} \in N$ for all $g \in G$, $n \in N$.

## 4. Worked examples

### (a) The dihedral group $D_n$

Let $r$ be the turn of a regular $n$-gon by $2\pi/n$ and $s$ the flip across a fixed axis through a
corner. Any symmetry is fixed by where it sends corner 1 ($n$ choices) and whether it reverses the
order of the corners (2 choices), so there are exactly $2n$ symmetries:

$$
D_n = \{e, r, r^2, \ldots, r^{n-1}, s, rs, r^2s, \ldots, r^{n-1}s\}.
$$

The rules are $r^n = e$, $s^2 = e$ and $srs = r^{-1}$ (flip, turn, flip back is turning the other
way). With them, any product can be brought to the form $r^a s^b$:

$$
(r^a s^b)(r^c s^d) = r^{a + (-1)^b c}\, s^{b+d}.
$$

So $rs = sr^{-1} \ne sr$ for $n \ge 3$, and $D_n$ is non-abelian. The simulation builds $D_3$ to $D_6$
as permutations of corners and checks all of this, and finds the element orders in $D_4$: one
identity, five elements of order 2 (four flips and $r^2$) and two of order 4 ($r$ and $r^3$).

### (b) $S_3$ is $D_3$

$S_3$ has $3! = 6$ elements. Every permutation of the three corners of a triangle is realised by a
symmetry: the three transpositions are the three flips, and the two 3-cycles are the two turns.
So $D_3 = S_3$ as permutation groups. For $n \ge 4$, $D_n$ is much smaller than $S_n$ ($2n$ against
$n!$): most shuffles of a square's corners tear the square.

### (c) The subgroups of $\mathbb Z_{12}$

In $\mathbb Z_{12}$, $\langle k\rangle$ is the set of multiples of $d = \gcd(k, 12)$ (Theorem 7). The simulation lists them:

| order | subgroup | generated by |
|---|---|---|
| 1 | $\{0\}$ | 0 |
| 2 | $\{0, 6\}$ | 6 |
| 3 | $\{0, 4, 8\}$ | 4, 8 |
| 4 | $\{0, 3, 6, 9\}$ | 3, 9 |
| 6 | $\{0, 2, 4, 6, 8, 10\}$ | 2, 10 |
| 12 | $\mathbb Z_{12}$ | 1, 5, 7, 11 |

One subgroup for each divisor of 12, and nothing else. The generators of the whole group are the
$k$ with $\gcd(k, 12) = 1$: there are $\varphi(12) = 4$ of them (Euler's $\varphi$, which returns in
<a href="/math/number-theory/modular-arithmetic/">modular arithmetic</a>).

### (d) Matrix groups and three homomorphisms

$GL_n(\mathbb R)$, the invertible $n\times n$ real matrices, is a group under multiplication: the
product of invertible matrices is invertible, $(AB)^{-1} = B^{-1}A^{-1}$, and $I$ is the identity
(<Ref to="math/linalg/matrices-as-maps">matrices as maps</Ref>: composing invertible maps). Inside it:

- $SL_n(\mathbb R) = \{A : \det A = 1\}$, the volume-preserving maps;
- $O(n) = \{A : A^\top A = I\}$, the distance-preserving maps, and $SO(n) = O(n) \cap SL_n$, the rotations.

Three homomorphisms:

1. $\det: GL_n(\mathbb R) \to (\mathbb R^\times, \times)$, because $\det(AB) = \det A \det B$. Kernel $SL_n$.
2. $\exp: (\mathbb R, +) \to (\mathbb R_{>0}, \times)$, because $e^{x+y} = e^xe^y$. It is a bijection
   with inverse $\ln$, so an isomorphism: adding reals and multiplying positive reals are the same group.
3. $\theta \mapsto R_\theta$ from $(\mathbb R, +)$ onto $SO(2)$, because $R_\alpha R_\beta = R_{\alpha+\beta}$. Its kernel is
   $2\pi\mathbb Z$, the angles that rotate by nothing.

### (e) Two groups of order 4

$\mathbb Z_4$ has elements of orders $1, 2, 4, 4$. The Klein four-group $V = \mathbb Z_2 \times \mathbb Z_2$
(pairs added coordinatewise mod 2; also the symmetries of a non-square rectangle) has orders
$1, 2, 2, 2$. An isomorphism preserves orders of elements, so $\mathbb Z_4 \not\cong V$. Units mod 8,
$U(8) = \{1, 3, 5, 7\}$ under multiplication, has every non-identity element of order 2, so
$U(8) \cong V$; units mod 10, $U(10) = \{1, 3, 7, 9\}$, has $3$ of order 4, so $U(10) \cong \mathbb Z_4$.

## 5. Faded example

Find all subgroups of $\mathbb Z_{18}$ and say which elements generate the whole group.

1. By Theorem 7, the subgroups are $\langle d\rangle$ for each divisor $d$ of 18, of order $18/d$.
   The divisors are ______.
2. So the subgroup orders are ______, one subgroup of each.
3. $\langle k\rangle = \mathbb Z_{18}$ exactly when $\gcd(k, 18) = $ ______, which happens for $k \in$ ______.

<details><summary>Answers</summary>

1. $1, 2, 3, 6, 9, 18$.
2. $18, 9, 6, 3, 2, 1$: $\langle 1\rangle$, $\langle 2\rangle$ (evens), $\langle 3\rangle$, $\langle 6\rangle = \{0, 6, 12\}$, $\langle 9\rangle = \{0, 9\}$, $\{0\}$.
3. $1$, for $k \in \{1, 5, 7, 11, 13, 17\}$: $\varphi(18) = 6$ generators.

</details>

## 6. Quick checks

1. Is $\{1, -1, i, -i\}$ a group under multiplication? Which group of order 4 is it?
2. Show that in any group, $gh = g$ forces $h = e$.
3. $|G| = 35$. What orders can elements of $G$ have?
4. Is $\varphi(x) = 2x$ a homomorphism from $(\mathbb R, +)$ to itself? From $(\mathbb R^\times, \times)$ to itself?

<details><summary>Answers</summary>

1. Yes; $i$ has order 4, so it is cyclic, $\cong \mathbb Z_4$.
2. Multiply on the left by $g^{-1}$: $g^{-1}gh = g^{-1}g$, so $h = e$.
3. Divisors of 35: $1, 5, 7, 35$.
4. Yes, $2(x + y) = 2x + 2y$. No: $2xy \ne (2x)(2y)$ in general.

</details>

## 7. Theory

Everything here uses only the axioms, so it holds in every group.

**Theorem 1 (uniqueness and cancellation).** In a group: the identity is unique; each $g$ has a unique
inverse; $gh = gk \Rightarrow h = k$ and $hg = kg \Rightarrow h = k$; $(g^{-1})^{-1} = g$; and $(gh)^{-1} = h^{-1}g^{-1}$.

*Proof.* If $e, e'$ are identities, $e = ee' = e'$ (use $e'$ as identity, then $e$). If $h, h'$ are inverses
of $g$, then $h = he = h(gh') = (hg)h' = eh' = h'$. Cancellation: multiply $gh = gk$ on the left by
$g^{-1}$ and use associativity. $g$ satisfies the defining property of an inverse of $g^{-1}$, so by
uniqueness $(g^{-1})^{-1} = g$. Finally $(gh)(h^{-1}g^{-1}) = g(hh^{-1})g^{-1} = gg^{-1} = e$, and similarly
on the other side, so $h^{-1}g^{-1}$ is *the* inverse of $gh$. ∎

A consequence used constantly: in the multiplication table of a finite group, every row and every
column contains each element exactly once (a *Latin square*). Row $g$ is $h \mapsto gh$, injective by
cancellation, hence a bijection of the finite set $G$.

**Theorem 2 (subgroup test).** A nonempty $H \subseteq G$ is a subgroup iff $g, h \in H \Rightarrow gh^{-1} \in H$.
If $H$ is finite, closure under the operation alone is enough.

*Proof.* A subgroup clearly passes. Conversely, take $h \in H$: then $e = hh^{-1} \in H$, then $h^{-1} = eh^{-1} \in H$,
then for $g, h \in H$, $gh = g(h^{-1})^{-1} \in H$. Associativity is inherited from $G$. For finite $H$ closed
under the operation: the powers $h, h^2, h^3, \ldots$ lie in $H$, so two coincide, $h^i = h^j$ with $i < j$;
cancelling gives $h^{j-i} = e$, so $e \in H$ and $h^{-1} = h^{j-i-1} \in H$. ∎

**Theorem 3 (cyclic subgroups).** If $\operatorname{ord}(g) = n < \infty$ then $\langle g\rangle = \{e, g, \ldots, g^{n-1}\}$
has exactly $n$ elements, and $g^k = e \iff n \mid k$. If $\operatorname{ord}(g) = \infty$ the powers $g^k$ are all distinct.

*Proof.* Write $k = qn + r$ with $0 \le r < n$. Then $g^k = (g^n)^qg^r = g^r$, so every power is one of
$e, \ldots, g^{n-1}$, and $g^k = e \iff g^r = e \iff r = 0$ by minimality of $n$. These $n$ powers are
distinct: $g^i = g^j$ with $0 \le i < j < n$ would give $g^{j-i} = e$ with $0 < j - i < n$. If the order is
infinite and $g^i = g^j$ with $i < j$, then $g^{j-i} = e$, a contradiction. ∎

**Theorem 4 (cosets partition $G$).** For $H \le G$: (i) $g \in gH$; (ii) $gH = g'H \iff g^{-1}g' \in H$; (iii) two left
cosets are equal or disjoint; (iv) $h \mapsto gh$ is a bijection $H \to gH$, so all cosets have $|H|$ elements.

*Proof.* (i) $g = ge$. (ii) If $gH = g'H$ then $g' = g'e \in gH$, so $g' = gh$ and $g^{-1}g' = h \in H$.
Conversely if $g^{-1}g' = h \in H$, then $g'h_1 = g(hh_1) \in gH$ for every $h_1$, so $g'H \subseteq gH$, and
symmetrically ($g'^{-1}g = h^{-1} \in H$). (iii) If $x \in gH \cap g'H$ then by (i) and (ii) $xH = gH$ and
$xH = g'H$. (iv) Onto by definition, one-to-one by cancellation. ∎

The relation $g \sim g' \iff g^{-1}g' \in H$ is an equivalence relation, and the cosets are its classes.
The pm-cosets figure in the tour draws them for $G = \mathbb Z_n$.

**Theorem 5 (Lagrange).** If $G$ is finite and $H \le G$, then $|G| = [G : H]\,|H|$. In particular $|H|$ divides $|G|$.

*Proof.* By Theorem 4 the $[G : H]$ cosets are disjoint, cover $G$, and each has $|H|$ elements. ∎

**Corollary 6.** In a finite group $G$:

1. $\operatorname{ord}(g)$ divides $|G|$, so $g^{|G|} = e$;
2. a group of prime order $p$ is cyclic, generated by any $g \ne e$, so it is $\cong \mathbb Z_p$;
3. (Fermat) for a prime $p$ and $p \nmid a$, $a^{p-1} \equiv 1 \pmod p$; (Euler) $a^{\varphi(n)} \equiv 1 \pmod n$ for $\gcd(a, n) = 1$.

*Proof.* (1) $|\langle g\rangle| = \operatorname{ord}(g)$ by Theorem 3, then Lagrange; and $g^{|G|} = (g^{\operatorname{ord} g})^{|G|/\operatorname{ord} g} = e$.
(2) $\operatorname{ord}(g) \mid p$ and $\operatorname{ord}(g) \ne 1$, so $\langle g\rangle$ has $p$ elements.
(3) Apply (1) to the group $U(n)$ of units mod $n$, which has $\varphi(n)$ elements (and $p - 1$ when $n = p$). ∎

So the shuffle in the hook: $S_4$ has 24 elements, and 5 does not divide 24, so no shuffle of four
cards has order 5.

**Theorem 7 (subgroups of cyclic groups).** Every subgroup of a cyclic group is cyclic. In $\mathbb Z_n$
there is exactly one subgroup of each order $m \mid n$, namely $\langle n/m\rangle$, and $\langle k\rangle = \langle\gcd(k, n)\rangle$.
In particular $\langle k\rangle = \mathbb Z_n$ iff $\gcd(k, n) = 1$.

*Proof.* Let $G = \langle g\rangle$ and $H \le G$, $H \ne \{e\}$. Let $d$ be the least positive integer with $g^d \in H$.
For $g^k \in H$ write $k = qd + r$, $0 \le r < d$: then $g^r = g^k(g^d)^{-q} \in H$, so $r = 0$ by
minimality, and $H = \langle g^d\rangle$. In $\mathbb Z_n$: if $H = \langle d\rangle$ with $d$ minimal as above then $n \in H$
(as $n \equiv 0$) gives $d \mid n$, and $|H| = n/d$. So a subgroup is determined by its order $m$ via $d = n/m$.
Finally, $k$ is a multiple of $\gcd(k, n)$, and by Bézout (<a href="/math/number-theory/divisibility-and-primes/">divisibility</a>)
$\gcd(k, n) = ak + bn \equiv ak$, so each generates the other. ∎

**Theorem 8 (homomorphisms).** Let $\varphi: G \to H$ be a homomorphism. Then $\varphi(e_G) = e_H$, $\varphi(g^{-1}) = \varphi(g)^{-1}$,
$\ker\varphi$ is a normal subgroup of $G$, $\varphi(G)$ is a subgroup of $H$, and $\varphi$ is injective iff $\ker\varphi = \{e_G\}$.

*Proof.* $\varphi(e) = \varphi(ee) = \varphi(e)\varphi(e)$; cancel to get $\varphi(e) = e$. Then $\varphi(g)\varphi(g^{-1}) = \varphi(e) = e$.
For $a, b \in \ker\varphi$, $\varphi(ab^{-1}) = e\,e^{-1} = e$, so the kernel is a subgroup by Theorem 2, and for
any $g$, $\varphi(gag^{-1}) = \varphi(g)\,e\,\varphi(g)^{-1} = e$, so it is normal. The image passes the subgroup test the
same way. If $\varphi(g) = \varphi(g')$ then $\varphi(g^{-1}g') = e$, so $g^{-1}g' \in \ker\varphi$; if the kernel is trivial,
$g = g'$. Conversely an injective $\varphi$ sends only $e$ to $e$. ∎

So the kernel of the sign map $S_n \to \{\pm1\}$, the alternating group $A_n$, is normal, and so is
$SL_n = \ker\det$. Normal subgroups are exactly what can be divided out, the subject of the
<a href="/math/algebra/quotients-and-isomorphism-theorems/">next chapter</a>.

**Theorem 9 (Cayley).** Every group $G$ is isomorphic to a subgroup of $\operatorname{Sym}(G)$. If $|G| = n$, $G$ is
isomorphic to a subgroup of $S_n$.

*Proof.* For $g \in G$ let $\lambda_g: G \to G$, $\lambda_g(x) = gx$. It is a bijection, with inverse $\lambda_{g^{-1}}$. The map
$\lambda: G \to \operatorname{Sym}(G)$, $g \mapsto \lambda_g$, is a homomorphism: $\lambda_{gh}(x) = ghx = \lambda_g(\lambda_h(x))$. Its kernel is
$\{g : gx = x \ \forall x\} = \{e\}$, so by Theorem 8 it is injective, and $G \cong \lambda(G) \le \operatorname{Sym}(G)$.
Numbering the elements of $G$ as $1, \ldots, n$ identifies $\operatorname{Sym}(G)$ with $S_n$. ∎

### Going deeper

**The converse of Lagrange is false.** $A_4$, the 12 even permutations of four things, has no subgroup
of order 6. *Proof.* Suppose $H \le A_4$ with $|H| = 6$, so $[A_4 : H] = 2$. First, $g^2 \in H$ for every
$g \in A_4$: if $g \in H$ this is closure; if not, the only cosets are $H$ and $gH$, and $g^2H = gH$ would
give $g = g^{-1}g^2 \in H$ by Theorem 4(ii), so $g^2H = H$. Now a 3-cycle $c$ has $c^3 = e$, so
$c = c^4 = (c^2)^2 \in H$. Hence all eight 3-cycles of $A_4$, together with $e$, lie in $H$: nine elements
in a set of six. ∎ The simulation confirms it by brute force, and finds that $S_4$ has 30
subgroups, of orders $1, 2, 3, 4, 6, 8, 12, 24$.

**Groups of small order.** Lagrange plus Corollary 6 already settle a lot. Orders 2, 3, 5, 7: only
$\mathbb Z_p$. Order 4: $\mathbb Z_4$ or $V$ (if no element has order 4, every $g \ne e$ has order 2, and then
$G$ is abelian, Exercise GR.10). Order 6: $\mathbb Z_6$ or $S_3$. Order 8: five groups, three abelian
($\mathbb Z_8$, $\mathbb Z_4 \times \mathbb Z_2$, $\mathbb Z_2^3$) and two not ($D_4$ and the quaternion group
$Q_8 = \{\pm1, \pm i, \pm j, \pm k\}$). The full classification of finite groups is hopeless, but the
classification of finite *simple* groups (the atoms) was completed in 2004.

**Infinite and continuous groups.** $SO(2)$ and $GL_n(\mathbb R)$ are also smooth manifolds on which the
operation is smooth: *Lie groups*. Their structure is governed by a linear object, the Lie algebra,
and they are the symmetry groups of physics (<a href="/math/algebra/lie-groups/">Lie groups</a>).

## 8. Pitfalls

- **Assuming commutativity.** $(gh)^2 = g^2h^2$ is false in general; it holds for all $g, h$ only in
  abelian groups (Exercise GR.6). $(gh)^{-1}$ is $h^{-1}g^{-1}$, not $g^{-1}h^{-1}$.
- **Forgetting the operation.** "$\mathbb Z_6$" means addition mod 6. Under multiplication mod 6,
  $\{0, \ldots, 5\}$ is not a group; its units $\{1, 5\}$ are.
- **Reading Lagrange backwards.** $m \mid |G|$ does not give a subgroup of order $m$ ($A_4$, order 6).
  It does for cyclic groups (Theorem 7), and for prime powers it is Sylow's theorem
  (<a href="/math/algebra/group-actions/">group actions</a>).
- **"Same size" is not "isomorphic".** $\mathbb Z_4$ and $V$ both have four elements. Compare element
  orders, abelianness, number of subgroups: an isomorphism preserves all of them.
- **Convention clashes.** Some books write $D_{2n}$ for our $D_n$ (naming it by its order), and some
  compose permutations left to right. Check which a book uses before comparing answers.

## 9. Simulation

[`sims/groups.py`](sims/groups.py) builds $D_3$–$D_6$ as permutation groups and checks the axioms and
$srs = r^{-1}$; confirms $D_3 = S_3$; lists the subgroups of $\mathbb Z_{12}$; enumerates all 30
subgroups of $S_4$ and checks Lagrange on each; shows by brute force that $A_4$ has no subgroup
of order 6; checks the sign, determinant and exponential homomorphisms; verifies Cayley's
theorem on $D_4$; and computes the orders of the Rubik's cube group and the Monster.

## 12. Connections

- ← <Ref to="math/proof/sets-and-functions">Sets and functions</Ref>: bijections, composition and equivalence classes (cosets).
- ← <Ref to="math/linalg/matrices-as-maps">Matrices as maps</Ref>: $GL_n$, rotations, and the determinant as a homomorphism.
- → <a href="/math/algebra/quotients-and-isomorphism-theorems/">Quotient groups</a>: dividing by a normal subgroup, and $G/\ker\varphi \cong \varphi(G)$.
- → <a href="/math/algebra/group-actions/">Group actions</a>: groups acting on sets, orbit counting, Sylow.
- → <a href="/math/number-theory/modular-arithmetic/">Modular arithmetic</a>: $U(n)$, and Fermat and Euler as Lagrange.
- → <Ref to="ml/arch/equivariant-networks">Equivariant networks</Ref>: a convolution commutes with translations, $f(T_v x) = T_v f(x)$, and group convolutions extend this to rotations and reflections.

### Further reading

- Nathan Carter, *Visual Group Theory*, ch. 1–5: Cayley diagrams; the most visual start.
- Michael Artin, *Algebra*, ch. 2: the standard course; read §2.8 for Lagrange.
- Dummit and Foote, *Abstract Algebra*, ch. 1–3: for exercises and the full zoo of examples.
