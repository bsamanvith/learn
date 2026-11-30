## 1. Hook

Students who use a study guide pass less often. Would assigning the guide reduce the pass rate?

Students who need more help may choose the guide. A graph records that possibility, then tells us which comparisons would isolate the guide’s effect.

## 2. d-separation

A path is open given a set if every noncollider on it is unconditioned and every collider has itself or a descendant conditioned on.

Read one path at a time, ignoring arrow direction until deciding whether two arrowheads meet. In A → B → C conditioning on B closes the path. In A → B ← C the path starts closed. Conditioning on a downstream measurement of B can open it. In a distribution Markov to the DAG, blocking every path implies conditional independence.

## 3. The backdoor criterion

A sufficient backdoor set excludes descendants of treatment and blocks all paths entering treatment through an incoming arrow.

If preparation C affects both guide use A and passing Y, the fork A ← C → Y stays open in a crude comparison. Average the within-preparation risks under each treatment using the same target distribution of C. This requires both treatment options to occur in every relevant stratum.

## 4. Front-door and do-calculus

A mediator can identify an effect under the front-door conditions even with unobserved confounding of treatment and outcome.

Suppose M intercepts all directed paths from A to Y, no open backdoor path connects A to M, and A blocks all backdoor paths from M to Y. First learn the mediator distribution given A. For each mediator level average the outcome regression over the marginal distribution of A. Mix these mediated outcomes using the intervention-specific mediator distribution. Do-calculus licenses deleting observations, exchanging actions with observations, or deleting actions under graphical separation tests in the corresponding modified graphs.

## 5. Colliders and selection bias

Selecting on a common effect can induce association between independent causes.

An invitation is sent when either of two independent qualifications is met. Among invitees, someone missing one qualification must have the other. The selection rule alone induces dependence. If the invitation were a common cause instead, conditioning could close a path.

## 6. Worked example — Standardise a guide comparison

At 20% well-prepared users the observed risk is 0.8·0.5 + 0.2·0.9 = 0.58. Among nonusers it is 0.2·0.3 + 0.8·0.7 = 0.62. Standardising each arm to a population split equally gives 0.70 and 0.50. The adjusted difference of 0.20 has the opposite sign to the crude −0.04.

## 7. Worked example — Select on either qualification

With two independent fair binary qualifications, three of four equally likely cells receive invitations. Two of those three have B. Within invitees, the probability of B is one half given A and one given absence of A.

## 8. Going deeper

Under consistency, conditional exchangeability and positivity, expand E[Y(a)] by conditioning on C. Exchangeability replaces E[Y(a) given C] with E[Y(a) given A=a,C]. Consistency turns the latter into the observed outcome regression. Summing with P(C) gives the backdoor standardisation formula. A graph helps justify exchangeability, but cannot establish its own causal assumptions from data alone.

## 9. Simulation

Run `python3 sims/example.py` from the chapter directory. Enumerate the guide risks and the selected qualification cells without Monte Carlo noise.

## Connections

- <Ref to="math/statistics/causal-inference">Causal inference basics</Ref> — Potential outcomes and do().
- <Ref to="ml/probabilistic/graphical-models">Probabilistic graphical models</Ref> — Bayesian networks.

## Further reading

- Pearl, Causality, chapter 3 — Derive graphical identification conditions on intervened graphs.
- Hernán and Robins, What If, causal diagrams and selection bias — Translate a graph into standardisation assumptions.
