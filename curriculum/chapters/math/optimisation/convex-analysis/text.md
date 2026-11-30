# Convex analysis

For a differentiable convex graph the tangent is a global lower bound. The supporting-line view survives corners, constraints and changes of geometry. We use the epigraph definition from <Ref to="math/optimisation/convexity-and-constraints">convexity and constraints</Ref>.

## 1. A tangent without a derivative

At an interior differentiability point, the derivative supplies the unique supporting slope. At a kink, several slopes may work. For $|x|$ at zero, testing positive and negative $z$ gives $g\le1$ and $g\ge-1$. Conversely every slope in this interval satisfies the inequality. An indicator function equal to zero on a convex set and infinity elsewhere encodes constraints; its subgradients are outward normal vectors.

## 2. Paying for a slope

Subtract the candidate affine line from the graph. The conjugate is the least offset making the result nonnegative everywhere. Equality at $x$ means that $x$ attains the defining supremum, which rearranges to the subgradient inequality. Every proper lower-semicontinuous convex function in finite dimensions equals its biconjugate, the supremum of all those affine minorants. The conjugate itself is always convex as a supremum of affine functions of $y$.

## 3. Curvature exchanges roles

Strong convexity adds $\mu\|z-x\|^2/2$ to the supporting lower bound. Write the bounds at two points and add to get $\langle g-h,x-z\rangle\ge\mu\|x-z\|^2$. By Cauchy–Schwarz, the two contact points differ by at most the slope difference divided by $\mu$. This inverse subgradient map gives $\nabla f^*$. Under the corresponding closed proper convex hypotheses, Lipschitz smoothness and strong convexity exchange under conjugation.

## 4. Measuring tangent error

The divergence uses the tangent at its second argument. For $h(x)=\|x\|^2/2$ the terms reduce to $\|x-y\|^2/2$. For negative entropy $h(p)=\sum_i p_i\log p_i$ on positive probability vectors, substituting the gradient $1+\log p_i$ gives $\sum_i p_i\log(p_i/q_i)$ after the equal-mass linear terms cancel. This is the directed KL divergence.

## Worked experiment

Run **sims/experiment.py**. It maximises $xy-f(x)$ on a fine grid for $f(x)=|x|+x^2/2$. At slope 1.75 it finds contact 0.75, conjugate 0.28125 and a Fenchel gap of 0.03125 at $x=1$. At slope 3 it finds contact 2 and conjugate 2. For slopes between minus one and one the maximiser stays at zero.

## Faded example

For positive contact, solve $y=1+x$, then substitute into $yx-f(x)$. For negative contact replace the first equation by $y=-1+x$. What bridges the two cases? The corner contributes zero throughout the intervening interval.

## Quick check

Is a subgradient necessarily a direction of steepest decrease? At the minimum of $|x|$ the number one is a subgradient, but stepping left raises the objective. The support inequality is its defining property.

## Pitfalls and connections

Conjugate variables are prices for primal displacements in <Ref to="math/optimisation/duality">duality</Ref>. A statement about biconjugacy needs closedness as well as convexity. A finite differentiable quadratic hides both issues.
