# Practice

### 1. Evaluate $\langle3\delta_0-2\delta_1,\phi\rangle$.

### 2. Proof. Show the unit-area boxes converge distributionally to $\delta_0$.

### 3. What changes if a box of height one shrinks to zero width?

### 4. Prove that a continuous piecewise affine function has its ordinary slopes as weak derivative.

### 5. Compute the derivative of the indicator of $(a,b)$.

### 6. Code. Estimate the box pairing with $\phi(x)=x^2$ near zero.

### 7. Is $|x|$ in $H^1(-1,1)$?

### 8. Proof. Show $H^1$ convergence implies distributional convergence of both functions and first derivatives.

### 9. Find the squared $L^2$ norm of the box slope.

### 10. Verify that $u=x(1-x)/2$ solves the unit-load problem.

### 11. Prove uniqueness for zero Dirichlet data.

### 12. What changes for a pure Neumann problem with zero flux?

## Solutions

**1.** Linearity gives $3\phi(0)-2\phi(1)$.

**2.** Their pairing is the average of $\phi$ on $[-h,h]$. The error from $\phi(0)$ is bounded by $\sup_{|x|\le h}|\phi(x)-\phi(0)|$, which tends to zero by continuity.

**3.** Its area tends to zero. Pairings are bounded by width times the test supremum, so its limit is the zero distribution.

**4.** Integrate by parts on each segment. The inner endpoint terms from adjacent pieces cancel because the values agree.

**5.** The upward jump contributes $\delta_a$ and the downward jump contributes $-\delta_b$.

**6.** Its average over $[-h,h]$ is $h^2/3$ by direct integration. Midpoint quadrature converges to that value, which tends to $\phi(0)=0$.

**7.** Yes. Both the function and its weak derivative $\operatorname{sgn}(x)$ are square integrable on this bounded interval.

**8.** Each $L^2$ error tends to zero. Pair with a fixed smooth compactly supported test and apply Cauchy–Schwarz to each component.

**9.** Width $2h$ times squared height $1/(4h^2)$ gives $1/(2h)$, which diverges as $h$ shrinks.

**10.** It has zero endpoint values and $-u''=1$. Integration by parts gives the weak identity for smooth tests, then density extends it.

**11.** Subtract the identities, test with the difference $w$ and obtain $\int|w'|^2=0$. Poincaré gives $w=0$ in the energy space.

**12.** Constants have zero energy. Existence requires zero total load; a mean constraint can select one representative among solutions differing by constants.
