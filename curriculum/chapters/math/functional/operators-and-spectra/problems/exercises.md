# Practice

### 1. Proof. For diagonal $Te_j=a_je_j$ with $a_j\to0$, show compactness.

### 2. Does coordinate projection onto the first $m$ basis vectors converge to the identity in operator norm?

### 3. Find a compact operator of infinite rank.

### 4. Proof. Show eigenvectors for distinct eigenvalues of a real self-adjoint operator are orthogonal.

### 5. For $Te_j=e_j/j$, can zero have an eigenvector?

### 6. Which order should a norm-optimal spectral truncation use?

### 7. Check that the Green kernel vanishes at both endpoints.

### 8. Code. Compute the midpoint slice for successive odd and even truncations.

### 9. Find the midpoint diagonal of the exact kernel.

### 10. Test $u_k=k^{-2}$ for membership in the Laplacian domain.

### 11. If $f=e_k$, compute the solution of $Au=f$.

### 12. Why can the Neumann problem have a different inverse even with the same differential expression?

## Solutions

**1.** Truncation after $m$ gives finite rank and norm error $\sup_{j>m}|a_j|$, which tends to zero.

**2.** No. It converges on each fixed vector, yet the error on $e_{m+1}$ is one.

**3.** The diagonal $Te_j=e_j/j$ is compact by the truncation estimate and has infinitely many nonzero independent outputs.

**4.** Apply self-adjointness to eigenvectors $u,v$. It gives $(\lambda-\mu)\langle u,v\rangle=0$, so the inner product vanishes.

**5.** No, every coefficient would have to vanish. Nevertheless the inverse would multiply by $j$ and cannot be bounded.

**6.** Keep eigenvalues of largest absolute magnitude. The error on the orthogonal complement is the largest omitted magnitude.

**7.** At $x=0$ both terms vanish. At $x=1$ the minimum equals $y$ and subtraction cancels it.

**8.** Sum $2\sin(k\pi x)\sin(k\pi/2)/(k\pi)^2$. Adding an even term leaves the slice unchanged up to rounding, although the operator gains a mode.

**9.** Insert $x=y=1/2$ to obtain $1/2-1/4=1/4$.

**10.** It is square summable, but multiplying by $(k\pi)^2$ leaves a nonzero constant sequence. The output fails to belong to $\ell^2$.

**11.** The solution is $e_k/(k\pi)^2$, belonging to the domain with the prescribed endpoint conditions.

**12.** Constant functions satisfy zero-derivative boundary conditions and lie in its kernel. An inverse then needs a restriction such as mean-zero data and solutions.
