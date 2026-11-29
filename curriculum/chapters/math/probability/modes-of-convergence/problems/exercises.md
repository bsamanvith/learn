# Exercises — Modes of convergence

🟢 warm-up · 🟡 core · 🔴 stretch · 🟣 proof · 🔁 callback · 💻 simulate. Solutions at the bottom.

---

### CV.1 🟢 A Cauchy sequence that converges
Let $Z$ be standard Cauchy and $X_n = Z/n$. In which of the four modes does $X_n \to 0$?

### CV.2 🟢 A discrete uniform limit
$X_n$ is uniform on $\{1/n, 2/n, \dots, n/n\}$. Show that $X_n$ converges in distribution and name the limit.
Can it converge in probability?

### CV.3 🟢 Rare large values
The $X_n$ are independent with $P(X_n = n) = 1/n^2$ and $X_n = 0$ otherwise. Decide convergence to 0
almost surely, in $L^1$ and in $L^2$.

### CV.4 🟡 Independent indicators
The $X_n$ are independent with $P(X_n = 1) = p_n = 1 - P(X_n = 0)$. Show that $X_n \to 0$ in probability if
and only if $p_n \to 0$, and almost surely if and only if $\sum p_n < \infty$. Give $p_n$ for which the first
holds and the second fails.

### CV.5 🟡 The maximum of uniforms
Let $M_n$ be the maximum of $n$ i.i.d. uniforms on $[0, 1]$. Show that $M_n \to 1$ almost surely, and find the
limit law of $n(1 - M_n)$.

### CV.6 🟡 Sums of limits
Show that if $X_n \xrightarrow{P} X$ and $Y_n \xrightarrow{P} Y$ then $X_n + Y_n \xrightarrow{P} X + Y$. Show by example that the same
statement fails for convergence in distribution.

### CV.7 🟡 The log-odds
For i.i.d. Bernoulli($p$) data with $0 < p < 1$, find the limit law of $\sqrt n\big(\operatorname{logit}\hat p - \operatorname{logit}p\big)$, where
$\operatorname{logit}x = \log\frac{x}{1 - x}$. Use it to write an approximate 95% interval for the log-odds.

### CV.8 🟡 Stabilising a proportion
Find a function $g$ such that $\sqrt n(g(\hat p) - g(p))$ has a limit variance that does not depend on $p$.

### CV.9 🟡 The monkey and HAMLET
Letters are typed independently and uniformly from 26. Show that the word HAMLET appears infinitely often
with probability 1. Why do you need disjoint blocks to apply the second Borel–Cantelli lemma?

### CV.10 🟣 A criterion for almost sure convergence
Prove that $X_n \to X$ almost surely if and only if $P\big(\sup_{m \ge n}\lvert X_m - X\rvert > \varepsilon\big) \to 0$ for every
$\varepsilon > 0$.

### CV.11 🟣 A metric for convergence in probability
Show that $d(X, Y) = \mathbb E\min(1, \lvert X - Y\rvert)$ is a metric on random variables (identified when equal
almost surely) and that $d(X_n, X) \to 0$ if and only if $X_n \xrightarrow{P} X$.

### CV.12 🟣 Scheffé's lemma
Suppose $X_n$ and $X$ have densities $f_n$ and $f$ with $f_n(x) \to f(x)$ for almost every $x$. Prove that
$\int\lvert f_n - f\rvert \to 0$, and deduce that $X_n \xrightarrow{d} X$.

### CV.13 🔴 Gaussian maxima
Let $Z_i$ be i.i.d. $N(0, 1)$ and $M_n = \max_{i \le n} Z_i$. Prove that $M_n/\sqrt{2\log n} \to 1$ almost surely.
You may use $\frac{t}{1 + t^2}\phi(t) \le P(Z > t) \le \frac{\phi(t)}{t}$ for $t > 0$.

### CV.14 🔁 The weak law from characteristic functions
Assume only that the $X_i$ are i.i.d. with $\mathbb E\lvert X_1\rvert < \infty$ and mean $\mu$. Using
$\varphi(t) = 1 + i\mu t + o(t)$ and Lévy's continuity theorem, prove that $\bar X_n \xrightarrow{P} \mu$. Which step uses
the fact that the limit is a constant?

### CV.15 💻 Coverage under skew
Simulate the coverage of the 95% $t$-interval for the mean of lognormal(0, 1) data at $n = 10, 100, 1000$.
Split the misses into the two sides. What does this say about "the CLT kicks in at $n = 30$"?

---

## Solutions

<details><summary>CV.1</summary>

For every $\omega$, $Z(\omega)/n \to 0$, so almost surely, hence in probability and in distribution. Not in any
$L^p$ with $p \ge 1$: $\mathbb E\lvert X_n\rvert = \infty$ for every $n$, because a Cauchy variable has no mean. $L^p$
convergence requires the $X_n$ to be in $L^p$ in the first place.

</details>

<details><summary>CV.2</summary>

$F_n(x) = \lfloor nx\rfloor/n$ for $0 \le x \le 1$, and $\lvert F_n(x) - x\rvert \le 1/n$, so $X_n \xrightarrow{d} U(0, 1)$. The
question of convergence in probability needs all the $X_n$ on one space. If they are independent, $X_n$
cannot converge in probability to anything: a limit would be tail-measurable, hence constant, but the
limit law is not a point mass. (Defined as $X_n = \lceil nU\rceil/n$ from a single uniform $U$, they converge
almost surely, to $U$.)

</details>

<details><summary>CV.3</summary>

$\sum P(X_n \ne 0) = \sum n^{-2} < \infty$, so by the first lemma $X_n = 0$ eventually: almost surely. $\mathbb E X_n = 1/n \to 0$:
in $L^1$. $\mathbb E X_n^2 = n^2/n^2 = 1$: not in $L^2$.

</details>

<details><summary>CV.4</summary>

$P(\lvert X_n\rvert > \varepsilon) = p_n$ for $\varepsilon < 1$, so in probability iff $p_n \to 0$. Almost sure convergence to 0
means $X_n = 1$ only finitely often. If $\sum p_n < \infty$, the first lemma gives it. If $\sum p_n = \infty$, the
second lemma (independence) gives $X_n = 1$ infinitely often almost surely. Example: $p_n = 1/n$.

</details>

<details><summary>CV.5</summary>

$P(1 - M_n > \varepsilon) = (1 - \varepsilon)^n$ is summable, so $M_n \to 1$ almost surely. For $x \ge 0$,
$P(n(1 - M_n) > x) = (1 - x/n)^n \to e^{-x}$, so the limit is Exp(1). At $n = 50$ and $x = 1$, exact $0.3642$,
limit $e^{-1} = 0.3679$, simulation $0.3626$.

</details>

<details><summary>CV.6</summary>

$\{\lvert X_n + Y_n - X - Y\rvert > \varepsilon\} \subseteq \{\lvert X_n - X\rvert > \varepsilon/2\} \cup \{\lvert Y_n - Y\rvert > \varepsilon/2\}$, and both
probabilities tend to 0. In distribution: $Z \sim N(0, 1)$, $X_n = Z$, $Y_n = -Z$, $X = Y = Z$. Then $X_n + Y_n = 0$,
but $X + Y = 2Z \sim N(0, 4)$.

</details>

<details><summary>CV.7</summary>

$\sqrt n(\hat p - p) \xrightarrow{d} N(0, p(1 - p))$ and $\operatorname{logit}'(p) = \frac1{p(1 - p)}$, so the delta method gives
$N\big(0, \frac1{p(1 - p)}\big)$. By Slutsky, $\operatorname{logit}\hat p \pm \frac{1.96}{\sqrt{n\hat p(1 - \hat p)}}$ is an
approximate 95% interval for the log-odds. Transforming its endpoints back gives an interval for $p$ that
stays inside $(0, 1)$.

</details>

<details><summary>CV.8</summary>

We need $g'(p)^2p(1 - p)$ constant, so $g'(p) = \frac{1}{2\sqrt{p(1 - p)}}$ and $g(p) = \arcsin\sqrt p$. Then
$\sqrt n(\arcsin\sqrt{\hat p} - \arcsin\sqrt p) \xrightarrow{d} N(0, \frac14)$.

</details>

<details><summary>CV.9</summary>

Let $B_k$ be the event that letters $6k + 1, \dots, 6k + 6$ spell HAMLET. These involve disjoint sets of
letters, so they are independent, each with probability $26^{-6}$, and $\sum_k P(B_k) = \infty$. The second lemma
gives infinitely many $B_k$ almost surely. Overlapping windows (positions $n, \dots, n + 5$ for every $n$)
are dependent, so the lemma does not apply to them directly; the disjoint blocks are a subfamily that it
does apply to.

</details>

<details><summary>CV.10</summary>

Let $D_\varepsilon = \{\lvert X_n - X\rvert > \varepsilon \text{ i.o.}\} = \bigcap_n B_n$ with $B_n = \{\sup_{m \ge n}\lvert X_m - X\rvert > \varepsilon\}$
decreasing. By continuity from above, $P(B_n) \to P(D_\varepsilon)$. The set where $X_n \not\to X$ is
$\bigcup_k D_{1/k}$. So $X_n \to X$ a.s. $\iff$ $P(D_{1/k}) = 0$ for all $k$ $\iff$ $P(D_\varepsilon) = 0$ for all
$\varepsilon$ (as $D_\varepsilon$ grows when $\varepsilon$ shrinks) $\iff$ $P(B_n) \to 0$ for every $\varepsilon$.

</details>

<details><summary>CV.11</summary>

Symmetry is clear; $d(X, Y) = 0$ iff $X = Y$ a.s.; the triangle inequality follows from
$\min(1, a + b) \le \min(1, a) + \min(1, b)$ for $a, b \ge 0$. If $X_n \xrightarrow{P} X$, then
$d(X_n, X) \le \varepsilon + P(\lvert X_n - X\rvert > \varepsilon)$, so $\limsup d \le \varepsilon$ for every $\varepsilon$. Conversely, for
$\varepsilon \le 1$, Markov gives $P(\lvert X_n - X\rvert > \varepsilon) \le d(X_n, X)/\varepsilon$.

</details>

<details><summary>CV.12</summary>

Since $\int f_n = \int f = 1$, $\int(f - f_n)^+ = \int(f - f_n)^-$, so $\int\lvert f - f_n\rvert = 2\int(f - f_n)^+$. Now
$0 \le (f - f_n)^+ \le f$, which is integrable, and $(f - f_n)^+ \to 0$ almost everywhere, so dominated convergence
gives $\int(f - f_n)^+ \to 0$. Then $\lvert P(X_n \in A) - P(X \in A)\rvert \le \int\lvert f_n - f\rvert \to 0$ for every Borel $A$,
which is much stronger than convergence in distribution (it is convergence in total variation).

</details>

<details><summary>CV.13</summary>

Let $a_n = \sqrt{2\log n}$. Upper bound: $P(Z_n > (1 + \varepsilon)a_n) \le \phi((1 + \varepsilon)a_n) \le n^{-(1 + \varepsilon)^2}$, which is
summable, so $Z_n \le (1 + \varepsilon)a_n$ eventually, and since $a_n \to \infty$ the finitely many earlier terms do
not matter: $\limsup M_n/a_n \le 1 + \varepsilon$. Lower bound: with $t = (1 - \varepsilon)a_n$,
$P(Z > t) \ge \frac{c}{\sqrt{\log n}}\,n^{-(1 - \varepsilon)^2}$, so

$$P(M_n \le t) = (1 - P(Z > t))^n \le \exp\big(-c\,n^{1 - (1 - \varepsilon)^2}/\sqrt{\log n}\big),$$

which is summable since $1 - (1 - \varepsilon)^2 > 0$. So $M_n > (1 - \varepsilon)a_n$ eventually.

</details>

<details><summary>CV.14</summary>

$\varphi_{\bar X_n}(t) = \varphi(t/n)^n = \big(1 + i\mu t/n + o(1/n)\big)^n \to e^{i\mu t}$, which is the characteristic
function of the constant $\mu$ and is continuous at 0. By Lévy's continuity theorem, $\bar X_n \xrightarrow{d} \mu$.
Convergence in distribution to a *constant* implies convergence in probability (§7.1). Only a first
moment is needed. See also [generating and characteristic functions](/math/probability/generating-functions-and-characteristic-functions/).

</details>

<details><summary>CV.15</summary>

[`sims/modes_of_convergence.py`](../sims/modes_of_convergence.py): coverage 0.839, 0.915 and 0.942 at
$n = 10, 100, 1000$. Almost all misses are on one side: at $n = 100$, 7.9% of intervals lie entirely below
the mean and 0.5% above. Skewed data makes $\bar X$ and $S$ positively correlated, so a low sample mean
comes with a small $S$ and a short interval. "$n = 30$ is enough" is a rule of thumb for mild skew; the
rate in the Berry–Esseen bound is $\mathbb E\lvert X - \mu\rvert^3/(\sigma^3\sqrt n)$, and the lognormal's large third
moment makes it slow.

</details>
