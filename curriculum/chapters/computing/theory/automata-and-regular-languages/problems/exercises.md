# Practice

### 1. 🟢 Trace

Trace 101 in the suffix-01 machine.

<details><summary>Solution</summary><p>Start at {0}. Reading 1 leaves {0}, reading 0 gives {0,1}, and reading 1 gives {0,2}. Accept.</p></details>

### 2. 🟢 Predict

Which active set follows 010?

<details><summary>Solution</summary><p>The first two symbols reach {0,2}. The last 0 restarts the guess and yields {0,1}, so reject.</p></details>

### 3. 🟡 Derive

List the transitions of subset {0,1}.

<details><summary>Solution</summary><p>On 0, state 0 starts another guess and the old guess dies: {0,1}. On 1 the old guess finishes: {0,2}.</p></details>

### 4. 🟡 Construct

Construct a DFA for words with an even number of ones.

<details><summary>Solution</summary><p>Use even and odd states. Start and accept in even. A 1 toggles the state and a 0 leaves it unchanged.</p></details>

### 5. 🟣 Prove

Show that a complete DFA recognises the complement after its final states are flipped.

<details><summary>Solution</summary><p>Every word has one complete run, so flipping that final state’s acceptance reverses the result for every input.</p></details>

### 6. 💻 Experiment

Check the NFA against endswith for all binary words up to length eight.

<details><summary>Solution</summary><p>The simulation extends one set per character and tests the final membership of state 2. It compares all 511 inputs, including the empty word.</p></details>

### 7. 🔴 Extend

Why does complementing the final states of an NFA directly fail?

<details><summary>Solution</summary><p>A word can have both an accepting path and a rejecting path. Flipping states can leave it accepted. Determinise and complete the DFA first.</p></details>

### 8. 🔁 Connect

Prove that no finite automaton recognises arbitrarily balanced parentheses.

<details><summary>Solution</summary><p>Intersect with the regular language of opens followed by closes, using a product DFA. The resulting equal-block language contradicts the pumping argument.</p></details>
