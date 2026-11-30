# Ensembles and reservoirs

## 1. What the preparation fixes

An ensemble is a probability law over microstates under specified constraints. An energy shell describes an isolated sample prepared with nearly known energy. A thermostat or particle bath changes which sample states are accessible and how often they occur. A measured time average can estimate an ensemble average when the dynamics explores the relevant states during the observation.

## 2. A finite counting model

Consider two distinguishable blocks of $M$ labelled sites. Each site can hold zero or one excitation of energy $\Delta$. Fix the total count to $M$ and sample all compatible configurations uniformly. The total multiplicity is $\binom{2M}{M}$ and the probability of $n$ excitations on the left is $\binom Mn^2/\binom{2M}{M}$. The square comes from counting both blocks. Its normalisation follows by counting all choices of $M$ occupied sites according to how many lie on the left.

## 3. Entropy and the reservoir expansion

For an accessible shell of multiplicity $\Omega$, define $S=k_B\log\Omega$. In a weakly coupled system plus bath with fixed totals, the probability of a particular sample microstate $i$ is proportional to $\Omega_b(E_{\rm tot}-E_i)$. Expand the bath entropy to first order; its derivative is $1/T$. This produces the canonical weight $e^{-\beta E_i}$ with $\beta=1/(k_BT)$. A second derivative proportional to $-1/(T^2 C_b)$ suppresses large excursions for a bath with finite positive heat capacity.

## 4. Energy fluctuations

**Canonical identity.** Let $Z=\sum_i e^{-\beta E_i}$ with fixed energy levels. A derivative of $\log Z$ gives $-\langle E\rangle$ and a second derivative gives $\langle E^2\rangle-\langle E\rangle^2$. Applying $d\beta/dT=-1/(k_BT^2)$ yields $\mathrm{Var}(E)=k_BT^2 C_V$. This derivative holds at fixed volume and particle number. A sharply defined microcanonical energy has no corresponding fluctuation of the isolated total.

## 5. Particle exchange

For a large bath with both energy and particles available, $dS_b=(dE_b-\mu\,dN_b)/T$ at fixed volume. Loss of energy $E$ and particles $N$ to the sample gives a relative weight $e^{-\beta(E-\mu N)}$. Sum it over particle numbers and microstates to get the grand partition function $\Xi$. Differentiating $\log\Xi$ once with respect to $\beta\mu$ at fixed $\beta$ gives $\langle N\rangle$; twice gives $\mathrm{Var}(N)$.

## 6. One site as a response experiment

Choose zero energy for both an empty site and a site containing one particle. Then $\Xi_1=1+e^{\beta\mu}$ and $p=e^{\beta\mu}/\Xi_1$. Differentiating gives $dp/d(\beta\mu)=p(1-p)$, the one-site variance. At $\mu/(k_BT)=1$ the script gives $p=0.73106$ and response $0.19661$. Here particle count fluctuates. In the closed binary excitation model the sites persist and it is their excitation count that fluctuates.

## 7. Thermodynamic limit

For independent sites variances add, giving $\mathrm{Var}(n/M)=p(1-p)/M$. Chebyshev’s inequality bounds the probability of a fixed deviation of the fraction from $p$ by this variance divided by the squared deviation. For the isolated pair the indicators instead have negative correlations. Conditioning on the total yields the hypergeometric variance $M(1/2)(1/2)M/(2M-1)$. The two fractions thus concentrate at the same mean even though their variances differ at every finite size.

## 8. When equivalence needs care

Equivalence of ensembles usually concerns bulk intensive observables in large additive systems, under appropriate regularity conditions. Fixing a total prevents that total from fluctuating. Near phase coexistence the distribution can have multiple peaks, and long-range interactions can spoil additivity. The independent-site proof gives no guarantee for either situation. To test equivalence in a simulation, specify the observable, match reservoir parameters and vary system size.

## 9. Reproduce the finite-bath comparison

The NumPy script uses exact integer binomial multiplicities before normalising. For 32 sites the finite and unlimited baths both give mean count 16. Their standard deviations are 2.0158 and 2.8284 respectively. For 128 sites the relative widths fall to 0.0626 and 0.0884. The figure performs its probability calculations on a log scale and subtracts the largest log weight before exponentiating.

## 12. Connections

<Ref to="physics/thermal/partition-functions">Partition functions</Ref> supplies the canonical normalisation and the derivative identities. Here the choice of variables held fixed determines which derivatives and fluctuations can be measured.

## Further reading

Schroeder, *An Introduction to Thermal Physics*, chapters 2, 6 and 7, moves from multiplicities to Boltzmann and Gibbs factors.
