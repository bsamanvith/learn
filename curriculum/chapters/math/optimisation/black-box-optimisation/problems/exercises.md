# Practice

### 1. Proof. Derive the optimal spacing for the cubic MSE.

### 2. Code. Double the observation standard deviation and predict the optimal step ratio.

### 3. Why repeat evaluations at an identical input?

### 4. If $C$ is the identity and $\sigma$ doubles, what happens to coordinate variance?

### 5. Proof. Why does a strictly increasing transformation preserve ranking-based selection?

### 6. How many independent entries describe a symmetric dense $d$-dimensional covariance?

### 7. Compute the lower-confidence score for mean two, deviation three and $\kappa=1/2$.

### 8. If the posterior variance is zero, what is expected improvement?

### 9. Which randomness should an observation-noise term represent?

### 10. With 16 entrants at one epoch, keep half and double their total epoch budget. How many reach four epochs?

### 11. If only one continuous coordinate matters, contrast a four-by-four grid with sixteen random trials in two dimensions.

### 12. Why repeat the winning configuration using fresh seeds?

## Solutions

**1.** Differentiate $h^4+\sigma^2/(2h^2)$ to obtain $4h^3-\sigma^2/h^3=0$. Thus $h=(\sigma^2/4)^{1/6}$ for positive noise.

**2.** The optimal scale grows as $\sigma^{1/3}$, so multiply by $2^{1/3}$. Rerun the seeded experiment around that scale.

**3.** Independent repeats reduce the variance of their average and can estimate observation noise.

**4.** It quadruples, since covariance is $\sigma^2 C$.

**5.** Every pairwise order is preserved, as are ties. Given the same samples and tie handling, the selected ranks coincide.

**6.** There are $d(d+1)/2$, illustrating the quadratic memory requirement.

**7.** It is $2-1.5=0.5$.

**8.** The predictive value is deterministic under the surrogate, so improvement is $\max(b-\mu,0)$.

**9.** Variability in repeated evaluations such as different training seeds, distinct from uncertainty about the latent response.

**10.** Eight reach two epochs and four reach four epochs.

**11.** The grid explores four values of the important coordinate. Independent continuous draws almost surely explore sixteen distinct values.

**12.** A high observed score may include favourable noise. Fresh runs estimate performance under the intended random variation.
