# Practice

### 1. Warm-up. A random colouring has 0.8 expected defects. Bound its chance of being perfect.

### 2. Compare two-colour and three-colour cuts. What fraction of edges in a uniformly random three-partition cross between parts?

### 3. Proof. Derandomise the two-colour cut one vertex at a time.

### 4. On a cycle of length $n$, compute the random-order independent-set guarantee.

### 5. If red has probability $q$, derive the monochromatic probability for a fixed $k$-set.

### 6. Why is the fair coin optimal in the previous problem for $k\ge3$?

### 7. Proof. A colouring has twelve bad sets. Can deleting fewer than twelve vertices suffice?

### 8. Code. Enumerate all four-sets in the Paley colouring on 17 vertices and report the number of monochromatic sets.

### 9. A random variable equals $n^3$ with probability $n^{-2}$ and otherwise equals zero. Compare its mean and presence probability.

### 10. Derive the covariance for triangles sharing an edge.

### 11. Find the expected number of isolated vertices and its limit at $p=(\log n+c)/n$.

### 12. Estimate a threshold scale for four-cliques using the mean.

### 13. A clause has ten distinct variables and shares variables with at most 254 other clauses. Test the symmetric local lemma.

### 14. Explain why a resampling run can succeed even when the degree test exceeds one.

## Solutions

**1.** Markov gives a probability of any defect of at most 0.8, hence a probability of perfection of at least 0.2.

**2.** After choosing one endpoint's class, the other differs with probability $2/3$. Some partition cuts at least $2m/3$ edges.

**3.** The two possible conditional means average to the current mean. Choose the larger at each step. When no random bits remain, the resulting cut has size at least the original $m/2$.

**4.** Each vertex has two neighbours, so each survives with probability $1/3$. Integrality gives at least $\lceil n/3\rceil$ vertices.

**5.** With $h=\binom{k}{2}$ edges, the disjoint all-red and all-blue outcomes have total probability $q^h+(1-q)^h$ for $k\ge2$.

**6.** The function $t^h$ is strictly convex for $h>1$. Jensen gives $q^h+(1-q)^h\ge2(1/2)^h$, with equality at $q=1/2$.

**7.** Yes, overlapping sets may lose the same vertex. Select one vertex from each set and delete their union. This always costs at most twelve vertices, and no surviving set is bad.

**8.** Build the nonzero square residues modulo 17. For each four-set, collect the six truth values for membership of the pair differences in the residues. Count sets with one distinct truth value. The total is zero, as the two clique checks in the simulation independently verify.

**9.** The mean is $n$, whereas the presence probability $n^{-2}$ tends to zero. The rare outcome carries the whole mean.

**10.** Both occur when the five distinct required edges are present, with probability $p^5$. Subtracting the product of marginal probabilities gives $p^5-p^6$.

**11.** Summing the $n$ isolation indicators gives $n(1-p)^{n-1}$. Its logarithm is $\log n-(n-1)p+O(np^2)\to-c$, hence the limit is $e^{-c}$.

**12.** The mean is $\binom n4p^6$, of constant order at $p\asymp n^{-2/3}$. Markov proves absence far below it. An overlap or second-moment calculation is needed above it.

**13.** Its failure probability is $1/1024$. The product $e(255)/1024$ is about 0.677, so a simultaneous satisfying assignment exists.

**14.** The criterion is sufficient. A coarse upper bound may overcount neighbours, and a formula can admit solutions outside the theorem's guaranteed regime. One successful run certifies the returned assignment directly.
