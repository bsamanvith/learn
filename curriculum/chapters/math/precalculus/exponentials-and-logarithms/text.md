# Exponentials and logarithms

The tour folded paper to the Moon, found $e$ in compound interest, defined the logarithm as the inverse of
the exponential, multiplied on a slide rule, straightened data on log axes, and moved probabilities into
log space. This text defines $a^x$ for every real $x$, proves that $(1 + \frac1n)^n$ converges (using AM–GM),
derives the laws of logarithms, proves that exponentials outgrow every power, and justifies the
log-sum-exp trick.

Notation: $\ln = \log_e$. $\log$ without a base means a fixed base when only the laws matter. $a > 0$ throughout.

## 1. Hook: adding versus multiplying

Offer someone £1,000 a day for a month, or 1p doubled every day for a month. The first gives £30,000. The second gives $2^{29}$ pence on day 30, over £5 million, and £10.7 million in total. Linear growth adds a fixed amount per step; exponential growth multiplies by a fixed factor. Epidemics, compound interest, chain reactions and unchecked populations grow the second way, and the first half of the month always looks harmless.

Logarithms were invented (Napier, 1614) for the opposite reason: to make hard multiplication easy, by turning it into addition. That same trick is why statistics and machine learning do almost everything with log-probabilities: a product of thousands of small numbers becomes a manageable sum.

## 2. Intuition: equal steps, equal ratios

**Exponentials.** $f(x) = Ca^x$ satisfies $f(x + h) = a^hf(x)$: every step of the same size multiplies by the same factor, wherever you start. That's the defining property. A doubling time $T$ means $f(x + T) = 2f(x)$, so $a^T = 2$.

**Why $e$.** Any exponential grows at a rate proportional to its size, $f' = kf$. The base where the constant $k$ is exactly $1$ is $e$. Compound interest finds it: splitting a year's 100% growth into $n$ instalments of $\frac1n$ gives $(1 + \frac1n)^n$, and as the instalments get continuous this settles at $e$. At rate $r$, continuous compounding gives $e^r$ per year.

**Logarithms.** The log counts multiplications: $\log_{10}y$ is how many factors of 10 make $y$. Multiplying numbers adds their counts, so $\log(xy) = \log x + \log y$. On a log scale, 1, 10, 100, 1000 are equally spaced, and so are 1, 2, 4, 8: equal distances are equal ratios.

**Straight lines on log paper.** Take logs of $y = Ca^x$: $\log y = \log C + (\log a)x$, a line in $(x, \log y)$. Take logs of $y = Cx^k$: $\log y = \log C + k\log x$, a line in $(\log x, \log y)$. So the axes that straighten your data tell you which law it follows, and the slope tells you the factor or the exponent.

## 3. Definition

**Integer and rational exponents.** $a^n = a\cdots a$ ($n$ factors) for $n \ge 1$, $a^0 = 1$, $a^{-n} = 1/a^n$. For $q \ge 1$, $a^{1/q}$ is the unique positive $b$ with $b^q = a$ (it exists by completeness, as for $\sqrt2$ in <a href="/math/precalculus/number-systems/">number systems</a>), and $a^{p/q} = (a^{1/q})^p$, which doesn't depend on how the fraction is written.

**Real exponents.** For $a > 1$ and real $x$, $a^x = \sup\{a^r : r \in \mathbb Q,\ r \le x\}$; for $0 < a < 1$, $a^x = (1/a)^{-x}$; $1^x = 1$.

**The number $e$.** $e = \lim_{n\to\infty}\left(1 + \frac1n\right)^n$. **The exponential function** is $\exp x = e^x$.

**Logarithm.** For $a > 0$, $a \ne 1$, and $y > 0$, $\log_ay$ is the unique real $x$ with $a^x = y$. $\ln y = \log_ey$, the *natural log*.

**Log scales.** A quantity on a decibel scale is $10\log_{10}(P/P_0)$ for a power ratio; $\text{pH} = -\log_{10}[\text{H}^+]$.

**Log-sum-exp.** $\operatorname{LSE}(z_1, \dots, z_n) = \log\sum_ie^{z_i}$. **Softmax** is $\sigma(z)_i = e^{z_i - \operatorname{LSE}(z)}$.

## 4. Worked examples

### (a) Growth and decay

- At 7% a year, money doubles in $\frac{\ln2}{\ln1.07} = 10.24$ years. The rule of 72 says $72/7 = 10.29$. At 2%: $35.0$ versus $36$; at 10%: $7.27$ versus $7.2$. (It works because $\ln2 = 0.693$ and $\ln(1 + r) \approx r$, nudged up to 72 for divisibility.)
- Carbon-14 has half-life $5730$ years: after $t$ years the fraction left is $0.5^{t/5730} = e^{-\lambda t}$ with $\lambda = \frac{\ln2}{5730} = 1.21\times10^{-4}$ per year. After $10{,}000$ years, $29.8\%$. A sample with $20\%$ left is $5730\cdot\frac{\ln5}{\ln2} = 13{,}305$ years old.
- A quantity that triples every 4 hours grows by $3^{1/4} = 1.316$ per hour.

### (b) Compounding to $e$

| $n$ | $1$ | $2$ | $4$ | $12$ | $52$ | $365$ | $8760$ | $10^6$ |
|---|---|---|---|---|---|---|---|---|
| $(1 + \frac1n)^n$ | $2$ | $2.25$ | $2.4414$ | $2.6130$ | $2.6926$ | $2.71457$ | $2.718127$ | $2.718280$ |
| $e - (1 + \frac1n)^n$ | $0.72$ | $0.47$ | $0.28$ | $0.105$ | $0.026$ | $0.0037$ | $1.55\times10^{-4}$ | $1.36\times10^{-6}$ |

For large $n$ the gap is about $\frac e{2n}$ ($0.00372$ at $n = 365$). Also $e = \sum_k\frac1{k!}$: the first eleven terms give $2.7182818$. A 5% annual rate compounded monthly gives $(1 + \frac{0.05}{12})^{12} = 1.051162$; continuously, $e^{0.05} = 1.051271$.

### (c) Logs

- $\log_{10}8 = 3\log_{10}2 = 0.90309$. Since $2^{10} = 1024 \approx 10^3$, $\log_{10}2 \approx 0.3$.
- $\log_210 = \frac{\ln10}{\ln2} = 3.3219$: you need about 3.32 bits per decimal digit.
- $2^{100}$ has $\lfloor100\cdot0.30103\rfloor + 1 = 31$ digits.
- $3^x = 20$: $x = \frac{\ln20}{\ln3} = 2.7268$. $5e^{0.2t} = 40$: $t = 5\ln8 = 10.397$.

### (d) Log scales

Doubling power adds $10\log_{10}2 = 3.01$ dB; a factor of 1000 adds 30 dB. A solution with $[\text{H}^+] = 3.2\times10^{-4}$ has pH $3.49$. Earthquake magnitudes 7 and 5 differ by a factor $10^2$ in amplitude and about $10^{1.5\cdot2} = 1000$ in energy.

The tour's data: $y = 3\cdot1.6^x$ on semi-log axes has slope $\log_{10}1.6 = 0.2041$ per unit of $x$ and intercept $\log_{10}3$; $y = 0.5x^{1.5}$ on log-log axes has slope $1.5$, so doubling $x$ multiplies $y$ by $2^{1.5} = 2.83$.

### (e) Log space

$\prod_{i=1}^{400}0.1 = 10^{-400}$ underflows to $0$ in double precision (the smallest positive double is about $5\times10^{-324}$). $\sum\ln0.1 = -921.034$ is exact to every digit shown. And $\operatorname{LSE}(1000, 999, 998)$ overflows if computed directly ($e^{1000}$ is about $10^{434}$), but equals $1000 + \ln(1 + e^{-1} + e^{-2}) = 1000.4076$, between $\max = 1000$ and $\max + \ln3 = 1001.0986$. The softmax is $(0.6652, 0.2447, 0.0900)$.

## 5. Faded example

A bacteria culture has 500 cells at noon and 4,500 at 3 pm. When does it reach 100,000?

1. Model $N(t) = 500\cdot a^t$ ($t$ in hours after noon). From $N(3) = 4500$: $a^3 = \underline{\quad}$, so $a = \underline{\quad}$.
2. Solve $500a^t = 100{,}000$: $a^t = \underline{\quad}$, so $t = \frac{\ln\underline{\quad}}{\ln\underline{\quad}}$.
3. Compute.

<details><summary>Check</summary>

1. $a^3 = 9$, $a = 9^{1/3} = 2.0801$.
2. $a^t = 200$, $t = \frac{\ln200}{\ln a} = \frac{3\ln200}{\ln9}$.
3. $t = \frac{3\times5.2983}{2.1972} = 7.234$ hours: about 7:14 pm.
</details>

## 6. Quick checks

1. What is $\log_a1$? $\log_aa$? $a^{\log_ax}$?
2. Is $\log(x + y) = \log x + \log y$?
3. Which grows faster as $x \to \infty$: $x^{100}$ or $1.01^x$?
4. On a log-log plot a line has slope 3. If $x$ doubles, what happens to $y$?

<details><summary>Answers</summary>

1. $0$, $1$, $x$.
2. No. $\log(xy) = \log x + \log y$; there is no simple rule for $\log(x + y)$.
3. $1.01^x$, eventually (Theorem 5), though not until $x$ is about $10^5$.
4. It's multiplied by $2^3 = 8$.
</details>

## 7. Theory

**Theorem 1 (laws of exponents).** For $a, b > 0$ and real $x, y$: $a^{x+y} = a^xa^y$, $(a^x)^y = a^{xy}$, $(ab)^x = a^xb^x$. For $a > 1$, $x \mapsto a^x$ is strictly increasing and takes every positive value exactly once.

*Proof sketch.* For integers the laws are counting factors. For rationals they follow by taking $q$th powers of both sides and using uniqueness of positive $q$th roots: e.g. $\left(a^{1/q}a^{1/s}\right)^{qs} = a^sa^q = a^{q+s} = \left(a^{(q+s)/qs}\right)^{qs}$. For $a > 1$ and rationals $r < s$, $a^s/a^r = a^{s-r} > 1$, so $r \mapsto a^r$ is increasing on $\mathbb Q$. The real definition is the supremum of an increasing function over the rationals below $x$, and the laws pass to suprema by monotonicity and density of $\mathbb Q$ (the step needs $a^{1/n} \to 1$, which follows from Bernoulli's inequality: $a = (a^{1/n})^n \ge 1 + n(a^{1/n} - 1)$, so $0 < a^{1/n} - 1 \le \frac{a - 1}n$). That every $y > 0$ is attained follows from completeness: $x = \sup\{t : a^t \le y\}$ works. Full details: Spivak, ch. 18, which takes the cleaner route of defining $\ln x = \int_1^x\frac{dt}t$ first. $\square$

**Theorem 2 ($e$ exists).** $e_n = \left(1 + \frac1n\right)^n$ is strictly increasing and bounded above by $3$, so it converges to a limit $e \in (2, 3]$.

*Proof.* *Increasing.* Apply AM–GM (<a href="/math/precalculus/algebra-and-equations/">algebra</a>, Theorem 8) to the $n + 1$ numbers $1 + \frac1n$ ($n$ times) and $1$, not all equal:
$$\left(\left(1 + \tfrac1n\right)^n\cdot1\right)^{\frac1{n+1}} < \frac{n\left(1 + \frac1n\right) + 1}{n + 1} = \frac{n + 2}{n + 1} = 1 + \frac1{n + 1}.$$
Raise to the power $n + 1$: $e_n < e_{n+1}$.
*Bounded.* By the binomial theorem,
$$e_n = \sum_{k=0}^n\binom nk\frac1{n^k} = \sum_{k=0}^n\frac1{k!}\cdot\frac{n(n - 1)\cdots(n - k + 1)}{n^k} \le \sum_{k=0}^n\frac1{k!} \le 1 + 1 + \frac12 + \frac14 + \cdots < 3,$$
using $k! \ge 2^{k-1}$. An increasing sequence bounded above converges to its supremum (completeness). $\square$

The same argument shows $e = \sum_{k\ge0}\frac1{k!}$ (the lower bound comes from fixing $K$ and letting $n \to \infty$ in the first $K$ terms), and more generally $\left(1 + \frac xn\right)^n \to e^x$ for every real $x$.

**Theorem 3 (laws of logarithms).** For $a > 0$, $a \ne 1$, and $x, y > 0$:
$$\log_a(xy) = \log_ax + \log_ay, \quad \log_a\frac xy = \log_ax - \log_ay, \quad \log_ax^k = k\log_ax, \quad \log_ax = \frac{\log_bx}{\log_ba}.$$

*Proof.* Let $u = \log_ax$ and $v = \log_ay$, so $a^u = x$ and $a^v = y$. Then $a^{u+v} = xy$ by Theorem 1, so $\log_a(xy) = u + v$. Similarly $a^{ku} = (a^u)^k = x^k$. For change of base, $x = a^{\log_ax}$, so $\log_bx = \log_ax\cdot\log_ba$. $\square$

$\log_a$ is the inverse of $x \mapsto a^x$ (Theorem 1 says that map is a bijection $\mathbb R \to (0, \infty)$), so it's increasing for $a > 1$ by the monotone-inverse theorem in <Ref to="math/precalculus/functions-and-graphs">functions and graphs</Ref>, and its graph is the exponential's reflected in $y = x$.

**Theorem 4 (log inequalities).** For $x > -1$: $\frac x{1 + x} \le \ln(1 + x) \le x$, with equality only at $x = 0$. Equivalently $e^x \ge 1 + x$ for all real $x$.

*Proof.* For $x = \frac1n$, Theorem 2 gives $\left(1 + \frac1n\right)^n < e$, i.e. $\ln(1 + \frac1n) < \frac1n$. In general, $e^x = \lim(1 + \frac xn)^n \ge 1 + x$ by Bernoulli's inequality $(1 + \frac xn)^n \ge 1 + x$ (valid once $\frac xn \ge -1$). Taking logs of $e^x \ge 1 + x$ gives $\ln(1 + x) \le x$; applying it to $\frac{-x}{1 + x}$ gives the lower bound. (Strictness needs one more line; or use calculus: $e^x - 1 - x$ has derivative $e^x - 1$, negative then positive.) $\square$

Two consequences used constantly: $\ln(1 + x) \approx x$ for small $x$ (hence the rule of 72), and $1 - p \le e^{-p}$, so $(1 - p)^n \le e^{-np}$, the bound behind "if each trial fails with probability $p$, all $n$ fail with probability at most $e^{-np}$".

**Theorem 5 (exponentials beat powers; logs lose to powers).** For $a > 1$ and any $k$, $\frac{n^k}{a^n} \to 0$; and for any $\varepsilon > 0$, $\frac{\ln x}{x^\varepsilon} \to 0$ as $x \to \infty$.

*Proof.* Write $a = 1 + h$ with $h > 0$. For $n > 2(k + 1)$, the binomial theorem gives $a^n \ge \binom n{k+1}h^{k+1} \ge \frac{(n/2)^{k+1}}{(k + 1)!}h^{k+1}$, since each of the $k + 1$ factors $n - j$ in $\binom n{k+1}$ is at least $n/2$. So $\frac{n^k}{a^n} \le \frac{2^{k+1}(k + 1)!}{h^{k+1}}\cdot\frac1n \to 0$. For the log, put $x = e^{t/\varepsilon}$: $\frac{\ln x}{x^\varepsilon} = \frac{t/\varepsilon}{e^t} \to 0$ by the first part (with real $t$, bounded between consecutive integers). $\square$

Numerically: $n^3/2^n$ is $0.98$, $7.9\times10^{-25}$, $9.3\times10^{-293}$ at $n = 10, 100, 1000$; $\ln n/\sqrt n$ is $0.73$, $0.46$, $0.22$ (logs lose, but slowly).

**Theorem 6 (log-sum-exp).** For real $z_1, \dots, z_n$ with $m = \max z_i$:
$$\operatorname{LSE}(z) = m + \log\sum_ie^{z_i - m}, \qquad m \le \operatorname{LSE}(z) \le m + \log n.$$

*Proof.* $\sum e^{z_i} = e^m\sum e^{z_i - m}$; take logs. The sum $\sum e^{z_i - m}$ contains the term $e^0 = 1$ and $n$ terms each at most $1$, so it lies in $[1, n]$. $\square$

After shifting, every exponent is $\le 0$, so nothing overflows, and the largest term is exactly $1$, so the sum can't underflow to zero. LSE is a smooth version of $\max$; with a temperature $\tau$, $\tau\operatorname{LSE}(z/\tau) \to \max z$ as $\tau \to 0$.

### Going deeper

**Exponentials from a functional equation.** The continuous functions $f: \mathbb R \to (0, \infty)$ with $f(x + y) = f(x)f(y)$ are exactly $f(x) = a^x$ with $a = f(1)$. (Take logs and use Cauchy's equation from <a href="/math/precalculus/functions-and-graphs/">functions and graphs</a>.) So "a fixed factor for each fixed step" characterises exponentials completely.

**The derivative of $e^x$.** $\frac{e^{x+h} - e^x}h = e^x\cdot\frac{e^h - 1}h$, and Theorem 4 squeezes $\frac{e^h - 1}h$ between $1$ and $\frac1{1 - h}$ for small $h$ (from $1 + h \le e^h \le \frac1{1 - h}$ when $h < 1$), so it tends to $1$. Hence $(e^x)' = e^x$, and $(a^x)' = (\ln a)a^x$. The calculus chapters take this further: $\ln x = \int_1^x\frac{dt}t$, and $e^x = \sum\frac{x^k}{k!}$.

**$e$ is irrational.** If $e = p/q$, then $q!\left(e - \sum_{k\le q}\frac1{k!}\right)$ is a positive integer, but it equals $\sum_{k>q}\frac{q!}{k!} < \frac1{q + 1} + \frac1{(q + 1)^2} + \cdots = \frac1q \le 1$. Contradiction. (Fourier's proof, 1815.)

**Benford's law.** In many datasets spanning several orders of magnitude (populations, river lengths, stock prices), the leading digit is $d$ with probability $\log_{10}(1 + \frac1d)$: $30.1\%$ are 1s and only $4.6\%$ are 9s. The reason is that such data are roughly uniform on a *log* scale, and the stretch of the log scale with leading digit 1, from $\log_{10}1$ to $\log_{10}2$, is $30.1\%$ of each decade.

## 8. Pitfalls

- **$\log(x + y) \ne \log x + \log y$** and $\log(x)\log(y) \ne \log(xy)$. Logs turn products into sums, nothing else.
- **$(a^x)^y$ versus $a^{(x^y)}$.** $(2^3)^2 = 64$ but $2^{3^2} = 2^9 = 512$. A tower $a^{b^c}$ means $a^{(b^c)}$.
- **Negative bases.** $(-8)^{1/3} = -2$ makes sense, but $(-8)^{x}$ for general real $x$ doesn't; that's why exponentials need $a > 0$.
- **Linear intuition for exponential growth.** If a pond's lily pads double daily and cover it on day 30, it was half covered on day 29, not day 15.
- **Reading a log axis linearly.** On a log-log plot the distance from 1 to 10 equals the distance from 10 to 100; a "small" vertical gap can be a factor of 10.
- **Computing softmax directly.** `exp(z) / exp(z).sum()` overflows for $z$ around 710 in double precision (and around 89 in float32). Subtract the max first.

## 9. Simulation

[`sims/exp_log.py`](sims/exp_log.py) recomputes the paper-folding thickness, the compounding table and the $\frac e{2n}$ gap, the monotonicity of $(1 + \frac1n)^n$ for $n \le 10^4$, the half-life and rule-of-72 numbers, the log examples and digit count of $2^{100}$, the decibel, pH and magnitude examples, the slopes of the tour's semi-log and log-log fits, the slide-rule identity, the growth-rate comparisons, the underflowing product of 400 probabilities and the log-sum-exp and softmax of $(1000, 999, 998)$.

## 12. Connections

- **← <Ref to="math/precalculus/functions-and-graphs">functions and graphs</Ref>:** $\log_a$ is the inverse function of $a^x$, increasing because $a^x$ is.
- **→ <Ref to="math/statistics/likelihood">likelihood</Ref>:** maximum likelihood maximises a sum of log-probabilities.
- **→ <Ref to="ml/classical/softmax-regression">softmax regression</Ref>:** softmax and cross-entropy are exponentials and logs, computed with log-sum-exp.
- **→ <Ref to="math/information/entropy-and-kl">entropy and KL divergence</Ref>:** $-\log_2p$ is the information in an event of probability $p$, in bits.
- **→** <a href="/math/precalculus/sequences-and-sums/">geometric sequences</a> are exponentials sampled at integers, and <a href="/math/calculus/derivatives/">derivatives</a> show $e^x$ is its own derivative.

## Further reading

- **Stewart, Redlin and Watson, *Precalculus*, ch. 4.** Exponential and logarithmic functions, equations and models, with lots of practice.
- **Maor, *e: The Story of a Number*.** How compound interest, Napier's tables, the slide rule and calculus all led to $e$; history with real mathematics.
- **Spivak, *Calculus*, ch. 18.** The rigorous construction: $\ln$ as an integral, $\exp$ as its inverse, and every law proved.
