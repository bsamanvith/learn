# Entanglement

## 1. Factorization of a pure state

For local orthonormal bases write $|\psi\rangle=\sum_{ij}C_{ij}|i\rangle_A|j\rangle_B$, with $\sum|C_{ij}|^2=1$. If the state is a product, $C_{ij}=a_i b_j$ and its matrix has rank one. Conversely a rank-one matrix factors this way and normalizations can be absorbed into its two factors. A mixed separable state instead allows a convex sum of product density operators. Such mixtures can have strong classical correlations.

## 2. Schmidt decomposition

Take a singular-value decomposition $C=U\Sigma V^\dagger$. Its columns specify local orthonormal states, using the complex-conjugated right singular vectors in the second ket basis. Then $|\psi\rangle=\sum_k s_k|u_k\rangle_A|\bar v_k\rangle_B$ with $s_k\ge0$ and $\sum s_k^2=1$. The reduced spectra on both sides have the same nonzero eigenvalues $s_k^2$. A pure state is entangled exactly when its Schmidt rank exceeds one. The full set of coefficients distinguishes states of the same rank.

## 3. A Bell pair

Let $|\Phi^+\rangle=(|00\rangle+|11\rangle)/\sqrt2$. Its local states are each $I/2$. For local operators $A,B$, expand the two sums to obtain $\langle A\otimes B\rangle=\operatorname{tr}(A^\mathsf T B)/2$. Thus $X\otimes X$ and $Z\otimes Z$ have correlation $+1$, while $Y\otimes Y$ has $-1$ because $Y^\mathsf T=-Y$. An arbitrary common real orthonormal basis gives matching outcomes. For complex bases the general matching rule pairs a basis with its conjugate.

## 4. The local CHSH bound

For two measurement choices per side and outcomes $\pm1$, let $E_{ab}$ be the expected product. Define $S=E_{00}+E_{01}+E_{10}-E_{11}$. Condition on shared variables independent of the choices and local random seeds so each setting has an assigned outcome. For each assignment $a_0(b_0+b_1)+a_1(b_0-b_1)$ equals $+2$ or $-2$ because exactly one parenthesis vanishes. Averaging gives $|S|\le2$. This derivation uses local response and statistical independence of settings from the hidden variables.

## 5. Quantum settings

Use $A_0=Z,A_1=X$ and $B_{0,1}=\cos\theta\,Z\pm\sin\theta\,X$. The Bell trace identity gives $S=2(\cos\theta+\sin\theta)$, maximal at $\theta=\pi/4$ with value $2\sqrt2$. More generally for Hermitian binary observables squaring the CHSH operator gives $4I-[A_0,A_1]\otimes[B_0,B_1]$. Each commutator norm is at most two, so its operator norm is at most $2\sqrt2$. These settings attain the quantum bound.

## 6. Noise and entanglement witnesses

Mix the Bell projector with $I/4$ at weights $v,1-v$. Traceless Pauli products have zero expectation in $I/4$, so the displayed $S$ scales by $v$ and a violation at optimal tilt requires $v>1/\sqrt2$. Partial transposition preserves positivity for every product state and hence every separable mixture. For this family the smallest eigenvalue of the partial transpose is $(1-3v)/4$, so $v>1/3$ already certifies entanglement. This gives explicit entangled preparations whose correlations in the CHSH experiment lie below its local bound.

## 7. No signalling

If Bob applies a trace-preserving local channel with Kraus operators $K_j$, Alice’s unconditioned measurement $M$ has unchanged expectation. In the joint trace, sum the second factors $K_j^\dagger K_j=I$. Alice may sort correlated data once Bob communicates outcomes, but without this message her marginal is unchanged. For the displayed family both single-qubit marginals stay $I/2$ for all angles and weights.

## 8. Teleportation identity

For $|\psi\rangle=\alpha|0\rangle+\beta|1\rangle$ shared with a Bell pair, expand the first two qubits in the Bell basis. Up to phases the four conditional receiver states are $|\psi\rangle$, $Z|\psi\rangle$, $X|\psi\rangle$ and $XZ|\psi\rangle$, each with probability one quarter. The two-bit outcome identifies which inverse Pauli operation restores the input. The sender’s joint measurement consumes the original copy. Entanglement is a resource for this protocol and many quantum algorithms, but its mere presence does not establish a computational speedup.

## 9. Reproduce the correlations

The NumPy script evaluates the four-observable combination by tensor multiplication, enumerates all deterministic local assignments, and computes the smallest partially transposed eigenvalue. At $\theta=45^\circ$, weights $0.5$, $0.75$ and one give $S=1.414214$, $2.121320$ and $2.828427$. The first case has minimum partial-transpose eigenvalue $-0.125$ despite lying below the CHSH bound. Testing $Y\otimes Y$ independently confirms the sign convention for complex measurement bases.

## 12. Connections

<Ref to="physics/quantum/spin-and-qubits">Spin and qubits</Ref> supplies binary measurements. <Ref to="math/linalg/tensors-and-einsum">Tensor products</Ref> builds the joint state space and <Ref to="math/linalg/svd">the SVD</Ref> gives its Schmidt decomposition.

## Further reading

Nielsen and Chuang develop Bell tests and teleportation. Preskill treats bipartite quantum information. The Nobel account describes experiments testing Bell inequalities. [The 2022 Nobel Prize in Physics](https://www.nobelprize.org/prizes/physics/2022/summary/)
