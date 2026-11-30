# Exercises · The renormalisation group

### RG.1 Equal ends

Sum the eliminated-spin weights when both neighbours are positive.

<details>
<summary>Solution</summary>

The sum is $e^{2K}+e^{-2K}=2\cosh(2K)$.

</details>

### RG.2 Opposite ends

Repeat for opposite neighbours.

<details>
<summary>Solution</summary>

Their fields cancel at the eliminated site, so the two weights are both one.

</details>

### RG.3 Normalisation

Derive $A$ after finding $K'$.

<details>
<summary>Solution</summary>

For opposite ends $Ae^{-K'}=2$, hence $A=2e^{K'}$.

</details>

### RG.4 Infinite temperature

Test the partition identity at $K=0$.

<details>
<summary>Solution</summary>

Then $K'=0,A=2$, and $2^{N/2}Z_{N/2}(0)=2^N$ as required.

</details>

### RG.5 Iterated map

Find the coupling coordinate $u_j$ after $j$ steps.

<details>
<summary>Solution</summary>

Repeated squaring gives $u_j=u_0^{2^j}$.

</details>

### RG.6 Retained correlation

Compare two adjacent retained spins after three steps with the original chain.

<details>
<summary>Solution</summary>

Their spacing is eight original sites, so the correlation is $(\tanh K)^8$.

</details>

### RG.7 Length units

A blocked chain has correlation length four in its new lattice after two steps. What was the original length?

<details>
<summary>Solution</summary>

New sites are four original spacings apart, giving sixteen original spacings.

</details>

### RG.8 Stability

Linearise the map $u'=u^2$ near $u=1$.

<details>
<summary>Solution</summary>

With $v=1-u$, $v'=2v-v^2$, giving growth factor two.

</details>

### RG.9 Exponent

A relevant perturbation quadruples for scale factor two. Find $y$ and $\nu$.

<details>
<summary>Solution</summary>

Since $2^y=4$, $y=2$ and the corresponding correlation-length exponent is $1/2$.

</details>

### RG.10 Low temperature

Estimate $\xi$ as $K$ becomes large.

<details>
<summary>Solution</summary>

Using $\tanh K\simeq1-2e^{-2K}$ gives $\xi\simeq e^{2K}/2$.

</details>

### RG.11 Ring correction

Why add a second transfer-matrix eigenvalue term for finite rings?

<details>
<summary>Solution</summary>

The partition sum is a trace of a power, which includes both eigenvalues raised to the number of sites.

</details>

### RG.12 Truncation

A fitted coarse model matches nearest-neighbour correlations. Is its marginal necessarily exact?

<details>
<summary>Solution</summary>

No. Other separations and multispin correlations can differ despite that match.

</details>

### RG.13 Constant encoder

Consider an encoder that sends every input to the same hidden state. Is the hidden marginal normalised?

<details>
<summary>Solution</summary>

Yes. It is a point mass, which illustrates that normalisation alone cannot guarantee preservation of relevant observables.

</details>

### RG.14 Scaling comparison

How can two systems share critical exponents but have different critical temperatures?

<details>
<summary>Solution</summary>

Their microscopic coupling paths can hit the same critical surface at different temperatures while flowing to the same fixed point.

</details>
