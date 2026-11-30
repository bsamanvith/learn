# Practice

### 1. Give a case where Monge has no feasible transport but Kantorovich does.

### 2. Proof. Show that the finite set of transport plans is convex.

### 3. Compute the cost of the independent plan in the lab.

### 4. Compute $W_1$ for two unit point masses a distance seven apart.

### 5. Proof. For $\mu_n=(1-1/n)\delta_0+(1/n)\delta_n$, show weak convergence to zero's point mass but no $W_1$ convergence.

### 6. Compare the units of the squared objective with those of $W_2$.

### 7. Find a dual certificate for the lab's cost-one plan.

### 8. Why can adding a constant to all source potentials be harmless?

### 9. In one dimension why is a convex-gradient map nondecreasing?

### 10. Code. Compare the optimal diagonal entry at weights one and four.

### 11. Derive the limiting diagonal entry as $\epsilon$ grows.

### 12. Why can small regularisation make naive numerical scaling unreliable?

### 13. Find the halfway distribution for the monotone lab assignment.

### 14. Compute the kinetic action of that interpolation.

### 15. Why does interpolation of measures by mixture describe different motion?

## Solutions

**1.** From one unit atom to two distinct half-unit atoms, a map cannot split. A joint plan with two half-unit entries works.

**2.** A convex combination preserves nonnegativity and the linear equality constraints on both marginals.

**3.** Each matrix entry is one quarter. The four costs sum to twelve, so the average is three.

**4.** The unique coupling must move the full mass seven units, so the answer is seven.

**5.** Against a bounded continuous test the error is at most $2\|f\|_\infty/n$. Moving the distant mass home costs $n/n=1$, so $W_1$ stays one.

**6.** The objective has squared-distance units; its square root has ordinary distance units.

**7.** Set both source potentials to zero and both target potentials to one. Every route costs at least one, and both diagonal routes cost exactly one.

**8.** Subtract the same constant from every target potential. Feasibility is unchanged and equal total masses cancel the objective change.

**9.** The derivative of a convex function, wherever defined, is monotone. This agrees with the quantile matching rule.

**10.** The grid search gives approximately 0.49100 and 0.36555. Both exceed one quarter, and the second lies closer to independence.

**11.** The exponential tends to one, giving $a\to1/4$ and therefore the independent plan.

**12.** Exponentiating large negative costs divided by a small weight can underflow. Log-domain updates avoid directly forming tiny weights.

**13.** The two half masses move from 0 and 2 to 1 and 3, so at halfway they lie at 0.5 and 2.5.

**14.** Both particles travel with unit speed for unit time. Weighting their squared speeds by half gives action one.

**15.** A convex mixture leaves mass at the endpoints with changing weights. Displacement interpolation places each particle at its intermediate position.
