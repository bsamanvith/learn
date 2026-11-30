# Practice

### 1. Compute the tail of the geometric truncation in the sup norm.

### 2. Proof. Every closed linear subspace of a Banach space is Banach.

### 3. Can an incomplete space contain convergent sequences?

### 4. Find the norm of $f(x,y)=x+2y$ on the $\ell^1$ plane.

### 5. Proof. Show $\|ST\|\le\|S\|\|T\|$.

### 6. Code. Test the lab's Euclidean maximum on successively finer angular grids.

### 7. Show that the continuous dual separates distinct points.

### 8. For Euclidean norm, which extension $x+by$ of $f(x,0)=x$ preserves norm one?

### 9. Could the zero functional have a nonzero norm-preserving extension?

### 10. On finitely supported sequences with sup norm take $T_j(x)=jx_j$. Why is the domain assumption essential?

### 11. Suppose $T_nx$ converges for every $x$ on a Banach domain. Bound the norms.

### 12. Why does surjectivity matter in open mapping?

## Solutions

**1.** The first omitted coordinate is largest, so the error is $2^{-(m+1)}$.

**2.** A Cauchy sequence has a limit in the ambient complete space. Closedness places the limit in the subspace.

**3.** Yes. Incompleteness means at least one Cauchy sequence lacks a limit there. Constant sequences still converge.

**4.** It is at most $2(|x|+|y|)$ in absolute value, and $(0,1)$ attains two.

**5.** For each unit vector apply the bound for $S$ to $Tx$, then the bound for $T$ to $x$. Take the supremum.

**6.** Evaluate the functional at each normalised direction and take the maximum. The values approach $\sqrt5$ by continuity and density, with equality when the maximising direction is sampled.

**7.** For $x\ne y$, use a norm-one functional attaining $\|x-y\|$ at $x-y$. Its values at $x$ and $y$ differ.

**8.** Its norm is $\sqrt{1+b^2}$. Only $b=0$ works.

**9.** No. A functional of norm zero vanishes on every vector by homogeneity.

**10.** Each fixed input has only finitely many nonzero outputs, but $\|T_j\|=j$ by the coordinate unit vectors. The domain is incomplete.

**11.** Every convergent sequence is bounded. Uniform boundedness therefore gives $\sup_n\|T_n\|<\infty$.

**12.** Inclusion of a proper line into the plane is bounded but its image of an open interval is not open in the plane.
