# Optimal transport and Wasserstein distance

Two deliveries may use identical inventories and demands but have very different distances. A joint table records how much mass moves from each source to each destination. Its margins prescribe the distributions; its entries determine the cost.

## 1. Allowing a pile to split

For finite supports with source masses $r_i$ and target masses $s_j$, a feasible plan has $\pi_{ij}\ge0$, row sums $r_i$ and column sums $s_j$. This is a <Ref to="math/probability/measure-theory">coupling of probability measures</Ref>. The independent plan $r_i s_j$ is always feasible. The linear objective $\sum C_{ij}\pi_{ij}$ gives a finite linear program on a compact polytope, so a minimiser exists. Every map gives a plan concentrated on its graph, but some marginals admit no such map.

## 2. A metric sensitive to distance

Consider coupling $\delta_x$ to $\delta_y$: the only pair has distance $d(x,y)$ so $W_p=d(x,y)$. To compare three measures, glue two couplings along their common middle marginal to obtain $(X,Y,Z)$. The pointwise triangle inequality followed by Minkowski bounds the $L^p$ length from $X$ to $Z$ by the other two. Taking optimal couplings (or limits of near-optima) gives the triangle inequality. On unbounded spaces weak convergence alone can leave a small amount of mass very far away, changing transport cost.

## 3. Supporting prices and optimal maps

The finite dual from <Ref to="math/optimisation/duality">linear-programming duality</Ref> maximises $\sum r_i u_i+\sum s_j v_j$ subject to $u_i+v_j\le C_{ij}$. Multiply these inequalities by any feasible plan and sum to see weak duality. Equality on its support proves optimality. For distance cost, the dual can be written as the supremum of differences of expectations over 1-Lipschitz tests. For quadratic cost on Euclidean space, Brenier's theorem gives an essentially unique optimal map $\nabla\phi$ from an absolutely continuous source. A discrete source generally falls outside this hypothesis.

## 4. Softening the assignment

Add $\epsilon\sum\pi_{ij}(\log\pi_{ij}-1)$ to cost. Differentiating the Lagrangian at positive entries yields a product of row scales, Gibbs weights and column scales. Sinkhorn iteration alternately adjusts $u=r/(Kv)$ and $v=s/(K^\top u)$ elementwise. With positive marginals and finite costs, positive scaling yields the unique regularised plan. In our balanced example the variable part is $5-8a+2\epsilon[a\log a+b\log b]$, $b=1/2-a$. Its derivative is $-8+2\epsilon\log(a/b)$. Solving gives $a=[2(1+e^{-4/\epsilon})]^{-1}$.

## 5. Moving mass through time

The continuity equation $\partial_t\rho+\nabla\cdot(\rho v)=0$ expresses mass balance. Its weak version tests against a smooth probe and differentiates the probe expectation. Given an optimal coupling $(X,Y)$, interpolate $X_t=(1-t)X+tY$. The laws form a constant-speed $W_2$ geodesic. For a translation all particles have the same velocity, making the kinetic action immediate. More general interpolations can require a velocity defined only almost everywhere relative to the moving mass.

## Worked experiment

Run **sims/couplings.py**. Enumerating plans at spacing 0.00005 gives raw costs 5, 3 and 1 for crossed, independent and monotone assignments. With entropy weight two, the best grid diagonal entry is 0.44040, close to the stationary point 0.440399. Its raw cost is 1.476812. The regularised optimum trades increased travel for a more spread-out plan.

## Faded example

Write the diagonal entries as $a$ and the off-diagonal entries as $b$. The row constraint gives $b=1/2-a$. For costs $1,9,1,1$ in row order, substitute to recover $2a+10b=5-8a$. Which endpoint minimises the unregularised cost? It is $a=1/2$.

## Quick check

What happens to the Wasserstein distance if both point masses are translated by the same amount in Euclidean space? All pairwise distances are preserved, so every coupling retains its cost.

## Pitfalls and connections

A Kantorovich plan may split an atom. A flow of mass satisfies a continuity equation. These are useful perspectives on <Ref to="ml/generative/flow-matching">flow matching</Ref>. Particular training couplings may differ from the globally optimal coupling. The Lipschitz dual of $W_1$ motivates the critic objective in <Ref to="ml/generative/gans">Wasserstein GANs</Ref>.
