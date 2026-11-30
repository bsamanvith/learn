# Statistical mechanics of learning

## 1. The Gibbs ensemble of weights

Given inputs $x_\mu\in\mathbb R^d$ and signs $y_\mu$, let $E_D(w)=\sum_\mu \mathbf 1\{y_\mu w^\top x_\mu\le0\}$. Draw $w$ from a spherical prior tilted by $e^{-\beta E_D(w)}$. The partition sum measures prior volume weighted by training loss. As $\beta\to\infty$ it concentrates on minimum loss. When strict separators exist the zero-loss version space has positive spherical volume. A typical dataset is studied via a quenched average of $\log Z_D$.

## 2. Count the signs of a homogeneous separator

Assume nonzero patterns are in general linear position: every subset of at most $d$ is independent. In weight space each pattern defines a hyperplane through the origin and each open region has a unique sign vector. Adding the last hyperplane cuts a region precisely when it intersects that region's interior. The affected regions are counted by the induced arrangement on the new hyperplane, one dimension lower. Thus the number $C(P,d)$ obeys $C(P,d)=C(P-1,d)+C(P-1,d-1)$ with $C(1,d)=2$ and $C(P,1)=2$. Equivalently, for boundary cases beyond available patterns use zero binomial coefficients.

## 3. From the recurrence to capacity

Pascal's identity and the boundary cases give $C(P,d)=2\sum_{j=0}^{d-1}\binom{P-1}{j}$. With independent fair signs, divide by $2^P$ to obtain $\Pr(\mathrm{separable})=\Pr(B\le d-1)$ for $B\sim\mathrm{Binomial}(P-1,1/2)$. At $P=2d$ symmetry gives one half. At fixed load $\alpha=P/d$ the law of large numbers sends this probability to one below two and zero above two. This is a typical random-label threshold, distinct from the worst-case shattering dimension $d$.

## 4. Gardner's question

For normalised real weights impose a positive stability margin on every signed field. Gardner studies the volume satisfying all inequalities and its typical logarithm over patterns. At zero margin its spherical perceptron capacity agrees with the separation threshold for random unbiased patterns in the usual large-system setting. A positive margin removes solutions, so capacity cannot increase as the margin rises. Quantised weights, correlations, class imbalance and an affine bias alter the counting problem.

## 5. Teacher and student geometry

A teacher sets $y=\mathrm{sgn}(w_*^\top x)$ and a student predicts with $w$. Suppose the test input is isotropic Gaussian and both vectors are nonzero. Project onto their common plane. Rotational symmetry makes the polar angle uniform. The two decision lines cut out two disagreement wedges of angle $\theta$ each, with $\cos\theta=w^\top w_*/(\|w\|\|w_*\|)$. Thus test error is $\theta/\pi$. Learning curves additionally require a training rule or a posterior over the many compatible students.

## 6. A noisy regression calculation

Take $X$ with $n$ independent standard Gaussian rows in $d$ dimensions and labels consisting only of independent mean-zero noise with variance $\sigma^2$. For $d<n$ the least-squares estimate is $(X^\top X)^{-1}X^\top y$. Conditional noise averaging gives covariance $\sigma^2(X^\top X)^{-1}$. For $d>n$ the minimum-norm solution is $X^\top(XX^\top)^{-1}y$, whose expected squared norm at fixed design is $\sigma^2\mathrm{tr}[(XX^\top)^{-1}]$. An independent isotropic test input turns squared coefficient norm into excess prediction risk.

## 7. Why the peak occurs

To average an inverse Gaussian Gram matrix, consider one diagonal entry. By the Schur complement it is the reciprocal squared length of a column after projecting it orthogonal to the others. For an $a$ by $b$ standard Gaussian matrix with $a\ge b$, the residual has $a-b+1$ independent Gaussian coordinates in distribution. Integrating the chi-square density gives $\mathbb E[1/\chi_k^2]=1/(k-2)$ for $k>2$. Summing diagonals yields expected excess risk $\sigma^2\min(n,d)/(|n-d|-1)$ for $|n-d|>1$. Small singular values make the expectation divergent in the intervening cases despite full rank almost surely.

## 8. Limits of the model

The regression peak occurs near $d/n=1$, whereas random-label perceptron separability changes near $P/d=2$. These statements concern different data, losses and outcomes. Adding a nonzero regression teacher adds projection bias when $d>n$. Ridge regularisation lifts small Gram eigenvalues. Random-feature models can exhibit related interpolation peaks, but changing the feature spectrum can change their size and shape. Reaching zero training loss alone determines neither the sign nor the magnitude of a generalisation change.

## 9. Reproduce the three comparisons

At dimension eight the script finds exact separation probabilities $1$, $0.5$, and $0.0465698$ at loads one, two, and three. A fixed teacher–student pair with cosine $0.5$, evaluated on independent Gaussian test inputs, gives empirical disagreement $0.33171$ against the angular prediction $1/3$. The final experiment samples Gaussian regression designs on both sides of interpolation and compares mean excess risk with the finite-dimensional formula. The classifier curves in the lab use the exact binomial recurrence and contain no simulation noise.

## 12. Connections

<Ref to="physics/thermal/spin-glasses">Spin glasses</Ref> introduces quenched free energies and replicas. <Ref to="ml/theory/double-descent">Double descent</Ref> examines interpolation in statistical learning.

## Further reading

Cover derives the finite-dimensional region count. Gardner computes typical volume in constrained weight spaces. Hastie and coauthors study ridgeless risk and random features. [Cover](https://isl.stanford.edu/people/cover/papers/paper2.pdf) · [Gardner](https://doi.org/10.1088/0305-4470/21/1/030) · [Hastie et al.](https://arxiv.org/abs/1903.08560)
