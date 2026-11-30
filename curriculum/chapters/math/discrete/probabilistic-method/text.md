# How can a random choice prove existence?

## 1. Hook — a colouring you never see

Imagine flipping a fair coin for every edge of a complete graph. You win if no ten vertices span edges of just one colour. You could print out a winning colouring and check every ten-set. Erdős's argument offers another certificate. If losing were inevitable, the average number of losing ten-sets would be at least one. We can compute that average without examining a single completed colouring.

The language of <Ref to="math/discrete/ramsey-and-extremal">Ramsey numbers</Ref> turns a win on $n$ vertices into the lower bound $R(10,10)>n$. Our probability space is finite. A positive probability therefore certifies at least one outcome.

## 2. Intuition — count witnesses

For each potential witness $S$, let $I_S$ equal one when the witness occurs and zero otherwise. The count $X=\sum_S I_S$ satisfies $\mathbb EX=\sum_S P(I_S=1)$ by <Ref to="math/probability/random-variables">linearity of expectation</Ref>. Two witnesses may share almost all their edges. Their overlap matters for the variance, but each contributes its own probability to the mean.

**Worked example.** Assign the vertices of an arbitrary graph independently to two sides with equal probabilities. An edge crosses when the second endpoint lands opposite the first, with probability $1/2$. The expected cut size is $m/2$, so some cut has at least $\lceil m/2\rceil$ edges. On the seeded 496-edge example, the target is 248. The best of 2,000 trials cut 284 edges. Only the lower bound follows for every graph.

**Faded example.** Order the vertices uniformly. Keep $v$ if it appears before all its neighbours. Why can adjacent vertices never both survive? Fill in the probability of retaining $v$ before summing. Of the $d_v+1$ possible first vertices in its closed neighbourhood, exactly one is $v$. Thus the expected size of this independent set is $\sum_v1/(d_v+1)$. On the same graph the sum is 9.99 (rounded), while the largest sample had size 18.

## 3. Worked example — count, then repair

For a fixed $k$-set, all $\binom{k}{2}$ edge colours are independent. Exactly two colour patterns are monochromatic. Writing $X$ for the number of bad sets gives

$$
\mathbb EX=\binom nk 2^{1-\binom k2}.
$$

Markov's inequality gives $P(X\ge1)\le\mathbb EX$. At $n=100,k=10$, the mean is about $0.98$. Even this small margin below one proves existence. Above one the argument becomes inconclusive. In the Paley colouring on the residues modulo 17, colour a pair red if its difference is a nonzero square modulo 17 and blue otherwise. Since $-1$ is a square, the rule is symmetric. Enumeration finds zero monochromatic four-sets, even though their expected count in a random colouring is 74.38.

**Alteration.** Choose a colouring with $X\le\lfloor\mathbb EX\rfloor$. While a bad set survives, remove one of its vertices. Removal destroys that set and creates no new bad set. At least $n-\lfloor\mathbb EX\rfloor$ vertices remain. A larger initial graph can now pay for repairs. The simulation's conservative bound for $k=10$ gives a surviving graph on at least 115 vertices.

## 4. Theory — when does a triangle appear?

In $G(n,p)$ each edge is present independently. A triangle needs three edges, hence $\mu=\binom n3p^3$. When $np\to0$, Markov gives $P(X>0)\to0$. To prove presence when $np\to\infty$, we need a handle on fluctuations. For $\mu>0$, the event $X=0$ implies $|X-\mu|\ge\mu$, so $P(X=0)\le\operatorname{Var}(X)/\mu^2$.

Two distinct triangles sharing a single vertex still depend on disjoint edge sets. Two sharing an edge use five edges between them. Their covariance is $p^5-p^6$. Choosing a first triangle, a shared edge and one new vertex counts **ordered** overlapping pairs. Therefore

$$
\operatorname{Var}(X)=\binom n3(p^3-p^6)+3(n-3)\binom n3(p^5-p^6).
$$

After division by $\mu^2$ the terms are $O((np)^{-3})$ and $O((n^2p)^{-1})$. Both vanish above the threshold. At $p=c/n$ with fixed $c>0$, the mean approaches $c^3/6$. Disjoint triangles dominate each fixed factorial moment, yielding a Poisson limit and $P(X=0)\to e^{-c^3/6}$. The second-moment inequality alone gives no exact limiting probability.

**Quick check.** For isolated vertices, what reverses as $p$ grows? Each vertex stays isolated with probability $(1-p)^{n-1}$, so the expected count *falls*. At $p=(\log n+c)/n$ its limit is $e^{-c}$. The isolated-vertex count also has a Poisson limit in this window.

## 5. Theory — repair a bad clause locally

Suppose $A_i$ has probability at most $p$ and is independent of the entire collection of events outside its neighbourhood (excluding itself). Let every neighbourhood contain at most $d$ events. The symmetric local lemma guarantees positive probability of avoiding them all if $ep(d+1)\le1$. A union bound instead charges $p$ for every event in the whole system.

Here is the idea behind the condition. Pick $0<x<1$ with $p\le x(1-x)^d$. By induction on the number of events conditioned away, $P(A_i\mid\text{those events avoided})\le x$. Split the conditioning set into neighbours and non-neighbours. Independence handles the latter. Inserting the neighbours costs at most a factor $(1-x)^{-d}$ by the chain rule and the induction hypothesis. Multiplying the resulting conditional avoidance probabilities gives at least $(1-x)^m>0$ for $m$ events. For $d\ge1$, take $x=1/(d+1)$ and use $(1-1/(d+1))^d\ge1/e$.

For clauses on $k$ distinct fair Boolean variables, a clause is false for exactly one of its $2^k$ local assignments. Clauses sharing no variable with it use independent randomness. Moser and Tardos start with fair bits and repeatedly redraw all bits of a false clause. Their analysis bounds expected resampling under the local lemma hypotheses. A particular run can finish even when our sufficient bound exceeds one.

## 6. Simulation and connections

Run **sims/probmethod.py** from the playground with NumPy. The triangle experiment holds $n=400$ and generates 1,000 independent graphs for each $c$. At $c=2$, 280 had no triangle. The finite mean was 1.323, the limiting zero probability was 0.264, and the empirical frequency was 0.280. In the lab, resampling changes the graph at fixed density. Moving the slider also changes the distribution it comes from.

In the 4,000-clause example the estimated dependency degree upper bound was 254. The resulting criterion was 0.677, and two resamplings produced a satisfying assignment. In the 8,000-clause example the same calculation gave 1.240 and the algorithm still finished. Only the first calculation certifies the lemma's hypothesis.

**Pitfall.** A large expected count need not give a likely witness. A count equal to $n^2$ with probability $1/n$ and zero otherwise has mean $n$ but vanishing probability of being positive. Ask whether you need one object, a typical object, or a procedure for producing one. <Ref to="computing/theory/pseudorandomness">Derandomisation</Ref> asks when a random construction can be replaced by a deterministic one. The random-cut proof already suggests a route: reveal one side assignment at a time and choose the side that preserves the larger conditional expectation.
