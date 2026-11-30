# Practice

### 1. Find the first eigenvalue on an interval of length $L$.

### 2. Proof. Show homogeneous Dirichlet data rule out a zero eigenvalue of $-u''$.

### 3. How would you reduce boundary values $u(0)=a,u(1)=b$ to zero?

### 4. Proof. Derive weighted orthogonality for distinct real eigenvalues.

### 5. Why cannot one silently replace the weighted product with the unweighted one?

### 6. Give a Robin boundary condition.

### 7. For forcing $\sin(3\pi x)$ solve the Dirichlet problem.

### 8. Code. Compare midpoint and worst grid errors in the script.

### 9. How does dividing by $(k\pi)^2$ change a coefficient decaying like $1/k$?

### 10. Check the derivative jump explicitly.

### 11. What is the displacement at $x=1/2$ from a point source at $y=1/4$?

### 12. Why does a Green kernel need both coordinates in this bounded problem?

## Solutions

**1.** The condition is $\sqrt\lambda L=\pi$, giving $(\pi/L)^2$.

**2.** The energy identity forces $u'=0$, and the boundary fixes the resulting constant at zero.

**3.** Subtract the affine interpolant $a+(b-a)x$.

**4.** Multiply each eigen-equation by the other's eigenfunction, subtract and integrate. Boundary terms vanish, giving $(\lambda-\mu)\int wu v=0$.

**5.** Orthogonality is derived from the factor $w$ in the eigen-equation.

**6.** A relation such as $u(0)+p(0)u'(0)=0$ fixes a real linear combination of value and flux.

**7.** Only its own mode is present, so $u=\sin(3\pi x)/(9\pi^2)$.

**8.** Evaluate the truncated solution at 0.5 and on the whole grid. The worst error can occur elsewhere, so a single observation does not bound uniform accuracy.

**9.** The output coefficient decays like $1/k^3$, gaining two powers of frequency.

**10.** Right slope $-y$ minus left slope $1-y$ equals minus one.

**11.** The kernel gives $y(1-x)=1/8$.

**12.** Boundary conditions distinguish points near the edges; translation invariance is lost, so the response generally depends on more than $x-y$.
