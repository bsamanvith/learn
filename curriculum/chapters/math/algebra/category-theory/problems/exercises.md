# Exercises CT: Category theory

🟢 warm-up · 🟡 core · 🔴 stretch · 🟣 proof · 🔁 callback · 💻 code. Solutions at the bottom.

---

### CT.1 🟢 Small categories
Check that a poset and a monoid are categories. What are the isomorphisms in each?

### CT.2 🟢 Functor or not?
Which of these are functors? (a) $\mathcal P: \mathbf{Set} \to \mathbf{Set}$, $X \mapsto$ power set, $f \mapsto (S \mapsto f(S))$. (b) $X \mapsto \mathcal P(X)$, $f \mapsto (T \mapsto f^{-1}(T))$. (c) $G \mapsto Z(G)$, the centre, on $\mathbf{Grp}$.

### CT.3 🟢 Products and coproducts
Find the product and coproduct of two objects in $(\mathbb R, \le)$, in $\mathbf{Set}$ and in $\mathbf{Ab}$.

### CT.4 🟡 The determinant is natural
For commutative rings, $\mathrm{GL}_n(R)$ and the unit group $R^\times$ are functors $\mathbf{CRing} \to \mathbf{Grp}$. Show that $\det_R: \mathrm{GL}_n(R) \to R^\times$ is a natural transformation.

### CT.5 🟡 Polymorphic list functions
Show that $\mathrm{reverse}$ and $\mathrm{take}\ k$ are natural transformations $\mathrm{List} \Rightarrow \mathrm{List}$, and that $\mathrm{concat}: \mathrm{List}\circ\mathrm{List} \Rightarrow \mathrm{List}$ is natural. Why can't $\lambda xs.\ [\,]$ fail to be natural?

### CT.6 🟡 Equalisers and kernels
Describe the equaliser of $f, g: A \to B$ in $\mathbf{Set}$. In $\mathbf{Ab}$, show that $\ker f$ is the equaliser of $f$ and $0$.

### CT.7 🟡 Free vector spaces
Describe the free vector space functor $F: \mathbf{Set} \to \mathbf{Vect}_k$, prove $F \dashv U$, and give the unit and counit.

### CT.8 🟡 Currying
Write the bijection $\mathbf{Set}(A\times X, B) \cong \mathbf{Set}(A, B^X)$ explicitly, check the counts for finite sets, and say why it gives $(B^X)^A \cong B^{A\times X}$.

### CT.9 🟣 No natural $V \cong V^*$
Over $\mathbb R$, show there is no family of isomorphisms $\eta_V: V \to V^*$, one for each finite-dimensional $V \ne 0$, with $\eta_W(fv)(fw) = \eta_V(v)(w)$ for all isomorphisms $f: V \to W$.

### CT.10 🟣 Yoneda for representables
Prove directly that every natural transformation $\mathcal C(A, -) \Rightarrow \mathcal C(B, -)$ is precomposition with a unique $f: B \to A$.

### CT.11 🟣 Right adjoints preserve products
Prove directly from the hom-set bijection that a right adjoint $G$ sends a terminal object to a terminal object and a product to a product.

### CT.12 🟣 Floors by adjunction
Using $m \le \lfloor y\rfloor \iff m \le y$ for integers $m$, prove $\lfloor\lfloor x\rfloor/n\rfloor = \lfloor x/n\rfloor$ for real $x$ and positive integers $n$, by a Yoneda argument in $(\mathbb Z, \le)$.

### CT.13 🔴 Cayley via Yoneda
Regard a group $G$ as a one-object category. Apply the Yoneda embedding and deduce Cayley's theorem: $G$ embeds in the symmetric group on its underlying set.

### CT.14 🔴 The list monad
For the free monoid adjunction $F \dashv U$ between $\mathbf{Set}$ and monoids, show that $T = UF$ is $\mathrm{List}$, the unit is $x \mapsto [x]$, and $U\varepsilon F$ is $\mathrm{concat}$. Verify the monad laws $\mathrm{concat}\circ[\,\cdot\,] = 1 = \mathrm{concat}\circ\mathrm{map}[\,\cdot\,]$ and $\mathrm{concat}\circ\mathrm{concat} = \mathrm{concat}\circ\mathrm{map\ concat}$.

### CT.15 💻 Testing naturality
Write a function that tests whether a list function $\eta$ commutes with map $f$ for many random lists and many functions $f$. Classify reverse, sort, dedup, rotate-by-one, "every other element", and "remove duplicates, keeping the first".

---

## Solutions

<details><summary>CT.1</summary>

Poset: composition is transitivity, identities reflexivity, associativity and the identity laws hold because there is at most one arrow between two objects. Isomorphisms: $a \le b$ and $b \le a$, so $a = b$ by antisymmetry; only identities. Monoid $M$: one object, arrows the elements, composition the multiplication (associative), identity the unit. Isomorphisms are the invertible elements; for a group, every arrow.
</details>

<details><summary>CT.2</summary>

(a) Covariant functor: $(g\circ f)(S) = g(f(S))$ and $1(S) = S$. (b) A contravariant functor: $(g\circ f)^{-1} = f^{-1}\circ g^{-1}$, reversing order. (c) Not a functor: a homomorphism need not send the centre into the centre. With $i: \mathbb Z/2 \to S_3$ the inclusion of a transposition, $Z(\mathbb Z/2) = \mathbb Z/2$ but $Z(S_3) = 1$, and there is no choice of $Z(i)$ compatible with the retraction $S_3 \to \mathbb Z/2$ (sign): composing gives the identity of $\mathbb Z/2$, which would have to factor through $Z(S_3) = 1$.
</details>

<details><summary>CT.3</summary>

$(\mathbb R, \le)$: product $\min(a, b)$, coproduct $\max(a, b)$. $\mathbf{Set}$: cartesian product with projections; disjoint union with inclusions. $\mathbf{Ab}$: both are $A \oplus B$, with projections for the product and inclusions $a \mapsto (a, 0)$, $b \mapsto (0, b)$ for the coproduct; the coproduct map is $(a, b) \mapsto f(a) + g(b)$, a homomorphism because the target is abelian.
</details>

<details><summary>CT.4</summary>

For a ring map $\phi: R \to S$, $\mathrm{GL}_n(\phi)$ applies $\phi$ to each entry and $\phi^\times$ restricts $\phi$ to units. The determinant is a polynomial with integer coefficients in the entries, and ring maps commute with such polynomials: $\det_S(\phi(A)) = \phi(\det_R A)$. That is the naturality square $\phi^\times\circ\det_R = \det_S\circ\mathrm{GL}_n(\phi)$.
</details>

<details><summary>CT.5</summary>

$\mathrm{reverse}(\mathrm{map}\ f[x_1, \ldots, x_n]) = [f x_n, \ldots, f x_1] = \mathrm{map}\ f(\mathrm{reverse}[x_1, \ldots, x_n])$; $\mathrm{take}\ k$ similarly keeps positions $1..k$ on both sides. $\mathrm{concat}(\mathrm{map}(\mathrm{map}\ f)\ xss) = \mathrm{map}\ f(\mathrm{concat}\ xss)$: both list $f$ applied to all entries in order. $\lambda xs.[\,]$ is natural because both routes give $[\,]$. In general a function that acts only on positions (it can't inspect or create elements) commutes with every $f$, which is the content of parametricity.
</details>

<details><summary>CT.6</summary>

$E = \{a : f(a) = g(a)\}$ with the inclusion $e$: any $h: X \to A$ with $fh = gh$ lands in $E$ and factors uniquely through $e$. In $\mathbf{Ab}$, $\ker f = \{a : f(a) = 0(a)\}$, which is the equaliser of $f$ and $0$ (the inclusion is a homomorphism, and the factorisation is one too).
</details>

<details><summary>CT.7</summary>

$F(S) = k^{(S)}$, finitely supported functions $S \to k$, with basis $\{e_s\}$; $F(f)(e_s) = e_{f(s)}$. A linear map $F(S) \to V$ is determined by the images of the basis, any function $S \to UV$ arises, so $\mathbf{Vect}(FS, V) \cong \mathbf{Set}(S, UV)$, naturally. Unit $\eta_S: S \to UFS$, $s \mapsto e_s$. Counit $\varepsilon_V: FUV \to V$, $\sum c_ve_v \mapsto \sum c_vv$: the formal linear combinations of vectors of $V$ evaluated in $V$.
</details>

<details><summary>CT.8</summary>

$h \mapsto (a \mapsto (x \mapsto h(a, x)))$, inverse $k \mapsto ((a, x) \mapsto k(a)(x))$. Counts: $|B|^{|A||X|}$ on both sides. Since $\mathbf{Set}(A, B^X) = (B^X)^A$, the bijection is $(B^X)^A \cong B^{A\times X}$, the law of exponents; and it is natural in $A$ and $B$, which says $-\times X \dashv (-)^X$. The simulation checks $64 = 64$ for $|A| = 3$, $|X| = 2$, $|B| = 2$.
</details>

<details><summary>CT.9</summary>

$\eta_V$ corresponds to a nondegenerate bilinear form $\beta_V(v, w) = \eta_V(v)(w)$, and the condition says $\beta_W(fv, fw) = \beta_V(v, w)$ for all isomorphisms $f$. Take $W = V$ and $f = 2\cdot1_V$: $\beta_V(2v, 2w) = 4\beta_V(v, w) = \beta_V(v, w)$, so $\beta_V = 0$, contradicting nondegeneracy for $V \ne 0$. (Over any field with an element $\lambda$, $\lambda^2 \ne 1$, the same argument works; for $\dim V \ge 2$ even $\mathbb F_2$ and $\mathbb F_3$ fail, using non-scalar $f$.)
</details>

<details><summary>CT.10</summary>

Let $\eta: \mathcal C(A, -) \Rightarrow \mathcal C(B, -)$ and $f = \eta_A(1_A): B \to A$. For $g: A \to C$, naturality for $g$ applied to $1_A$: $\eta_C(g\circ1_A) = g\circ\eta_A(1_A) = g\circ f$. So $\eta_C = - \circ f$. Conversely precomposition with any $f$ is natural ($h(gf) = (hg)f$), and different $f$ give different $\eta$ (evaluate at $1_A$).
</details>

<details><summary>CT.11</summary>

Terminal $T$ in $\mathcal D$: $\mathcal C(A, GT) \cong \mathcal D(FA, T)$, a one-element set for every $A$, so $GT$ is terminal. Product $P$ of $B_1, B_2$ with projections $p_i$: $\mathcal C(A, GP) \cong \mathcal D(FA, P) \cong \mathcal D(FA, B_1)\times\mathcal D(FA, B_2) \cong \mathcal C(A, GB_1)\times\mathcal C(A, GB_2)$, naturally in $A$, and chasing $1_{GP}$ through shows the composite is $h \mapsto (G(p_1)h, G(p_2)h)$. Bijectivity for all $A$ is exactly the universal property of $(GP, Gp_1, Gp_2)$.
</details>

<details><summary>CT.12</summary>

For every integer $m$: $m \le \lfloor\lfloor x\rfloor/n\rfloor \iff m \le \lfloor x\rfloor/n \iff nm \le \lfloor x\rfloor \iff nm \le x \iff m \le x/n \iff m \le \lfloor x/n\rfloor$, using the adjunction (the floor condition) twice and $n > 0$. Two integers with the same integers below them are equal (Yoneda in the poset $\mathbb Z$, CT.1).
</details>

<details><summary>CT.13</summary>

The one object $*$ has $\mathcal C(*, *) = G$. The Yoneda embedding sends $*$ to the functor $G \to \mathbf{Set}$ given by the set $G$ with $g$ acting by left multiplication, and sends an arrow $h$ to the natural transformation "right multiplication by $h$". By Corollary 5 this is full and faithful, so $h \mapsto (x \mapsto xh)$ is injective. It reverses order ($x(hk) = (xh)k$), so $h \mapsto (x \mapsto xh^{-1})$ is an injective homomorphism $G \to \mathrm{Sym}(G)$: Cayley's theorem.
</details>

<details><summary>CT.14</summary>

$F(X)$ is the free monoid of words on $X$, so $UF(X) = \mathrm{List}\ X$, and $UF(f) = \mathrm{map}\ f$. The unit includes generators, $x \mapsto [x]$. The counit $\varepsilon_M: FUM \to M$ multiplies out a word of elements of $M$; for $M = FX$ that turns a list of lists into a list: $\mathrm{concat}$. Laws: $\mathrm{concat}[xs] = xs$, $\mathrm{concat}(\mathrm{map}(\lambda x.[x])\ xs) = xs$, and flattening a list of lists of lists in either order gives the same list. These are the triangle identities and associativity of $\varepsilon$, so every adjunction gives a monad.
</details>

<details><summary>CT.15</summary>

Natural: reverse, rotate-by-one, every other element (they only move positions). Not natural: sort (needs order, fails for decreasing $f$), dedup and "remove duplicates" (they compare elements: with $f$ constant, $[1, 2] \mapsto [1, 2] \mapsto [c, c]$ but $\mathrm{map}\ f$ first gives $[c, c] \mapsto [c]$). The functions that inspect equality are natural only with respect to injective $f$. The simulation's section 4 is a template.
</details>
