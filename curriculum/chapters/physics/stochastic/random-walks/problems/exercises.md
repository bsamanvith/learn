# Exercises: random walks and diffusion

🟢 warm-up · 🟡 core · 🔴 stretch · 🟣 proof · 🔁 callback · 💻 code. Solutions at the bottom.

---

### RW.1 🟢 How far, how long
A molecule in air has mean free path 70 nm and mean speed 470 m/s. Treating it as a random walk, estimate $D$ and how long it takes to diffuse 1 m. Why does a smell cross a room much faster than that?

### RW.2 🟢 Exactly at zero
Find $P(S_{10} = 0)$ for the SRW exactly, and compare with $1/\sqrt{5\pi}$.

### RW.3 🟢 Check the heat kernel
Verify by differentiation that $G(x, t) = (4\pi Dt)^{-1/2}e^{-x^2/4Dt}$ solves $\partial_tG = D\,\partial_x^2G$.

### RW.4 🟡 The biased walk's equation
Derive $\partial_tp = -v\,\partial_xp + D\,\partial_x^2p$ for a walk stepping right with probability $p$, and find $v$ and $D$. Solve it from a point mass.

### RW.5 🟡 ⟨x²⟩ without solving
Multiply $\partial_tp = D\,\partial_x^2p$ by $x^2$, integrate over $x$, and integrate by parts to show $\frac{d}{dt}\langle x^2\rangle = 2D$. State the boundary assumptions.

### RW.6 🟡 Two dimensions as two one-dimensional walks
Show that if $(X_n, Y_n)$ is the SRW on $\mathbb Z^2$, then $U_n = X_n + Y_n$ and $V_n = X_n - Y_n$ are independent SRWs on $\mathbb Z$. Deduce $P(\text{at origin at } 2m) = \big(\binom{2m}{m}4^{-m}\big)^2$.

### RW.7 🟡 Ruin, both ways
Fair coin, start at 3, stop at 0 or 10. Find the probability of reaching 10 and the expected duration. Then with $p = 0.45$.

### RW.8 🟡 Reflection, counted
How many paths of 10 steps of $\pm1$ from 0 reach height 3 at some point and end at 2? Use the reflection principle, then check by a second method. (And why would the question be trivial with "end at 1"?)

### RW.9 🔁 The CLT, by characteristic functions
(From [limit theorems](/math/probability/limit-theorems/).) Show that $\mathbb E[e^{ikS_n/\sqrt n}] = \cos^n(k/\sqrt n) \to e^{-k^2/2}$, and say what this proves.

### RW.10 🔁 A chain with no stationary law
(From [Markov chains](/math/probability/markov-chains/).) Show that the SRW on $\mathbb Z$ has no stationary probability distribution, but that the counting measure $\pi(x) = 1$ is invariant. What does this say about the return time?

### RW.11 🔴 Ballot theorem
In an election A gets $a$ votes and B gets $b < a$, counted in random order. Show that the probability A is strictly ahead throughout the count is $(a - b)/(a + b)$.

### RW.12 🔴 Diffusion in a ball
Particles diffuse in 3-D from the centre of a sphere of radius $R$ and are absorbed at its surface. Show that the mean exit time is $R^2/6D$. (Use $\frac{d}{dt}\mathbb E\lVert x\rVert^2 = 6D$ and optional stopping.)

### RW.13 🟣 Recurrence implies infinitely many returns
Prove that if a walk returns to 0 with probability $F = 1$, it returns infinitely often with probability 1, and that if $F < 1$ the number of returns is geometric with mean $F/(1 - F)$.

### RW.14 🟣 The first-passage law
Prove $P(T_1 = 2m - 1) = \frac{1}{2m - 1}\binom{2m - 1}{m}2^{-(2m - 1)}$ for the SRW from 0, and deduce the generating function $\mathbb E[s^{T_1}] = \frac{1 - \sqrt{1 - s^2}}{s}$.

### RW.15 💻 Pólya by simulation
Simulate 2,000 SRWs in $d = 1, 2, 3$ for $10^4$ steps each and record the fraction that have returned. Compare with $1 - \binom{2m}{m}4^{-m}$ in 1-D and $0.3405$ in 3-D, and explain the slow 2-D convergence.

---

## Solutions

<details><summary>RW.1</summary>

A step of length $\ell = 70$ nm takes $\tau = \ell/v = 1.5\times10^{-10}$ s, so in 3-D $D \sim \ell^2/6\tau = \ell v/6 \approx 5.5\times10^{-6}$ m²/s (the measured value for small molecules in air is around $10^{-5}$ m²/s; the 1/6 vs 1/3 depends on how you average). Time to diffuse 1 m: $x^2/6D \approx 3\times10^4$ s, about 8 hours. Smells cross a room in seconds to minutes because of air currents: convection moves the whole parcel, and diffusion only has to do the last millimetres.

</details>

<details><summary>RW.2</summary>

$\binom{10}{5}2^{-10} = 252/1024 = 0.2461$. The asymptotic $1/\sqrt{\pi m}$ with $m = 5$ is $1/\sqrt{5\pi} = 0.2523$; the relative error is about $1/(8m) = 2.5\%$, matching the next term of Stirling's series.

</details>

<details><summary>RW.3</summary>

$\ln G = -\frac12\ln(4\pi Dt) - \frac{x^2}{4Dt}$, so $\partial_tG = G\big(-\frac1{2t} + \frac{x^2}{4Dt^2}\big)$, $\partial_xG = -\frac{x}{2Dt}G$, and $\partial_x^2G = G\big(\frac{x^2}{4D^2t^2} - \frac1{2Dt}\big)$. Multiply the last by $D$: equal to $\partial_tG$.

</details>

<details><summary>RW.4</summary>

$p(x, t + \tau) = p\,p(x - a, t) + q\,p(x + a, t)$. Expand: $\tau\partial_tp = -(p - q)a\,\partial_xp + \frac{a^2}2\partial_x^2p + \dots$. So $v = (p - q)a/\tau$, $D = a^2/2\tau$, in a limit where $p - q = O(a)$ so that $v$ stays finite. Moving into the frame $y = x - vt$ removes the drift, so the solution is $G(x - vt, t)$: a Gaussian whose centre moves at speed $v$ and whose variance grows like $2Dt$.

</details>

<details><summary>RW.5</summary>

$\frac{d}{dt}\int x^2p\,dx = D\int x^2\partial_x^2p\,dx = D[x^2\partial_xp]_{-\infty}^\infty - 2D\int x\,\partial_xp\,dx = -2D[xp]_{-\infty}^{\infty} + 2D\int p\,dx = 2D$, assuming $x^2\partial_xp \to 0$ and $xp \to 0$ at $\pm\infty$ (true for anything starting from compact support, since the heat kernel decays like a Gaussian). This proof needs no formula for $p$ and works for any initial condition.

</details>

<details><summary>RW.6</summary>

Each step of the 2-D walk is one of $(\pm1, 0)$, $(0, \pm1)$, which changes $(U, V)$ by $(+1, +1)$, $(-1, -1)$, $(+1, -1)$, $(-1, +1)$ respectively, each with probability $\frac14$. These are exactly the four combinations of independent $\pm1$ steps for $U$ and $V$. So $U$ and $V$ are independent 1-D SRWs, and the walk is at the origin iff both are at 0: $P = u_{2m}^2$.

</details>

<details><summary>RW.7</summary>

Fair: $P = 3/10$, $\mathbb ET = 3\times7 = 21$. With $p = 0.45$, $r = 0.55/0.45 = 1.2222$: $w = (1 - r^3)/(1 - r^{10}) = (1 - 1.8258)/(1 - 7.4505) = 0.1283$, and $\mathbb ET = \frac{3}{0.1} - \frac{10}{0.1}\times0.1283 = 30 - 12.83 = 17.2$. A 5% edge per flip cuts the chance of success from 30% to 13%.

</details>

<details><summary>RW.8</summary>

Reflection: paths that reach 3 and end at $b = 2$ correspond one-to-one with paths ending at $2\cdot3 - 2 = 4$, which need 7 up-steps: $\binom{10}{7} = 120$. Check by complement: all paths ending at 2 (6 up-steps) number $\binom{10}{6} = 210$; those that never reach 3 are counted by reflecting in the line $y = 3$ the other way, $\binom{10}{6} - \binom{10}{7} = 90$, and $210 - 90 = 120$. A brute-force count over all $2^{10}$ paths agrees. With "end at 1" the answer is 0 for a different reason: after 10 steps the walk is at an even site, so parity forbids ending at 1.

</details>

<details><summary>RW.9</summary>

The steps are independent with $\mathbb E[e^{ikX/\sqrt n}] = \cos(k/\sqrt n)$, and characteristic functions of independent sums multiply. Then $n\ln\cos(k/\sqrt n) = n\ln(1 - \frac{k^2}{2n} + O(n^{-2})) \to -\frac{k^2}2$. By Lévy's continuity theorem, $S_n/\sqrt n \to N(0, 1)$ in distribution: the CLT for the SRW.

</details>

<details><summary>RW.10</summary>

A stationary distribution would satisfy $\pi(x) = \frac12\pi(x - 1) + \frac12\pi(x + 1)$, so $\pi$ is linear in $x$; to stay non-negative on all of $\mathbb Z$ it must be constant, and a constant can't sum to 1 on an infinite set. The constant measure is invariant but not normalisable. For an irreducible chain, a stationary distribution exists iff the chain is positive recurrent, with $\pi(x) = 1/\mathbb E_x[\text{return time}]$; here the walk is recurrent (Pólya) but the mean return time is infinite: null recurrence.

</details>

<details><summary>RW.11</summary>

Count paths from $(0, 0)$ to $(a + b, a - b)$ that stay strictly positive after time 0. The first step must be up (to $(1, 1)$). Paths from $(1, 1)$ to the end that touch 0 are in bijection (reflect the part before the first touch) with paths from $(1, -1)$ to the end. So the good count is $\binom{a + b - 1}{a - 1} - \binom{a + b - 1}{a}$, and dividing by $\binom{a + b}{a}$ gives $\frac{a}{a + b} - \frac{b}{a + b} = \frac{a - b}{a + b}$.

</details>

<details><summary>RW.12</summary>

For 3-D Brownian motion with diffusion coefficient $D$, $\lVert x_t\rVert^2 - 6Dt$ is a martingale. Let $T$ be the exit time from the ball (finite mean, since the process leaves any bounded set exponentially fast). Optional stopping: $\mathbb E\lVert x_T\rVert^2 - 6D\,\mathbb ET = 0$, and $\lVert x_T\rVert = R$, so $\mathbb ET = R^2/6D$. In $d$ dimensions it's $R^2/2dD$. For a protein ($D \approx 10^{-10}$ m²/s) to cross a bacterium ($R \approx 1\,\mu$m) takes about $2$ ms: diffusion is fast at the micron scale and hopeless at the metre scale.

</details>

<details><summary>RW.13</summary>

By the strong Markov property, after each return the walk starts afresh, independent of the past. So $P(\text{at least } j \text{ returns}) = F^j$. If $F = 1$ this is 1 for every $j$, so with probability 1 there are infinitely many returns. If $F < 1$, the number of returns $R$ has $P(R \ge j) = F^j$, a geometric law with $\mathbb ER = \sum_{j\ge1}F^j = F/(1 - F)$. Adding the visit at time 0 gives $U = 1/(1 - F)$, Theorem 3 again.

</details>

<details><summary>RW.14</summary>

$T_1 = 2m - 1$ means $S_{2m-1} = 1$ and $S_j \le 0$ for $j < 2m - 1$. Reversing the path (reading the steps backwards) maps these to paths from 0 ending at 1 that stay strictly positive after time 0, which by the ballot theorem (RW.11, with $a = m$, $b = m - 1$) are a fraction $\frac{1}{2m - 1}$ of all paths ending at 1. So $P(T_1 = 2m - 1) = \frac{1}{2m - 1}\binom{2m - 1}{m}2^{-(2m - 1)}$. For the generating function, condition on the first step: $T_1 = 1$ if it is up; otherwise the walk must climb from $-1$ to $0$ and then from $0$ to $1$, two independent copies of $T_1$. So $\phi(s) = \frac s2 + \frac s2\phi(s)^2$, whose root with $\phi(0) = 0$ is $\phi(s) = (1 - \sqrt{1 - s^2})/s$. Then $\phi(1) = 1$ (recurrence) but $\phi'(s) \to \infty$ as $s \to 1$ (infinite mean).

</details>

<details><summary>RW.15</summary>

```python
import numpy as np
rng = np.random.default_rng(0)
K, n = 2000, 10**4
for d in (1, 2, 3):
    pos = np.zeros((K, d), int); back = np.zeros(K, bool)
    for t in range(n):
        ax = rng.integers(d, size=K); pos[np.arange(K), ax] += rng.choice([-1, 1], size=K)
        back |= ~pos.any(1)
    print(d, back.mean())
```

Typical output: 1-D about 0.99 (exact $1 - u_{10^4} = 0.992$), 2-D about 0.73, 3-D about 0.33 (still approaching 0.3405 as the last few late returns trickle in). The 2-D walk is recurrent, but $P(\text{not yet returned by } n) \sim \pi/\ln n$, which at $n = 10^4$ is still about 0.3. A logarithm is the slowest way to get to infinity.

</details>
