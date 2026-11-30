# Practice

### 1. Find the proximal map for $h(u)=u^2/2$.

### 2. Proof. Derive soft thresholding at the boundary $v=\tau$.

### 3. Compute the proximal map for the indicator of nonnegative reals.

### 4. Derive the first proximal-gradient update from zero in the experiment.

### 5. Code. Compute the ratio of objective gaps at iteration eight.

### 6. Why can a step larger than $1/L$ invalidate the descent argument?

### 7. Write the $z$ update for $h(z)=\lambda|z|$.

### 8. Why is solving an unconstrained split without $x=z$ incorrect?

### 9. Does a tiny primal residual alone prove optimality?

### 10. Proof. Use the firm inequality to show the proximal map is 1-Lipschitz.

### 11. For a constant penalty, is firm nonexpansiveness attained with equality?

### 12. How would you recognise a solution to $0\in\partial h(x)+\nabla g(x)$ as a fixed point?

## Solutions

**1.** Differentiation gives $u+(u-v)/\tau=0$, so $u=v/(1+\tau)$.

**2.** At zero the condition is $v/\tau\in[-1,1]$, which holds at one. Strong convexity guarantees uniqueness even at the boundary.

**3.** Project onto the half-line, yielding $\max(v,0)$.

**4.** The gradient proposal is $(1/3,-0.3)$. Threshold both coordinates at $1/9$, giving $(2/9,-0.3+1/9)$.

**5.** Divide 0.3038013 by 0.0396250 to get about 7.67. This is a finite-run ratio, not the rate theorem.

**6.** The quadratic model used in the proof may cease to upper-bound the smooth function.

**7.** Soft-threshold $x_{\rm new}+u$ at $\lambda/\rho$.

**8.** Each variable could minimise its own term at an incompatible location. Equality recovers the original shared argument.

**9.** No. Equal copies may still have a large stationarity or dual residual.

**10.** Bound its right-hand side by the product of distances and divide by the output distance when positive. The zero case already satisfies the bound.

**11.** Yes. The map is the identity, so both sides equal the squared input distance.

**12.** Rearranging the proximal condition gives $x=\operatorname{prox}_{\tau h}(x-\tau\nabla g(x))$.
