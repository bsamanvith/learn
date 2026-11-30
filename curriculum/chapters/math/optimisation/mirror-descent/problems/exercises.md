# Practice

### 1. Proof. Derive the Euclidean case by completing the square.

### 2. Why do affine additions to $h$ preserve the algorithm?

### 3. What if the gradient vanishes at an interior step?

### 4. Prove invariance to a common offset in all losses.

### 5. Code. Verify equal final weights for $(\eta,t)=(1,4)$ and $(0.5,8)$.

### 6. Can an action's weight increase although its loss is positive?

### 7. Minimise $D/\eta+\eta TG^2/2$ over positive $\eta$.

### 8. Why can a Euclidean bound have a larger dimension factor here?

### 9. Does logarithmic dimension dependence hold for every domain?

### 10. Derive the local entropy update by expanding the exponentials.

### 11. For constant costs, what happens in the local model?

### 12. Why can a large additive approximation violate positivity?

## Solutions

**1.** For $h=\|\cdot\|^2/2$ the objective differs from $\|x-(x_t-\eta g_t)\|^2/2$ by a constant. Its minimiser is the projection.

**2.** Their tangent errors vanish identically and the divergence is unchanged.

**3.** The objective reduces to a nonnegative divergence uniquely minimised at the current point under strict convexity.

**4.** Every unnormalised weight gains the same factor $e^{-\eta c}$, which cancels in the normalisation.

**5.** Compare the two corresponding lines of the experiment. Both give best weight 0.981690 because the unnormalised weights coincide.

**6.** Yes. If competing actions have larger losses their unnormalised weights shrink faster.

**7.** Differentiate to find $\eta=\sqrt{2D/(TG^2)}$, giving $G\sqrt{2DT}$ for $D,G>0$.

**8.** A gradient with every coordinate magnitude $G$ has Euclidean norm $\sqrt d G$, even though its infinity norm is $G$.

**9.** No. It uses the entropy diameter from a uniform start and the simplex's natural norm.

**10.** Use $e^{-\eta g_i}=1-\eta g_i+O(\eta^2)$ and expand the normalising denominator. The first-order term is $-\eta p_i(g_i-\sum_jp_jg_j)$.

**11.** Every centred cost is zero, so the direction vanishes.

**12.** A large first-order negative displacement can exceed a coordinate's mass. The exact exponential update keeps it positive.
