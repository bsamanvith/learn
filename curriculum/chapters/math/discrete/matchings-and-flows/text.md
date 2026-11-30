# Matchings and flows

An assignment uses each student and each slot at most once. This is a matching in a <Ref to="math/discrete/graph-theory">bipartite graph</Ref>. To persuade someone that your assignment is largest, show them an independent upper bound of the same size.

## 1. How to certify a shortage

Necessity follows by counting the matched neighbours of $S$. For sufficiency take a maximum matching and search from every unmatched left vertex. Traverse unmatched edges to the right and matched edges back left. If you reach an unmatched right vertex, flipping the path increases the matching, a contradiction. Otherwise every reached right vertex is matched back to a reached left vertex, and every neighbour of a reached left vertex is reached (its matched edge, if present, was used to reach it). If a starting vertex exists, the reached left set therefore has fewer neighbours than members. This exhibits a failed Hall inequality.

## 2. Cover every candidate pair

A vertex cover meets each edge. Any matching uses distinct vertices of any cover, so weak inequality is immediate. For equality take a maximum matching and the alternating reached set $Z$ from unmatched left vertices. The cover is $(L\setminus Z)\cup(R\cap Z)$. An uncovered edge would run from a reached left vertex to an unreached right vertex, contradicting reachability. Each matched pair lies entirely inside or outside $Z$, so exactly one of its endpoints is selected. Unmatched left vertices are reached and unmatched right vertices are unreached; neither contributes to the cover. Its size equals the matching size.

## 3. Flow meets a cut

For a cut $S$ containing the source and excluding the sink, net outgoing flow equals the value. It cannot exceed the sum of outgoing capacities. The residual network allows an unused forward capacity and a reverse move for each unit of existing flow. When no residual source–sink path remains, take $S$ to be the reachable vertices. Every original edge leaving $S$ is saturated and every original edge entering $S$ carries zero flow. The cut bound equals the achieved flow. For integer capacities augmenting by an integer bottleneck reaches an integral optimum after finitely many improvements.

To recover a bipartite matching add unit edges from the source to each left vertex, from left to right along allowed pairs, and from each right vertex to the sink. Integrality lets an occupied middle edge represent a single assignment.

## 4. Preference changes the objective

A free proposer approaches the highest-ranked receiver it has not tried. A receiver keeps the best proposal so far and rejects the other. Each pair receives at most one proposal, so the algorithm terminates. With equal sizes and complete lists, an unmatched proposer at termination would have tried all receivers, who would then all be holding proposals, a contradiction. To prove stability, suppose a proposer prefers some receiver to its final partner. It tried that receiver earlier and was rejected, immediately or later. The receiver's held partner only improves thereafter, so it prefers the final partner and the pair cannot block.

## Worked experiment

Run **sims/assignment.py**. It enumerates partial assignments including the choice to leave a student unmatched, then separately enumerates vertex covers and all Hall deficits. With the original lists the maximum assignment size is two, the minimum cover size is two, and the maximum deficit is one. Adding B–y changes the three numbers to three, three and zero. More than one matching can attain the maximum.

## Faded example

Start with B–x and C–y in the repaired graph, leaving A unmatched. Begin at A, traverse A–x, follow x's current partner to B, and complete the alternating path to an unassigned slot. The last two edges are B–y, y–C followed by C–z. Flip all five edges: the resulting assignment is A–x, B–y, C–z.

## Quick check

Can a matching be maximal but still have an augmenting path? Yes. Maximal means no single edge can be added immediately. The path above rearranges two existing assignments to gain one.

## Pitfalls and connections

A stable assignment asks whether a pair would prefer each other to their current partners. A matching of maximum size asks how many edges can coexist. The reduction to <Ref to="computing/algorithms/network-flow">network flow</Ref> solves the size problem. Stability requires preferences as additional data.
