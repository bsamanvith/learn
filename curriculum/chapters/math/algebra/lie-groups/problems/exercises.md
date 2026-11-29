# Exercises LG: Lie groups and Lie algebras

🟢 warm-up · 🟡 core · 🔴 stretch · 🟣 proof · 🔁 callback · 💻 code. Solutions at the bottom.

---

### LG.1 🟢 Brackets by hand
Verify $[L_x, L_y] = L_z$ by multiplying matrices, and verify $[H, E] = 2E$, $[H, F] = -2F$, $[E, F] = H$ in $\mathfrak{sl}_2$.

### LG.2 🟢 Exponentials
Compute $\exp\begin{pmatrix}0 & -\theta\\ \theta & 0\end{pmatrix}$, $\exp\begin{pmatrix}0 & 1\\0 & 0\end{pmatrix}$ and $\exp\begin{pmatrix}a & 0\\0 & -a\end{pmatrix}$, and say which one-parameter subgroups of $\mathrm{SL}_2(\mathbb R)$ they generate.

### LG.3 🟢 Dimensions
Find the dimensions of $\mathrm{SO}(4)$, $\mathrm{SU}(3)$, $\mathrm{U}(2)$, $\mathrm{SL}_3(\mathbb R)$ and $\mathrm{SE}(3)$.

### LG.4 🟡 The Lie algebra of $\mathrm{SE}(3)$
Write $\mathfrak{se}(3)$ as $4\times4$ matrices, find the bracket of an infinitesimal rotation and an infinitesimal translation, and interpret it.

### LG.5 🟡 Rodrigues' formula
For a unit vector $n$ and $K = \hat n$, show $K^3 = -K$, and deduce $e^{\theta K} = I + \sin\theta\,K + (1 - \cos\theta)K^2$. Show that $\operatorname{tr}e^{\theta K} = 1 + 2\cos\theta$.

### LG.6 🟡 Pauli matrices
Show $\sigma_j\sigma_k = \delta_{jk}I + i\epsilon_{jkl}\sigma_l$, and deduce $(n\cdot\sigma)^2 = I$ and $e^{-i\theta n\cdot\sigma/2} = \cos\frac\theta2I - i\sin\frac\theta2\,n\cdot\sigma$.

### LG.7 🟡 Center and kernel
Find the centre of $\mathrm{SU}(2)$ and of $\mathrm{SO}(3)$, and explain the relation via the double cover.

### LG.8 🟡 The commutator gap
In the scene, with $p_0$ a unit vector, show that the gap after the four moves is $\epsilon^2|e_z\times p_0| + O(\epsilon^3)$. At which points $p_0$ is the gap smallest?

### LG.9 🟣 One-parameter subgroups of $\mathrm{SO}(3)$
Show that every one-parameter subgroup of $\mathrm{SO}(3)$ is rotation about a fixed axis at constant speed. Deduce that $\exp: \mathfrak{so}(3) \to \mathrm{SO}(3)$ is onto, and that it is injective on the open ball $|w| < \pi$.

### LG.10 🟣 Ad and ad
Show that $\frac{d}{dt}\Big|_{t=0}\mathrm{Ad}_{e^{tX}} = \mathrm{ad}_X$ and $\mathrm{Ad}_{e^X} = e^{\mathrm{ad}_X}$. Deduce the Jacobi identity from $\mathrm{Ad}_g[Y, Z] = [\mathrm{Ad}_gY, \mathrm{Ad}_gZ]$.

### LG.11 🟣 Casimir
Show that $C = J_x^2 + J_y^2 + J_z^2$ commutes with $J_x, J_y, J_z$ (with $[J_x, J_y] = iJ_z$ and cyclic), and use Schur's lemma and Theorem 9 to find its value $j(j + 1)$ on $V_{2j}$.

### LG.12 🔴 $\mathrm{SO}(4)$
Show that $(p, q) \mapsto (x \mapsto px\bar q)$, on quaternions $x \in \mathbb H = \mathbb R^4$ with $p, q$ unit quaternions, is a homomorphism $\mathrm{SU}(2)\times\mathrm{SU}(2) \to \mathrm{SO}(4)$ with kernel $\{(1, 1), (-1, -1)\}$. Deduce $\mathfrak{so}(4) \cong \mathfrak{so}(3)\oplus\mathfrak{so}(3)$.

### LG.13 🔴 Tensor products of spins
Decompose $V_{1/2}\otimes V_{1/2}$ and $V_1\otimes V_{1/2}$ (spin labels) into irreducibles by counting $J_z$ eigenvalues. State the Clebsch–Gordan rule.

### LG.14 🔁 Spin and qubits
(Callback to <a href="/physics/quantum/spin-and-qubits/">spin and qubits</a>.) A qubit $\alpha|0\rangle + \beta|1\rangle$ is rotated by $e^{-i\theta n\cdot\sigma/2}$. Show that its Bloch vector $\langle\psi|\sigma|\psi\rangle$ rotates by $\theta$ about $n$, and explain why a $2\pi$ rotation is undetectable for one qubit but detectable in an interferometer.

### LG.15 💻 Exponential and logarithm
Implement $\exp$ for $3\times3$ matrices by scaling and squaring, and $\log$ near $I$ by the series. Check BCH to third order numerically for small random $X, Y$, and measure how the error scales with the size of $X, Y$. Compare with [`sims/lie.py`](../sims/lie.py).

---

## Solutions

<details><summary>LG.1</summary>

$L_xL_y$: row 2 of $L_x$ is $(0, 0, -1)$, row 3 is $(0, 1, 0)$; $L_xL_y = \begin{pmatrix}0&0&0\\1&0&0\\0&0&0\end{pmatrix}$, $L_yL_x = \begin{pmatrix}0&1&0\\0&0&0\\0&0&0\end{pmatrix}$, difference $\begin{pmatrix}0&-1&0\\1&0&0\\0&0&0\end{pmatrix} = L_z$. In $\mathfrak{sl}_2$: $HE = E$, $EH = -E$, so $[H, E] = 2E$; similarly $[H, F] = -2F$; $EF = \mathrm{diag}(1, 0)$, $FE = \mathrm{diag}(0, 1)$, so $[E, F] = H$.
</details>

<details><summary>LG.2</summary>

Rotation by $\theta$ (an elliptic subgroup, a circle); $\begin{pmatrix}1&1\\0&1\end{pmatrix}$, and $e^{tE} = \begin{pmatrix}1&t\\0&1\end{pmatrix}$, shears (parabolic, a line); $\mathrm{diag}(e^a, e^{-a})$, hyperbolic stretches (a line). Every one-parameter subgroup of $\mathrm{SL}_2(\mathbb R)$ is conjugate to one of these three types, according to $\det X > 0$, $= 0$, $< 0$.
</details>

<details><summary>LG.3</summary>

$\mathrm{SO}(4)$: 6. $\mathrm{SU}(3)$: 8. $\mathrm{U}(2)$: 4. $\mathrm{SL}_3(\mathbb R)$: 8. $\mathrm{SE}(3)$: 3 (rotations) + 3 (translations) = 6.
</details>

<details><summary>LG.4</summary>

$\mathfrak{se}(3) = \left\{\begin{pmatrix}\hat w & v\\0 & 0\end{pmatrix}\right\}$. $\left[\begin{pmatrix}\hat w&0\\0&0\end{pmatrix}, \begin{pmatrix}0&v\\0&0\end{pmatrix}\right] = \begin{pmatrix}0&\hat wv\\0&0\end{pmatrix} = \begin{pmatrix}0 & w\times v\\0&0\end{pmatrix}$: rotating, translating, unrotating and untranslating gives a translation in the direction $w\times v$. Translations form an abelian ideal: $\mathfrak{se}(3) = \mathfrak{so}(3)\ltimes\mathbb R^3$.
</details>

<details><summary>LG.5</summary>

$K^2v = n\times(n\times v) = (n\cdot v)n - v$, so $K^2 = nn^T - I$ and $K^3 = K(nn^T - I) = -K$ (since $Kn = 0$). Then $K^{2k+1} = (-1)^kK$ and $K^{2k} = (-1)^{k+1}K^2$ for $k \ge 1$, and summing the series splits into $\sin\theta$ and $1 - \cos\theta$. $\operatorname{tr}K = 0$, $\operatorname{tr}K^2 = \operatorname{tr}(nn^T) - 3 = -2$, so $\operatorname{tr}e^{\theta K} = 3 - 2(1 - \cos\theta) = 1 + 2\cos\theta$.
</details>

<details><summary>LG.6</summary>

Direct computation: $\sigma_k^2 = I$, $\sigma_x\sigma_y = i\sigma_z$, $\sigma_y\sigma_x = -i\sigma_z$, and cyclically. Then $(n\cdot\sigma)^2 = \sum n_jn_k\sigma_j\sigma_k = |n|^2I + i\sum n_jn_k\epsilon_{jkl}\sigma_l = I$ (the antisymmetric $\epsilon$ kills the symmetric $n_jn_k$). So $(n\cdot\sigma)^{2k} = I$, $(n\cdot\sigma)^{2k+1} = n\cdot\sigma$, and the exponential series splits into cosine and sine of $\theta/2$.
</details>

<details><summary>LG.7</summary>

$Z(\mathrm{SU}(2)) = \{\pm I\}$: a central $U$ commutes with all of $\mathfrak{su}(2)$ and so with all of $M_2$, so $U = \lambda I$ with $\lambda^2 = 1$. $Z(\mathrm{SO}(3)) = \{I\}$: a rotation commuting with every rotation fixes every axis. The centre of $\mathrm{SU}(2)$ is exactly the kernel of the cover, and the quotient by it has trivial centre.
</details>

<details><summary>LG.8</summary>

The four moves compose to $M = e^{-\epsilon L_y}e^{-\epsilon L_x}e^{\epsilon L_y}e^{\epsilon L_x} = \exp(\epsilon^2[L_y, L_x] + O(\epsilon^3)) = I - \epsilon^2L_z + O(\epsilon^3)$ (Theorem 5 with $X = -\epsilon L_y$, $Y = -\epsilon L_x$, whose bracket is $\epsilon^2[L_y, L_x] = -\epsilon^2L_z$). So $Mp_0 - p_0 = -\epsilon^2L_zp_0 + O(\epsilon^3) = -\epsilon^2e_z\times p_0 + O(\epsilon^3)$, of length $\epsilon^2|e_z\times p_0| + O(\epsilon^3)$. Smallest (zero to second order) at the poles $p_0 = \pm e_z$, which lie on the axis of the net rotation.
</details>

<details><summary>LG.9</summary>

A one-parameter subgroup is $e^{tX}$ with $X = \hat w$, and $e^{t\hat w}$ is rotation by $t|w|$ about $w/|w|$ (Rodrigues). Onto: every rotation has an axis $n$ (an eigenvalue 1, since $\det R = 1$ and the eigenvalues of an odd-size orthogonal matrix come in conjugate pairs plus a real $\pm1$) and an angle $\theta \in [0, \pi]$, and equals $e^{\theta\hat n}$. Injective on $|w| < \pi$: the angle $|w|$ is recovered from the trace ($\cos|w| = \frac{\operatorname{tr}R - 1}2$, injective on $[0, \pi)$), and for $|w| \in (0, \pi)$ the axis with its sign from the antisymmetric part $\frac{R - R^T}2 = \sin|w|\,\hat n$.
</details>

<details><summary>LG.10</summary>

$\mathrm{Ad}_{e^{tX}}Y = e^{tX}Ye^{-tX}$ has derivative $XY - YX$ at 0. Both $t \mapsto \mathrm{Ad}_{e^{tX}}$ and $t \mapsto e^{t\,\mathrm{ad}_X}$ are one-parameter subgroups of $\mathrm{GL}(\mathfrak g)$ with the same derivative at 0, so they agree (Theorem 2). Differentiating $e^{tX}[Y, Z]e^{-tX} = [e^{tX}Ye^{-tX}, e^{tX}Ze^{-tX}]$ at $t = 0$ gives $[X, [Y, Z]] = [[X, Y], Z] + [Y, [X, Z]]$, which is the Jacobi identity rearranged.
</details>

<details><summary>LG.11</summary>

$[J_x^2, J_z] = J_x[J_x, J_z] + [J_x, J_z]J_x = -i(J_xJ_y + J_yJ_x)$; $[J_y^2, J_z] = J_y[J_y, J_z] + [J_y, J_z]J_y = i(J_yJ_x + J_xJ_y)$; $[J_z^2, J_z] = 0$. They cancel, and similarly for $J_x, J_y$. On the irreducible $V_{2j}$, Schur gives $C = cI$. Evaluate on the top vector $v_0$: $C = J_z^2 + \frac12(J_+J_- + J_-J_+) = J_z^2 + J_z + J_-J_+$, and $J_+v_0 = 0$, $J_zv_0 = jv_0$, so $c = j^2 + j$.
</details>

<details><summary>LG.12</summary>

$|px\bar q| = |p||x||q| = |x|$, so it is orthogonal, and $\mathrm{SU}(2)\times\mathrm{SU}(2) \cong S^3\times S^3$ is connected, so it lands in $\mathrm{SO}(4)$. It is a homomorphism: $(p_1p_2)x\overline{(q_1q_2)} = p_1(p_2x\bar q_2)\bar q_1$. Kernel: $px\bar q = x$ for all $x$; $x = 1$ gives $p = q$, then $p$ is central in $\mathbb H$, so real, $p = \pm1$. Both groups are 6-dimensional and the kernel is finite, so the differential is an isomorphism $\mathfrak{su}(2)\oplus\mathfrak{su}(2) \to \mathfrak{so}(4)$. (It is onto $\mathrm{SO}(4)$, by connectedness and dimension.)
</details>

<details><summary>LG.13</summary>

$V_{1/2}\otimes V_{1/2}$: $J_z$ eigenvalues are sums $\pm\frac12\pm\frac12$: $1, 0, 0, -1$. Remove $V_1$ ($1, 0, -1$): left with $0$, i.e. $V_0$. So $\frac12\otimes\frac12 = 1\oplus0$ (triplet and singlet). $V_1\otimes V_{1/2}$: eigenvalues $\frac32, \frac12, \frac12, -\frac12, -\frac12, -\frac32$ = $V_{3/2}\oplus V_{1/2}$. Clebsch–Gordan: $V_{j_1}\otimes V_{j_2} = V_{j_1+j_2}\oplus V_{j_1+j_2-1}\oplus\cdots\oplus V_{|j_1-j_2|}$.
</details>

<details><summary>LG.14</summary>

The Bloch vector $r$ satisfies $|\psi\rangle\langle\psi| = \frac12(I + r\cdot\sigma)$. Under $U$, $|\psi\rangle\langle\psi| \mapsto U|\psi\rangle\langle\psi|U^\dagger = \frac12(I + U(r\cdot\sigma)U^\dagger) = \frac12(I + (R(U)r)\cdot\sigma)$, and $R(e^{-i\theta n\cdot\sigma/2})$ is the rotation by $\theta$ about $n$ (Theorem 7). A $2\pi$ rotation sends $|\psi\rangle \mapsto -|\psi\rangle$, a global phase, invisible in any measurement on that qubit. But if only one arm of an interferometer is rotated, the relative sign shows up as a shift of the interference pattern: this was observed with neutrons in 1975 (Rauch et al., Werner et al.).
</details>

<details><summary>LG.15</summary>

Scale $X$ by $2^{-s}$ until its norm is below $\frac12$, sum the Taylor series, square $s$ times. For $\log$ near $I$ use $\sum_k(-1)^{k+1}(M - I)^k/k$. With $X, Y$ of size $\epsilon$, the error of $X + Y + \frac12[X, Y]$ should scale as $\epsilon^3$ and that of the third-order formula as $\epsilon^4$: halving $\epsilon$ divides them by about 8 and 16. The simulation checks both bounds at $\epsilon = 0.1, 0.05$.
</details>
