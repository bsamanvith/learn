# Semidefinite programming

A matrix of pairwise inner products remembers relative geometry without coordinates. Its positive-semidefinite condition demands consistency across all pairs. This can make a convex relaxation much stronger than separately bounding every entry.

## 1. Optimising a Gram matrix

For symmetric matrices write $\langle C,X\rangle=\operatorname{tr}(CX)$. Convex combinations of PSD matrices are PSD because all quadratic forms stay nonnegative. Diagonal constraints $X_{ii}=1$ fix vector lengths. Replacing $X=ss^\top$ for signs $s$ by $X\succeq0$ and diagonal ones drops a rank-one restriction. It retains all original solutions and allows vector configurations in higher dimension.

## 2. Matrix-valued slack

Let the dual slack be $S=\sum_i y_i A_i-C$. The gap equals $\operatorname{tr}(SX)$, nonnegative for PSD $S,X$ since it is the trace of $X^{1/2}SX^{1/2}$. Vanishing gap certifies optimality. A strictly feasible primal point satisfying the affine equations with $X\succ0$ gives strong duality and dual attainment when the primal optimal value is finite. Weak duality itself needs no strict-feasibility hypothesis.

## 3. Cutting by a random hyperplane

For signs, the cut indicator is $(1-s_i s_j)/2$. In the relaxation use $(1-X_{ij})/2$. Choose an isotropic random normal $g$ and round by the sign of $\langle g,v_i\rangle$. Project $g$ into the pair's plane. The disjoint angular sectors giving opposite signs have total angle $2\theta$, proving the probability formula. Multiplying the pointwise bound by nonnegative weights and summing gives the approximation guarantee against the relaxed maximum, which bounds the true maximum.

## 4. Nonnegative polynomials by squares

Any factorisation $Q=R^\top R$ gives a sum of squares of the entries of $Rz(x)$. Conversely the coefficient vector of each squared polynomial gives a rank-one Gram contribution. To lower-bound a polynomial $p$, seek the largest $\gamma$ for which $p-\gamma$ has such a certificate. With constraints, hierarchies allow weighted sums of squares multiplied by the constraint polynomials. Higher degree enlarges the search and the matrices. A general nonnegative multivariate polynomial need not itself be a sum of squares.

## Worked experiment

Run **sims/model.py**. All eight sign assignments to a triangle give best cut two. Three unit vectors at 120 degrees give relaxed value 2.25. Testing 12,000 equally spaced hyperplane orientations at full spread produces mean cut 2.0000. At half spread the mean is 1.3333, agreeing with the sum of the three separation angles divided by $\pi$.

## Faded example

For a unit-vector pair with inner product $-1/2$, first compute its relaxed edge value. It is $(1+1/2)/2=3/4$. Its angle is $2\pi/3$, so random hyperplane rounding cuts the edge with probability $2/3$. Sum over the three edges to reproduce the two totals.

## Quick check

Does nonnegative diagonal imply positive semidefiniteness? The matrix with diagonal ones and off-diagonal twos has eigenvalue minus one. Pairwise bounds alone also fail to enforce larger minors.

## Pitfalls and connections

The linear objective resembles <Ref to="math/optimisation/linear-programming">LP</Ref>, while feasibility uses the quadratic-form criterion for <Ref to="math/linalg/positive-definite-matrices">positive-semidefinite matrices</Ref>. A numerical near-feasible matrix may need a residual check before it can certify a bound.
