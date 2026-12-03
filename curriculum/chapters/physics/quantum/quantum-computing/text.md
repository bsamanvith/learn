# Quantum computing

## 1. The state of a register

An $n$-qubit register has orthonormal basis states indexed by $n$-bit strings and a normalized complex amplitude for each. A circuit acts by a product of unitary operators; a final measurement samples its Born distribution. Being able to write $2^n$ amplitudes does not make the list available to read. A useful algorithm arranges interference so a small number of sampled output bits answer the question.

## 2. Universal gates

Arbitrary single-qubit gates and CNOT can synthesize any finite-register unitary up to a global phase. One constructive route uses successive two-dimensional rotations to zero below-diagonal entries of a unitary matrix. Controlled operations and basis permutations implement these rotations on pairs of computational basis states. The generic decomposition has exponentially many parameters. A finite universal gate alphabet approximates the required rotations to a specified accuracy.

## 3. Make a marked subspace

Let $M$ of $N=2^n$ strings pass a supplied predicate. Denote normalized uniform superpositions on the marked and unmarked sets by $|G\rangle,|B\rangle$. Their disjoint supports make them orthogonal. Applying Hadamards to the zero register gives $|s\rangle=\sin\theta|G\rangle+\cos\theta|B\rangle$ with $\sin^2\theta=M/N$. A reversible predicate using a target prepared in $|-\rangle$ implements a phase of minus one on the marked component by phase kickback.

## 4. Why two reflections rotate

The oracle reflects the signed angle to the unmarked axis from $\alpha$ to $-\alpha$. The diffusion operator $2|s\rangle\langle s|-I$ reflects about the line at angle $\theta$, sending an angle $\beta$ to $2\theta-\beta$. A full iteration therefore sends $\alpha$ to $\alpha+2\theta$. Both reflections preserve the plane spanned by the two uniform groups. Induction gives the success probability $\sin^2[(2r+1)\theta]$ after $r$ calls.

## 5. How many queries?

For a known sparse marked fraction choose a nonnegative integer near $\pi/(4\theta)-1/2$ for the first maximum. The call count is of order $\sqrt{N/M}$ because $\theta\approx\sqrt{M/N}$. Classical uniform independent trials require $N/M$ trials on average. At $N=4,M=1$ a single iteration succeeds with certainty. Both estimates concern a specified oracle model. Building an oracle from unindexed data, preparing inputs and reading outputs may dominate the implementation.

## 6. Period finding

A second algorithmic pattern turns periodic structure into a frequency estimate. For an integer $a$ coprime to $N$, modular multiplication permutes residues. Its action on the cycle starting at one has eigenphases that are multiples of $1/r$, where $r$ is the order of $a$. Coherent controlled powers and an inverse quantum Fourier transform estimate such a phase. Classical continued fractions recover candidate denominators, which must be verified; repetitions address phases sharing a factor with $r$.

## 7. What the complexity claim assumes

Shor's algorithm reduces factoring to suitable order-finding instances and classical postprocessing. Its ideal quantum runtime is polynomial in the bit length, including efficient reversible modular arithmetic and sufficient phase resolution. No general proof establishes an exponential lower bound for all classical factoring algorithms. Grover's quadratic gain is a black-box query comparison with a different and more tightly specified resource model.

## 8. Physical implementations

Superconducting circuits encode qubits in selected levels of anharmonic modes. Trapped ions use internal states and interactions mediated by collective motion. Photonic encodings can use paths or polarization and must contend with loss, detection and the implementation of entangling operations. Useful comparisons specify the gate set, connectivity, state preparation, measurement, leakage and whether reported errors describe physical or encoded operations.

## 9. From a probability to an experiment

The script evolves the full state vector through a phase flip and reflection, then compares each success probability with the two-dimensional rotation proof. A real run estimates such a probability from counts. For independent trials with success probability $p$, the standard error of a measured frequency scales as $\sqrt{p(1-p)/S}$ for $S$ shots. Compiled noise can change $p$ itself, and the shots only estimate that noisy value.

## 12. Connections

<Ref to="physics/quantum/spin-and-qubits">Spin and qubits</Ref> introduces rotations and readout. <Ref to="physics/quantum/entanglement">Entanglement</Ref> explains joint register states and their measurement statistics.

## Further reading

Grover derives search by repeated reflections. Shor develops the polynomial-time quantum algorithms based on periodicity. [Grover](https://arxiv.org/abs/quant-ph/9605043) · [Shor](https://arxiv.org/abs/quant-ph/9508027)
