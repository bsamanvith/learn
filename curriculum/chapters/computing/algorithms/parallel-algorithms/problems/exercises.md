# Practice

### 1. 🟢 Trace

Add eight numbers with pairwise rounds. How many additions can run in the first round, and how many rounds follow?

<details><summary>Solution</summary><p>Four first-round additions, then two additions in round two and one in round three.</p></details>

### 2. 🟢 Predict

Compute inclusive and exclusive prefix sums of [3,1,7,0].

<details><summary>Solution</summary><p>Inclusive gives [3,4,11,11]. Exclusive gives [0,3,4,11].</p></details>

### 3. 🟡 Derive

How many additions does a 16-item Hillis–Steele scan perform?

<details><summary>Solution</summary><p>The four rounds cost 15 + 14 + 12 + 8 = 49 additions. The tree scan uses 2 × 15 = 30.</p></details>

### 4. 🟡 Construct

A length-three input needs a power-of-two tree. How would you pad a sum and a product?

<details><summary>Solution</summary><p>Append 0 for a sum or 1 for a product. Drop outputs corresponding to padding.</p></details>

### 5. 🟣 Prove

Prove the down-sweep produces the exclusive prefix at each leaf.

<details><summary>Solution</summary><p>At the root the incoming prefix covers the empty left segment. The left child inherits exactly that segment. The right child also needs the entirety of its left sibling, appended in order. Induction gives the property at every leaf.</p></details>

### 6. 💻 Experiment

Verify two scan algorithms on lengths 1, 2, 4, 8 and 16, including negative entries.

<details><summary>Solution</summary><p>The simulation compares each entry against a sequential prefix sum and counts the additions used by both parallel schedules.</p></details>

### 7. 🔴 Extend

Derive the associative operator for a recurrence x ← ax + b.

<details><summary>Solution</summary><p>Applying (a,b) then (c,d) gives (ca,cb+d). Function composition is associative, so an ordered scan of these pairs gives all prefix maps.</p></details>

### 8. 🔁 Connect

Can the work–span bounds predict exact GPU time?

<details><summary>Solution</summary><p>No. They assume ideal unit-cost operations. Memory bandwidth, synchronisation and occupancy affect actual timings.</p></details>
