# Exercises · Information and thermodynamics

### IT.1 Unit conversion

Express the entropy of a fair bit in nats and bits.

<details>
<summary>Solution</summary>

It is $\log2$ nats or one bit. Multiplying nats by $k_B$ converts to thermodynamic entropy units.

</details>

### IT.2 Heat sign

Why does the bath gain heat in the ideal reset?

<details>
<summary>Solution</summary>

Reliable reset lowers memory entropy. With no other entropy sink the bath must gain at least that entropy.

</details>

### IT.3 Biased reset

Compare resetting an unbiased bit and a bit known with certainty.

<details>
<summary>Solution</summary>

Their ideal mixing-entropy costs are $k_BT\log2$ and zero. Operational overhead may still be present.

</details>

### IT.4 Piston integration

Derive isothermal one-molecule work by integrating pressure.

<details>
<summary>Solution</summary>

Integrate $(k_BT/V)dV$ between the endpoint volumes to obtain $k_BT\log(V_f/V_i)$.

</details>

### IT.5 A small side

A perfect detector finds the molecule in a compartment of volume $V/4$. How much work is available from expansion to $V$?

<details>
<summary>Solution</summary>

The conditional result is $k_BT\log4$. Multiply by its probability before combining it with the other outcome.

</details>

### IT.6 Bayes posterior

Find $P(L\mid Y=L)$ for left fraction $p$ and symmetric error $e$.

<details>
<summary>Solution</summary>

It is $p(1-e)/[p(1-e)+(1-p)e]$.

</details>

### IT.7 A centred partition

Derive mutual information as a function of error at $p=1/2$.

<details>
<summary>Solution</summary>

Reports are equiprobable, so $I=\log2-H(e)$.

</details>

### IT.8 An inverted detector

If the detector always reports the opposite side, how much information does it give?

<details>
<summary>Solution</summary>

A known deterministic inversion can be undone, giving the same information as a perfect report.

</details>

### IT.9 Guessing

What is the best piston policy when $e=1/2$?

<details>
<summary>Solution</summary>

The posterior equals the prior after either report. Leave the piston at its initial position and deliver zero work.

</details>

### IT.10 A wrong policy

Show that using the prior after an informative report yields no work.

<details>
<summary>Solution</summary>

Each final volume equals its own initial volume. All log ratios vanish and the forgone average gain is $k_BT I$.

</details>

### IT.11 A nonnegative gap

Prove the feedback work is maximised by the posterior without calculating derivatives.

<details>
<summary>Solution</summary>

Subtract the work of the proposed wall policy from posterior-matched work. The difference is a KL divergence, which is nonnegative by the log-sum inequality.

</details>

### IT.12 Unbiased erasure work

Under what conditions can the reset work equal heat rejected?

<details>
<summary>Solution</summary>

The memory has the same initial and final mean internal energy and the only other energy exchange is heat to the bath.

</details>

### IT.13 Two independent bits

Compute the ideal reset cost for two independent fair bits.

<details>
<summary>Solution</summary>

Joint entropy adds, giving $2 k_BT\log2$. Identical correlated copies have only one bit of joint uncertainty.

</details>

### IT.14 Experimental average

Why repeat a colloidal reset many times?

<details>
<summary>Solution</summary>

An individual thermal path has fluctuating work and heat. Repetition estimates the ensemble average and its uncertainty.

</details>
