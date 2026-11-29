# Group actions, orbits and Sylow

The tour turned grid patterns and necklaces and counted what changed. This text sets up group
actions, proves the orbit–stabiliser theorem and Burnside's lemma, derives the class equation and
its consequences for $p$-groups, and proves all three Sylow theorems, ending with the
classification of groups of order $pq$.

Notation: $G$ is a group, $X$ a set, $|G|$ finite unless said otherwise. $\operatorname{Sym}(X)$ is
the group of bijections $X \to X$. For $H \le G$, $G/H$ is the set of left cosets. $p$ is a prime.
We use cosets, normal subgroups and quotients from
<Ref to="math/algebra/quotients-and-isomorphism-theorems">Quotient groups and the isomorphism theorems</Ref>.

## 1. Hook: counting up to symmetry

How many different necklaces can be made from six beads, each black or white, when two
necklaces count as the same if one can be turned or flipped into the other? There are $2^6 = 64$
colourings of six fixed positions, and the dihedral group $D_6$ of order 12 moves them around.
Dividing, $64/12$, is not even an integer: the colouring "all white" is moved nowhere by any
symmetry, while a generic colouring has 12 different images. The right answer, 13, comes from
averaging, not dividing (§4b). The same tool counts the colourings of a cube's faces, the
isomers of a molecule, and the conjugacy classes of a group.

## 2. Intuition: a group is known by what it moves

Groups arose as symmetries of things, and abstract groups are studied by making them act again.
Each element of $G$ becomes a shuffle of some set $X$; the set breaks into **orbits** (the places a
point can be moved to), and each point has a **stabiliser** (the elements that fix it). These two
are complementary: the bigger the stabiliser, the fewer distinct images a point has, and exactly,
$|\text{orbit}| \times |\text{stabiliser}| = |G|$.

Choosing the set cleverly proves theorems. Acting on a set of cosets gives a homomorphism to a
symmetric group (and so normal subgroups); acting on the group itself by conjugation gives the
class equation; acting on subsets of a fixed size gives Sylow's existence theorem.

## 3. Definition

**Definition 1 (action).** A (left) action of $G$ on $X$ is a map $G \times X \to X$,
$(g, x) \mapsto g\cdot x$, with $e\cdot x = x$ and $g\cdot(h\cdot x) = (gh)\cdot x$ for all $g, h, x$.

**Lemma 1.** Actions of $G$ on $X$ correspond to homomorphisms $\rho: G \to \operatorname{Sym}(X)$, via
$\rho(g)(x) = g\cdot x$.

*Proof.* $\rho(g)$ is a bijection with inverse $\rho(g^{-1})$, since
$g^{-1}\cdot(g\cdot x) = e\cdot x = x$; and $\rho(gh) = \rho(g)\circ\rho(h)$ is the second axiom.
Conversely any homomorphism defines an action by the same formula. $\square$

The kernel of $\rho$ is the set of elements fixing every point; the action is *faithful* if it is
trivial.

**Definition 2.** The *orbit* of $x$ is $G\cdot x = \{g\cdot x : g \in G\}$. The *stabiliser* is
$G_x = \{g : g\cdot x = x\}$. The *fixed set* of $g$ is $X^g = \{x : g\cdot x = x\}$. The action is
*transitive* if there is one orbit.

**Lemma 2.** The orbits partition $X$, and each stabiliser $G_x$ is a subgroup. Points in the same
orbit have conjugate stabilisers: $G_{g\cdot x} = gG_xg^{-1}$.

*Proof.* "$y = g\cdot x$ for some $g$" is an equivalence relation (use $e$, $g^{-1}$ and products).
$G_x$ contains $e$ and is closed under products and inverses by the axioms. If $h\cdot x = x$ then
$(ghg^{-1})\cdot(g\cdot x) = g\cdot x$, so $gG_xg^{-1} \subseteq G_{g\cdot x}$, and symmetrically. $\square$

**Standard actions.**
(i) $D_n$ on the $n$ vertices of a polygon; $S_n$ on $\{1, \ldots, n\}$.
(ii) $G$ on itself by left multiplication, $g\cdot x = gx$: faithful and transitive; this is Cayley's
theorem.
(iii) $G$ on itself by conjugation, $g\cdot x = gxg^{-1}$: orbits are conjugacy classes, the
stabiliser of $x$ is the *centraliser* $C_G(x) = \{g : gx = xg\}$, and the fixed points of the whole
action form the centre $Z(G)$.
(iv) $G$ on the left cosets $G/H$ by $g\cdot aH = gaH$: transitive, with $G_{aH} = aHa^{-1}$.
(v) $G$ on its subgroups by conjugation, $g\cdot K = gKg^{-1}$: the stabiliser of $K$ is the
*normaliser* $N_G(K) = \{g : gKg^{-1} = K\}$, and $K$ is normal iff its orbit is $\{K\}$.
(vi) $G$ on colourings $c: Y \to \{\text{colours}\}$ of a set $Y$ it acts on, by
$(g\cdot c)(y) = c(g^{-1}\cdot y)$ (the $g^{-1}$ makes it an action).

## 4. Worked examples

### (a) Orbit–stabiliser and the cube

**Theorem 3 (orbit–stabiliser).** For $x \in X$, the map $gG_x \mapsto g\cdot x$ is a well-defined
bijection $G/G_x \to G\cdot x$. Hence $|G\cdot x| = [G : G_x]$, and for finite $G$,
$|G\cdot x|\,|G_x| = |G|$.

*Proof.* $g\cdot x = g'\cdot x \iff g^{-1}g'\cdot x = x \iff g^{-1}g' \in G_x \iff gG_x = g'G_x$.
Read one way it is well defined, the other way injective; it is onto by definition of the orbit. $\square$

The rotation group of a cube acts transitively on its 6 faces, and the rotations keeping the top
face on top are the 4 turns about the vertical axis. So the group has $6 \times 4 = 24$ elements.
The same group acts transitively on the 8 vertices with stabilisers of order 3 ($8 \times 3 = 24$)
and on the 12 edges with stabilisers of order 2 ($12 \times 2 = 24$).

### (b) Burnside's lemma and necklaces

**Theorem 4 (Burnside's lemma).** For a finite group acting on a finite set, the number of orbits is
$$|X/G| = \frac{1}{|G|}\sum_{g \in G} |X^g|.$$

*Proof.* Count the pairs $\{(g, x) : g\cdot x = x\}$ two ways: by $g$ it is $\sum_g |X^g|$; by $x$ it is
$\sum_x |G_x| = \sum_x |G|/|G\cdot x|$. Each orbit $O$ contributes $\sum_{x \in O} |G|/|O| = |G|$, so
the total is $|G|$ times the number of orbits. $\square$

Necklaces with six beads, two colours, under $D_6$ (12 elements). A symmetry fixes a colouring iff
the colouring is constant on each cycle of the symmetry's action on beads, so it fixes $2^j$
colourings when it has $j$ cycles:

| symmetry | how many | cycles $j$ | fixed $2^j$ |
|---|---|---|---|
| identity | 1 | 6 | 64 |
| turn by $\pm 60°$ | 2 | 1 | 2 |
| turn by $\pm 120°$ | 2 | 2 | 4 |
| turn by $180°$ | 1 | 3 | 8 |
| flip through two opposite beads | 3 | 4 | 16 |
| flip between beads | 3 | 3 | 8 |

Total $64 + 4 + 8 + 8 + 48 + 24 = 156$, and $156/12 = 13$ necklaces. Under rotations alone,
$(64 + 4 + 8 + 8)/6 = 14$: one pair of colourings are mirror images but not rotations of each other.

### (c) The cube's faces in two colours

Over the 24 rotations: the identity fixes $2^6 = 64$; the 6 quarter turns about face axes have
cycles (top)(bottom)(four sides), so fix $2^3$; the 3 half turns about face axes fix $2^4$; the 8
rotations about vertex diagonals have two 3-cycles and fix $2^2$; the 6 half turns about edge
axes have three 2-cycles and fix $2^3$. The count is
$(64 + 48 + 48 + 32 + 48)/24 = 240/24 = 10$. With three colours the same table gives 57.

### (d) The class equation of $S_4$

Conjugacy classes in $S_n$ are cycle types (relabelling the points conjugates). In $S_4$:
$e$ (1), transpositions (6), double transpositions (3), 3-cycles (8), 4-cycles (6), so
$24 = 1 + 3 + 6 + 6 + 8$. Each size divides 24, as orbit–stabiliser requires: a 3-cycle has
centraliser of order $24/8 = 3$, its own powers.

## 5. Faded example

How many ways are there to colour the 4 corners of a square with 3 colours, up to the 8 symmetries of $D_4$?

1. Identity: $3^4 = 81$. Turns by $\pm 90°$: one 4-cycle of corners, $3^1$ each.
2. Turn by $180°$: two 2-cycles, $3^2 = 9$. Two diagonal flips: each fixes 2 corners and swaps 2, so 3 cycles, $3^3 = 27$ each.
3. Two flips through edge midpoints: two 2-cycles, $3^2 = 9$ each.

Now you: add up and divide by 8. *(Answer: $(81 + 6 + 9 + 54 + 18)/8 = 168/8 = 21$.)*

## 6. Quick checks

1. A group of order 35 acts on a set of 9 points. Why is some point fixed?
   *(Orbit sizes divide 35 and are at most 9, so they are 1, 5 or 7. Since $9$ is not of the form
   $5a + 7b$, some orbit has size 1.)*
2. What is the stabiliser of the coset $aH$ under left multiplication? *($aHa^{-1}$.)*
3. A group of order 8 acts on a set of 5 points. Why is some point fixed? *(Orbits have size 1, 2,
   4 or 8; the sizes sum to 5, which is odd, so some orbit has size 1.)*
4. Why is a group of order $p^2$ abelian? *(Its centre is nontrivial, so $G/Z(G)$ has order 1 or $p$ and is cyclic: Corollary 7.)*

## 7. Theory

**Lemma 5 (fixed points of $p$-groups).** If a group $P$ of order $p^k$ acts on a finite set $X$,
then $|X| \equiv |X^P| \pmod p$, where $X^P$ is the set of points fixed by all of $P$.

*Proof.* Orbits have sizes dividing $p^k$, so each is 1 or a multiple of $p$. The orbits of size 1
are exactly the points of $X^P$. $\square$

**Theorem 6 (class equation).** Let $x_1, \ldots, x_r$ represent the conjugacy classes of size $> 1$. Then
$$|G| = |Z(G)| + \sum_{i=1}^r [G : C_G(x_i)].$$

*Proof.* The classes partition $G$; the classes of size 1 are the elements of $Z(G)$; a class has size
$[G : C_G(x)]$ by orbit–stabiliser. $\square$

**Corollary 7.** A nontrivial $p$-group has a nontrivial centre. Groups of order $p^2$ are abelian.

*Proof.* Apply Lemma 5 to $P$ acting on itself by conjugation: $|Z(P)| \equiv |P| \equiv 0 \pmod p$,
and $e \in Z(P)$, so $|Z(P)| \ge p$. For $|P| = p^2$: $P/Z(P)$ has order 1 or $p$, hence is cyclic,
hence $P$ is abelian (a group whose quotient by its centre is cyclic is abelian; Exercise QU.10 of
the quotients chapter). $\square$

**Theorem 8 (Cauchy).** If $p$ divides $|G|$, then $G$ has an element of order $p$.

*Proof (McKay).* Let $X = \{(g_1, \ldots, g_p) \in G^p : g_1g_2\cdots g_p = e\}$. The first $p-1$
entries are free and determine the last, so $|X| = |G|^{p-1} \equiv 0 \pmod p$. The cyclic group
$\mathbb Z_p$ acts on $X$ by rotating the entries (if $g_1\cdots g_p = e$ then
$g_2\cdots g_pg_1 = g_1^{-1}eg_1 = e$). Fixed points are constant tuples $(g, \ldots, g)$ with $g^p = e$.
By Lemma 5 their number is $\equiv 0 \pmod p$; it is at least 1 ($g = e$), so it is at least $p$,
and some $g \ne e$ has $g^p = e$. $\square$

### The Sylow theorems

Write $|G| = p^km$ with $p \nmid m$. A *Sylow $p$-subgroup* is a subgroup of order $p^k$;
$\operatorname{Syl}_p(G)$ is the set of them and $n_p = |\operatorname{Syl}_p(G)|$.

**Lemma 9.** $\binom{p^km}{p^k} \equiv m \pmod p$; in particular it is not divisible by $p$.

*Proof.* In $\mathbb F_p[x]$, $(1+x)^{p} = 1 + x^p$ (the middle binomial coefficients are divisible
by $p$), so $(1+x)^{p^km} = (1 + x^{p^k})^m$. Compare coefficients of $x^{p^k}$: the left gives
$\binom{p^km}{p^k}$, the right gives $\binom{m}{1} = m$. $\square$

**Theorem 10 (Sylow I: existence).** $G$ has a subgroup of order $p^k$.

*Proof (Wielandt).* Let $G$ act by left multiplication on the set $\mathcal X$ of all subsets of $G$
of size $p^k$. By Lemma 9, $|\mathcal X|$ is not divisible by $p$, so some orbit $\mathcal O$ has
size not divisible by $p$. Take $S \in \mathcal O$ and $H = G_S = \{g : gS = S\}$. Then
$|H| = |G|/|\mathcal O|$ is divisible by $p^k$ (all the $p$'s of $|G|$ are in $|H|$). On the other
hand, for $s \in S$ the map $h \mapsto hs$ sends $H$ injectively into $S$ (since $hS = S$), so
$|H| \le |S| = p^k$. Hence $|H| = p^k$. $\square$

**Theorem 11 (Sylow II: conjugacy).** If $P$ is a Sylow $p$-subgroup and $Q$ is any $p$-subgroup,
then $Q \subseteq gPg^{-1}$ for some $g$. In particular all Sylow $p$-subgroups are conjugate.

*Proof.* Let $Q$ act on $G/P$ by left multiplication. $|G/P| = m \not\equiv 0 \pmod p$, so by
Lemma 5 there is a fixed coset $gP$: $qgP = gP$ for all $q \in Q$, i.e. $g^{-1}qg \in P$, i.e.
$Q \subseteq gPg^{-1}$. If $|Q| = p^k$, equality holds by counting. $\square$

**Theorem 12 (Sylow III: counting).** $n_p = [G : N_G(P)]$ for any $P \in \operatorname{Syl}_p(G)$;
hence $n_p \mid m$. Moreover $n_p \equiv 1 \pmod p$.

*Proof.* $G$ acts on $\operatorname{Syl}_p(G)$ by conjugation, transitively by Theorem 11, with
stabiliser $N_G(P)$; orbit–stabiliser gives $n_p = [G : N_G(P)]$, which divides
$[G : P] = m$ because $P \le N_G(P)$. For the congruence, let $P$ itself act on
$\operatorname{Syl}_p(G)$ by conjugation. If $Q$ is fixed, then $P \le N_G(Q)$, and $P$, $Q$ are
Sylow subgroups of $N_G(Q)$, hence conjugate in $N_G(Q)$ by Theorem 11; but $Q$ is normal in
$N_G(Q)$, so $P = Q$. The only fixed point is $P$, and Lemma 5 gives $n_p \equiv 1 \pmod p$. $\square$

**Corollary 13.** $P \in \operatorname{Syl}_p(G)$ is normal iff $n_p = 1$. A normal Sylow subgroup is the
unique subgroup of its order, and every $p$-subgroup lies in it.

**Theorem 14 (groups of order $pq$).** Let $p < q$ be primes with $p \nmid q - 1$. Then every group of
order $pq$ is cyclic.

*Proof.* $n_q \mid p$ and $n_q \equiv 1 \pmod q$; since $p < q$, $n_q = 1$. $n_p \mid q$ and
$n_p \equiv 1 \pmod p$; $n_p = q$ would need $p \mid q - 1$, so $n_p = 1$. Let $P = \langle a\rangle$,
$Q = \langle b\rangle$ be the normal Sylow subgroups. $P \cap Q = \{e\}$ (orders coprime). The
commutator $aba^{-1}b^{-1}$ lies in $P$ (as $ba^{-1}b^{-1} \in P$) and in $Q$ (as $aba^{-1} \in Q$), so it
is $e$: $a$ and $b$ commute. Then $ab$ has order $pq$ and generates $G$. $\square$

So groups of order 15, 33, 35, 51, 65, 77, 85, 87, 91, 95 are all cyclic. When $p \mid q - 1$ there
is also a non-abelian group, such as $S_3$ ($6 = 2\cdot3$) or the group of order 21 generated by
$x \mapsto 2x$ and $x \mapsto x + 1$ on $\mathbb Z_7$.

### Going deeper

- **Simplicity tests.** Sylow III rules out many orders for simple groups. Order 12: $n_3 \in \{1, 4\}$;
  if $n_3 = 4$ there are $4 \cdot 2 = 8$ elements of order 3, leaving 4 elements, exactly one Sylow
  2-subgroup, which is then normal. So no group of order 12 is simple. Similar counting shows the
  smallest non-abelian simple group has order 60.
- **Pólya enumeration** refines Burnside by weighting colourings: replacing $c^{j(g)}$ by the
  *cycle index* $\prod_i (x_1^i + x_2^i + \cdots)^{j_i(g)}$ counts orbits with a given number of
  each colour.
- **Actions and representations.** A linear action on a vector space is a representation; the
  permutation action on $\mathbb R^X$ is the first example, and its character is $g \mapsto |X^g|$, so
  Burnside's lemma says the trivial representation appears in it once per orbit.

## 8. Pitfalls

- **Dividing instead of averaging.** The number of orbits is $|X|/|G|$ only when every stabiliser
  is trivial (a *free* action).
- **Left actions and the inverse.** Defining $(g\cdot c)(y) = c(g\cdot y)$ for colourings gives a
  *right* action ($g\cdot(h\cdot c) = (hg)\cdot c$). It still has the same orbits, but compositions come out
  in the wrong order.
- **Sylow III constrains, it does not decide.** $n_2 \in \{1, 3\}$ is allowed for order 12 and both occur
  ($\mathbb Z_{12}$ and $A_4$). It is a list of possibilities.
- **"Every divisor gives a subgroup" is false.** Sylow gives subgroups of prime-power order only
  (all prime powers dividing $|G|$, in fact), and $A_4$ has no subgroup of order 6.

## 9. Simulation

[`sims/actions.py`](sims/actions.py) counts necklaces by brute force and by Burnside (14 and 13 for
six beads, 92 for three colours under $D_6$), checks orbit $\times$ stabiliser $= 8$ for all 512
patterns on a $3\times3$ grid and that there are 102 patterns up to symmetry, builds the cube's
rotation group and counts face colourings (10 and 57), computes the class sizes of $D_4$ and $S_4$,
counts the Sylow subgroups of $S_4$ (3 of order 8, 4 of order 3) and of $A_5$ (6 and 10), and lists the
values of $n_p$ allowed by Sylow III for several orders.

## 12. Connections

- ← <Ref to="math/algebra/quotients-and-isomorphism-theorems">Quotient groups</Ref>: cosets of a stabiliser, normalisers, and normal Sylow subgroups.
- → <Ref to="ml/arch/equivariant-networks">Equivariant networks</Ref>: a layer $f$ is equivariant if $f(g\cdot x) = g\cdot f(x)$; averaging over a group orbit (the "Reynolds operator") makes a function invariant, the same averaging as in Burnside's lemma.
- → <a href="/math/algebra/representation-theory/">Representation theory</a>: linear actions, characters and the orthogonality that generalises Burnside.
- → <a href="/math/algebra/galois-theory/">Galois theory</a>: the Galois group acts on the roots of a polynomial.

### Further reading

- Artin, *Algebra*, ch. 6–7: symmetry, actions, counting formulas, and the Sylow theorems.
- Dummit and Foote, *Abstract Algebra*, ch. 4: everything here plus automorphism groups and $A_n$.
- Carter, *Visual Group Theory*, ch. 9: actions and Sylow by pictures.
