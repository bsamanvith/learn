# Interpretations of quantum mechanics

## 1. A measurement interaction

Let the system be $\alpha|0\rangle+\beta|1\rangle$ and the pointer begin in $|0\rangle_P$. A controlled-NOT with system as control implements $|0,0\rangle\mapsto|0,0\rangle$ and $|1,0\rangle\mapsto|1,1\rangle$. Linearity therefore maps the superposition to $\alpha|0,0\rangle+\beta|1,1\rangle$. The state contains correlated, orthogonal records. The unitary map itself has supplied no stochastic instruction choosing one term.

## 2. Conditional and unconditioned descriptions

An ideal pointer measurement gives zero with probability $|\alpha|^2$ and one with probability $|\beta|^2$. Conditional on the observed zero result the system state is $|0\rangle$; conditional on one it is $|1\rangle$. Discard the outcome of this projective measurement and the two-qubit state becomes the corresponding mixture. Merely computing the reduced state of the pointer also gives a diagonal matrix, but the joint state before any dephasing can still carry coherence.

## 3. Compare a global observable

Take $\alpha=\sqrt p$, $\beta=e^{i\phi}\sqrt{1-p}$. The parity observable $X\otimes X$ exchanges $|00\rangle$ and $|11\rangle$. Its expectation in the unitary record is $2\sqrt{p(1-p)}\cos\phi$, and in the dephased record it is zero. Thus $P(\mathrm{even}\ X)=[1+\langle X\otimes X\rangle]/2$. The two models instead give identical pointer-z probabilities $p,1-p$. This calculation compares two physical joint states under specified tests. It need not distinguish interpretations that assign the same state in that experiment.

## 4. Environment and apparatus

Environmental states correlated with pointer alternatives multiply the joint coherence by their overlap when the environment is discarded. Distinct macroscopic records can have extremely small overlaps, making their relative phase inaccessible to ordinary local observations. Decoherence helps explain robust record bases and the stability of effectively classical statistics. The unconditioned density operator still supplies a distribution of possible outcomes. How an individual record relates to the state is the measurement problem addressed in different ways below.

## 5. Textbook and Copenhagen accounts

A textbook operational prescription specifies preparations, measurement settings, Born probabilities and conditioned states. A Copenhagen-style account often emphasizes a classically described experimental arrangement and the context needed to define a measurement result. The label covers historically different positions. State update can be treated as a rule for prediction after a record. A literal dynamical collapse of matter is a further physical proposal and needs its own law if it is to make new testable predictions.

## 6. Relative states

Everett applies a quantum state and unitary law to the system and apparatus jointly. Conditional on the pointer-zero component the system is in its zero state, and similarly for one. In contemporary Everettian accounts, decoherence supports approximately autonomous branches with different records. Explaining how agents should use squared-amplitude weights for probability is an interpretive issue addressed by further arguments in this tradition. Counting branches of an arbitrary decomposition does not reproduce the Born rule.

## 7. Guided configurations

In nonrelativistic Bohmian mechanics the configuration is part of the physical state along with the wavefunction. For a spinless particle without a vector potential, its guidance velocity is the probability current divided by $|\psi|^2$. The Schrödinger continuity equation then transports a $|\psi|^2$ ensemble according to the same velocity law, preserving that distribution in time. Distinct pointer wave packets can guide the actual configuration into one packet. For entangled systems guidance depends on the joint configuration, consistent with the need to address Bell correlations.

## 8. Collapse models and QBism

Objective collapse models such as GRW add stochastic localization dynamics with parameters controlling when and how strongly localization occurs. They can alter interference or yield other deviations in suitable regimes, so their physical dynamics can be tested. QBism instead interprets quantum probabilities, including probability-one assignments, as an agent’s commitments about experience. Measurement is an action with a consequence for that agent, and the Born rule constrains probability assignments. It does not introduce an extra stochastic localization of an externally specified wavefunction.

## 9. Read the example carefully

In the script $p=0.8$ and zero relative phase give $P(\mathrm{pointer}\ 0)=0.8$ in both preparations. The joint even-X probabilities are $0.9$ for the coherent record and $0.5$ for the dephased one. At relative phase $90^\circ$ both give $0.5$ for this particular parity, although another joint basis can detect the remaining coherence. An experimental comparison needs a preparation model, an accessible observable, and a stated prediction for each candidate dynamical account.

## 12. Connections

<Ref to="physics/quantum/entanglement">Entanglement</Ref> distinguishes reduced observations from joint tests and states the locality assumptions in Bell inequalities.

## Further reading

Everett presents relative states, Bohm develops guided configurations, and Ghirardi, Rimini and Weber propose altered dynamics. Fuchs, Mermin and Schack describe QBism. [Everett](https://doi.org/10.1103/RevModPhys.29.454) · [Bohm](https://doi.org/10.1103/PhysRev.85.166) · [GRW](https://doi.org/10.1103/PhysRevD.34.470) · [QBism](https://arxiv.org/abs/1311.5253)
