# Practice

### 1. Proof. Show equal diffusivity cannot destabilise a linearly stable constant equilibrium.

### 2. Code. Identify a growing and a decaying spatial mode in the unequal-diffusion experiment.

### 3. Can an unstable band be absent from a particular spatial domain?

### 4. Derive the peak condition from the first integral.

### 5. If speed quadruples, what happens to the pulse width?

### 6. Compare a KdV solitary wave with a Burgers shock.

### 7. Proof. Derive the pressure cancellation on a periodic box.

### 8. How can energy still move between scales with zero integrated advective work?

### 9. What changes with external forcing $f$?

### 10. Give a sequence with bounded $L^2$ norm but growing derivative norm.

### 11. Why doesn't a resolved smooth numerical solution settle global regularity?

### 12. Does the abstract dispersion experiment test Navier–Stokes regularity?

## Solutions

**1.** Subtracting $dqI$ subtracts $dq\ge0$ from each reaction eigenvalue, leaving every real part negative.

**2.** At $q=4$ the dominant real part is 0.37784; at $q=49$ it is −0.05701. Direct eigenvalue evaluation reproduces the signs.

**3.** Yes. The boundary conditions may allow no Laplacian eigenvalue within that band.

**4.** At a positive maximum $U'=0$, so $U^2(c-2U)=0$ gives $U=c/2$.

**5.** Its width scale halves because it is proportional to $c^{-1/2}$.

**6.** A KdV pulse is smooth and localised with dispersion balancing steepening. A shock is a discontinuity satisfying a flux balance and entropy condition.

**7.** Integrate $u\cdot\nabla p=\nabla\cdot(pu)-p\nabla\cdot u$. The volume term and periodic boundary flux vanish.

**8.** The nonlinear term redistributes energy among modes even though its net contribution sums to zero.

**9.** The energy derivative gains $\int u\cdot f$, allowing energy injection or extraction.

**10.** On a fixed periodic interval $f_n(x)=\sin(nx)$ has constant $L^2$ norm while $\|f'_n\|_2$ grows linearly with $n$.

**11.** It treats specific data, finite time, finite precision and finite spatial scales. The mathematical claim concerns all admissible data and all times.

**12.** No. It computes the linear spectrum of a separate two-component reaction–diffusion equilibrium.
