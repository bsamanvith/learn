# Linear programming

A feasible production plan proves that at least its revenue is achievable. Upper-bounding every feasible plan is the complementary challenge. An LP expresses both jobs with linear constraints.

## 1. Halfspaces and vertices

A polyhedron is an intersection of finitely many closed halfspaces. A bounded one is a polytope. At a vertex enough independent active constraints determine the point. Solve candidate equalities, then check feasibility. Merely crossing two boundary lines in the plane does not guarantee their intersection satisfies the rest. For an unbounded polyhedron, an improving feasible ray can make the objective unbounded.

## 2. An adjacent vertex at a time

For $Ax=b,x\ge0$, choose linearly independent basis columns and fix nonbasic variables at zero. For entering column $a_j$, increase $x_j$ by $\theta$ and change $x_B$ by $-\theta B^{-1}a_j$. If the reduced profit $c_j-c_B^\top B^{-1}a_j$ is positive, revenue grows. Ratios $x_{B,i}/(B^{-1}a_j)_i$ over positive denominators cap the step. A zero ratio gives a degenerate pivot. Anti-cycling rules address repeated bases.

## 3. Resource prices

Multiply the primal inequalities by nonnegative prices and bound $c^\top x\le y^\top Ax\le y^\top b$. With feasible finite optima strong LP duality gives equality for optimal primal and dual plans. Their gap splits into nonnegative products of prices with primal slacks and quantities with dual slacks. Equality forces each such product to vanish, yielding complementary slackness.

## 4. Following the interior

For minimisation use $c^\top x-\mu\sum_i\log(b_i-a_i^\top x)$ with $\mu>0$. The barrier Hessian adds positive-semidefinite terms $\mu a_i a_i^\top/s_i^2$. Local Newton steps follow a central path while a line search keeps all slacks positive. The associated prices $y_i=\mu/s_i$ give $y_i s_i=\mu$; as $\mu$ decreases this approaches complementary slackness. Polynomial complexity results use suitable initialisation, encoding or accuracy assumptions and step control.

## Worked experiment

Run **sims/model.py**. It intersects pairs of boundary lines by <Ref to="math/linalg/systems-and-elimination">linear elimination</Ref> and checks every inequality. Five vertices survive. At unit value 0.5 for x, $(1,3)$ gives 3.5. At value two, $(2,2)$ gives six. At value one both endpoints tie at four and the connecting edge is optimal.

## Faded example

For price $c>1$, rewrite revenue as $x+y+(c-1)x$. Apply the total-capacity and x-capacity bounds separately. The result $4+2(c-1)$ is attained at $(2,2)$. Which bound is slack there? The y-only cap.

## Quick check

Why might a feasible unbounded region still have an optimum? An unbounded direction matters only if the objective increases along it. The objective and feasible set must be considered together.

## Pitfalls and connections

An LP uses the intersection of halfspaces familiar from <Ref to="math/optimisation/convexity-and-constraints">convex constraints</Ref>. <Ref to="computing/algorithms/network-flow">Network flow</Ref> supplies a concrete primal–dual pair with a feasible flow below a cut capacity.
