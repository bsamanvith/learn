# Causal inference basics

Statistics is good at describing associations: how $Y$ varies with $X$ in the data you have. Decisions
need something else, namely what would happen to $Y$ if you *changed* $X$. The two coincide only under
assumptions, and causal inference is the discipline of stating those assumptions precisely and deriving
what they let you estimate. This chapter introduces the two languages for doing it, potential outcomes
and causal graphs, and the core results they share.

This chapter covers:
- potential outcomes, individual and average effects, and the fundamental problem;
- the decomposition of a naive comparison into effect plus selection bias;
- why randomisation identifies the average effect;
- conditional ignorability, standardisation and inverse-probability weighting;
- causal graphs, d-separation, confounders, mediators and colliders;
- the do-operator and the backdoor adjustment formula;
- Simpson's paradox and Berkson's (collider) bias, worked on real and simulated data.

## 1. Hook: two kidney-stone treatments

In a 1986 study (Charig et al.), open surgery (A) and keyhole surgery (B) had these success rates:

| | small stones | large stones | overall |
|---|---|---|---|
| A | 81/87 = 93% | 192/263 = 73% | 273/350 = 78% |
| B | 234/270 = 87% | 55/80 = 69% | 289/350 = 83% |

A is better for each kind of stone, and worse overall. The arithmetic is not mysterious. A's patients were
75% large-stone cases and B's were 23%, so A's overall rate is weighted towards its harder stratum.
Which number answers "which treatment should a new patient get?" The table alone can't say. If stone size
influences both the choice of treatment and the outcome, the stratified comparison is right and A is
better. If instead the treatment somehow determined the recorded size, the overall comparison would be
right. The answer depends on the causal story, which is extra information.

## 2. Intuition: comparisons are fair only when the groups are comparable

To learn what a treatment does, compare treated units with untreated units that are otherwise alike.
A randomised trial guarantees this on average for every characteristic, seen or unseen. Without
randomisation, the groups may differ in ways that themselves affect the outcome (sicker patients get the
drug, motivated students take the course), and the comparison mixes the treatment's effect with those
differences.

Three structures cause almost all the trouble:
- a **confounder**, a common cause of treatment and outcome, creates association without causation;
- a **mediator**, on the path from treatment to outcome, carries part of the effect, so conditioning on
  it hides that part;
- a **collider**, a common effect, creates association when you condition on it or select on it.

The explorer on the Tour tab shows each of these with a slider.

## 3. Definitions

### Potential outcomes (Neyman, Rubin)

Each unit $i$ has potential outcomes $Y_i(1)$ and $Y_i(0)$. The treatment $X_i \in \{0, 1\}$ reveals one of
them: $Y_i = X_iY_i(1) + (1 - X_i)Y_i(0)$ (**consistency**). This also assumes **no interference**: unit
$i$'s outcomes do not depend on others' treatments (SUTVA). Estimands:

$$\text{ATE} = \mathbb E[Y(1) - Y(0)], \qquad \text{ATT} = \mathbb E[Y(1) - Y(0) \mid X = 1] .$$

**Decomposition.** Adding and subtracting $\mathbb E[Y(0) \mid X = 1]$,

$$\mathbb E[Y \mid X{=}1] - \mathbb E[Y \mid X{=}0] = \underbrace{\mathbb E[Y(1) - Y(0) \mid X{=}1]}_{\text{ATT}} + \underbrace{\mathbb E[Y(0) \mid X{=}1] - \mathbb E[Y(0) \mid X{=}0]}_{\text{selection bias}} .$$

The naive comparison is causal exactly when the groups would have had the same average outcome
without treatment.

### Identification assumptions

- **Randomisation:** $X \perp (Y(0), Y(1))$. Then the selection bias is 0 and ATT = ATE.
- **Conditional ignorability (no unmeasured confounding):** $X \perp (Y(0), Y(1)) \mid Z$ for measured
  covariates $Z$.
- **Positivity (overlap):** $0 < P(X = 1 \mid Z = z) < 1$ for every $z$ that occurs, so each kind of unit can
  be seen both treated and untreated.

### Causal graphs (Pearl)

A **causal DAG** has a node per variable and an arrow $A \to B$ when $A$ is a direct cause of $B$. Each
variable is generated from its parents and independent noise, which gives the factorisation
$P(v_1, \dots, v_n) = \prod_iP(v_i \mid \text{pa}(v_i))$.

A path between $X$ and $Y$ is **blocked** by a set $Z$ if it contains a chain $\to M \to$ or a fork
$\leftarrow M \to$ with $M \in Z$, or a collider $\to C \leftarrow$ with neither $C$ nor any descendant of $C$
in $Z$. If every path is blocked, $X$ and $Y$ are **d-separated** given $Z$, and then $X \perp Y \mid Z$ in every
distribution that factorises over the graph.

The **intervention** $\mathrm{do}(X = x)$ replaces the mechanism for $X$ by the constant $x$: delete the arrows
into $X$ and keep the rest. $P(y \mid \mathrm{do}(x))$ is the law of $Y$ in this modified model. The ATE is
$\mathbb E[Y \mid \mathrm{do}(1)] - \mathbb E[Y \mid \mathrm{do}(0)]$, and $Y(x)$ in potential-outcome notation is $Y$ under
$\mathrm{do}(x)$.

**Backdoor criterion.** $Z$ satisfies it relative to $(X, Y)$ if no node in $Z$ is a descendant of $X$, and
$Z$ blocks every path between $X$ and $Y$ that begins with an arrow into $X$. Then

$$P(y \mid \mathrm{do}(x)) = \sum_zP(y \mid x, z)\,P(z) .$$

In potential-outcome language, a backdoor set gives conditional ignorability.

## 4. Worked examples

**Example 1 (kidney stones, adjusted).** Assume stone size $Z$ causes both treatment and outcome. Over both
groups $P(\text{small}) = 357/700 = 0.51$. Then

$$P(\text{success} \mid \mathrm{do}(A)) = 0.931 \times 0.51 + 0.730 \times 0.49 = 0.833, \qquad P(\text{success} \mid \mathrm{do}(B)) = 0.867 \times 0.51 + 0.688 \times 0.49 = 0.779 .$$

Giving everyone A would succeed 5.4 percentage points more often than giving everyone B, reversing the raw
comparison of 78% against 83%.

**Example 2 (a simulated confounder).** Severity $Z \sim \text{Bernoulli}(\frac12)$. Severe patients are treated
with probability 0.8 and mild ones with probability 0.2. The outcome is
$Y = 2X - 3Z + \varepsilon$, so the true effect is $+2$. Among the treated $P(Z = 1 \mid X = 1) = 0.8$, and
among the untreated it is 0.2, so

$$\mathbb E[Y \mid X{=}1] - \mathbb E[Y \mid X{=}0] = 2 - 3(0.8 - 0.2) = 0.2 .$$

With 200,000 simulated patients: naive 0.195, adjusted for $Z$ 2.000, a randomised trial 1.996, and
inverse-probability weighting 1.997.

**Example 3 (ATE versus ATT).** Now let the effect be 4 for severe patients and 0 for mild ones. The
ATE is 2. The treated are 80% severe, so the ATT is $0.8 \times 4 = 3.2$, and the effect on the untreated is
0.8. The naive difference is $\text{ATT} + \text{selection bias} = 3.2 - 3(0.6) = 1.4$. Simulation: ATE 1.998,
ATT 3.196, naive 1.398. Which estimand you want depends on the decision. Should everyone be treated (ATE),
or was treating those who got it worthwhile (ATT)?

**Example 4 (collider bias).** Let talent $A$ and looks $B$ be independent $N(0, 1)$. Select those with
$A + B > c$. Among the selected, the correlation is $-0.29, -0.46, -0.61, -0.72$ for $c = -1, 0, 1, 2$. The
stricter the selection, the stronger the spurious trade-off. Hospital patients, published papers and
admitted students are all selected samples.

## 5. Faded example

In a two-department university, men apply 800 to the easy department (60% admitted) and 200 to the hard
one (20%). Women apply 200 to the easy one (70% admitted) and 800 to the hard one (25%).

1. Overall admission rate for men: $(800 \times 0.6 + 200 \times 0.2)/1000 =$ ____.
2. For women: $(200 \times 0.7 + 800 \times 0.25)/1000 =$ ____.
3. Women are admitted at a higher rate in ____ department(s), and at a lower rate overall, because ____.
4. If the question is whether departments discriminate, condition on department. If the question is
   whether the choice of department is itself shaped by discrimination, department is a ____, and
   conditioning on it hides that path.

(Answers: 0.52; 0.34; both; women applied mostly to the department that admits few; mediator. This is the
structure of the 1973 Berkeley data.)

## 6. Quick checks

1. In a randomised trial, is the ATT equal to the ATE? *(Yes: treatment is independent of the potential outcomes, so $\mathbb E[Y(1) - Y(0) \mid X = 1] = \mathbb E[Y(1) - Y(0)]$.)*
2. Which of chain, fork and collider is blocked when you condition on nothing? *(The collider.)*
3. $Z$ is caused by $X$ and causes $Y$. Is $\{Z\}$ a backdoor set? *(No: it is a descendant of $X$, a mediator.)*
4. What does positivity rule out? *(Strata where everyone or no one is treated, which leave $P(y \mid x, z)$ undefined for one arm.)*
5. Does adjusting for every available covariate always help? *(No: adjusting for colliders or mediators can create or hide bias.)*

## 7. Theory

### 7.1 Randomisation and estimation

Under randomisation with $n_1$ treated and $n_0$ controls, $\hat\tau = \bar Y_1 - \bar Y_0$ is unbiased for the
ATE (over the randomisation, for a fixed population this is Neyman's result). Its variance is estimated
by $s_1^2/n_1 + s_0^2/n_0$, and the normal interval from
<Ref to="math/statistics/confidence-and-testing">confidence and testing</Ref> applies. Fisher's randomisation
test instead uses the null hypothesis $Y_i(1) = Y_i(0)$ for every unit, which makes all potential outcomes
known, and computes the exact distribution of $\hat\tau$ over re-randomisations.

### 7.2 Identification under conditional ignorability

**Theorem (standardisation).** Under consistency, conditional ignorability given $Z$ and positivity,

$$\mathbb E[Y(x)] = \mathbb E_Z\big[\mathbb E[Y \mid X = x, Z]\big] = \sum_z\mathbb E[Y \mid X = x, Z = z]\,P(z) .$$

*Proof.* $\mathbb E[Y(x)] = \mathbb E_Z\mathbb E[Y(x) \mid Z] = \mathbb E_Z\mathbb E[Y(x) \mid X = x, Z] = \mathbb E_Z\mathbb E[Y \mid X = x, Z]$, using the
tower rule, then ignorability, then consistency. Positivity makes the inner conditional expectation
well defined. $\square$

**Theorem (inverse-probability weighting).** With the **propensity score** $e(z) = P(X = 1 \mid Z = z)$,

$$\mathbb E[Y(1)] = \mathbb E\Big[\frac{XY}{e(Z)}\Big], \qquad \mathbb E[Y(0)] = \mathbb E\Big[\frac{(1 - X)Y}{1 - e(Z)}\Big] .$$

*Proof.* $\mathbb E\big[\frac{XY}{e(Z)}\big] = \mathbb E\big[\frac{XY(1)}{e(Z)}\big] = \mathbb E\Big[\frac{\mathbb E[X \mid Z]\,\mathbb E[Y(1) \mid Z]}{e(Z)}\Big] = \mathbb E\,\mathbb E[Y(1) \mid Z]$,
using consistency, then ignorability to factor the conditional expectation. $\square$

The weights $1/e(Z)$ are Radon–Nikodym derivatives that turn the observed treated group into a
re-weighted copy of the whole population (see [measure-theoretic probability](/math/probability/measure-theory/)).
Small propensities give huge weights and unstable estimates, which is the practical face of near-violations
of positivity. **Doubly robust** estimators combine an outcome model with the propensity model and remain
consistent if either is right.

Rosenbaum and Rubin (1983) showed that the propensity score is a **balancing score**: if ignorability
holds given $Z$, it holds given $e(Z)$ alone. So high-dimensional $Z$ can be reduced to one number for
matching or stratification.

### 7.3 Graphs: d-separation and the backdoor

**Why the three blocks behave as they do.** With independent noises:
- Chain $X \to M \to Y$: $Y$ depends on $X$ only through $M$, so $X \perp Y \mid M$.
- Fork $X \leftarrow Z \to Y$: both depend on $Z$, so they are associated, and independent given $Z$.
- Collider $X \to C \leftarrow Y$: $X \perp Y$ marginally, but given $C$, knowing $X$ tells you about $Y$
  ("explaining away"). Conditioning on a descendant of $C$ has a weaker version of the same effect.

**Backdoor theorem.** If $Z$ satisfies the backdoor criterion, $P(y \mid \mathrm{do}(x)) = \sum_zP(y \mid x, z)P(z)$.

*Proof sketch.* In the intervened model, $X$ has no parents, and the joint law of the non-descendants of
$X$, including $Z$, is unchanged, so $P_{\mathrm{do}(x)}(z) = P(z)$. Blocking every backdoor path means
that, given $Z$, the only remaining dependence between $X$ and $Y$ is along directed paths from $X$, which
the intervention does not change, so $P_{\mathrm{do}(x)}(y \mid z) = P(y \mid x, z)$. Sum over $z$. $\square$

Pearl's **do-calculus** gives three rules that decide identifiability in every DAG, including cases with no
backdoor set, such as the front-door criterion. These are developed in
[causal graphs](/math/causal/causal-graphs/).

### 7.4 Simpson's paradox, formally

For binary $X, Y$ and stratum $Z$,
$P(y \mid x) = \sum_zP(y \mid x, z)P(z \mid x)$. Each stratum-specific comparison can favour $x = 1$ while the
marginal one favours $x = 0$, whenever $P(z \mid x)$ differs enough between the arms. That is all the paradox
is. Which comparison is causal depends on the graph:
- $Z$ a confounder ($X \leftarrow Z \to Y$): use the stratified (adjusted) comparison. Kidney stones.
- $Z$ a mediator ($X \to Z \to Y$): the marginal comparison gives the total effect. Adjusting for $Z$ gives a
  "direct effect" that answers a different question. The Berkeley example sits here, depending on the
  question.
- $Z$ a collider: never adjust.

The same table of numbers can arise from different graphs, which is why the graph must come from
knowledge of the problem, not from the data.

### 7.5 Unmeasured confounding and sensitivity

If some confounder $U$ is not measured, adjustment for $Z$ leaves bias
$\mathbb E[Y(0) \mid X{=}1, Z] - \mathbb E[Y(0) \mid X{=}0, Z]$. It cannot be estimated from the data. Sensitivity
analysis bounds it in terms of how strongly $U$ would have to predict both $X$ and $Y$. The first was Cornfield's 1959
argument about smoking. Smokers had about nine times the lung-cancer risk of non-smokers, so a hidden
genetic cause of both would have to be at least nine times as common among smokers as among non-smokers.
Nothing so strong was plausible. The modern **E-value** of VanderWeele and Ding reports the minimum
risk-ratio association a confounder needs with both treatment and outcome to explain away an observed
risk ratio $RR$: $RR + \sqrt{RR(RR - 1)}$.

## 8. Pitfalls

- **Adjusting for everything.** Adjusting for a mediator removes part of the effect. Adjusting for a
  collider, or a descendant of the outcome, creates bias. "Control for all pre-treatment variables" is the
  safe default, not "control for all variables".
- **Selected samples.** Analyses of hospital patients, survivors, published studies or customers who
  responded condition on a collider without saying so.
- **Confusing the ATE and the ATT.** With heterogeneous effects they differ, and observational designs
  often identify only one of them.
- **Extrapolating beyond overlap.** If no low-risk patients were treated, the data say nothing about
  treating them, whatever the model claims.
- **Reading the graph from the data.** Different graphs can produce identical observational distributions.
  Causal discovery needs extra assumptions (faithfulness, no hidden variables) and usually gives an
  equivalence class, not one graph.

## 9. Simulation

[`sims/causal_inference.py`](../sims/causal_inference.py) reproduces the kidney-stone table and its
adjustment, the confounded population of Example 2 (naive 0.195, adjusted 2.000, randomised 1.996, IPW
1.997), the heterogeneous effects of Example 3, collider bias at four thresholds, and the two-department
admissions example.

## 12. Connections

- ← Conditioning, total probability and Simpson's paradox start in
  <Ref to="math/probability/conditional-probability">conditional probability</Ref>; intervals and tests for an
  estimated effect come from <Ref to="math/statistics/confidence-and-testing">confidence and testing</Ref>.
- → The graph machinery (d-separation, do-calculus, front door) continues in
  [causal graphs](/math/causal/causal-graphs/). Matching, instruments, regression discontinuity and
  difference-in-differences are in [observational methods](/math/causal/observational-methods/). Running
  randomised experiments online is in [A/B testing](/math/causal/ab-testing/).
- → Distribution shift and shortcut learning in ML are confounding problems:
  [distribution shift](/ml/trust/distribution-shift/).

## Further reading

Hernán and Robins, *Causal Inference: What If*, Part I, is free and the best first book. Pearl, Glymour and
Jewell's *Primer* covers graphs and the do-operator in under 150 pages. Imbens and Rubin develop the
potential-outcomes side in depth.
