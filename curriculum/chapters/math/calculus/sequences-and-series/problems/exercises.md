# Exercises: Sequences and series

🟢 warm-up · 🟡 core · 🔴 stretch · 🟣 proof · 🔁 callback · 💻 code. Solutions at the bottom.

---

### SS.1 🟢 Limits of sequences
Find the limits of $\frac{3n^2 + 1}{n^2 - n}$, $\sqrt{n + 1} - \sqrt n$ and $n^{1/n}$.

### SS.2 🟢 Geometric
Sum $\sum_{n\ge1}3\cdot(-\tfrac12)^n$ and write $0.\overline{36}$ as a fraction.

### SS.3 🟢 Which converge?
Decide: $\sum\frac{n}{n^2 + 1}$, $\sum\frac{1}{n^2 + 1}$, $\sum\frac{2^n}{n!}$, $\sum\frac{n!}{n^n}$.

### SS.4 🟡 Logs
Show that $\sum_{n\ge2}\frac1{n\log n}$ diverges and $\sum_{n\ge2}\frac1{n(\log n)^2}$ converges.

### SS.5 🟡 Telescoping
Sum $\sum_{n\ge1}\frac1{n(n + 2)}$.

### SS.6 🟡 Alternating
Show $\sum_{n\ge0}\frac{(-1)^n}{\sqrt{n + 1}}$ converges conditionally. How many terms guarantee an error below $10^{-3}$?

### SS.7 🟡 Radii
Find the radius of convergence of $\sum\frac{n^2x^n}{2^n}$, $\sum\frac{x^n}{n3^n}$ and $\sum\frac{(2n)!}{(n!)^2}x^n$, and decide convergence at the endpoints of the second.

### SS.8 🟡 Recursion
$a_1 = 1$, $a_{n+1} = \sqrt{2 + a_n}$. Prove the sequence converges and find its limit.

### SS.9 🔁 Discounting
A reward of $2$ arrives every step, discounted by $\gamma = 0.95$. Find the return, the return truncated after $100$ steps, and the smallest $T$ for which the truncation error is below $0.1$. (See [MDPs and the Bellman equation](/rl/foundations/mdps-and-bellman/).)

### SS.10 🔴 Rearrange
Show that $1 + \tfrac13 - \tfrac12 + \tfrac15 + \tfrac17 - \tfrac14 + \dots$ sums to $\tfrac32\log2$. (Hint: $H_n - \log n \to \gamma$.)

### SS.11 🔴 Root beats ratio
Find a series for which the root test decides convergence but the ratio test does not.

### SS.12 🔴 Basel to seven digits
Use the integral test bounds to show $\frac1{N + 1} < \frac{\pi^2}6 - S_N < \frac1N$, and compute $S_{100} + \frac1{100} - \frac1{2\cdot100^2}$. How close is it to $\pi^2/6$?

### SS.13 🟣 The Babylonian method
Prove that $a_{n+1} = \frac12(a_n + 2/a_n)$ from $a_1 = 1$ converges to $\sqrt2$. (Show $a_n \ge \sqrt2$ for $n \ge 2$ and that the sequence decreases from there.)

### SS.14 🟣 Contraction
Suppose $|a_{n+1} - a_n| \le \gamma|a_n - a_{n-1}|$ for all $n$, with $0 \le \gamma < 1$. Prove that $(a_n)$ is Cauchy and $|a_n - L| \le \frac{\gamma^n}{1 - \gamma}|a_1 - a_0|$. Apply it to $a_{n+1} = \cos a_n$ on $[0, 1]$.

### SS.15 💻 Rearrangement
Implement the greedy rearrangement of the alternating harmonic series towards a target $T$. Plot the partial sums for $T = 0, 2, \pi$ over $10^5$ terms, and plot the ratio of positive to negative terms used. Explain why that ratio tends to $e^{2(T - \log2)}$.

---

## Solutions

<details><summary>SS.1</summary>

$3$. $\frac1{\sqrt{n + 1} + \sqrt n} \to 0$. $n^{1/n} = e^{\log n/n} \to e^0 = 1$.
</details>

<details><summary>SS.2</summary>

$3\cdot\frac{-1/2}{1 + 1/2} = -1$. $0.\overline{36} = 36/99 = 4/11$.
</details>

<details><summary>SS.3</summary>

Diverges (compare with $\frac1{2n}$). Converges (compare with $1/n^2$). Converges (ratio $2/(n + 1) \to 0$). Converges: ratio $(1 + 1/n)^{-n} \to 1/e < 1$.
</details>

<details><summary>SS.4</summary>

Integral test: $\int_2^\infty\frac{dx}{x\log x} = [\log\log x]_2^\infty = \infty$, and $\int_2^\infty\frac{dx}{x\log^2x} = [-1/\log x]_2^\infty = 1/\log2$. The second sum is about $2.110$, and converges very slowly: $10^6$ terms still leave a tail of about $1/\log10^6 = 0.072$.
</details>

<details><summary>SS.5</summary>

$\frac1{n(n + 2)} = \frac12(\frac1n - \frac1{n + 2})$; the sum telescopes to $\frac12(1 + \tfrac12) = \tfrac34$.
</details>

<details><summary>SS.6</summary>

$1/\sqrt{n + 1}$ decreases to $0$, so it converges (to about $0.6049$); $\sum1/\sqrt{n + 1}$ diverges ($p = \tfrac12$). Error after $N$ terms is at most $1/\sqrt{N + 1} < 10^{-3}$, so $N + 1 > 10^6$: a million terms.
</details>

<details><summary>SS.7</summary>

$R = 2$; $R = 3$, with divergence at $x = 3$ (harmonic) and convergence at $x = -3$ (alternating harmonic); $\frac{(2n + 2)!(n!)^2}{(2n)!((n + 1)!)^2} = \frac{(2n + 1)(2n + 2)}{(n + 1)^2} \to 4$, so $R = \tfrac14$.
</details>

<details><summary>SS.8</summary>

By induction $a_n < 2$ (if $a_n < 2$ then $a_{n+1} < \sqrt4$) and $a_{n+1} > a_n$ (since $2 + a > a^2$ for $0 \le a < 2$). Monotone and bounded, so $a_n \to L$ with $L = \sqrt{2 + L}$, $L = 2$.
</details>

<details><summary>SS.9</summary>

$2/(1 - 0.95) = 40$. Truncated: $2\frac{1 - 0.95^{100}}{0.05} = 39.763$. The error is $40\cdot0.95^T < 0.1$, so $T > \log(400)/(-\log0.95) = 116.8$: $T = 117$.
</details>

<details><summary>SS.10</summary>

After $3n$ terms we have used the odd terms up to $\frac1{4n - 1}$ and the even ones up to $\frac1{2n}$. The odd part is $H_{4n} - \tfrac12H_{2n}$ and the even part is $\tfrac12H_n$. The total is $H_{4n} - \tfrac12H_{2n} - \tfrac12H_n = (\log4n + \gamma) - \tfrac12(\log2n + \gamma) - \tfrac12(\log n + \gamma) + o(1) \to \log4 - \tfrac12\log2 = \tfrac32\log2$.
</details>

<details><summary>SS.11</summary>

$a_n = 2^{-n}$ for even $n$ and $3^{-n}$ for odd $n$. Successive ratios swing between $(\tfrac23)^n\cdot\tfrac13$ and $(\tfrac32)^n\cdot\tfrac12$, so the ratio test cannot decide. But $|a_n|^{1/n} \le \tfrac12$, so the root test gives convergence.
</details>

<details><summary>SS.12</summary>

Theorem 6 gives the bounds. The corrected sum is $1.64493390$ against $\pi^2/6 = 1.64493407$: an error of $1.7\times10^{-7}$, about the next Euler–Maclaurin term $\frac1{6N^3}$.
</details>

<details><summary>SS.13</summary>

$a_{n+1} - \sqrt2 = \frac{(a_n - \sqrt2)^2}{2a_n} \ge 0$, so $a_n \ge \sqrt2$ from $n = 2$. Then $a_{n+1} - a_n = \frac{2 - a_n^2}{2a_n} \le 0$. Decreasing and bounded below, so it converges to $L > 0$ with $L = \tfrac12(L + 2/L)$, $L = \sqrt2$. The iterates are $1.5, 1.41667, 1.4142157, 1.4142135624$.
</details>

<details><summary>SS.14</summary>

$|a_{n+1} - a_n| \le \gamma^n|a_1 - a_0|$, so for $m > n$, $|a_m - a_n| \le \sum_{k=n}^{m-1}\gamma^k|a_1 - a_0| \le \frac{\gamma^n}{1 - \gamma}|a_1 - a_0|$. Cauchy, hence convergent; let $m \to \infty$ for the bound. For $\cos$: on $[0, 1]$, $|\cos x - \cos y| \le \sin1\,|x - y|$ with $\sin1 = 0.84 < 1$; the limit is $0.7390851$.
</details>

<details><summary>SS.15</summary>

If the rearrangement uses $p$ positive and $q$ negative terms, its partial sum is $\sum_{k\le p}\frac1{2k - 1} - \tfrac12H_q = H_{2p} - \tfrac12H_p - \tfrac12H_q = \log2 + \tfrac12\log(p/q) + o(1)$ (as in SS.10). Setting this equal to $T$ gives $p/q \to e^{2(T - \log2)}$: $\tfrac14$ for $T = 0$, $13.6$ for $T = 2$.
</details>
