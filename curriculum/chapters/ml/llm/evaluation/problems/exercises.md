# Practice · How much does a benchmark score tell you?

### 1. 🟢 Perplexity

A model assigns 0.5 to one observed token and 0.125 to another. Find perplexity.

### 2. 🟡 Interval unit

Forty independent outcomes yield 20 successes. Estimate the binomial standard error.

### 3. 🟡 Cluster correction

Group the forty observations into ten equal, perfectly correlated groups with five wholly correct. Recompute SE.

### 4. 🟡 Matched trials

Six puzzles favour A only, two favour B only and twelve are tied. Find the gain and its SE.

### 5. 🟣 Count subsets

Derive pass@2 from two successes and three failures.

### 6. 🔴 All attempts fail

If $c=0$, does a zero pass@k estimate prove that the true probability is zero?

### 7. 🟡 Endpoints

Evaluate the finite-sample estimator when $k=1$ and when $k=n$.

### 8. 🟣 Arena offsets

Show why two disconnected comparison components cannot be ranked relative to each other from votes.

### 9. 🟡 Judge bias

Design a position test that also detects inconsistent pairs.

### 10. 🔴 Benchmark leak

A generator produces new names and dates in otherwise familiar stories. What further control tests reasoning?

### 11. 🟡 Weighting

One domain has 90 correct of 100 and another 1 of 10. Compare micro and macro accuracy.

### 12. 💻 Enumerate pass@k

Enumerate all two-element subsets of a binary five-attempt vector and compare with the closed formula.

## Solutions

<details><summary>1. 🟢 Perplexity</summary>

The geometric mean probability is one quarter, so its reciprocal is four.

</details>

<details><summary>2. 🟡 Interval unit</summary>

The plug-in SE is $\sqrt{0.5(1-0.5)/40}=0.0791$.

</details>

<details><summary>3. 🟡 Cluster correction</summary>

The ten means are five ones and five zeros. Their sample variance is $2.5/9$. Divide by ten and take the square root to obtain 0.1667.

</details>

<details><summary>4. 🟡 Matched trials</summary>

The difference vector has six ones, two minus ones and twelve zeros. Its mean is 0.2; its sample standard deviation over the square root of twenty gives about 0.1376.

</details>

<details><summary>5. 🟣 Count subsets</summary>

Among ten equally likely pairs three contain both failures. The complement equals 0.7.

</details>

<details><summary>6. 🔴 All attempts fail</summary>

No. Every observed subset failed, but finite samples can miss rare successes. Quantify uncertainty and report the attempt count.

</details>

<details><summary>7. 🟡 Endpoints</summary>

The first reduces to $c/n$. The second is one if any recorded attempt passed, and zero otherwise.

</details>

<details><summary>8. 🟣 Arena offsets</summary>

Add any constant to every rating in one component. All observed within-component score differences and likelihoods stay fixed.

</details>

<details><summary>9. 🟡 Judge bias</summary>

Judge both permutations with blinded names and the same rubric. Map outcomes back to model identity and report agreement separately from average win rate.

</details>

<details><summary>10. 🔴 Benchmark leak</summary>

Change a relation that alters the answer and verify the new problem independently. Hold out whole templates to limit transfer by memorised structure.

</details>

<details><summary>11. 🟡 Weighting</summary>

Micro accuracy is 91/110, about 0.827. Equal-domain macro accuracy is the mean of 0.9 and 0.1, or 0.5.

</details>

<details><summary>12. 💻 Enumerate pass@k</summary>

Count subsets containing a one and divide by the total number of subsets. The code checks the enumeration against the combination formula for every k from one to five.

</details>
