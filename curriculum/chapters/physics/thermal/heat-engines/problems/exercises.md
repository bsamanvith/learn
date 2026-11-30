# Exercises · Heat engines, refrigerators and cycles

### HE.1 Energy audit

An engine takes 600 J and rejects 400 J in one cycle. Find work and efficiency.

<details>
<summary>Solution</summary>

Work is 200 J and efficiency is one third.

</details>

### HE.2 A proposed engine

A two-bath device claims efficiency 0.6 between 500 K and 300 K. Test the claim.

<details>
<summary>Solution</summary>

The reversible bound is 0.4. A 0.6 device would demand negative reservoir entropy production.

</details>

### HE.3 Rejected heat

At fixed $Q_h$, find the minimum $Q_c$ consistent with two positive-temperature baths.

<details>
<summary>Solution</summary>

$Q_c\ge Q_hT_c/T_h$, with equality in the reversible case.

</details>

### HE.4 An isothermal leg

An ideal gas expands reversibly at $T$ from $V_1$ to $V_2$. Find heat and entropy transfer.

<details>
<summary>Solution</summary>

Internal energy is unchanged, so $Q=W=Nk_BT\log(V_2/V_1)$ and $\Delta S=Nk_B\log(V_2/V_1)$.

</details>

### HE.5 Thermal resistance

Why would direct heat flow between baths prevent equality in the Carnot bound?

<details>
<summary>Solution</summary>

Transferring heat $q$ across a finite temperature difference produces $q(1/T_c-1/T_h)>0$.

</details>

### HE.6 The leak experiment

At 500 K and 300 K the core carries 1 J/K and the leak carries 75 J. Compute both bath heat magnitudes in engine mode.

<details>
<summary>Solution</summary>

Hot input is 575 J and cold rejection is 375 J. Their difference remains 200 J.

</details>

### HE.7 Recover lost work

At fixed hot input show that the work deficit relative to a reversible engine is $T_c\Sigma$.

<details>
<summary>Solution</summary>

Rearrange $\Sigma=Q_c/T_c-Q_h/T_h$ to get $W=Q_h(1-T_c/T_h)-T_c\Sigma$.

</details>

### HE.8 Read the cycle

Reverse the direction round a reversible T–S rectangle. What changes sign?

<details>
<summary>Solution</summary>

The integrals $\oint T\,dS$ and net work output both change sign. The temperatures and unsigned area stay the same.

</details>

### HE.9 Heat-pump claim

A heat pump delivers 4 kWh of heat using 1 kWh of electricity. How much heat must it remove from the source?

<details>
<summary>Solution</summary>

$Q_c=Q_h-W=3$ kWh. Cooling and heating COPs are 3 and 4.

</details>

### HE.10 Compare lifts

Compare ideal cooling COP for 280 K to 300 K versus 280 K to 320 K.

<details>
<summary>Solution</summary>

The values are 14 and 7. Doubling the lift at fixed cold temperature halves the reversible COP.

</details>

### HE.11 Zero net cooling

Find the leak at which a reversed ideal core ceases to cool its cold bath.

<details>
<summary>Solution</summary>

$Q_c=T_c\Delta S-q$ vanishes at $q=T_c\Delta S$. The core can still consume work while achieving no net cooling.

</details>

### HE.12 Otto efficiency

For an ideal gas with constant $\gamma$ in an ideal Otto cycle, show $\eta=1-r^{1-\gamma}$ for compression ratio $r$.

<details>
<summary>Solution</summary>

Isentropic legs imply $T_2/T_1=T_3/T_4=r^{\gamma-1}$. Heat magnitudes on the constant-volume legs are proportional to $T_3-T_2$ and $T_4-T_1$. Their ratio is $r^{1-\gamma}$.

</details>

### HE.13 Why use a liquid pump?

Use specific volume to explain why ideal feed-pump work in a steam cycle can be modest.

<details>
<summary>Solution</summary>

For an incompressible liquid the specific pump work is approximately $v\Delta p$. A liquid’s small specific volume permits a large pressure rise with modest work input.

</details>

### HE.14 Per cycle versus per second

What extra measurement is needed to convert the net work of the displayed cycle to average mechanical power?

<details>
<summary>Solution</summary>

Measure the cycle duration or frequency. Multiply work per cycle by cycles per second.

</details>
