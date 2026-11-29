# Exercises — Data poisoning, backdoors and model security

🟢 warm-up · 🟡 core · 🔴 stretch · 🟣 proof · 🔁 callback · 💻 code. Solutions at the bottom.

---

### 1 🟢 Threat models
For each attack, state what the attacker controls, knows and wants: (a) BadNets; (b) LiRA; (c) indirect prompt injection against an email assistant.

### 2 🟢 The DP limit
A training run claims $(\varepsilon, \delta) = (2, 10^{-5})$. An audit finds an attack with TPR 30% at FPR 2%. Is the claim refuted?

### 3 🟢 Exposure
A secret is one of $10^6$ possible strings, and the model ranks it 4th. What is its exposure?

### 4 🟡 Random versus chosen flips
Explain why random label flips at rate 20% barely change a logistic regression on two Gaussians, while flipping the 20% most confident class-1 points destroys it. (Hint: what does each do to the class-conditional means of the labelled data?)

### 5 🟡 The mean as a target
An attacker adds $\varepsilon n$ points to $n$ clean points and the learner estimates the mean. Show the attacker can move the estimate by any amount. Now the learner uses the median: how far can $\varepsilon n$ points move it?

### 6 🟡 Why outliers leak
Explain, using LiRA's per-record calibration, why an attack can be confident about an outlier's membership even when the model's average generalisation gap is small.

### 7 🟡 Instruction hierarchy
Design an email agent so that an injected instruction in an email cannot cause data to be sent anywhere, whatever the model does. What capability does the design give up?

### 8 🟣 The DP bound
Prove Proposition 2 of the rigour section, including the complementary inequality.

### 9 🟣 Neyman–Pearson
Prove that for simple hypotheses with densities $p_0, p_1$, the test rejecting when $p_1/p_0 > \eta$ has the largest power among tests with the same size.

### 10 🟣 Spectral separation
Suppose clean representations of a class have covariance $\Sigma$ and mean $\mu$, and a fraction $\varepsilon$ are poisons with mean $\mu + \Delta$. Show the covariance of the mixture is $(1 - \varepsilon)\Sigma + \varepsilon\Sigma_p + \varepsilon(1 - \varepsilon)\Delta\Delta^\top$, and give a condition on $\|\Delta\|$ under which $\Delta$'s direction is the top eigenvector when $\Sigma_p = \Sigma$.

### 11 🔴 Auditing DP
With $m$ member and $m$ non-member trials, you observe empirical TPR $\hat t$ and FPR $\hat f$. Using Clopper–Pearson or Hoeffding intervals, derive a lower bound on $\varepsilon$ that holds with 95% confidence. How large must $m$ be to certify $\varepsilon \ge 2$ if the true rates are 0.5 and 0.05?

### 12 🔴 Gradient leakage
For a linear layer $y = Wx$ and a single example, show that the gradient $\nabla_WL = \delta x^\top$ reveals $x$ up to scale. What does this imply for federated learning with batch size 1?

### 13 🔁 Adversarial suffixes
Relate GCG jailbreak suffixes to [PGD](/ml/trust/adversarial-robustness/) attacks. What makes the text setting harder, and why do suffixes transfer between models?

### 14 💻 Backdoor strength
In the code, vary the trigger's brightness (3.0, 1.5, 0.8) and size (2×2, 1×1). Plot attack success against poison rate for each, and test whether the spectral signature catches poisons more often for stronger triggers.

---

## Solutions

<details><summary>1</summary>

(a) Controls a few training examples (inputs and labels); knows the task, maybe not the model; wants a trigger-activated target prediction with no loss of clean accuracy. (b) Controls nothing in training; can query the model (or has its weights) and has data from the same distribution for shadow models; wants to know whether specific records were used. (c) Controls the content of an email the user receives; knows the assistant reads mail and has tools; wants the assistant to follow its instructions with the user's privileges.
</details>

<details><summary>2</summary>

The limit is $e^2 \times 0.02 + 10^{-5} \approx 0.148$. An observed TPR of 0.30 exceeds it, so if the estimate is statistically solid (enough trials, see exercise 11), the claim is refuted.
</details>

<details><summary>3</summary>

$\log_2 10^6 - \log_2 4 \approx 19.93 - 2 = 17.93$ bits.
</details>

<details><summary>4</summary>

Random flips mix the classes symmetrically: the labelled class-conditional means shrink towards each other but stay on the same axis, so the decision boundary's direction and (by symmetry) position are unchanged, and the model is only less confident. Flipping class 1's most confident points moves them to class 0's side: the labelled class-0 mean moves far into class 1's region and the class-1 mean shrinks, shifting the boundary deep into class 1.
</details>

<details><summary>5</summary>

The mean of $n + \varepsilon n$ points shifts by $\varepsilon n\cdot v/(n + \varepsilon n)$ if the poisons sit at $v$, unbounded as $v \to \infty$. The median can only move to the $\frac{1/2}{1 + \varepsilon}$ or $\frac{1/2 + \varepsilon}{1 + \varepsilon}$ quantile of the clean data: a bounded shift, which is why robust statistics resist poisoning.
</details>

<details><summary>6</summary>

LiRA compares the target's confidence on $z$ to the distribution of confidences when $z$ is in versus out. For an outlier, "out" models assign it very low confidence and "in" models, which must fit it, high confidence: the two distributions are far apart, so a single observation is decisive. Typical records are fitted well whether in or out, so they leak little. The average gap mixes these and hides the outliers.
</details>

<details><summary>7</summary>

Give the model reading emails no send capability: sending requires a separate step where the user confirms recipients and content outside the model's control, or the reading model can only produce a summary passed to a privileged component that never sees raw email text. The cost is autonomy: the agent can no longer act on email content without a human in the loop.
</details>

<details><summary>8</summary>

See the rigour section: apply the DP inequality to the event $R$ with $(D', D)$, and to $R^c$ with $(D, D')$.
</details>

<details><summary>9</summary>

Let $\phi^*$ be the likelihood ratio test and $\phi$ any test with $\mathbb E_0\phi \le \mathbb E_0\phi^*$. Then $(\phi^* - \phi)(p_1 - \eta p_0) \ge 0$ pointwise (where $\phi^* = 1$, $p_1 > \eta p_0$; where $\phi^* = 0$, $p_1 < \eta p_0$). Integrating, $\mathbb E_1\phi^* - \mathbb E_1\phi \ge \eta(\mathbb E_0\phi^* - \mathbb E_0\phi) \ge 0$.
</details>

<details><summary>10</summary>

Mixture covariance = within-component covariance + between-component covariance: $(1 - \varepsilon)\Sigma + \varepsilon\Sigma_p$ plus the covariance of the component mean, which takes value $\mu$ w.p. $1 - \varepsilon$ and $\mu + \Delta$ w.p. $\varepsilon$, giving $\varepsilon(1 - \varepsilon)\Delta\Delta^\top$. With $\Sigma_p = \Sigma$, the matrix is $\Sigma + \varepsilon(1 - \varepsilon)\Delta\Delta^\top$; its top eigenvector is close to $\Delta$ if $\varepsilon(1 - \varepsilon)\|\Delta\|^2 \gg \lambda_{\max}(\Sigma)$. When $\varepsilon$ is small the poisons must be very far out, which is why the code's defence failed at low poison rates.
</details>

<details><summary>11</summary>

Take a lower confidence bound $t_-$ on TPR and an upper bound $f_+$ on FPR (each at 97.5%). Any valid $\varepsilon$ must satisfy $t_- \le e^\varepsilon f_+ + \delta$, so $\varepsilon \ge \ln\frac{t_- - \delta}{f_+}$. With Hoeffding, half-widths are $\sqrt{\ln(2/0.025)/(2m)}$; to certify $\varepsilon \ge 2$ from rates 0.5 and 0.05 we need $(0.5 - h)/(0.05 + h) \ge e^2 = 7.39$, i.e. $h \le 0.0158$, so $m \approx \ln(80)/(2 \times 0.0158^2) \approx 8800$ trials per side. Clopper–Pearson needs fewer.
</details>

<details><summary>12</summary>

$\nabla_WL = \frac{\partial L}{\partial y}x^\top$ is a rank-one matrix whose rows are all multiples of $x$; any nonzero row reveals $x$ up to scale (and with the bias gradient $\delta$, exactly: row $i$ divided by $\delta_i$). A client sending per-example gradients sends its data. Larger batches, secure aggregation and DP noise are needed (Zhu et al., 2019, reconstructed images from batched gradients too).
</details>

<details><summary>13</summary>

Both maximise a loss over a perturbation set by gradient steps. Text is discrete, so GCG uses the gradient with respect to one-hot token indicators to propose candidate substitutions, then evaluates them exactly. Suffixes transfer because different models trained on similar data share features and failure modes, as adversarial images transfer between vision models.
</details>

<details><summary>14</summary>

Weaker or smaller triggers need more poisons for the same success rate, and the network may never fully learn a trigger as weak as the clean noise level. The spectral signature works better for strong triggers, which separate the poisons further in both pixels and hidden features (exercise 10's condition).
</details>
