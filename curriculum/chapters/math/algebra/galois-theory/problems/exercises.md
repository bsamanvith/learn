# Exercises GT: Galois theory

🟢 warm-up · 🟡 core · 🔴 stretch · 🟣 proof · 🔁 callback · 💻 code. Solutions at the bottom.

---

### GT.1 🟢 Small groups
Find $\mathrm{Gal}(L/\mathbb Q)$ for $L = \mathbb Q(\sqrt5)$, $\mathbb Q(i, \sqrt2)$, $\mathbb Q(\sqrt[3]5)$ and $\mathbb Q(\zeta_8)$.

### GT.2 🟢 Fixed fields
In $\mathbb Q(\sqrt2, \sqrt3, \sqrt5)$, which subfield is fixed by the automorphism that negates $\sqrt2$ and $\sqrt3$ and fixes $\sqrt5$?

### GT.3 🟢 Counting subfields
$\mathrm{Gal}(L/\mathbb Q) \cong \mathbb Z/2\times\mathbb Z/4$. How many fields $M$ with $\mathbb Q \subsetneq M \subsetneq L$ are there, and how many are quadratic over $\mathbb Q$?

### GT.4 🟡 Discriminants
Find the Galois groups of $x^3 - x - 1$, $x^3 - 7x + 7$ and $x^3 + 3x^2 - 1$ over $\mathbb Q$. *(The discriminant of $x^3 + ax^2 + bx + c$ is $a^2b^2 - 4b^3 - 4a^3c - 27c^2 + 18abc$.)*

### GT.5 🟡 Biquadratic
Show that $\mathbb Q(\sqrt2 + \sqrt3 + \sqrt5)$ has degree 8 and find all its quadratic subfields.

### GT.6 🟡 The septic roots of unity
Describe the lattice of subfields of $\mathbb Q(\zeta_7)$. Find generators for the quadratic and the cubic subfield.

### GT.7 🟡 $x^4 - 2$ over other fields
Find $\mathrm{Gal}(x^4 - 2)$ over $\mathbb Q(i)$, over $\mathbb Q(\sqrt2)$ and over $\mathbb Q(\sqrt{-2})$.

### GT.8 🟡 Finite fields
List the subfields of $\mathbb F_{2^{12}}$ and draw their lattice. How many elements of $\mathbb F_{2^{12}}$ lie in no proper subfield?

### GT.9 🟣 Galois closure
Show that if $M/K$ is separable and finite, there is a smallest Galois extension $L/K$ containing $M$, and that $\mathrm{Gal}(L/M)$ contains no nontrivial normal subgroup of $\mathrm{Gal}(L/K)$.

### GT.10 🟣 Primitive elements
Prove that a finite Galois extension of an infinite field has only finitely many intermediate fields, and deduce that it is simple: $L = K(\theta)$.

### GT.11 🟣 Quadratic subfield of $\mathbb Q(\zeta_p)$
For an odd prime $p$, prove that $\mathbb Q(\zeta_p)$ has a unique quadratic subfield, and that it is $\mathbb Q(\sqrt{p^*})$ with $p^* = (-1)^{(p-1)/2}p$. *(Use the Gauss sum $g = \sum_a\left(\frac ap\right)\zeta^a$ and $g^2 = p^*$.)*

### GT.12 🔴 Quartics
Let $f$ be an irreducible quartic over $\mathbb Q$ with roots $\alpha_i$, and let $\theta_1 = \alpha_1\alpha_2 + \alpha_3\alpha_4$, $\theta_2$, $\theta_3$ be the three such pairings. Show that the resolvent cubic $\prod(x - \theta_i)$ has rational coefficients, and that $\mathrm{Gal}(f) \subseteq D_4$ exactly when the resolvent has a rational root.

### GT.13 🔴 Not solvable, explicitly
Show that $x^5 - 6x + 3$ and $x^7 - 10x^5 + 15x + 5$ have Galois groups $S_5$ and $S_7$.

### GT.14 🔁 Constructible polygons
Use the fundamental theorem and Theorem 6 to prove: the regular $n$-gon is constructible iff $\varphi(n)$ is a power of 2. *(A number is constructible iff it lies in a Galois extension of $\mathbb Q$ of 2-power degree; 2-groups have chains with quotients of order 2.)*

### GT.15 💻 Frobenius statistics
Factor $x^5 - 4x + 2$ modulo every prime $p < 5000$ (skipping those dividing the discriminant), record the cycle types, and compare their frequencies with the proportions of cycle types in $S_5$: $1/120$ for $(1,1,1,1,1)$, $10/120$ for $(2,1,1,1)$, $24/120$ for $(5)$, and so on.

---

## Solutions

<details><summary>GT.1</summary>

$\mathbb Z/2$; $(\mathbb Z/2)^2$ ($i \mapsto \pm i$, $\sqrt2 \mapsto \pm\sqrt2$ independently, degree 4); trivial ($\mathbb Q(\sqrt[3]5)$ is real and contains one root of $x^3 - 5$; not Galois); $(\mathbb Z/8)^\times = \{1, 3, 5, 7\} \cong (\mathbb Z/2)^2$. In fact $\mathbb Q(\zeta_8) = \mathbb Q(i, \sqrt2)$, since $\zeta_8 = (1 + i)/\sqrt2$.
</details>

<details><summary>GT.2</summary>

The group is $(\mathbb Z/2)^3$, each element negating some of $\sqrt2, \sqrt3, \sqrt5$. The given $\sigma$ fixes $\sqrt5$ and $\sqrt2\sqrt3 = \sqrt6$, and moves $\sqrt2, \sqrt3$. Its fixed field has degree $8/2 = 4$, and contains $\mathbb Q(\sqrt5, \sqrt6)$, of degree 4: so it is $\mathbb Q(\sqrt5, \sqrt6)$.
</details>

<details><summary>GT.3</summary>

Count proper nontrivial subgroups of $G = \mathbb Z/2\times\mathbb Z/4$ (order 8). Elements of order 2: $(1, 0), (0, 2), (1, 2)$, so three subgroups of order 2. Subgroups of order 4: two cyclic, $\langle(0, 1)\rangle$ and $\langle(1, 1)\rangle$, and one Klein, $\{0, (1,0), (0,2), (1,2)\}$: three. Total 6 intermediate fields. Quadratic fields correspond to subgroups of index 2, i.e. order 4: three of them.
</details>

<details><summary>GT.4</summary>

$x^3 - x - 1$: irreducible (no root $\pm1$), $\Delta = -4(-1)^3 - 27 = -23$, not a square: $S_3$. $x^3 - 7x + 7$: irreducible (Eisenstein at 7), $\Delta = -4(-343) - 27\cdot49 = 1372 - 1323 = 49 = 7^2$: $A_3$. $x^3 + 3x^2 - 1$: no rational roots ($\pm1$ give $3, 1$), $\Delta = 0 - 0 + 4\cdot27 - 27 + 0 = 81$: $A_3$. (Substituting $x = y - 1$ gives $y^3 - 3y + 1$, the example in §5.)
</details>

<details><summary>GT.5</summary>

$L = \mathbb Q(\sqrt2, \sqrt3, \sqrt5)$ has degree 8 (each new square root is not in the previous field, by the argument in §4(a) applied twice), with group $(\mathbb Z/2)^3$ of sign changes. $\theta = \sqrt2 + \sqrt3 + \sqrt5$ has 8 distinct images $\pm\sqrt2\pm\sqrt3\pm\sqrt5$, so its stabiliser is trivial and $\mathbb Q(\theta) = L$. Quadratic subfields correspond to the 7 subgroups of index 2: $\mathbb Q(\sqrt d)$ for $d = 2, 3, 5, 6, 10, 15, 30$.
</details>

<details><summary>GT.6</summary>

$\mathrm{Gal} = (\mathbb Z/7)^\times \cong \mathbb Z/6$, generated by 3. Subgroups: $1$, $\{1, 6\}$ (order 2), $\{1, 2, 4\}$ (order 3), all. Fields: $\mathbb Q(\zeta)$, the cubic field fixed by $\{1, 6\}$, generated by $\zeta + \zeta^6 = 2\cos(2\pi/7)$; the quadratic field fixed by $\{1, 2, 4\}$, generated by $\zeta + \zeta^2 + \zeta^4 = \frac{-1 + \sqrt{-7}}2$; and $\mathbb Q$. The lattice is a diamond: $\mathbb Z/6$ has exactly one subgroup per divisor.
</details>

<details><summary>GT.7</summary>

The splitting field is $\mathbb Q(\alpha, i)$ in each case. Over $\mathbb Q(i)$: $\mathrm{Gal} = \langle r\rangle \cong \mathbb Z/4$, the subgroup fixing $i$. Over $\mathbb Q(\sqrt2)$: $\langle r^2, s\rangle \cong V_4$. Over $\mathbb Q(\sqrt{-2}) = \mathbb Q(i\sqrt2)$: $\langle r^2, rs\rangle \cong V_4$. Over $\mathbb Q(i)$ the group is transitive on the four roots, so $x^4 - 2$ stays irreducible; over $\mathbb Q(\sqrt2)$ it factors as $(x^2 - \sqrt2)(x^2 + \sqrt2)$, and the two orbits of $\langle r^2, s\rangle$ are $\{\pm\alpha\}$ and $\{\pm i\alpha\}$.
</details>

<details><summary>GT.8</summary>

Subfields $\mathbb F_{2^d}$ for $d \mid 12$: $d = 1, 2, 3, 4, 6, 12$, ordered by divisibility. An element lies in a proper subfield iff it lies in $\mathbb F_{2^6}$ or $\mathbb F_{2^4}$; by inclusion–exclusion that is $2^6 + 2^4 - 2^2 = 76$ elements. So $4096 - 76 = 4020$ elements generate $\mathbb F_{2^{12}}$, and $4020/12 = 335$ is the number of monic irreducible polynomials of degree 12 over $\mathbb F_2$.
</details>

<details><summary>GT.9</summary>

Let $M = K(\theta)$ (or take a finite generating set) and $L$ the splitting field of the minimal polynomial(s); it is Galois, contains $M$, and any Galois extension containing $M$ contains all conjugates, hence $L$. If $N \trianglelefteq G$ and $N \subseteq \mathrm{Gal}(L/M)$, then $L^N \supseteq M$ and $L^N/K$ is Galois (Theorem 5(iv)), so $L^N \supseteq L$ by minimality, and $N = 1$.
</details>

<details><summary>GT.10</summary>

Intermediate fields correspond to subgroups of a finite group: finitely many. For infinite $K$ and $L = K(\alpha, \beta)$, consider the fields $K(\alpha + c\beta)$, $c \in K$: infinitely many $c$, finitely many fields, so $K(\alpha + c\beta) = K(\alpha + c'\beta)$ for some $c \ne c'$. That field contains $(c - c')\beta$, so $\beta$, and then $\alpha$. So $L = K(\alpha + c\beta)$; induct on the number of generators.
</details>

<details><summary>GT.11</summary>

$\mathrm{Gal} \cong (\mathbb Z/p)^\times$ is cyclic of even order $p - 1$, so it has a unique subgroup of index 2, the squares, and a unique quadratic subfield. $\sigma_b(g) = \sum\left(\frac ap\right)\zeta^{ab} = \left(\frac bp\right)g$, so $g$ is fixed by exactly the squares and $\mathbb Q(g)$ is that quadratic field. Finally $g^2 = \left(\frac{-1}p\right)p = p^*$ (proved in the quadratic reciprocity chapter), so $\mathbb Q(g) = \mathbb Q(\sqrt{p^*})$.
</details>

<details><summary>GT.12</summary>

$S_4$ permutes $\{\theta_1, \theta_2, \theta_3\}$ (via $S_4 \to S_3$, kernel $V_4$), so the symmetric functions of the $\theta_i$ are symmetric in the $\alpha_i$, hence rational. If $G \subseteq D_4$, the copy of $D_4$ fixing the pairing $\{\{1,2\},\{3,4\}\}$ fixes $\theta_1$, which is then rational. Conversely if $\theta_1 \in \mathbb Q$, then $G$ fixes $\theta_1$; when the $\theta_i$ are distinct (true when the discriminant is nonzero, as the resolvent has the same discriminant) its stabiliser in $S_4$ is that $D_4$.
</details>

<details><summary>GT.13</summary>

$x^5 - 6x + 3$: Eisenstein at 3; $f(-2) = -17, f(-1) = 8, f(1) = -2, f(2) = 23$, three real roots, and $f' = 5x^4 - 6$ has two real zeros, so exactly three. Theorem 9 gives $S_5$. $x^7 - 10x^5 + 15x + 5$: Eisenstein at 5. The values at $-4, -3, -1, 0, 1, 2, 4$ are $-6199, 203, -1, 5, 11, -157, 6209$: five sign changes, so at least five real roots (about $-3.140, -1.033, -0.336, 1.224, 3.135$). $f' = 7x^6 - 50x^4 + 15$ is a cubic in $u = x^2$ with two positive roots, so $f'$ has four real zeros and $f$ at most five real roots. Exactly $7 - 2$ real roots, and Theorem 9 gives $S_7$.
</details>

<details><summary>GT.14</summary>

A constructible number $x$ lies in a tower of quadratic extensions; its Galois closure is a compositum of conjugate towers, again of 2-power degree. Conversely if $x$ lies in a Galois extension $L$ with $|G| = 2^k$, a $p$-group has a chain $G = G_0 \trianglerighteq \cdots \trianglerighteq 1$ with quotients of order 2 (it has a normal subgroup of every possible order), giving a tower of quadratic extensions, each reachable by ruler and compass. $\cos(2\pi/n)$ lies in $\mathbb Q(\zeta_n)$ whose group is $(\mathbb Z/n)^\times$ of order $\varphi(n)$; the real subfield has index 2. So the $n$-gon is constructible iff $\varphi(n)$ is a power of 2.
</details>

<details><summary>GT.15</summary>

Write the factorisation as in [`sims/galois.py`](../sims/galois.py) (distinct-degree factorisation via $\gcd(f, x^{p^k} - x)$), skip primes dividing $\mathrm{disc}(f)$, and tabulate. The seven cycle types of $S_5$ have proportions $1, 10, 15, 20, 20, 30, 24$ out of 120 (for types $1^5, 2\,1^3, 2^2 1, 3\,1^2, 3\,2, 4\,1, 5$); with about 670 primes the frequencies match within a few percent, as Chebotarev's theorem predicts.
</details>
