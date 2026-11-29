# Analytic number theory and the prime number theorem

The tour bounded $\pi(x)$ with binomial coefficients, turned the primes into the Euler product, explained how the prime number
theorem follows from $\zeta(1 + it) \ne 0$, met Riemann's explicit formula and raced primes in residue classes. This text proves
Chebyshev's bounds and Bertrand's postulate, the Euler product and Mertens' theorems, partial summation, the
non-vanishing of $\zeta$ on $\mathrm{Re}\,s = 1$, the prime number theorem via Newman's Tauberian theorem, and Dirichlet's theorem
for every modulus, including the non-vanishing of $L(1, \chi)$; it states the explicit formula and the equivalent forms of the
Riemann hypothesis.

Notation: $p$ always denotes a prime and $\log$ is the natural logarithm. Primes and unique factorisation are from
<Ref to="math/number-theory/divisibility-and-primes">Divisibility and primes</Ref>; $\zeta$, its continuation, pole and functional
equation from <Ref to="math/complex/analytic-continuation">Analytic continuation</Ref>; contour integration from
<Ref to="math/complex/residues">Residues</Ref>; units mod $q$ and $\varphi$ from <Ref to="math/number-theory/modular-arithmetic">Modular arithmetic</Ref>.
$f \sim g$ means $f/g \to 1$; $f = O(g)$ means $|f| \le Cg$; $f \asymp g$ means both $f = O(g)$ and $g = O(f)$.

## 1. Hook: regularity from randomness

There is no formula for the $n$th prime and no visible pattern in the gaps. Yet $\pi(10^6) = 78498$, and $\int_2^{10^6}\frac{dt}{\log t} \approx 78627$: the
crude guess "a number near $t$ is prime with probability $1/\log t$" is right to within 0.17%. Explaining that agreement, and the size
of the error, is the business of analytic number theory. Its method, turning a counting function into a generating function and
reading the count off the singularities, reappears all over mathematics, from partitions to random matrices to the analysis of
algorithms.

## 2. Intuition: primes as a signal, zeros as frequencies

Put a spike of height $\log p$ at every prime power $p^k$. The running total is $\psi(x)$, a staircase that tracks the line $y = x$. The
Euler product says the spikes are encoded in $-\zeta'/\zeta$, and Riemann's explicit formula decomposes the staircase like a Fourier
series: the line $x$ from the pole at $s = 1$, plus one oscillation $x^\rho/\rho = x^\beta e^{i\gamma\log x}/\rho$ per zero $\rho = \beta + i\gamma$. The zeros
are the frequencies, in the variable $\log x$, and their real parts set the amplitudes. "No zero on $\mathrm{Re}\,s = 1$" says no oscillation is as
large as the main term; the Riemann hypothesis says every oscillation has amplitude $\sqrt x$, as small as it could be.

## 3. Definition

**Definition 1 (counting functions).** $\pi(x) = \#\{p \le x\}$, $\theta(x) = \sum_{p\le x}\log p$, and $\psi(x) = \sum_{p^k\le x}\log p = \sum_{n\le x}\Lambda(n)$, where the *von Mangoldt
function* is $\Lambda(n) = \log p$ if $n = p^k$ ($k \ge 1$) and 0 otherwise.

**Definition 2 (Dirichlet series).** For $a: \mathbb N \to \mathbb C$, $D_a(s) = \sum_{n\ge1}a(n)n^{-s}$. If it converges absolutely at $s_0$ it does so for $\mathrm{Re}\,s \ge \mathrm{Re}\,s_0$, and it
is holomorphic in $\mathrm{Re}\,s > \sigma_a$, the abscissa of absolute convergence. Products of series correspond to *Dirichlet convolution*
$(a*b)(n) = \sum_{d\mid n}a(d)b(n/d)$.

**Definition 3 (logarithmic integral).** $\mathrm{li}(x) = \mathrm{PV}\int_0^x\frac{dt}{\log t}$, and $\mathrm{Li}(x) = \int_2^x\frac{dt}{\log t} = \mathrm{li}(x) - \mathrm{li}(2)$. Integrating by parts, $\mathrm{li}(x) = \frac x{\log x} + \frac x{\log^2x} + O\left(\frac x{\log^3x}\right)$.

**Definition 4 (Dirichlet characters and $L$-functions).** A *character* mod $q$ is a function $\chi: \mathbb Z \to \mathbb C$ that is periodic mod $q$, completely multiplicative,
zero exactly on $n$ with $\gcd(n, q) > 1$, and not identically zero. Equivalently, a homomorphism $(\mathbb Z/q)^\times \to \mathbb C^\times$ extended by 0. The *principal* character
$\chi_0$ is 1 on all units. $L(s, \chi) = \sum_{n\ge1}\chi(n)n^{-s}$.

## 4. Worked examples

### (a) Small values

$\pi(100) = 25$, $\theta(100) = \log(2\cdot3\cdots97) \approx 83.7$, $\psi(100) \approx 94.0$: the difference $\psi - \theta$ comes from $4, 8, 16, 32, 64, 9, 27, 81, 25, 49$, i.e.
$\theta(10) + \theta(4.6) + \theta(3.2) + \cdots$. In general $\psi(x) = \theta(x) + \theta(x^{1/2}) + \theta(x^{1/3}) + \cdots = \theta(x) + O(\sqrt x)$, so $\psi \sim x \iff \theta \sim x$.

### (b) Growth of the ratio

| $x$ | $\pi(x)$ | $\pi(x)\log x/x$ | $\pi(x)/\mathrm{li}(x)$ |
|---|---|---|---|
| $10^2$ | 25 | 1.151 | 0.830 |
| $10^4$ | 1229 | 1.132 | 0.9862 |
| $10^6$ | 78498 | 1.0845 | 0.99835 |

$x/\log x$ approaches slowly, with error of relative size $1/\log x$; $\mathrm{li}(x)$ absorbs all the terms of its asymptotic series and does far better.

### (c) The Euler product at $s = 2$

$\prod_{p\le10^6}(1 - p^{-2})^{-1}$ agrees with $\zeta(2) = \frac{\pi^2}6 \approx 1.644934$ to six decimals. The tail $\prod_{p>P}$ is $1 + O(1/P)$, since $\sum_{p>P}p^{-2} < \sum_{n>P}n^{-2}$.

### (d) Characters mod 5

$(\mathbb Z/5)^\times$ is cyclic, generated by 2 ($2 \mapsto 4 \mapsto 3 \mapsto 1$). A character is fixed by $\chi(2) \in \{1, i, -1, -i\}$, giving four characters; $\chi(2) = -1$ is the
Legendre symbol $\left(\frac\cdot5\right)$, the real nonprincipal one. Orthogonality: $\sum_\chi\chi(n) = 4$ if $n \equiv 1$, else 0.

## 5. Faded example

Show $\sum_{p\le x}\frac{\log p}p = \log x + O(1)$ (Mertens' first theorem).

1. $\log(n!) = \sum_{p^k\le n}\left\lfloor\frac n{p^k}\right\rfloor\log p$ (Legendre's formula), and $\log(n!) = n\log n - n + O(\log n)$ (Stirling, or comparison with $\int\log t$).
2. Replacing $\lfloor n/p^k\rfloor$ by $n/p^k$ costs at most $\psi(n) = O(n)$ (Chebyshev). So $\sum_{p^k\le n}\frac{\log p}{p^k} = \log n + O(1)$.
3. The terms with $k \ge 2$ sum to at most $\sum_p\frac{\log p}{p(p - 1)} < \infty$.

Now you: deduce $\sum_{p\le x}\frac1p = \log\log x + M + O\left(\frac1{\log x}\right)$ by partial summation. *(Answer: write $A(t) = \sum_{p\le t}\frac{\log p}p = \log t + R(t)$
with $R = O(1)$. Then $\sum_{p\le x}\frac1p = \frac{A(x)}{\log x} + \int_2^x\frac{A(t)}{t\log^2t}dt = 1 + O\left(\frac1{\log x}\right) + \int_2^x\frac{dt}{t\log t} + \int_2^x\frac{R(t)}{t\log^2t}dt$. The first
integral is $\log\log x - \log\log2$, and the second converges, with tail $O(1/\log x)$. The simulation finds $M \approx 0.2615$.)*

## 6. Quick checks

1. Why is $\psi(x) = \log\operatorname{lcm}(1, 2, \ldots, \lfloor x\rfloor)$? *(The lcm contains each $p$ to the highest power $p^k \le x$, and $\log$ of that is $\log p$ once for each $k$ with $p^k \le x$.)*
2. Does the PNT imply $p_n \sim n\log n$ for the $n$th prime? *(Yes: put $x = p_n$ in $\pi(x) \sim x/\log x$, then $\log p_n \sim \log n$.)*
3. Is $\sum\chi(n)$ over a full period zero for nonprincipal $\chi$? *(Yes: multiply by $\chi(a) \ne 1$ for some unit $a$; $n \mapsto an$ permutes the units.)*
4. Why can't the Euler product show $\zeta(s) \ne 0$ for $\mathrm{Re}\,s = 1$ directly? *(It doesn't converge absolutely there; $\sum1/p$ diverges.)*

## 7. Theory

**Theorem 1 (Chebyshev).** $\theta(x) < x\log4$ for $x \ge 1$, and $\psi(x) \ge x\log2 - 2\log(x + 1)$ for $x \ge 2$. Hence $\pi(x) \asymp x/\log x$.

*Proof.* Upper: the primes $p \in (n + 1, 2n + 1]$ divide $\binom{2n+1}{n} \le \frac{2^{2n+1}}2 = 4^n$ (it is one of two equal middle terms of $(1 + 1)^{2n+1}$), so
$\theta(2n + 1) - \theta(n + 1) \le n\log4$. Induct on $x$: for even $x > 2$, $\theta(x) = \theta(x - 1)$; for odd $x = 2n + 1$, $\theta(x) \le \theta(n + 1) + n\log4 < (n + 1)\log4 + n\log4 = x\log4$.
Lower: the exponent of $p$ in $\binom{2n}n$ is $\sum_k\left(\lfloor\frac{2n}{p^k}\rfloor - 2\lfloor\frac n{p^k}\rfloor\right)$, and each term is 0 or 1 and vanishes once $p^k > 2n$. So $\binom{2n}n$
divides $\prod_pp^{\lfloor\log_p2n\rfloor} = \operatorname{lcm}(1..2n) = e^{\psi(2n)}$, and $\psi(2n) \ge \log\binom{2n}n \ge n\log4 - \log(2n + 1)$. Monotonicity handles odd $x$.
For $\pi$: $\theta(x) \le \pi(x)\log x$, and $\pi(x) \le \pi(x^{1-\epsilon}) + \frac{\theta(x)}{(1 - \epsilon)\log x}$. $\square$

**Theorem 2 (Bertrand's postulate).** For every $n \ge 1$ there is a prime $p$ with $n < p \le 2n$.

*Proof sketch.* In $\binom{2n}n$, primes $p > \sqrt{2n}$ appear to the power at most 1; primes in $(\frac{2n}3, n]$ don't appear at all (for $n \ge 3$), since $p$ and $2p$ are
$\le 2n < 3p$ and the exponent is $\lfloor 2n/p\rfloor - 2\lfloor n/p\rfloor = 2 - 2 = 0$. If there were no prime in $(n, 2n]$, then
$\frac{4^n}{2n + 1} \le \binom{2n}n \le (2n)^{\sqrt{2n}}\cdot4^{2n/3}$, using $\prod_{p\le m}p < 4^m$ from Theorem 1 for the primes up to $\frac{2n}3$. This fails for $n \ge 468$; smaller $n$ are
checked by the chain of primes $2, 3, 5, 7, 13, 23, 43, 83, 163, 317, 631$. The simulation checks every $n < 5\times10^5$ directly. $\square$

**Theorem 3 (Euler product).** For $\mathrm{Re}\,s > 1$, $\zeta(s) = \prod_p(1 - p^{-s})^{-1}$, the product converging absolutely; so $\zeta(s) \ne 0$ there, and
$-\frac{\zeta'}{\zeta}(s) = \sum_n\Lambda(n)n^{-s}$, $\log\zeta(s) = \sum_p\sum_k\frac{p^{-ks}}k$.

*Proof.* For $\sigma = \mathrm{Re}\,s > 1$, $\prod_{p\le P}(1 - p^{-s})^{-1} = \sum_{n:\ p\mid n\Rightarrow p\le P}n^{-s}$ by multiplying absolutely convergent geometric series and unique
factorisation. The difference from $\zeta(s)$ is at most $\sum_{n>P}n^{-\sigma} \to 0$. Absolute convergence of $\prod(1 - p^{-s})$ follows from $\sum|p^{-s}| < \infty$, and an absolutely
convergent product of nonzero factors is nonzero. Take $\log$ (the series $-\log(1 - z) = \sum z^k/k$ for $|z| < 1$) and differentiate termwise. $\square$

**Lemma 4 (partial summation).** If $A(x) = \sum_{n\le x}a_n$ and $f$ is $C^1$ on $[1, x]$, then $\sum_{n\le x}a_nf(n) = A(x)f(x) - \int_1^xA(t)f'(t)\,dt$.

*Proof.* $A(x)f(x) - \sum_{n\le x}a_nf(n) = \sum_{n\le x}a_n(f(x) - f(n)) = \sum_{n\le x}a_n\int_n^xf'(t)\,dt = \int_1^xA(t)f'(t)\,dt$. $\square$

So $\pi(x) = \frac{\theta(x)}{\log x} + \int_2^x\frac{\theta(t)}{t\log^2t}dt$, and $\theta(x) \sim x$ implies $\pi(x) \sim \frac x{\log x}$; more precisely, $\theta(x) = x + O(E(x))$ gives $\pi(x) = \mathrm{Li}(x) + O\left(\frac{E(x)}{\log x} + \int_2^x\frac{E(t)}{t\log^2t}dt\right)$.

**Theorem 5 ($\zeta$ near $\mathrm{Re}\,s = 1$).** $\zeta(s) - \frac1{s - 1}$ extends holomorphically to $\mathrm{Re}\,s > 0$, and $\zeta(1 + it) \ne 0$ for real $t \ne 0$.

*Proof.* For $\mathrm{Re}\,s > 1$, $\zeta(s) - \frac1{s-1} = \sum_n\int_n^{n+1}(n^{-s} - t^{-s})\,dt$, and $|n^{-s} - t^{-s}| \le |s|\int_n^tu^{-\sigma-1}du \le |s|n^{-\sigma-1}$, so the series converges
locally uniformly on $\mathrm{Re}\,s > 0$. For the zeros: with $s = \sigma + it$, Theorem 3 gives
$$\log\left|\zeta(\sigma)^3\zeta(\sigma + it)^4\zeta(\sigma + 2it)\right| = \sum_{p,k}\frac{3 + 4\cos(kt\log p) + \cos(2kt\log p)}{kp^{k\sigma}} \ge 0,$$
since $3 + 4\cos\phi + \cos2\phi = 2(1 + \cos\phi)^2$. If $\zeta(1 + it) = 0$, then as $\sigma \to 1^+$: $\zeta(\sigma)^3 \sim (\sigma - 1)^{-3}$, $\zeta(\sigma + it)^4 = O((\sigma - 1)^4)$ and $\zeta(\sigma + 2it)$
stays bounded (it is holomorphic there, $2t \ne 0$). The product tends to 0, contradicting $|\cdot| \ge 1$. $\square$

**Theorem 6 (Newman's Tauberian theorem).** Let $f$ be bounded and locally integrable on $[0, \infty)$, so $g(z) = \int_0^\infty f(t)e^{-zt}dt$ is holomorphic on $\mathrm{Re}\,z > 0$. If $g$ extends
holomorphically to an open set containing $\mathrm{Re}\,z \ge 0$, then $\int_0^\infty f(t)\,dt$ converges and equals $g(0)$.

*Sketch.* Let $g_T(z) = \int_0^Tf e^{-zt}dt$, entire. Integrate $(g(z) - g_T(z))e^{zT}\left(1 + \frac{z^2}{R^2}\right)\frac1z$ round the boundary of $\{|z| < R, \mathrm{Re}\,z > -\delta\}$, with $\delta$ chosen
so that $g$ is holomorphic inside. Cauchy's formula gives $2\pi i(g(0) - g_T(0))$. On the right semicircle, $|g - g_T| \le \frac{Be^{-T\mathrm{Re}\,z}}{\mathrm{Re}\,z}$ and the factor
$\left|e^{zT}(1 + z^2/R^2)/z\right| = e^{T\mathrm{Re}\,z}\frac{2\,\mathrm{Re}\,z}{R^2}$ on $|z| = R$, so that part is $\le 2\pi B/R$. On the left, split $g$ and $g_T$: the $g_T$ part is moved to the full left
semicircle (entire) and is again $\le 2\pi B/R$; the $g$ part tends to 0 as $T \to \infty$ by dominated convergence, since $e^{zT} \to 0$ there. So
$\limsup_T|g(0) - g_T(0)| \le 2B/R$ for every $R$. (Stein–Shakarchi or Zagier's "Newman's short proof of the prime number theorem" give the details.) $\square$

**Theorem 7 (prime number theorem).** $\psi(x) \sim x$, hence $\theta(x) \sim x$ and $\pi(x) \sim \frac x{\log x}$.

*Proof.* Let $\Phi(s) = \sum_p\frac{\log p}{p^s} = \int_1^\infty x^{-s}d\theta(x)$. From $-\frac{\zeta'}\zeta = \Phi + \sum_p\frac{\log p}{p^s(p^s - 1)}$, the last sum holomorphic on $\mathrm{Re}\,s > \frac12$, and Theorem 5,
$\Phi(s) - \frac1{s - 1}$ is holomorphic on an open set containing $\mathrm{Re}\,s \ge 1$ (the only pole of $-\zeta'/\zeta$ there is at $s = 1$, with residue 1). Integrating by
parts, $\Phi(s) = s\int_1^\infty\theta(x)x^{-s-1}dx$, i.e. with $x = e^t$, $\frac{\Phi(z + 1)}{z + 1} - \frac1z = \int_0^\infty(\theta(e^t)e^{-t} - 1)e^{-zt}dt$. The function
$f(t) = \theta(e^t)e^{-t} - 1$ is bounded by Theorem 1, and the left side extends holomorphically to $\mathrm{Re}\,z \ge 0$. Theorem 6 gives convergence of
$\int_1^\infty\frac{\theta(x) - x}{x^2}dx$. If $\theta(x) \ge \lambda x$ for some $\lambda > 1$ and arbitrarily large $x$, then $\int_x^{\lambda x}\frac{\theta(t) - t}{t^2}dt \ge \int_x^{\lambda x}\frac{\lambda x - t}{t^2}dt = \int_1^\lambda\frac{\lambda - u}{u^2}du > 0$,
a fixed positive amount on intervals tending to $\infty$, contradicting convergence; similarly for $\lambda < 1$ with $[\lambda x, x]$. So $\theta(x) \sim x$, and Lemma 4 gives $\pi(x) \sim x/\log x$. $\square$

**Theorem 8 (explicit formula, stated).** For $x > 1$ not a prime power,
$$\psi(x) = x - \lim_{T\to\infty}\sum_{|\gamma|<T}\frac{x^\rho}\rho - \log2\pi - \tfrac12\log\left(1 - x^{-2}\right),$$
the sum over nontrivial zeros $\rho = \beta + i\gamma$ of $\zeta$ with multiplicity.

*Sketch.* Perron's formula $\psi(x) = \frac1{2\pi i}\int_{c-i\infty}^{c+i\infty}-\frac{\zeta'}\zeta(s)\frac{x^s}sds$ ($c > 1$), then shift the contour far left: residues at $s = 1$ ($x$), at
each zero ($-x^\rho/\rho$), at $s = 0$ ($-\frac{\zeta'}\zeta(0) = -\log2\pi$) and at the trivial zeros $-2n$ ($\frac{x^{-2n}}{2n}$, summing to $-\frac12\log(1 - x^{-2})$). Bounding the horizontal
integrals needs the zero-counting estimate $N(T + 1) - N(T) = O(\log T)$. $\square$

The scene plots the right side truncated to the first $N$ pairs of zeros; the simulation checks that 30 pairs track the staircase on $[10, 100]$ with mean error
0.51, against 1.29 for $x - \log2\pi - \frac12\log(1 - x^{-2})$ alone, and that the 30 ordinates listed are zeros (sign changes of Hardy's $Z$ within $10^{-5}$) and the only ones below 102.

**Corollary 9 (the Riemann hypothesis, equivalent forms).** If every $\beta = \frac12$, then $\psi(x) = x + O(\sqrt x\log^2x)$ and $\pi(x) = \mathrm{li}(x) + O(\sqrt x\log x)$; conversely, either
bound implies RH. The best unconditional zero-free region, $\beta < 1 - \frac c{\log|\gamma|}$ (de la Vallée Poussin) or slightly better (Vinogradov–Korobov), gives
$\pi(x) = \mathrm{li}(x) + O\left(x e^{-c\sqrt{\log x}}\right)$.

**Lemma 10 (orthogonality).** Characters mod $q$ form a group of order $\varphi(q)$ under multiplication, and for units $a, n$:
$\sum_{n\bmod q}\chi(n) = \varphi(q)[\chi = \chi_0]$ and $\sum_\chi\overline{\chi(a)}\chi(n) = \varphi(q)[n \equiv a]$.

*Proof.* $(\mathbb Z/q)^\times$ is a finite abelian group, a product of cyclic groups $\mathbb Z/m_i$; characters are chosen independently on generators as $m_i$th roots of unity,
so there are $\prod m_i = \varphi(q)$. For $\chi \ne \chi_0$ pick $b$ with $\chi(b) \ne 1$; $\sum_n\chi(n) = \sum_n\chi(bn) = \chi(b)\sum_n\chi(n)$, so the sum is 0. For the second, if $m = \bar an \not\equiv 1$,
some character has $\chi(m) \ne 1$ (characters separate points, from the explicit description), and the same trick applies in the character group. $\square$

**Theorem 11 (Dirichlet).** If $\gcd(a, q) = 1$, then $\sum_{p\equiv a\ (q)}\frac1{p^s} = \frac1{\varphi(q)}\log\frac1{s - 1} + O(1)$ as $s \to 1^+$. In particular there are infinitely many primes $p \equiv a \pmod q$.

*Proof.* For real $s > 1$, $\log L(s, \chi) = \sum_p\chi(p)p^{-s} + O(1)$ uniformly (from the Euler product; the $k \ge 2$ terms sum to $O(1)$). By Lemma 10,
$\sum_{p\equiv a}p^{-s} = \frac1{\varphi(q)}\sum_\chi\overline{\chi(a)}\log L(s, \chi) + O(1)$. For $\chi_0$, $L(s, \chi_0) = \zeta(s)\prod_{p\mid q}(1 - p^{-s})$, so $\log L(s, \chi_0) = \log\frac1{s-1} + O(1)$. For $\chi \ne \chi_0$,
$L(s, \chi)$ is holomorphic on $\mathrm{Re}\,s > 0$ (partial summation, since $|\sum_{n\le x}\chi(n)| \le \varphi(q)$), so $\log L(s, \chi)$ is bounded near 1 *if* $L(1, \chi) \ne 0$ (Theorem 12). $\square$

**Theorem 12 ($L(1, \chi) \ne 0$).** For every nonprincipal character $\chi$, $L(1, \chi) \ne 0$.

*Proof.* Let $F(s) = \prod_\chi L(s, \chi)$. For real $s > 1$, $\log F(s) = \sum_{p,k}\frac1{kp^{ks}}\sum_\chi\chi(p^k) \ge 0$, because by Lemma 10 the inner sum is $\varphi(q)$ or 0. So $F(s) \ge 1$.
*Complex $\chi$* ($\chi \ne \bar\chi$): if $L(1, \chi) = 0$ then also $L(1, \bar\chi) = \overline{L(1, \chi)} = 0$, two zeros against the single pole of $L(s, \chi_0)$, and $F(s) \to 0$ as $s \to 1^+$. Contradiction.
*Real $\chi$*: suppose $L(1, \chi) = 0$. Then $G(s) = \zeta(s)L(s, \chi)$ is holomorphic on $\mathrm{Re}\,s > 0$ (the pole cancels). Its coefficients $r(n) = \sum_{d\mid n}\chi(d)$ are
multiplicative, $\ge 0$, and $r(m^2) \ge 1$ (check on prime powers: $r(p^k) = 1 + \chi(p) + \cdots + \chi(p)^k \ge 0$, and $\ge 1$ for $k$ even). A Dirichlet series with nonnegative
coefficients that is holomorphic on $\mathrm{Re}\,s > 0$ converges there (Landau's theorem: expand round $s = 2$; all Taylor coefficients have a sign, so the expansion
converges up to the first singularity on the real axis). But at $s = \frac12$, $\sum r(n)n^{-1/2} \ge \sum_mr(m^2)m^{-1} = \infty$. Contradiction. $\square$

For quadratic $\chi$ the class number formula gives more: $L(1, \chi_D) = \frac{2\pi h(D)}{w\sqrt{|D|}}$ for imaginary quadratic fields, so $L(1, \chi_{-4}) = \frac{2\pi\cdot1}{4\cdot2} = \frac\pi4$. The
same contour method as Theorem 7 then gives the *prime number theorem for progressions*: $\pi(x; q, a) \sim \frac{\pi(x)}{\varphi(q)}$.

### Going deeper: Chebyshev's bias, Siegel zeros and Green–Tao

The explicit formula for $\pi(x; q, a)$ has an extra term $-\frac12\pi(\sqrt x)$ for each square class $a$, because $\pi$ counts primes but $\psi$ counts prime powers,
and the squares of primes land in square classes. Assuming RH for $L$-functions and that the zeros' ordinates are linearly independent, Rubinstein and Sarnak (1994)
showed this makes non-squares lead a definite proportion of the time: for $q = 4$, about 99.59% in logarithmic density, though the lead changes infinitely
often (Littlewood). The weak point of the theory is a possible *Siegel zero*, a real zero of $L(s, \chi)$ very close to 1; Siegel's bound $L(1, \chi) \gg_\epsilon q^{-\epsilon}$ is
ineffective, which is why some constants in analytic number theory can't be computed. And additive questions use the same tools differently: Green and Tao
(2004) proved the primes contain arbitrarily long arithmetic progressions.

## 8. Pitfalls

- **$\pi(x) \sim x/\log x$ is a weak approximation.** The relative error is about $1/\log x$, still 7% at $10^6$. Use $\mathrm{li}(x)$ for numbers.
- **$\pi(x) < \mathrm{li}(x)$ is false eventually.** It holds for every $x$ ever checked, but Littlewood proved the sign changes infinitely often; the first crossing is below $1.4\times10^{316}$.
- **The Euler product is only valid for $\mathrm{Re}\,s > 1$.** On the critical strip the product diverges; facts about zeros there come from the continuation, not the product.
- **Weights matter.** $\psi$, $\theta$ and $\pi$ are asymptotically related but $\psi$ is the one with the clean generating function. Prove things for $\psi$, then transfer by partial summation.
- **Dirichlet's theorem is not "equidistribution" by itself.** The $1/p$ argument shows divergence in each class; equal shares need the PNT for progressions, i.e. no zeros of any $L(s, \chi)$ on $\mathrm{Re}\,s = 1$.
- **Chebyshev's bias does not contradict equal shares.** The shares tend to $1/\varphi(q)$; the bias is in a lower-order term of size $\sqrt x/\log x$.

## 9. Simulation

[`sims/primes.py`](sims/primes.py) sieves to $10^6$; checks $\pi(10^k)$ for $k \le 6$, $\theta(x) < x\log4$, Chebyshev's explicit bounds with $A = 0.92129$, the divisibility properties of $\binom{2n}n$,
Bertrand's postulate for $n < 5\times10^5$, and $\psi - \theta = \sum_{k\ge2}\theta(x^{1/k}) < 1.5\sqrt x$; checks the Euler products for $\zeta(2)$, $\zeta(3)$ and $L(2, \chi_4)$ (Catalan's constant), Mertens'
constants $0.2615$ and $e^{-\gamma}$; checks $\mathrm{li}(10^6) = 78627.55$ and the ratios in §4(b); evaluates $\zeta$ by Euler–Maclaurin and verifies the 30 zeros below $t = 102$ and that there are no others;
checks the explicit formula with 30 pairs of zeros on $[10, 100]$; counts primes mod 3, 4 and 10 up to $10^6$, finds 26861 as the first prime where $1 \bmod 4$ leads, and checks
$L(1, \chi_4) = \frac\pi4$ and $L(1, \chi_{-3}) = \frac\pi{3\sqrt3}$.

## 12. Connections

- ← <Ref to="math/number-theory/divisibility-and-primes">Divisibility and primes</Ref>: unique factorisation, which is the Euler product.
- ← <Ref to="math/complex/analytic-continuation">Analytic continuation</Ref>: $\zeta$ beyond $\mathrm{Re}\,s > 1$, its zeros and the Riemann hypothesis.
- ← <Ref to="math/complex/residues">Residues</Ref>: Perron's formula and the contour shifts behind the explicit formula and Newman's theorem.
- ← <Ref to="math/number-theory/modular-arithmetic">Modular arithmetic</Ref>: units mod $q$, which the characters live on.
- ↔ <Ref to="math/fourier/harmonic-analysis-on-groups">Harmonic analysis on groups</Ref>: characters and orthogonality on the finite abelian group $(\mathbb Z/q)^\times$.
- → <Ref to="math/number-theory/algebraic-number-theory">Algebraic number theory</Ref>: Dedekind zeta functions, the class number formula, the prime ideal theorem.
- → <Ref to="computing/security/public-key-crypto">Public-key cryptography</Ref>: random primes are plentiful, $1/\ln x$ of numbers near $x$.

### Further reading

- Apostol, *Introduction to Analytic Number Theory*: arithmetic functions, Chebyshev, Dirichlet and the PNT, step by step.
- Stein and Shakarchi, *Complex Analysis*, ch. 7: the PNT via complex analysis.
- D. Zagier, "Newman's short proof of the prime number theorem", *Amer. Math. Monthly* 104 (1997): four pages.
- Davenport, *Multiplicative Number Theory*: the explicit formula, zero-free regions, Siegel's theorem.
