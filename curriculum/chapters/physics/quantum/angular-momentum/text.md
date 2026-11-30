# Angular momentum

## 1. Rotations and components

Angular momentum generates rotations. For an infinitesimal rotation about a unit vector $\hat n$, $U\simeq1-i\,d\theta\,\hat n\cdot\mathbf J/\hbar$. Rotations about different axes fail to commute, reflected in $[J_i,J_j]=i\hbar\varepsilon_{ijk}J_k$. Expand $[J^2,J_i]$ by the product rule for commutators. Terms with opposite index order cancel, so $J^2$ commutes with every component. Choose simultaneous eigenstates of $J^2$ and one component, conventionally $J_z$.

## 2. The raising and lowering operators

For $J_\pm=J_x\pm iJ_y$, the algebra gives $[J_z,J_\pm]=\pm\hbar J_\pm$ and $[J^2,J_\pm]=0$. If $J_z|m\rangle=\hbar m|m\rangle$, applying $J_\pm$ either gives zero or moves to projection $m\pm1$ within the same multiplet. Let $J^2$ have eigenvalue $\hbar^2\lambda$. The squared norm of the raised state is $\hbar^2[\lambda-m(m+1)]$ because $J_-J_+=J^2-J_z^2-\hbar J_z$.

## 3. Endpoints determine the spectrum

For a finite irreducible multiplet the top state has projection $j$ and zero raised norm, giving $\lambda=j(j+1)$. The bottom state has zero lowered norm and projection $-j$. Their separation is a whole number of steps, so $2j$ is a nonnegative integer. The multiplet has $2j+1$ projections $m=-j,\ldots,j$ and magnitude-squared eigenvalue $j(j+1)\hbar^2$. Magnitude and one Cartesian projection differ even in the highest projection state.

## 4. Orbital angular momentum

In position representation $\mathbf L=-i\hbar\,\mathbf r\times\nabla$. On angular functions $L_z=-i\hbar\partial_\phi$, giving an azimuthal factor $e^{im\phi}$; single-valued scalar orbital wavefunctions require integer $m$. The polar eigenproblem is the associated Legendre equation. Regularity at both poles and normalization give integer $\ell\ge0$ and $|m|\le\ell$. The spherical harmonics satisfy $L^2Y_\ell^m=\ell(\ell+1)\hbar^2Y_\ell^m$. They supply the angular part of separation in central potentials.

## 5. Orbital versus intrinsic

Intrinsic spin satisfies the same angular momentum algebra without requiring a scalar spatial wavefunction on the sphere. A spin half has two projections along any chosen axis and $S^2=3\hbar^2/4$. Rotating the measuring axis changes the basis in spin space. For a wavefunction with both position and spin, orbital and spin operators act on different factors, and the total rotation generator is their sum.

## 6. Compose two moments

On a tensor product take $\mathbf J=\mathbf J_1\otimes I+I\otimes\mathbf J_2$. Operators on different factors commute, so the total components obey the same algebra. Total projection is $M=m_1+m_2$. Starting with the highest-weight product state gives a multiplet $j=j_1+j_2$. Removing its states and successively organizing the remaining highest weights yields $j=j_1+j_2,j_1+j_2-1,\ldots,|j_1-j_2|$. Clebsch–Gordan coefficients are overlaps between the product and coupled bases.

## 7. Triplet and singlet

For two spin halves, lowering the highest state $|\uparrow\uparrow\rangle$ once gives the normalized triplet $|1,0\rangle=(|\uparrow\downarrow\rangle+|\downarrow\uparrow\rangle)/\sqrt2$. Lowering again gives $|\downarrow\downarrow\rangle$. The remaining normalized orthogonal state $|0,0\rangle=(|\uparrow\downarrow\rangle-|\downarrow\uparrow\rangle)/\sqrt2$ is annihilated by both total ladder operators. Its total angular momentum is zero. The four product-basis dimensions have split into three plus one.

## 8. A measurement of total spin

Prepare $\cos\theta|\uparrow\downarrow\rangle+e^{i\phi}\sin\theta|\downarrow\uparrow\rangle$. Project onto the antisymmetric combination to get $P_0=[1-\sin(2\theta)\cos\phi]/2$, with $P_1=1-P_0$. The mean squared total angular momentum is $2\hbar^2 P_1$. Measuring the two individual z projections instead gives probabilities $\cos^2\theta,\sin^2\theta$, insensitive to $\phi$. A relative phase can thus affect a measurement even when the product-basis populations are unchanged.

## 9. Verify the basis change

The NumPy script builds the three total-spin matrices using Kronecker sums of spin-half matrices and diagonalizes their squared sum. In $\hbar=1$ units it finds eigenvalues zero once and two three times. For mixing angle $30^\circ$ and relative phase $60^\circ$ the singlet probability is $0.283494$ and the triplet probability is $0.716506$. Grouping projections by degenerate eigenvalue makes this check independent of the particular numerical basis chosen within the triplet.

## 12. Connections

<Ref to="physics/quantum/operators-and-measurement">Operators and measurement</Ref> gives the spectral projection and commutator rules. <Ref to="physics/foundations/special-functions">Special functions</Ref> develops associated Legendre functions and spherical harmonics.

## Further reading

Griffiths and Schroeter derive the angular momentum ladder and addition rules. Feynman develops angular momentum in terms of rotations. [Angular momentum](https://www.feynmanlectures.caltech.edu/III_18.html)
