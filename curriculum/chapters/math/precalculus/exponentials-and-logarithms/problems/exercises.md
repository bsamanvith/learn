# Exercises: Exponentials and logarithms

🟢 warm-up · 🟡 core · 🔴 stretch · 🟣 proof · 🔁 callback · 💻 code. Solutions at the bottom.

---

### EL.1 🟢 Laws
Simplify $\frac{8^{2/3}\cdot4^{-1/2}}{2^{-3}}$, $\log_381 - \log_3\frac19$ and $e^{2\ln3 - \ln2}$.

### EL.2 🟢 Equations
Solve $4^{x} = 32$, $\log_2(x + 3) = 5$, $e^{2x} - 5e^x + 6 = 0$ and $\ln x + \ln(x - 1) = \ln6$.

### EL.3 🟢 Half-life
A drug's half-life is 6 hours. What fraction is left after a day? How long until 1% remains?

### EL.4 🟡 Compound interest
Compare £1,000 at 6% a year compounded yearly, monthly and continuously, after 10 years. Which rate compounded yearly matches 6% continuous?

### EL.5 🟡 Fitting an exponential
A population is 1,200 in 2010 and 1,800 in 2016. Assuming exponential growth, predict it in 2030 and find its doubling time.

### EL.6 🟡 Graphs
Sketch $y = 2^{-x}$, $y = \ln(x - 2)$, $y = -e^x + 3$ and $y = \log_2|x|$, giving each one's domain, range and asymptote.

### EL.7 🟡 Log paper
The points $(1, 3), (2, 12), (4, 48), (8, 192)$ lie on a straight line on one kind of log paper. Which kind, and what is the law?

### EL.8 🟡 Digits and bits
How many digits does $3^{200}$ have? How many bits does it take to write $10^{30}$ in binary?

### EL.9 🟣 Irrational log
Prove $\log_{10}2$ is irrational.

### EL.10 🟣 Exponential inequality
Using $e^x \ge 1 + x$, prove AM–GM: for $a_i > 0$ with arithmetic mean $A$, $\prod\frac{a_i}A \le \prod e^{a_i/A - 1} = 1$.

### EL.11 🟣 A limit
Prove $f_n = \left(1 + \frac1n\right)^{n+1}$ decreases to $e$, so $e_n < e < \left(1 + \frac1n\right)^{n+1}$. (Compute $f_{n-1}/f_n$ and use Bernoulli's inequality.)

### EL.12 🔴 Which is bigger?
Without a calculator: which is bigger, $e^\pi$ or $\pi^e$? (Hint: study $\frac{\ln x}x$, or use $e^x > 1 + x$ with $x = \frac\pi e - 1$.)

### EL.13 🔴 Probability of no success
Each of $n$ independent trials succeeds with probability $p$. Show that the probability of no success is at most $e^{-np}$. How many trials with $p = 0.01$ make it at most 5%?

### EL.14 🔁 A geometric series in disguise
A ball dropped from 2 m bounces back to 60% of its previous height each time. Use [geometric sums](/math/precalculus/sequences-and-sums/) and logs to find how many bounces until it rises less than 1 cm, and the total distance travelled.

### EL.15 💻 Stable softmax and cross-entropy
Implement `logsumexp`, `softmax` and `cross_entropy(z, y) = logsumexp(z) - z[y]` without overflow. Test with `z = [1000, 999, 998]` and with `z = [-1000, -1001]`, and check that your cross-entropy equals $-\log\operatorname{softmax}(z)_y$ where both are finite.

---

## Solutions

<details><summary>EL.1</summary>

$8^{2/3} = 4$, $4^{-1/2} = \frac12$, so $\frac{4\cdot\frac12}{1/8} = 16$. $\log_381 - \log_3\frac19 = 4 - (-2) = 6$. $e^{\ln9 - \ln2} = \frac92$.
</details>

<details><summary>EL.2</summary>

$2^{2x} = 2^5$: $x = \frac52$. $x + 3 = 32$: $x = 29$. With $u = e^x$: $(u - 2)(u - 3) = 0$, so $x = \ln2$ or $\ln3$. $\ln(x(x - 1)) = \ln6$ with $x > 1$: $x^2 - x - 6 = 0$, $x = 3$ (reject $-2$, outside the domain).
</details>

<details><summary>EL.3</summary>

$0.5^{24/6} = \frac1{16} = 6.25\%$. $0.5^{t/6} = 0.01$: $t = 6\frac{\ln100}{\ln2} = 39.9$ hours.
</details>

<details><summary>EL.4</summary>

Yearly $1000\cdot1.06^{10} = 1790.85$; monthly $1000(1.005)^{120} = 1819.40$; continuous $1000e^{0.6} = 1822.12$. $e^{0.06} - 1 = 6.18\%$ compounded yearly matches.
</details>

<details><summary>EL.5</summary>

$1.5 = a^6$, so $a = 1.5^{1/6} = 1.0699$. In 2030 ($t = 20$): $1200\cdot1.5^{20/6} = 1200\cdot3.863 = 4636$. Doubling time $\frac{6\ln2}{\ln1.5} = 10.26$ years.
</details>

<details><summary>EL.6</summary>

$2^{-x}$: domain $\mathbb R$, range $(0, \infty)$, asymptote $y = 0$ as $x \to \infty$, decreasing. $\ln(x - 2)$: domain $x > 2$, range $\mathbb R$, vertical asymptote $x = 2$. $-e^x + 3$: range $(-\infty, 3)$, asymptote $y = 3$ as $x \to -\infty$. $\log_2|x|$: domain $x \ne 0$, range $\mathbb R$, even, asymptote $x = 0$.
</details>

<details><summary>EL.7</summary>

When $x$ doubles, $y$ multiplies by 4: a power law, straight on log-log paper with slope $\log_24 = 2$. So $y = 3x^2$.
</details>

<details><summary>EL.8</summary>

$200\log_{10}3 = 95.42$, so $96$ digits. $30\log_210 = 99.66$, so $100$ bits.
</details>

<details><summary>EL.9</summary>

If $\log_{10}2 = \frac pq$ with $p, q > 0$, then $10^p = 2^q$, so $5^p2^p = 2^q$. The left side is divisible by 5 and the right isn't. Contradiction.
</details>

<details><summary>EL.10</summary>

Apply $x \le e^{x - 1}$ (which is $e^y \ge 1 + y$ with $y = x - 1$) to $x = \frac{a_i}A$ and multiply: $\prod\frac{a_i}A \le e^{\sum(a_i/A - 1)} = e^{n - n} = 1$. So $\prod a_i \le A^n$, i.e. $G \le A$. Equality needs every $\frac{a_i}A = 1$. (This is Pólya's proof.)
</details>

<details><summary>EL.11</summary>

$$\frac{f_{n-1}}{f_n} = \frac{\left(\frac n{n - 1}\right)^n}{\left(\frac{n + 1}n\right)^{n+1}} = \left(\frac{n^2}{n^2 - 1}\right)^n\frac n{n + 1} = \left(1 + \frac1{n^2 - 1}\right)^n\frac n{n + 1} \ge \left(1 + \frac n{n^2 - 1}\right)\frac n{n + 1} > \left(1 + \frac1n\right)\frac n{n + 1} = 1,$$
by Bernoulli's inequality and $\frac n{n^2 - 1} > \frac1n$. So $f_n$ decreases. Since $f_n = \left(1 + \frac1n\right)e_n$ and $1 + \frac1n \to 1$, it also tends to $e$. A decreasing sequence and an increasing one with the same limit squeeze it: $e_n < e < f_n$. At $n = 1000$: $2.71692 < e < 2.71964$.
</details>

<details><summary>EL.12</summary>

$e^x > 1 + x$ for $x \ne 0$; take $x = \frac\pi e - 1 > 0$: $e^{\pi/e - 1} > \frac\pi e$, so $e^{\pi/e} > \pi$, and raising to the power $e$: $e^\pi > \pi^e$. ($23.14$ versus $22.46$.)
</details>

<details><summary>EL.13</summary>

$(1 - p)^n \le (e^{-p})^n = e^{-np}$ since $1 - p \le e^{-p}$. Need $e^{-0.01n} \le 0.05$: $n \ge 100\ln20 = 299.6$, so 300 trials suffice. (Exactly, $(0.99)^n \le 0.05$ needs $n \ge 299$.)
</details>

<details><summary>EL.14</summary>

After $k$ bounces it rises $2\cdot0.6^k$ m. Need $2\cdot0.6^k < 0.01$: $k > \frac{\ln200}{\ln(1/0.6)} = 10.37$, so on the 11th bounce. Total distance (forever): $2 + 2\sum_{k\ge1}2\cdot0.6^k = 2 + 4\cdot\frac{0.6}{0.4} = 8$ m.
</details>

<details><summary>EL.15</summary>

```python
import numpy as np

def logsumexp(z):
    z = np.asarray(z, float)
    m = z.max()
    return m + np.log(np.exp(z - m).sum())

def softmax(z):
    z = np.asarray(z, float)
    return np.exp(z - logsumexp(z))

def cross_entropy(z, y):
    return logsumexp(z) - z[y]

print(logsumexp([1000, 999, 998]), softmax([1000, 999, 998]))   # 1000.4076, [0.665 0.245 0.090]
print(logsumexp([-1000, -1001]), cross_entropy([-1000, -1001], 1))  # -999.687, 1.3133
z = np.array([2.0, 1.0, 0.1])
print(cross_entropy(z, 0), -np.log(softmax(z)[0]))               # equal: 0.4170
```
The naive versions return `inf`/`nan` for the first input and `-inf` (from $\log0$) for the second.
</details>
