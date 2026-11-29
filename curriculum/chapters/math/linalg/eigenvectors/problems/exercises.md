# Exercises C11: Eigenvectors and eigenvalues

🟢 warm-up · 🟡 core · 🔴 stretch · 🟣 proof · 🔁 callback · 💻 code. Solutions at the bottom.

---

### C11.1 🟢 By hand
Find the eigenvalues and eigenvectors of $\begin{pmatrix} 2 & 3 \\ 2 & 1 \end{pmatrix}$. Check that they add to the trace and multiply to the determinant.

### C11.2 🟢 Triangular
Find the eigenvalues of $\begin{pmatrix} 3 & 7 & -1 \\ 0 & -2 & 4 \\ 0 & 0 & 5 \end{pmatrix}$ without computing a determinant, and one eigenvector for each.

### C11.3 🟢 Projections and reflections
Without any algebra, give the eigenvalues and eigenvectors of (a) the projection onto the line through $(1, 1)$, (b) the reflection across that line.

### C11.4 🟡 Functions of a matrix
If $A\mathbf v = \lambda\mathbf v$, show that $A^k\mathbf v = \lambda^k\mathbf v$, $(A + cI)\mathbf v = (\lambda + c)\mathbf v$, and, if $A$ is invertible, $A^{-1}\mathbf v = \lambda^{-1}\mathbf v$. What are the eigenvalues of $A^2 - 3A + 2I$ if $A$ has eigenvalues $1, 2, 4$?

### C11.5 🟡 Diagonalise and take a power
Diagonalise $A = \begin{pmatrix} 1 & 2 \\ 2 & 1\end{pmatrix}$ and give a formula for $A^k$. Use it to compute $A^5$.

### C11.6 🟡 A recurrence
$a_{k+2} = a_{k+1} + 2a_k$ with $a_0 = 0$, $a_1 = 1$. Write it as $\mathbf x_{k+1} = M\mathbf x_k$, find $M$'s eigenvalues, and give a closed form for $a_k$.

### C11.7 🟡 Same eigenvalues, not similar
Show that $\begin{pmatrix} 1 & 0 \\ 0 & 1 \end{pmatrix}$ and $\begin{pmatrix} 1 & 1 \\ 0 & 1 \end{pmatrix}$ have the same characteristic polynomial but are not similar.

### C11.8 🟡 AB and BA
Show that $AB$ and $BA$ have the same nonzero eigenvalues. (Hint: if $AB\mathbf v = \lambda\mathbf v$ with $\lambda \ne 0$, look at $B\mathbf v$.) Give an example where $0$ is an eigenvalue of one but not the other (they must be non-square).

### C11.9 🔴 Commuting matrices
$A$ has $n$ distinct eigenvalues and $AB = BA$. Show that every eigenvector of $A$ is an eigenvector of $B$, so $B$ is diagonalised by the same $S$.

### C11.10 🔴 Rotation eigenvectors
Find the complex eigenvectors of the rotation $R_\theta$, and check that their real and imaginary parts give back $R_\theta$ in Theorem 7's form.

### C11.11 🟣 Independence
Prove Theorem 3 by induction on $k$ (a different route from the text's minimal-counterexample proof).

### C11.12 🟣 Nilpotent matrices
$N^m = 0$ for some $m$. Prove that every eigenvalue of $N$ is $0$, and that $N$ is diagonalisable only if $N = 0$.

### C11.13 🟣 Gershgorin and dominance
Prove that a strictly diagonally dominant matrix is invertible, and that if in addition it is symmetric with a positive diagonal, all its eigenvalues are positive.

### C11.14 🔁 Gradient descent on a bowl *(callback to gradients)*
Gradient descent on $J(\mathbf w) = \frac12\mathbf w^\top H\mathbf w$ is $\mathbf w_{k+1} = (I - \eta H)\mathbf w_k$. If $H$ has eigenvalues $1$ and $10$, find the eigenvalues of $I - \eta H$, the range of $\eta$ for which the iteration converges, and the best $\eta$.

### C11.15 💻 Power iteration
Implement power iteration with a Rayleigh-quotient estimate. Run it on a random $50\times50$ symmetric matrix and plot $|\hat\lambda_k - \lambda_1|$ against $k$ on a log scale. Check that the slope matches $2\log_{10}|\lambda_2/\lambda_1|$, then shift ($A - \sigma I$) to speed it up.

## Solutions

<details><summary>C11.1</summary>

$p(\lambda) = \lambda^2 - 3\lambda - 4 = (\lambda - 4)(\lambda + 1)$. $\lambda = 4$: $A - 4I = \begin{pmatrix} -2 & 3 \\ 2 & -3\end{pmatrix}$, so $\mathbf v = (3, 2)$.
$\lambda = -1$: $A + I = \begin{pmatrix} 3 & 3 \\ 2 & 2\end{pmatrix}$, so $\mathbf v = (1, -1)$. Sum $3 = \operatorname{tr}$, product $-4 = 2 - 6 = \det$ ✓.
</details>

<details><summary>C11.2</summary>

$3, -2, 5$ (the diagonal). Eigenvectors by back-substitution: $\lambda = 3$: $(1, 0, 0)$.
$\lambda = -2$: $(A + 2I)\mathbf v = \mathbf 0$ with $v_3 = 0$ gives $5v_1 + 7v_2 = 0$, so $(7, -5, 0)$.
$\lambda = 5$: $v_3 = 1$, row 2: $-7v_2 + 4 = 0$ so $v_2 = 4/7$; row 1: $-2v_1 + 7\cdot\frac47 - 1 = 0$ so $v_1 = 3/2$. Scaled: $(21, 8, 14)$.
Check row 1 of $A\mathbf v$: $3\cdot21 + 7\cdot8 - 14 = 105 = 5\cdot21$ ✓.
</details>

<details><summary>C11.3</summary>

(a) $(1, 1)$ is kept: $\lambda = 1$. $(1, -1)$ is killed: $\lambda = 0$. (b) $(1, 1)$ is kept: $\lambda = 1$; $(1, -1)$ is flipped: $\lambda = -1$.
Every projection has eigenvalues in $\{0, 1\}$ and every reflection in $\{1, -1\}$.
</details>

<details><summary>C11.4</summary>

$A^k\mathbf v = A^{k-1}(\lambda\mathbf v) = \lambda A^{k-1}\mathbf v = \dots = \lambda^k\mathbf v$ by induction. $(A + cI)\mathbf v = \lambda\mathbf v + c\mathbf v$.
Applying $A^{-1}$ to $A\mathbf v = \lambda\mathbf v$ gives $\mathbf v = \lambda A^{-1}\mathbf v$, and $\lambda \ne 0$ since $A$ is invertible.
For $q(\lambda) = \lambda^2 - 3\lambda + 2 = (\lambda - 1)(\lambda - 2)$: $q(1) = 0$, $q(2) = 0$, $q(4) = 6$. (These are *all* the eigenvalues of $q(A)$: by Schur's form, $q(A)$ is triangular-similar with diagonal $q(\lambda_i)$.)
</details>

<details><summary>C11.5</summary>

$\lambda = 3$ with $(1, 1)$ and $\lambda = -1$ with $(1, -1)$. $A^k = \frac{3^k}{2}\begin{pmatrix} 1 & 1 \\ 1 & 1\end{pmatrix} + \frac{(-1)^k}{2}\begin{pmatrix} 1 & -1 \\ -1 & 1\end{pmatrix}$.
$A^5 = \frac{243}2\begin{pmatrix}1&1\\1&1\end{pmatrix} - \frac12\begin{pmatrix}1&-1\\-1&1\end{pmatrix} = \begin{pmatrix} 121 & 122 \\ 122 & 121\end{pmatrix}$.
</details>

<details><summary>C11.6</summary>

$\mathbf x_k = (a_{k+1}, a_k)$, $M = \begin{pmatrix} 1 & 2 \\ 1 & 0 \end{pmatrix}$, $p(\lambda) = \lambda^2 - \lambda - 2 = (\lambda - 2)(\lambda + 1)$.
So $a_k = \alpha 2^k + \beta(-1)^k$; $a_0 = 0$ gives $\beta = -\alpha$ and $a_1 = 1$ gives $3\alpha = 1$. Hence $a_k = \frac{2^k - (-1)^k}{3}$: $0, 1, 1, 3, 5, 11, \dots$ ✓.
</details>

<details><summary>C11.7</summary>

Both have $p(\lambda) = (\lambda - 1)^2$. If $T^{-1}IT = J$ then $J = I$, but $J \ne I$. Equivalently, $I$ has a 2-dimensional eigenspace for $\lambda = 1$ and $J$ a 1-dimensional one, and similarity preserves eigenspace dimensions.
</details>

<details><summary>C11.8</summary>

If $AB\mathbf v = \lambda\mathbf v$ with $\lambda \ne 0$, then $B\mathbf v \ne \mathbf 0$ (else $\lambda\mathbf v = \mathbf 0$), and $BA(B\mathbf v) = B(AB\mathbf v) = \lambda B\mathbf v$. So $\lambda$ is an eigenvalue of $BA$, and symmetrically back.
Example: $A = (1, 0)^\top$ ($2\times1$), $B = (1\ \ 0)$ ($1\times 2$). $BA = (1)$ has eigenvalue $1$ only; $AB = \begin{pmatrix}1&0\\0&0\end{pmatrix}$ has $1$ and $0$.
</details>

<details><summary>C11.9</summary>

If $A\mathbf v = \lambda\mathbf v$, then $A(B\mathbf v) = BA\mathbf v = \lambda B\mathbf v$, so $B\mathbf v \in E_\lambda$. Distinct eigenvalues make each $E_\lambda$ one-dimensional, so $B\mathbf v = \mu\mathbf v$ for some $\mu$ (possibly $0$). Hence $S^{-1}BS$ is diagonal too.
</details>

<details><summary>C11.10</summary>

$R_\theta - e^{i\theta}I = \begin{pmatrix} -i\sin\theta & -\sin\theta \\ \sin\theta & -i\sin\theta\end{pmatrix}$, so (for $\sin\theta \ne 0$) $\mathbf z = (1, -i)$, i.e. $\mathbf u = (1, 0)$, $\mathbf w = (0, -1)$ with $\lambda = e^{i\theta}$.
Theorem 7 uses $\lambda = a - ib$: take $\lambda = e^{-i\theta}$ with $\mathbf z = (1, i)$, so $\mathbf u = \mathbf e_1$, $\mathbf w = \mathbf e_2$, $a = \cos\theta$, $b = \sin\theta$, and the theorem returns $\begin{pmatrix}\cos\theta & -\sin\theta \\ \sin\theta & \cos\theta\end{pmatrix} = R_\theta$ ✓.
</details>

<details><summary>C11.11</summary>

$k = 1$: an eigenvector is nonzero. Step: suppose $\sum_{i\le k+1} c_i\mathbf v_i = \mathbf 0$. Apply $A$ and subtract $\lambda_{k+1}$ times the original: $\sum_{i\le k}c_i(\lambda_i - \lambda_{k+1})\mathbf v_i = \mathbf 0$.
By the inductive hypothesis each $c_i(\lambda_i - \lambda_{k+1}) = 0$, so $c_i = 0$ for $i \le k$. Then $c_{k+1}\mathbf v_{k+1} = \mathbf 0$ forces $c_{k+1} = 0$.
</details>

<details><summary>C11.12</summary>

If $N\mathbf v = \lambda\mathbf v$ then $\mathbf 0 = N^m\mathbf v = \lambda^m\mathbf v$, so $\lambda = 0$. If $N = S\Lambda S^{-1}$ then $\Lambda$ has only zero eigenvalues on its diagonal, so $\Lambda = 0$ and $N = 0$.
</details>

<details><summary>C11.13</summary>

Strict dominance means $|a_{ii}| > R_i$, so $0$ is in no Gershgorin disc, so $0$ is not an eigenvalue, so $A$ is invertible.
If $A$ is symmetric its eigenvalues are real (spectral theorem), and each lies in some interval $[a_{ii} - R_i, a_{ii} + R_i]$ with $a_{ii} - R_i > 0$.
</details>

<details><summary>C11.14</summary>

$I - \eta H$ has eigenvalues $1 - \eta$ and $1 - 10\eta$ (Exercise C11.4). Convergence needs both in $(-1, 1)$: $0 < \eta < 0.2$.
The rate is $\max(|1 - \eta|, |1 - 10\eta|)$, minimised where they balance: $1 - \eta = 10\eta - 1$, $\eta = 2/11$, rate $9/11 = (\kappa - 1)/(\kappa + 1)$ with $\kappa = 10$.
See <a href="/math/linalg/conditioning-and-norms/">norms and conditioning</a>.
</details>

<details><summary>C11.15</summary>

```python
import numpy as np
rng = np.random.default_rng(1)
B = rng.standard_normal((50, 50)); A = (B + B.T) / 2
lam = np.linalg.eigvalsh(A); l1 = lam[np.argmax(abs(lam))]
x = rng.standard_normal(50); errs = []
for k in range(200):
    x = A @ x; x /= np.linalg.norm(x); errs.append(abs(x @ A @ x - l1))
```

For a symmetric matrix the Rayleigh quotient error falls like $|\lambda_2/\lambda_1|^{2k}$, twice the rate of the vector. Random symmetric matrices have close top eigenvalues, so convergence is slow; shifting by $\sigma$ changes the ratio to $|\lambda_2 - \sigma|/|\lambda_1 - \sigma|$, and inverse iteration $(A - \sigma I)^{-1}$ with $\sigma$ near $\lambda_1$ converges in a handful of steps.
</details>
