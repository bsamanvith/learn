# Streaming and sublinear algorithms

Which station served the most riders today? A one-pass summary can identify every station above a traffic threshold using only a handful of counters.

## What the input interface permits

A transit gate emits one station label per rider. An exact histogram keeps a key for every station seen. If labels are drawn from a huge universe, memory can run out before the stream ends. Fix a memory budget and say which queries the summary must answer. Membership, frequency of a named station and finding an unnamed frequent station are different contracts.

Here each update adds one occurrence. Deletions or a sliding time window change which invariants hold. Count counters in bits when comparing asymptotic space: a counter up to $N$ takes order $\log N$ bits, in addition to any stored key.

## A fair draw without a length

Keep the first rider. At arrival $t$, draw a uniform integer from 1 to $t$ and replace the stored rider if it is 1. After three riders, the third wins with probability 1/3. The first two each had probability 1/2 and survive with probability 2/3.

Inductively, any old position with probability $1/(t-1)$ survives with probability $(t-1)/t$, leaving probability $1/t$. The new position gets exactly the same probability. For a size-$k$ sample fill $k$ slots, then draw a uniform slot index from 1 to $t$ and replace only when the index is at most $k$. Repeated labels occur in proportion to their multiplicity.

## Cancel distinct labels in groups

On a tracked label, increment its count. Give a new label a free counter if available. Otherwise decrement all $k$ counters, remove zeros, and discard the new arrival. Each such cancellation removes one copy of $k+1$ distinct labels from the represented multiset. There can be at most $\lfloor N/(k+1)\rfloor$ cancellations. A particular key loses at most one copy each time.

With two counters, reading A B C empties the table. Reading A A B next leaves A with two and B with one. The true count of A is three. Every label above two must be present at the end of this six-arrival stream. A second pass over candidates gives exact counts. Count–min answers the different question of a supplied key’s frequency with an upper estimate. Its table alone provides no list of candidate labels.

## Querying a small fraction of an input

Suppose a stored array should consist entirely of zeros. Query uniform independent indices and reject on the first nonzero. If at least an $\varepsilon$ fraction must change to make the array valid, the chance of missing every witness in $s$ probes is at most $(1-\varepsilon)^s$. For 10% corruption, 29 probes miss with probability below 5%. A single bad entry in a huge array can be arbitrarily hard to find.

This tester uses random access. A stream can instead sample positions while they pass, but it still consumes the stream. Sublinear query count and sublinear working storage measure different resources.

## Try it by hand

With one reservoir slot after three arrivals, what chance does the second position have?

<details><summary>Check your reasoning</summary><p>It enters at time two with probability 1/2 and survives time three with probability 2/3, giving 1/3.</p></details>

## Simulation

The simulation checks all 729 six-arrival streams on three labels against exact counts. In the widget the exact histogram is an observer used to score the bounded-memory summaries.

## Connections

<Ref to="computing/data-structures/probabilistic-data-structures">Probabilistic data structures</Ref> explains the count–min estimate and its fixed-key failure probability.
