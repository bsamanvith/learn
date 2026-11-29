# Exercises MD: Modules and the structure theorem

🟢 warm-up · 🟡 core · 🔴 stretch · 🟣 proof · 🔁 callback · 💻 code. Solutions at the bottom.

---

### MD.1 🟢 Free or not?
Which of these $\mathbb Z$-modules are free: $\mathbb Z^2$, $\mathbb Z/5$, $2\mathbb Z$, $\mathbb Q$, $\mathbb Z[x]$?

### MD.2 🟢 Order 16
List the abelian groups of order 16, in both invariant-factor and elementary-divisor form.

### MD.3 🟢 Regroup
Write $\mathbb Z/6\times\mathbb Z/9$ in invariant-factor form.

### MD.4 🟡 A singular relation matrix
Find the Smith normal form of $A = \begin{pmatrix}1&2&3\\4&5&6\\7&8&9\end{pmatrix}$ over $\mathbb Z$ and identify $\mathbb Z^3/A\mathbb Z^3$.

### MD.5 🟡 Counting
How many abelian groups are there of order 64? Of order 100? Is there a non-cyclic abelian group of order 15?

### MD.6 🟡 Two cyclic groups
Show that the invariant factors of $\mathbb Z/m\times\mathbb Z/n$ are $\gcd(m, n)$ and $\operatorname{lcm}(m, n)$. When is it cyclic?

### MD.7 🟡 A cyclic quotient
Show that $\mathbb Z^2/\langle(2, 4), (3, 9)\rangle$ is cyclic of order 6, and that the class of $(1, 0)$ generates it.

### MD.8 🟡 From invariant factors to Jordan form
A $4\times4$ complex matrix has invariant factors $x - 1$ and $(x - 1)^2(x + 1)$. Find its minimal and characteristic polynomials and its Jordan form.

### MD.9 🟣 Torsion-free and finitely generated
Prove that a finitely generated torsion-free module over a PID is free. Show that $(2, x) \subset \mathbb Z[x]$ is finitely generated and torsion-free but not free.

### MD.10 🟣 Finite fields
Use the structure theorem to prove that the multiplicative group of a finite field is cyclic.

### MD.11 🔴 Similarity
Show that two $3\times3$ matrices over $F$ are similar iff they have the same minimal and characteristic polynomials, and that this fails for $4\times4$ matrices.

### MD.12 🔁 Klein bottle
The Klein bottle has a cell structure with one vertex, two edges $a, b$ and one face attached along $aba^{-1}b$. Write the relation matrix for $H_1$ and compute $H_1$. (See [Simplicial homology](/math/topology/simplicial-homology/).)

### MD.13 🟣 Index equals determinant
Show that if $\det A \ne 0$ then $|\mathbb Z^n/A\mathbb Z^n| = |\det A|$.

### MD.14 💻 Smith form by machine
Implement Smith normal form over $\mathbb Z$, check $PAQ = D$ and the gcd-of-minors formula, and compute the invariant factors of $\mathrm{diag}(2, 4, 6, 8)$.

### MD.15 🟡 Cyclic operators
Show that $V_A$ is a cyclic $F[x]$-module iff the minimal and characteristic polynomials of $A$ are equal, and that then $A$ is similar to the companion matrix of that polynomial.

---

## Solutions

<details><summary>MD.1</summary>

$\mathbb Z^2$ (basis $e_1, e_2$), $2\mathbb Z$ (basis $\{2\}$) and $\mathbb Z[x]$ (basis $1, x, x^2, \ldots$, infinite rank) are free. $\mathbb Z/5$ is torsion, so not free. $\mathbb Q$ is torsion-free but not free (§4(a)).
</details>

<details><summary>MD.2</summary>

Partitions of 4: $4, 3 + 1, 2 + 2, 2 + 1 + 1, 1 + 1 + 1 + 1$. Groups: $\mathbb Z/16$; $\mathbb Z/2\times\mathbb Z/8$; $\mathbb Z/4\times\mathbb Z/4$; $\mathbb Z/2\times\mathbb Z/2\times\mathbb Z/4$; $(\mathbb Z/2)^4$. For a $p$-group the two forms coincide.
</details>

<details><summary>MD.3</summary>

$\mathbb Z/2\times\mathbb Z/3\times\mathbb Z/9$. Put the largest powers together: $d_2 = 2\cdot9 = 18$, $d_1 = 3$. So $\mathbb Z/3\times\mathbb Z/18$.
</details>

<details><summary>MD.4</summary>

The gcd of the entries is 1. The $2\times2$ minors include $1\cdot5 - 2\cdot4 = -3$, $1\cdot6 - 3\cdot4 = -6$, $4\cdot8 - 5\cdot7 = -3$, all multiples of 3, with gcd 3. $\det A = 0$. So $d = (1, 3, 0)$, $D = \mathrm{diag}(1, 3, 0)$ and
$\mathbb Z^3/A\mathbb Z^3 \cong \mathbb Z/3\times\mathbb Z$.
</details>

<details><summary>MD.5</summary>

$64 = 2^6$, $p(6) = 11$. $100 = 2^2\cdot5^2$: $p(2)^2 = 4$. Order 15: $p(1)p(1) = 1$, only $\mathbb Z/15$; every abelian group of squarefree order is cyclic.
</details>

<details><summary>MD.6</summary>

The relation matrix is $\mathrm{diag}(m, n)$. The gcd of its entries is $\gcd(m, n) = d_1$, and $d_1d_2 = mn$, so $d_2 = mn/\gcd(m, n) = \operatorname{lcm}(m, n)$. It is cyclic iff $d_1 = 1$, iff $\gcd(m, n) = 1$.
</details>

<details><summary>MD.7</summary>

The relation matrix $\begin{pmatrix}2&3\\4&9\end{pmatrix}$ has entry gcd 1 and determinant 6, so the quotient is $\mathbb Z/6$. The class of $(1, 0)$ has order the least $k$ with $(k, 0) = a(2, 4) + b(3, 9)$:
$4a + 9b = 0$ forces $(a, b) = (9t, -4t)$ and then $k = 18t - 12t = 6t$. So it has order 6 and generates.
</details>

<details><summary>MD.8</summary>

Minimal polynomial: the last invariant factor, $(x - 1)^2(x + 1)$. Characteristic: the product, $(x - 1)^3(x + 1)$. Elementary divisors $x - 1$, $(x - 1)^2$, $x + 1$, so the Jordan form is
$J_1(1)\oplus J_2(1)\oplus J_1(-1)$.
</details>

<details><summary>MD.9</summary>

By the structure theorem $M \cong R^s\oplus\bigoplus R/(d_i)$; the torsion summands are torsion, so if $M$ is torsion-free there are none and $M \cong R^s$. For $I = (2, x)$: generated by 2 and $x$; torsion-free
because $\mathbb Z[x]$ is a domain; not free because any two elements $f, g$ satisfy $gf - fg = 0$, so a basis would be one element and $I$ would be principal, which it isn't (§4(b)). The structure
theorem fails because $\mathbb Z[x]$ is not a PID.
</details>

<details><summary>MD.10</summary>

$G = F^\times$ is a finite abelian group, $G \cong \mathbb Z/d_1\times\cdots\times\mathbb Z/d_k$ with $d_1 \mid \cdots \mid d_k$. Every element satisfies $g^{d_k} = 1$, so all $|G| = d_1\cdots d_k$ elements are roots of
$x^{d_k} - 1$, which has at most $d_k$ roots in a field. So $d_1\cdots d_{k-1} = 1$, i.e. $k = 1$ and $G$ is cyclic.
</details>

<details><summary>MD.11</summary>

Similarity is equality of invariant factors $f_1 \mid \cdots \mid f_k$ with $\sum\deg f_i = n$, and $f_k = m_A$, $\prod f_i = \chi_A$. For $n = 3$: if $\deg m_A = 3$ then $k = 1$; if $\deg m_A = 2$ then $f_1 = \chi_A/m_A$ is
determined; if $\deg m_A = 1$ then $f_1 = f_2 = f_3 = m_A$. So $m_A$ and $\chi_A$ determine the invariant factors. For $n = 4$, $J_2(0)\oplus J_2(0)$ (invariant factors $x^2, x^2$) and
$J_2(0)\oplus J_1(0)\oplus J_1(0)$ (invariant factors $x, x, x^2$) both have $m = x^2$ and $\chi = x^4$ but are not similar.
</details>

<details><summary>MD.12</summary>

$H_1 = \langle a, b\rangle/\langle\partial(\text{face})\rangle$ with $\partial = a + b - a + b = 2b$ (the 1-chains all have boundary 0, since there is one vertex). Relation matrix: the column $(0, 2)^\top$, with Smith form
$(2, 0)^\top$. So $H_1 \cong \mathbb Z/2\times\mathbb Z$, as found with triangulations in the homology chapter.
</details>

<details><summary>MD.13</summary>

With $PAQ = D = \mathrm{diag}(d_1, \ldots, d_n)$, $\mathbb Z^n/A\mathbb Z^n \cong \mathbb Z^n/D\mathbb Z^n = \prod\mathbb Z/d_i$, of order $|d_1\cdots d_n| = |\det D| = |\det P||\det A||\det Q| = |\det A|$, since $\det P, \det Q = \pm1$.
</details>

<details><summary>MD.14</summary>

See [`sims/modules.py`](../sims/modules.py). For $\mathrm{diag}(2, 4, 6, 8)$: elementary divisors $2, 4, 2, 8$ (powers of 2) and $3$. Sorting powers of 2 into a chain, $2, 2, 4, 8$, and putting the 3 with the largest:
invariant factors $(2, 2, 4, 24)$. Check: the gcd of entries is 2, and $2\cdot2\cdot4\cdot24 = 384 = 2\cdot4\cdot6\cdot8$.
</details>

<details><summary>MD.15</summary>

$V_A \cong \bigoplus F[x]/(f_i)$ is cyclic iff there is one invariant factor (a sum of two or more nonzero cyclic modules with $f_1 \mid f_2$ is not cyclic: it is killed by $f_k$, of degree $< n$, while a cyclic module $F[x]/(g)$ of dimension $n$ needs $\deg g = n$). One invariant factor means $f_1 = m_A = \chi_A$. Then $V_A \cong F[x]/(\chi_A)$, and in the basis $1, x, \ldots, x^{n-1}$ the matrix of $x$ is the companion matrix.
</details>
