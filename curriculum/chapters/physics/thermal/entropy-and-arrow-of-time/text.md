# Entropy and the arrow of time

## 1. What the observer records

Write down the compartment of every labelled particle. This binary string is a complete state of our model. A photograph that only records the total on the right maps many such strings to the same observation. A real gas has positions and momenta as well; the binary variables give a tractable illustration of what a macroscopic count forgets.

## 2. The counting entropy

At fixed count $n$ one chooses the right-hand labels in $W(n)=\binom Nn$ ways. Independent choices multiply. The logarithm turns that multiplication into addition, giving $S_B(n)=k_B\log W(n)$. This is a function of the observed macrostate. Exchanging the two compartments leaves it unchanged. The ratio $W(n+1)/W(n)=(N-n)/(n+1)$ proves the multiplicity climbs to the middle and then falls.

## 3. How concentration works

In a uniform distribution over the $2^N$ strings, $P(n)=2^{-N}\binom Nn$. Treating $n$ as a sum of independent fair indicators gives mean $N/2$ and variance $N/4$. Chebyshev’s inequality gives $P(|n/N-1/2|\ge\delta)\le 1/(4N\delta^2)$. Equilibrium concentration therefore applies to a fixed tolerance in the fraction. For $N=32$ the exact midpoint has probability $0.13995$, even though it is the most likely single count. The probability that every particle is left is only $2.328\times10^{-10}$.

## 4. Dynamics that preserves the counting measure

Choose a particle uniformly and flip its side with probability one half. A single string and each one-bit neighbour have symmetric transition rates, so the uniform law satisfies detailed balance. A state can stay where it is, removing the even/odd periodicity of a mandatory flip. At right count $n$, upward and downward step probabilities are $(N-n)/(2N)$ and $n/(2N)$. Thus $E[n_{t+1}\mid n_t=n]=n(1-1/N)+1/2$. Iterating from zero gives $E[n_t]=N[1-(1-1/N)^t]/2$. No particular particle is compelled to move towards the middle.

## 5. Gibbs and Shannon entropy

For a probability law on complete strings $S_G=-k_B\sum_i p_i\log p_i$. This is Shannon entropy in thermal units when the logarithm is natural. If every string at each fixed count has equal conditional probability, $p_i=P(n)/W(n)$. Substitution gives $S_G/k_B=-\sum_nP(n)\log P(n)+\sum_nP(n)\log W(n)$. The first term accounts for uncertainty in the count, the second for uncertainty remaining after observing the count. Equality to a thermodynamic entropy requires specifying the relevant physical ensemble and state measure.

## 6. An isolated Hamiltonian gas

Deterministic Hamiltonian dynamics preserves phase-space volume. Following an exact ensemble density with arbitrarily fine resolution preserves its Gibbs entropy. Its distribution can nonetheless develop intricate correlations and filaments. A coarse observation such as density in regions of the box discards much of that structure. The stochastic exchange rule in the figure explicitly averages over unobserved coin flips. Its full-state Gibbs entropy can therefore grow.

## 7. A memory and a heat bath

A fair bit stored in two equivalent logical states has entropy $k_B\log 2$. An ideal reset sends both logical values to one. For a cyclic environment other than a bath at $T$, the second law gives $\Delta S_{\rm bit}+Q_{\rm bath}/T\ge0$. Hence $Q_{\rm bath}\ge k_BT\log2$. The bound here assumes a fair uncorrelated memory and equal internal entropies of its logical states. Biased memories, correlations and noncyclic resources change the bookkeeping. A demon that sorts a gas by conditioning on a measurement must account for its record to describe a complete cycle.

## 8. Reversibility and initial conditions

Reversing all momenta in a fully resolved reversible evolution produces the time-reversed trajectory. A typical microstate drawn from a high-multiplicity macrostate lacks the finely tuned correlations required to retrace an expansion. The asymmetry in the experiment lies in the preparation: all particles are deliberately placed on one side. Counting explains typical behaviour given that preparation. It does not by itself explain why the early universe supplied a low-entropy boundary condition.

## 9. A reproducible count experiment

The NumPy script propagates probabilities exactly for the discrete transition rule up to floating-point rounding. With 32 particles, the expected right count rises from zero to 10.2071 by step 32, and to 15.7251 by step 128. At the latter time the mean Boltzmann entropy is 19.71813 in units of Boltzmann’s constant and the Gibbs entropy of the full probability law is 22.17599. Checking the analytic mean and the stationary probabilities tests different aspects of the calculation.

## 12. Connections

<Ref to="physics/thermal/laws-of-thermodynamics">The laws of thermodynamics</Ref> give the macroscopic entropy balance used for erasure. <Ref to="math/probability/counting">Counting</Ref> explains the binomial multiplicities in the compartment model. Compare the entropy of a probability law in <a href="/math/information/entropy-and-kl/">entropy and KL divergence</a>.

## Further reading

Schroeder, *An Introduction to Thermal Physics*, chapters 2–3, develops multiplicity and entropy; Sethna, *Statistical Mechanics: Entropy, Order Parameters, and Complexity*, chapter 5, connects them with information.
