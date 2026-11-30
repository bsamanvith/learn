# Practice

### 1. 🟢 Trace

Insert pear at {1,5} and plum at {3,5}. Will a missing word hashed to {1,3} pass?

<details><summary>Solution</summary><p>Yes. Different inserted words supplied the two ones.</p></details>

### 2. 🟢 Predict

With three of eight bits set, what fraction of independent two-probe queries pass?

<details><summary>Solution</summary><p>Each probe lands on a set bit with probability 3/8. Both do so with probability 9/64.</p></details>

### 3. 🟡 Derive

What changes if the two probes are sampled without replacement?

<details><summary>Solution</summary><p>The second probe sees two ones among seven remaining positions after a hit. The rate becomes (3/8)(2/7) = 3/28.</p></details>

### 4. 🟡 Construct

Construct colliding counts in all three rows for an item occurring four times.

<details><summary>Solution</summary><p>Collisions contributing 5, 2 and 4 yield queried buckets 9, 6 and 8. The estimate exceeds the truth by 2.</p></details>

### 5. 🟣 Prove

Prove that merging compatible Bloom filters with bitwise OR represents the union.

<details><summary>Solution</summary><p>A union bit is set iff some item from either set hashes there. That is exactly the OR of the two corresponding bits.</p></details>

### 6. 💻 Experiment

Enumerate all ordered pairs of query positions in the eight-bit example. Compare the result with the probability calculation.

<details><summary>Solution</summary><p>There are 64 ordered pairs. The nine pairs from {1,3,5} squared pass. The simulation counts these explicitly.</p></details>

### 7. 🔴 Extend

How many registers cut asymptotic HLL standard error in half?

<details><summary>Solution</summary><p>Four times as many because the error varies inversely with the square root of the register count.</p></details>

### 8. 🔁 Connect

At resemblance 1/2, find the candidate probability for two bands of two rows.

<details><summary>Solution</summary><p>Each band matches with probability 1/4. At least one matches with probability 1 − (3/4)² = 7/16.</p></details>
