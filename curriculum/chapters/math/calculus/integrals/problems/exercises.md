# Exercises: Integrals and the fundamental theorem

🟢 warm-up · 🟡 core · 🔴 stretch · 🟣 proof · 🔁 callback · 💻 code. Solutions at the bottom.

---

### IN.1 🟢 From the definition
Compute $\int_0^1x\,dx$ as a limit of right Riemann sums.

### IN.2 🟢 The fundamental theorem
Find $\frac d{dx}\int_x^{2x}e^{-t^2}dt$.

### IN.3 🟢 Parts twice
Compute $\int_0^1x^2e^xdx$.

### IN.4 🟢 A famous one
Compute $\int_0^1\frac{dx}{1 + x^2}$, and estimate it with the midpoint rule with $n = 10$.

### IN.5 🟡 Improper
Show that $\int_2^\infty\frac{dx}{x\log^2x}$ converges and find its value. Does $\int_2^\infty\frac{dx}{x\log x}$?

### IN.6 🟡 Error bound
Bound the error of the trapezoid rule with $n = 10$ for $\int_0^1e^xdx$, and compare with the true error.

### IN.7 🟡 How many slices?
How many midpoint slices guarantee $|M_n - \int_0^1e^x| < 10^{-6}$?

### IN.8 🟡 An expectation
For $X \sim \operatorname{Exp}(\lambda)$ with density $\lambda e^{-\lambda x}$, compute $\mathbb E[X]$ and $\mathbb E[X^2]$.

### IN.9 🟡 Symmetry
Compute $\int_{-1}^1x^3\cos x\,dx$ and $\int_0^\pi x\sin x\,dx$.

### IN.10 🔴 A derivative under the integral
Let $I(a) = \int_0^1\frac{x^a - 1}{\log x}dx$ for $a > -1$. Differentiate under the integral sign to find $I'(a)$, then $I(a)$. (Feynman's trick.)

### IN.11 🔴 Gamma at a half
Show that $\Gamma(\tfrac12) = \int_0^\infty x^{-1/2}e^{-x}dx = \sqrt\pi$ using $\int_{-\infty}^\infty e^{-x^2}dx = \sqrt\pi$.

### IN.12 🟣 Integrability
Prove that if $f$ is integrable on $[a, b]$ then so is $|f|$, and $|\int f| \le \int|f|$.

### IN.13 🟣 Riemann–Lebesgue
Prove that $\int_0^1x\sin(nx)\,dx \to 0$ as $n \to \infty$ by integrating by parts, and find the rate.

### IN.14 🔁 Series and integrals
Use the integral test bounds to show that $\log(N + 1) \le H_N \le 1 + \log N$. (See [sequences and series](/math/calculus/sequences-and-series/).)

### IN.15 💻 Rates
Implement the left, midpoint, trapezoid and Simpson rules and Monte Carlo. For $\int_0^1e^x$ and $\int_0^1\sqrt x\,dx$, plot the error against $n$ on log-log axes and read off the slopes. Why is the midpoint rule slower than $n^{-2}$ for $\sqrt x$?

---

## Solutions

<details><summary>IN.1</summary>

$\frac1n\sum_{i=1}^n\frac in = \frac{n(n + 1)}{2n^2} \to \tfrac12$.
</details>

<details><summary>IN.2</summary>

$\int_x^{2x} = F(2x) - F(x)$ with $F' = e^{-t^2}$: the derivative is $2e^{-4x^2} - e^{-x^2}$.
</details>

<details><summary>IN.3</summary>

$\int x^2e^x = x^2e^x - 2\int xe^x = x^2e^x - 2(x - 1)e^x$. From $0$ to $1$: $e - 2(0) - (0 + 2) = e - 2 = 0.718282$.
</details>

<details><summary>IN.4</summary>

$\arctan1 = \pi/4 = 0.785398$. Midpoint, $n = 10$: $0.785606$, error $2.1\times10^{-4}$. (This integral, sampled at random, is a classic way to estimate $\pi$.)
</details>

<details><summary>IN.5</summary>

$u = \log x$: $\int_{\log2}^\infty u^{-2}du = 1/\log2 = 1.442695$. The second becomes $\int_{\log2}^\infty u^{-1}du = \infty$.
</details>

<details><summary>IN.6</summary>

$|T_n - I| \le \frac{(b - a)h^2}{12}\max|f''| = \frac{e}{1200} = 2.27\times10^{-3}$. True error $1.43\times10^{-3}$, close to the leading term $\frac{h^2}{12}(e - 1)$.
</details>

<details><summary>IN.7</summary>

$\frac{h^2}{24}e < 10^{-6}$ with $h = 1/n$: $n > \sqrt{e/(24\times10^{-6})} = 336.5$, so $n = 337$.
</details>

<details><summary>IN.8</summary>

Substitute $u = \lambda x$: $\mathbb E[X^k] = \lambda^{-k}\Gamma(k + 1)$, so $1/\lambda$ and $2/\lambda^2$.
</details>

<details><summary>IN.9</summary>

$x^3\cos x$ is odd, so $0$. Parts: $[-x\cos x]_0^\pi + \int_0^\pi\cos x = \pi$.
</details>

<details><summary>IN.10</summary>

$I'(a) = \int_0^1\frac{\partial}{\partial a}\frac{x^a - 1}{\log x}dx = \int_0^1x^adx = \frac1{a + 1}$, and $I(0) = 0$, so $I(a) = \log(a + 1)$. (Differentiating under the integral is justified here because the derivative is continuous in $(x, a)$ on $[0, 1] \times [a_0, a_1]$.)
</details>

<details><summary>IN.11</summary>

Substitute $x = u^2$, $dx = 2u\,du$: $\int_0^\infty u^{-1}e^{-u^2}2u\,du = 2\int_0^\infty e^{-u^2}du = \sqrt\pi$.
</details>

<details><summary>IN.12</summary>

On each slice, $\sup|f| - \inf|f| \le \sup f - \inf f$ (by the reverse triangle inequality), so $U(|f|) - L(|f|) \le U(f) - L(f)$. Then $-|f| \le f \le |f|$ and monotonicity give the inequality.
</details>

<details><summary>IN.13</summary>

$\int_0^1x\sin(nx)dx = [-\frac{x\cos nx}n]_0^1 + \frac1n\int_0^1\cos nx = -\frac{\cos n}n + \frac{\sin n}{n^2}$, which is $O(1/n)$. ($0.078$, $-0.0087$, $-0.00056$ at $n = 10, 100, 1000$.)
</details>

<details><summary>IN.14</summary>

$f(x) = 1/x$ is decreasing: $\int_1^{N+1}\frac{dx}x \le \sum_{n\le N}\frac1n \le 1 + \int_1^N\frac{dx}x$.
</details>

<details><summary>IN.15</summary>

For $e^x$ the slopes are $-1$, $-2$, $-2$, $-4$ and $-\tfrac12$ (noisy). For $\sqrt x$, $f''$ is not integrable near $0$, so Theorem 7 does not apply; the first slice contributes an error of order $h^{3/2}$, and the midpoint and trapezoid rules converge only like $n^{-3/2}$.
</details>
