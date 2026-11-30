# Spin glasses and disordered systems

## 1. The sample comes first

Take spins $s_i=\pm1$ with energy $E_J(s)=-\sum_{i<j}J_{ij}s_i s_j$. Thermal averages at fixed couplings are denoted $\langle\cdot\rangle_J$. A disorder average then samples the $J_{ij}$ from their specified distribution. Quenched disorder means the couplings remain fixed on the equilibration timescale. Random couplings can favour alignment or opposition, creating constraints that compete in ways uniform magnetisation alone cannot diagnose.

## 2. A loop criterion

For each satisfied edge $s_i s_j=\mathrm{sgn}(J_{ij})$. Multiplying around a closed loop cancels every spin twice. Thus all its edges can be satisfied only if the product of bond signs is positive. Conversely, on a connected graph assign one root spin and propagate required signs along a spanning tree. If all cycle products are positive the assignment also satisfies each remaining edge. Changing the sign convention of a single spin and all incident couplings leaves the loop products invariant.

## 3. The triangle solved

With equal bond magnitudes $J>0$, a positive loop has two all-satisfied ground states of energy $-3J$ and six states of energy $J$. A negative loop must leave an odd number of bonds unsatisfied. Choosing which one and then the first spin gives six states at $-J$. Two states leave all three bonds unsatisfied at $3J$. The Boltzmann probability of a level is its degeneracy times $e^{-\beta E}$ divided by $Z$. A large degeneracy can shift the energy distribution even when the level energies are known.

## 4. Quenched and annealed free energies

The physical average free energy for frozen samples is $F_q=-k_BT\,\mathbb E_J\log Z_J$. If disorder is equilibrated as well under its specified prior, $F_a=-k_BT\log\mathbb E_J Z_J$. Concavity of the logarithm gives $F_a\le F_q$ with equality when $Z_J$ is constant almost surely. For independent unbiased bond signs on the triangle the two loop products occur with equal probability. A graph with no cycles can absorb all signs into the definition of the spins in zero field.

## 5. The replica identity and its limitation

For a fixed finite $Z>0$, expand $Z^n=e^{n\log Z}$ near zero to prove $\log Z=\lim_{n\to0}(Z^n-1)/n$. With finite disorder support this limit commutes with the average. For positive integers $n$, expand $Z_J^n$ as a sum over $n$ independent thermal copies in one shared disorder sample. Disorder averaging typically couples these copies. For example, averaging $e^{\beta J X}$ over a centred Gaussian bond of variance $v$ gives $e^{v\beta^2 X^2/2}$ with $X=\sum_a s_i^a s_j^a$. Cross terms now link different replicas. Values at positive integers alone do not fix a unique analytic continuation; taking a macroscopic saddle-point limit introduces further assumptions.

## 6. Overlaps and freezing

For two independently equilibrated replicas in the same sample define $q_{ab}=N^{-1}\sum_i s_i^a s_i^b$. It measures agreement of local signs even if each pattern has near-zero uniform magnetisation. A finite zero-field distribution may be symmetric in $q$ by global reversal. Its spread and size dependence, or its behaviour with state-selecting boundary conditions, carry information hidden by a signed average. Broad overlaps in a small simulation also occur through slow mixing, so equilibration and finite-size tests matter.

## 7. A memory energy

For patterns $\xi^\mu_i=\pm1$, choose $J_{ij}=N^{-1}\sum_\mu\xi^\mu_i\xi^\mu_j$ for $i\ne j$ and set $J_{ii}=0$. Substituting into the Ising energy yields $E=-N\sum_\mu m_\mu^2/2+\text{constant}$, with $m_\mu=N^{-1}\sum_i \xi^\mu_i s_i$. Large overlap lowers energy. Multiple stored patterns can favour incompatible updates, and spurious attractors can appear. The energy alone does not guarantee retrieval of every pattern from every cue.

## 8. Asynchronous descent

Let $h_i=\sum_{j\ne i}J_{ij}s_j$. Changing a single spin to $s'_i$ gives $\Delta E=-(s'_i-s_i)h_i$ by symmetry of the weights. Setting $s'_i=\mathrm{sgn}(h_i)$ and retaining the old spin on ties makes every change strictly downhill. A finite configuration space therefore admits only finitely many strict changes, and a fair update schedule eventually reaches a one-spin stable state. Parallel updates do not have this monotonicity guarantee because fields can change simultaneously.

## 9. Reproduce both calculations

In units $J=k_BT=1$ the script enumerates all spin and bond assignments. The positive and negative loop partition sums are $42.378350$ and $16.409265$. Averaging logs gives $F_q=-3.272242$ while taking the log after averaging gives $F_a=-3.380784$. A separate six-spin, single-pattern example corrects a one-bit cue in an asynchronous sweep, lowering energy from $-0.8333$ to $-2.5$. The triangle illustrates disorder averaging; the chosen memory couplings illustrate associative retrieval.

## 12. Connections

<Ref to="physics/thermal/ising-model">The Ising model</Ref> supplies spin energies and thermal weights. <Ref to="physics/thermal/mean-field">Mean-field theory</Ref> motivates order parameters that summarise many interacting sites.

## Further reading

Mézard and Montanari, *Information, Physics, and Computation*, develops inference with quenched disorder. Hopfield’s original network paper describes memories as dynamical attractors. [Hopfield](https://doi.org/10.1073/pnas.79.8.2554)
