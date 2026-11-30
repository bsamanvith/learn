## 1. Hook

Two thermometers always agree. A forecast uses both. How much does each thermometer contribute?

Infinitely many coefficient pairs give identical fitted values. Held-out error measures the quality of the forecast, while estimating separate slopes requires variation that distinguishes the instruments.

## 2. Inference versus prediction

Predictive risk averages a specified loss over future cases, while parameter inference targets a property of a population or model.

For squared error the risk of a fitted function f is the expectation of (Y − f(X))² under the deployment distribution. Condition on the trained function when assessing it on independent test cases. A slope interval instead concerns repeated sampling of a fitting procedure and requires assumptions about the errors and design.

## 3. Breiman's two cultures

Breiman distinguished specifying a stochastic data model from learning a prediction rule and judging its performance on new cases.

A linear regression can take either role. A sampling model relates the slope to the data-generating process. A forecasting team can use the same line as a baseline and compare it with a tree on later dates. Model class alone does not determine the scientific question.

## 4. Where they meet

Regularisation can reduce prediction error by shrinking uncertain directions at the cost of coefficient bias.

With identical sensors, least squares determines only the sum of the slopes. Ridge penalises their squared lengths and splits a fixed sum equally. Tune the penalty on training folds. Reserve an untouched test set for the final assessment and respect groups or time in the split.

## 5. Modern synthesis

Predictions can improve estimation of a population mean when a representative labelled sample measures the residual bias.

For a fixed predictor trained separately, average its outputs on a large representative unlabelled sample and add the average of Y − f(X) on independent representative labelled cases. The correction can increase variance if residuals are noisy. Causal machine learning also uses predictions as nuisance estimates, with additional causal identification assumptions.

## 6. Worked example — One signal, two slopes

Suppose all training rows have X₁ = X₂ and Y = 3X₁. The pairs (1,2) and (2,1) give the same training predictions. At a future row (2,1) the predictions become 4 and 5. A random split within the original population cannot reveal that shift.

## 7. Worked example — Correct a prediction mean

Let every prediction equal Y − 2 in a population with mean 10. Averaging predictions yields 8. The representative labelled residual is 2, giving 10 after correction. With varying residuals the correction has sampling uncertainty.

## 8. Going deeper

Write U for the mean of predictions on N independent unlabelled cases and R for the mean residual on n independent labelled cases. For a fixed predictor and two samples from the same population, linearity gives E[U + R] = E[f(X)] + E[Y − f(X)] = E[Y]. Independence gives variance Var(f(X))/N + Var(Y − f(X))/n. Reusing training labels can make the second term look artificially small. Under distribution shift both expectations must refer to the target population.

## 9. Simulation

Run `python3 sims/example.py` from the chapter directory. The duplicate-sensor experiment separates coefficient identification from prediction on the observed support. The residual experiment checks the correction directly.

## Connections

- <Ref to="math/statistics/model-selection">Model selection: cross-validation, AIC and BIC</Ref> — Out-of-sample error.
- <Ref to="ml/classical/generalisation">Generalisation</Ref> — The ML view.

## Further reading

- Breiman, Statistical Modeling: The Two Cultures — Read the comparison of data and algorithmic models.
- Wasserman, All of Statistics, regression and prediction — Compare estimation uncertainty with prediction error.
