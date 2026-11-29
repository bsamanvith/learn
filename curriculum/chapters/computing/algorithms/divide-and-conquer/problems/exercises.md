# Exercises DC: Divide and conquer and recurrences

🟢 warm-up · 🟡 core · 🔴 stretch · 🟣 proof · 🔁 callback · 💻 code. Solutions at the bottom.

---

### DC.1 🟢 Four recurrences
Solve: (a) $T(n) = 4T(n/2) + n^2$; (b) $T(n) = 2T(n/4) + \sqrt{n}$; (c) $T(n) = 3T(n/4) + n\log n$; (d) $T(n) = T(n - 1) + n$.

### DC.2 🟢 Karatsuba on two digits
Multiply $12 \times 34$ with Karatsuba's three products, showing each.

### DC.3 🟢 Inversions
Count the inversions of $3, 1, 4, 1, 5, 9, 2, 6$ by the merge-based method, and check by listing them.

### DC.4 🟡 Maximum subarray
Find the contiguous subarray of maximum sum by divide and conquer in $O(n\log n)$: the best subarray is in the left half, the right half, or crosses the middle. Apply it to $-2, 1, -3, 4, -1, 2, 1, -5, 4$. Then give Kadane's $O(n)$ algorithm.

### DC.5 🟡 Powers fast
Compute $x^n$ with $O(\log n)$ multiplications by squaring, and use it to compute the Fibonacci number $F_n$ via $\left(\begin{smallmatrix}1&1\\1&0\end{smallmatrix}\right)^n$. What recurrence does the cost satisfy?

### DC.6 🟡 Checking Strassen
Verify the top-left entry of Strassen's product, $P_5 + P_4 - P_2 + P_6 = AE + BG$, by expanding. Which entry uses $P_7$?

### DC.7 🟡 Quickselect
Randomised quickselect partitions around a uniformly random pivot and recurses on one side. Show its expected number of comparisons is $O(n)$, and give its worst case.

### DC.8 🟡 Minimum and maximum together
Finding the maximum of $n$ numbers needs $n - 1$ comparisons. Show that the minimum and maximum together need only about $3n/2$, by divide and conquer or by pairing.

### DC.9 🔴 Akra–Bazzi
Apply the Akra–Bazzi theorem to the median-of-medians recurrence $T(n) = T(n/5) + T(7n/10) + n$: find $p$ numerically and conclude $T(n) = \Theta(n)$. What changes with groups of 3?

### DC.10 🔴 Polynomials by FFT
Two polynomials of degree below $n$ are multiplied by evaluating both at the $2n$-th roots of unity, multiplying pointwise, and interpolating. Explain how the FFT does the evaluation in $O(n\log n)$, and why the even/odd split works at roots of unity specifically.

### DC.11 🟣 Floors don't matter
Prove by strong induction that $T(1) = 0$, $T(n) = T(\lfloor n/2\rfloor) + T(\lceil n/2\rceil) + n$ satisfies $T(n) \le n\lceil\log_2 n\rceil$ for all $n \ge 1$.

### DC.12 🟣 Counting inversions correctly
Prove that the number of inversions of a list equals the inversions within the left half, plus those within the right half, plus the number counted while merging (for each right-half element, the number of left-half elements remaining when it is output).

### DC.13 🔁 Quicksort's average
(Callback to sorting.) Show that randomised quicksort makes $C(n) = n - 1 + \frac{2}{n}\sum_{k=0}^{n-1}C(k)$ comparisons on average, and solve it to get $C(n) = 2(n+1)H_n - 4n \approx 1.39\,n\log_2 n$.

### DC.14 💻 Find the crossover
Implement Karatsuba on lists of decimal digits and the school method, and time both in Python for 16 to 4096 digits. Where is the crossover, and how does adding a base case (school method below a threshold) change the curve?

---

## Solutions

<details><summary>DC.1</summary>

(a) $\log_2 4 = 2$ and $f = n^2 = \Theta(n^2\log^0 n)$: case 2, $\Theta(n^2\log n)$. (b) $\log_4 2 = 1/2$, $f = \sqrt{n}$: case 2, $\Theta(\sqrt{n}\log n)$. (c) $\log_4 3 \approx 0.79$, $f = n\log n$ is polynomially larger, and $3f(n/4) = \tfrac{3}{4}n\log(n/4) \le \tfrac34 f(n)$: case 3, $\Theta(n\log n)$. (d) Not of master form: unrolling gives $n + (n - 1) + \dots + 1 = \Theta(n^2)$.
</details>

<details><summary>DC.2</summary>

$a = 1$, $b = 2$, $c = 3$, $d = 4$. $ac = 3$, $bd = 8$, $(a + b)(c + d) = 3 \cdot 7 = 21$, so $ad + bc = 21 - 3 - 8 = 10$. Product: $3 \cdot 100 + 10 \cdot 10 + 8 = 408$.
</details>

<details><summary>DC.3</summary>

Halves $3, 1, 4, 1$ and $5, 9, 2, 6$. Left: $3, 1$ has 1, $4, 1$ has 1, and merging $1, 3$ with $1, 4$ outputs the right half's 1 while 3 remains (1 more; ties go left first): 3. Right: $5, 9$ has 0, $2, 6$ has 0, and merging $5, 9$ with $2, 6$ outputs 2 before both (2) and 6 before 9 (1): 3. Top merge of $1, 1, 3, 4$ with $2, 5, 6, 9$: 2 is output while 3 and 4 remain (2), the rest come after: 2. Total $3 + 3 + 2 = 8$. Listing: $(3,1), (3,1), (3,2), (4,1), (4,2), (5,2), (9,2), (9,6)$.
</details>

<details><summary>DC.4</summary>

The best crossing subarray is the best suffix of the left half plus the best prefix of the right half, found in $O(n)$ by scanning outwards from the middle: $T(n) = 2T(n/2) + O(n) = O(n\log n)$. For the example the answer is 6, from $4, -1, 2, 1$, which crosses the middle. Kadane: keep the best sum ending at the current position, $e_i = \max(x_i, e_{i-1} + x_i)$, and the best seen so far: one pass, $O(n)$, a one-line DP.
</details>

<details><summary>DC.5</summary>

$x^n = (x^{n/2})^2$ for even $n$ and $x \cdot x^{n-1}$ for odd: $T(n) = T(n/2) + O(1) = O(\log n)$ multiplications. Since $\left(\begin{smallmatrix}1&1\\1&0\end{smallmatrix}\right)^n = \left(\begin{smallmatrix}F_{n+1}&F_n\\F_n&F_{n-1}\end{smallmatrix}\right)$ (induction), $F_n$ takes $O(\log n)$ $2 \times 2$ matrix products. The numbers have $\Theta(n)$ digits, so the true bit cost is dominated by the last few multiplications of big integers.
</details>

<details><summary>DC.6</summary>

$P_5 + P_4 - P_2 + P_6 = (AE + AH + DE + DH) + (DG - DE) - (AH + BH) + (BG + BH - DG - DH) = AE + BG$. $P_7$ appears only in the bottom-right entry: $P_1 + P_5 - P_3 - P_7 = CF + DH$.
</details>

<details><summary>DC.7</summary>

Call a pivot *good* if it lies in the middle half of the current array; then the recursion keeps at most $3/4$ of the elements. A random pivot is good with probability $1/2$, so on average two partitions happen per "phase" in which the size shrinks by $3/4$. Phase $j$ handles at most $(3/4)^jn$ elements, so the expected total is at most $\sum_j 2(3/4)^jn = 8n = O(n)$. Worst case: always picking the largest element gives $n + (n - 1) + \dots = \Theta(n^2)$.
</details>

<details><summary>DC.8</summary>

Pair up the elements and compare within each pair ($n/2$ comparisons); the maximum is among the larger ones and the minimum among the smaller ones, found with $n/2 - 1$ comparisons each: about $3n/2 - 2$ in total. The divide-and-conquer version, $T(n) = 2T(n/2) + 2$, $T(2) = 1$, solves to $3n/2 - 2$ for $n$ a power of 2.
</details>

<details><summary>DC.9</summary>

$p$ solves $(1/5)^p + (7/10)^p = 1$: $p \approx 0.840$. Then $\int_1^n u/u^{p+1}\,du = \int_1^n u^{-p}\,du = \Theta(n^{1-p})$, so $T(n) = \Theta(n^p(1 + n^{1-p})) = \Theta(n)$. With groups of 3 the recurrence is $T(n/3) + T(2n/3) + n$; now $p = 1$, the integral is $\int_1^n u^{-1}du = \ln n$, and $T(n) = \Theta(n\log n)$.
</details>

<details><summary>DC.10</summary>

Write $p(x) = p_{\text{even}}(x^2) + x\,p_{\text{odd}}(x^2)$, two polynomials of half the degree. At the $N$-th roots of unity $\omega^k$, the squares $\omega^{2k}$ are only the $N/2$-th roots of unity, each hit twice ($\omega^{k + N/2} = -\omega^k$). So evaluating $p$ at $N$ points takes two evaluations at $N/2$ points plus $O(N)$ combining: $T(N) = 2T(N/2) + O(N) = O(N\log N)$. At arbitrary points the squares don't collapse and the recursion doesn't shrink. Interpolation is the same transform with $\omega^{-1}$ and a factor $1/N$.
</details>

<details><summary>DC.11</summary>

$n = 1$: $0 \le 0$. For $n \ge 2$ let $L = \lceil\log_2 n\rceil$; both $\lfloor n/2\rfloor$ and $\lceil n/2\rceil$ are at most $2^{L-1}$, so their ceiling logs are at most $L - 1$. By the induction hypothesis $T(n) \le \lfloor n/2\rfloor(L - 1) + \lceil n/2\rceil(L - 1) + n = n(L - 1) + n = nL$.
</details>

<details><summary>DC.12</summary>

Each inversion $(i, j)$ has both positions in the left half, both in the right, or $i$ left and $j$ right; the three kinds are disjoint and exhaustive. Within-half inversions are counted by recursion (sorting a half doesn't change which pairs of *values* are inverted relative to the other half). A cross pair is an inversion iff $x_i > x_j$; when $x_j$ is output by the merge, the left-half elements still waiting are exactly those greater than $x_j$ (ties output left first), so counting them counts each cross inversion once.
</details>

<details><summary>DC.13</summary>

Partitioning costs $n - 1$ comparisons, and the pivot's rank is uniform, leaving subproblems of sizes $k$ and $n - 1 - k$; averaging and using symmetry gives the recurrence. Multiply by $n$ and subtract the same identity for $n - 1$: $nC(n) - (n - 1)C(n - 1) = 2(n - 1) + 2C(n - 1)$, so $C(n)/(n + 1) = C(n - 1)/n + 2(n - 1)/(n(n + 1))$. Summing the telescoped terms gives $C(n) = 2(n + 1)H_n - 4n$, and $2n\ln n = (2\ln 2)\,n\log_2 n \approx 1.39\,n\log_2 n$.
</details>

<details><summary>DC.14</summary>

In pure Python on digit lists, a typical result is a crossover of a few dozen to around a hundred digits, and with a base case of about 32 digits Karatsuba wins clearly by 1000 digits. Doubling the digits multiplies the school method's time by about 4 and Karatsuba's by about 3, the $2^{\log_2 3}$ the recurrence predicts. (Python's own `int` multiplication switches to Karatsuba at about 70 machine digits of 30 bits.)
</details>
