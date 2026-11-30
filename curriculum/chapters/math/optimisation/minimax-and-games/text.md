# Minimax optimisation and games

A saddle point is one strategy pair at which neither player can improve its own objective by deviating alone. Existence, equilibrium value and convergence of a particular learning rule are separate mathematical questions.

## 1. Two orders of play

For any $x,y$, the payoff lies between $\min_{x'}L(x',y)$ and $\max_{y'}L(x,y')$. Optimising over the remaining choices gives weak minimax inequality. Convex–concavity and suitable compactness allow equality and attainment. For a finite matrix game the pure strategy sets need not have a saddle, but mixed strategies form simplices and expected payoff is bilinear. A saddle pair satisfies $L(x^*,y)\le L(x^*,y^*)\le L(x,y^*)$ for all feasible deviations.

## 2. Why a gradient can rotate

The simultaneous updates are $x'=x-\eta y$, $y'=y+\eta x$. Squaring and adding cancels the cross terms, leaving $(1+\eta^2)(x^2+y^2)$. In continuous time the derivative of the squared radius is zero. Forward Euler applied to that rotation creates radial growth, illustrating why <Ref to="math/optimisation/gd-rates">single-objective descent guarantees</Ref> cannot simply be reused.

## 3. Probing a future gradient

For an operator $F$, set $z'=z-\eta F(z)$ and $z^+=z-\eta F(z')$. With $F=(y,-x)$ the resulting matrix has diagonal $1-\eta^2$ and off-diagonal entries $\pm\eta$. Its squared norm multiplier is $(1-\eta^2)^2+\eta^2$. The added inward component offsets rotation. Optimistic schemes instead predict the next field using previous evaluations, for example the unconstrained update $z_{t+1}=z_t-\eta(2F_t-F_{t-1})$. Their stability depends on the actual scheme and step size.

## 4. A variational inequality

First-order optimality for the two unilateral problems gives two inequalities. Adding them yields the variational inequality; conversely, fixing one component recovers each. In the smooth convex–concave setting $F$ is monotone: opposite mixed derivative blocks cancel in its symmetric Jacobian part. A projected extragradient method projects both the predictor and corrector. For monotone Lipschitz fields on bounded convex sets it gives an $O(1/T)$ gap guarantee for an averaged sequence under suitable step size. This is distinct from a last-iterate contraction.

## Worked experiment

Run **sims/experiment.py**. In the unconstrained bilinear game at $\eta=0.5$, after twelve steps the simultaneous radius is 3.81470 and the extragradient radius is 0.28770. At $\eta=1$ the latter is exactly one at every step. At 1.1 both radii grow. The absence of constraints in this experiment makes the linear update exact.

## Faded example

For a look-ahead point $(x-\eta y,y+\eta x)$, evaluate the gradients there. Use those gradients to step from the *original* point. Collect terms to obtain $((1-\eta^2)x-\eta y,\eta x+(1-\eta^2)y)$.

## Quick check

Does convexity in $x$ and concavity in $y$ alone guarantee convergence of simultaneous gradient updates? Even the bilinear example violates that conclusion. The geometry of the update operator matters.

## Pitfalls and connections

The minimax value resembles <Ref to="math/optimisation/duality">primal–dual bounds</Ref>. Adversarial objectives in <Ref to="ml/generative/gans">generative models</Ref> motivate saddle solvers, though neural objectives generally lack global convex–concavity.
