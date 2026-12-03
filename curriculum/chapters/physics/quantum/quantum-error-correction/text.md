# Quantum error correction

## 1. Encode without cloning

The isometry $V$ takes $|0\rangle\mapsto|000\rangle$ and $|1\rangle\mapsto|111\rangle$. Acting on $\alpha|0\rangle+\beta|1\rangle$ yields $\alpha|000\rangle+\beta|111\rangle$. An independent-copy product would also contain cross terms. Redundancy here is a subspace of correlated states with two logical dimensions.

## 2. Measure a syndrome

Measure $Z_1Z_2$ and $Z_2Z_3$. Each gives $+1$ on both logical codewords, so a superposed codeword also has definite check outcomes. A bit flip $X_i$ anticommutes with a check precisely when it touches one of that check's sites. Represent a negative sign by a one. For a binary error mask $(a,b,c)$ the measured pair is $(a\oplus b,b\oplus c)$. A parity measurement can be implemented by coupling data to an ancilla and reading that ancilla.

## 3. Correct one bit flip

The no-error and three single-flip patterns have distinct syndromes. Apply the corresponding flip again, using $X_i^2=I$. Since both encoded components acquired the same syndrome, linearity restores their arbitrary superposition. This proof assumes ideal syndrome extraction and recovery. The complementary error mask yields the same syndrome because it differs by $X_1X_2X_3$, which exchanges the logical codewords while preserving both check signs.

## 4. Count logical failures

Assume independent bit flips with probability $p$ and perfect checks. Correcting the most likely pattern for $p<1/2$ fails on double and triple flips. Thus $p_L=3p^2(1-p)+p^3=3p^2-2p^3$. At $p=0.1$ the result is $0.028$. A correlated simultaneous flip of all sites would invalidate this independent-noise estimate while leaving the observed parity pair unchanged.

## 5. Protect phase as well

A single $Z$ on a physical site sends the encoded minus component to its negative, giving a logical phase error with trivial syndrome. Change basis with Hadamards to exchange bit and phase flips. Shor’s nine-qubit code concatenates repetition in conjugate bases; its codewords are tensor products of three cat-state blocks proportional to $|000\rangle\pm|111\rangle$. Within-block checks detect bit flips, and between-block phase checks detect the block sign error. Single-qubit Pauli errors are correctable, and their linear span covers an arbitrary error on a specified single site.

## 6. The error correction condition

For code projector $P$ and error operators $E_a$, exact correction requires and is ensured by $PE_a^\dagger E_bP=c_{ab}P$. Matrix elements between logical basis states show what this means: overlaps of damaged states may depend on the error labels but are independent of the stored logical information. For sufficiency, diagonalise the positive overlap matrix by mixing error labels. The resulting nonzero normalized error images are mutually orthogonal isometric copies of the code. Identify the image by syndrome and invert its isometry.

## 7. Stabilizers and distance

A stabilizer code is the common $+1$ eigenspace of commuting Pauli generators, with the negative identity excluded. Each independent generator halves the dimension, leaving $2^{n-r}$ dimensions for $r$ independent generators on $n$ qubits. A Pauli commuting with all checks but acting nontrivially on the code implements a logical operation. The smallest weight of such an operator is the distance $d$; any Pauli error of weight at most $\lfloor(d-1)/2\rfloor$ is correctable. The bit repetition block has quantum distance one under unrestricted Pauli noise.

## 8. Surface code geometry

In a surface code, data qubits occupy a lattice and local $X$- and $Z$-type check operators have compatible overlaps. Chains of local errors can create check violations at their ends. Chains differing by a stabilizer act equivalently on encoded data. A chain connecting suitable boundaries or winding nontrivially can instead represent a logical operator. With noisy measurements the decoder uses syndrome changes across successive rounds, extending inference into time.

## 9. A threshold is a conditional statement

For a suitable family of codes, local noise model, syndrome circuit and decoder, a below-threshold regime can exhibit logical error decreasing approximately exponentially with increasing distance. A quoted threshold belongs to those assumptions and an explicitly defined error metric. Long-range correlated errors, leakage and biased faults can change the effective model. In the explorer the ensemble formula concerns only independent bit errors and ideal checks on a fixed repetition block.

## 12. Connections

<Ref to="physics/quantum/quantum-computing">Quantum computing</Ref> supplies the CNOT and basis-change gates used in encoding and parity extraction.

## Further reading

Gottesman develops the stabilizer formalism and Dennis and colleagues connect lattice syndromes with topological memory and thresholds. [Stabilizer codes](https://arxiv.org/abs/quant-ph/9705052) · [Topological quantum memory](https://arxiv.org/abs/quant-ph/0110143)
