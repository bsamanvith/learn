# Practice

### 1. Give a deficient subset in the original project lists.

### 2. Proof. A $d$-regular bipartite graph with $d>0$ has a perfect matching.

### 3. Why does adding B–y change the answer even though no new slot is created?

### 4. Check the original cover $\{C,x\}$ edge by edge.

### 5. Show by example why bipartiteness matters.

### 6. Code. Extend the enumerator with A–z alone and compute a certificate.

### 7. Proof. Show that a feasible flow and a cut of the same value are optimal.

### 8. A path has capacities 3 then 2. Give both certificates.

### 9. Can a fractional unit-capacity flow literally list assigned partners?

### 10. With two students both ranking x above y, and x ranking B above A, trace their proposals.

### 11. Bound the number of proposals for two sides of size $n$.

### 12. Why does a maximum-cardinality certificate alone fail to prove stability?

## Solutions

**1.** Take A and B. Their combined neighbourhood is just x, so their deficit is one.

**2.** Each $S$ on the left sends $d|S|$ edges to its neighbours, which can receive at most $d|N(S)|$. Hall saturates the left. Counting all edges gives equal side sizes.

**3.** The slot y becomes available to B, freeing x for A and allowing C to move to z.

**4.** A–x and B–x meet x. C–y and C–z meet C. A size-two matching certifies that the cover is minimum.

**5.** A triangle has maximum matching size one but requires two vertices to cover its three edges.

**6.** The matching A–z, B–x, C–y saturates all three. The three left vertices cover every edge, so both optima are three.

**7.** Every feasible flow value is bounded by every cut capacity. Equal feasible values squeeze the maximum and minimum together.

**8.** Two units can traverse the path; the cut separating the last vertex has outgoing capacity two. Thus the maximum is two.

**9.** A vertex could send halves to two neighbours. An integral optimum exists and supplies the matching, although a particular feasible fractional flow may split.

**10.** Both propose to x. It keeps B and rejects A, who proposes to y. With complete lists y accepts; x prefers B, so A and x cannot block.

**11.** There are $n^2$ possible proposer-receiver pairs and each occurs at most once.

**12.** It only excludes a larger assignment. Two already assigned people may prefer switching to each other, yielding a blocking pair without increasing cardinality.
