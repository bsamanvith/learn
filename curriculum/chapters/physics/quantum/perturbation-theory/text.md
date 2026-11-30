# Time-independent perturbation theory

## 1. The expansion and its scale

Let $H=H_0+\lambda V$ with a known orthonormal eigenbasis $H_0|n\rangle=E_n^0|n\rangle$. Seek an isolated eigenvalue as $E_n=E_n^0+\lambda E_n^{(1)}+\lambda^2 E_n^{(2)}+\cdots$. A meaningful small parameter compares coupling matrix elements to relevant energy differences. A small number written for $\lambda$ alone says little until units, matrix elements and spacings are fixed.

## 2. Match first-order terms

Use intermediate normalization $\langle n|\psi_n(\lambda)\rangle=1$ near zero. Equating linear terms gives $(H_0-E_n^0)|n^{(1)}\rangle=(E_n^{(1)}-V)|n\rangle$. Project onto $\langle n|$ to find $E_n^{(1)}=V_{nn}$. Projection onto $\langle m|$ for $m\ne n$ gives $\langle m|n^{(1)}\rangle=V_{mn}/(E_n^0-E_m^0)$. This eigenvector correction identifies the states that mix.

## 3. Second-order energy

At quadratic order project the eigenvalue equation onto $\langle n|$. Intermediate normalization removes terms proportional to $\langle n|n^{(1)}\rangle$ and the unperturbed operator cancels. Thus $E_n^{(2)}=\langle n|V|n^{(1)}\rangle=\sum_{m\ne n}|V_{mn}|^2/(E_n^0-E_m^0)$. For a nondegenerate ground state each nonzero term lowers the energy. The expression assumes the appropriate spectral sums or integrals exist.

## 4. Check with an exact pair

Take diagonal entries $-\Delta/2,+\Delta/2$ and real off-diagonal coupling $g$. The characteristic equation is $E^2=(\Delta/2)^2+g^2$. For $\Delta>0$ and $|g|\ll\Delta$, the positive root is $\Delta/2+g^2/\Delta-g^4/\Delta^3+\cdots$. At $\Delta=1$, $g=0.2$ exact diagonalisation gives $0.538516$ compared with the quadratic prediction $0.540000$. Reversing $g$ changes eigenvectors but leaves the unordered spectrum unchanged.

## 5. Resolve a degeneracy

If several states share $E^0$, choose their projector $P$. Project the first-order equation into this space. Since $P(H_0-E^0)=0$, its surviving equation is $PVP|u\rangle=E^{(1)}|u\rangle$. Choose the eigenvectors of this restricted matrix as the starting combinations. Splittings left unresolved at this order can require higher-order effective operators. At $\Delta=0$ in the pair, the symmetric and antisymmetric combinations have eigenvalues $g$ and $-g$.

## 6. Near-degenerate spaces

When the original splitting is comparable to the coupling, retain the nearby states together and diagonalise their block including the small original splitting. More distant states may still be treated perturbatively if the couplings to them are small relative to their gaps. With a variable bare detuning and a fixed nonzero coupling, the exact pair has a minimum level separation $2|g|$ where the bare energies coincide. Symmetry can forbid the matrix element and allow a genuine crossing.

## 7. Electric fields and parity

For hydrogen in a uniform electric field along $z$, the electron perturbation in the fixed-nucleus description is $e\mathcal E z$ with $e>0$. Its diagonal expectation in a parity eigenstate is zero. The nondegenerate ground energy therefore starts quadratically in a weak field. In the ideal Coulomb $n=2$ manifold, opposite-parity $2s$ and $2p,m=0$ can mix through $z$. Diagonalising that block produces a linear Stark splitting. Fine structure and the Lamb shift can lift an assumed degeneracy, changing which field regime exhibits that behavior.

## 8. Magnetic fields and fine structure

To linear order in a uniform magnetic field, the electronic Zeeman perturbation is $\mu_B B(L_z+g_sS_z)/\hbar$ in the usual weak-field atomic approximation. If fine structure resolves total angular momentum, use the coupled basis and its magnetic moment projection. At stronger fields angular momentum couplings must be reconsidered. Leading hydrogen fine-structure terms include the relativistic kinetic-energy correction, spin–orbit coupling and the Darwin term. These have different matrix elements and should be compared with the level spacings retained in $H_0$.

## 9. Design an accuracy check

Compute both the perturbed energy and the estimated amplitude of admixture to the nearest coupled level. For the pair that amplitude scales as $g/\Delta$, while the leading energy shift scales as $g^2/\Delta$. In the small-ratio regime halving $g$ suppresses the leading omitted energy term by roughly a factor of sixteen. The companion script compares both branches to a Hermitian eigensolver and checks the degenerate pair separately.

## 12. Connections

<Ref to="physics/quantum/hydrogen-atom">Hydrogen eigenstates</Ref> provide the parity and magnetic quantum numbers in the atomic examples. <Ref to="physics/foundations/perturbation-and-asymptotics">Perturbation and asymptotics</Ref> explains why an expansion can lose uniform accuracy near a degeneracy.

## Further reading

Griffiths and Schroeter derive the stationary energy expansions and apply them to atomic fine structure and external fields. Feynman develops the physics of two-state mixing. [The two-state system](https://www.feynmanlectures.caltech.edu/III_12.html)
