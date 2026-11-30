# Ergodic theory

Fix a probability space, a deterministic map and an observable. We can either average the observable over many initial points at one time or follow one initial point for many times. Ergodicity specifies when these averages agree for typical initial points.

## 1. What does the map preserve?

Here $\mu$ is a probability measure and invariant sets are considered up to null sets, as in <Ref to="math/probability/measure-theory">measure theory</Ref>. A circle rotation preserves length by translation modulo one. For a rational angle the circle decomposes into finite orbits, and one can form invariant sets of intermediate measure. For irrational $\alpha$, a square-integrable invariant function has Fourier coefficients satisfying $(e^{2\pi i k\alpha}-1)\hat f(k)=0$. All nonconstant coefficients therefore vanish. Applying this to invariant indicators proves ergodicity.

## 2. A trajectory average

Form $A_n f(x)=n^{-1}\sum_{j=0}^{n-1}f(T^jx)$. The theorem guarantees convergence for typical starts for each fixed integrable observable. If $f$ is an indicator the sum counts visits. In an ergodic system the invariant sigma-algebra $\mathcal I$ is trivial modulo null sets and the conditional mean is constant. Measure preservation already makes the space mean of $A_n f$ correct for each finite $n$. The pointwise theorem gives much more.

## 3. Forgetting distant events

Apply mixing to an invariant event $A=B$. Its self-intersection has measure $\mu(A)$ for every lag, so $\mu(A)=\mu(A)^2$. This proves ergodicity. Conversely, for $f(x)=e^{2\pi i x}$ on the circle, the integral of $\overline{f(x)}f(x+n\alpha)$ is $e^{2\pi i n\alpha}$. Its modulus is one despite $\int f=0$, so even an irrational rotation fails mixing. A Bernoulli shift on independent coordinates is mixing: finite-coordinate events become independent once their index sets are disjoint, and approximation extends the result.

## 4. Information per unit time

The joined partition distinguishes points when their itineraries differ at any of the observed times. Entropy of a joint record grows at most additively under concatenation, giving the per-step limit via subadditivity. An independent fair Bernoulli shift with the generating two-symbol partition has $2^n$ equally likely records and entropy rate $\log 2$. A periodic orbit of period $q$ with uniform measure gives at most $q$ distinct records no matter how long the observation, hence rate zero. The logarithm base fixes bits or nats.

## Worked experiment

Run **sims/experiment.py**. With $x_0=0.02$, the quarter rotation records 1,024 visits in 4,096 iterations. The rotation by $(\sqrt5-1)/2$ records 820, for a frequency of 0.200195. At 16 steps its estimate is 0.1875. Finite trajectories illustrate the limiting theorem. Floating-point approximations to irrational angles are themselves rational.

## Faded example

Consider the quarter rotation from $x_0=0.21$. Its four states are 0.21, 0.46, 0.71 and 0.96. How many lie in $[0,0.2)$? None. Averaging across all uniformly distributed initial points still gives the interval length.

## Quick check

Can deterministic dynamics be ergodic without rapid loss of correlation? Yes. An irrational circle rotation is ergodic under uniform measure but retains the phase information of its Fourier modes.

## Pitfalls and connections

<Ref to="math/ode/bifurcations-and-chaos">Chaotic systems</Ref> supply some examples, while irrational rotations illustrate ergodicity without exponential separation. <Ref to="math/statistics/mcmc">MCMC</Ref> uses analogous ergodic laws for stochastic processes. A limiting mean alone does not give a finite-run error bar.
