# Practice

### 1. 🟢 Trace

Using positions 6,5,3,1,0,4,2 for terminated banana, which suffixes start with ana?

<details><summary>Solution</summary><p>The suffixes at 3 and 1, corresponding to rows 2 and 3.</p></details>

### 2. 🟢 Predict

For a trie holding car, cart and cat, how many nodes including the root?

<details><summary>Solution</summary><p>Six nodes. Count one per distinct prefix, including the empty prefix at the root: root, c, ca, car, cart and cat.</p></details>

### 3. 🟡 Derive

Derive the LCP array for terminated banana.

<details><summary>Solution</summary><p>Compare consecutive suffixes. The marker shares nothing with a; a shares one letter with ana; ana shares three with anana. The entire array is 0,0,1,3,0,0,2.</p></details>

### 4. 🟡 Construct

Give a case where occurrences overlap and explain why the suffix array still returns both.

<details><summary>Solution</summary><p>ana appears at offsets 1 and 3. Different suffixes begin there, regardless of overlap.</p></details>

### 5. 🟣 Prove

Prove that a suffix-tree search can stop inside an edge.

<details><summary>Solution</summary><p>Every descendant leaf has the whole edge label on its root path. When the pattern ends partway along the matching edge, every descendant already shares it.</p></details>

### 6. 💻 Experiment

Compare the binary-search answer with a scan for every nonempty substring of banana and for nab.

<details><summary>Solution</summary><p>The simulation compares sorted offsets with all offsets that satisfy startswith. The extra absent query checks that the two boundaries can coincide.</p></details>

### 7. 🔴 Extend

Why can explicitly materialising all suffixes use quadratic space?

<details><summary>Solution</summary><p>Their lengths sum to n(n+1)/2 characters. The final index stores n offsets into one text.</p></details>

### 8. 🔁 Connect

A user wants suggestions beginning with ca. Which part of a dictionary trie needs visiting?

<details><summary>Solution</summary><p>Walk c then a and enumerate only the descendants of that node, including the node itself if marked terminal.</p></details>
