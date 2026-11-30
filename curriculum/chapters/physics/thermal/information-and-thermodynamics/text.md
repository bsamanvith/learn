# Information and thermodynamics

## 1. The controller has a state

Maxwell’s demon times a gate according to molecular observations. A physical implementation needs a sensor, a record and a rule that uses the record. Treating the gas alone as cyclic can hide a supply of blank memory or an external source of work. To compare a device with the second law, specify the initial and final state of each consumed resource.

## 2. A bit in a thermal bath

Represent the bit by two long-lived states of equal energy and equal internal entropy. Let their probabilities be $p$ and $1-p$. Its mixing entropy is $k_B H(p)$, where $H(p)=-p\log p-(1-p)\log(1-p)$ and $0\log0=0$. Natural logarithms give nats. A logical state alone does not specify the memory’s full physical energy or entropy.

## 3. The reset bound

**Landauer principle for this memory.** Resetting to a known state, while returning the device Hamiltonian to its original form and using a single bath at $T$, requires average bath heat $Q_b\ge k_BT H(p)$ in the absence of side information or other entropy sinks. Indeed the memory entropy changes by $-k_BH(p)$, and the total entropy production is $-k_BH(p)+Q_b/T\ge0$. A fair bit gives $k_BT\log2$. With equal endpoint mean energies the average work supplied equals the heat rejected. Finite-speed operations can cost more.

## 4. Expand one molecule

Consider one classical molecule with a movable frictionless partition dividing the box at volume fraction $p$. It occupies the left side with probability $p$ on insertion into a uniform equilibrium gas. Isothermal expansion from $V_i$ to $V_f$ delivers $W=k_BT\log(V_f/V_i)$, by integrating the equilibrium one-molecule pressure. With perfect knowledge, expand the occupied compartment to the whole box. Averaging the two possible work outputs gives $k_BT H(p)$. A complete engine must also restore the record.

## 5. Readout errors and information

Write $X$ for the true side and $Y$ for a binary readout with symmetric flip probability $e$. The probability of a left report is $s=p(1-e)+(1-p)e$. The information supplied by the measurement is $I(X;Y)=H(Y)-H(Y|X)=H(s)-H(e)$. A record may have high entropy even when it is entirely noise. At $e=1/2$, the distribution of the readout is independent of the side and the mutual information is zero.

## 6. Optimal feedback theorem

After report $y$, let $q_y$ be the chosen final left fraction and $r_y=P(X=L|y)$. Expected work in thermal units, conditional on $y$, is $r_y\log(q_y/p)+(1-r_y)\log[(1-q_y)/(1-p)]$. Subtract it from its value at $q_y=r_y$. The difference is $D_{\rm KL}(\mathrm{Bern}(r_y)\Vert\mathrm{Bern}(q_y))\ge0$. Hence moving the wall to the posterior is optimal. Averaging its log posterior-to-prior ratio gives exactly $I(X;Y)$. At the optimum the conditional density is uniform across the two resized compartments, so removing the partition introduces no conditional pressure imbalance in the ensemble description.

## 7. Accounting for the record

If the record is independently reset once its correlations are unavailable, the reset bound is $k_BT H(Y)$. Even optimally extracted mean work then falls short by $k_BTH(Y|X)$. Other protocols can retain side information and use correlations during reset. A complete thermodynamic ledger includes any system used as such a reference and its change of state. The difference plotted here assumes independent erasure after feedback.

## 8. A physical bit

Bérut and colleagues represented a bit with a colloidal particle in a controllable double-well potential. They estimated mean heat during reset and compared different cycle durations. Longer cycles approached the predicted fair-bit bound, distinguishing an ensemble-average heat measurement from the heat of an individual noisy trajectory. [Bérut et al., *Nature*](https://www.nature.com/articles/nature10872)

## 9. Reproduce the noisy cycle

The script enumerates the four possible side–report pairs. It computes optimal feedback work from volume ratios and separately computes mutual information from entropies. For a centred partition with error 0.1 it gives 0.368064 thermal units of mean work and 0.693147 for the independent reset bound. Moving the partition to a left fraction of 0.25 changes these to 0.285781 and 0.610864. The difference stays fixed because the symmetric channel’s conditional entropy depends only on its error.

## 12. Connections

<Ref to="physics/thermal/entropy-and-arrow-of-time">Counting entropy</Ref> gives the physical entropy balance for a memory reset. <Ref to="math/information/entropy-and-kl">Entropy and KL divergence</Ref> gives the gap between the best piston policy and a mismatched policy.

## Further reading

Read Bérut et al., *Experimental verification of Landauer’s principle linking information and thermodynamics*, for the optical-trap implementation and the distinction between long-cycle and finite-time costs.
