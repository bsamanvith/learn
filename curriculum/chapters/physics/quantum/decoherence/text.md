# Open quantum systems and decoherence

## 1. Subsystems have reduced states

A qubit coupled to an environment $E$ has local density operator $\rho_S=\operatorname{tr}_E\rho_{SE}$. This choice reproduces every expectation of a subsystem observable because $\operatorname{tr}(\rho_{SE}A\otimes I)=\operatorname{tr}(\rho_S A)$. Even when the composite evolves unitarily and stays pure, local purity can fall as the systems become entangled.

## 2. Conditional records

Let an initially uncorrelated environment respond to qubit alternatives as $|0\rangle|e\rangle\mapsto|0\rangle|e_0\rangle$ and $|1\rangle|e\rangle\mapsto|1\rangle|e_1\rangle$. For an equal coherent input, tracing it out gives diagonal entries $1/2$ and off-diagonal entry $\rho_{01}=\langle e_1|e_0\rangle/2$. Identical records retain full coherence up to a phase. Orthogonal records eliminate local coherence in this basis. The composite still contains the correlations.

## 3. A visibility measurement

Let $\eta=\langle e_1|e_0\rangle$ and insert a variable relative phase before a plus/minus measurement. The plus probability ranges between $(1-|\eta|)/2$ and $(1+|\eta|)/2$. Fringe visibility, the range divided by the sum of extrema, is $|\eta|$. For a real overlap with no inserted phase, $P(+)=(1+\eta)/2$. A negative overlap can restore full visibility with the fringe maximum at a shifted phase. Direct multiplication of the reduced state gives $\operatorname{tr}\rho_S^2=(1+|\eta|^2)/2$.

## 4. Completely positive maps

For $-1\le\eta\le1$ real, a qubit dephasing map can be written $\mathcal E_\eta(\rho)=(1+\eta)\rho/2+(1-\eta)Z\rho Z/2$. It mixes two unitary conjugations with nonnegative weights summing to one. Its Kraus operators therefore preserve trace and positivity even when the qubit is part of a larger entangled system. In the z basis it multiplies off-diagonal entries by $\eta$. Diagonal populations pass through unchanged.

## 5. The semigroup case

Set $\eta(t)=e^{-\gamma t}$ for $t\ge0$. Composing two dephasing maps multiplies their overlap factors, giving $\mathcal E_{t+s}=\mathcal E_t\mathcal E_s$. At zero time the derivative gives $\dot\rho=(\gamma/2)(Z\rho Z-\rho)$. An off-diagonal element loses amplitude at rate $\gamma$, while a diagonal element has zero derivative. In this model repeated weak unobserved interactions can encode the time dependence using no accessible record of prior qubit history.

## 6. Lindblad generators

For a norm-continuous finite-dimensional quantum dynamical semigroup, the general trace-preserving generator has the form $\dot\rho=-i[H,\rho]/\hbar+\sum_j(L_j\rho L_j^\dagger-\{L_j^\dagger L_j,\rho\}/2)$. The jump operators here include rate factors. Using $L=\sqrt{\gamma/2}Z$ recovers the chosen dephasing rate. Cyclicity of trace makes the gain and anticommutator terms cancel in the trace derivative. A different jump such as $|0\rangle\langle1|$ changes populations. A general finite-environment evolution need not be a time-homogeneous semigroup.

## 7. A finite record can return

As a controlled model take $|e_0\rangle=|0\rangle$ and $|e_1(t)\rangle=\cos(gt)|0\rangle+\sin(gt)|1\rangle$. Their overlap is $\cos(gt)$. After they become orthogonal they can again coincide up to phase, restoring local interference. This finite coherent interaction does not give a monotone exponential. A large environment with many poorly controlled degrees of freedom often makes such recurrences inaccessible on the observation timescale.

## 8. Robust alternatives

If the interaction Hamiltonian distinguishes a particular basis without transferring its populations, the basis states can remain robust while their coherent superpositions become entangled with records. More generally pointer states depend on both the system dynamics and its coupling. Environmental decoherence explains suppression of interference between sufficiently distinct recorded alternatives. Inferring one particular outcome requires specifying observations or conditioning, beyond the unconditioned reduced-state calculation.

## 9. Reproduce the local channel

The script obtains the reduced matrix by two independent routes, a random phase-flip channel and an explicit two-record pure state. For unit dephasing rate at time one it reports visibility $0.367879$, purity $0.567668$ and $P(+)=0.683940$. It also verifies composition of two exponential dephasing intervals. The browser plots both the monotone case and the periodically reversible record to show where a single decay-rate description succeeds.

## 12. Connections

<Ref to="physics/quantum/density-matrices">Density matrices and mixed states</Ref> gives the partial trace, positivity and purity used throughout.

## Further reading

Lindblad characterizes generators of quantum dynamical semigroups. Nielsen and Chuang treat channels, reduced states and Kraus representations. [On the generators of quantum dynamical semigroups](https://doi.org/10.1007/BF01608499)
