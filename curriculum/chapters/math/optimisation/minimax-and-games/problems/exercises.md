# Practice

### 1. Proof. Derive weak minimax inequality without convexity.

### 2. For the matrix with diagonal 1 and off-diagonal $-1$, find its mixed value.

### 3. Does this matrix have a pure saddle?

### 4. From $(0,1)$ take one simultaneous step at $\eta=1/2$.

### 5. Proof. Establish the $k$-step radius formula.

### 6. What makes zero an exceptional starting state?

### 7. Code. Compare both radii at $\eta=0.25$ after twelve steps.

### 8. Minimise the squared-radius multiplier over positive step sizes.

### 9. Would stepping from the probe twice implement extragradient?

### 10. Show the bilinear field is monotone but not strongly monotone.

### 11. Find the solution for constant $F(x)=1$ on $[0,1]$.

### 12. Why distinguish averaged and last-iterate guarantees?

## Solutions

**1.** For each $x$, $\min_{x'}L(x',y)\le L(x,y)\le\max_{y'}L(x,y')$ for every $y$. Maximise the left over $y$, then minimise the right over $x$.

**2.** A uniform row mix gives payoff zero against either column. A uniform column mix also gives zero against either row, certifying value zero.

**3.** No. Each pure row can meet a matching column of payoff one, while each pure column can meet a differing row of payoff minus one.

**4.** The new point is $(-1/2,1)$ with squared radius $5/4$.

**5.** Apply the one-step squared-radius identity inductively. The radius is $(1+\eta^2)^{k/2}$ times its initial value.

**6.** Both gradients vanish, so the iterate stays at the equilibrium.

**7.** The experiment gives 1.43871 for simultaneous updates and 0.69609 for extragradient.

**8.** Differentiate $1-\eta^2+\eta^4$. The minimum occurs at $\eta=1/\sqrt2$ and equals $3/4$.

**9.** No. The correction uses a gradient evaluated at the probe but a base point equal to the original iterate.

**10.** For a displacement $(a,b)$ the field difference is $(b,-a)$. Their inner product is zero for all displacements, so no positive strong-monotonicity constant works.

**11.** At zero the product $1(x-0)$ is always nonnegative. Every positive candidate fails by testing $x=0$.

**12.** Rotation can make averages close to the centre while individual points remain far from it.
