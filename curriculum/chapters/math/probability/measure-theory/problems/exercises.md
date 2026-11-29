# Exercises — Measure-theoretic probability

🟢 warm-up · 🟡 core · 🔴 stretch · 🟣 proof · 🔁 callback · 💻 simulate. Solutions at the bottom.

---

### ME.1 🟢 A small σ-algebra
Let $A, B \subseteq \Omega$ be two events with all four of $A \cap B$, $A \cap B^c$, $A^c \cap B$, $A^c \cap B^c$
non-empty. How many sets are in $\sigma(\{A, B\})$? Describe them.

### ME.2 🟢 Algebra or σ-algebra?
On $\Omega = \mathbb N$, is the collection of finite sets and their complements a σ-algebra? On $\Omega = \mathbb R$,
is the collection of countable sets and their complements a σ-algebra?

### ME.3 🟢 A mixed law
A waiting time is 0 with probability 0.3 and otherwise Uniform$(1, 3)$. Find $\mathbb E T$ and $\mathbb E T^2$, and
say with respect to which measure it has a density.

### ME.4 🟡 Continuity of probability
Show that $P(X > n) \to 0$ for any real random variable $X$, and that $F(x) = P(X \le x)$ is right-continuous.
Where does left-continuity fail?

### ME.5 🟡 Series of indicators
For $U$ uniform on $(0, 1)$, let $N = \sum_{k \ge 1}\mathbf 1\{U < 2^{-k}\}$. Compute $\mathbb E N$ in two ways: with
the monotone convergence theorem, and by identifying $N$.

### ME.6 🟡 Fatou can be strict
Give $X_n \ge 0$ with $\mathbb E\liminf X_n = 0$ and $\liminf\mathbb E X_n = 1$. Then show that Fatou's lemma can fail
without $X_n \ge 0$.

### ME.7 🟡 Dominated convergence at work
If $\mathbb E\lvert X\rvert < \infty$, show that $\lim_{n \to \infty}\mathbb E[n\sin(X/n)] = \mathbb E X$, naming the dominating
function. Then show that $\frac d{dt}\mathbb E e^{tX} = \mathbb E[Xe^{tX}]$ for $t$ in the interior of
$\{t : \mathbb E e^{tX} < \infty\}$.

### ME.8 🟡 Importance weights that blow up
Let $P = $ Exponential(1) and $Q = $ Exponential$(\lambda)$. Find $dP/dQ$, show that
$\mathbb E_Q[(dP/dQ)^2] = \frac1{\lambda(2 - \lambda)}$ for $0 < \lambda < 2$ and $\infty$ for $\lambda \ge 2$, and find the $\lambda$
that minimises it.

### ME.9 🟣 Continuity from countable additivity
Prove that countable additivity implies $P(A_n) \uparrow P(A)$ for $A_n \uparrow A$ and $P(A_n) \downarrow P(A)$ for
$A_n \downarrow A$. Conversely, show that a finitely additive $P$ that is continuous from below is countably
additive.

### ME.10 🟣 Borel–Cantelli
Prove both Borel–Cantelli lemmas. Use them to show that for i.i.d. Exponential(1) variables,
$\limsup_n X_n/\log n = 1$ almost surely.

### ME.11 🟣 From MCT to DCT
Prove Fatou's lemma from the monotone convergence theorem, and dominated convergence from Fatou's lemma.

### ME.12 🔴 The Cantor distribution
Let $X = \sum_{k \ge 1}2B_k/3^k$ with i.i.d. fair bits $B_k$. Show that $P(X = x) = 0$ for every $x$, that $X$ lies in
the Cantor set with probability 1, and that the Cantor set has Lebesgue measure 0, so $X$ has no density.
Use $X \overset d= (2B_1 + X')/3$ to find $\mathbb E X$ and $\operatorname{Var}X$.

### ME.13 🔴 The typewriter
List the intervals $[0, 1], [0, \frac12], [\frac12, 1], [0, \frac13], \ldots$ and let $X_n$ be the indicator that a
uniform $U$ lies in the $n$-th interval. Show that $X_n \to 0$ in probability and in $L^1$ but $X_n(\omega)$
converges for no $\omega$. Find a subsequence that converges almost surely.

### ME.14 🔁 KL and support
Let $P = $ Uniform$(0, 2)$ and $Q = $ Uniform$(0, 1)$. Compute $\mathrm{KL}(Q \Vert P)$ and $\mathrm{KL}(P \Vert Q)$, and say
what each answer means for a model $Q$ fitted to data from $P$ (or the reverse).

### ME.15 💻 Rare events by change of measure
Estimate $P(X > 4) = 3.17 \times 10^{-5}$ for $X \sim N(0, 1)$ with 100,000 draws, (a) by plain Monte Carlo
and (b) by sampling $Y \sim N(4, 1)$ and averaging $\frac{dP}{dQ}(Y)\mathbf 1\{Y > 4\}$. Compare the relative
errors.

---

## Solutions

<details><summary>ME.1</summary>

The four intersections are the atoms; every set in $\sigma(\{A, B\})$ is a union of some of them, and every
such union is in it. So there are $2^4 = 16$ sets, from $\emptyset$ to $\Omega$, including $A$, $B$, $A \cup B$,
$A \triangle B$ and their complements.

</details>

<details><summary>ME.2</summary>

The finite/cofinite collection is an algebra but not a σ-algebra: $\{0\}, \{2\}, \{4\}, \ldots$ are in it but
their union, the even numbers, is neither finite nor cofinite. The countable/co-countable collection on
$\mathbb R$ is a σ-algebra, since a countable union of countable sets is countable, and if any set in the
union is co-countable, so is the union.

</details>

<details><summary>ME.3</summary>

$\mathbb E T = 0.7 \cdot 2 = 1.4$ and $\mathbb E T^2 = 0.7 \cdot \frac{1^2 + 1\cdot 3 + 3^2}{3} = 0.7 \cdot \frac{13}3 = 3.03$. It has a
density with respect to $\delta_0 + \lambda$: 0.3 at 0, and $0.35$ on $(1, 3)$.

</details>

<details><summary>ME.4</summary>

$\{X > n\} \downarrow \emptyset$, so $P(X > n) \downarrow 0$ by continuity from above. For $x_n \downarrow x$,
$\{X \le x_n\} \downarrow \{X \le x\}$, so $F(x_n) \downarrow F(x)$. For $x_n \uparrow x$, $\{X \le x_n\} \uparrow \{X < x\}$,
so $F(x-) = P(X < x)$, which differs from $F(x)$ by $P(X = x)$: left-continuity fails exactly at atoms.

</details>

<details><summary>ME.5</summary>

MCT for series: $\mathbb E N = \sum_k P(U < 2^{-k}) = \sum_k 2^{-k} = 1$. Directly, $N = \lfloor\log_2(1/U)\rfloor$, and
$P(N \ge k) = 2^{-k}$, so $N$ is geometric on $\{0, 1, \ldots\}$ with mean $\sum_{k \ge 1}P(N \ge k) = 1$.

</details>

<details><summary>ME.6</summary>

$X_n = n\mathbf 1\{U < 1/n\}$: $\liminf X_n = 0$ but $\mathbb E X_n = 1$. Without positivity take $X_n = -n\mathbf 1\{U < 1/n\}$:
$\mathbb E\liminf X_n = 0 > -1 = \liminf\mathbb E X_n$.

</details>

<details><summary>ME.7</summary>

$n\sin(X/n) \to X$ pointwise, and $\lvert n\sin(X/n)\rvert \le \lvert X\rvert$, which is integrable, so DCT applies.
For the second part, fix $t$ with $[t - 2\delta, t + 2\delta]$ inside the domain. For $\lvert h\rvert < \delta$, the mean value
theorem bounds the difference quotient $(e^{(t+h)X} - e^{tX})/h$ by $\lvert X\rvert e^{(t + \delta)X} + \lvert X\rvert e^{(t - \delta)X}$,
and $\lvert x\rvert e^{sx} \le \delta^{-1}(e^{(s + \delta)x} + e^{(s - \delta)x})$, which is integrable. So DCT lets the
derivative pass inside.

</details>

<details><summary>ME.8</summary>

$\frac{dP}{dQ}(x) = \frac{e^{-x}}{\lambda e^{-\lambda x}} = \frac1\lambda e^{-(1 - \lambda)x}$. Then
$\mathbb E_Q[w^2] = \int_0^\infty\frac1{\lambda^2}e^{-2(1-\lambda)x}\lambda e^{-\lambda x}dx = \frac1\lambda\int_0^\infty e^{-(2 - \lambda)x}dx = \frac1{\lambda(2 - \lambda)}$
for $\lambda < 2$, and $\infty$ otherwise. $\lambda(2 - \lambda)$ is maximised at $\lambda = 1$, where $w = 1$: the best
proposal for the weights alone is $P$ itself. A proposal with lighter tails than $P$ gives infinite-variance
weights.

</details>

<details><summary>ME.9</summary>

For $A_n \uparrow A$, write $A = A_1 \sqcup (A_2 \setminus A_1) \sqcup \cdots$; countable additivity gives
$P(A) = \lim_n\sum_{k \le n}P(A_k \setminus A_{k-1}) = \lim_nP(A_n)$. For $A_n \downarrow A$ apply this to complements.
Conversely, for disjoint $B_i$, $A_n = \bigcup_{i \le n}B_i \uparrow \bigcup_iB_i$, and finite additivity plus continuity give
$P(\bigcup B_i) = \lim\sum_{i \le n}P(B_i)$.

</details>

<details><summary>ME.10</summary>

See §7.3 for the proofs. For exponentials, $P(X_n > c\log n) = n^{-c}$. If $c > 1$ the sum converges, so
$X_n \le c\log n$ eventually and $\limsup X_n/\log n \le c$. If $c = 1$, the sum $\sum 1/n$ diverges and the
events are independent, so $X_n > \log n$ infinitely often and $\limsup \ge 1$. Taking $c \downarrow 1$ along a
sequence gives exactly 1.

</details>

<details><summary>ME.11</summary>

See §7.2: $\inf_{k \ge n}X_k$ increases to $\liminf X_n$ and is below each $X_k$, $k \ge n$, so MCT gives Fatou.
For DCT, apply Fatou to $2Y - \lvert X_n - X\rvert \ge 0$.

</details>

<details><summary>ME.12</summary>

For fixed $x$, the event $X = x$ pins the bits (up to a countable ambiguity that does not occur for these
digits 0 and 2), and any particular infinite bit sequence has probability $\lim 2^{-k} = 0$. $X$ has only digits
0 and 2 in base 3, so it lies in the Cantor set $C = \bigcap_kC_k$, where $C_k$ is a union of $2^k$ intervals of
length $3^{-k}$, total $(2/3)^k \to 0$. A density $f$ would give $1 = P(X \in C) = \int_Cf = 0$. From
$X = (2B_1 + X')/3$: $\mathbb E X = (1 + \mathbb E X)/3$, so $\mathbb E X = \frac12$. And $V = \frac{4}{9}\cdot\frac14 + \frac V9$, so
$V = \frac18$.

</details>

<details><summary>ME.13</summary>

The $n$-th interval has length $\ell_n \to 0$, so $P(X_n = 1) = \mathbb E X_n = \ell_n \to 0$: convergence in probability and in
$L^1$. But every $\omega$ lies in at least one interval at every resolution, so $X_n(\omega) = 1$ infinitely often
and $= 0$ infinitely often. The subsequence of intervals $[0, 1/m]$ (one per resolution) converges to 0 for
every $\omega > 0$, hence almost surely.

</details>

<details><summary>ME.14</summary>

$Q \ll P$ with $dQ/dP = 2$ on $(0, 1)$, so $\mathrm{KL}(Q \Vert P) = \int_0^1\log 2\,dx = \log 2$. $P \not\ll Q$ (the set
$(1, 2)$ has $Q$-probability 0 and $P$-probability $\frac12$), so $\mathrm{KL}(P \Vert Q) = \infty$. A model $Q$ fitted by
maximum likelihood to data from $P$ minimises $\mathrm{KL}(P \Vert Q)$, so it must cover all of the data's support:
any data point outside the model's support has likelihood 0.

</details>

<details><summary>ME.15</summary>

[`sims/measure_theory.py`](../sims/measure_theory.py): plain Monte Carlo sees about 3 hits in 100,000
draws (4 in the seeded run, an estimate of $4.0 \times 10^{-5}$ with relative error about 56%). Importance
sampling gives $3.14 \times 10^{-5} \pm 0.02 \times 10^{-5}$, a relative error of 0.7%, roughly 80 times smaller.

</details>
