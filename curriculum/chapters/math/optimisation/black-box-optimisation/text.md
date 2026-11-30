# Black-box optimisation

The query budget is part of a black-box problem. A smooth objective with affordable paired evaluations supports finite differences. Expensive noisy queries call for modelling uncertainty or spending more budget on only the most promising candidates.

## 1. Directions from function values

Taylor-expand $f(x+h)$ and $f(x-h)$ around $x$. Even powers cancel from their difference, leaving the derivative and a cubic remainder before division by $2h$. A random direction gives an alternative two-query estimate. Its direction and scaling determine the smoothing kernel and dimension dependence. Calling such an estimate exact without specifying the smoothing and averaging is unjustified.

## 2. Learning where to sample

A Gaussian search model draws $x=m+\sigma C^{1/2}z$ with standard-normal $z$. The mean chooses the centre, $\sigma$ the global scale and $C$ the ellipsoid shape. Ranking candidates makes selection invariant to strictly increasing transformations of the objective. Recombination moves the mean. Covariance updates use selected steps and accumulated direction information to learn long and short axes. A dense covariance has quadratic storage cost.

## 3. Modelling an expensive objective

A <Ref to="ml/classical/gaussian-processes">Gaussian process</Ref> supplies a posterior mean and variance under its kernel and noise model. For minimisation, expected improvement uses $\mathbb E[(b-F(x))_+]$ for a benchmark $b$. A lower-confidence-bound rule minimises $\mu(x)-\kappa s(x)$, encouraging queries with either low mean or large uncertainty. The actual expensive evaluation updates the posterior. Optimising the cheap acquisition and optimising the true objective are different subproblems.

## 4. A budget across configurations

A Cartesian grid revisits the same few values on each coordinate. If only a few coordinates influence performance, independent random trials typically try many more distinct settings there. In successive halving start with many configurations, train cheaply, retain a fraction and increase the resource per survivor. Hyperband uses several brackets to trade initial breadth against fidelity. If a slow starter eventually wins, aggressive pruning can discard it. Validation reuse across trials also induces selection effects.

## Worked experiment

Run **sims/model.py**. It estimates the derivative of $x^3$ at one using independent Gaussian errors of standard deviation 0.01. Across 20,000 trials per step, sampled mean-square error is 0.500199 at $h=0.01$, 0.005034 at 0.1, 0.002860 at 0.2 and 0.062728 at 0.5. Both shrinking and enlarging the middle step eventually raise error.

## Faded example

Expand $(1+h)^3-(1-h)^3$. Dividing by $2h$ gives $3+h^2$. The bias is $h^2$. Now use independence of the two observation errors to derive variance $\sigma^2/(2h^2)$. Add squared bias to get the plotted curve.

## Quick check

If both evaluations reuse the same additive noise, does the independent-noise curve apply? In that special model the common offset cancels. Real shared randomness may induce a partial covariance and must be handled in the variance calculation.

## Pitfalls and connections

A gradient estimate can feed <Ref to="math/optimisation/gd-rates">a gradient step</Ref>, but biased noisy directions change its guarantees. Tuning <Ref to="ml/nn/training-deep-networks">network training</Ref> uses validation performance as an expensive objective. Retaining a final evaluation set helps measure the outcome after adaptive selection.
