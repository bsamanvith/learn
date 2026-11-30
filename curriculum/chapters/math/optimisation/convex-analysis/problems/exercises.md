# Practice

### 1. Compute the subdifferential of $2|x|$ at zero.

### 2. Proof. Show subgradients are monotone.

### 3. Find the subgradients of the indicator of $[0,\infty)$ at zero.

### 4. Prove the conjugate of $x^2/2$ is $y^2/2$.

### 5. Code. Recover the contact point as the slope of the conjugate near $y=1.75$.

### 6. Derive the conjugate of $|x|$.

### 7. Find the conjugate of $\mu x^2/2$ for $\mu>0$.

### 8. Can a strongly convex function have a corner?

### 9. Why does inverse curvature appear for a quadratic?

### 10. Compute $D_h(3,1)$ for $h(x)=x^2/2$.

### 11. Show that strictly convex differentiable $h$ yields a positive divergence at distinct points.

### 12. Why restrict the entropy base point to positive coordinates?

## Solutions

**1.** Testing either sign gives the interval $[-2,2]$.

**2.** Write the support inequalities at $x,y$ with subgradients $g,h$. Add and rearrange to obtain $\langle g-h,x-y\rangle\ge0$.

**3.** The required inequality says $gz\le0$ for every nonnegative $z$, hence $g\le0$.

**4.** Complete the square: $xy-x^2/2=y^2/2-(x-y)^2/2$. The supremum occurs at $x=y$.

**5.** Sample the conjugate at adjacent slopes and form a centred difference. On this branch it equals $(y-1)^2/2$, whose derivative gives 0.75.

**6.** If $|y|\le1$, $yx-|x|\le0$ with equality at zero. Otherwise take $x$ large with the sign of $y$ to obtain infinity.

**7.** The maximiser is $y/\mu$, giving $y^2/(2\mu)$.

**8.** Yes. Adding $|x|$ to a positive quadratic preserves strong convexity and creates a corner at zero.

**9.** Its gradient multiplies by $\mu$. Solving for the input divides by $\mu$, which is the gradient of the conjugate.

**10.** Half the squared difference is two.

**11.** If a distinct point lay on the same tangent, convexity would force equality with that line along the segment, violating strict convexity.

**12.** Its gradient contains logarithms. At a zero base coordinate positive target mass can give infinite KL divergence.
