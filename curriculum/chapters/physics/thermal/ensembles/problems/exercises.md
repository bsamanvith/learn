# Exercises · Ensembles and reservoirs

### EN.1 Count four sites

Two blocks of two sites share two excitations. List the probabilities for the left count.

<details>
<summary>Solution</summary>

The multiplicities are 1, 4 and 1 for counts 0, 1 and 2. Divide by six.

</details>

### EN.2 Marginal versus joint

For the preceding example, does the left block have the same mean count as two independent fair sites?

<details>
<summary>Solution</summary>

Yes, both give one. The probability of one excitation differs, 2/3 versus 1/2.

</details>

### EN.3 An energy shell

Why is an energy interval convenient for a continuous classical Hamiltonian?

<details>
<summary>Solution</summary>

An exact constant-energy surface has zero volume under the full phase-space volume measure. A shell or an appropriately normalised surface measure specifies how states are counted.

</details>

### EN.4 Entropy of independent systems

Prove additivity for independently specified macrostates.

<details>
<summary>Solution</summary>

$\Omega_{AB}=\Omega_A\Omega_B$ by the product rule. Taking $k_B\log$ gives $S_{AB}=S_A+S_B$.

</details>

### EN.5 Finite correction

Expand $S_b(E_b-E)$ about $E_b$ to second order for a positive heat capacity.

<details>
<summary>Solution</summary>

$S_b(E_b-E)=S_b(E_b)-E/T-E^2/(2T^2C_b)+\cdots$. The negative quadratic term suppresses extremes.

</details>

### EN.6 Two-level thermometer

For levels 0 and $\Delta$, find the excitation probability and mean energy.

<details>
<summary>Solution</summary>

$Z=1+e^{-\beta\Delta}$, $p=1/(1+e^{\beta\Delta})$, and $\langle E\rangle=\Delta p$.

</details>

### EN.7 Heat capacity from noise

Find $C_V$ for one two-level site from its energy variance.

<details>
<summary>Solution</summary>

$\mathrm{Var}(E)=\Delta^2p(1-p)$, so $C_V=\Delta^2p(1-p)/(k_BT^2)$.

</details>

### EN.8 An occupied site with energy

Restore an occupied-state cost $\epsilon$. At which chemical potential is the site half full?

<details>
<summary>Solution</summary>

Equal weights require $e^{-\beta(\epsilon-\mu)}=1$, hence $\mu=\epsilon$.

</details>

### EN.9 Chemical-potential shift

Shift all one-particle levels and $\mu$ by the same constant. What changes in the occupations?

<details>
<summary>Solution</summary>

For $N$ particles the energy shifts by $N$ times the constant. The difference $E-\mu N$ stays fixed, preserving all weights.

</details>

### EN.10 Relative noise

Derive the coefficient of variation of an independent-site count.

<details>
<summary>Solution</summary>

Divide $\sqrt{Mp(1-p)}$ by $Mp$ to get $\sqrt{(1-p)/(Mp)}$ for $p>0$.

</details>

### EN.11 Negative covariance

For two distinct sites among $2M$ with $M$ occupied, compute their covariance.

<details>
<summary>Solution</summary>

The joint occupancy is $(1/2)(M-1)/(2M-1)$. Subtract $1/4$ to get $-1/[4(2M-1)]$.

</details>

### EN.12 Width of the whole block

Use the preceding covariance to derive the finite-bath variance.

<details>
<summary>Solution</summary>

The sum of $M$ indicator variances is $M/4$. Add $M(M-1)$ covariances to obtain $M^2/[4(2M-1)]$.

</details>

### EN.13 Why subtract the maximum?

Show that shifting every log weight by the same constant leaves normalised probabilities invariant.

<details>
<summary>Solution</summary>

Exponentiation produces the same multiplicative factor in numerator and denominator. Subtracting the maximum keeps every exponent nonpositive.

</details>

### EN.14 A small observation window

The total number in a closed container is fixed. Can the number in a small subvolume fluctuate?

<details>
<summary>Solution</summary>

Yes. Particles cross the window boundary. A distant, large remainder can act as a particle reservoir even while the entire container remains closed.

</details>
