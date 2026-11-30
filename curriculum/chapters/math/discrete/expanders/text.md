# Expander graphs

A cycle has constant degree but a consecutive half of its vertices can communicate with the other half through just two edges. An expander family keeps degree bounded while every small set has many exits relative to its size. This global requirement can be checked approximately by one eigenvalue.

## 1. A cut that cannot hide

For an undirected $d$-regular graph write $\partial S$ for the edges with exactly one endpoint in $S$. Normalise by $d|S|$ and minimise over nonempty $S$ of size at most $n/2$. Cheeger's inequalities from <Ref to="math/discrete/spectral-graph-theory">spectral graph theory</Ref> bound this minimum by the gap. For the easy direction use the centred indicator $f=1_S-|S|/n$. Its Dirichlet numerator is $|\partial S|$; its squared norm is $|S|(1-|S|/n)$. The variational principle gives $\gamma\le|\partial S|/[d|S|(1-|S|/n)]\le2\Phi(S)$. The other direction rounds an eigenvector into a level set with a small boundary.

## 2. Forgetting a start

With transition matrix $P=(I+A/d)/2$ the uniform distribution is stationary because every column sums to one. The eigenvalues lie in $[0,1]$. Expand a point mass minus uniform in an orthonormal eigenbasis. Its constant coefficient vanishes. Each step multiplies the remaining coefficients by at most $1-\gamma/2$, so the Euclidean norm contracts geometrically. Cauchy–Schwarz converts to total variation, giving $d_{TV}(P^t(v,\cdot),u)\le\sqrt n(1-\gamma/2)^t/2$. Bounded inverse gap then makes logarithmically many steps sufficient.

## 3. Finding an expander

Random regular graphs give a probabilistic route to expansion for fixed degree $d\ge3$. Sampling a graph and measuring its gap is an experiment. A family theorem controls what happens as the number of vertices grows. Algebraic constructions instead specify generators or maps that let us enumerate neighbours. Ramanujan graphs are spectrally extremal in a precise sense: every nontrivial eigenvalue has magnitude at most $2\sqrt{d-1}$. In a connected bipartite graph the forced eigenvalues $d$ and $-d$ are both excluded. The Alon–Boppana bound explains the scale: growing connected $d$-regular graphs cannot keep their second eigenvalue uniformly below $2\sqrt{d-1}$ by a fixed margin.

## 4. Using the boundary

In a regular graph a random neighbour of a uniform vertex is uniform. The pair is dependent, but on mean-zero functions the normalised adjacency operator has norm bounded by the largest absolute nontrivial eigenvalue divided by $d$ (including any alternating mode when studying correlations). For a stationary walk and a centred test $f$, the lag-$t$ covariance is $\langle f,P^t f\rangle_u$. Thus a spectral contraction controls repeated sampling. Expanders also support error-correcting codes: if each small set of erroneous bits has many distinct neighbouring parity checks and enough of those checks see a single error, local checks reveal contradictions. In PCP constructions expansion similarly connects copies of a variable so inconsistent assignments violate many equality tests.

## Worked experiment

Run **sims/walk.py**. Each graph has two five-vertex rings joined by spokes. The inner ring takes steps of size one in the prism and two in the Petersen graph. Exhausting all sets of size at most five gives conductance $1/3$ for both. Their adjacency gaps are 1.3820 and 2.0000 respectively. After six lazy steps the total variation distances from uniform are 0.133582 and 0.087783. The values come from matrix multiplication, so there is no Monte Carlo sampling error.

## Faded example

In a $d$-regular graph, a set of size $s$ has $ds$ edge ends. If $b$ edges leave it, the fraction of exits is $b/(ds)$. Now try a ring of a prism: five of the fifteen edge ends are spokes. This gives a candidate conductance of one third. Explain why a single candidate gives an upper bound on the minimum; the script checks the other candidates.

## Quick check

If a second eigenvalue is close to $d$, can one infer the exact sparsest cut from its value? Cheeger's inequalities bound its ratio. A sweep of the eigenvector supplies candidate sets.

## Pitfalls and connections

A ten-vertex experiment measures one graph. Expansion is a statement about an entire growing family with a uniform positive constant. <Ref to="computing/theory/pseudorandomness">Pseudorandomness</Ref> uses explicit neighbours so a short random seed can describe visits to a much larger sample space.
