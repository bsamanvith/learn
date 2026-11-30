# Practice

### 1. Why is $(2,3)$ infeasible in the production example?

### 2. Proof. Show the segment joining two optimal plans is optimal.

### 3. Code. Recover all vertices from the five inequalities.

### 4. Trace an improving edge path for price two from the origin.

### 5. If no ratio bounds an improving direction, what follows?

### 6. Can two bases represent one vertex?

### 7. Proof. Verify the price-two certificate.

### 8. At price 0.5 for x, price the resources to certify 3.5.

### 9. What does an infeasible dual candidate certify?

### 10. Differentiate $-\log(b-ax)$ twice.

### 11. How does the barrier price change when slack halves with fixed $\mu$?

### 12. Why might a boundary optimum appear only as a limit of barrier solutions?

## Solutions

**1.** Its total is five, above the shared capacity four.

**2.** Feasibility is convex. The objective on the segment is a weighted average of identical optimal values.

**3.** Enumerate pairs, skip parallel lines, solve for their intersection and check all inequalities. The output lists $(0,0),(0,3),(1,3),(2,0),(2,2)$.

**4.** Move along the x-axis to $(2,0)$, then raise y to reach $(2,2)$. Profits are zero, four and six.

**5.** There is a feasible ray with increasing objective, so the maximum is unbounded.

**6.** Yes. Degeneracy permits zero-valued basic variables and alternative bases at the same point.

**7.** Price total capacity at one, x capacity at one and y capacity at zero. Unit valuations are two and one, and the total dual cost is $4+2=6$.

**8.** Give shared capacity price 0.5 and y capacity price 0.5; x capacity has zero price. The total is $2+1.5=3.5$.

**9.** Nothing via weak duality. Its pricing may fail to dominate revenue.

**10.** The first derivative is $a/(b-ax)$ and the second is $a^2/(b-ax)^2$.

**11.** It doubles because $y=\mu/s$.

**12.** Positive barrier parameters make zero slack infinitely costly, so strictly feasible solutions can only approach that boundary.
