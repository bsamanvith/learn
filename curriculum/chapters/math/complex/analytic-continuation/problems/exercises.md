# Exercises ZC: Analytic continuation and the zeta function

🟢 warm-up · 🟡 core · 🔴 stretch · 🟣 proof · 🔁 callback · 💻 code. Solutions at the bottom.

---

### ZC.1 🟢 Determined by a sequence
Is there an entire function $f$ with $f(\frac1n) = \frac n{n + 1}$ for all $n \ge 1$? Is there one holomorphic on $\mathbb C\setminus\{-1\}$?

### ZC.2 🟢 Not determined
Give two different entire functions that agree at every integer.

### ZC.3 🟢 Values
Use $\zeta(1 - 2k) = -B_{2k}/2k$ with $B_6 = \frac1{42}$ to find $\zeta(-5)$, and use the functional equation to find the order of the zero of $\zeta$ at $s = -4$.

### ZC.4 🟡 Re-expansion
Re-expand $\frac1{1 - z}$ about $c = i$. What is the radius of the new disc, and does it contain $z = -1$?

### ZC.5 🟡 Square roots around a loop
Show that continuing $\sqrt z$ (principal branch at 1) once around the unit circle gives $-\sqrt z$, and twice gives $\sqrt z$.

### ZC.6 🟡 The eta function
Show that $\eta(s) = (1 - 2^{1-s})\zeta(s)$ for $\mathrm{Re}\,s > 1$, and use it to show $\zeta(s) < 0$ for real $0 < s < 1$.

### ZC.7 🟡 Odd squares
Show that $\sum_{n\text{ odd}}n^{-s} = (1 - 2^{-s})\zeta(s)$ and evaluate it at $s = 2$.

### ZC.8 🟣 Infinitely many primes
Use the Euler product and $\zeta(s) \to \infty$ as $s \to 1^+$ to prove there are infinitely many primes, and that $\sum_p\frac1p$ diverges.

### ZC.9 🟣 Gamma continued
Prove that $\Gamma$ extends to a meromorphic function on $\mathbb C$ with simple poles at $0, -1, -2, \ldots$, and compute the residue at $-n$.

### ZC.10 🟣 Symmetric zeros
Prove that the nontrivial zeros of $\zeta$ are symmetric about the real axis and about the critical line.

### ZC.11 🔴 Natural boundary
Show that $f(z) = \sum_{n\ge0}z^{2^n}$ cannot be continued to any open set meeting the unit circle.

### ZC.12 🔁 Logarithm and residues
Show that continuing $\log z$ once around 0 adds $\oint\frac{dz}z = 2\pi i$, and relate this to the residue of $\frac1z$. (See [Residues](/math/complex/residues/).)

### ZC.13 🟡 Euler's evaluation
Prove $\zeta(2) = \frac{\pi^2}6$ by comparing $\frac{\sin\pi z}{\pi z} = \prod_{n\ge1}(1 - \frac{z^2}{n^2})$ with the Taylor series of $\sin$. Which step needs complex analysis?

### ZC.14 💻 Finding zeros
Implement $\zeta$ by Euler–Maclaurin summation and Hardy's $Z(t)$, and find all zeros $\frac12 + it$ with $0 < t < 50$.

### ZC.15 🔴 The pole and Euler's constant
Show that $\zeta(s) - \frac1{s - 1} \to \gamma$ as $s \to 1$, where $\gamma = \lim(1 + \frac12 + \cdots + \frac1N - \log N)$.

---

## Solutions

<details><summary>ZC.1</summary>

$\frac n{n + 1} = \frac1{1 + 1/n}$, so $f$ agrees with $\frac1{1 + z}$ on $\{\frac1n\}$, which accumulates at $0$. But $\frac1{1 + z}$ has a pole at $-1$, so no entire $f$ can agree with it on a set accumulating at 0
(they would agree on $\mathbb C\setminus\{-1\}$, and $f$ would be unbounded near $-1$). So there is no such entire function, but on $\mathbb C\setminus\{-1\}$ there is exactly one, $\frac1{1 + z}$.
</details>

<details><summary>ZC.2</summary>

$0$ and $\sin\pi z$, or $z$ and $z + \sin\pi z$. The integers have no limit point in $\mathbb C$, so the identity theorem doesn't apply.
</details>

<details><summary>ZC.3</summary>

$\zeta(-5) = -\frac{B_6}6 = -\frac1{252}$. At $s = -4$: $\zeta(s) = 2^s\pi^{s-1}\sin\frac{\pi s}2\Gamma(1 - s)\zeta(1 - s)$, where $\sin\frac{\pi s}2$ has a simple zero at $-4$ and $\Gamma(5)\zeta(5) \ne 0$ is finite. A simple zero.
</details>

<details><summary>ZC.4</summary>

$\frac1{1 - z} = \sum\frac{(z - i)^n}{(1 - i)^{n+1}}$ for $|z - i| < |1 - i| = \sqrt2$. $|-1 - i| = \sqrt2$, so $-1$ is on the boundary, not inside. (Re-expanding again about a point such as $-\frac12 + \frac i2$ reaches it.)
</details>

<details><summary>ZC.5</summary>

Along $z = e^{i\theta}$, the continuous choice of $\sqrt z$ is $e^{i\theta/2}$. At $\theta = 2\pi$ it is $e^{i\pi} = -1 = -\sqrt1$; at $\theta = 4\pi$ it is $1$. In general the continuation is $\sqrt{|z|}e^{i\arg z/2}$ with $\arg$ varying continuously, so one loop adds $\pi$ to $\arg z/2$.
</details>

<details><summary>ZC.6</summary>

$\zeta(s) - \eta(s) = 2\sum(2n)^{-s} = 2^{1-s}\zeta(s)$. For real $0 < s < 1$, $\eta(s) = (1 - 2^{-s}) + (3^{-s} - 4^{-s}) + \cdots > 0$ (each bracket is positive), while $1 - 2^{1-s} < 0$ since $1 - s > 0$. So
$\zeta(s) = \eta(s)/(1 - 2^{1-s}) < 0$. In particular $\zeta$ has no zeros on $(0, 1)$.
</details>

<details><summary>ZC.7</summary>

$\zeta(s) = \sum_{\text{odd}}n^{-s} + \sum(2m)^{-s} = \sum_{\text{odd}}n^{-s} + 2^{-s}\zeta(s)$. At $s = 2$: $\frac34\cdot\frac{\pi^2}6 = \frac{\pi^2}8$.
</details>

<details><summary>ZC.8</summary>

If there were finitely many primes, $\prod_p(1 - p^{-s})^{-1}$ would stay bounded as $s \to 1^+$, but $\zeta(s) \ge \sum_{n\le N}n^{-s} \to \sum_{n\le N}\frac1n$, unbounded in $N$. For the divergence: $\log\zeta(s) = \sum_p\sum_k\frac{p^{-ks}}k = \sum_pp^{-s} + O(1)$
(the $k \ge 2$ terms sum to at most $\sum_p\frac1{p(p - 1)} < 1$). Since $\log\zeta(s) \to \infty$, $\sum_pp^{-s} \to \infty$ as $s \to 1^+$, so $\sum\frac1p = \infty$.
</details>

<details><summary>ZC.9</summary>

For $\mathrm{Re}\,s > 0$, integration by parts gives $\Gamma(s + 1) = s\Gamma(s)$. Define $\Gamma(s) = \frac{\Gamma(s + n + 1)}{s(s + 1)\cdots(s + n)}$ on $\mathrm{Re}\,s > -n - 1$; it agrees with $\Gamma$ on $\mathrm{Re}\,s > 0$, so these definitions
are consistent (identity theorem) and give a meromorphic function with simple poles at $0, -1, \ldots$. Residue at $-n$: $\frac{\Gamma(1)}{(-n)(-n + 1)\cdots(-1)} = \frac{(-1)^n}{n!}$.
</details>

<details><summary>ZC.10</summary>

$\zeta(\overline s) = \overline{\zeta(s)}$: true for $\mathrm{Re}\,s > 1$ from the series, hence everywhere by the identity theorem (both sides are holomorphic in $s$ after conjugating twice). So zeros come in conjugate pairs.
The functional equation $\xi(s) = \xi(1 - s)$, with $\xi$'s zeros exactly the nontrivial zeros of $\zeta$ (the factor $\frac12s(s - 1)\Gamma(\frac s2)$ removes the pole and the trivial zeros), maps $\rho$ to $1 - \rho$. Combining, $\rho \mapsto 1 - \overline\rho$ is the reflection in the critical line.
</details>

<details><summary>ZC.11</summary>

$f(z) = z + f(z^2)$, so $f(z) = \sum_{n<m}z^{2^n} + f(z^{2^m})$. Let $\zeta_0 = e^{2\pi ik/2^m}$ and $z = r\zeta_0$, $r \to 1^-$: then $z^{2^n}$ for $n \ge m$ equals $r^{2^n}$, positive, and $f(z^{2^m}) = \sum_{n\ge m}r^{2^n} \to \infty$. So $|f| \to \infty$ along
the radius to every $2^m$-th root of unity. These are dense on the circle, so no continuation to a disc meeting the circle exists (it would be bounded near some such root).
</details>

<details><summary>ZC.12</summary>

Along a path, $\frac d{dt}\log\gamma(t) = \frac{\gamma'(t)}{\gamma(t)}$ for the continuously continued branch, so the total change of $\log$ along a closed loop around 0 is $\oint\frac{dz}z = 2\pi i\,\mathrm{Res}_0\frac1z\cdot(\text{winding number}) = 2\pi i$
per loop. The multivaluedness of $\log$ is the nonzero residue of its derivative.
</details>

<details><summary>ZC.13</summary>

The coefficient of $z^2$ in the product is $-\sum\frac1{n^2}$; in $\frac{\sin\pi z}{\pi z} = 1 - \frac{\pi^2z^2}6 + \cdots$ it is $-\frac{\pi^2}6$. The step needing complex analysis is the product formula: both sides are entire with the same simple zeros
$\pm1, \pm2, \ldots$, so their ratio is entire and zero-free, $e^{g(z)}$; showing $g$ is constant needs growth estimates (Hadamard factorisation) or a Liouville argument on the logarithmic derivatives.
</details>

<details><summary>ZC.14</summary>

See [`sims/zeta.py`](../sims/zeta.py): $t = 14.1347, 21.0220, 25.0109, 30.4249, 32.9351, 37.5862, 40.9187, 43.3271, 48.0052, 49.7738$, ten zeros, matching the Riemann–von Mangoldt estimate $N(50) \approx 9.4$ to within its error term.
</details>

<details><summary>ZC.15</summary>

For $\sigma > 1$, $\zeta(s) - \frac1{s - 1} = \sum_n\Big(n^{-s} - \int_n^{n+1}x^{-s}dx\Big)$. Each term is $O(|s|n^{-\sigma-1})$, so the series converges locally uniformly for $\sigma > 0$ and its limit at $s = 1$ is $\sum_n\big(\frac1n - \log\frac{n+1}n\big) = \lim_N\big(H_N - \log(N + 1)\big) = \gamma$.
</details>
