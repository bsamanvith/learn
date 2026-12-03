# Practice

### 1. 🟢 Trace

Trace two counters on A B C A A B. Which label is guaranteed to survive?

<details><summary>Solution</summary><p>A occurs three times, strictly above 6/3. The first triple cancels. The final table is A:2 and B:1.</p></details>

### 2. 🟢 Predict

With one reservoir slot after three arrivals, what chance does the second position have?

<details><summary>Solution</summary><p>It enters at time two with probability 1/2 and survives time three with probability 2/3, giving 1/3.</p></details>

### 3. 🟡 Derive

For k slots compute the chance an earlier position remains after arrival t, given it was stored.

<details><summary>Solution</summary><p>Its particular slot is selected with probability 1/t. The survival probability is (t−1)/t.</p></details>

### 4. 🟡 Construct

Give a stream where a key at exactly the Misra–Gries threshold disappears.

<details><summary>Solution</summary><p>With two counters, A B C makes each frequency exactly 1 = N/3. All three disappear.</p></details>

### 5. 🟣 Prove

Explain why a surviving count plus the number of cancellations bounds its true frequency.

<details><summary>Solution</summary><p>Each cancellation deletes at most one copy of any given key. Every other operation accounts exactly for that key.</p></details>

### 6. 💻 Experiment

Enumerate all streams of length six over three labels. Verify the two-counter error interval for every label.

<details><summary>Solution</summary><p>Run the simulation. It compares 729 tables to exact histograms and tests both ends of the interval.</p></details>

### 7. 🔴 Extend

Find the smallest sample count for a 5% miss bound when at least 10% of cells are corrupt.

<details><summary>Solution</summary><p>Solve 0.9 to the power s ≤ 0.05. Taking logs gives 28.43, so 29 queries suffice.</p></details>

### 8. 🔁 Connect

How can a second pass remove false candidates?

<details><summary>Solution</summary><p>Reset the surviving keys’ counts and increment only exact matches during the replay. Keep those above the threshold.</p></details>
