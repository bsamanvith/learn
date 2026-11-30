# Operators and spectral theory

In a <Ref to="math/functional/hilbert-spaces">Hilbert space</Ref>, orthogonal coordinates let us compute the norm of a diagonal operator one mode at a time. The finite-dimensional <Ref to="math/linalg/spectral-theorem">spectral theorem</Ref> suggests the right coordinates for symmetric matrices. In infinite dimensions compactness gives a comparable eigenvector description.

## 1. Compressing the unit ball

A bounded finite-rank map sends a bounded set into a bounded finite-dimensional set, whose closure is compact. An operator-norm limit inherits total boundedness of its image: approximate to within $\epsilon/2$ and cover the approximant's image by finitely many $\epsilon/2$-balls. Conversely cover a compact image by finitely many small balls, project onto the span of their centres, and use the best-approximation property. This constructs finite-rank approximations on a Hilbert target.

## 2. Spectral coordinates

Self-adjointness gives $\langle Tu,v\rangle=\langle u,Tv\rangle$, so eigenvectors for distinct eigenvalues are orthogonal. Compactness forces an extremal nonzero spectral magnitude to be attained by an eigenvector. Restricting to the orthogonal complement of its eigenspace preserves both assumptions, allowing iteration. Infinitely many orthogonal eigenvectors with eigenvalue magnitudes bounded below would have separated images. The obtained modes therefore decay in magnitude, and the complement of their closed span lies in the kernel.

## 3. An integral kernel in modes

An integral operator has $(Tf)(x)=\int K(x,y)f(y)\,dy$. In the continuous compact setting, positivity and symmetry lead to a Mercer expansion $K(x,y)=\sum_j\lambda_j e_j(x)e_j(y)$ for real eigenfunctions. This lifts an $L^2$ operator description to values of a continuous kernel. In <Ref to="math/functional/kernels-and-rkhs">kernel methods</Ref> each term gives a feature $\sqrt{\lambda_j}e_j$. For the inverse Dirichlet Laplacian the orthonormal modes are $\sqrt2\sin(k\pi x)$ and the kernel is $\min(x,y)-xy$. With fixed $y$ it is linear on both sides of $y$, continuous at $y$, and its derivative has a downward jump of one, exactly what a unit point source requires.

## 4. The price of differentiation

Let $A=-d^2/dx^2$ with zero boundary values on $(0,1)$. In the sine basis $Au=\sum_k(k\pi)^2u_ke_k$, defined when $\sum_k(k\pi)^4|u_k|^2<\infty$. Single unit modes then witness unboundedness. The inverse instead multiplies by $(k\pi)^{-2}$ and is compact on $L^2$. Formal integration by parts produces boundary terms, so a symmetric differential expression alone cannot determine the operator or its adjoint.

## Worked experiment

Run **sims/resolvent.py**. For ranks one, four and sixteen the midpoint kernel values are 0.202642, 0.225158 and 0.243676, approaching 0.25. The corresponding operator norm errors are 0.025330, 0.004053 and 0.000351. The first measures a pointwise kernel value; the second is a worst-case error over unit inputs in $L^2$.

## Faded example

Suppose $Te_j=j^{-1}e_j$ and retain the first $m$ basis modes. The tail multiplies each coefficient by at most $1/(m+1)$. What input makes this bound exact? Use the first omitted basis vector, which has unit norm and no projections onto earlier modes.

## Quick check

Can a nonzero compact self-adjoint operator have a nonzero eigenvalue of infinite multiplicity? An orthonormal sequence in that eigenspace would have images a fixed positive distance apart, contradicting compactness.

## Pitfalls and connections

A densely defined operator needs a domain as well as a formula. The boundary conditions in this chapter produce a particular self-adjoint Laplacian. In <Ref to="physics/quantum/operators-and-measurement">quantum measurements</Ref> the choice of self-adjoint operator determines which spectral predictions are available.
