# Quotient groups and the isomorphism theorems

The tour sorted multiplication tables into cosets and watched some of them collapse. This text makes
that precise: it proves that coset multiplication is well defined exactly for normal subgroups,
builds the quotient group, proves the three isomorphism theorems and the correspondence theorem,
and ends with simple groups, composition series and a complete proof that $A_5$ is simple.

Notation: $G$ is a group, $H \le G$ a subgroup, $N \trianglelefteq G$ a normal subgroup, $e$ the
identity. $[G:H]$ is the index (the number of left cosets). For subsets $A, B \subseteq G$,
$AB = \{ab : a \in A, b \in B\}$ and $gA = \{ga : a \in A\}$. We use the facts about groups,
subgroups, Lagrange's theorem and kernels from <Ref to="math/algebra/groups">Groups and symmetry</Ref>.

## 1. Hook: dividing a group

The integers mod 12 are what you get from $\mathbb Z$ by declaring every multiple of 12 to be 0.
Addition still makes sense, because if $a \equiv a'$ and $b \equiv b' \pmod{12}$ then
$a + b \equiv a' + b'$. The multiples of 12 form a subgroup $12\mathbb Z$, the classes mod 12 are
its cosets $a + 12\mathbb Z$, and "addition of classes" is a group of order 12.

Can every group be divided by every subgroup in this way? Try $G = D_3$, the six symmetries of a
triangle, and $H = \{e, s\}$ for a flip $s$. The three left cosets are
$$H = \{e, s\}, \qquad rH = \{r, rs\}, \qquad r^2H = \{r^2, r^2s\}.$$
Try to multiply $rH$ by $rH$ by picking representatives: $r \cdot r = r^2$ lies in $r^2H$, but
$(rs)(rs) = r(sr)s = r(r^{-1}s)s = e$ lies in $H$. The answer depends on the representatives, so
"$rH$ times $rH$" means nothing. Something about $\{e, s\}$ is wrong, and this chapter finds out what.

## 2. Intuition: blocks of one colour

Write the multiplication table of $G$ with its rows and columns listed coset by coset. The
table splits into blocks, one for each pair of cosets $(aH, bH)$; the block holds all products
$xy$ with $x \in aH$, $y \in bH$, which is the set $aHbH$. Colour each cell by the coset of the
product. If every block is one colour, then $aHbH$ lies inside a single coset, "coset times coset"
is well defined, and shrinking each block to one cell leaves a smaller multiplication table: the
quotient. If some block has two colours, no quotient exists.

The colour test turns out to be "$bH = Hb$ for every $b$": then
$aHbH = a(Hb)H = a(bH)H = abH$, a single coset. That condition is normality.

## 3. Definition

**Definition 1 (cosets).** For $H \le G$ and $g \in G$, the left coset is $gH$ and the right coset is
$Hg$. The set of left cosets is written $G/H$, and $[G:H] = |G/H|$.

**Theorem 1 (cosets partition).** The relation $g \sim g' \iff g^{-1}g' \in H$ is an equivalence
relation whose classes are the left cosets. Hence two left cosets are equal or disjoint,
$gH = g'H \iff g^{-1}g' \in H$, and each coset has $|H|$ elements. For finite $G$,
$|G| = [G:H]\,|H|$.

*Proof.* Reflexive: $g^{-1}g = e \in H$. Symmetric: $(g^{-1}g')^{-1} = g'^{-1}g$. Transitive:
$g^{-1}g'' = (g^{-1}g')(g'^{-1}g'')$. The class of $g$ is $\{g' : g^{-1}g' \in H\} = \{gh : h \in H\} = gH$.
The map $h \mapsto gh$ is a bijection $H \to gH$ (its inverse is $x \mapsto g^{-1}x$). $\square$

**Definition 2 (normal subgroup).** $N \le G$ is *normal*, written $N \trianglelefteq G$, if
$gNg^{-1} \subseteq N$ for every $g \in G$.

**Lemma 2.** For $N \le G$ the following are equivalent: (a) $gNg^{-1} \subseteq N$ for all $g$;
(b) $gNg^{-1} = N$ for all $g$; (c) $gN = Ng$ for all $g$.

*Proof.* (a)⇒(b): apply (a) to $g^{-1}$: $g^{-1}Ng \subseteq N$, so $N \subseteq gNg^{-1}$.
(b)⇒(c): multiply $gNg^{-1} = N$ on the right by $g$. (c)⇒(a): $gn = n'g$ for some $n' \in N$, so
$gng^{-1} = n' \in N$. $\square$

**Theorem 3 (the quotient group).** Let $N \le G$. The rule $(aN)(bN) = abN$ is well defined on
left cosets (independent of the representatives $a, b$) if and only if $N \trianglelefteq G$. In
that case $G/N$ is a group with identity $N$ and inverses $(aN)^{-1} = a^{-1}N$, and the projection
$\pi: G \to G/N$, $\pi(g) = gN$, is a surjective homomorphism with $\ker\pi = N$.

*Proof.* Suppose $N$ is normal and $aN = a'N$, $bN = b'N$, so $a' = an_1$, $b' = bn_2$ with
$n_i \in N$. Then $a'b' = an_1bn_2 = ab(b^{-1}n_1b)n_2$, and $b^{-1}n_1b \in N$ by normality, so
$a'b'N = abN$. Associativity, the identity $N$ and the inverses $a^{-1}N$ are inherited from $G$:
$(aN\,bN)\,cN = (ab)cN = a(bc)N = aN\,(bN\,cN)$. By construction $\pi(ab) = \pi(a)\pi(b)$, and
$\pi(g) = N$ iff $g \in N$.

Conversely suppose the rule is well defined, and let $g \in G$, $n \in N$. Since $nN = eN$, the
products $(nN)(g^{-1}N)$ and $(eN)(g^{-1}N)$ must agree: $ng^{-1}N = g^{-1}N$. By Theorem 1 this
means $(g^{-1})^{-1}ng^{-1} = gng^{-1} \in N$. $\square$

So a quotient exists exactly when the subgroup is normal, and every normal subgroup is a kernel
(of $\pi$). Conversely every kernel is normal: if $\varphi(n) = e$ then
$\varphi(gng^{-1}) = \varphi(g)\,e\,\varphi(g)^{-1} = e$.

## 4. Worked examples

### (a) Every subgroup of an abelian group, and every subgroup of index 2

If $G$ is abelian, $gng^{-1} = n$, so every subgroup is normal. If $[G:H] = 2$, the left cosets
are $H$ and $G \setminus H$, and so are the right cosets; hence $gH = Hg$ for all $g$ and
$H \trianglelefteq G$. So the rotations $\langle r\rangle$ are normal in $D_n$, and the even
permutations $A_n$ are normal in $S_n$ (it is also the kernel of the sign).

### (b) The quotients of $\mathbb Z$ and $\mathbb Z_n$

The subgroups of $\mathbb Z$ are $m\mathbb Z$, all normal, with $\mathbb Z/m\mathbb Z \cong \mathbb Z_m$.
In $\mathbb Z_{12}$, $\langle 4\rangle = \{0, 4, 8\}$ has index 4 and cosets
$\langle 4\rangle, 1 + \langle 4\rangle, 2 + \langle 4\rangle, 3 + \langle 4\rangle$; the coset
$1 + \langle 4\rangle$ has order 4, so $\mathbb Z_{12}/\langle 4\rangle \cong \mathbb Z_4$. In general
$\mathbb Z_n/\langle d\rangle \cong \mathbb Z_d$ for $d \mid n$. A quotient of a cyclic group is cyclic,
generated by the image of a generator.

### (c) The normal subgroups of $D_4$

$D_4$ has 10 subgroups. The normal ones are $\{e\}$, $Z = \{e, r^2\}$ (the centre), the three of
index 2 ($\langle r\rangle$, $\{e, r^2, s, r^2s\}$, $\{e, r^2, rs, r^3s\}$), and $D_4$: six in all
(checked in the sim). The four subgroups $\langle s\rangle, \langle r^2s\rangle, \langle rs\rangle, \langle r^3s\rangle$
are not: $r\,s\,r^{-1} = r^2s$. The quotient $D_4/Z$ has four cosets
$Z, rZ, sZ, rsZ$, and each squares to $Z$ (for instance $(rZ)^2 = r^2Z = Z$), so
$D_4/Z \cong \mathbb Z_2 \times \mathbb Z_2$.

### (d) $\mathbb R/\mathbb Z$ is the circle

$\varphi: (\mathbb R, +) \to (\mathbb C^\times, \times)$, $\varphi(x) = e^{2\pi i x}$, is a
homomorphism with image the unit circle $S^1$ and kernel $\mathbb Z$. By the first isomorphism
theorem (below) $\mathbb R/\mathbb Z \cong S^1$: "real numbers mod 1" is "angles". Likewise
$GL_n(\mathbb R)/SL_n(\mathbb R) \cong \mathbb R^\times$ via the determinant, and
$S_n/A_n \cong \{\pm 1\}$ via the sign.

### (e) $\mathbb Z_n \to \mathbb Z_m$

A homomorphism $\varphi: \mathbb Z_n \to \mathbb Z_m$ is fixed by $a = \varphi(1)$, with
$\varphi(x) = ax$, and is well defined iff $na \equiv 0 \pmod m$ (because $n = 0$ in $\mathbb Z_n$).
There are exactly $\gcd(n, m)$ such $a$ in $\{0, \ldots, m-1\}$. For $n = 12$, $m = 8$, $a = 2$:
$\ker\varphi = \{0, 4, 8\}$, $\operatorname{im}\varphi = \{0, 2, 4, 6\}$, and $3 \cdot 4 = 12$.

## 5. Faded example

Show that $\mathbb Z_6/\langle 2\rangle$ has two elements and say which group it is.

1. $\langle 2\rangle = \{0, 2, 4\}$, a subgroup of order 3, normal because $\mathbb Z_6$ is abelian.
2. Its cosets are $\{0, 2, 4\}$ and $1 + \langle 2\rangle = \{1, 3, 5\}$: index $6/3 = 2$.
3. $(1 + \langle 2\rangle) + (1 + \langle 2\rangle) = 2 + \langle 2\rangle = \langle 2\rangle$, so the quotient is $\mathbb Z_2$ ("even and odd").

Now you: find $(\mathbb Z_4 \times \mathbb Z_2)/\langle(2, 0)\rangle$. *(Answer: the subgroup has order
2, so the quotient has order 4; every coset $(a, b) + \langle (2, 0)\rangle$ has order at most 2,
since $2(a, b) = (2a, 0) \in \langle(2,0)\rangle$, so it is $\mathbb Z_2 \times \mathbb Z_2$.)*

## 6. Quick checks

1. Is $SO(2)$ normal in $O(2)$, the group of rotations and reflections of the plane?
   *(Yes: index 2, or the kernel of $\det: O(2) \to \{\pm 1\}$.)*
2. The centre $Z(G) = \{z : zg = gz \ \forall g\}$. Why is it normal?
   *(For $z \in Z(G)$, $gzg^{-1} = zgg^{-1} = z$.)*
3. If $G/N$ is abelian, what does that say about $aba^{-1}b^{-1}$?
   *(It lies in $N$: $abN = baN$. Exercise QU.11.)*
4. Can a surjective homomorphism $\mathbb Z_{12} \to \mathbb Z_5$ exist?
   *(No: its image would have order 5, which does not divide 12.)*

## 7. Theory

**Theorem 4 (first isomorphism theorem).** Let $\varphi: G \to H$ be a homomorphism with kernel
$K$. Then $K \trianglelefteq G$, the image $\varphi(G)$ is a subgroup of $H$, and
$$\bar\varphi: G/K \to \varphi(G), \qquad \bar\varphi(gK) = \varphi(g)$$
is a well-defined isomorphism. In particular $|G| = |K|\,|\varphi(G)|$ for finite $G$.

*Proof.* $K$ is normal (§3). Well defined and injective: $gK = g'K \iff g^{-1}g' \in K \iff
\varphi(g^{-1}g') = e \iff \varphi(g) = \varphi(g')$; read left to right it is well defined, right to
left it is injective. Homomorphism: $\bar\varphi(gK\,g'K) = \varphi(gg') = \varphi(g)\varphi(g')$.
Surjective onto $\varphi(G)$ by construction. $\square$

The theorem says every homomorphism factors as "project onto a quotient, then include an
isomorphic copy": $G \xrightarrow{\pi} G/K \xrightarrow{\bar\varphi} \varphi(G) \hookrightarrow H$.
In practice it names quotients: to identify $G/N$, find a homomorphism out of $G$ with kernel $N$
and compute its image.

**Theorem 5 (second, or diamond, isomorphism theorem).** Let $H \le G$ and $N \trianglelefteq G$.
Then $HN$ is a subgroup of $G$, $N \trianglelefteq HN$, $H \cap N \trianglelefteq H$, and
$$HN/N \cong H/(H \cap N).$$

*Proof.* $HN$ is a subgroup: $(h_1n_1)(h_2n_2)^{-1} = h_1n_1n_2^{-1}h_2^{-1} = (h_1h_2^{-1})\,(h_2 n_1 n_2^{-1} h_2^{-1}) \in HN$ by normality. Define
$\psi: H \to HN/N$, $\psi(h) = hN$, a homomorphism (restrict $\pi$). It is onto: $hnN = hN$. Its
kernel is $\{h \in H : h \in N\} = H \cap N$, which is therefore normal in $H$; Theorem 4 finishes. $\square$

**Theorem 6 (third isomorphism theorem).** If $K \le N$ are normal subgroups of $G$, then
$N/K \trianglelefteq G/K$ and $(G/K)/(N/K) \cong G/N$.

*Proof.* $\theta: G/K \to G/N$, $gK \mapsto gN$, is well defined ($g^{-1}g' \in K \subseteq N$), a
surjective homomorphism, with kernel $\{gK : g \in N\} = N/K$. Apply Theorem 4. $\square$

**Theorem 7 (correspondence theorem).** Let $N \trianglelefteq G$ and $\pi: G \to G/N$. Then
$A \mapsto A/N = \pi(A)$ is a bijection from the subgroups $A$ of $G$ containing $N$ to the
subgroups of $G/N$, with inverse $\bar A \mapsto \pi^{-1}(\bar A)$. It preserves inclusion and
index ($[G:A] = [G/N : A/N]$), and $A \trianglelefteq G \iff A/N \trianglelefteq G/N$.

*Proof sketch.* $\pi^{-1}$ of a subgroup is a subgroup containing $N$, and
$\pi^{-1}(\pi(A)) = AN = A$ when $N \subseteq A$; $\pi(\pi^{-1}(\bar A)) = \bar A$ since $\pi$ is onto.
Inclusions are clearly preserved both ways. Index: cosets $gA$ correspond to cosets $\pi(g)\pi(A)$.
Normality: $\pi(gag^{-1}) = \pi(g)\pi(a)\pi(g)^{-1}$, and $\pi^{-1}$ of a normal subgroup is
normal (it is the kernel of $G \to G/N \to (G/N)/\bar A$). $\square$

For example, the subgroups of $\mathbb Z_{12} = \mathbb Z/12\mathbb Z$ are the $d\mathbb Z/12\mathbb Z$ for
$d \mid 12$: the subgroups $d\mathbb Z$ of $\mathbb Z$ containing $12\mathbb Z$.

### Going deeper: simple groups

**Definition 3.** A nontrivial group is *simple* if its only normal subgroups are $\{e\}$ and itself.

An abelian group is simple iff it is $\mathbb Z_p$ for a prime $p$: every subgroup is normal, so it
must have no proper nontrivial subgroups, so it is cyclic of prime order (an infinite cyclic group
has $2\mathbb Z$).

**Theorem 8.** $A_5$ is simple.

*Proof.* A normal subgroup is a union of conjugacy classes (with $gNg^{-1} = N$, it contains
every conjugate of each of its elements), it contains the class $\{e\}$, and its order divides
60. The 60 even permutations of five points are $e$; 20 three-cycles; 15 double transpositions
$(ab)(cd)$; and 24 five-cycles. In $S_5$ each of these types is one class. In $A_5$ the
three-cycles stay one class of 20 and the double transpositions one class of 15 (each has an odd
permutation in its centraliser, for example $(de)$ commutes with $(abc)$, so the $S_5$ class does not
split), while the five-cycles split into two classes of 12 (a five-cycle commutes only with its own
powers, all even). So the class sizes in $A_5$ are $1, 12, 12, 15, 20$. The sums that contain the 1
are
$1, 13, 13, 16, 21, 25, 28, 28, 33, 33, 36, 40, 45, 48, 48, 60$, and the only ones dividing 60 are
1 and 60. $\square$

The same idea extends: $A_n$ is simple for every $n \ge 5$ (Dummit and Foote §4.6 prove it by
showing a nontrivial normal subgroup contains a 3-cycle, hence all of them, and the 3-cycles
generate $A_n$). $A_4$ is not simple: $V_4 \trianglelefteq A_4$.

**Definition 4.** A *composition series* of a finite group is a chain
$\{e\} = N_0 \trianglelefteq N_1 \trianglelefteq \cdots \trianglelefteq N_k = G$ (each normal in the
next, not necessarily in $G$) whose factors $N_{i+1}/N_i$ are simple.

Every finite group has one: take a maximal proper normal subgroup; by the correspondence theorem
the quotient is simple; repeat inside it.

**Theorem 9 (Jordan–Hölder; statement).** Any two composition series of a finite group have the
same length and the same factors, counted with multiplicity, up to order and isomorphism.

For $\mathbb Z_{12}$: $0 \trianglelefteq \langle 6\rangle \trianglelefteq \langle 2\rangle \trianglelefteq \mathbb Z_{12}$
and $0 \trianglelefteq \langle 4\rangle \trianglelefteq \langle 2\rangle \trianglelefteq \mathbb Z_{12}$
both have factors $\mathbb Z_2, \mathbb Z_2, \mathbb Z_3$ in some order: the prime factorisation
$12 = 2 \cdot 2 \cdot 3$ is a special case. For $S_4$:
$1 \trianglelefteq \mathbb Z_2 \trianglelefteq V_4 \trianglelefteq A_4 \trianglelefteq S_4$, factors
$\mathbb Z_2, \mathbb Z_2, \mathbb Z_3, \mathbb Z_2$. A group whose factors are all cyclic is
*solvable*; Galois's theorem says a polynomial is solvable by radicals iff its Galois group is,
and $S_5$ is not (its factors are $A_5$ and $\mathbb Z_2$).

**The classification.** Every finite simple group is one of: the cyclic groups $\mathbb Z_p$; the
alternating groups $A_n$, $n \ge 5$; 16 families of groups of Lie type (matrix groups over finite
fields, such as $PSL_n(\mathbb F_q)$); or one of 26 sporadic groups. The largest sporadic group,
the Monster, has order
$2^{46}\cdot3^{20}\cdot5^9\cdot7^6\cdot11^2\cdot13^3\cdot17\cdot19\cdot23\cdot29\cdot31\cdot41\cdot47\cdot59\cdot71 \approx 8.08\times10^{53}$.
(Books differ on whether the Tits group counts as a 27th sporadic group or as part of a Lie family.)

## 8. Pitfalls

- **Normal is not "commutes with everything".** $N$ normal means $gN = Ng$ as *sets*: $gn = n'g$
  for some $n' \in N$, not necessarily $n' = n$. $\langle r\rangle \trianglelefteq D_n$ although $sr \ne rs$.
- **Normality is not transitive.** $\langle s\rangle \trianglelefteq \{e, r^2, s, r^2s\} \trianglelefteq D_4$
  (both index 2), but $\langle s\rangle$ is not normal in $D_4$.
- **$G/N$ is not a subgroup of $G$.** Its elements are cosets. $\mathbb Z/2\mathbb Z$ is not
  isomorphic to any subgroup of $\mathbb Z$ (which is torsion-free).
- **$G/N \cong H$ does not mean $G \cong N \times H$.** $\mathbb Z_4/\langle 2\rangle \cong \mathbb Z_2 \cong \langle 2\rangle$,
  but $\mathbb Z_4 \not\cong \mathbb Z_2 \times \mathbb Z_2$. A group is not determined by a normal subgroup and its quotient
  (the "extension problem").
- **Forgetting well-definedness.** Any map out of $G/N$ given by a formula in a representative must
  be checked to give the same answer for every representative (§1 and Exercise QU.4).

## 9. Simulation

[`sims/quotients.py`](sims/quotients.py) builds $D_4$, $A_4$, $S_4$ and $A_5$ as permutation groups.
It lists the 10 subgroups of $D_4$ and its 6 normal ones; checks $D_4/\langle r^2\rangle \cong \mathbb Z_2^2$
and that $\langle s\rangle$ is not normal; finds that $A_4$'s only proper nontrivial normal subgroup is
$V_4$; computes the class sizes $1, 12, 12, 15, 20$ of $A_5$ and confirms no union has a forbidden
size; counts the $\gcd(n, m)$ homomorphisms $\mathbb Z_n \to \mathbb Z_m$ and checks
$|\ker|\cdot|\mathrm{im}| = n$ for all $n, m \le 24$; verifies $S_4/V_4 \cong S_3$; and multiplies out
the order of the Monster.

## 12. Connections

- ← <Ref to="math/algebra/groups">Groups</Ref>: cosets, Lagrange, kernels.
- → <a href="/math/algebra/group-actions/">Group actions</a>: an orbit is in bijection with the cosets of a stabiliser.
- → <a href="/math/algebra/rings-and-ideals/">Rings and ideals</a>: ideals play the role of normal subgroups, and $R/I$ is a quotient ring with its own isomorphism theorems.
- → <a href="/math/number-theory/modular-arithmetic/">Modular arithmetic</a>: $\mathbb Z/n\mathbb Z$ is the first quotient anyone meets.
- → <a href="/math/algebra/galois-theory/">Galois theory</a>: solvable groups and the insolubility of the quintic.

### Further reading

- Artin, *Algebra*, §2.8–2.12: cosets, normal subgroups, quotients and the first isomorphism theorem.
- Dummit and Foote, *Abstract Algebra*, ch. 3 and §4.6: all the isomorphism theorems, composition series, simplicity of $A_n$.
- Carter, *Visual Group Theory*, ch. 7–8: quotients as collapsed Cayley diagrams.
