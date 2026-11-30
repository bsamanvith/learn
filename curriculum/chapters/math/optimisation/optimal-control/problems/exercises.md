# Practice

### 1. Compute the terminal deviation after adjustments $-1,-0.4$ starting at two.

### 2. Why might an open-loop sequence perform poorly after a disturbance?

### 3. How can a hard input limit enter the model?

### 4. Proof. Establish the discrete Bellman step.

### 5. For a state with no dynamics and stage rate $q(x)$, solve the HJB equation.

### 6. Why is exact dynamic programming hard in many dimensions?

### 7. For $\dot x=u$ and $\ell=u^2/2$, derive the unconstrained optimal control in terms of $p$.

### 8. In that example how does $p$ evolve?

### 9. Why does a fixed terminal state change the transversality argument?

### 10. Proof. Derive the scalar Riccati update in the lab.

### 11. Code. Verify the predicted value by forward simulation.

### 12. Solve for the positive fixed point of the scalar recursion.

### 13. For a scalar unit-sensitivity sensor, prior variance one and noise variance one, find posterior variance.

### 14. What happens when the sensor noise variance grows without bound?

### 15. Why does transposition alone not make an estimator a controller?

## Solutions

**1.** The scalar dynamics add inputs, giving $2-1-0.4=0.6$.

**2.** Its later inputs were planned for the original states and do not react to the new deviation.

**3.** Restrict the feasible control set at each time, such as $|u_t|\le U$.

**4.** Any feasible sequence has its first action's stage cost plus at least the optimal remaining cost. Choosing that first action optimally and following an optimal tail attains the bound when minimisers exist.

**5.** The value is $(T-t)q(x)+g(x)$, which has negative time derivative $q(x)$.

**6.** A uniform grid with a fixed number of points per coordinate grows exponentially in state dimension.

**7.** The Hamiltonian is $u^2/2+pu$. Its minimiser is $u=-p$.

**8.** The Hamiltonian has no explicit state dependence, so $\dot p=0$.

**9.** Terminal variations then vanish, so the free-terminal condition cannot be imposed by the same boundary variation.

**10.** Expanding gives $(1+P)u^2+2Pxu+(1+P)x^2$. Completing the square leaves $[1+P/(1+P)]x^2$.

**11.** Compute gains backward, apply them in reverse order, and sum stage plus terminal costs. For four steps the result matches $4P_0=6.470588$ to six decimals.

**12.** From $P=1+P/(1+P)$ obtain $P^2-P-1=0$. The positive root is $(1+\sqrt5)/2$.

**13.** Subtract $1/(1+1)$ from one to obtain one half.

**14.** The gain approaches zero and the posterior approaches the prior covariance.

**15.** They solve different decision problems with different information and boundary data. The algebraic correspondence relates their quadratic recursions.
