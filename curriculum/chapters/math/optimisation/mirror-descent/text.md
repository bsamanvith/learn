# Mirror descent

Steps depend on what counts as nearby. A Euclidean step compares coordinate differences. A simplex update may instead make relative changes expensive near a small probability. A convex generator makes this choice explicit.

## 1. Choosing a distance for the step

The <Ref to="math/optimisation/convex-analysis">Bregman divergence</Ref> subtracts the tangent at $x_t$ from $h(x)$. At an unconstrained interior optimum differentiation gives $\nabla h(x_{t+1})=\nabla h(x_t)-\eta g_t$. If a constraint intervenes, the optimality condition adds its normal cone. A mirror map must have suitable domain and curvature so these minimisations and inverse gradients are well-defined.

## 2. Entropy on the simplex

For $h(p)=\sum p_i\log p_i$ the divergence is KL. The Lagrange equation is $\log(p_i/p_{t,i})+1+\eta g_i+\lambda=0$. Exponentiating gives a common factor, found by normalisation. Differences of log odds eliminate the factor. In implementation subtracting a shared constant from log weights before exponentiating protects against overflow without changing probabilities.

## 3. Paying for the geometry

The first-order condition against $u$ and the Bregman three-point identity express one-step regret as a decrease in $D_h(u,x_t)$ plus a movement term. Strong convexity bounds the latter by $\eta\|g_t\|_*^2/2$ via Young's inequality. Summing telescopes. On the simplex entropy is 1-strongly convex for the $\ell^1$ norm (natural logarithms), its dual is $\ell^\infty$, and KL from uniform to a vertex in the comparator-first order is $\log d$. This yields $O(G\sqrt{T\log d})$ for $\|g_t\|_\infty\le G$.

## 4. Local metric and curved steps

Taylor-expand $\nabla h(x+\Delta)$ at $x$. The first-order metric is $\nabla^2 h(x)$. For negative entropy it is diagonal with entries $1/p_i$, restricted to tangent vectors with zero sum on the simplex. Solving the local constrained problem gives $\Delta p_i\approx-\eta p_i(g_i-\sum_jp_jg_j)$. The exact multiplicative update and its first-order approximation agree as $\eta$ tends to zero. A finite natural-gradient Euler step need not land at the mirror solution.

## Worked experiment

Run **sims/experiment.py**. Starting uniformly with costs $(0,1,2)$ gives weights proportional to $(1,e^{-\eta t},e^{-2\eta t})$. At step eight with $\eta=0.5$ the best weight is 0.981690 and expected loss 0.018639. At step four with $\eta=1$ both values agree: only the product of the fixed step and number of identical observations matters here.

## Faded example

Given $p=(1/2,1/2)$ and costs $(0,1)$, first write unnormalised weights. Now fill in the common denominator. It is $(1+e^{-\eta})/2$, yielding first weight $1/(1+e^{-\eta})$.

## Quick check

What if an action starts with zero weight? Pure multiplicative updating leaves it at zero. Use positive starting weights when every action must remain eligible.

## Pitfalls and connections

Locally the mirror Hessian acts as a metric, connecting to <Ref to="math/functional/information-geometry">information geometry</Ref>. KL-based policy restrictions in <Ref to="rl/policy/trust-regions-and-ppo">trust-region policy updates</Ref> use related geometry. The precise divergence direction and the optimisation objective determine the actual update.
