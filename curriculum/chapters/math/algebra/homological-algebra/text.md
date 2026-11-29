# Homological algebra

The tour defined chain complexes and their homology, met exact sequences and the snake lemma, and built Ext and Tor from free
resolutions. This text proves that homology is a functor invariant under chain homotopy, the rank formula and Euler characteristic,
the snake lemma and the long exact homology sequence, the five lemma, the exactness properties of Hom and ⊗, the comparison theorem
that makes derived functors well defined, and computes Ext and Tor over $\mathbb Z$. It then states and sketches the classification of
extensions by $\mathrm{Ext}^1$ and the universal coefficient theorems.

Notation: $R$ is a commutative ring and modules are $R$-modules; $\mathbb Z$-modules are abelian groups. $M[m] = \{x \in M : mx = 0\}$. Modules, free modules,
Hom and $\otimes$ are from <Ref to="math/algebra/modules">Modules</Ref>; functors, natural transformations and adjunctions from
<Ref to="math/algebra/category-theory">Category theory</Ref>; kernels, images and rank from <Ref to="math/linalg/subspaces-and-rank">Subspaces and rank</Ref>.

## 1. Hook: measuring failure

Many constructions almost preserve structure. Taking invariants of a group action, global sections of a sheaf, homomorphisms
into a module, or tensoring with a module each turns short exact sequences into sequences that are exact except at one end.
The defect is a computable invariant, and it is usually the interesting part. Homological algebra supplies the uniform recipe for
computing the defect: resolve, apply, take homology. It also supplies the long exact sequences that connect the defects to each
other. The same recipe gives topological homology, group cohomology, sheaf cohomology, and the syzygies of polynomial ideals.

## 2. Intuition: cycles modulo boundaries

In a simplicial complex, a 1-cycle is a closed loop of edges, and it bounds if it is the edge of a union of triangles. Loops that
don't bound detect holes. Abstractly, whenever $d^2 = 0$, everything in the image of $d$ is killed by $d$, and the question is whether
everything killed by $d$ is in the image. Exactness says yes, and homology lists the exceptions. A resolution replaces a module
by an exact complex of free modules, which are easy to map out of. Applying a functor to the resolution keeps $d^2 = 0$ but can
destroy exactness, and the homology that appears is the derived functor.

## 3. Definitions

**Definition 1 (complexes).** A *chain complex* $(C_\bullet, d)$ is a family of modules $C_k$, $k \in \mathbb Z$, with $d_k: C_k \to C_{k-1}$ and $d_{k-1}d_k = 0$. $Z_k = \ker d_k$,
$B_k = \operatorname{im}d_{k+1}$, $H_k(C) = Z_k/B_k$. A *cochain complex* has $d: C^k \to C^{k+1}$ and cohomology $H^k$. $C_\bullet$ is *exact* (*acyclic*) if all $H_k = 0$.

**Definition 2 (chain maps and homotopies).** A *chain map* $f: C_\bullet \to D_\bullet$ is a family $f_k: C_k \to D_k$ with $df = fd$. A *chain homotopy* between $f$ and $g$
is a family $h_k: C_k \to D_{k+1}$ with $f - g = dh + hd$. $f$ is a *homotopy equivalence* if there is $g$ with $gf \simeq 1$ and $fg \simeq 1$.

**Definition 3 (exactness of functors).** An additive functor $F$ is *exact* if it sends short exact sequences to short exact sequences, *left exact*
if $0 \to A \to B \to C \to 0$ exact implies $0 \to FA \to FB \to FC$ exact, and *right exact* if it implies $FA \to FB \to FC \to 0$ exact.

**Definition 4 (projective, resolution).** $P$ is *projective* if $\mathrm{Hom}(P, -)$ is exact; free modules are projective. A *projective resolution* of $M$ is an
exact complex $\cdots \to P_2 \to P_1 \to P_0 \xrightarrow{\epsilon} M \to 0$ with each $P_i$ projective. Every module has a free one: map a free module onto $M$, then onto
the kernel, and so on.

**Definition 5 (Ext and Tor).** With $P_\bullet \to M$ a projective resolution, $\mathrm{Tor}_n(M, N) = H_n(P_\bullet\otimes N)$ and $\mathrm{Ext}^n(M, N) = H^n(\mathrm{Hom}(P_\bullet, N))$, the
complexes being taken without the $M$ term.

## 4. Worked examples

### (a) Homology by ranks

For the boundary of a tetrahedron over $\mathbb Q$: $\dim C_0, C_1, C_2 = 4, 6, 4$, $\operatorname{rank}d_1 = 3$ (the 1-skeleton is connected), $\operatorname{rank}d_2 = 3$ (the four
boundaries satisfy one relation, their alternating sum). So $\dim H_0 = 4 - 0 - 3 = 1$, $\dim H_1 = 6 - 3 - 3 = 0$, $\dim H_2 = 4 - 3 - 0 = 1$: a sphere. Filling in
the solid tetrahedron adds $C_3 = \mathbb Q$ with $d_3$ injective, and $H_2$ becomes $0$.

### (b) Tor and Ext of cyclic groups

Resolve $\mathbb Z/m$ by $0 \to \mathbb Z \xrightarrow{m} \mathbb Z \to \mathbb Z/m \to 0$. Tensoring with $N$ gives $N \xrightarrow{m} N$, so $\mathrm{Tor}_0 = N/mN = \mathbb Z/m\otimes N$ and $\mathrm{Tor}_1(\mathbb Z/m, N) = N[m]$.
$\mathrm{Hom}(-, N)$ gives $N \xrightarrow{m} N$ in the other direction, so $\mathrm{Hom}(\mathbb Z/m, N) = N[m]$ and $\mathrm{Ext}^1(\mathbb Z/m, N) = N/mN$. For $N = \mathbb Z/n$, all four are $\mathbb Z/\gcd(m, n)$.
For $N = \mathbb Z$: $\mathrm{Hom}(\mathbb Z/m, \mathbb Z) = 0$ but $\mathrm{Ext}^1(\mathbb Z/m, \mathbb Z) = \mathbb Z/m$, which is why torsion in homology reappears one degree up in cohomology.

### (c) The connecting map in a concrete case

Apply the snake lemma to multiplication by $n$ on $0 \to \mathbb Z \xrightarrow{m} \mathbb Z \to \mathbb Z/m \to 0$. $\ker$: $0, 0, (\mathbb Z/m)[n]$. $\operatorname{coker}$: $\mathbb Z/n, \mathbb Z/n, \mathbb Z/(m, n)$.
The six-term sequence $0 \to 0 \to 0 \to (\mathbb Z/m)[n] \xrightarrow{\partial} \mathbb Z/n \xrightarrow{m} \mathbb Z/n \to \mathbb Z/\gcd(m, n) \to 0$ identifies $(\mathbb Z/m)[n]$, which has $\gcd(m, n)$ elements, with the kernel of
multiplication by $m$ on $\mathbb Z/n$: both are $\mathrm{Tor}_1(\mathbb Z/m, \mathbb Z/n)$, computed from either side.

### (d) The Koszul complex

$R = k[x, y]$, $k = R/(x, y)$. The complex $0 \to R \xrightarrow{(-y, x)} R^2 \xrightarrow{(x\ y)} R \to k \to 0$ is exact: $(x\ y)$ has image $(x, y)$; its kernel is the pairs $(f, g)$
with $xf = -yg$, so $y \mid f$ by unique factorisation, $(f, g) = h(-y, x)$; and $(-y, x)$ is injective. Tensoring with $k$ kills every map (all entries lie in $(x, y)$),
so $\mathrm{Tor}^R_i(k, k) = k, k^2, k$ for $i = 0, 1, 2$, and $0$ above. The 2 counts the generators of the ideal, the 1 in degree 2 their single relation.

## 5. Faded example

Compute $H_*$ of the complex $0 \to \mathbb Z \xrightarrow{d_2} \mathbb Z^2 \xrightarrow{d_1} \mathbb Z \to 0$ with $d_2 = \begin{pmatrix}2\\0\end{pmatrix}$, $d_1 = (0\ \ 0)$: the cellular chain complex of $\mathbb RP^2 \vee S^1$ (the projective
plane with an extra circle attached at a point).

1. $d_1d_2 = 0$ ✓. $H_0 = \mathbb Z/\operatorname{im}d_1 = \mathbb Z$.
2. $H_1 = \ker d_1/\operatorname{im}d_2 = \mathbb Z^2/\langle(2, 0)\rangle \cong \mathbb Z/2\oplus\mathbb Z$.
3. $H_2 = \ker d_2 = 0$, since $d_2$ is injective.

Now you: compute the homology with $\mathbb Z/2$ coefficients (tensor the complex with $\mathbb Z/2$), and check it against the universal coefficient theorem.
*(Over $\mathbb Z/2$ all maps are $0$: $H_0, H_1, H_2 = \mathbb Z/2, (\mathbb Z/2)^2, \mathbb Z/2$. UCT: $H_2(\,;\mathbb Z/2) = H_2\otimes\mathbb Z/2\oplus\mathrm{Tor}_1(H_1, \mathbb Z/2) = 0\oplus\mathbb Z/2$ ✓; $H_1(\,;\mathbb Z/2) = H_1\otimes\mathbb Z/2\oplus\mathrm{Tor}_1(H_0, \mathbb Z/2) = (\mathbb Z/2)^2\oplus0$ ✓.)*

## 6. Quick checks

1. If $0 \to A \to B \to C \to 0$ is exact with $A, C$ finite, what is $|B|$? *($|A||C|$.)*
2. Is $\mathbb Q$ projective as a $\mathbb Z$-module? *(No: projective $\mathbb Z$-modules are free, and $\mathbb Q$ is not free. It is flat, though.)*
3. Which of $\mathrm{Hom}(\mathbb Z/2, -)$ and $\mathrm{Hom}(-, \mathbb Z/2)$ is covariant? *(The first.)*
4. What is $\mathrm{Tor}_1(\mathbb Z/m, \mathbb Z)$? *($\mathbb Z[m] = 0$: $\mathbb Z$ is free, hence flat.)*

## 7. Theory

**Proposition 1 (homology is a homotopy-invariant functor).** A chain map $f$ induces $H_k(f): H_k(C) \to H_k(D)$, $[z] \mapsto [fz]$, functorially. If $f \simeq g$ then
$H(f) = H(g)$; so homotopy equivalences induce isomorphisms.

*Proof.* $dz = 0 \Rightarrow d(fz) = f(dz) = 0$, and $f(dc) = d(fc)$, so $f$ maps $Z_k \to Z_k$ and $B_k \to B_k$; functoriality is clear. If $f - g = dh + hd$ and $dz = 0$, then
$fz - gz = d(hz)$, a boundary. $\square$

**Proposition 2 (ranks and Euler characteristic).** For a bounded complex of finite-dimensional vector spaces with $r_k = \operatorname{rank}d_k$,
$\dim H_k = \dim C_k - r_k - r_{k+1}$, and $\sum_k(-1)^k\dim C_k = \sum_k(-1)^k\dim H_k$.

*Proof.* $\dim Z_k = \dim C_k - r_k$ (rank–nullity), $\dim B_k = r_{k+1}$. In the alternating sum, each $r_k$ appears in degrees $k$ and $k - 1$ with opposite signs. $\square$

**Lemma 3 (snake lemma).** Given a commutative diagram with exact rows $A \xrightarrow{f} B \xrightarrow{g} C \to 0$ and $0 \to A' \xrightarrow{f'} B' \xrightarrow{g'} C'$, and vertical maps $\alpha, \beta, \gamma$,
there is an exact sequence $\ker\alpha \to \ker\beta \to \ker\gamma \xrightarrow{\partial} \operatorname{coker}\alpha \to \operatorname{coker}\beta \to \operatorname{coker}\gamma$, with $\partial(c) = [f'^{-1}\beta(b)]$ for any $b$ with $g(b) = c$.
If $f$ is injective so is $\ker\alpha \to \ker\beta$; if $g'$ is surjective so is $\operatorname{coker}\beta \to \operatorname{coker}\gamma$.

*Proof.* *$\partial$ is well defined.* $g'\beta(b) = \gamma g(b) = \gamma(c) = 0$, so $\beta(b) = f'(a')$ for a unique $a'$. Another lift $b + f(a)$ changes $a'$ by $\alpha(a)$, which is
$0$ in $\operatorname{coker}\alpha$. *Exactness at $\ker\gamma$.* If $c = g(b)$ with $\beta(b) = 0$, then $a' = 0$. Conversely if $\partial(c) = 0$, $a' = \alpha(a)$; then $b - f(a)$ lifts $c$ and
$\beta(b - f(a)) = f'(a') - f'\alpha(a) = 0$, so $c$ comes from $\ker\beta$. *Exactness at $\operatorname{coker}\alpha$.* $f'(a') = \beta(b)$ is $0$ in $\operatorname{coker}\beta$. Conversely if $f'(a') = \beta(b)$, then
$\gamma(g(b)) = g'f'(a') = 0$, so $c = g(b) \in \ker\gamma$ and $\partial(c) = [a']$. The remaining spots are routine chases of the same kind. $\square$

**Theorem 4 (long exact sequence).** A short exact sequence of complexes $0 \to A_\bullet \to B_\bullet \to C_\bullet \to 0$ gives an exact sequence
$\cdots \to H_k(A) \to H_k(B) \to H_k(C) \xrightarrow{\partial} H_{k-1}(A) \to H_{k-1}(B) \to \cdots$, natural in the short exact sequence.

*Proof.* For each $k$, the rows $A_k/B_k(A) \to B_k/B_k(B) \to C_k/B_k(C) \to 0$ and $0 \to Z_{k-1}(A) \to Z_{k-1}(B) \to Z_{k-1}(C)$ are exact (cokernels of $d_{k+1}$ and kernels of $d_{k-1}$
of exact rows, by the snake lemma applied to $d$), and $d$ maps the first to the second. The kernels of these vertical maps are $H_k$, the
cokernels $H_{k-1}$. Apply Lemma 3. $\square$

**Lemma 5 (five lemma).** In a commutative diagram with exact rows $A_1 \to A_2 \to A_3 \to A_4 \to A_5$ over $B_1 \to \cdots \to B_5$, if the vertical maps 1, 2, 4, 5 are
isomorphisms, so is map 3.

*Proof sketch.* Injectivity uses 2, 4 injective and 1 surjective; surjectivity uses 2, 4 surjective and 5 injective; each is a diagram chase like Lemma 3. $\square$

The five lemma is how long exact sequences prove isomorphisms: a map of spaces that is an isomorphism on homology of two pieces
and their intersection is one on the union (Mayer–Vietoris).

**Proposition 6.** $\mathrm{Hom}(M, -)$ and $\mathrm{Hom}(-, N)$ are left exact (the second turns cokernels into kernels), and $-\otimes N$ is right exact. $\mathrm{Hom}(P, -)$ is
exact iff $P$ is projective; free modules are projective.

*Proof.* Left exactness of $\mathrm{Hom}(M, -)$: kernels are limits, and $\mathrm{Hom}(M, -)$ preserves them (a map into $\ker(B \to C)$ is a map into $B$ that dies in $C$).
Right exactness of $-\otimes N$: it is left adjoint to $\mathrm{Hom}(N, -)$, so it preserves cokernels (category theory: left adjoints preserve colimits),
and $A\otimes N \to B\otimes N \to C\otimes N \to 0$ exact is the statement that $C\otimes N$ is the cokernel. For free $F$ with basis $\{e_i\}$, a map $F \to C$ is a choice of
images $c_i$; if $B \to C$ is onto, lift each $c_i$; so $\mathrm{Hom}(F, B) \to \mathrm{Hom}(F, C)$ is onto. $\square$

**Theorem 7 (comparison).** Let $P_\bullet \to M$ be a complex of projectives over $M$ (augmented, $P_i = 0$ for $i < 0$) and $Q_\bullet \to N$ an exact (acyclic) complex over $N$.
Every map $\phi: M \to N$ lifts to a chain map $P_\bullet \to Q_\bullet$, and any two lifts are chain homotopic. Hence any two projective resolutions of $M$ are
homotopy equivalent, and $\mathrm{Tor}_n(M, N)$, $\mathrm{Ext}^n(M, N)$ do not depend on the resolution.

*Proof sketch.* Build $f_0: P_0 \to Q_0$ by projectivity of $P_0$, lifting $\phi\epsilon$ through the surjection $Q_0 \to N$. Inductively, $f_{n-1}d$ maps $P_n$ into $\ker(Q_{n-1} \to Q_{n-2}) = \operatorname{im}(Q_n \to Q_{n-1})$,
and projectivity lifts it to $f_n$. For homotopies apply the same construction to the difference of two lifts of $0$. Two resolutions of $M$,
lifting $1_M$ both ways, give maps whose composites lift $1_M$ and are therefore homotopic to the identity. Additive functors preserve chain
homotopies, so by Proposition 1 the homology after applying $-\otimes N$ or $\mathrm{Hom}(-, N)$ is independent of the choice. $\square$

**Theorem 8 (long exact sequences for Ext and Tor).** A short exact sequence $0 \to N' \to N \to N'' \to 0$ gives long exact sequences
$\cdots \to \mathrm{Tor}_1(M, N'') \to M\otimes N' \to M\otimes N \to M\otimes N'' \to 0$ and $0 \to \mathrm{Hom}(M, N') \to \mathrm{Hom}(M, N) \to \mathrm{Hom}(M, N'') \to \mathrm{Ext}^1(M, N') \to \cdots$; so do short exact
sequences in the first variable (using the horseshoe lemma to resolve them). Moreover $\mathrm{Tor}_n(M, N) \cong \mathrm{Tor}_n(N, M)$ (balance).

*Proof sketch.* $P_\bullet$ is a complex of projectives, so $0 \to P_\bullet\otimes N' \to P_\bullet\otimes N \to P_\bullet\otimes N'' \to 0$ is exact (projectives are flat) and $0 \to \mathrm{Hom}(P_\bullet, N') \to \cdots \to 0$
is exact (Proposition 6); apply Theorem 4. Balance compares both to the double complex $P_\bullet\otimes Q_\bullet$ (Weibel §2.7). $\square$

**Proposition 9 (over $\mathbb Z$).** For abelian groups: $\mathrm{Tor}_n = \mathrm{Ext}^n = 0$ for $n \ge 2$; $\mathrm{Tor}_1(\mathbb Z/m, N) = N[m]$, $\mathrm{Ext}^1(\mathbb Z/m, N) = N/mN$; Tor and Ext commute
with finite direct sums; $\mathrm{Tor}_1(A, B)$ is torsion and $\mathrm{Tor}_1(A, B) = 0$ if $A$ or $B$ is torsion-free; $\mathrm{Ext}^1(A, D) = 0$ for divisible $D$ (such as $\mathbb Q$, $\mathbb Q/\mathbb Z$).

*Proof.* Subgroups of free abelian groups are free, so $0 \to \ker \to F \to A \to 0$ is a resolution of length 1. The cyclic case is §4(b). Additivity comes from
resolving a direct sum by the direct sum of resolutions. Torsion-free finitely generated groups are free; a general torsion-free group is
a direct limit of those, and Tor commutes with direct limits. Divisible groups are injective over $\mathbb Z$, which kills $\mathrm{Ext}^1(-, D)$ (Baer's criterion). $\square$

**Theorem 10 ($\mathrm{Ext}^1$ classifies extensions).** Equivalence classes of extensions $0 \to A \to E \to C \to 0$ correspond bijectively to $\mathrm{Ext}^1(C, A)$, with
the split extension corresponding to $0$. The class of $E$ is $\delta(1_A)$, where $\delta: \mathrm{Hom}(A, A) \to \mathrm{Ext}^1(C, A)$ is the connecting map of $\mathrm{Hom}(-, A)$
applied to $E$.

*Proof sketch.* Map a projective resolution of $C$ to the extension (Theorem 7); the induced $P_1 \to A$ is a cocycle in $\mathrm{Hom}(P_\bullet, A)$, and its class is
independent of choices. Conversely, a cocycle $P_1 \to A$ determines $E$ as the pushout of $0 \to K \to P_0 \to C \to 0$ (with $K = \operatorname{im}(P_1 \to P_0)$) along $K \to A$.
The extension splits iff the cocycle extends over $P_0$, i.e. is a coboundary. $\square$

For $\mathrm{Ext}^1(\mathbb Z/p, \mathbb Z/p) = \mathbb Z/p$: the split extension $\mathbb Z/p\oplus\mathbb Z/p$ and $p - 1$ extensions with middle group $\mathbb Z/p^2$, which are inequivalent as extensions
even though the groups are isomorphic. The simulation counts the 2 classes for $p = 2$ with explicit cocycles.

**Theorem 11 (universal coefficients).** For a chain complex $C_\bullet$ of free abelian groups and any abelian group $G$, there are natural short exact
sequences, which split (non-naturally):
$$0 \to H_n(C)\otimes G \to H_n(C\otimes G) \to \mathrm{Tor}_1(H_{n-1}(C), G) \to 0,\qquad 0 \to \mathrm{Ext}^1(H_{n-1}(C), G) \to H^n(\mathrm{Hom}(C, G)) \to \mathrm{Hom}(H_n(C), G) \to 0.$$

*Proof sketch.* $0 \to Z_\bullet \to C_\bullet \to B_{\bullet-1} \to 0$ is a short exact sequence of complexes with zero differentials on $Z$ and $B$, and it splits degreewise
because $B_{n-1}$ is free. So it stays exact after $\otimes G$ or $\mathrm{Hom}(-, G)$. Its long exact sequence has connecting maps induced by $B_n \hookrightarrow Z_n$, whose
cokernel is $H_n$; the resolution $0 \to B_n \to Z_n \to H_n \to 0$ (free, by Proposition 9) identifies the kernels and cokernels of the connecting maps with
$H\otimes G$, $\mathrm{Tor}_1(H, G)$, $\mathrm{Hom}(H, G)$ and $\mathrm{Ext}^1(H, G)$. (Hatcher §3.1, §3.A.) $\square$

## 8. Pitfalls

- **$d^2 = 0$ is not exactness.** Every exact sequence is a complex, but a complex is exact only where $\ker = \operatorname{im}$.
- **Tensor products don't preserve injectivity.** $\mathbb Z \xrightarrow{2} \mathbb Z$ is injective, but its tensor with $\mathbb Z/2$ is $0$. Only flat modules preserve it, and over $\mathbb Z$ flat means torsion-free.
- **Contravariance flips the exact end.** $\mathrm{Hom}(-, N)$ sends $0 \to A \to B \to C \to 0$ to $0 \to \mathrm{Hom}(C, N) \to \mathrm{Hom}(B, N) \to \mathrm{Hom}(A, N)$: its derived functors continue on the right.
- **Isomorphic middle terms don't make extensions equivalent.** Equivalence of extensions requires a map of short exact sequences that is the identity on the ends.
- **The universal coefficient splitting is not natural.** It depends on choices, so maps of spaces need not respect the direct sum decomposition.
- **Indices.** Remove $M$ from the resolution before applying the functor; otherwise the complex is exact and the homology vanishes.

## 9. Simulation

[`sims/homological.py`](sims/homological.py) computes homology by exact rational ranks and checks circle $(1, 1)$, sphere $(1, 0, 1)$, ball $(1, 0, 0, 0)$, torus $(1, 2, 1)$, $d\circ d = 0$,
and the Euler characteristic; checks the snake lemma's exactness at $\ker\gamma$ and $\operatorname{coker}\alpha$ on 25 random commutative diagrams over $\mathbb Q$; checks that
$\mathrm{Tor}_1$, $\mathrm{Hom}$, $\otimes$ and $\mathrm{Ext}^1$ of $\mathbb Z/m$, $\mathbb Z/n$ all have order $\gcd(m, n)$ for $m, n \le 12$, from both resolutions; checks the long exact Tor sequences;
counts the 2 classes of symmetric 2-cocycles in $\mathrm{Ext}^1(\mathbb Z/2, \mathbb Z/2)$; and checks that the Koszul complex of $(x, y)$ is exact in degrees 2 to 7.

## 12. Connections

- ← <Ref to="math/algebra/modules">Modules</Ref>: free and projective modules, Hom, tensor products.
- ← <Ref to="math/algebra/category-theory">Category theory</Ref>: functors, exactness, adjunctions (⊗ ⊣ Hom gives right and left exactness).
- ← <Ref to="math/linalg/subspaces-and-rank">Subspaces and rank</Ref>: kernels, images and rank–nullity.
- → <Ref to="math/topology/simplicial-homology">Simplicial homology</Ref>: the motivating chain complex, and long exact sequences of pairs.
- → <Ref to="math/topology/cohomology">Cohomology</Ref>: the dual complex, and the universal coefficient theorem with Ext.
- → <Ref to="math/geometry/algebraic-geometry">Algebraic geometry</Ref>: sheaf cohomology as a derived functor, free resolutions and syzygies.

### Further reading

- Weibel, *An Introduction to Homological Algebra*, ch. 1–3: complexes, derived functors, Ext and Tor.
- Rotman, *An Introduction to Homological Algebra*, ch. 6–7: the same with many examples.
- Hatcher, *Algebraic Topology*, §2.1–2.2 and §3.1, §3.A: exact sequences in topology and the universal coefficient theorems.
- Dummit and Foote, *Abstract Algebra*, ch. 17: homological algebra and group cohomology.
