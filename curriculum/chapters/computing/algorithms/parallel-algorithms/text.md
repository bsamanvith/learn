# Parallel algorithms

Must every prefix wait for the prefix before it? Associativity lets a tree compute partial results at the same time.

## How much and how deep

Consider eight numbers at the leaves of a balanced addition tree. Its rounds use four, two and one additions. The work is seven additions and the span is three addition times, assuming independent additions can run simultaneously. A left-to-right loop also uses seven additions, with a chain of seven.

On $p$ ideal processors any schedule takes at least $\max(W/p,S)$ time. A greedy scheduler runs all ready work or keeps all processors busy. Fully occupied steps can consume at most $W/p$ time in total. In each other step the longest remaining path shortens because all ready tasks run. This gives Brent’s upper bound $T_p\le W/p+S$ for unit jobs, ignoring communication and scheduling overhead.

## From one total to every prefix

For input [3,1,7,0] a reduction computes pair totals 4 and 7, then 11. To compute exclusive prefixes, give the root the identity 0 as its incoming prefix. Pass a node’s prefix unchanged to its left child. Its right child gets that prefix combined with the left subtree’s total. The leaf prefixes are [0,3,4,11]. Adding each leaf’s own value gives the inclusive result [3,4,11,11].

For a power-of-two length $n$, each internal node does one addition upward and one downward. The work is $2(n-1)$ additions and the addition depth is $2\log_2 n$ rounds in the level schedule, apart from identity assignment. Hillis–Steele instead accumulates from distances 1, 2, 4 and so on, reading the previous round. It finishes in half as many rounds with $\Theta(n\log n)$ additions. Both need associativity. For ordered noncommuting operators, combine the left segment before the right.

## Sorting with parallel stages

A comparator sends the smaller key to one designated output and the larger to the other. Disjoint comparators form a parallel layer. A bitonic merge on a power-of-two sequence shaped as an increasing run followed by a decreasing run (up to cyclic rotation) compares elements half a length apart and recurses on the halves. It takes logarithmically many layers. Building progressively longer sorted blocks gives 1 + 2 + … + log₂ n stages, hence logarithmic-squared depth and order $n\log^2 n$ work.

Sample sort trades a fixed schedule for data-dependent partitions. Sort a sample, choose splitters, bucket the full input, compute bucket offsets by scan, then sort each bucket. If many equal keys all choose one bucket, parallelism collapses unless ties are distributed or handled separately.

## Visit one frontier at a time

On edges A–B, A–C, B–D, C–D, start from A. The first frontier yields B and C. Both offer D to the next frontier. An atomic claim on a visited flag, or a deduplication stage, admits D once. Advancing a whole frontier preserves shortest-hop distances by induction: new neighbours are reachable in one additional hop, and earlier levels have already claimed every closer vertex.

With efficient frontier management, scanning each reached adjacency list once costs linear graph work. The number of level barriers is controlled by the distance from the source to the farthest reached vertex. Per-level work, contention and imbalance determine elapsed time within those barriers.

## Try it by hand

Compute inclusive and exclusive prefix sums of [3,1,7,0].

<details><summary>Check your reasoning</summary><p>Inclusive gives [3,4,11,11]. Exclusive gives [0,3,4,11].</p></details>

## Simulation

Both algorithms in the simulation are executed one stage at a time. The reported counts measure additions independently of Python timing.

## Connections

The reduction tree uses <Ref to="computing/algorithms/divide-and-conquer">divide and conquer</Ref>. Shared-memory traffic changes the cost on <Ref to="computing/systems/gpus-and-memory">GPUs</Ref>. Composing affine updates by an ordered scan computes the recurrence in <Ref to="ml/arch/state-space-models">state space models</Ref>.
