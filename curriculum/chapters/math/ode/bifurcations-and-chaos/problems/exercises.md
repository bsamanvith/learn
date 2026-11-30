# Practice

### 1. Classify the branches of $\dot x=\mu x-x^3$ for positive $\mu$.

### 2. Proof. Verify the stability exchange in the transcritical form.

### 3. Find the attracting cycle radius in the supercritical Hopf example.

### 4. Prove interval invariance for $0\le r\le4$.

### 5. At $r=2.8$ compute the positive fixed point and multiplier.

### 6. Code. Detect the difference between a fixed point and a two-cycle in the saved tail.

### 7. Compute the fixed-point exponent at $r=2.8$.

### 8. For a period-two orbit with derivatives $-2$ and $0.2$, find the exponent.

### 9. What if the orbit lands exactly at a critical point where $f'=0$?

### 10. Compute the Lorenz divergence directly.

### 11. Why cannot an autonomous scalar continuous-time ODE with unique solutions reproduce a logistic period-two orbit?

### 12. What would strengthen a numerical sensitivity experiment?

## Solutions

**1.** The origin has derivative $\mu>0$, and at $\pm\sqrt\mu$ the derivative is $-2\mu<0$.

**2.** The derivative is $\mu-2x$. At zero and $\mu$ the derivatives are $\mu$ and $-\mu$, reversing signs as the parameter crosses zero.

**3.** For $\mu>0$ the positive radial root is $\sqrt\mu$, with negative radial derivative there.

**4.** On $[0,1]$, $x(1-x)$ lies between zero and one quarter. Multiplication by $r$ keeps the result in $[0,1]$.

**5.** The point is $1-1/2.8\approx0.64286$ and multiplier $-0.8$.

**6.** Compare $|x_t-x_{t-1}|$ with $|x_t-x_{t-2}|$ after burn-in. At 3.2 the second difference is tiny while the first remains substantial.

**7.** It is $\log(0.8)\approx-0.2231$, matching the simulation.

**8.** The two-step magnitude is 0.4, giving per-step exponent $\log(0.4)/2$.

**9.** The tangent product vanishes from that step and its log has a minus-infinite contribution. Handle it explicitly.

**10.** The three diagonal partial derivatives are $-\sigma,-1,-\beta$, whose sum is negative for positive parameters.

**11.** Between equilibria the scalar flow is monotone along trajectories and cannot reverse at a regular point. The logistic model updates in discrete time.

**12.** Check integration or iteration accuracy, vary initial conditions and horizon, and estimate tangent growth. These tests assess reproducibility without proving an invariant attractor.
