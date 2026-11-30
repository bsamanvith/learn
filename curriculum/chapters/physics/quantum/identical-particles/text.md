# Identical particles and the Pauli principle

## 1. Identity and observables

For identical particles an experimental observable cannot depend on arbitrary numbering. The swap $P_{12}$ exchanges all one-particle labels, obeying $P_{12}^2=I$ and $P_{12}^\dagger=P_{12}$. Its possible eigenvalues are $+1,-1$. A permutation-invariant Hamiltonian commutes with the swap and preserves either sector. The physical symmetrization postulate for ordinary bosons or fermions is additional input. More general exchange statistics can arise in two spatial dimensions.

## 2. Two orthogonal orbitals

Let $a,b$ be orthonormal. The states $\Psi_\pm(1,2)=[a(1)b(2)\pm b(1)a(2)]/\sqrt2$ have definite exchange parity. Orthogonality makes the cross terms vanish in their norm, giving the displayed normalization. For normalized but overlapping orbitals, the squared norm of the unnormalized sum is $2(1\pm|\langle a|b\rangle|^2)$. The antisymmetric construction becomes zero when the two orbitals coincide up to phase.

## 3. The exclusion principle

For many fermions, antisymmetrizing a product of orthonormal one-particle spin-orbitals gives their Slater determinant divided by $\sqrt{N!}$ when the raw determinant is used. Exchanging two particle coordinates swaps two rows and reverses the sign. Using the same spin-orbital twice gives equal columns and zero determinant. This is Pauli exclusion. A product of distinct spin-orbitals is a useful basis construction, while an interacting fermion state can require a superposition of determinants.

## 4. Spin and spatial symmetry

For two electrons the total state, including spin, must be antisymmetric. A symmetric spin triplet can combine with an antisymmetric spatial factor. The antisymmetric spin singlet permits a symmetric spatial factor and allows two electrons to share a spatial orbital. Thus the one-dimensional antisymmetric curve describes spin-polarized fermions or a symmetric spin sector. It does not predict that every pair of opposite-spin electrons has zero spatial coincidence probability.

## 5. Identical one-coordinate statistics

Define $A=a(x_1)b(x_2)$ and $B=b(x_1)a(x_2)$. The joint coordinate density is $(|A|^2+|B|^2\pm2\mathrm{Re}\,A^*B)/2$. Integrating over $x_2$ removes the interference term by orthogonality, giving $p_1(x)=(|a(x)|^2+|b(x)|^2)/2$. This normalized coordinate marginal integrates to one. The mean particle-number density integrates to two and is $2p_1$. The exchange-incoherent equal mixture of the two assignments has the same marginal.

## 6. Compare two detections

Divide the joint coordinate density by $p_1(x_1)$ to find the conditional density of the second position given the first. For the spatially antisymmetric state $A=B$ at $x_2=x_1$, so the diagonal density vanishes. For the symmetric state at a point where both orbitals are nonzero, constructive exchange doubles the corresponding incoherent diagonal density. A coincidence density is measured experimentally through finite bins. Exact equality at a point is a zero-measure event even when its density is nonzero.

## 7. A noninteracting box

In a one-dimensional unit-length infinite well use $a(x)=\sqrt2\sin(\pi x)$ and $b(x)=\sqrt2\sin(m\pi x)$ with $m=2$ or $3$. These orthogonal real orbitals give the conditional profiles in the explorer. Both exchange states are eigenstates of the sum of single-particle Hamiltonians with the same energy $E_1+E_m$. Exchange changes joint detection statistics without an interparticle potential in this example.

## 8. Energetic exchange

If a symmetric two-body interaction $V(1,2)$ is added, the expectation in $\Psi_\pm$ is $D\pm K$ for orthogonal orbitals. Here $D=\langle ab|V|ab\rangle$ and $K=\mathrm{Re}\langle ab|V|ba\rangle$. This follows by expanding the two amplitudes and using exchange symmetry. Different spin and spatial sectors can then have different interaction energies, contributing to magnetic and chemical behavior. Actual ordering and bonding depend on the full Hamiltonian, including kinetic energy and correlation.

## 9. Check the marginals

The NumPy script constructs both joint densities on a square grid, checks their norms and integrates each row to obtain the same single-position profile. It also checks their average equals the incoherent joint density point by point. For modes one and two, its finite-bin estimates for separations less than one tenth of the box length are about $0.385$, $0.016$ and $0.200$ for symmetric, antisymmetric and incoherent preparations, respectively. Shrinking the bins or refining the numerical grid changes these finite-bin values.

## 12. Connections

<Ref to="physics/quantum/spin-and-qubits">Spin and qubits</Ref> gives the internal degrees of freedom that must be exchanged along with particle positions.

## Further reading

Griffiths and Schroeter develop the symmetrization postulate and exchange terms. Feynman connects identical-particle amplitudes to observable interference. [Identical particles](https://www.feynmanlectures.caltech.edu/III_04.html)
