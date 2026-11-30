# Practice

### 1. Translate a Gaussian $e^{-x^2}$ at speed two.

### 2. Proof. Derive the solution by differentiating along a path.

### 3. What does transport with $c=0$ do?

### 4. For $\dot x=x$ and initial label 3, recover the label of a point at time $t$.

### 5. If the scalar source is a constant $b$, how does the value change along a characteristic?

### 6. Why might the moving-coordinate representation fail?

### 7. Proof. Derive the shock relation by tracking interval mass.

### 8. Code. Verify the reversed-state mass over the lab interval at time one.

### 9. For initial slope minimum minus two, when does the classical Burgers mapping first become singular?

### 10. For $v=x$ in one dimension compute the density factor after time $t$.

### 11. Verify constant total mass for this example.

### 12. If the density is uniform and velocity is constant, how does it evolve away from boundaries?

## Solutions

**1.** The solution is $e^{-(x-2t)^2}$ with centre at $2t$.

**2.** Along $x=x_0+ct$ the derivative of $u$ is $u_t+cu_x=0$, so $u(x,t)=u(x_0,0)$.

**3.** It fixes every spatial value over time.

**4.** Its current position is $3e^t$; generally the inverse map is $x_0=e^{-t}x$.

**5.** It increases by $bt$ from its initial value.

**6.** Distinct labels can reach the same physical position, making the inverse label map multivalued.

**7.** For a jump at $st$ in a fixed interval the time derivative of mass is $s(u_L-u_R)$. Equate it with incoming minus outgoing flux and rearrange.

**8.** Integrate the fan profile with midpoint cells as in the script. The result is four, matching the initial six plus net flux minus two.

**9.** At $t=1/2$ on the line, provided the minimum is attained.

**10.** The flow derivative is $e^t$, so $\rho(t,x)=e^{-t}\rho_0(e^{-t}x)$.

**11.** Integrate over $x$ and substitute $a=e^{-t}x$. The Jacobian cancels the prefactor.

**12.** It stays uniform because both advection of a constant and divergence of the velocity vanish.
