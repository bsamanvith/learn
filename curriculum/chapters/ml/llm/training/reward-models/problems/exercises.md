# Exercises: reward models

Tiers: 🟢 warm-up · 🟡 core · 🔴 stretch · 🟣 proof · 🔁 callback · 💻 code.

### RM.1 🟢 A probability
Two responses have rewards 1.2 and 0.4. Under Bradley–Terry, how often is the first preferred?

### RM.2 🟣 Logistic regression on differences
Prove Proposition 1.

### RM.3 🟡 Gumbel noise
Show that if each response's utility is $r + \varepsilon$ with $\varepsilon$ independent standard Gumbel, the probability that the first has the larger utility is $\sigma(r_1 - r_2)$.

### RM.4 🟣 The ceiling
Prove Proposition 2, and compute the ceiling when reward gaps are normal with standard deviation 1.

### RM.5 🟡 Rankings into pairs
A labeller ranks $K$ responses. How many pairs does that give for $K = 4$ and $K = 9$? Why did InstructGPT put all pairs from one prompt in the same batch instead of shuffling them?

### RM.6 🟡 Margins
Llama 2 used the loss $-\log\sigma(\Delta - m)$, with a margin $m$ larger for pairs labelled "significantly better". What does the margin change in the gradient, and in what the model learns?

### RM.7 🟣 Best-of-n
Prove Proposition 3 and compute the KL for $n = 16$ and $n = 64$.

### RM.8 🟡 How much reward does best-of-n buy?
If the reward of a base-policy sample is standard normal, the expected reward of best-of-$n$ is the expected maximum of $n$ standard normals. Estimate it for $n = 16$ and $n = 256$, and compare with $\sqrt{2\,\mathrm{KL}}$. What does the comparison suggest about reward gained per nat?

### RM.9 🔴 When is there no over-optimisation?
Let the true reward $q$ and the proxy $p = q + e$ be jointly Gaussian, with $e$ independent of $q$. Show that $\mathbb E[q \mid p]$ is increasing in $p$, so best-of-$n$ on the proxy never lowers the true reward. What must change for over-optimisation to appear, and how does the code's example do it?

### RM.10 🟡 The peak
For best-of-$n$, Gao et al. fit $R(d) = d(\alpha - \beta d)$ with $d = \sqrt{\mathrm{KL}}$. Where is the peak? With $\alpha = 1$ and $\beta = 0.25$, at what KL and roughly what $n$ does it occur?

### RM.11 🟡 Scoring a solution with a PRM
A PRM gives each of 10 steps probability 0.95 of being correct. Compare scoring the solution by the product of step probabilities and by the minimum. Which is more sensitive to one bad step, and which favours short solutions?

### RM.12 💻 Train a reward model
Fine-tune a small open language model with a scalar head on a public preference data set for one epoch. Report held-out accuracy, the correlation between reward and response length, and the accuracy on pairs where the preferred response is the shorter one.

---

## Solutions

<details><summary>RM.1</summary>

$\sigma(0.8) \approx 0.69$.
</details>

<details><summary>RM.2</summary>

See the text for the proof.
</details>

<details><summary>RM.3</summary>

The difference of two independent standard Gumbel variables has the standard logistic distribution, whose distribution function is $\sigma$. So $P(r_1 + \varepsilon_1 > r_2 + \varepsilon_2)$ $= P(\varepsilon_2 - \varepsilon_1 < r_1 - r_2)$ $= \sigma(r_1 - r_2)$. With more than two responses, the same assumption gives the Plackett–Luce model for rankings.
</details>

<details><summary>RM.4</summary>

See the text for the proof. $\mathbb E[\sigma(|Z|)]$ for $Z \sim N(0, 1)$ is about 0.675.
</details>

<details><summary>RM.5</summary>

$\binom{K}{2}$: 6 for $K = 4$, 36 for $K = 9$. The pairs from one ranking share responses and are strongly correlated; as separate shuffled examples, each response appears in many gradient steps of an epoch and the model overfits. One forward pass per response, with all pairs of the prompt in the same batch, is also cheaper.
</details>

<details><summary>RM.6</summary>

The gradient factor becomes $1 - \sigma(\Delta - m)$, so pairs keep pushing until the gap exceeds about $m$, not just 0. Strong preferences are asked to produce larger reward gaps than weak ones, so the reward's scale carries information about strength of preference, and accuracy on clearly separated pairs improves.
</details>

<details><summary>RM.7</summary>

See the text for the proof. $n = 16$: $\log 16 - 15/16 = 1.84$. $n = 64$: $4.159 - 0.984 = 3.17$ nats.
</details>

<details><summary>RM.8</summary>

About 1.77 for $n = 16$ and 2.83 for $n = 256$, against $\sqrt{2\,\mathrm{KL}} = 1.92$ and 3.02. For a Gaussian reward the gain grows roughly like $\sqrt{2\,\mathrm{KL}}$, so each extra nat buys less reward. This is the $\sqrt{\mathrm{KL}}$ scale on which Gao et al. state their laws.
</details>

<details><summary>RM.9</summary>

For jointly Gaussian variables, $\mathbb E[q \mid p]$ $= \frac{\mathrm{Var}\,q}{\mathrm{Var}\,q + \mathrm{Var}\,e}\,p$, increasing in $p$, so selecting a larger proxy always raises the expected true reward (though by less and less). Over-optimisation needs the proxy's error to be bounded below by nothing and correlated with something that hurts the true reward, or heavier-tailed than the true reward. The code bounds quality (uniform) and makes the proxy reward length, which the true reward penalises, so at large $n$ the selection is driven by length.
</details>

<details><summary>RM.10</summary>

$R'(d) = \alpha - 2\beta d = 0$ at $d = \alpha/(2\beta)$. For $\alpha = 1$, $\beta = 0.25$: $d = 2$, KL $= 4$ nats, and $\log n - (n-1)/n = 4$ gives $n \approx 147$.
</details>

<details><summary>RM.11</summary>

Product: $0.95^{10} \approx 0.60$; minimum: 0.95. One bad step of 0.3 makes the product $0.95^9\times0.3 \approx 0.19$ and the minimum 0.3; both detect it, the minimum more sharply relative to its baseline. The product penalises every additional step, so it favours shorter solutions; the minimum does not.
</details>

<details><summary>RM.12</summary>

Expect held-out accuracy in the 60s to low 70s, a positive correlation between reward and length (often 0.2 to 0.5), and lower accuracy on pairs where the shorter response won, evidence of a learned length bias.
</details>
