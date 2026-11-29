# Category theory

The tour defined categories and functors, natural transformations, universal properties and adjunctions, and met the Yoneda
lemma. This text proves that functors preserve isomorphisms, that objects with a universal property are unique up to unique
isomorphism, that a natural transformation with invertible components is a natural isomorphism, the Yoneda lemma and its
embedding, the hom-set and unit–counit descriptions of adjunctions and their equivalence, uniqueness of adjoints, and that right
adjoints preserve limits. It also treats the double-dual example and the absence of a natural isomorphism $V \cong V^*$.

Notation: composition is $g \circ f$ or $gf$; $\mathrm{Hom}_{\mathcal C}(A, B)$ or $\mathcal C(A, B)$ is the set of arrows; $\mathcal C^{\mathrm{op}}$ has the same objects with arrows reversed.
Groups and homomorphisms are from <Ref to="math/algebra/groups">Groups</Ref>; modules, tensor products and Hom from <Ref to="math/algebra/modules">Modules</Ref>.

## 1. Hook: proving things once

Every algebra course proves the first isomorphism theorem three times: for groups, rings and modules. Every topology course
proves that homotopy-invariant constructions give invariants. Every analyst knows that the product of two spaces is "the
universal one". Category theory isolates what these arguments use, which is only how maps compose, and proves the general fact
once. It also gives precise meanings to words mathematicians used informally for a century: *canonical*, *natural*, *free*,
*the same construction*.

## 2. Intuition: know a thing by its relationships

In a category you are not allowed to look inside objects, only at arrows. That sounds like a handicap, but it isn't: a set is
determined up to isomorphism by the maps from a one-point set into it (its elements); a group is determined by the homomorphisms
into it from $\mathbb Z$; an object of any category is determined by all maps into it (Yoneda). Constructions are described not by
recipes but by the maps they classify: the product classifies pairs of maps, the free group classifies functions on generators,
the tensor product classifies bilinear maps. Two constructions that classify the same thing are the same.

## 3. Definitions

**Definition 1 (category).** A category $\mathcal C$ consists of a class of objects; sets $\mathcal C(A, B)$; composition maps $\mathcal C(B, C)\times\mathcal C(A, B) \to \mathcal C(A, C)$,
$(g, f) \mapsto gf$, associative; and identities $1_A \in \mathcal C(A, A)$ with $f1_A = f = 1_Bf$. An arrow $f: A \to B$ is an *isomorphism* if some $g: B \to A$ has
$gf = 1_A$, $fg = 1_B$.

**Definition 2 (functor).** A (covariant) functor $F: \mathcal C \to \mathcal D$ assigns $FA$ to each object and $Ff: FA \to FB$ to each $f: A \to B$, with $F(gf) = F(g)F(f)$
and $F(1_A) = 1_{FA}$. A contravariant functor is a functor $\mathcal C^{\mathrm{op}} \to \mathcal D$. $F$ is *faithful* (*full*) if each $\mathcal C(A, B) \to \mathcal D(FA, FB)$ is injective (surjective).

**Definition 3 (natural transformation).** For $F, G: \mathcal C \to \mathcal D$, a family $\eta_A: FA \to GA$ with $G(f)\eta_A = \eta_BF(f)$ for all $f: A \to B$. It is a *natural
isomorphism* if every $\eta_A$ is an isomorphism. An *equivalence* of categories is a pair $F: \mathcal C \to \mathcal D$, $G: \mathcal D \to \mathcal C$ with $GF \cong 1$ and $FG \cong 1$.

**Definition 4 (limits).** A *diagram* is a functor $D: \mathcal J \to \mathcal C$. A *cone* on $D$ is an object $L$ with arrows $\lambda_j: L \to Dj$ such that $D(u)\lambda_j = \lambda_k$ for
every $u: j \to k$. A *limit* is a terminal cone: every cone $(X, \xi)$ has a unique $h: X \to L$ with $\lambda_jh = \xi_j$. Colimits are limits in $\mathcal C^{\mathrm{op}}$.
Products ($\mathcal J$ discrete), terminal objects ($\mathcal J$ empty), equalisers and kernels ($\bullet \rightrightarrows \bullet$) and pullbacks ($\bullet \to \bullet \leftarrow \bullet$) are limits.

**Definition 5 (adjunction).** $F: \mathcal C \to \mathcal D$ is *left adjoint* to $G: \mathcal D \to \mathcal C$, $F \dashv G$, if there are bijections $\phi_{A, B}: \mathcal D(FA, B) \to \mathcal C(A, GB)$ natural in $A$ and $B$:
$\phi(g\circ k\circ Fa) = Gg\circ\phi(k)\circ a$ for $a: A' \to A$, $g: B \to B'$.

**Definition 6 (representable).** $F: \mathcal C \to \mathbf{Set}$ is *representable* if $F \cong \mathcal C(A, -)$ for some $A$; the pair $(A, x)$ with $x \in FA$ corresponding to $1_A$ is a
*universal element*.

## 4. Worked examples

### (a) The divisor poset

The divisors of 60 with an arrow $a \to b$ iff $a \mid b$ form a category: composition is transitivity, identities are reflexivity. Products are
gcds: $d \to a$ and $d \to b$ means $d$ is a common divisor, and the universal common divisor, through which all others factor, is $\gcd(a, b)$.
Coproducts are lcms, the terminal object is 60, the initial object is 1. Every diagram commutes (there is at most one arrow
between two objects), so a poset is the simplest place to check categorical definitions.

### (b) Products in $\mathbf{Set}$, $\mathbf{Grp}$, $\mathbf{Top}$

In $\mathbf{Set}$, $A \times B$ with the projections: given $f: X \to A$, $g: X \to B$, $h(x) = (f(x), g(x))$ is the unique map. In $\mathbf{Grp}$, the same set with
componentwise multiplication, and $h$ is a homomorphism if $f, g$ are. In $\mathbf{Top}$, the product topology: the coarsest topology making the
projections continuous, which is exactly what makes $h$ continuous iff $f$ and $g$ are. The box topology on an infinite product is not
the product in $\mathbf{Top}$.

### (c) The double dual

For finite-dimensional $V$ over $k$, $\mathrm{ev}_V(v)(\phi) = \phi(v)$. For $f: V \to W$, $f^{**}(\xi) = \xi \circ f^*$, and $f^{**}(\mathrm{ev}_V(v))(\psi) = \mathrm{ev}_V(v)(\psi f) = \psi(f(v)) = \mathrm{ev}_W(f(v))(\psi)$.
So $f^{**}\circ\mathrm{ev}_V = \mathrm{ev}_W\circ f$: naturality. Each $\mathrm{ev}_V$ is injective, and $\dim V^{**} = \dim V$, so it is a natural isomorphism. In contrast, $V \mapsto V^*$ is
contravariant, so a "natural isomorphism $1 \Rightarrow (-)^*$" is not even well typed; and even on the category of spaces and isomorphisms, no
family $V \cong V^*$ commutes with all automorphisms (Exercise CT.9).

### (d) Free and forgetful

The free group $F(S)$ on a set $S$, with $\iota: S \to F(S)$, has the universal property: every function $f: S \to H$ to a group extends uniquely to
a homomorphism $\bar f: F(S) \to H$. That is the bijection $\mathbf{Grp}(F(S), H) \cong \mathbf{Set}(S, UH)$, natural in $S$ and $H$, where $U$ forgets: $F \dashv U$. The
same shape gives free monoids (lists), free vector spaces, polynomial rings ($k[x_1, \ldots, x_n]$ is the free commutative $k$-algebra), and free
modules.

## 5. Faded example

Show that the product of two objects is unique up to unique isomorphism.

1. Let $(P, p_A, p_B)$ and $(Q, q_A, q_B)$ both be products of $A$ and $B$.
2. Apply $P$'s universal property to the pair $(q_A, q_B)$: there is a unique $h: Q \to P$ with $p_Ah = q_A$, $p_Bh = q_B$. Symmetrically there is a unique $k: P \to Q$ with
   $q_Ak = p_A$, $q_Bk = p_B$.
3. Then $hk: P \to P$ satisfies $p_Ahk = q_Ak = p_A$ and $p_Bhk = p_B$. But $1_P$ satisfies the same equations, and the universal property of $P$ applied to
   $(p_A, p_B)$ says there is only one such arrow. So $hk = 1_P$. Likewise $kh = 1_Q$.

Now you: show that a terminal object, if it exists, is unique up to unique isomorphism. *(If $T, T'$ are terminal, there are unique
arrows $T \to T'$ and $T' \to T$; their composite $T \to T$ must be the unique arrow $T \to T$, which is $1_T$.)*

## 6. Quick checks

1. Is the map $\mathbf{Grp} \to \mathbf{Set}$ forgetting the operation a functor? Faithful? Full? *(Yes; faithful, since homomorphisms are determined by their functions; not full: not every function is a homomorphism.)*
2. What are the arrows of a group viewed as a one-object category? *(Its elements; composition is multiplication; all arrows are isomorphisms.)*
3. What is a functor between two groups viewed as categories? *(A homomorphism.)* A natural transformation between two such functors? *(An element $h$ of the target with $g(x) = h\,f(x)\,h^{-1}$ for all $x$: a conjugation.)*
4. What is the coproduct in $\mathbf{Ab}$? *(The direct sum $A \oplus B$, with the inclusions; for finitely many objects it is also the product.)*

## 7. Theory

**Proposition 1.** A functor sends isomorphisms to isomorphisms. If $F$ is full and faithful, then $FA \cong FB$ implies $A \cong B$.

*Proof.* If $gf = 1$ and $fg = 1$, then $F(g)F(f) = F(gf) = F(1) = 1$ and likewise. For the second, let $u: FA \to FB$ be an isomorphism with inverse $v$; by
fullness $u = Ff$, $v = Fg$; then $F(gf) = vu = 1 = F(1_A)$, and by faithfulness $gf = 1_A$; similarly $fg = 1_B$. $\square$

**Proposition 2.** A natural transformation $\eta: F \Rightarrow G$ whose components are all isomorphisms has a natural inverse $\eta^{-1}$, $(\eta^{-1})_A = (\eta_A)^{-1}$.

*Proof.* From $G(f)\eta_A = \eta_BF(f)$, multiply by $\eta_B^{-1}$ on the left and $\eta_A^{-1}$ on the right: $\eta_B^{-1}G(f) = F(f)\eta_A^{-1}$. $\square$

**Proposition 3 (uniqueness of limits).** If $(L, \lambda)$ and $(L', \lambda')$ are limits of $D$, there is a unique isomorphism $h: L' \to L$ with $\lambda_jh = \lambda'_j$ for all $j$.

*Proof.* The argument of §5, with a cone in place of a pair of arrows: a limit is a terminal object in the category of cones on $D$, and
terminal objects are unique up to unique isomorphism. $\square$

**Theorem 4 (Yoneda).** For $F: \mathcal C \to \mathbf{Set}$ and an object $A$, the map $\Phi: \mathrm{Nat}(\mathcal C(A, -), F) \to FA$, $\Phi(\eta) = \eta_A(1_A)$, is a bijection, with inverse
$x \mapsto \eta^x$, $\eta^x_B(f) = F(f)(x)$. It is natural in $A$ and in $F$.

*Proof.* $\eta^x$ is natural: for $g: B \to C$ and $f: A \to B$, $\eta^x_C(gf) = F(gf)(x) = F(g)(F(f)(x)) = F(g)(\eta^x_B(f))$. $\Phi(\eta^x) = F(1_A)(x) = x$. Conversely, for any natural $\eta$
and $f: A \to B$, naturality applied to $1_A$ gives $\eta_B(f\circ1_A) = F(f)(\eta_A(1_A))$, i.e. $\eta = \eta^{\Phi(\eta)}$: a natural transformation out of a representable
functor is determined by where it sends the identity. Naturality in $A$ and $F$ is a similar one-line check. $\square$

**Corollary 5 (Yoneda embedding).** The functor $\mathcal C^{\mathrm{op}} \to [\mathcal C, \mathbf{Set}]$, $A \mapsto \mathcal C(A, -)$, is full and faithful. Hence $\mathcal C(A, -) \cong \mathcal C(B, -)$ implies $A \cong B$,
and a representing object of a representable functor is unique up to unique isomorphism.

*Proof.* Take $F = \mathcal C(B, -)$ in Theorem 4: $\mathrm{Nat}(\mathcal C(A, -), \mathcal C(B, -)) \cong \mathcal C(B, A)$, and the bijection sends $f: B \to A$ to precomposition with $f$. Apply
Proposition 1. $\square$

Universal properties are representability statements. The product $A \times B$ represents $X \mapsto \mathcal C(X, A)\times\mathcal C(X, B)$ (contravariantly); the free group
on $S$ represents $H \mapsto \mathbf{Set}(S, UH)$; the tensor product $M \otimes N$ represents bilinear maps out of $M \times N$. Corollary 5 is then the general
reason each is unique.

**Theorem 6 (unit and counit).** An adjunction $F \dashv G$ determines natural transformations $\eta: 1_{\mathcal C} \Rightarrow GF$ (unit) and $\varepsilon: FG \Rightarrow 1_{\mathcal D}$ (counit), with
$\eta_A = \phi(1_{FA})$ and $\varepsilon_B = \phi^{-1}(1_{GB})$, satisfying the triangle identities $\varepsilon_{FA}\circ F(\eta_A) = 1_{FA}$ and $G(\varepsilon_B)\circ\eta_{GB} = 1_{GB}$. Conversely, $\eta, \varepsilon$ satisfying the triangle
identities define an adjunction by $\phi(k) = G(k)\eta_A$, $\phi^{-1}(h) = \varepsilon_BF(h)$.

*Proof.* Naturality of $\phi$ gives $\phi(k) = \phi(k\circ1_{FA}) = G(k)\phi(1_{FA}) = G(k)\eta_A$, and similarly $\phi^{-1}(h) = \varepsilon_BF(h)$. Then $1_{FA} = \phi^{-1}(\phi(1_{FA})) = \phi^{-1}(\eta_A) = \varepsilon_{FA}F(\eta_A)$,
and the other triangle identity is the same computation with $\phi(\phi^{-1}(1_{GB}))$. Naturality of $\eta$ and $\varepsilon$ follows from naturality of $\phi$. Conversely, the
triangle identities make $k \mapsto G(k)\eta_A$ and $h \mapsto \varepsilon_BF(h)$ mutually inverse: $\varepsilon_BF(G(k)\eta_A) = \varepsilon_BFG(k)F(\eta_A) = k\,\varepsilon_{FA}F(\eta_A) = k$ by naturality of $\varepsilon$, and symmetrically. $\square$

For free ⊣ forgetful on groups, $\eta_S: S \to UF(S)$ includes the generators and $\varepsilon_H: F(UH) \to H$ evaluates a word in the elements of $H$. For
currying, $\eta_A: A \to (A\times X)^X$ is $a \mapsto (x \mapsto (a, x))$ and $\varepsilon_B: B^X\times X \to B$ is evaluation.

**Proposition 7 (adjoints are unique).** If $F \dashv G$ and $F \dashv G'$, then $G \cong G'$ naturally.

*Proof.* $\mathcal C(A, GB) \cong \mathcal D(FA, B) \cong \mathcal C(A, G'B)$ naturally in $A$, so $\mathcal C(-, GB) \cong \mathcal C(-, G'B)$, and by Yoneda $GB \cong G'B$; naturality in $B$ makes these
isomorphisms natural. $\square$

**Theorem 8 (RAPL).** Right adjoints preserve limits: if $G$ has a left adjoint and $(L, \lambda)$ is a limit of $D: \mathcal J \to \mathcal D$, then $(GL, G\lambda)$ is a limit of $GD$. Dually,
left adjoints preserve colimits.

*Proof.* Cones from $A$ over $GD$ correspond, through $\phi$ applied componentwise, to cones from $FA$ over $D$ (naturality of $\phi$ in $B$ makes the cone
conditions match). Those correspond to arrows $FA \to L$ (universality of $L$), hence to arrows $A \to GL$. Tracing the bijections shows the cone
corresponding to $h: A \to GL$ is $G(\lambda)h$, so $(GL, G\lambda)$ is universal. $\square$

Consequences: the forgetful functor $\mathbf{Grp} \to \mathbf{Set}$ preserves products and equalisers, so the underlying set of a product group is the
product set; $-\otimes N$, a left adjoint of $\mathrm{Hom}(N, -)$, preserves direct sums and cokernels, which is right exactness; $\mathrm{Hom}(N, -)$ preserves
kernels, which is left exactness. The failure of exactness on the other side is what [homological algebra](/math/algebra/homological-algebra/)
measures. And since the free group functor preserves coproducts, $F(S \sqcup T) \cong F(S) * F(T)$.

**Theorem 9 (equivalence).** A functor $F$ is part of an equivalence of categories iff it is full, faithful and essentially surjective (every object of
$\mathcal D$ is isomorphic to some $FA$).

*Proof sketch.* Necessity: from $GF \cong 1$ and $FG \cong 1$, $F$ is faithful and essentially surjective, and by symmetry $G$ is faithful, which
gives fullness of $F$. Sufficiency: for each $B$ choose $GB$ and an isomorphism $\varepsilon_B: FGB \to B$ (choice); define $G$ on arrows by full faithfulness,
$G(g)$ = the unique arrow with $FG(g) = \varepsilon^{-1}g\varepsilon$. Then $\varepsilon$ is natural, and $\eta_A$ is the unique arrow with $F(\eta_A) = \varepsilon_{FA}^{-1}$. $\square$

Example: the category of finite-dimensional vector spaces over $k$ is equivalent to the category whose objects are $0, 1, 2, \ldots$ and whose arrows
$m \to n$ are $n\times m$ matrices. Linear algebra with bases and without them is the same theory.

## 8. Pitfalls

- **Naturality has to hold for every arrow.** Sort commutes with every monotone $f$, which is why testing one function is never enough; naturality is a statement about all of them.
- **Isomorphic is not equal, and "the" product is a choice.** Statements should be invariant under isomorphism ("evil" statements, like $A \times (B \times C) = (A \times B) \times C$, are not).
- **Not every functor reflects isomorphisms.** The forgetful functor $\mathbf{Top} \to \mathbf{Set}$ sends the identity $(\mathbb R, \text{discrete}) \to (\mathbb R, \text{usual})$ to a bijection, but it is not a homeomorphism.
- **Size.** The objects of $\mathbf{Set}$ do not form a set. Categories are taken to be *locally small* (each $\mathcal C(A, B)$ a set); the functor category $[\mathcal C, \mathbf{Set}]$ is then well behaved only for small $\mathcal C$, a detail Yoneda's statement quietly needs.
- **Products depend on the category.** In $\mathbf{Ab}$ the coproduct of $A$ and $B$ is $A \oplus B$; in $\mathbf{Grp}$ it is the free product $A * B$, which is infinite even for $\mathbb Z/2 * \mathbb Z/2$.
- **Contravariant functors reverse arrows**, so a natural transformation must compare functors of the same variance.

## 9. Simulation

[`sims/categories.py`](sims/categories.py) checks, by brute force over all objects, that in the divisor poset of 60 the terminal cones are gcds and the initial cocones lcms; that
pairing $\mathbf{Set}(X, A)\times\mathbf{Set}(X, B) \to \mathbf{Set}(X, A\times B)$ and currying $\mathbf{Set}(A\times X, B) \to \mathbf{Set}(A, B^X)$ are bijections on small sets; that reverse, take 2 and
$xs \mathbin{+\!\!+} xs$ commute with map $f$ for four functions on 300 random lists, while sort and "remove the 1s" do not; the functor laws for List; Yoneda in a poset,
and for the monoid $(\mathbb Z/6, \cdot)$, that the maps commuting with the action are exactly the 6 multiplications; the free-monoid adjunction for $\{a, b\} \to \mathbb Z/4$;
and three poset adjunctions (multiplication and division by $d$, floor and ceiling).

## 12. Connections

- ← <Ref to="math/algebra/groups">Groups</Ref>: products, kernels, free groups and homomorphisms, the first examples.
- ← <Ref to="math/algebra/modules">Modules</Ref>: Hom, tensor products, direct sums, and the tensor–Hom adjunction.
- → <Ref to="math/topology/fundamental-group">The fundamental group</Ref>: $\pi_1$ is a functor, which is why it is an invariant.
- → <Ref to="computing/programming/functional-programming">Functional programming</Ref>: map is a functor, polymorphic functions are natural transformations, monads come from adjunctions.
- → [Homological algebra](/math/algebra/homological-algebra/): exactness of Hom and ⊗ and their derived functors.

### Further reading

- Leinster, *Basic Category Theory*, ch. 1–4: categories, functors, adjunctions, Yoneda and limits, short and clear.
- Riehl, *Category Theory in Context*, ch. 1–4: the same material with examples from across pure mathematics.
- Mac Lane, *Categories for the Working Mathematician*, ch. I–IV: the founding text.
- Milewski, *Category Theory for Programmers*, Part One: functors, natural transformations and Yoneda in code.
