# Nonconvex optimisation

For a nonconvex objective we can often certify local progress without knowing its global minimum. The first-order guarantee concerns the gradient norm. Deciding what the stationary point means requires more structure.

## 1. What descent proves

The <Ref to="math/optimisation/gd-rates">descent estimate</Ref> gives $f(x_{t+1})\le f(x_t)-\|\nabla f(x_t)\|^2/(2L)$. Summing leaves $\sum_{t<T}\|\nabla f(x_t)\|^2\le2L(f(x_0)-\inf f)$. The smallest squared norm is at most this total divided by $T$. This is a best-iterate result; it does not locate a minimiser or bound distance to one.

## 2. The unstable direction

Near a stationary point use the <Ref to="math/calculus/jacobians-and-hessians">Hessian</Ref> to linearise the update. At the lab origin the multipliers are $1+\eta$ and $1-\eta$. A point exactly on the stable axis can converge there. Random initialisation under suitable regularity and step hypotheses avoids strict saddles almost surely; this qualitative statement gives no uniform escape time. Quantitative perturbed-gradient bounds need additional smoothness and curvature assumptions.

## 3. When local minima suffice

Here $x$ is a factor of a target $a$. Squaring the factor removes its sign, so two parameter values represent the same exact fit. Differentiation yields critical points $0,\pm\sqrt a$. The second derivative is negative at zero and positive at both roots. Nonnegativity of the residual square certifies global optimality at the roots. Analogous benign-landscape theorems for selected matrix-sensing and phase-retrieval models rely on assumptions such as suitable measurements or restricted conditioning.

## 4. An error bound from the gradient

Insert the PL inequality directly into the descent estimate. After one update the new gap is at most $(1-\mu/L)$ times the old gap. Iterate to obtain a geometric bound. Every stationary point is then globally optimal. A function constant in an irrelevant coordinate can satisfy PL and have an entire affine set of minimisers, so uniqueness and strong convexity are separate issues.

## Worked experiment

Run **sims/experiment.py**. From $(0,1)$ the horizontal coordinate stays zero and the objective approaches 0.25. With horizontal starts 0.0001, 0.01 and 0.1, the first iterates reaching 0.5 occur at steps 91, 43 and 19. The simulation uses step 0.1. Its polynomial is smooth on bounded regions containing these iterates; its gradient is not globally Lipschitz on the whole plane.

## Faded example

Differentiate the objective. The gradient is $(x(x^2-1),y)$. The Hessian is diagonal; fill in the first entry by differentiating the cubic. It is $3x^2-1$, so the origin has one negative and one positive curvature direction.

## Quick check

Can two isolated local minima have the same value? Yes. Here they occur at $(1,0)$ and $(-1,0)$, both global. Multiple global solutions do not themselves give a bad local minimum.

## Pitfalls and connections

<Ref to="ml/theory/loss-landscapes">Loss landscapes</Ref> in learned models can include symmetries, flat valleys and saddles. Statements proved for one structured factorisation require its hypotheses before transfer to another loss.
