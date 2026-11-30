# Practice

### 1. List the minimum covers of a triangle.

### 2. Can a single selected vertex cover a nontrivial star?

### 3. Show how to require exactly one of three choices.

### 4. Proof. Show rounding every $x_v\ge1/2$ up selects a cover of cost at most twice the fractional cost for nonnegative weights.

### 5. Code. Enumerate the nine-cycle and compare bounds.

### 6. Can an optimal fractional vector coexist with an integral optimum of the same value?

### 7. Trace branching on one triangle variable.

### 8. Why is the odd-cycle cut valid?

### 9. If an incumbent costs 12 and an LP node bound is 12.1, what can be pruned?

### 10. Proof. Show a directed incidence matrix is totally unimodular.

### 11. Give a TU matrix with fractional vertex if the right side is fractional.

### 12. What distinguishes a bipartite edge incidence matrix from that of an odd cycle?

## Solutions

**1.** Each pair of its three vertices covers every edge, giving three minimum covers.

**2.** Yes. Its centre meets every edge.

**3.** Use binary variables and the equality $x_1+x_2+x_3=1$.

**4.** Every edge has an endpoint at least one half. Each rounded indicator is at most twice its fractional value. Multiply by weights and sum.

**5.** Among the 76 feasible binary covers the minimum size is five. The LP bound is 4.5, giving ratio $10/9$.

**6.** Yes. On an even cycle the all-half vector ties selection of alternating vertices.

**7.** If $x_1=0$, both other variables must be one. If $x_1=1$, at least one further unit is needed to cover the opposite edge. Both branches cost at least two.

**8.** Adding all edge inequalities gives a half-integral lower bound on an integer sum; rounding that lower bound upward preserves every integer solution.

**9.** All descendants of that node, since minimisation there cannot beat the incumbent.

**10.** Induct on square minor size. Expand a column with at most one nonzero. If every column contains both its opposite signs, the selected rows sum to zero, so the determinant is zero.

**11.** The one-dimensional constraint $x\le1/2$ with $x\ge0$ has matrix entries of magnitude one but vertex $1/2$.

**12.** In a bipartite graph one side's rows can be sign-flipped to obtain a directed incidence matrix. An odd cycle has no consistent two-side assignment.
