# Quantum information theory

## 1. What copying would require

Suppose an isometry maps $|\psi\rangle|0\rangle$ to $|\psi\rangle|\psi\rangle$ for every pure input. Preservation of inner products for two inputs then gives $z=z^2$ with $z=\langle\psi|\phi\rangle$. Even with a state-dependent machine record, taking magnitudes gives $|z|\le |z|^2$. Distinct nonorthogonal rays have $0<|z|<1$ and violate this requirement. An orthogonal alphabet can be copied by a controlled operation because its distinct overlaps vanish.

## 2. Channels from environmental interactions

Prepare an environment in a pure state, apply a joint isometry $V$ and discard the environment. The system output is $\mathcal N(\rho)=\operatorname{tr}_E(V\rho V^\dagger)$. Expanding the partial trace in an environment basis gives Kraus operators $K_j=\langle j|V$ and $\mathcal N(\rho)=\sum_jK_j\rho K_j^\dagger$. Since $V^\dagger V=I$, the operators satisfy $\sum_jK_j^\dagger K_j=I$, proving trace preservation.

## 3. Why complete positivity matters

The same output rule must remain positive when applied to part of any entangled state. Each map $(I\otimes K_j)\rho_{RA}(I\otimes K_j^\dagger)$ is positive, so their sum proves complete positivity of a Kraus representation. Simple transposition preserves the eigenvalues of an isolated density operator, yet partial transposition of a Bell state yields a negative eigenvalue. This illustrates the stronger condition required of a local physical channel.

## 4. Route a qubit or a flag

Let $|e\rangle$ be orthogonal to the input subspace and let $\epsilon$ be the probability of erasure. Define $V|j\rangle=\sqrt{1-\epsilon}|j\rangle_B|e\rangle_E+\sqrt\epsilon|e\rangle_B|j\rangle_E$. Orthogonal flags ensure $V^\dagger V=I$. Tracing out $E$ gives $\mathcal N(\rho)=(1-\epsilon)\rho\oplus\epsilon|e\rangle\langle e|$. Exchanging $B,E$ exchanges the delivery and erasure probabilities. No branch gives both registers the original qubit.

## 5. Compute the entropy balance

A block-diagonal state with weights $w_j$ and normalized block spectra $\lambda_{jk}$ has eigenvalues $w_j\lambda_{jk}$. Substituting into $S=-\sum p\log_2p$ gives $S=H(w)+\sum_jw_jS_j$, with zero eigenvalues contributing zero. Thus $S(B)=h_2(\epsilon)+(1-\epsilon)S(\rho)$ and $S(E)=h_2(\epsilon)+\epsilon S(\rho)$. Their difference, the coherent information, is $(1-2\epsilon)S(\rho)$. For a maximally mixed input at $\epsilon=1/4$ this is half a bit per use.

## 6. Classical and quantum rates

Classical capacity concerns reliable messages, whereas unassisted quantum capacity concerns faithful transmission of an unknown quantum register or preservation of entanglement at asymptotically vanishing error. For independent flagged qubit erasures the classical capacity is $1-\epsilon$ bits per use; orthogonal symbols realize the classical erasure channel. The unassisted quantum capacity is $\max(0,1-2\epsilon)$ qubits per use. These are coding rates for long blocks and a specified assistance model, rather than promises for a single use.

## 7. Why the threshold is one half

For $\epsilon\le1/2$ the receiver can simulate the environment output by further erasing some of its successfully delivered qubits. The channel is degradable and its capacity theorem reduces the quantum capacity to a maximum of its single-use coherent information, attained by a uniform input. For $\epsilon\ge1/2$ the environment can instead simulate the receiver. If arbitrary states could still be decoded reliably, applying the decoder to both would produce high-fidelity copies. The antidegradable channel has zero unassisted quantum capacity. These arguments invoke the quantum coding theorem for achievability.

## 8. Entanglement of a pure pair

Write a pure bipartite state in Schmidt form $\sum_i\sqrt{\lambda_i}|i\rangle_A|i\rangle_B$. Orthogonality gives the same nonzero reduced eigenvalues $\lambda_i$ on both sides. Their common entropy is zero for a product and equals one bit for a maximally entangled qubit pair. Under asymptotic pure-state conversion by local operations and classical communication it gives the rate of Bell pairs. For a mixed bipartite preparation, local entropy alone can also count ordinary classical randomness.

## 9. Test a channel numerically

Purify the source as $\sqrt p|00\rangle+\sqrt{1-p}|11\rangle$ and apply the flagged isometry to its second register. The numerical model traces the resulting pure reference–receiver–environment state, diagonalises both outputs and checks the difference against the flag formula. For a pure input their entropies agree at every erasure rate because receiver and environment together are pure. For a mixed source the reference accounts for the entropy imbalance.

## 12. Connections

<Ref to="physics/quantum/density-matrices">Density matrices</Ref> provide partial traces, spectra and mixed-state entropy. <Ref to="math/information/mutual-information">Mutual information</Ref> supplies the classical comparison for correlations and channel coding.

## Further reading

Bennett, DiVincenzo and Smolin derive capacities of flagged erasure channels under several assistance models. [Capacities of quantum erasure channels](https://arxiv.org/abs/quant-ph/9701015)
