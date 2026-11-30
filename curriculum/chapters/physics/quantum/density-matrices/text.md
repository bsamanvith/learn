# Density matrices and mixed states

## 1. From a preparation to an operator

If the source prepares normalized $|\psi_i\rangle$ with probabilities $p_i$, the Born probability for a measurement effect $M$ is $\sum_i p_i\langle\psi_i|M|\psi_i\rangle$. Define $\rho=\sum_i p_i|\psi_i\rangle\langle\psi_i|$ and use cyclicity of trace to write this as $\operatorname{tr}(\rho M)$. Similarly $\langle A\rangle=\operatorname{tr}(\rho A)$. Thus a single operator predicts every measurement statistic accessible on the system.

## 2. Characterize a state

A density operator is Hermitian, positive semidefinite and has trace one. Positivity follows because $\langle v|\rho|v\rangle=\sum_i p_i|\langle v|\psi_i\rangle|^2\ge0$. Conversely, diagonalizing any finite-dimensional operator with these properties gives eigenvalues that form a probability distribution and an orthonormal ensemble realizing it. Its spectral decomposition is one preparation among many. Repeated eigenvalues also make a corresponding eigenbasis nonunique.

## 3. Pure and mixed

A normalized pure state is a rank-one projector with $\rho^2=\rho$. Its purity $\operatorname{tr}\rho^2$ equals one. In dimension $d$, eigenvalues $\lambda_i$ sum to one, so Cauchy–Schwarz gives $\sum_i\lambda_i^2\ge1/d$ with equality for $I/d$. The upper bound one requires all but one eigenvalue to vanish. A coherent superposition can therefore be perfectly pure even though a measurement in a different basis has uncertain outcomes.

## 4. The qubit ball

Write $\rho=(I+\mathbf r\cdot\boldsymbol\sigma)/2$. The Pauli algebra gives $(\mathbf r\cdot\boldsymbol\sigma)^2=|\mathbf r|^2 I$, hence the eigenvalues are $(1\pm|\mathbf r|)/2$. Positivity restricts $|\mathbf r|\le1$ and purity is $(1+|\mathbf r|^2)/2$. Mixing preparations convexly mixes their Bloch vectors. The endpoints in the explorer lie on the surface and their average lies on the connecting chord.

## 5. Nonorthogonal alternatives

Mix $|0\rangle$ with weight $p$ and $\cos(\theta/2)|0\rangle+\sin(\theta/2)|1\rangle$ with weight $1-p$. The Bloch separation angle is $\theta$, twice the angle in the real state-vector coefficients. The resulting vector is $((1-p)\sin\theta,0,p+(1-p)\cos\theta)$. The matrix determinant is $p(1-p)\sin^2(\theta/2)$. At fixed equal weights, orthogonal endpoints maximize mixedness and coincident endpoints give the same pure state on every trial.

## 6. Partial trace from measurement

For an orthonormal basis $|j\rangle_B$ define $\rho_A=\sum_j(I\otimes\langle j|)\rho_{AB}(I\otimes|j\rangle)$. Inserting this resolution of the identity into $\operatorname{tr}[\rho_{AB}(M_A\otimes I)]$ gives $\operatorname{tr}(\rho_A M_A)$. This proves the reduced operator predicts all local statistics and is independent of the chosen basis on $B$. A local operation that simply discards the other subsystem uses this partial trace.

## 7. Purification

Given $\rho=\sum_i\lambda_i|i\rangle\langle i|$, introduce orthogonal labels and prepare $|\Psi\rangle=\sum_i\sqrt{\lambda_i}|i\rangle_A|i\rangle_B$. The partial trace over $B$ gives $\rho$. More generally use the original preparations and orthogonal labels with amplitudes $\sqrt{p_i}$. With rows indexing $A$ and columns indexing $B$, a joint pure coefficient matrix $C$ gives $\rho_A=CC^\dagger$. Changing the basis or applying a unitary on the discarded system preserves local statistics.

## 8. Entropy and what it measures

In bits $S(\rho)=-\operatorname{tr}\rho\log_2\rho=-\sum_i\lambda_i\log_2\lambda_i$, with zero-weight terms defined by their limit. It vanishes for a pure state and is at most $\log_2 d$, attained by the maximally mixed state. For a globally pure bipartite state the two reduced spectra have the same nonzero entries by singular-value decomposition, so their entropies agree and measure pure-state entanglement. For a mixed joint state local entropy alone also includes other uncertainty and does not quantify entanglement.

## 9. Check the predictions

The script builds the preparation mixture, traces a purification via its coefficient matrix, and diagonalizes the result. With equal weights and a Bloch separation of $90^\circ$ it finds eigenvalues $0.146447$ and $0.853553$, purity $0.75$ and entropy $0.600876$ bits. With opposite Bloch vectors and equal weights, it obtains $0.5,0.5$ and one bit. Both preparations use the same fair classical mixing weights. Their quantum spectra differ because the endpoint overlap differs.

## 12. Connections

<Ref to="physics/quantum/operators-and-measurement">Operators and measurement</Ref> gives the Born rule used in the trace formula. <Ref to="math/information/entropy-and-kl">Entropy and KL divergence</Ref> supplies the entropy of a probability distribution, here applied to the eigenvalues.

## Further reading

Nielsen and Chuang develop density operators, partial traces and entropy. Preskill treats generalized state descriptions and bipartite systems. [Preskill’s quantum information notes](https://www.preskill.caltech.edu/ph219/chap2_15.pdf)
