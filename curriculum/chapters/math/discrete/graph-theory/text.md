# Graph theory

Draw a square of walking paths. A groundskeeper wants to inspect every path once and return home. A designer asks for the smallest connected collection of paths. One needs a closed trail and the other a tree. We work with finite simple undirected graphs unless an embedding is specified.

## 1. Traversing every edge

A walk follows adjacent vertices. Requiring distinct edges gives a trail, and requiring distinct vertices gives a path. In an Euler circuit every edge is used once. At each vertex arrivals and departures pair the incident edges, proving necessity. For sufficiency, follow unused edges until stuck. At any vertex other than the starting point an unpaired entry leaves an unused exit, so the trail closes. If edges remain, connectedness gives a vertex of the trail incident to unused edges. Start a new closed trail there and splice it in. Finiteness guarantees termination.

Menger's vertex theorem gives another measure of connectivity. For two nonadjacent vertices $s,t$, the maximum number of internally vertex-disjoint $s$–$t$ paths equals the minimum size of a vertex set disjoint from the terminals that separates them. Every separator must meet every such path. The reverse inequality guarantees a matching family of paths.

## 2. Trees and labelled encodings

A tree is connected and acyclic. Two distinct simple paths between the same endpoints would diverge and rejoin, forming a cycle. Conversely, a cycle supplies two paths around it. To count edges, take a longest simple path in a nontrivial tree. Its endpoint has no neighbour outside the path and no shortcut to an earlier vertex, so it is a leaf. Remove it and use <Ref to="math/proof/induction">induction</Ref> from the one-vertex tree to obtain $n-1$ edges.

Prüfer's encoding repeatedly removes the least-labelled leaf and writes its neighbour, stopping when two vertices remain. To decode, attach the smallest remaining label absent from the remaining sequence to the first sequence entry, discard the leaf and consume the entry. Finally join the last pair. Each step recovers exactly the removed leaf, so the bijection with length-$n-2$ sequences yields Cayley's formula.

## 3. Colouring adjacent vertices

A proper colouring assigns different colours to adjacent vertices. Its least palette size is the chromatic number $\chi(G)$. In any vertex order, a vertex has at most $\Delta$ already-coloured neighbours, so greedy colouring always has a spare colour among $\Delta+1$. A clique gives a lower bound because all its colours must differ. Brooks' theorem sharpens the upper bound for connected graphs except complete graphs and odd cycles. The four-colour theorem gives $\chi(G)\le4$ for every planar graph regardless of degree.

Two-colourability has a short structural criterion. In a connected graph, colour by parity of distance from a root. If an edge joins equal parities, its endpoints' search-tree paths and that edge give an odd cycle after removing the common prefix. An odd cycle itself cannot be two-coloured, since the last edge would join equal colours.

## 4. Faces of a plane drawing

A planar graph admits a drawing with edges meeting only at common endpoints. A plane graph includes such a drawing. A tree has one face and $E=V-1$. Delete one cycle edge from a connected plane graph: its two sides border distinct faces, which merge, leaving $V-E+F$ invariant. Induction down to a tree gives Euler's formula. For a simple connected plane graph with at least three vertices, face boundary lengths sum to $2E$ and each has length at least three, hence $E\le3V-6$.

A simple bipartite plane graph with at least three vertices instead has $E\le2V-4$. Thus $K_{3,3}$ with six vertices and nine edges is nonplanar. Kuratowski's theorem characterises planarity by the absence of a subgraph obtained from $K_5$ or $K_{3,3}$ by subdividing edges into paths. The numerical bounds alone cannot detect every obstruction.

## Worked experiment

Run **sims/edge_audit.py**. It enumerates all subsets of the six edges on four labelled vertices and tests reachability. Among connected graphs it finds 16 with three edges, 15 with four, six with five and one with six. Exactly the first 16 are trees. An independent enumeration of colour assignments to the complete graph gives 24 with four available colours and zero with three.

## Faded example

A connected plane graph has four vertices and five edges. Fill in $4-5+F=2$ to find three faces. Removing an edge on a cycle preserves connectedness. Predict the new face count before drawing it: the two incident faces merge and two faces remain.

## Quick check

A drawing of $K_4$ as a square with crossed diagonals has a crossing. Can it be planar? Put one vertex inside the triangle formed by the other three and join it to all corners.

## Pitfalls and connections

A path visits vertices without repetition. A trail can repeat vertices, and an Euler circuit requires each edge exactly once. <Ref to="computing/algorithms/graph-search">Graph search</Ref> builds a spanning tree by remembering the discovery edge for each new vertex. Losing that distinction would discard the extra edges that make cycles possible.
