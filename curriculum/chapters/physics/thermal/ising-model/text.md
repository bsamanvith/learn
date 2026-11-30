# The Ising model and phase transitions

## 1. A microscopic model of cooperation

The Ising model replaces a magnetic moment by a sign. For a configuration $s$ on a graph, $E(s)=-J\sum_{\langle ij\rangle}s_i s_j-h\sum_i s_i$. Each unordered bond appears once. Here $J>0$ favours alignment, and $h$ is an energy per spin from the external field. The canonical law is $P(s)=e^{-\beta E(s)}/Z$. At zero field it assigns equal weight to a configuration and its complete sign reversal.

## 2. What counts as order?

Define $m=N^{-1}\sum_i s_i$. At zero field a finite equilibrium sample has exactly $\langle m\rangle=0$ by sign pairing. It may still have a bimodal distribution near opposite nonzero values. Spontaneous magnetisation in the bulk means taking the infinite-volume limit with a small positive field or positive boundary conditions before removing that bias. Reversing the order of these limits can erase the signal.

## 3. The chain transfer matrix

For a ring of $N$ spins at $h=0$, assign transfer matrix $A_{s,t}=e^{Kst}$ with $K=\beta J$. Summing all closed products gives $Z_N=\mathrm{tr}(A^N)$. The symmetric and antisymmetric eigenvectors have eigenvalues $\lambda_+=2\cosh K$ and $\lambda_-=2\sinh K$. Thus $Z_N=\lambda_+^N+\lambda_-^N$. At finite positive temperature their ratio is strictly less than one, so the limiting free energy per site is $-k_BT\log(2\cosh K)$, analytic for $T>0$.

## 4. Why correlations decay in one dimension

**Theorem.** In the infinite zero-field chain, $\langle s_i s_{i+r}\rangle=(\tanh K)^r$. To see this, insert a diagonal operator $S=\mathrm{diag}(1,-1)$ at each observation point in the transfer-matrix trace. In the eigenbasis $S$ exchanges the symmetric and antisymmetric eigenvectors. The long segment therefore contributes $\lambda_+^{N-r}$ and the observed interval contributes $\lambda_-^r$. Divide by $Z_N$ and take $N\to\infty$ at fixed $r$. The correlation length in lattice spacings is $\xi=-1/\log(\tanh K)$; the script gives $1.29544$ at $k_BT/J=2$.

## 5. A contour argument on the square lattice

Fix plus spins outside a large box and consider a closed contour of broken nearest-neighbour bonds surrounding a minus spin at the origin. Flipping all spins inside that particular boundary repairs its bonds, lowering energy by $2J\ell$ for length $\ell$. The flip maps configurations with that specified contour injectively into the full configuration space, so the probability of that contour is at most $e^{-2K\ell}$. The number of possible surrounding contours of length $\ell$ is bounded by a polynomial in $\ell$ times $3^\ell$: choose a starting bond on a ray and continue without immediate backtracking. At sufficiently large $K$ the sum of these bounds is below one half, so a positive bulk magnetisation survives. This argument establishes low-temperature order without locating the exact transition.

## 6. The critical point and the finite patch

Onsager’s exact zero-field square-lattice solution yields $\sinh(2K_c)=1$ for equal horizontal and vertical couplings, or $k_BT_c/J=2/\log(1+\sqrt2)$. Critical correlations extend across many length scales. The accompanying exact enumeration of a periodic four-by-four patch gives $\langle|m|\rangle=0.84386$ at this bulk temperature, while the mean signed magnetisation vanishes. A finite sum of positive Boltzmann terms has no finite-temperature singularity. A finite-patch heat-capacity maximum can also differ in location from the bulk singularity.

## 7. Updating a spin

Let $H_i=J\sum_{j\sim i}s_j+h$. Reversing $s_i$ changes energy by $2s_iH_i$. A symmetric proposal with acceptance $\min(1,e^{-\beta\Delta E})$ gives a forward-to-reverse transition ratio equal to the target probability ratio. A heat-bath step draws $s_i=+1$ with probability $1/(1+e^{-2\beta H_i})$. This samples the exact one-site conditional. Near criticality local updates decorrelate large clusters slowly; uncertainty from consecutive samples must include autocorrelation.

## 8. From lattice spins to learned energies

Replace $J$ by edge-specific symmetric weights and $h$ by site biases. In a Boltzmann machine the same local conditional becomes a sigmoid activation for a stochastic binary unit. In a Hopfield network a deterministic asynchronous update aligning a spin with its local field cannot increase energy, provided self-couplings vanish. At nonzero temperature, thermal fluctuations can move uphill. Learning the weights and sampling from a fixed set of weights are separate problems.

## 9. Two independent numerical checks

The script enumerates every configuration of a four-by-four periodic system, counting each right and downward bond once. It compares mean energy, mean signed and absolute magnetisation, and energy-variance heat capacity at three temperatures. At $k_BT/J=1.5$ the energy per spin is $-1.95064J$, close to the ordered limit $-2J$. The interactive uses a larger torus and one seeded trajectory, so its readout will fluctuate. A controlled test would run the sampler at the enumeration size across many effectively independent samples and compare with the exact results.

## 12. Connections

<Ref to="physics/thermal/partition-functions">Partition functions</Ref> relate energy derivatives to observables. <Ref to="math/statistics/mcmc">MCMC</Ref> explains why detailed balance and mixing both matter for simulation. <Ref to="ml/generative/energy-based-models">Energy-based models</Ref> use learned couplings to assign probabilities to configurations.

## Further reading

For the exact square-lattice thermodynamics see [Onsager, *Crystal Statistics. I*](https://doi.org/10.1103/PhysRev.65.117). Sethna, *Statistical Mechanics*, develops phase transitions, finite-size behaviour and criticality.
