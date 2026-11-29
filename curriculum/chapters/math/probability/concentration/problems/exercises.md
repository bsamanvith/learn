# Exercises — Concentration inequalities

🟢 warm-up · 🟡 core · 🔴 stretch · 🟣 proof · 🔁 callback · 💻 simulate. Solutions at the bottom.

---

### CI.1 🟢 Plug in
Rewards lie in $[0, 1]$. After $n = 400$ pulls, give a Hoeffding bound on $P(|\bar X - \mu| \ge 0.1)$.

### CI.2 🟢 Confidence width
Invert Hoeffding: find $w$ such that $|\bar X_n - \mu| \le w$ with probability at least $1 - \delta$, for variables in $[0, 1]$. Evaluate for $n = 1000$, $\delta = 0.05$, and compare with the CLT width $1.96\sigma/\sqrt n$ at $\sigma = \tfrac12$.

### CI.3 🟢 Chernoff for a Gaussian
For $X \sim N(0, \sigma^2)$, compute $\inf_\lambda e^{-\lambda t}\mathbb E e^{\lambda X}$. How does it compare with the true tail $P(X \ge t)$ for large $t$?

### CI.4 🟡 A/B test size
Two versions of a page convert at unknown rates around 5%. Using Bernstein, roughly how many visitors per version do you need so that each estimated rate is within 0.5 percentage points with probability 0.99? Compare with Hoeffding.

### CI.5 🟡 Poisson tails
For $X \sim \text{Poisson}(\mu)$, show $P(X \ge \mu + t) \le \exp\big(-\mu\,h(t/\mu)\big)$ with $h(u) = (1 + u)\log(1 + u) - u$. Is $X$ sub-Gaussian?

### CI.6 🟡 Median of means
You have $n = mk$ samples with variance $\sigma^2$ but possibly heavy tails. Split them into $k$ groups of $m$, average each, and take the median. Show that $P(|\text{median} - \mu| > 2\sigma/\sqrt m) \le e^{-k/8}$. *Hint:* each group mean is off with probability at most $\tfrac14$ by Chebyshev; the median is off only if half the groups are.

### CI.7 🟡 Random signs and random walks
Let $S_n$ be a simple random walk ($\pm1$ steps). Bound $P(S_n \ge a)$ and find the scale of $a$ at which the bound is $1/n$.

### CI.8 🟡 Finite hypothesis classes
A finite class $\mathcal H$ of classifiers is evaluated on $n$ i.i.d. examples. Show that with probability $1 - \delta$, every $h \in \mathcal H$ has $|\widehat{\text{err}}(h) - \text{err}(h)| \le \sqrt{\ln(2|\mathcal H|/\delta)/(2n)}$.

### CI.9 🟣 Sub-Gaussian implies small moments
If $X$ is centred and sub-Gaussian with proxy $\sigma^2$, show $\operatorname{Var}X \le \sigma^2$. *Hint:* expand both sides of $\mathbb E e^{\lambda X} \le e^{\lambda^2\sigma^2/2}$ near $\lambda = 0$.

### CI.10 🟣 Hoeffding's lemma, the convexity proof
For $X \in [a, b]$ with mean 0, use convexity of $e^{\lambda x}$ to show $\mathbb E e^{\lambda X} \le \frac{b}{b - a}e^{\lambda a} - \frac{a}{b-a}e^{\lambda b}$, and then that the log of the right side is at most $\lambda^2(b - a)^2/8$.

### CI.11 🟣 McDiarmid, applied
$n$ balls are thrown into $n$ bins independently and uniformly. Let $E$ be the number of empty bins. Use the bounded-differences inequality to show $P(|E - \mathbb E E| \ge t) \le 2e^{-2t^2/n}$, and compute $\mathbb E E$.

### CI.12 🔴 Chebyshev is sharp, Hoeffding isn't
For each $n$, exhibit i.i.d. variables in $[0, 1]$ with variance $\sigma^2$ for which $P(\bar X_n - \mu \ge t)$ is close to Hoeffding's bound, or explain why Hoeffding can never be tight for fixed $t$ as $n \to \infty$ unless $\sigma^2 = \tfrac14$.

### CI.13 🔴 The norm of a Gaussian vector
For $Z \sim N(0, I_d)$, show $P\big(|\,\|Z\|^2/d - 1| \ge \varepsilon\big) \le 2e^{-d(\varepsilon^2 - \varepsilon^3)/4}$, and deduce that $\|Z\|$ is within $\sqrt d(1 \pm \varepsilon)$ with high probability. What does this say about where the mass of a high-dimensional Gaussian is?

### CI.14 🔁 UCB from Hoeffding
In <a href="/rl/foundations/bandits/">bandits</a>, UCB plays the arm maximising $\bar X_a + \sqrt{2\ln t/n_a}$. Show that with this width, the probability that the true mean exceeds the upper confidence bound at time $t$ is at most $t^{-4}$ for a fixed arm and fixed $n_a$.

### CI.15 💻 Five bounds, one picture
Reproduce the tour's figure: for $n = 100$ and $n = 2000$, $p \in \{0.5, 0.01\}$, plot $\log_{10}$ of the exact tail $P(\bar X_n - p \ge t)$ together with the Chebyshev, Hoeffding, Bernstein and Chernoff-KL bounds. For which $(n, p, t)$ is Chebyshev the best of the four?

---

## Solutions

<details><summary>CI.1</summary>

$2e^{-2 \cdot 400 \cdot 0.01} = 2e^{-8} \approx 6.7 \times 10^{-4}$.

</details>

<details><summary>CI.2</summary>

$2e^{-2nw^2} = \delta$ gives $w = \sqrt{\ln(2/\delta)/(2n)}$. For $n = 1000$, $\delta = 0.05$: $w = \sqrt{3.689/2000} = 0.0429$. CLT: $1.96 \times 0.5/\sqrt{1000} = 0.0310$. Hoeffding pays about 38% extra width for a guarantee that holds at every $n$.

</details>

<details><summary>CI.3</summary>

$\mathbb E e^{\lambda X} = e^{\lambda^2\sigma^2/2}$, so the infimum of $e^{-\lambda t + \lambda^2\sigma^2/2}$ is at $\lambda = t/\sigma^2$, giving $e^{-t^2/2\sigma^2}$. The true tail is $\sim \frac{\sigma}{t\sqrt{2\pi}}e^{-t^2/2\sigma^2}$: same exponent, off by a factor of order $t/\sigma$.

</details>

<details><summary>CI.4</summary>

Two-sided Bernstein with $\sigma^2 \approx 0.0475$, $c = 1$, $t = 0.005$, union over 2 versions: $4\exp\big(-\frac{n \cdot 2.5\times10^{-5}}{0.095 + 0.00333}\big) \le 0.01$ gives $n \ge \frac{\ln 400 \times 0.0983}{2.5\times10^{-5}} \approx 23{,}600$. Hoeffding: $n \ge \ln 400/(2 \cdot 2.5\times10^{-5}) \approx 119{,}800$, five times more.

</details>

<details><summary>CI.5</summary>

$\mathbb E e^{\lambda X} = e^{\mu(e^\lambda - 1)}$. Chernoff: $\exp(-\lambda(\mu + t) + \mu(e^\lambda - 1))$, minimised at $e^\lambda = 1 + t/\mu$, giving $\exp(-\mu h(t/\mu))$. Since $h(u) \sim u\log u$ for large $u$, the tail decays like $e^{-t\log t}$, faster than exponential but slower than $e^{-ct^2}$; and the MGF bound $e^{\mu(e^\lambda - 1 - \lambda)}$ is not $\le e^{C\lambda^2}$ for large $\lambda$. So Poisson is not sub-Gaussian (it is sub-exponential).

</details>

<details><summary>CI.6</summary>

A group mean has variance $\sigma^2/m$, so by Chebyshev it is off by more than $2\sigma/\sqrt m$ with probability at most $\tfrac14$. The median is off only if at least $k/2$ group means are off. The number off is Binomial($k$, $\le\tfrac14$); by Hoeffding, $P(\text{at least } k/2) \le e^{-2k(1/4)^2} = e^{-k/8}$. So $k = 8\ln(1/\delta)$ groups give sub-Gaussian-quality confidence from only a finite variance.

</details>

<details><summary>CI.7</summary>

Steps are sub-Gaussian with proxy 1, so $S_n$ has proxy $n$ and $P(S_n \ge a) \le e^{-a^2/2n}$. This is $1/n$ at $a = \sqrt{2n\ln n}$: the walk rarely strays beyond $\sqrt{n\log n}$ (the law of the iterated logarithm sharpens this to $\sqrt{2n\log\log n}$ infinitely often).

</details>

<details><summary>CI.8</summary>

For each $h$, two-sided Hoeffding gives $P(|\widehat{\text{err}}(h) - \text{err}(h)| > \varepsilon) \le 2e^{-2n\varepsilon^2}$. Union bound over $|\mathcal H|$ hypotheses: $\le 2|\mathcal H|e^{-2n\varepsilon^2}$. Set equal to $\delta$ and solve for $\varepsilon$.

</details>

<details><summary>CI.9</summary>

$\mathbb E e^{\lambda X} = 1 + \lambda^2\operatorname{Var}X/2 + o(\lambda^2)$ (the linear term vanishes as $\mathbb E X = 0$) and $e^{\lambda^2\sigma^2/2} = 1 + \lambda^2\sigma^2/2 + o(\lambda^2)$. Dividing the inequality by $\lambda^2$ and letting $\lambda \to 0$ gives $\operatorname{Var}X \le \sigma^2$.

</details>

<details><summary>CI.10</summary>

Writing $x = \frac{b - x}{b - a}a + \frac{x - a}{b - a}b$, convexity gives $e^{\lambda x} \le \frac{b - x}{b-a}e^{\lambda a} + \frac{x-a}{b-a}e^{\lambda b}$; take expectations with $\mathbb E X = 0$. Let $\theta = -a/(b-a)$ and $u = \lambda(b - a)$; the log of the right side is $L(u) = -\theta u + \log(1 - \theta + \theta e^u)$. Then $L(0) = L'(0) = 0$ and $L''(u) = \rho(1 - \rho) \le \tfrac14$ where $\rho = \theta e^u/(1 - \theta + \theta e^u)$. Taylor: $L(u) \le u^2/8$.

</details>

<details><summary>CI.11</summary>

$E$ is a function of the $n$ independent ball positions, and moving one ball changes the number of empty bins by at most 1. McDiarmid with $c_i = 1$ gives $P(|E - \mathbb E E| \ge t) \le 2e^{-2t^2/n}$. $\mathbb E E = n(1 - 1/n)^n \approx n/e$. So $E = n/e \pm O(\sqrt n)$.

</details>

<details><summary>CI.12</summary>

By Cramér, $\frac1n\log P(\bar X_n - \mu \ge t) \to -I(\mu + t)$, and for a $[0,1]$ variable with variance $\sigma^2$ the rate function satisfies $I(\mu + t) \approx t^2/2\sigma^2 > 2t^2$ for small $t$ when $\sigma^2 < \tfrac14$. So the true exponent is strictly larger than Hoeffding's $2t^2$ and the ratio bound/truth grows exponentially. Only Bernoulli($\tfrac12$)-like variables (variance $\tfrac14$, mass at the endpoints) make Hoeffding's exponent tight to second order.

</details>

<details><summary>CI.13</summary>

$\|Z\|^2 = \sum_{i=1}^d Z_i^2$ is exactly the $kQ$ of the χ² lemma with $k = d$. On the good event, $\|Z\|^2/d \in [1 - \varepsilon, 1 + \varepsilon]$, so $\|Z\| \in [\sqrt d\sqrt{1 - \varepsilon}, \sqrt d\sqrt{1+\varepsilon}] \subseteq [\sqrt d(1 - \varepsilon), \sqrt d(1 + \varepsilon)]$. The density is highest at the origin, yet almost all the mass is in a thin shell of radius $\sqrt d$: in high dimensions, "typical" and "most likely" points differ.

</details>

<details><summary>CI.14</summary>

For fixed $n_a = n$, one-sided Hoeffding gives $P(\mu_a > \bar X_a + w) \le e^{-2nw^2}$. With $w = \sqrt{2\ln t/n}$, $e^{-2n \cdot 2\ln t/n} = t^{-4}$. Summing over the possible values of $n_a \le t$ gives at most $t^{-3}$, which is summable over $t$: the key step in UCB's logarithmic regret.

</details>

<details><summary>CI.15</summary>

Use `scipy.stats.binom.sf(np.ceil(n*(p+t)) - 1, n, p)` for the exact tail and the formulas in §3 for the bounds. Chebyshev's $\sigma^2/(nt^2)$ beats Hoeffding's $e^{-2nt^2}$ only where both are weak: $nt^2$ small and the variance far below $\tfrac14$. At $p = 0.01$, $n = 100$, $t = 0.03$, Chebyshev gives 0.11 and Hoeffding 0.84, but Bernstein gives 0.10, and further out in $t$ every exponential bound wins. At $p = 0.5$ Chebyshev never wins in the useful range (at $n = 100$, $t = 0.03$ it is 2.8, a vacuous bound). So in practice: Hoeffding for balanced bounded variables, Bernstein or Chernoff-KL when the variance is small.

</details>
