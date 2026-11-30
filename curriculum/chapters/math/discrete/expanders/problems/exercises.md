# Practice

### 1. Find conductance of a consecutive half of an even $n$-cycle.

### 2. Proof. Show a uniform lower bound on $\gamma$ gives uniform expansion.

### 3. Can two graphs with the same conductance have different gaps?

### 4. Compute the total variation distance between a point mass and uniform on ten vertices.

### 5. Proof. Show that any walk from one vertex on a fixed-degree graph needs order $\log n$ steps to mix to small constant error.

### 6. Code. Reproduce the experiment from every starting vertex.

### 7. For cubic graphs give the Ramanujan upper bound on nontrivial eigenvalue magnitudes.

### 8. Why do complete graphs fail the bounded-degree requirement as a family?

### 9. If a connected bipartite graph has a $-d$ eigenvalue, does it violate the Ramanujan condition?

### 10. Compare randomness costs for $t$ vertices when $n,d$ are powers of two.

### 11. Write the covariance of a centred function after two stationary lazy steps.

### 12. If all parity checks adjacent to an error set see two errors each, will they signal a failure?

## Solutions

**1.** Two edges leave $n/2$ vertices of degree two, giving $2/n$. Consequently the cycles cannot form an expander family.

**2.** For each graph the Rayleigh quotient argument yields $\Phi\ge\gamma/2$. A lower bound independent of size survives division by two.

**3.** Yes. The prism and Petersen experiment gives equal conductance and different second eigenvalues. Cheeger's inequalities leave an interval.

**4.** One vertex differs by 0.9 and nine by 0.1, giving total variation 0.9.

**5.** After $t$ steps including holds, its support has size at most $(d+1)^t$. The complement has uniform mass at least $1-(d+1)^t/n$ and walk mass zero. Constant error below one forces $t$ of order at least $\log n$.

**6.** Replace the initial row of the identity by each of the ten rows and iterate $P$. Vertex transitivity makes the total variation distances equal within either graph; compare sorted rows to remove vertex labels.

**7.** Substitution of $d=3$ yields $2\sqrt{2}$.

**8.** Their degree is $n-1$, even though they have excellent cut ratios and spectral gaps.

**9.** No. Its forced alternating mode is excluded. Non-lazy mixing from a point may still be periodic.

**10.** Independent uniform vertices use $t\log_2 n$ bits. A walk uses $\log_2 n+(t-1)\log_2 d$ bits.

**11.** It is $\langle f,P^2 f\rangle_u$. Since $P$ is symmetric, this equals $\|Pf\|_u^2$.

**12.** No. Each has even parity. The code argument needs enough checks with odd, often exactly one, erroneous neighbours.
