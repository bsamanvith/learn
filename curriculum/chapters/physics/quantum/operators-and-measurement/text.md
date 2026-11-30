# Operators, observables and measurement

## 1. What an observable specifies

For finite systems an observable is a Hermitian matrix $A=A^\dagger$. Its distinct eigenvalues label ideal outcomes. Its spectral projectors specify the subspaces associated with those outcomes. The instrument also specifies how a prepared system changes when it produces a record. This extra information matters even if two instruments give exactly the same first-outcome frequencies.

## 2. Why the spectrum is real

If $Au=au$ with $u$ nonzero, then $a\langle u,u\rangle=\langle u,Au\rangle$ is real by Hermiticity. Eigenvectors of distinct eigenvalues are orthogonal since $\langle u,Av\rangle=\langle Au,v\rangle$. To prove completeness over the complex numbers, take a root of the characteristic polynomial and a corresponding unit eigenvector. Its orthogonal complement is invariant by the same inner-product identity. Restriction there is Hermitian. Induction in the dimension constructs a full orthonormal eigenbasis.

## 3. From eigenvectors to outcomes

Sum $|u\rangle\langle u|$ over an orthonormal basis for eigenvalue $a$ to obtain $P_a$. The sum projects onto the entire eigenspace and is independent of that basis. Orthogonality and completeness imply $P_aP_b=\delta_{ab}P_a$ and $\sum_aP_a=I$. Expanding an arbitrary vector in the eigenbasis now proves $A=\sum_a aP_a$.

## 4. Moments of a distribution

In a density operator $\rho$, $p_a=\operatorname{tr}(\rho P_a)$ is nonnegative and sums to unity. The mean is $\sum_a a p_a=\operatorname{tr}(\rho A)$, and the variance is $\operatorname{tr}(\rho A^2)-\operatorname{tr}(\rho A)^2$. For bright and dark values $+1,-1$ with bright weight $p$, the mean is $2p-1$ and the variance is $4p(1-p)$. Repeating the preparation supplies the ensemble for that variance.

## 5. Conditioning on a record

An ideal Lüders measurement gives $\rho_a=P_a\rho P_a/p_a$ for $p_a>0$. A repeat measurement then gives $a$ with certainty because $P_a$ is idempotent. If no result is retained, average the conditional states with their Born weights to obtain $\sum_aP_a\rho P_a$. A conditional state on a zero-probability event is undefined.

## 6. A three-state example

Prepare $\sqrt{p/2}(|0\rangle+e^{i\phi}|1\rangle)+\sqrt{1-p}|2\rangle$. Bright means membership in the span of the first two states. After a coarse bright result, overlap with $|b\rangle=(|0\rangle+|1\rangle)/\sqrt2$ gives conditional probability $|1+e^{i\phi}|^2/4=(1+\cos\phi)/2$. A refined detector resolves the first two alternatives, then discards which was seen. Conditional on bright it leaves an equal mixture, giving $1/2$ in the same test. At $p=0.6$ and zero phase the two conditional predictions are one and one half.

## 7. Bound the two spreads

For a pure state define $u=(A-\langle A\rangle)|\psi\rangle$ and $v=(B-\langle B\rangle)|\psi\rangle$. Their norms are the standard deviations. Cauchy–Schwarz gives $\sigma_A\sigma_B\ge|\langle u,v\rangle|\ge|\operatorname{Im}\langle u,v\rangle|$. Hermiticity identifies the last term with $|\langle[A,B]\rangle|/2$. For mixed states use the Hilbert–Schmidt inner product of $(A-\langle A\rangle)\sqrt{\rho}$ and $(B-\langle B\rangle)\sqrt{\rho}$.

## 8. A state-dependent bound

Pauli $X,Y$ have commutator $2iZ$. In a $Z$ eigenstate their standard deviations are both one and the bound is saturated. In an $X$ eigenstate its right side vanishes. In three dimensions extend $X,Y$ by a zero on the same third basis state. The extended operators fail to commute yet both have zero spread on that third state. Commuting Hermitian matrices admit a complete common eigenbasis since each preserves the other's eigenspaces and can be diagonalised there.

## 9. Position and momentum

On smooth rapidly decaying wavefunctions $p=-i\hbar\,d/dx$ and $[x,p]\psi=i\hbar\psi$ follows by the product rule. The preceding proof then gives $\sigma_x\sigma_p\ge\hbar/2$ whenever the domains and variances permit the products. For unbounded observables self-adjointness includes a domain condition. Boundary terms can change which derivative operators are self-adjoint.

## 12. Connections

<Ref to="physics/quantum/states-as-vectors">State vectors</Ref> supply the inner product used by the Born rule. The <Ref to="math/linalg/spectral-theorem">spectral theorem</Ref> constructs basis-independent outcome projectors.

## Further reading

Griffiths and Schroeter develop spectral measurements in chapter 3. Susskind and Friedman derive observable averages and uncertainty in lectures 3–5.
