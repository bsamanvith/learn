# Practice

### 1. Solve $y'+2y=2$ with $y(0)=0$.

### 2. Proof. Verify the repeated-root mode.

### 3. What real modes correspond to roots $a\pm ib$ with $b\ne0$?

### 4. For $A^2=0$, compute $e^{At}$.

### 5. Prove the flow composition rule for a constant matrix.

### 6. Is replacing $At$ by $\int A(t)\,dt$ always valid for a time-varying system?

### 7. Classify roots $-2\pm3i$.

### 8. For $\operatorname{diag}(1,-1)$ identify a decaying initial state.

### 9. Why is a purely imaginary pair not asymptotically stable?

### 10. Code. Refine the oscillator time grid and compare maxima.

### 11. Check the resonant solution by differentiation.

### 12. Does a large finite-time response alone prove exact resonance?

## Solutions

**1.** Multiplying by $e^{2t}$ and integrating gives $y=1-e^{-2t}$.

**2.** For the operator $(D-r)^2$, the first application to $te^{rt}$ gives $e^{rt}$ and the second gives zero.

**3.** Use $e^{at}\cos bt$ and $e^{at}\sin bt$.

**4.** All powers from the second onward vanish, so the answer is $I+tA$.

**5.** Since $sA$ and $tA$ commute, multiplying the exponential series gives $e^{(s+t)A}=e^{sA}e^{tA}$.

**6.** No. Matrices at different times may not commute, requiring a transition operator with time ordering.

**7.** They give decaying oscillations with envelope $e^{-2t}$ and angular frequency three.

**8.** Any state on the second coordinate axis decays, while generic states with a first component grow.

**9.** Its nonzero modes retain amplitude rather than approaching zero.

**10.** Evaluate the exact response on a finer grid through forty. A nested grid cannot lower the sampled maximum; it approximates the continuous peak.

**11.** Differentiating twice gives $x''=\cos t-t\sin t/2$. Adding $x$ leaves $\cos t$, and both initial data vanish.

**12.** No. Small detuning can produce large beats. The model parameters and long-time envelope distinguish the mechanisms.
