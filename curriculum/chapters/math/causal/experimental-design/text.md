## 1. Hook

A school has two classrooms with very different starting scores. How can it compare two practice sheets without letting classroom composition decide the result?

Randomise sheets within each room. The comparison now draws its evidence from students who shared the same classroom conditions.

## 2. Randomisation

Complete randomisation makes the treatment difference unbiased over repeated assignments to a fixed set of units.

Fix potential scores Yᵢ(1) and Yᵢ(0). Draw exactly n₁ of N students for sheet one, with every subset equally likely. Each treated mean is an unbiased estimate of the population mean under its assigned sheet. Chance imbalance remains possible on any one draw.

## 3. Blocking and stratification

Blocking randomises within groups defined before assignment and combines their contrasts using population shares.

Write Dₕ for the treated-minus-control mean in room h. Estimate the student-average effect with the sum of NₕDₕ/N. Equal classroom weighting instead answers a classroom-average question when room sizes differ. Block on prognostic baseline information and keep both arms represented within each block.

## 4. Factorial and fractional designs

A full factorial design varies factors jointly and estimates interactions by comparing simple effects across levels.

For factors sheet and feedback, calculate the sheet difference separately with and without feedback. Subtract the two differences to measure interaction on the score scale. A half fraction with coded third factor C=AB aliases the main effect of C with the AB interaction because the two design columns coincide.

## 5. Power and sample size

Power depends on the effect size, outcome variability, assignment unit, significance level and decision rule.

For two independent equal arms with common variance σ² and n units each, the standard error is σ√(2/n). A two-sided normal planning approximation uses n ≈ 2σ²(z₁₋α/₂ + z₁₋β)²/δ² per arm. Use a cluster-level variance or a design effect for group assignment.

## 6. Worked example — Room composition

Room baselines are 50 and 70. If 75% of treated students and 25% of controls are in the higher room, treated and control means are 67 and 55. Their difference is 12. Estimating within rooms removes the ten-point composition term. At the slider endpoints an arm is absent from a room, so the displayed within-room effect is a potential-outcome benchmark.

## 7. Worked example — Feedback changes the sheet effect

Let the four means for neither, sheet alone, feedback alone and both be 50, 54, 53 and 60. The simple effects are 4 and 7. The interaction is 7 − 4 = 3 and the equal-weight main effect is 5.5.

## 8. Going deeper

For each unit i the chance of inclusion in the treated arm is n₁/N. Its expected contribution to the treated mean is (n₁/N)Yᵢ(1)/n₁ = Yᵢ(1)/N. Summing and repeating for controls proves unbiasedness. This uses consistency and no interference between units. Random assignment supports an internal comparison. Generalising to other students also requires a sampling or transport argument.

## 9. Simulation

Run `python3 sims/example.py` from the chapter directory. Enumerate random assignments and compute both the classroom and factorial comparisons.

## Connections

- <Ref to="math/statistics/confidence-and-testing">Confidence intervals and hypothesis tests</Ref> — Tests and power.
- <Ref to="math/statistics/anova">Analysis of variance</Ref> — Analysed by ANOVA.

## Further reading

- Montgomery, Design and Analysis of Experiments, factorial designs — Work through full and fractional factorial contrasts.
- Fisher, The Design of Experiments, randomisation — Read the assignment argument behind exact tests.
