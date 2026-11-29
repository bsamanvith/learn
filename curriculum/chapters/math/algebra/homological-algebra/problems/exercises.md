# Exercises HA: Homological algebra

🟢 warm-up · 🟡 core · 🔴 stretch · 🟣 proof · 🔁 callback · 💻 code. Solutions at the bottom.

---

### HA.1 🟢 Exact or not?
Decide exactness at each spot: (a) $0 \to \mathbb Z \xrightarrow{3} \mathbb Z \to \mathbb Z/3 \to 0$; (b) $\mathbb Z/4 \xrightarrow{2} \mathbb Z/4 \xrightarrow{2} \mathbb Z/4$; (c) $0 \to \mathbb Z/2 \to \mathbb Z/4 \to \mathbb Z/2 \to 0$ with the obvious maps.

### HA.2 🟢 Homology by ranks
A complex of vector spaces $0 \to \mathbb Q^2 \xrightarrow{d_2} \mathbb Q^4 \xrightarrow{d_1} \mathbb Q^3 \to 0$ has $\operatorname{rank}d_2 = 1$, $\operatorname{rank}d_1 = 2$. Find $\dim H_0, H_1, H_2$ and check the Euler characteristic.

### HA.3 🟢 Small Tor and Ext
Compute $\mathbb Z/6\otimes\mathbb Z/4$, $\mathrm{Tor}_1(\mathbb Z/6, \mathbb Z/4)$, $\mathrm{Hom}(\mathbb Z/6, \mathbb Z)$ and $\mathrm{Ext}^1(\mathbb Z/6, \mathbb Z)$.

### HA.4 🟡 Splitting
Show that a short exact sequence $0 \to A \xrightarrow{f} B \xrightarrow{g} C \to 0$ splits ($B \cong A\oplus C$ compatibly) iff $g$ has a section, iff $f$ has a retraction. Deduce that every short exact sequence of vector spaces, or with $C$ free, splits.

### HA.5 🟡 A connecting map
For $0 \to \mathbb Z \xrightarrow{2} \mathbb Z \to \mathbb Z/2 \to 0$, apply $\mathrm{Hom}(\mathbb Z/2, -)$ and compute every term and map of the resulting six-term exact sequence.

### HA.6 🟡 The five lemma
Prove that in the five lemma, if the vertical maps 2 and 4 are injective and 1 is surjective, then 3 is injective.

### HA.7 🟡 Chain homotopy
Show that the complex $0 \to \mathbb Z \xrightarrow{1} \mathbb Z \to 0$ is contractible (its identity is homotopic to 0), and hence exact. Is every exact complex of abelian groups contractible?

### HA.8 🟡 Universal coefficients for $\mathbb RP^2$
Given $H_0(\mathbb RP^2) = \mathbb Z$, $H_1 = \mathbb Z/2$, $H_2 = 0$, compute $H_n(\mathbb RP^2; \mathbb Z/2)$, $H_n(\mathbb RP^2; \mathbb Q)$ and $H^n(\mathbb RP^2; \mathbb Z)$.

### HA.9 🟡 Extensions of $\mathbb Z/p$ by $\mathbb Z/p$
Find $\mathrm{Ext}^1(\mathbb Z/p, \mathbb Z/p)$ and describe the $p$ extensions $0 \to \mathbb Z/p \to E \to \mathbb Z/p \to 0$. Why are the non-split ones inequivalent although all have $E \cong \mathbb Z/p^2$?

### HA.10 🟣 The snake's middle
Complete the proof of the snake lemma: exactness at $\ker\beta$ and at $\operatorname{coker}\beta$.

### HA.11 🟣 Long exact sequence of a pair
For a subcomplex $A_\bullet \subseteq C_\bullet$, write down the long exact sequence of $0 \to A \to C \to C/A \to 0$ and describe the connecting map $H_k(C/A) \to H_{k-1}(A)$ in words.

### HA.12 🟣 Projective iff summand of free
Prove that $P$ is projective iff it is a direct summand of a free module. Give a projective module that is not free.

### HA.13 🔴 🔁 Flatness and localisation
Show that $\mathbb Q$ is a flat but not projective $\mathbb Z$-module, and more generally that $S^{-1}R$ is flat over $R$. Compute $\mathrm{Tor}_1(\mathbb Q/\mathbb Z, A)$ for a finite abelian group $A$.

### HA.14 🔴 Koszul complexes
Write the Koszul complex resolving $k$ over $k[x, y, z]$, check $d^2 = 0$, and compute $\dim\mathrm{Tor}_i(k, k)$. What is the pattern for $n$ variables?

### HA.15 💻 Homology calculator
Write a program that computes the integer homology of a chain complex given by integer matrices, using the Smith normal form. Test it on the cellular complexes of $\mathbb RP^2$, the Klein bottle and $\mathbb RP^3$.

---

## Solutions

<details><summary>HA.1</summary>

(a) Exact everywhere: multiplication by 3 is injective, its image $3\mathbb Z$ is the kernel of reduction, and reduction is onto. (b) At the middle: $\ker(2) = \{0, 2\} = \operatorname{im}(2)$, exact. (c) $\mathbb Z/2 \to \mathbb Z/4$, $1 \mapsto 2$, injective; $\mathbb Z/4 \to \mathbb Z/2$ reduction, onto, with kernel $\{0, 2\}$ = image: exact, and it does not split ($\mathbb Z/4 \not\cong \mathbb Z/2\oplus\mathbb Z/2$).
</details>

<details><summary>HA.2</summary>

$\dim H_2 = 2 - 1 = 1$; $\dim H_1 = 4 - 2 - 1 = 1$; $\dim H_0 = 3 - 0 - 2 = 1$. Euler: $3 - 4 + 2 = 1 = 1 - 1 + 1$.
</details>

<details><summary>HA.3</summary>

$\mathbb Z/6\otimes\mathbb Z/4 = \mathbb Z/2$ and $\mathrm{Tor}_1 = \mathbb Z/2$ ($\gcd = 2$). $\mathrm{Hom}(\mathbb Z/6, \mathbb Z) = \mathbb Z[6] = 0$; $\mathrm{Ext}^1(\mathbb Z/6, \mathbb Z) = \mathbb Z/6\mathbb Z$.
</details>

<details><summary>HA.4</summary>

If $s: C \to B$ has $gs = 1$, then $B = f(A)\oplus s(C)$: for $b$, $b - sg(b) \in \ker g = f(A)$, and $f(A) \cap s(C) = 0$ since $g$ is injective on $s(C)$ and kills $f(A)$. Similarly a retraction $r$ ($rf = 1$) gives $B = f(A)\oplus\ker r$. Conversely, a compatible $B \cong A\oplus C$ gives both. Over a field choose a basis of $C$ and lift it; for $C$ free, lift a basis (free modules are projective).
</details>

<details><summary>HA.5</summary>

$0 \to \mathrm{Hom}(\mathbb Z/2, \mathbb Z) \to \mathrm{Hom}(\mathbb Z/2, \mathbb Z) \to \mathrm{Hom}(\mathbb Z/2, \mathbb Z/2) \xrightarrow{\delta} \mathrm{Ext}^1(\mathbb Z/2, \mathbb Z) \to \mathrm{Ext}^1(\mathbb Z/2, \mathbb Z) \to \mathrm{Ext}^1(\mathbb Z/2, \mathbb Z/2) \to 0$ is $0 \to 0 \to 0 \to \mathbb Z/2 \xrightarrow{\delta} \mathbb Z/2 \xrightarrow{2 = 0} \mathbb Z/2 \to \mathbb Z/2 \to 0$, using $\mathrm{Ext}^1(\mathbb Z/2, N) = N/2N$. Exactness forces $\delta$ to be an isomorphism and the last map to be one too. $\delta(1)$ is the class of the extension $0 \to \mathbb Z \xrightarrow{2} \mathbb Z \to \mathbb Z/2 \to 0$ itself, which is nonzero since it does not split.
</details>

<details><summary>HA.6</summary>

Rows $A_i \to A_{i+1}$ with maps $a_i$, $b_i$, verticals $\phi_i$. Let $\phi_3(x) = 0$. Then $\phi_4a_3(x) = b_3\phi_3(x) = 0$, so $a_3(x) = 0$ ($\phi_4$ injective), so $x = a_2(y)$. Then $b_2\phi_2(y) = \phi_3(x) = 0$, so $\phi_2(y) = b_1(z')$; $\phi_1$ is onto, $z' = \phi_1(z)$. Then $\phi_2(a_1z) = b_1\phi_1z = \phi_2(y)$, so $y = a_1z$ ($\phi_2$ injective), and $x = a_2a_1z = 0$.
</details>

<details><summary>HA.7</summary>

$h: C_0 \to C_1$ the identity $\mathbb Z \to \mathbb Z$ and $0$ elsewhere: on $C_1$, $hd = 1$; on $C_0$, $dh = 1$. So $1 = dh + hd$, $1 \simeq 0$, and $H = H(1) = H(0) = 0$. Not every exact complex is contractible: $0 \to \mathbb Z \xrightarrow{2} \mathbb Z \to \mathbb Z/2 \to 0$ is exact, but a contraction would split it (exact complexes are contractible iff they split into short exact sequences that split).
</details>

<details><summary>HA.8</summary>

$\mathbb Z/2$ coefficients: $H_0 = \mathbb Z/2$; $H_1 = \mathbb Z/2\otimes\mathbb Z/2\oplus\mathrm{Tor}(\mathbb Z, \mathbb Z/2) = \mathbb Z/2$; $H_2 = 0\oplus\mathrm{Tor}(\mathbb Z/2, \mathbb Z/2) = \mathbb Z/2$. $\mathbb Q$ coefficients: $\mathbb Q, 0, 0$ (torsion dies). Integer cohomology: $H^0 = \mathrm{Hom}(\mathbb Z, \mathbb Z) = \mathbb Z$; $H^1 = \mathrm{Hom}(\mathbb Z/2, \mathbb Z)\oplus\mathrm{Ext}(\mathbb Z, \mathbb Z) = 0$; $H^2 = \mathrm{Hom}(0, \mathbb Z)\oplus\mathrm{Ext}(\mathbb Z/2, \mathbb Z) = \mathbb Z/2$.
</details>

<details><summary>HA.9</summary>

$\mathrm{Ext}^1(\mathbb Z/p, \mathbb Z/p) = (\mathbb Z/p)/p(\mathbb Z/p) = \mathbb Z/p$. Class $0$: $\mathbb Z/p\oplus\mathbb Z/p$. Class $a \ne 0$: $E = \mathbb Z/p^2$ with $\mathbb Z/p \to E$, $1 \mapsto p$, and $E \to \mathbb Z/p$, $1 \mapsto a^{-1}$ (say). An equivalence must be the identity on both ends; it is then an automorphism $u$ of $\mathbb Z/p^2$ with $u(p) = p$ and $u \equiv 1$ on the quotient, which forces $u$ to preserve the class. So the $p - 1$ non-split ones are pairwise inequivalent, though the groups are isomorphic.
</details>

<details><summary>HA.10</summary>

At $\ker\beta$: if $a \in \ker\alpha$, $f(a) \in \ker\beta$ and $gf(a) = 0$. If $b \in \ker\beta$ with $g(b) = 0$, then $b = f(a)$ and $f'\alpha(a) = \beta f(a) = 0$, so $\alpha(a) = 0$ ($f'$ injective). At $\operatorname{coker}\beta$: the composite $\operatorname{coker}\alpha \to \operatorname{coker}\beta \to \operatorname{coker}\gamma$ is induced by $g'f' = 0$. If $[b'] \mapsto 0$, $g'(b') = \gamma(c)$; with $c = g(b)$, $g'(b' - \beta(b)) = 0$, so $b' - \beta(b) = f'(a')$ and $[b'] = [f'(a')]$, which comes from $\operatorname{coker}\alpha$.
</details>

<details><summary>HA.11</summary>

$\cdots \to H_k(A) \to H_k(C) \to H_k(C/A) \xrightarrow{\partial} H_{k-1}(A) \to H_{k-1}(C) \to \cdots$. A class in $H_k(C/A)$ is a chain of $C$ whose boundary lies in $A$ (a relative cycle); $\partial$ takes that boundary, a cycle in $A$. In topology, $C/A$ computes $H_k(X, A)$, and $\partial$ sends a relative cycle, such as a disc modulo its boundary circle, to its boundary.
</details>

<details><summary>HA.12</summary>

If $P$ is projective, map a free $F$ onto $P$ and lift $1_P$ through it: a section, so $F \cong P\oplus\ker$ (HA.4). Conversely, if $F = P\oplus Q$ with $F$ free, a map $P \to C$ extends by 0 on $Q$, lifts through $B \to C$ (free modules are projective), and restricts to $P$. Example: over $R = \mathbb Z/6 \cong \mathbb Z/2\times\mathbb Z/3$, the summand $\mathbb Z/2$ is projective but not free (a free module has order a power of 6).
</details>

<details><summary>HA.13</summary>

$\mathbb Q = S^{-1}\mathbb Z$ with $S = \mathbb Z\setminus0$, and $S^{-1}R\otimes_RM \cong S^{-1}M$; localisation is exact, so $S^{-1}R$ is flat. $\mathbb Q$ is not projective: projective $\mathbb Z$-modules are summands of free ones, so free (subgroups of free abelian groups are free), and $\mathbb Q$ is not free (any two elements are dependent, but $\mathbb Q \ne \mathbb Z$). For finite $A$, the long exact sequence of $0 \to \mathbb Z \to \mathbb Q \to \mathbb Q/\mathbb Z \to 0$ tensored with $A$ gives $0 \to \mathrm{Tor}_1(\mathbb Q/\mathbb Z, A) \to A \to A\otimes\mathbb Q = 0$, so $\mathrm{Tor}_1(\mathbb Q/\mathbb Z, A) \cong A$.
</details>

<details><summary>HA.14</summary>

$0 \to R \to R^3 \to R^3 \to R \to k \to 0$, with $d_1 = (x\ y\ z)$, $d_2 = \begin{pmatrix}0 & -z & y\\ z & 0 & -x\\ -y & x & 0\end{pmatrix}$ (the cross product with $(x, y, z)$), $d_3 = (x, y, z)^T$. $d_1d_2 = 0$ and $d_2d_3 = 0$ because $v\cdot(v\times w) = 0$ and $v\times v = 0$. Tensoring with $k$ kills all maps: $\dim\mathrm{Tor}_i(k, k) = 1, 3, 3, 1$. For $n$ variables the Koszul complex is the exterior algebra $\Lambda^\bullet R^n$ with $d$ contracting with $(x_1, \ldots, x_n)$, and $\dim\mathrm{Tor}_i = \binom ni$.
</details>

<details><summary>HA.15</summary>

Diagonalise each $d_k$ by integer row and column operations to $\mathrm{diag}(e_1, \ldots, e_r, 0, \ldots)$. Then $H_k \cong \mathbb Z^{\dim C_k - r_k - r_{k+1}}\oplus\bigoplus_i\mathbb Z/e_i$, with the $e_i$ the elementary divisors of $d_{k+1}$. $\mathbb RP^2$: $\mathbb Z \xrightarrow{2} \mathbb Z \xrightarrow{0} \mathbb Z$, giving $\mathbb Z, \mathbb Z/2, 0$. Klein bottle: $\mathbb Z \xrightarrow{(2, 0)^T} \mathbb Z^2 \xrightarrow{0} \mathbb Z$, giving $\mathbb Z, \mathbb Z\oplus\mathbb Z/2, 0$. $\mathbb RP^3$: $\mathbb Z \xrightarrow{0} \mathbb Z \xrightarrow{2} \mathbb Z \xrightarrow{0} \mathbb Z$, giving $\mathbb Z, \mathbb Z/2, 0, \mathbb Z$.
</details>
