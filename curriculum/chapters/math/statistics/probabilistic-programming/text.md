## 1. Hook — give a simulator a notebook

A coin simulator knows how to toss a coin of unknown bias. Hand it a notebook containing seven heads and three tails. To infer the bias it needs one additional operation. It must be able to score those particular outcomes under a proposed bias.

## 2. Intuition — two readings of a model

A forward run draws a bias once, then ten independent tosses given that bias. An inference run can replay the same path with a supplied bias. Each random choice contributes its density or probability mass. A recorded observation fixes the value at one choice. Adding the log scores gives the log joint density of hidden and observed variables.

## 3. Definition — the trace score

Write $p$ for the bias, $h$ for the head count and $n$ for the number of tosses. A Beta(2,2) prior has density proportional to $p(1-p)$. For an ordered record the likelihood is $p^h(1-p)^{n-h}$. Bayes' rule fixes the posterior up to a constant that does not depend on $p$. The exponents are $1+h$ and $1+n-h$, giving a Beta$(2+h,2+n-h)$ distribution.

The simulation's `coin` calls `sample` once and `observe` on the vector of outcomes. A Stan model can express the same target by adding log-density terms. A PyMC model connects random variables into a graph and marks the tosses as observed.

## 4. Worked example — three engines

For seven heads, the posterior is Beta(9,5). Its mean is $9/14$ and its variance is $9·5/(14^2·15)$. The script gets 0.6429 and 0.1237 for the mean and standard deviation.

1. **Likelihood weighting.** Draw from the prior and multiply each draw's weight by its likelihood. Divide the weighted sum of biases by the sum of weights. With 20,000 draws the estimate was 0.6436 and the weight ESS was 11,402. Sequential Monte Carlo extends this idea by updating weights across observations and resampling particles when needed.
2. **Metropolis.** Perturb the current bias with symmetric Gaussian noise and reject proposals outside its support. Otherwise accept with probability equal to the joint-density ratio capped at one. The retained chain averaged 0.6405.
3. **Variational inference.** Maximise the expected log joint density minus the expected log approximation density. The Beta family contains the true posterior here. The grid search in the script recovered Beta(9,5). A restricted family can miss uncertainty even after optimisation converges.

## 5. Faded example — predict the next toss

A new toss shares the same latent bias. Its predictive probability of heads is the posterior expectation of which quantity?

<details><summary>Work it out</summary>

Conditional on the bias, the probability is $p$. Integrating over the posterior gives $9/14$. Drawing one new bias from the original prior would lose the information from all ten observations.

</details>

## 6. Theory — why coordinates change computation

In the eight-schools model, school $j$ has a noisy estimate with known standard error. Its latent effect has a normal distribution with mean $μ$ and standard deviation $τ$. For fixed $μ,τ$, the log prior's second derivative in one school effect is $-1/τ^2$. When the scale becomes small, the energy surface curves sharply. Hamiltonian Monte Carlo integrates a trajectory using gradients, alternating momentum and position updates. Too coarse a step can produce a large energy error. NUTS adapts trajectory length, while difficulties resolving the narrow neck can persist.

Draw independent standard normals $z_j$ and set $θ_j=μ+τz_j$. A change of variables gives the original conditional distribution because the normal density's scale factor cancels the Jacobian. The latent prior in these coordinates now has constant curvature in each $z_j$. With strongly informative school data the likelihood can introduce substantial dependence in the new coordinates. Diagnose the fit in either form.

## 7. Pitfalls — check the computation and the model

In one local run at step size 0.25 the centred trajectory diverged 62 times in 4,000 iterations, compared with zero after non-centring. The estimated ESS for log scale went from 128 to 2,064. Floating-point differences can change a long trajectory. A clean single chain is only one diagnostic. Compare chains from dispersed starts, rank-normalised R-hat, effective sample sizes and the locations of divergences.

A sampler can accurately fit an implausible model. In the logistic example, independent normal intercept and slope priors with standard deviation 10 put 84% of the simulated probabilities outside [0.01, 0.99]. At standard deviation 1 this fell to 5%. This check inspects a latent probability before observing responses. To produce an outcome replicate, draw a Bernoulli observation at each probability. After fitting, repeat with posterior parameter draws and compare a statistic that matters for the question, such as variation across groups.

## 8. Simulation

Run `python3 sims/ppl.py` from the chapter directory. The script checks the coin by conjugacy, checks each school gradient by finite differences and compares the two coordinate systems. Change the step size while holding the model fixed, then compare the estimated mass assigned to small scales across multiple seeds.

## Connections

- <Ref to="math/statistics/mcmc">Markov chain Monte Carlo</Ref> — Samplers under the hood.
- <Ref to="math/statistics/variational-inference">Variational inference</Ref> — VI engines.

## Further reading

- Bayesian Data Analysis, chapters 5–6 — Follow partial pooling from the eight schools to a posterior predictive check.
- Carpenter et al., Stan, model blocks — Trace how a Stan program accumulates its target density.
- Salvatier et al., PyMC3, model specification — Compare a Python model graph with a program that scores a trace.
- Betancourt, A Conceptual Introduction to Hamiltonian Monte Carlo, divergences — Connect numerical integration error to posterior geometry.
