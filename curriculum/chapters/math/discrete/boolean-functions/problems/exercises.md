# Practice

### 1. Proof. Derive the coefficients of a dictator $f(x)=x_j$.

### 2. Compute the Fourier expansion of the indicator both signs are positive.

### 3. Check Parseval for that indicator.

### 4. Proof. Derive total influence as a weighted sum over degrees.

### 5. Compute the influence of one voter in majority of three directly.

### 6. Code. Replace majority by a constant in the enumerator and predict its curve.

### 7. Obtain the weaker variance-over-$n$ bound from Parseval.

### 8. A rule ignores its last coordinate. Can it still satisfy KKL?

### 9. Why does symmetry turn a bound on one coordinate into a bound on total influence?

### 10. Find the mean-square error of truncating majority of three at degree one.

### 11. Why can perfect classification coexist with positive squared approximation error?

### 12. How many coefficients must a degree-two learner consider on $n$ bits?

## Solutions

**1.** It is exactly the character on the singleton containing $j$. Orthonormality gives coefficient one there and zero elsewhere.

**2.** The product $(1+x_1)(1+x_2)/4$ equals one precisely there. Expanding gives four coefficients of $1/4$.

**3.** Four squared coefficients sum to $1/4$, its probability of taking value one and hence its mean square.

**4.** Each influence sums squares over subsets containing its coordinate. Summing over coordinates counts subset $S$ precisely $|S|$ times.

**5.** The voter matters exactly when the other two disagree. Under uniform independent inputs the probability is one half.

**6.** All weight moves to degree zero. Stability is one and disagreement zero for all input correlations.

**7.** Total influence weights every nonconstant squared coefficient by at least one. Divide by the number of coordinates to lower-bound the maximum.

**8.** Yes. That coordinate has zero influence, but the maximum can be attained by another coordinate.

**9.** If permutations preserving the rule act transitively on coordinates, all influences are equal. Multiply the lower bound on their common value by $n$.

**10.** The discarded cubic coefficient has squared weight $1/4$, so the error is $1/4$.

**11.** A real predictor may have the correct sign everywhere but the wrong magnitude. For majority the linear term has the correct sign.

**12.** Count the empty subset, the $n$ singletons and the $\binom n2$ pairs, giving $1+n+\binom n2$.
