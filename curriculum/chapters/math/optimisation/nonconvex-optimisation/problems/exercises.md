# Practice

### 1. Proof. Derive a stopping bound for gradient norm below $\epsilon$.

### 2. Find a stationary point that is not a minimum for $-x^2$.

### 3. Can a positive-semidefinite Hessian alone settle a stationary point?

### 4. Code. Compare escape from horizontal starts 0.01 and 0.0001.

### 5. Estimate the escape time of $x_{t+1}=1.1x_t$ to level $a$.

### 6. Classify the curvature at the two wells.

### 7. Find the minimisers for target $a=4$.

### 8. Proof. Verify there are no other local minimisers for $a>0$.

### 9. What changes when $a=0$?

### 10. Verify PL for $f(x,y)=x^2/2$.

### 11. Can the lab double well satisfy a global positive PL constant?

### 12. Distinguish an objective rate from a parameter rate.

## Solutions

**1.** If every squared norm exceeded $\epsilon^2$, the sum would exceed $T\epsilon^2$. Choose $T$ at least $2L(f(x_0)-\inf f)/\epsilon^2$ for an iterate with norm at most the target.

**2.** The derivative vanishes at zero, a strict maximum.

**3.** No. At zero $x^4$ and $-x^4$ both have zero second derivative but opposite local behaviour.

**4.** The script reports steps 43 and 91. The smaller displacement spends longer in the nearly linear growth regime.

**5.** Solve $1.1^t|x_0|\ge a$ to obtain the ceiling of $\log(a/|x_0|)/\log(1.1)$ for $0<|x_0|<a$.

**6.** At $x=\pm1$ the diagonal entries are 2 and 1, so both Hessians are positive definite.

**7.** Both factors $x=\pm2$ achieve zero residual, so both minimise globally.

**8.** The derivative is $4x(x^2-a)$. The three critical points exhaust the candidates and the second derivative at zero is $-4a<0$.

**9.** The objective is $x^4$, with a flat minimum at zero. The positive-curvature argument at the roots no longer applies.

**10.** The half squared gradient is $x^2/2$, equal to the gap. Take $\mu=1$ despite the free $y$ coordinate.

**11.** No. The saddle has zero gradient and a positive objective gap.

**12.** A shrinking scalar gap does not by itself select a unique minimiser or bound distance in flat directions. Such claims need additional structure.
