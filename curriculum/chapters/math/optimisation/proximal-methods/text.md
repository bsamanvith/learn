# Proximal and splitting methods

Suppose an objective is the sum of a differentiable data fit and a nonsmooth penalty. Approximating the data fit locally while retaining the penalty exactly leads to a tractable step even at a corner.

## 1. A regularised local minimiser

The definition minimises $h(u)+\|u-v\|^2/(2\tau)$. The <Ref to="math/optimisation/convex-analysis">subgradient optimality condition</Ref> gives the stated inclusion. For $h(u)=|u|$ solve separately on positive and negative half-lines, and allow the interval $[-1,1]$ at zero. The result is $\operatorname{sgn}(v)\max(|v|-\tau,0)$. It reduces each surviving magnitude by the same amount.

## 2. Forward gradient, backward penalty

The <Ref to="math/optimisation/gd-rates">smooth quadratic upper bound</Ref> replaces $g(z)$ by $g(x)+\langle\nabla g(x),z-x\rangle+L\|z-x\|^2/2$. Complete the square and minimise together with $h(z)$. The result is $\operatorname{prox}_{h/L}(x-\nabla g(x)/L)$. The current point is feasible in its own model, giving descent. For FISTA compute the same step from an extrapolated point, using the standard sequence $t_{k+1}=(1+\sqrt{1+4t_k^2})/2$ with $t_1=1$. The improved rate assumes a minimiser exists; individual accelerated objective values may oscillate.

## 3. Consensus by splitting

With penalty $\rho>0$ the scaled form first minimises $g(x)+\rho\|x-z+u\|^2/2$, then $h(z)+\rho\|x-z+u\|^2/2$ using the new $x$. Finally set $u\leftarrow u+x-z$. At convergence feasibility requires equal copies, and the multiplier balances their opposing subgradients. The primal residual measures disagreement; the dual residual tracks the change in the other block scaled by $\rho$. Classical two-block convergence requires convexity and a saddle point under the usual solvability hypotheses.

## 4. A resolvent view

Set $u=\operatorname{prox}_{\tau h}(v)$ and $w=\operatorname{prox}_{\tau h}(z)$. Monotonicity of the subgradients $(v-u)/\tau$ and $(z-w)/\tau$ gives $\|u-w\|^2\le\langle u-w,v-z\rangle$. This is firm nonexpansiveness and implies ordinary nonexpansiveness by Cauchy–Schwarz. More general splitting methods solve inclusions $0\in A(x)+B(x)$ by combining forward evaluations and resolvents when their assumptions hold.

## Worked experiment

Run **sims/experiment.py**. The data fit is $(x_1-3)^2/2+9(x_2+0.3)^2/2$ with penalty $|x_1|+|x_2|$. The Lipschitz constant is nine. The exact solution is $(2,-0.3+1/9)$. After eight updates the objective gaps are 0.3038013 for ISTA and 0.0396250 for FISTA. At 32 they are 0.0010648 and 0.0000758. These observations illustrate bounds on objectives, not a guarantee at each iteration of every problem.

## Faded example

For $v<0$ first assume the proximal minimiser is negative. Set the derivative to zero, giving $u=v+\tau$. When would this solution violate the assumed sign? For $-\tau\le v<0$, use the subgradient interval at zero instead.

## Quick check

Why take a proximal rather than ordinary gradient step for an indicator function? Exact minimisation restricts the solution to the feasible set and becomes projection.

## Pitfalls and connections

<Ref to="math/statistics/regularised-regression">Regularised regression</Ref> uses shrinkage to select coefficients. Exact zeros in an iterate depend on the penalty and the algorithm, while convergence guarantees also depend on the smoothness of the data fit.
