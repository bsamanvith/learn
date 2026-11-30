# Practice

### 1. Proof. Show $X=VV^\top$ is PSD.

### 2. Which off-diagonal values work in a two-by-two Gram matrix with unit diagonal?

### 3. Why can one solve over $X$ instead of fixed-dimensional vector coordinates?

### 4. Produce a dual bound for maximising $X_{11}$ subject to $\operatorname{tr}X=1,X\succeq0$.

### 5. Why does a strictly positive diagonal alone fail Slater's condition?

### 6. Can a matrix product of two PSD matrices be nonsymmetric?

### 7. Proof. Show the triangle SDP optimum is at most 2.25.

### 8. Code. Enumerate sign cuts and compare with the SDP.

### 9. How can the triangle rounding achieve its exact integer optimum and still lose relaxed value?

### 10. Give a Gram certificate for $1+2x+x^2$.

### 11. What is the largest SOS-certified lower bound for $(x-2)^2+3$?

### 12. Why can Gram representations be nonunique?

## Solutions

**1.** For every $z$, $z^\top Xz=\|V^\top z\|^2\ge0$.

**2.** Its eigenvalues are $1\pm t$, so $-1\le t\le1$.

**3.** The PSD cone is convex, while explicitly fixing a small factor dimension can impose a nonconvex rank constraint.

**4.** Price the trace at one. The slack $I-e_1e_1^\top$ is PSD and the bound one is attained by $X=e_1e_1^\top$.

**5.** Off-diagonal correlations can leave the matrix singular or indefinite.

**6.** Yes if the factors do not commute. The trace argument uses a symmetric sandwich instead.

**7.** Nonnegativity of $\|v_1+v_2+v_3\|^2$ gives $\sum_{i<j}\langle v_i,v_j\rangle\ge-3/2$. Substitute into the three edge terms. Equally spaced vectors attain the bound.

**8.** For each of the eight sign triples count unequal adjacent signs. The maximum is two, below the vector optimum 2.25.

**9.** Every generic line splits the three equally spaced vectors one against two. Two edges cross, while the relaxed sum is 2.25.

**10.** With $z=(1,x)$ take the two-by-two all-ones matrix. It is PSD of rank one and gives $(1+x)^2$.

**11.** Three. Subtracting three leaves a square, and evaluation at two shows no larger bound works.

**12.** Different pairs of monomials can yield the same product, leaving multiple matrix entries for one coefficient constraint.
