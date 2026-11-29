# Hash tables

The tour built a table that finds any key in expected constant time, and claimed three things: a
random hash function from a universal family makes collisions rare for *every* input, chaining then
costs $1 + \alpha$ per search, and open addressing costs grow like $1/(1-\alpha)$ or worse. This text
proves all three, explains resizing, and looks at what real implementations do.

Notation: $U$ is the universe of possible keys, $S \subseteq U$ the $n$ keys stored, $m$ the number
of slots, and $\alpha = n/m$ the **load factor**.

## 1. Hook: why not just use the key as the index?

If keys are integers below a million, an array of a million slots answers "is $k$ present?" in one
step: a **direct-address table**. But keys are usually strings, tuples or 64-bit ids, and the
universe of possible keys is astronomically larger than the number you actually store. A hash table
keeps the one-step idea and shrinks the array to $m \approx n$ slots by computing the index,
$h(k)$. The price is collisions: by the birthday computation in the tour, with $m = 1000$ slots a
collision is more likely than not after only 38 random keys.

## 2. Intuition: balls into bins

Hashing $n$ keys into $m$ slots with a random-looking function is throwing $n$ balls into $m$ bins.
On average each bin gets $\alpha$ balls, so a lookup that searches one bin does about $\alpha$ work.
Two things can break this:

- **The hash isn't random-looking for your keys.** $h(k) = k \bmod 1024$ on memory addresses (all
  multiples of 8) uses only 128 of the 1024 bins. A fixed function always has bad inputs, so we
  choose the function at random instead.
- **Open addressing couples the bins.** A ball that finds its bin full spills into a neighbour, and
  full regions attract more balls. Costs then depend on cluster sizes, not just on $\alpha$.

The picture's limit: "about $\alpha$ per bin" is an *average*. The fullest bin holds about
$\ln n/\ln\ln n$ balls when $n = m$, much more than 1, which matters for worst-case latency (§7).

## 3. Definition

A **hash function** is $h: U \to \{0, \dots, m - 1\}$. A **family** $\mathcal H$ of hash functions is
**universal** if for all distinct $x, y \in U$,

$$
\Pr_{h\in\mathcal H}[h(x) = h(y)] \le \frac1m .
$$

**Chaining**: slot $j$ holds a linked list (or small array) of the keys with $h(k) = j$. Insert adds
to slot $h(k)$'s list; search and delete scan it.

**Open addressing**: a **probe sequence** $h(k, 0), h(k, 1), \dots, h(k, m-1)$, a permutation of
the slots for each key. Insert puts $k$ in the first empty slot of its sequence; search follows the
sequence until it finds $k$ or an empty slot. Common choices: **linear probing**
$h(k, i) = (h(k) + i) \bmod m$; **double hashing** $h(k, i) = (h_1(k) + i\,h_2(k)) \bmod m$. Delete
must leave a **tombstone** (a "deleted" marker that searches skip over but inserts may reuse), or
searches for keys further along the sequence would stop early.

**Uniform hashing** is an idealised assumption for open addressing: each key's probe sequence is a
uniformly random permutation of the slots, independent of the others.

## 4. Worked examples

### (a) A universal hash by hand

Take $p = 17$, $m = 6$, $a = 3$, $b = 4$: $h(k) = ((3k + 4) \bmod 17) \bmod 6$. Keys 5 and 11:
$3\cdot5 + 4 = 19 \equiv 2$, so $h(5) = 2$; $3\cdot11 + 4 = 37 \equiv 3$, so $h(11) = 3$. No
collision for this $(a, b)$. Over all $16\cdot17 = 272$ choices of $(a, b)$, the simulation counts
how many make 5 and 11 collide: 32, a probability of $0.118 \le 1/6 \approx 0.167$, as Theorem 1 promises.

### (b) Costs at three load factors

| | $\alpha = 0.5$ | $0.75$ | $0.9$ |
|---|---|---|---|
| chaining, successful ($1 + \alpha/2$) | 1.25 | 1.375 | 1.45 |
| chaining, unsuccessful ($\alpha$ keys scanned) | 0.5 | 0.75 | 0.9 |
| uniform probing, unsuccessful ($1/(1-\alpha)$) | 2 | 4 | 10 |
| uniform probing, successful ($\frac1\alpha\ln\frac1{1-\alpha}$) | 1.39 | 1.85 | 2.56 |
| linear probing, unsuccessful ($\frac12(1 + \frac1{(1-\alpha)^2})$) | 2.5 | 8.5 | 50.5 |
| linear probing, successful ($\frac12(1 + \frac1{1-\alpha})$) | 1.5 | 2.5 | 5.5 |

The simulation measures each entry with random keys in a table of $2^{16}$ slots. The linear-probing
columns fluctuate the most from table to table, by several per cent at $\alpha = 0.9$, because one long cluster dominates. This is why
open-addressing tables keep $\alpha$ below about $0.7$, and chaining tables tolerate $\alpha$
around 1.

### (c) Linear probing, step by step

$m = 10$, $h(k) = k \bmod 10$. Insert 23, 43, 13, 27: 23 goes to slot 3; 43 finds 3 full and goes to 4;
13 probes 3, 4, then lands in 5; 27 goes to 7. Searching for 33 probes 3, 4, 5 (all full, none is 33)
and stops at the empty slot 6: four probes for an unsuccessful search, because the cluster 3–5
blocked it. Deleting 43 by emptying slot 4 would make a later search for 13 stop at slot 4 and wrongly report
"absent": that's why deletes leave tombstones.

## 5. Faded example

Show that with chaining and a universal family, the expected number of keys in the slot of a key $x \notin S$ is at most $\alpha$.

1. Let $X_y = 1$ if $h(y) = h(x)$, for each $y \in S$. The slot's size is $\underline{\quad}$.
2. Each $\mathbb E[X_y] = \Pr[h(y) = h(x)] \le \underline{\quad}$, since $y \ne x$.
3. By linearity, the expected size is $\le \underline{\quad}$.

<details><summary>Answers</summary>

1. $\sum_{y\in S}X_y$. 2. $1/m$, by universality. 3. $n/m = \alpha$. Nothing about the keys was assumed: the expectation is over the choice of $h$ only.

</details>

## 6. Quick checks

1. Why can't any single fixed hash function be good for every set of keys?
2. Is $h(k) = k \bmod m$ with $m$ prime a universal family?
3. Why does linear probing's cost grow faster than uniform probing's as $\alpha \to 1$?
4. What goes wrong if you delete from an open-addressing table by emptying the slot?

<details><summary>Answers</summary>

1. If $|U| > m(n-1)$, pigeonhole puts some $n$ keys in one slot; those keys make every operation $\Theta(n)$.
2. It's a single function, not a family; there's no randomness, so no probability to bound. Keys $k$ and $k + m$ always collide.
3. Clusters: a run of full slots catches every key hashing anywhere into it and grows by one, so long runs grow faster (primary clustering).
4. Searches for keys that were inserted further along the probe sequence stop at the hole and report them missing.

</details>

## 7. Theory

### Universal hashing

**Theorem 1 (Carter–Wegman).** Let $p$ be a prime with $p > $ every key, and $m \le p$. The family
$\mathcal H = \{h_{a,b}(k) = ((ak + b) \bmod p) \bmod m : 1 \le a < p,\ 0 \le b < p\}$ is universal.

*Proof.* Fix distinct keys $x, y \in \{0, \dots, p - 1\}$. Let $r = (ax + b) \bmod p$ and
$s = (ay + b) \bmod p$. Then $r - s \equiv a(x - y) \pmod p$, and since $p$ is prime and $a \ne 0$,
$x \ne y$, we get $r \ne s$. Moreover the map $(a, b) \mapsto (r, s)$ is a bijection from
$\{1..p-1\}\times\{0..p-1\}$ onto the pairs $(r, s)$ with $r \ne s$: given $(r, s)$, solve
$a \equiv (r - s)(x - y)^{-1}$ and $b \equiv r - ax \pmod p$, which is possible because
$\mathbb Z_p$ is a field. So when $(a, b)$ is uniform, $(r, s)$ is uniform over the $p(p-1)$ pairs
with $r \ne s$.

The keys collide iff $r \equiv s \pmod m$. For a fixed $r$, the number of $s \ne r$ in
$\{0, \dots, p-1\}$ with $s \equiv r \pmod m$ is at most $\lceil p/m\rceil - 1 \le (p - 1)/m$.
So $\Pr[h(x) = h(y)] \le \frac{(p-1)/m}{p-1} = \frac1m$. $\blacksquare$

For strings or tuples, hash each piece and combine with a polynomial in a random base modulo $p$;
two distinct strings of length $L$ then collide with probability at most $L/p$, because their
difference is a non-zero polynomial of degree at most $L$ with at most $L$ roots.

### Chaining

**Theorem 2.** With chaining and $h$ drawn from a universal family, for any fixed set $S$ of $n$
keys: an unsuccessful search for $x \notin S$ scans at most $\alpha$ keys in expectation, and a
successful search for a uniformly random $x \in S$ scans at most $1 + \alpha/2$ keys in
expectation (if new keys are added to the end of their chain).

*Proof.* Unsuccessful: the faded example. Successful: label the keys $x_1, \dots, x_n$ in insertion
order. Searching for $x_i$ scans $x_i$ itself plus the keys inserted *before* it into the same
slot (they're earlier in the chain): $1 + \sum_{j<i}X_{ij}$ with $\mathbb E[X_{ij}] \le 1/m$. Averaging
over $i$:

$$
\frac1n\sum_{i=1}^n\Big(1 + \sum_{j<i}\frac1m\Big) = 1 + \frac1{nm}\binom n2 = 1 + \frac{n - 1}{2m} < 1 + \frac\alpha2. \qquad\blacksquare
$$

Insertion is $O(1)$ (prepend; or append after a search for duplicates), and deletion costs a search.

**Maximum load.** Averages hide the worst slot. For truly random hashing with $n = m$, the
largest chain has length $(1 + o(1))\ln n/\ln\ln n$ with high probability; the $o(1)$ shrinks slowly, and at
$n = 10^5$ the simulation's longest chain is about 8. Placing each key in the
*less* loaded of two random slots (the **power of two choices**) cuts this to
$\ln\ln n/\ln 2 + O(1)$, an exponential improvement (Azar, Broder, Karlin and Upfal, 1994). Cuckoo
hashing builds on the same idea to get *worst-case* $O(1)$ lookups.

### Open addressing under uniform hashing

**Theorem 3.** Under uniform hashing with $\alpha = n/m < 1$, an unsuccessful search makes at most
$1/(1 - \alpha)$ probes in expectation, and a successful search for a random stored key at most
$\frac1\alpha\ln\frac1{1-\alpha}$.

*Proof.* Unsuccessful: the probe sequence is a uniform random permutation. The first probe hits a
full slot with probability $n/m$. Given that the first $i - 1$ probes all hit full slots, the $i$-th
probe is uniform over the $m - i + 1$ unprobed slots, of which $n - i + 1$ are full, so it hits a full
slot with probability $\frac{n - i + 1}{m - i + 1} \le \frac nm = \alpha$. Hence
$\Pr[\text{more than } i \text{ probes}] \le \alpha^i$ and

$$
\mathbb E[\text{probes}] = \sum_{i\ge0}\Pr[\text{more than } i] \le \sum_{i\ge0}\alpha^i = \frac1{1-\alpha}.
$$

Successful: searching for the key that was the $(i+1)$-th inserted repeats the unsuccessful search
made when it was inserted, at load $i/m$, so it costs at most $1/(1 - i/m) = m/(m - i)$. Averaging over
$i = 0, \dots, n - 1$:

$$
\frac1n\sum_{i<n}\frac{m}{m - i} = \frac mn\sum_{k = m-n+1}^{m}\frac1k \le \frac1\alpha\int_{m-n}^m\frac{dx}{x} = \frac1\alpha\ln\frac{m}{m-n} = \frac1\alpha\ln\frac1{1-\alpha}. \qquad\blacksquare
$$

### Going deeper: linear probing

Uniform hashing is an idealisation; linear probing is what fast tables actually use, because its
probes walk consecutive memory (see <a href="/computing/data-structures/arrays-and-lists/">locality</a>).
Knuth (1963) proved that with truly random $h(k)$, the expected probes are
$\frac12\big(1 + \frac1{1-\alpha}\big)$ for a successful search and $\frac12\big(1 + \frac1{(1-\alpha)^2}\big)$
for an unsuccessful one. The squared term is primary clustering: a run of $\ell$ full slots is hit
by a fraction $\ell/m$ of new keys and grows, so long runs grow faster than short ones.

How much randomness does the hash need? Pagh, Pagh and Ružić (2007) showed that **5-wise
independent** hashing (any 5 keys hash independently and uniformly) gives expected $O(1)$ for linear
probing, while some 2-wise independent families, such as $ak + b$ (Theorem 1's family), can give
$\Theta(\log n)$. Simple tabulation hashing, which XORs random table entries indexed by the key's bytes,
is only 3-wise independent but provably enough (Pătraşcu and Thorup, 2011).

### Resizing

**Theorem 4.** If the table doubles $m$ and rehashes all keys whenever an insert would make
$\alpha > \alpha_{\max}$, then any sequence of $n$ inserts into an empty table costs $O(n)$ expected
time in total.

*Proof.* Rehashing at size $s$ costs $O(s)$ expected (each reinsert is $O(1)$ expected at load at
most $\alpha_{\max}$). The rehashes happen at sizes forming a geometric sequence with ratio 2 ending
below $n$, so they total $O(n)$, by the same sum as for <Ref to="computing/data-structures/arrays-and-lists">dynamic arrays</Ref>.
Each insert between rehashes is $O(1)$ expected. $\blacksquare$

Shrinking works as for dynamic tables (halve below $\alpha_{\max}/4$). Systems that can't afford a
$\Theta(n)$ pause (Redis, for one) rehash **incrementally**, moving a few buckets on every
operation while two tables coexist.

## 8. Pitfalls

- **Weak hashes on structured keys.** $k \bmod 2^p$ looks only at the low bits. Addresses, timestamps and ids often share low bits. Mix the bits (multiply by a large odd constant, take the high bits) or use a well-tested hash.
- **Mutable keys.** If a key changes after insertion, its hash changes and it can't be found. Python refuses lists as dict keys for this reason.
- **`__eq__` without a matching `__hash__`.** Equal objects must have equal hashes, or a set will hold "duplicates".
- **Deleting in open addressing without tombstones**, or never cleaning tombstones up, which silently raises the effective load.
- **Assuming order.** Hash tables have no meaningful order (Python dicts remember insertion order as an extra feature, not because of hashing). For range queries and "next larger key", use a search tree.
- **Adversarial inputs.** A fixed, public hash lets an attacker choose colliding keys. Randomise the hash per process (SipHash with a random key is the usual choice).

## 9. Simulation

[`sims/hashing.py`](/computing/data-structures/hash-tables/sims/hashing/) enumerates the Carter–Wegman
family for $p = 17$, $m = 6$ and checks $\Pr[\text{collision}] \le 1/m$ for every pair of keys;
reproduces §4(a)'s count of 32; measures every entry of the table in §4(b) with random keys in
$2^{16}$ slots; replays the linear-probing example of §4(c); shows the $k \bmod 1024$ hash on
aligned keys using one slot in eight; and measures the maximum chain length with one and with two
choices.

## 12. Connections

- **← <Ref to="computing/data-structures/arrays-and-lists">arrays</Ref>:** a table is an array of slots, resized by doubling.
- **← <Ref to="math/probability/random-variables#linearity">linearity of expectation</Ref>:** every bound in §7 is a sum of indicators.
- **→ <a href="/computing/data-structures/probabilistic-data-structures/">probabilistic data structures</a>:** Bloom filters and count-min sketches use several hash functions and store bits or counters, not keys.
- **→ <a href="/computing/algorithms/string-algorithms/">string algorithms</a>:** Rabin–Karp finds patterns with a rolling polynomial hash.
- **→ <a href="/computing/security/hashes-and-signatures/">cryptographic hashes</a>:** functions where even finding *any* collision is infeasible, a much stronger property.
- **→ <Ref to="computing/data-science/feature-engineering#encoding-categories">the hashing trick</Ref>:** hashing categorical features into a fixed number of columns.

## Further reading

- Cormen, Leiserson, Rivest and Stein, *Introduction to Algorithms*, ch. 11: universal hashing and the open-addressing analysis, with proofs.
- Sedgewick and Wayne, *Algorithms*, §3.4: chaining and linear probing implemented, with practical hash codes.
- Mitzenmacher and Upfal, *Probability and Computing*, ch. 5, 15 and 17 (2nd ed.): balls into bins, maximum load, and two choices.
- Thorup, "High speed hashing for integers and strings" (2015 lecture notes): what to implement in practice, with proofs.
