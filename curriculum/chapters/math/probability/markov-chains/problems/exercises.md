# Exercises — Markov chains

🟢 warm-up · 🟡 core · 🔴 stretch · 🟣 proof · 🔁 callback · 💻 simulate. Solutions at the bottom.

---

### MK.1 🟢 Two states
Find the stationary distribution of $P = \begin{pmatrix}1 - a & a\\ b & 1 - b\end{pmatrix}$, and show that $\boldsymbol\mu_t - \boldsymbol\pi$ shrinks by the factor $1 - a - b$ each step. What happens when $a = b = 1$?

### MK.2 🟢 Reversible or not
Show that every two-state chain satisfies detailed balance with respect to its stationary distribution. Find a three-state chain whose stationary distribution is uniform but which does not satisfy detailed balance.

### MK.3 🟢 Eigenvalues of a stochastic matrix
Show that every eigenvalue of a stochastic matrix satisfies $|\lambda| \le 1$.

### MK.4 🟡 Duration of a fair game
Derive the expected duration of gambler's ruin with $p = \frac12$ from the first-step equations $D_k = 1 + \frac12D_{k+1} + \frac12D_{k-1}$, with $D_0 = D_N = 0$. Check that $D_k = k(N - k)$.

### MK.5 🟡 Contraction and PageRank
Show that if every entry of an $n$-state stochastic matrix $M$ is at least $\epsilon$, then $\|\boldsymbol\mu M - \boldsymbol\nu M\|_{\mathrm{TV}} \le (1 - n\epsilon)\|\boldsymbol\mu - \boldsymbol\nu\|_{\mathrm{TV}}$. What does this give for PageRank's convergence rate?

### MK.6 🟡 Independence sampler
In Metropolis–Hastings with an independent proposal $q(y\mid x) = g(y)$, write the acceptance probability. What happens if $g = \pi$? What goes wrong if $g$ has lighter tails than $\pi$?

### MK.7 🟡 Waiting for patterns
A fair coin is tossed until HH appears. Use first-step equations on the states "start", "last toss H" to find the expected number of tosses. Do the same for HT. Why are they different?

### MK.8 🟡 Random walk on a graph
A walker on a connected undirected graph moves to a uniformly random neighbour. Show that $\pi(v) = \deg(v)/2|E|$ is stationary, using detailed balance. When is the walk aperiodic?

### MK.9 🟣 Kac's formula
Prove $\pi(i) = 1/\mathbb E_i\tau_i$ for an irreducible finite chain, by showing that the expected visit counts during one excursion from $i$ form a stationary measure.

### MK.10 🟣 Total variation never increases
Prove that $\|\boldsymbol\mu P - \boldsymbol\nu P\|_{\mathrm{TV}} \le \|\boldsymbol\mu - \boldsymbol\nu\|_{\mathrm{TV}}$ for any stochastic $P$. Deduce that $t \mapsto \|\boldsymbol\mu_0P^t - \boldsymbol\pi\|_{\mathrm{TV}}$ is non-increasing.

### MK.11 🟣 The spectral bound
For a reversible chain, show that $D^{1/2}PD^{-1/2}$ is symmetric when $D = \operatorname{diag}(\boldsymbol\pi)$. Use its spectral decomposition to prove $\big|(P^t)_{ij}/\pi(j) - 1\big| \le \lambda_*^t/\sqrt{\pi(i)\pi(j)}$.

### MK.12 🔴 The Ehrenfest urn
$N$ balls are split between two urns, and at each step a uniformly random ball switches urn. Let $X_t$ be the number in urn 1. Show that $\pi$ is Binomial($N, \frac12$) by detailed balance. Is the chain aperiodic? How long, on average, until an urn that starts empty is empty again, for $N = 10$?

### MK.13 🔴 Two rooms
In the eight-state "two rooms" chain of the tour (each step: with probability $\varepsilon$ go to the mirror state in the other room, otherwise move to one of the 3 other states in your room), find all eigenvalues. Show the spectral gap is $2\varepsilon$, and explain why the mixing time scales like $1/\varepsilon$.

### MK.14 🔁 Bellman as a Neumann series
A Markov chain on the weather states pays reward $r = (1, 0, -1)$ per day, discounted by $\gamma = 0.9$. Show that the value $V(i) = \mathbb E_i\sum_t\gamma^tr(X_t)$ solves $V = r + \gamma PV$, so $V = (I - \gamma P)^{-1}r = \sum_t\gamma^tP^tr$. Compute $V$. Show that $(1 - \gamma)V \to \boldsymbol\pi\cdot r\,\mathbf 1$ as $\gamma \to 1$. (This is policy evaluation in <a href="/rl/foundations/mdps-and-bellman/">MDPs</a>.)

### MK.15 💻 Seven shuffles
Simulate the Gilbert–Shannon–Reeds riffle shuffle on a 52-card deck: cut Binomial(52, ½), then drop cards from each half with probability proportional to its size. Total variation over $52!$ orders can't be estimated directly, so track a statistic instead, such as the position of the original top card, or the number of rising sequences. Compare its distribution after $k = 1, \dots, 10$ shuffles with the uniform-deck distribution. Then compute the exact distances from the Bayer–Diaconis formula: a permutation with $r$ rising sequences has probability $\binom{2^k + n - r}{n}/2^{kn}$ after $k$ shuffles.

---

## Solutions

<details><summary>MK.1</summary>

$\boldsymbol\pi = \big(\frac{b}{a + b}, \frac{a}{a + b}\big)$, from $\pi_1a = \pi_2b$. The eigenvalues of $P$ are 1 and $1 - a - b$ (the trace is $2 - a - b$). $\boldsymbol\mu_t - \boldsymbol\pi$ is a multiple of the left eigenvector $(1, -1)$, so it is multiplied by $1 - a - b$ each step. With $a = b = 1$ the factor is $-1$: the chain alternates deterministically, it is periodic, and it never converges unless it starts at $(\frac12, \frac12)$.

</details>

<details><summary>MK.2</summary>

With two states, the only detailed-balance condition is $\pi_1P_{12} = \pi_2P_{21}$, which is the stationarity equation for state 1. For three states, take $P_{12} = P_{23} = P_{31} = 0.9$ and $P_{13} = P_{21} = P_{32} = 0.1$. Each column sums to 1, so the uniform distribution is stationary. But $\pi_1P_{12} = 0.3 \ne \pi_2P_{21} = 0.033$: probability circulates around the cycle.

</details>

<details><summary>MK.3</summary>

Let $|v_k|$ be the largest $|v_i|$ in an eigenvector $P\mathbf v = \lambda\mathbf v$. Then $|\lambda||v_k| = |\sum_jP_{kj}v_j| \le \sum_jP_{kj}|v_j| \le |v_k|$.

</details>

<details><summary>MK.4</summary>

$D_{k+1} - 2D_k + D_{k-1} = -2$, a constant second difference, so $D_k$ is quadratic: $D_k = -k^2 + ck + d$. The boundary conditions give $d = 0$ and $c = N$. Check: $1 + \frac12(k + 1)(N - k - 1) + \frac12(k - 1)(N - k + 1) = k(N - k)$.

</details>

<details><summary>MK.5</summary>

Write $M = n\epsilon U + (1 - n\epsilon)M'$, where $U = \frac1n\mathbf 1\mathbf 1^\top$ and $M'$ is stochastic. Then $\boldsymbol\mu U = \boldsymbol\nu U$, and $\boldsymbol\mu M - \boldsymbol\nu M = (1 - n\epsilon)(\boldsymbol\mu - \boldsymbol\nu)M'$. By MK.10, $M'$ doesn't increase TV. For PageRank, $n\epsilon = 1 - d$, so the error shrinks by at least $d = 0.85$ per iteration, whatever the size of the web. On the tour's 4-page example, the second eigenvalue is only 0.60, and power iteration converges in 53 steps.

</details>

<details><summary>MK.6</summary>

$\alpha = \min\big(1, \frac{\pi(y)g(x)}{\pi(x)g(y)}\big) = \min(1, w(y)/w(x))$, with importance weights $w = \pi/g$. If $g = \pi$, every proposal is accepted and the draws are independent. If $g$ has lighter tails, $w$ is huge far out. Once the chain reaches such an $x$, almost every proposal has $w(y) \ll w(x)$ and is rejected, so the chain sticks there for long stretches.

</details>

<details><summary>MK.7</summary>

For HH: $e_0 = 1 + \frac12e_H + \frac12e_0$ and $e_H = 1 + \frac12\cdot0 + \frac12e_0$. These give $e_0 = 6$. For HT: $e_0 = 1 + \frac12e_H + \frac12e_0$ and $e_H = 1 + \frac12e_H$, so $e_H = 2$ and $e_0 = 4$. (Simulated: 5.99 and 3.99.) After an H, a failed HH attempt (a T) sends you back to the start, but a failed HT attempt (another H) leaves you exactly where you were. The difference is self-overlap: by Kac's formula, HH has the same frequency as HT, but its occurrences clump together.

</details>

<details><summary>MK.8</summary>

$\pi(u)P_{uv} = \frac{\deg u}{2|E|}\cdot\frac{1}{\deg u} = \frac{1}{2|E|}$, which is symmetric in $u, v$ for each edge. The walk is aperiodic iff the graph is not bipartite (it contains an odd cycle).

</details>

<details><summary>MK.9</summary>

Let $\nu(j) = \mathbb E_i\sum_{t=0}^{\tau_i - 1}\mathbf 1\{X_t = j\}$. Then $\sum_j\nu(j)P_{jk} = \mathbb E_i\sum_{t=0}^{\tau_i - 1}\mathbf 1\{X_{t+1} = k\} = \mathbb E_i\sum_{t=1}^{\tau_i}\mathbf 1\{X_t = k\}$. This is $\nu(k)$, because $X_0 = X_{\tau_i} = i$ makes shifting the window by one harmless. So $\boldsymbol\nu P = \boldsymbol\nu$, with $\nu(i) = 1$ and total mass $\mathbb E_i\tau_i$ (finite for a finite irreducible chain). By uniqueness, $\boldsymbol\pi = \boldsymbol\nu/\mathbb E_i\tau_i$, and $\pi(i) = 1/\mathbb E_i\tau_i$.

</details>

<details><summary>MK.10</summary>

$\|\boldsymbol\mu P - \boldsymbol\nu P\|_{\mathrm{TV}} = \frac12\sum_j|\sum_i(\mu_i - \nu_i)P_{ij}| \le \frac12\sum_i|\mu_i - \nu_i|\sum_jP_{ij} = \|\boldsymbol\mu - \boldsymbol\nu\|_{\mathrm{TV}}$. Apply it with $\boldsymbol\nu = \boldsymbol\pi = \boldsymbol\pi P$.

</details>

<details><summary>MK.11</summary>

$(D^{1/2}PD^{-1/2})_{ij} = \sqrt{\pi(i)}P_{ij}/\sqrt{\pi(j)}$, and detailed balance makes this symmetric. Write $A = D^{1/2}PD^{-1/2} = \sum_k\lambda_k\mathbf u_k\mathbf u_k^\top$ with $\mathbf u_1 = \sqrt{\boldsymbol\pi}$. Then

$$\frac{(P^t)_{ij}}{\pi(j)} = \frac{(A^t)_{ij}}{\sqrt{\pi(i)\pi(j)}} = 1 + \sum_{k\ge2}\lambda_k^t\frac{u_k(i)u_k(j)}{\sqrt{\pi(i)\pi(j)}}.$$

By Cauchy–Schwarz and orthonormality, $\sum_{k\ge2}|u_k(i)u_k(j)| \le 1$, which gives the bound.

</details>

<details><summary>MK.12</summary>

$\pi(k)\frac{N-k}{N} = \pi(k+1)\frac{k+1}{N}$ is satisfied by $\pi(k) = \binom Nk2^{-N}$. The chain is periodic with period 2, because each step changes $X$ by $\pm1$: $\pi$ is stationary but not a limit. By Kac's formula, the mean return time to $X = 0$ is $1/\pi(0) = 2^{10} = 1024$.

</details>

<details><summary>MK.13</summary>

The matrix is $(1-\varepsilon)(I_2\otimes K) + \varepsilon(X\otimes I_4)$, where $K$ is the walk on 4 states (eigenvalues 1 and $-\frac13$ three times) and $X$ swaps the rooms (eigenvalues $\pm1$). The two pieces commute, so the eigenvalues are $(1-\varepsilon)a + \varepsilon b$. That gives $1$, $1 - 2\varepsilon$, and $-\frac{1-\varepsilon}{3} \pm \varepsilon$ (three times each). The gap is $2\varepsilon$, carried by the eigenvector $(+1, +1, +1, +1, -1, -1, -1, -1)$, the imbalance between the rooms. Since that imbalance decays like $(1 - 2\varepsilon)^t$, mixing takes about $1/\varepsilon$ steps. At $\varepsilon = 0.02$, the distance is 0.33 after 10 steps and 0.008 after 100.

</details>

<details><summary>MK.14</summary>

Condition on the first step: $V(i) = r(i) + \gamma\sum_jP_{ij}V(j)$. Since $\|\gamma P\| < 1$, $I - \gamma P$ is invertible, and the Neumann series is $\sum\gamma^tP^tr$. For the weather chain, $V = (3.400, 1.433, -0.002)$. As $\gamma \to 1$, $(1-\gamma)\sum_t\gamma^tP^t \to \mathbf 1\boldsymbol\pi$ (Abel summation of a convergent $P^t$), so $(1 - \gamma)V \to \boldsymbol\pi\cdot r = 0.196$ in every coordinate. At $\gamma = 0.9$ it is still far from that limit, $(0.340, 0.143, -0.000)$, because 10 days is not long compared with the effect of the starting state.

</details>

<details><summary>MK.15</summary>

The exact Bayer–Diaconis distances for $k = 1, \dots, 10$ are 1.000, 1.000, 1.000, 1.000, 0.924, 0.614, 0.334, 0.167, 0.085 and 0.043 (`sims/markov_chains.py` computes them with Eulerian numbers).

In a simulation of 40,000 decks, the position of the original top card has TV 0.87, 0.75, 0.58, 0.37, 0.20, 0.10 and 0.05 for $k = 1, \dots, 7$. It looks random sooner than the whole deck does, because any single statistic gives only a lower bound on TV.

The number of rising sequences reproduces the exact distances (simulated 0.923, 0.615, 0.340, 0.169 for $k = 5$–8). That is no accident. Under the GSR shuffle, a permutation's probability depends only on its number of rising sequences, so that count is a sufficient statistic, and its TV equals the TV of the whole deck.

</details>
