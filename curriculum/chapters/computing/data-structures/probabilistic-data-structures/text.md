# Sketches: Bloom filters, count–min and HyperLogLog

Can a library rule out a missing title with a few bits per book? A Bloom filter remembers the places each title touched.

## A shared bit can remember two words

Number eight cells from 0 to 7. Let *pear* touch 1 and 5, and *plum* touch 3 and 5. The set bits are now 1, 3 and 5. A query touching 1 and 3 passes even though neither insertion touched that pair. A query touching 3 and 7 fails immediately. In an insert-only filter, a bit once set stays set, so every inserted word still passes.

For $m$ bits, $k$ independent uniform probes and $n$ distinct inserts, a particular bit stays zero with probability $(1-1/m)^{kn}$. If the current array has $s$ ones, a fresh independent query passes with probability $(s/m)^k$. Substituting the typical occupied fraction gives the familiar approximation

$$
p \approx (1-e^{-kn/m})^k.
$$

Extra hashes help until their extra writes fill too many bits. At fixed bits per item the continuous optimum is $k=(m/n)\log 2$.

## Counting with collisions

Create independent rows of counters. Increment one hashed bucket per row for each arrival. For an insert-only stream each queried bucket contains the true frequency plus nonnegative collision noise. If the queried buckets hold 9, 6 and 8, report 6. Collisions can affect every row.

For total mass $N$, width $w$ and a fixed key, expected noise per row is at most $N/w$ under pairwise-independent uniform hashing. Markov’s inequality bounds the chance of noise above $eN/w$ by $1/e$. All $d$ independent rows must be bad for their minimum to be bad, so this probability falls to at most $e^{-d}$.

## Counting distinct arrivals

Use a prefix of a uniform hash to select one of $m$ registers. In the remaining bits, record one plus the number of leading zeros. Seeing rank at least $r$ has probability $2^{-(r-1)}$. A large maximum therefore carries evidence of many distinct inputs. Repeating the same item revisits the same register and rank.

The raw estimator is a calibrated harmonic aggregate, $\alpha_m m^2/\sum_j 2^{-R_j}$. One unusually large rank contributes little to the denominator. Its asymptotic relative standard error is roughly $1.04/\sqrt m$ under ideal hashing. Small cardinalities need correction. Compatible sketches of overlapping sets merge by registerwise maximum, exactly reproducing the registers of their union.

## Turning resemblance into collisions

For two nonempty sets the minimum element of their union under a uniform permutation is uniform over that union. Their minima agree exactly when that element lies in their intersection. For {red, blue} and {blue, gold}, one of three possible first elements is shared.

Several independent minima estimate resemblance by their fraction of agreements. To retrieve candidates cheaply, split the signature into $b$ bands of $r$ minima. A pair of resemblance $J$ qualifies when all entries in at least one band agree, with probability $1-(1-J^r)^b$. Verify candidate pairs against the original sets. Different similarities need different locality-sensitive hash families.

## Try it by hand

With three of eight bits set, what fraction of independent two-probe queries pass?

<details><summary>Check your reasoning</summary><p>Each probe lands on a set bit with probability 3/8. Both do so with probability 9/64.</p></details>

## Simulation

Run the Python simulation in Playground. It enumerates all 64 ordered probe pairs, including repeated positions, and all six orderings of the three colours.

## Connections

The bucket model comes from <Ref to="computing/data-structures/hash-tables">hash tables</Ref>. Independent repetitions sharpen a bound as in <Ref to="math/probability/concentration">concentration inequalities</Ref>. Candidate generation also appears in <Ref to="computing/databases/vector-databases">vector databases</Ref>, where the hash family must fit the similarity measure.
