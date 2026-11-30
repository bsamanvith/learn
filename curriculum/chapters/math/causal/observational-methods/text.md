## 1. Hook

A town introduces a library reminder. More books come back on time. Which comparison would estimate how many returns the reminder caused?

A before–after change includes calendar effects. A credible comparison might use untreated branches, a lottery for encouragement, a pre-existing eligibility cutoff, or sufficiently rich baseline information.

## 2. Propensity scores and weighting

Inverse-probability weighting reconstructs treatment-specific means under consistency, conditional exchangeability and positivity.

Define e(X) as the chance of treatment given baseline X. Weight treated outcomes by 1/e and controls by 1/(1−e). Examine overlap and covariate balance. Matching on the propensity score may change the target population when unmatched units are discarded. An augmented estimator adds an outcome regression plus a weighted residual correction.

## 3. Instrumental variables

A valid binary instrument with monotonicity identifies a complier-average effect through the ratio of outcome and treatment contrasts.

Random assignment of an encouragement supports independence. Relevance requires a nonzero first stage. Exclusion means the encouragement changes the outcome only through uptake. Monotonicity rules out people who would take up only when unencouraged. Two-stage least squares gives the Wald ratio with one binary instrument and an intercept.

## 4. Difference-in-differences

Difference-in-differences removes a shared untreated trend by subtracting the comparison group’s change.

Parallel trends concerns the unobserved change that treated units would have experienced without treatment. Groups can start at different levels. Check timing, anticipation, composition, spillovers and prior trends. A reassuring pre-period plot cannot establish the missing post-period counterfactual.

## 5. Regression discontinuity

A sharp regression discontinuity identifies a local effect at a cutoff when potential-outcome regressions are continuous there.

Compare one-sided limits using local fits on either side. The running variable determines assignment. Sorting that changes the composition abruptly at the cutoff or another policy changing there threatens identification. A fuzzy cutoff uses the outcome jump divided by the uptake jump under an additional IV interpretation.

## 6. Worked example — Follow the time trend

Treated on-time returns rise from 60% to 72%, comparison returns from 50% to 55%. The estimated counterfactual treated rate is 65%. Subtracting it from 72% yields a seven-point effect under parallel untreated trends.

## 7. Worked example — Encouragement and uptake

If uptake rises by 0.30 and the outcome rises by 0.06, the Wald ratio is 0.06/0.30 = 0.20. If the encouragement directly improves returns, the numerator also contains that direct effect and the ratio loses this interpretation.

## 8. Going deeper

For a treatment level a, let m(X) predict E[Y given A=a,X] and let p(X) predict P(A=a given X). The augmented score is m(X) + I(A=a)(Y−m(X))/p(X). If m is correct, the conditional mean of the residual correction vanishes. If p is correct, conditional expectation of the correction is the true regression minus m(X). Either route gives the correct marginal mean under identification and overlap, with suitable regularity for fitted nuisance models. The weight has the same representation-per-observed-unit interpretation as a Horvitz–Thompson survey weight.

## 9. Simulation

Run `python3 sims/example.py` from the chapter directory. Evaluate the two-by-two changes and enumerate a population of compliers and never-takers.

## Connections

- <Ref to="math/statistics/causal-inference">Causal inference basics</Ref> — Potential outcomes.
- <Ref to="math/statistics/linear-models">Linear models: Gauss–Markov and inference</Ref> — Regression adjustment.

## Further reading

- Hernán and Robins, What If, standardisation and weighting — Connect conditional exchangeability to an estimable population mean.
- Angrist and Pischke, Mostly Harmless Econometrics, instrumental variables and quasi-experiments — Compare the distinct local populations in IV and discontinuity designs.
