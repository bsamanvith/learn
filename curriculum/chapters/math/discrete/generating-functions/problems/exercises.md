# Exercises: combinatorics and generating functions

🟢 warm-up · 🟡 core · 🔴 stretch · 🟣 proof · 🔁 callback · 💻 code. Solutions at the bottom.

---

### GF.1 🟢 Small change
Find the OGF and a closed form for the number of ways to pay $n$ with coins of 1 and 2. Then do the same for coins 1, 2 and 3, and check your formula at $n = 6$.

### GF.2 🟢 Tower of Hanoi
Solve $a_n = 2a_{n-1} + 1$, $a_0 = 0$, with a generating function.

### GF.3 🟢 Differentiating series
Use $x\frac d{dx}$ on $\frac1{1 - x}$ to find $\sum_nnx^n$ and $\sum_nn^2x^n$ in closed form, and deduce $\sum_{k=1}^nk^2$ by multiplying by $\frac1{1 - x}$.

### GF.4 🟡 A repeated root
Solve $a_n = 4a_{n-1} - 4a_{n-2}$, $a_0 = 1$, $a_1 = 4$.

### GF.5 🟡 Compositions
A composition of $n$ is an ordered sum of positive integers. Show that there are $2^{n-1}$ compositions of $n \ge 1$, and that the number of compositions into odd parts is the Fibonacci number $F_n$.

### GF.6 🟡 Bell numbers
From $\hat B(x) = \exp(e^x - 1)$, show that $B_{n+1} = \sum_k\binom nkB_k$, and give a combinatorial reason.

### GF.7 🟡 Ordered set partitions
An ordered set partition of $[n]$ is a sequence of nonempty blocks. Show that the EGF is $\frac1{2 - e^x}$, compute the first six numbers, and find the exponential growth rate of $a_n/n!$.

### GF.8 🟣 Vandermonde
Prove $\sum_k\binom mk\binom n{r - k} = \binom{m + n}r$ and $\sum_k\binom nk^2 = \binom{2n}n$ with generating functions.

### GF.9 🟣 Euler's partition identity
Prove carefully that the number of partitions of $n$ into distinct parts equals the number into odd parts. Explain why the infinite products in the tour are legitimate formal power series, or replace them by finite products.

### GF.10 🟣 Cycles of a random permutation
Using the PGF $\frac{u(u + 1)\cdots(u + n - 1)}{n!}$ for the number of cycles $K_n$ of a uniform random permutation of $[n]$, prove that $\mathbb EK_n = H_n$ and $\operatorname{Var}K_n = H_n - \sum_{j\le n}\frac1{j^2}$. Evaluate both for $n = 10$.

### GF.11 🟡 PGFs of the standard distributions
Compute the PGFs of Bernoulli($p$), Binomial($n, p$), Geometric($p$) on $\{0, 1, \dots\}$ with $P(X = k) = (1 - p)p^k$, and Poisson($\lambda$). Show that a sum of independent Poissons is Poisson, and find the extinction probability of a Galton–Watson process with geometric offspring for $p = 0.6$ and $p = 0.75$.

### GF.12 🔴 Labelled trees
A rooted labelled tree is a root with a set of rooted labelled subtrees, so its EGF satisfies $T(x) = xe^{T(x)}$. Compute $t_1, \dots, t_5$ by iterating the equation as a formal series, guess the formula, and confirm it with Lagrange inversion: if $T = x\phi(T)$, then $[x^n]T = \frac1n[w^{n-1}]\phi(w)^n$. Locate the singularity of $T$ and say how fast $t_n/n!$ grows.

### GF.13 🔁 Returns of a random walk
For the simple random walk on $\mathbb Z$, let $u_n = P(S_{2n} = 0)$ and $f_n$ the probability that the first return to 0 is at time $2n$. Show that $U(z) = 1 + F(z)U(z)$, so $F(z) = 1 - \sqrt{1 - z}$. Deduce that return is certain but its expected time is infinite (<a href="/math/probability/markov-chains/">Markov chains</a>).

### GF.14 💻 A series toolkit
(a) Implement multiplication, inversion and exponentiation of truncated power series with exact rationals, and reproduce the Bell numbers, derangements and Catalan numbers.
(b) Compute $p(n)$ for $n \le 10{,}000$ with Euler's pentagonal recurrence $p(n) = \sum_{k\ne0}(-1)^{k+1}p(n - k(3k - 1)/2)$, check it against the coin loop for $n \le 1000$, and plot the ratio to the Hardy–Ramanujan formula.
(c) Simulate a Galton–Watson process with geometric offspring and compare the extinction frequency with GF.11.

---

## Solutions

**GF.1** $\frac1{(1 - x)(1 - x^2)}$: choose the number of 2s, $0$ to $\lfloor n/2\rfloor$, so $a_n = \lfloor n/2\rfloor + 1$. For 1, 2, 3: $\frac1{(1 - x)(1 - x^2)(1 - x^3)}$, with a triple pole at 1 whose leading coefficient is $\frac1{1\cdot2\cdot3}$, so $a_n \approx \frac{n^2}{12}$; in fact $a_n = \operatorname{round}((n + 3)^2/12)$ (true for all $n \le 100$). At $n = 6$: $81/12 = 6.75$, so 7: $3{+}3$, $3{+}2{+}1$, $3{+}1{+}1{+}1$, $2{+}2{+}2$, $2{+}2{+}1{+}1$, $2{+}1{+}1{+}1{+}1$, $1{\times}6$.

**GF.2** $A(x) - 0 = 2xA(x) + \frac x{1 - x}$, so $A = \frac x{(1 - x)(1 - 2x)} = \frac1{1 - 2x} - \frac1{1 - x}$, and $a_n = 2^n - 1$.

**GF.3** $\sum nx^n = \frac x{(1 - x)^2}$ and $\sum n^2x^n = x\frac d{dx}\frac x{(1 - x)^2} = \frac{x(1 + x)}{(1 - x)^3}$. Multiplying by $\frac1{1 - x}$ takes partial sums: $\sum_{k\le n}k^2 = [x^n]\frac{x(1 + x)}{(1 - x)^4} = \binom{n + 2}3 + \binom{n + 1}3 = \frac{n(n + 1)(2n + 1)}6$.

**GF.4** $A(x)(1 - 4x + 4x^2) = 1 + 4x - 4x = 1$, so $A = \frac1{(1 - 2x)^2}$ and $a_n = (n + 1)2^n$: $1, 4, 12, 32, \dots$. The double root gives the factor $n + 1$ (Theorem 2).

**GF.5** A composition with $k$ parts has OGF $\big(\frac x{1 - x}\big)^k$; summing over $k \ge 0$, $\frac1{1 - x/(1 - x)} = \frac{1 - x}{1 - 2x} = 1 + \sum_{n\ge1}2^{n-1}x^n$. With odd parts, the part OGF is $\frac x{1 - x^2}$ and the total is $\frac{1 - x^2}{1 - x - x^2}$; since $\frac1{1 - x - x^2} = \sum F_{n+1}x^n$, the coefficient for $n \ge 2$ is $F_{n+1} - F_{n-1} = F_n$, and for $n = 1$ it is $1 = F_1$. Check $n = 4$: $1{+}3$, $3{+}1$, $1{+}1{+}1{+}1$, three, $= F_4$.

**GF.6** $\hat B' = e^x\hat B$. Comparing coefficients of $\frac{x^n}{n!}$: $B_{n+1} = \sum_k\binom nkB_k$ (the EGF product rule). Combinatorially, the block containing $n + 1$ also contains $n - k$ of the other elements, and the remaining $k$ elements are partitioned arbitrarily.

**GF.7** A sequence of $k$ nonempty sets has EGF $(e^x - 1)^k$; summing, $\frac1{1 - (e^x - 1)} = \frac1{2 - e^x}$. The numbers are $1, 1, 3, 13, 75, 541$ (the Fubini numbers). The nearest singularity is the simple pole at $x = \ln2$, so $a_n/n! \sim c(1/\ln2)^n$, with growth rate $1/\ln2 \approx 1.4427$; the residue gives $a_n \sim \frac{n!}{2(\ln2)^{n+1}}$.

**GF.8** $(1 + x)^m(1 + x)^n = (1 + x)^{m+n}$; compare $[x^r]$ on both sides. For the second, take $m = n = r$ and use $\binom n{n - k} = \binom nk$.

**GF.9** Fix $n$. Partitions of $n$ use only parts $\le n$, so it suffices to compare coefficients of $x^n$ in the finite products $\prod_{k=1}^{N}(1 + x^k)$ and $\prod_{k\le N,\,k\text{ odd}}\frac1{1 - x^k}$ for any $N \ge 2n$: increasing $N$ changes neither coefficient. For finite $N$, $\prod_{k=1}^N(1 + x^k) = \prod_{k=1}^N\frac{1 - x^{2k}}{1 - x^k}$. The numerator is $\prod_{k\le N}(1 - x^{2k})$ and the denominator contains each $1 - x^{2k}$ with $2k \le N$, so after cancelling, what remains is $\prod_{k\le N\text{ odd}}\frac1{1 - x^k}$ times $\prod_{N/2 < k\le N}(1 - x^{2k})$, and the second factor is $1 + O(x^{N+1})$, which does not affect $x^n$. The infinite products are also fine formally: $\prod_k(1 + x^k)$ converges in $\mathbb Q[[x]]$ because each coefficient stabilises after finitely many factors.

**GF.10** $G(u) = \prod_{j=1}^n\frac{u + j - 1}j$, a product of PGFs of independent Bernoulli($\frac1j$) variables $\frac{(j - 1) + u}j$. So $K_n = \sum_j\text{Bern}(\frac1j)$, $\mathbb EK_n = \sum\frac1j = H_n$, and $\operatorname{Var}K_n = \sum\frac1j(1 - \frac1j) = H_n - \sum\frac1{j^2}$. For $n = 10$: $2.929$ and $1.379$.

**GF.11** Bernoulli: $1 - p + ps$. Binomial: $(1 - p + ps)^n$. Geometric: $\frac{1 - p}{1 - ps}$. Poisson: $e^{\lambda(s - 1)}$, and $e^{\lambda(s - 1)}e^{\mu(s - 1)} = e^{(\lambda + \mu)(s - 1)}$. For geometric offspring, the mean is $\frac p{1 - p}$ and $q = \frac{1 - p}{1 - pq}$ gives $pq^2 - q + (1 - p) = 0$, with roots $1$ and $\frac{1 - p}p$. For $p = 0.6$ (mean 1.5), $q = \frac23$; for $p = 0.75$ (mean 3), $q = \frac13$.

**GF.12** Iterating $T \leftarrow xe^T$ from $T = 0$: $T = x + x^2 + \frac32x^3 + \frac83x^4 + \frac{125}{24}x^5 + \cdots$, so $t_n = 1, 2, 9, 64, 625$, suggesting $n^{n-1}$. Lagrange with $\phi = e^w$: $[x^n]T = \frac1n[w^{n-1}]e^{nw} = \frac1n\frac{n^{n-1}}{(n - 1)!} = \frac{n^{n-1}}{n!}$, so $t_n = n^{n-1}$ (Cayley; unrooted trees number $n^{n-2}$). The singularity is where $x = we^{-w}$ stops being invertible, $\frac d{dw}(we^{-w}) = 0$ at $w = 1$, $x = 1/e$, a square-root branch point. So $t_n/n!$ grows like $e^n n^{-3/2}$, consistent with Stirling: $\frac{n^{n-1}}{n!} \sim \frac{e^n}{\sqrt{2\pi}n^{3/2}}$.

**GF.13** A path at 0 at time $2n > 0$ first returns at some time $2k$, then is at 0 again after $2(n - k)$ more steps: $u_n = \sum_{k=1}^nf_ku_{n-k}$ for $n \ge 1$, $u_0 = 1$, so $U = 1 + FU$. Since $U(z) = (1 - z)^{-1/2}$, $F = 1 - \sqrt{1 - z}$. $P(\text{return}) = F(1) = 1$. Expected return time (in units of 2 steps) is $F'(1^-) = \frac1{2\sqrt{1 - z}}\big|_{z\to1} = \infty$. This is null recurrence.

**GF.14** See `sims/genfun.py` for (a) and the coin loop. For (b), $p(10{,}000)$ has 107 digits and the Hardy–Ramanujan ratio at $n = 10^4$ is about $0.9955$, approaching 1 like $1 - c/\sqrt n$. For (c), with $p = 0.6$ and $p = 0.75$ the extinction frequencies should be near $0.667$ and $0.333$.
