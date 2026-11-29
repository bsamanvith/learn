# Exercises — Martingales

🟢 warm-up · 🟡 core · 🔴 stretch · 🟣 proof · 🔁 callback · 💻 simulate. Solutions at the bottom.

---

### MG.1 🟢 Spot the martingale
For a fair $\pm1$ walk $S_n$ with its natural filtration, which are martingales? (a) $S_n^2$;
(b) $S_n^2 - n$; (c) $S_n^3$; (d) $S_n^3 - 3nS_n$; (e) $(-1)^n S_n$.

### MG.2 🟢 Spot the stopping time
Which are stopping times for the walk? (a) the first $n$ with $S_n = 5$; (b) the first $n$ with
$S_n = 5$, minus 1; (c) the first $n \ge 10$ with $S_n = 0$; (d) the time of the maximum of $S$ over
$[0, 100]$; (e) $\min(\tau_1, \tau_2)$ for two stopping times.

### MG.3 🟢 Fair ruin
A fair walk starts at 0 and stops at $-2$ or $8$. Find the probability of reaching 8 and the expected
number of steps.

### MG.4 🟡 Unfair ruin
Each step is $+1$ with probability $0.4$ and $-1$ with probability $0.6$. Starting at 0 and stopping at
$\pm5$, find the probability of reaching $+5$ and the expected duration. (Use $(q/p)^{S_n}$ and
$S_n - n(p - q)$.)

### MG.5 🟡 Waiting for patterns
For a fair coin, find the expected number of flips to see HTHT and THTT. Which comes first on average,
and does that mean it is more likely to appear first?

### MG.6 🟡 A biased urn
Pólya's urn starts with 2 red and 1 blue. Show that the probability of drawing $k$ reds in the first $n$
draws is $\frac{2(k+1)}{(n+1)(n+2)}$, and deduce that the limiting fraction red has density $2x$ on
$[0, 1]$. What is the probability the limit exceeds $\frac12$?

### MG.7 🟡 Wald with drift
A walk has steps $+1$ with probability $0.6$ and $-1$ with probability $0.4$. Let $\tau$ be the first
time it reaches $+10$. Assuming $\mathbb E\tau < \infty$, use Wald's identity to find $\mathbb E\tau$.

### MG.8 🟡 Azuma against the CLT
For a fair $\pm1$ walk, use Azuma to bound $P(S_n \ge 0.1n)$, and evaluate it at $n = 1000$. Compare with
the normal approximation.

### MG.9 🟣 Rules of conditional expectation
From the defining property, prove the tower property and that
$\mathbb E[ZX \mid \mathcal G] = Z\,\mathbb E[X \mid \mathcal G]$ for bounded $\mathcal G$-measurable $Z$ (first for indicators
$Z = \mathbf 1_B$, $B \in \mathcal G$).

### MG.10 🟣 Optional stopping
Prove that $M_{n \wedge \tau}$ is a martingale and deduce $\mathbb E M_\tau = \mathbb E M_0$ when $\tau \le N$. Then prove
it when $\mathbb E\tau < \infty$ and the increments are bounded by $K$.

### MG.11 🟣 Doob decomposition
Show that every adapted integrable process $X_n$ can be written uniquely as $X_n = X_0 + M_n + A_n$ with
$M$ a martingale, $M_0 = A_0 = 0$, and $A_n$ predictable ($\mathcal F_{n-1}$-measurable). Show that $A$ is
increasing exactly when $X$ is a submartingale. Find the decomposition of $S_n^2$.

### MG.12 🔴 Branching processes
In a Galton–Watson process each individual has an independent number of children with mean $\mu$ and
generating function $G$. Show that $Z_n/\mu^n$ is a martingale and that $q^{Z_n}$ is a martingale when
$G(q) = q$. Deduce that the extinction probability from one ancestor is the smallest root of $G(q) = q$
in $[0, 1]$, and compute it for Poisson(2) offspring.

### MG.13 🔴 Likelihood ratios go to zero
Let $X_i$ be i.i.d. from $p$, and $L_n = \prod_{i \le n} q(X_i)/p(X_i)$ with $q \ne p$. Show that $L_n$ is a
martingale with mean 1 that converges to 0 almost surely. Identify the rate $\frac1n\log L_n \to -c$ and
explain why $\mathbb E L_n = 1$ does not contradict it.

### MG.14 🔁 Hoeffding from McDiarmid
Show that McDiarmid's inequality for $f(x) = \frac1n\sum_i x_i$ with $x_i \in [0, 1]$ gives exactly
Hoeffding's inequality $P(\lvert\bar X - \mu\rvert \ge t) \le 2e^{-2nt^2}$. Then apply it to the number of
distinct values among $n$ draws from any distribution.

### MG.15 💻 Peeking and Ville
Simulate a fair coin for 2,000 flips, 20,000 times. (a) After each flip from the 10th onwards, run a
two-sided $z$-test of fairness at level 0.05, and reject the first time it rejects. Estimate the
false-alarm rate. (b) Instead reject when the likelihood ratio against $p = 0.6$ first exceeds 20.
Estimate the false-alarm rate and compare it with Ville's bound.

---

## Solutions

<details><summary>MG.1</summary>

With $\xi = \pm1$: (a) $\mathbb E[(S + \xi)^2 \mid \mathcal F_n] = S^2 + 1$: a submartingale, not a martingale. (b) Yes.
(c) $\mathbb E[(S + \xi)^3 \mid \mathcal F_n] = S^3 + 3S$: no. (d) $S^3 + 3S - 3(n+1)S = S^3 - 3nS$: yes.
(e) $\mathbb E[(-1)^{n+1}(S + \xi) \mid \mathcal F_n] = -(-1)^nS$: no (unless $S_n = 0$).

</details>

<details><summary>MG.2</summary>

(a) Yes. (b) No: deciding to stop at $n$ requires knowing $S_{n+1}$. (c) Yes. (d) No: it needs the whole
path to time 100. (e) Yes: $\{\min(\tau_1, \tau_2) \le n\} = \{\tau_1 \le n\} \cup \{\tau_2 \le n\} \in \mathcal F_n$.

</details>

<details><summary>MG.3</summary>

$P(\text{reach } 8) = 2/(2 + 8) = 0.2$ and $\mathbb E\tau = 2 \cdot 8 = 16$.

</details>

<details><summary>MG.4</summary>

Here $p = 0.4$, $q = 0.6$, $r = q/p = 1.5$. $r^{S_n}$ is a bounded martingale up to $\tau$, so
$1 = P r^5 + (1 - P)r^{-5}$ and $P = \frac{1 - r^{-5}}{r^5 - r^{-5}} = 0.116$. Then
$\mathbb E S_\tau = 5P - 5(1 - P) = -3.84$, and $S_n - n(p - q) = S_n + 0.2n$ is a martingale with bounded
increments; $\mathbb E\tau < \infty$ because each block of 10 steps exits with probability at least $0.4^{10}$.
So $\mathbb E\tau = \mathbb E S_\tau/(p - q) = 3.84/0.2 = 19.2$.

</details>

<details><summary>MG.5</summary>

HTHT: the prefixes equal to suffixes have lengths 2 (HT) and 4, so $\mathbb E\tau = 4 + 16 = 20$. THTT: lengths
1 (T) and 4, so $\mathbb E\tau = 2 + 16 = 18$. THTT has the shorter mean waiting time. Which appears first
is a different question: Conway's formula for Penney's game compares the overlaps of each pattern with
the other, and a shorter expected wait does not guarantee winning the race.

</details>

<details><summary>MG.6</summary>

A particular sequence with $k$ reds has probability $\frac{2 \cdot 3 \cdots (k+1)\cdot 1 \cdot 2 \cdots (n-k)}{3 \cdot 4 \cdots (n+2)} = \frac{(k+1)!\,(n-k)!\,2}{(n+2)!}$.
Multiplying by $\binom nk$ gives $\frac{2(k+1)}{(n+1)(n+2)}$. The fraction red after $n$ draws is
$\frac{k+2}{n+3} \approx k/n$, and $P(k/n \le x) \approx \sum_{k \le xn}\frac{2(k+1)}{n^2} \to x^2$, so the limit has
density $2x$, the Beta(2, 1) law. $P(\text{limit} > \frac12) = 1 - \frac14 = \frac34$.

</details>

<details><summary>MG.7</summary>

The mean step is $0.2$. Wald: $\mathbb E S_\tau = 0.2\,\mathbb E\tau$, and $S_\tau = 10$, so $\mathbb E\tau = 50$.

</details>

<details><summary>MG.8</summary>

$c_k = 1$, so $P(S_n \ge 0.1n) \le e^{-(0.1n)^2/(2n)} = e^{-n/200}$. At $n = 1000$: $e^{-5} = 0.0067$. The
normal approximation gives $1 - \Phi(0.1\sqrt{1000}) = 1 - \Phi(3.16) = 0.00078$. Azuma has the right
exponent, $t^2/2n$, but is loose by a polynomial factor.

</details>

<details><summary>MG.9</summary>

Tower: let $Y = \mathbb E[X \mid \mathcal H]$ and $A \in \mathcal G \subseteq \mathcal H$. Then
$\mathbb E[\mathbb E[Y \mid \mathcal G]\mathbf 1_A] = \mathbb E[Y\mathbf 1_A] = \mathbb E[X\mathbf 1_A]$, using the definition twice
($A \in \mathcal G$, then $A \in \mathcal H$). So $\mathbb E[Y \mid \mathcal G]$ satisfies the defining property of
$\mathbb E[X \mid \mathcal G]$. Taking out what is known: for $Z = \mathbf 1_B$ with $B \in \mathcal G$ and $A \in \mathcal G$,
$\mathbb E[\mathbf 1_B\mathbb E[X \mid \mathcal G]\mathbf 1_A] = \mathbb E[\mathbb E[X \mid \mathcal G]\mathbf 1_{A \cap B}] = \mathbb E[X\mathbf 1_{A \cap B}] = \mathbb E[\mathbf 1_BX\mathbf 1_A]$.
Extend to simple $Z$ by linearity, and to bounded $Z$ by uniform approximation and dominated
convergence.

</details>

<details><summary>MG.10</summary>

$M_{n \wedge \tau} = M_0 + \sum_{k \le n}\mathbf 1\{\tau \ge k\}(M_k - M_{k-1})$ and $\{\tau \ge k\} \in \mathcal F_{k-1}$, so
$\mathbb E[\mathbf 1\{\tau \ge k\}(M_k - M_{k-1}) \mid \mathcal F_{k-1}] = \mathbf 1\{\tau \ge k\}\cdot 0$. Hence $M_{n \wedge \tau}$ is a
martingale and $\mathbb E M_{n \wedge \tau} = \mathbb E M_0$. If $\tau \le N$, take $n = N$. If $\mathbb E\tau < \infty$ and the
increments are bounded by $K$, then $\lvert M_{n \wedge \tau}\rvert \le \lvert M_0\rvert + K\tau$, which is integrable;
$\tau < \infty$ a.s., so $M_{n \wedge \tau} \to M_\tau$, and dominated convergence gives $\mathbb E M_\tau = \mathbb E M_0$.

</details>

<details><summary>MG.11</summary>

Set $A_n = \sum_{k \le n}\mathbb E[X_k - X_{k-1} \mid \mathcal F_{k-1}]$ and $M_n = X_n - X_0 - A_n$. Then $A$ is predictable
and $\mathbb E[M_n - M_{n-1} \mid \mathcal F_{n-1}] = 0$. Uniqueness: if $M + A = M' + A'$, then $M - M' = A' - A$ is a
predictable martingale starting at 0, hence constant at 0. $A$ is increasing iff every
$\mathbb E[X_k - X_{k-1} \mid \mathcal F_{k-1}] \ge 0$, the submartingale condition. For $S_n^2$: $A_n = n$ and
$M_n = S_n^2 - n$.

</details>

<details><summary>MG.12</summary>

$\mathbb E[Z_{n+1} \mid \mathcal F_n] = \mu Z_n$, so $Z_n/\mu^n$ is a martingale. $\mathbb E[q^{Z_{n+1}} \mid \mathcal F_n] = G(q)^{Z_n} = q^{Z_n}$.
For the smallest root $q \in [0, 1]$, $q^{Z_n}$ is a bounded martingale, so it converges, and $Z_n$ either
dies out or tends to infinity (a process that does not die cannot settle at a positive value), so
$q^{Z_n} \to \mathbf 1\{\text{extinction}\}$. Bounded convergence gives $P(\text{extinction}) = \mathbb E q^{Z_0} = q$. For
Poisson(2), $G(s) = e^{2(s-1)}$, and $q = e^{2(q-1)}$ gives $q = 0.203$.

</details>

<details><summary>MG.13</summary>

$\mathbb E[q(X)/p(X)] = \int q = 1$, so $L_n$ is a product of independent mean-one factors: a non-negative
martingale, which converges a.s. By the strong law,
$\frac1n\log L_n \to \mathbb E_p\log\frac qp = -\mathrm{KL}(p\,\Vert\,q) < 0$, so $L_n \to 0$ exponentially fast,
at rate equal to the KL divergence. $\mathbb E L_n = 1$ is kept up by rare samples with enormous ratios:
the family $\{L_n\}$ is not uniformly integrable, so a.s. convergence to 0 does not imply convergence of
expectations.

</details>

<details><summary>MG.14</summary>

Changing one $x_i$ moves the mean by at most $c_i = 1/n$, so $\sum c_i^2 = 1/n$, and McDiarmid gives
$2e^{-2t^2/(1/n)} = 2e^{-2nt^2}$, which is Hoeffding. The number of distinct values $D$ among $n$ draws changes
by at most 1 when one draw changes, so $P(\lvert D - \mathbb E D\rvert \ge t) \le 2e^{-2t^2/n}$, whatever the
distribution and however hard $\mathbb E D$ is to compute.

</details>

<details><summary>MG.15</summary>

(a) The repeated $z$-test rejects a fair coin in about 51% of runs by 2,000 flips (0.511 in [`sims/martingales.py`](../sims/martingales.py)),
and the rate keeps climbing with $n$, by the law of the iterated logarithm. (b) The likelihood-ratio rule
rejects in about 4.5% of runs (0.0445 in
[`sims/martingales.py`](../sims/martingales.py)), below Ville's bound of $1/20 = 0.05$.

</details>
