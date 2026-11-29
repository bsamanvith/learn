# Analytic continuation and the Riemann zeta function

The tour proved the identity theorem, continued $\log z$, $\sqrt z$ and $\frac1{1-z}$ along paths, met the zeta function and its continuation, and
stated the Riemann hypothesis. This text proves the identity theorem and the monodromy theorem, continues $\zeta$ to the whole plane
three ways (alternating series, Euler–Maclaurin, Riemann's theta integral), proves the functional equation, computes the values at
negative integers, and explains how the zeros control the primes.

Notation: $s = \sigma + it$. $U$ is an open connected set (a *domain*). Power series, radius of convergence and the fact that holomorphic functions are given locally by their Taylor series are from
<Ref to="math/complex/holomorphic-functions">Holomorphic functions</Ref>; contour integrals, residues and the argument principle from <Ref to="math/complex/residues">Residues</Ref>.

## 1. Hook: Euler's impossible sums

In 1749 Euler "computed" $1 - 2^m + 3^m - 4^m + \cdots$ for positive integers $m$ by taking the Abel limit $\lim_{x\to1^-}\sum(-1)^{n+1}n^mx^n$, and found
values he could relate to $1 + 2^{-m-1} + 3^{-m-1} + \cdots$. He had discovered, a century early, the functional equation of $\zeta$. Riemann made sense of it
in 1859: the series $\sum n^{-s}$ defines a holomorphic function for $\mathrm{Re}\,s > 1$, which has exactly one holomorphic extension to $\mathbb C\setminus\{1\}$, and
Euler's divergent sums are its values. Riemann then showed that the zeros of this extension control the primes, and conjectured where they lie. The conjecture is
still open, and is the most famous problem in mathematics.

## 2. Intuition: rigidity

A smooth real function can be changed on a small interval without affecting it elsewhere. A holomorphic function can't: its Taylor series at one point determines
it on the largest disc avoiding singularities, and the Taylor series is determined by the values on any tiny arc. So holomorphic functions behave like
polynomials of infinite degree, fixed by "few" values. This makes continuation unique, but not always possible (the series may hit a natural boundary) and not
always single-valued (going around a branch point can lead to a different value). In return, every identity between holomorphic functions proved on a small set
holds wherever both sides make sense.

## 3. Definitions

**Definition 1 (analytic continuation).** Let $f$ be holomorphic on a domain $U$ and $V \supset U$ a larger domain. A holomorphic $F$ on $V$ with $F|_U = f$ is an *analytic continuation* of $f$ to $V$.

**Definition 2 (function elements, continuation along a path).** A *function element* is a pair $(f, D)$ with $D$ a disc and $f$ holomorphic on $D$. $(f_2, D_2)$ is a *direct continuation* of $(f_1, D_1)$ if
$D_1\cap D_2 \ne \emptyset$ and $f_1 = f_2$ there. Given a path $\gamma: [0, 1] \to \mathbb C$, a *continuation along $\gamma$* is a chain $(f_0, D_0), \ldots, (f_n, D_n)$ of direct continuations with discs centred at
$\gamma(t_0), \ldots, \gamma(t_n)$ for a partition $0 = t_0 < \cdots < t_n = 1$, each $\gamma([t_{i-1}, t_i]) \subset D_{i-1}$.

**Definition 3 (zeta, eta, xi).** For $\mathrm{Re}\,s > 1$: $\zeta(s) = \sum_{n\ge1}n^{-s}$. For $\mathrm{Re}\,s > 0$: $\eta(s) = \sum_{n\ge1}(-1)^{n+1}n^{-s}$. The *completed zeta function* is
$\xi(s) = \frac12s(s - 1)\pi^{-s/2}\Gamma(\frac s2)\zeta(s)$. Here $\Gamma(s) = \int_0^\infty x^{s-1}e^{-x}dx$ for $\mathrm{Re}\,s > 0$, continued by $\Gamma(s + 1) = s\Gamma(s)$ to a meromorphic function with simple poles at $0, -1, -2, \ldots$ and no zeros.

**Definition 4 (zeros).** The *trivial zeros* of $\zeta$ are $-2, -4, -6, \ldots$; the others are *nontrivial*. The *critical strip* is $0 \le \mathrm{Re}\,s \le 1$, the *critical line* $\mathrm{Re}\,s = \frac12$.

## 4. Worked examples

### (a) Uniqueness of continuation

$\Gamma(s)$ is defined by an integral for $\mathrm{Re}\,s > 0$, and $\Gamma(s) = \Gamma(s + n)/(s(s + 1)\cdots(s + n - 1))$ there. The right side is meromorphic on $\mathrm{Re}\,s > -n$. By the identity theorem
any two continuations agree, so this defines $\Gamma$ on $\mathbb C$ minus the non-positive integers, with residue $\frac{(-1)^n}{n!}$ at $-n$.

### (b) Re-expanding a geometric series

$\sum z^n$ converges for $|z| < 1$. About $c = -\frac12$, $\frac1{1 - z} = \frac1{(1 - c) - (z - c)} = \sum_n\frac{(z - c)^n}{(1 - c)^{n+1}}$, converging for $|z - c| < |1 - c| = \frac32$, a disc reaching $z = -2$. Its value at
$z = -1.8$ is $\frac1{2.8}$, where the original series diverges. The simulation sums 400 terms and checks this.

### (c) Continuing log around the origin

Start with the principal branch $\log z = \sum_{n\ge1}\frac{(-1)^{n+1}(z - 1)^n}n$ on $|z - 1| < 1$. Re-expand about $c$: $\log z = \log c + \sum_{n\ge1}\frac{(-1)^{n+1}}n(\frac{z - c}c)^n$, valid for $|z - c| < |c|$. Take
16 equally spaced centres $c_k = e^{2\pi ik/16}$ around the unit circle; each disc contains the next centre. Summing the increments gives $\log 1 = 2\pi i$ after one loop, not $0$. The
simulation does this with 80 terms per disc.

### (d) Values of zeta

$\zeta(2) = \frac{\pi^2}6$ and $\zeta(4) = \frac{\pi^4}{90}$ (Euler). The continuation gives $\zeta(0) = -\frac12$, $\zeta(-1) = -\frac1{12}$, $\zeta(-3) = \frac1{120}$, $\zeta(-5) = -\frac1{252}$, and $\zeta(\frac12) = -1.4603545\ldots$.
Near the pole, $\zeta(s) = \frac1{s - 1} + \gamma + O(s - 1)$ with Euler's constant $\gamma = 0.5772\ldots$.

## 5. Faded example

Compute $\zeta(-1)$ from $\zeta(1 - 2k) = -\frac{B_{2k}}{2k}$ and check it against the functional equation.

1. $k = 1$: $B_2 = \frac16$, so $\zeta(-1) = -\frac1{12}$.
2. Functional equation (Theorem 5 below): $\zeta(s) = 2^s\pi^{s-1}\sin\frac{\pi s}2\,\Gamma(1 - s)\zeta(1 - s)$. At $s = -1$: $2^{-1}\pi^{-2}\sin(-\frac\pi2)\Gamma(2)\zeta(2) = \frac1{2\pi^2}\cdot(-1)\cdot1\cdot\frac{\pi^2}6 = -\frac1{12}$. ✓
3. At $s = -2$: $\sin(-\pi) = 0$ while $\Gamma(3)\zeta(3)$ is finite, so $\zeta(-2) = 0$: a trivial zero.

Now you: compute $\zeta(-3)$ both ways. *(Answer: $B_4 = -\frac1{30}$ gives $\zeta(-3) = \frac1{120}$. Functional equation: $2^{-3}\pi^{-4}\sin(-\frac{3\pi}2)\Gamma(4)\zeta(4) = \frac18\cdot\frac1{\pi^4}\cdot1\cdot6\cdot\frac{\pi^4}{90} = \frac6{720} = \frac1{120}$.)*

## 6. Quick checks

1. Can a nonzero entire function vanish at every integer? *(Yes, $\sin\pi z$: the integers have no limit point in $\mathbb C$.)*
2. Why does $\sum z^{2^n}$ have no continuation past $|z| = 1$? *(It tends to $\infty$ along radii to a dense set of points $e^{2\pi ik/2^m}$, so the unit circle is a natural boundary.)*
3. Where is $\zeta(s) \ne 0$ obviously? *(For $\mathrm{Re}\,s > 1$ by the Euler product, and so for $\mathrm{Re}\,s < 0$ except at the trivial zeros, by the functional equation.)*
4. What does the Riemann hypothesis say about $\xi(\frac12 + it)$? *(It is a real-valued function of real $t$, and RH says all its zeros are real: no zeros off the line.)*

## 7. Theory

**Theorem 1 (zeros are isolated; identity theorem).** If $f$ is holomorphic on a domain $U$ and not identically zero, its zeros have no limit point in $U$. Hence two holomorphic functions on $U$ that agree on a
set with a limit point in $U$ are equal.

*Proof.* Let $A$ be the set of $z \in U$ where all derivatives $f^{(n)}(z)$ vanish. $A$ is closed (each $f^{(n)}$ is continuous) and open (at $z \in A$ the Taylor series is 0, so $f \equiv 0$ on a disc, and all derivatives vanish
there). $U$ is connected, so $A = \emptyset$ or $A = U$. If $A = \emptyset$, at each zero $z_0$ some derivative is nonzero, so $f(z) = (z - z_0)^mg(z)$ with $g(z_0) \ne 0$, and $f \ne 0$ on a punctured disc around $z_0$:
zeros are isolated. Apply this to $f - g$. $\square$

**Corollary 2 (permanence of identities).** If $F(z_1, z_2)$ is holomorphic in each variable and $F(x, y) = 0$ for real $x, y$, then $F = 0$. So $e^{z+w} = e^ze^w$, $\sin^2z + \cos^2z = 1$ and $\Gamma(z + 1) = z\Gamma(z)$ hold on
their whole domains.

**Theorem 3 (monodromy).** Let $\gamma_0, \gamma_1$ be paths from $a$ to $b$ that are homotopic with fixed endpoints through paths $\gamma_u$, and suppose a function element at $a$ can be continued along every $\gamma_u$.
Then the continuations along $\gamma_0$ and $\gamma_1$ give the same function element at $b$. In particular, if $f$ can be continued along every path in a simply connected domain $U$, it defines a single-valued holomorphic function on $U$.

*Proof sketch.* A continuation along a path is unique (by the identity theorem, two chains agree on overlaps). For $u'$ close to $u$, $\gamma_{u'}$ stays inside the discs of the chain along $\gamma_u$ (by uniform continuity
of the homotopy and a Lebesgue-number argument), so the same chain continues $f$ along $\gamma_{u'}$ and gives the same end value. Hence the end value is locally constant in $u$, and $[0, 1]$ is connected. $\square$

For $\log z$ on $\mathbb C\setminus\{0\}$, the loop around 0 is not null-homotopic, and continuation along it adds $2\pi i$ (example (c)); the derivative $\frac1z$ is single-valued, and
$\oint\frac{dz}z = 2\pi i$ is the change. This is the residue theorem seen as monodromy.

### Continuing zeta

**Theorem 4 (continuation to $\mathrm{Re}\,s > 0$).** For $\mathrm{Re}\,s > 1$, $\eta(s) = (1 - 2^{1-s})\zeta(s)$. The series for $\eta$ converges for $\mathrm{Re}\,s > 0$ and defines a holomorphic function there, so
$\zeta(s) = \eta(s)/(1 - 2^{1-s})$ continues $\zeta$ to $\mathrm{Re}\,s > 0$, except possibly where $2^{1-s} = 1$, i.e. $s = 1 + \frac{2\pi ik}{\log2}$. At $s = 1$, $\eta(1) = \log2$ gives a simple pole of residue 1.

*Proof.* $\zeta(s) - \eta(s) = 2\sum_n(2n)^{-s} = 2^{1-s}\zeta(s)$. Grouping $\eta$ in pairs, $(2m - 1)^{-s} - (2m)^{-s} = s\int_{2m-1}^{2m}x^{-s-1}dx$, which is $O(|s|m^{-\sigma-1})$, so the paired series converges locally uniformly for
$\sigma > 0$. (The other zeros of $1 - 2^{1-s}$ are cancelled by zeros of $\eta$; the continuation of Theorem 6 is holomorphic there.) $\square$

**Euler–Maclaurin continuation.** For any $N$ and $M$,
$$\zeta(s) = \sum_{n<N}n^{-s} + \frac{N^{1-s}}{s - 1} + \frac{N^{-s}}2 + \sum_{k=1}^M\frac{B_{2k}}{(2k)!}s(s + 1)\cdots(s + 2k - 2)N^{-s-2k+1} + R_M(s),$$
where $R_M$ is an integral that converges for $\mathrm{Re}\,s > 1 - 2M$. So this continues $\zeta$ to $\mathrm{Re}\,s > 1 - 2M$ for every $M$, and it is how the scene and the simulation compute $\zeta$ to ten digits.
At $s = 1 - 2k$ (with $N = 1$, $M \ge k$) the formula gives $\zeta(1 - 2k) = -\frac{B_{2k}}{2k}$ exactly, and at $s = -2k$ it gives 0.

**Theorem 5 (Riemann: continuation and functional equation).** $\Lambda(s) = \pi^{-s/2}\Gamma(\frac s2)\zeta(s)$ extends to a meromorphic function on $\mathbb C$ with simple poles at $s = 0$ and $s = 1$ only, and $\Lambda(s) = \Lambda(1 - s)$. Equivalently,
$\xi(s) = \frac12s(s - 1)\Lambda(s)$ is entire and $\xi(s) = \xi(1 - s)$, and
$$\zeta(s) = 2^s\pi^{s-1}\sin\Big(\frac{\pi s}2\Big)\Gamma(1 - s)\zeta(1 - s).$$

*Proof.* Substituting $x \mapsto \pi n^2x$ in the Gamma integral, $\pi^{-s/2}\Gamma(\frac s2)n^{-s} = \int_0^\infty x^{s/2-1}e^{-\pi n^2x}dx$. Summing over $n \ge 1$ (allowed for $\sigma > 1$),
$$\Lambda(s) = \int_0^\infty x^{s/2-1}\omega(x)\,dx, \qquad \omega(x) = \sum_{n\ge1}e^{-\pi n^2x} = \frac{\vartheta(x) - 1}2.$$
Poisson summation gives $\vartheta(1/x) = \sqrt x\,\vartheta(x)$, i.e. $\omega(1/x) = \sqrt x\,\omega(x) + \frac{\sqrt x - 1}2$. Split the integral at $x = 1$ and substitute $x \mapsto 1/x$ in the part over $(0, 1)$:
$$\Lambda(s) = \int_1^\infty\big(x^{s/2} + x^{(1-s)/2}\big)\omega(x)\frac{dx}x - \frac1s - \frac1{1 - s}.$$
Since $\omega(x) = O(e^{-\pi x})$, the integral is entire, and the right side is visibly symmetric under $s \leftrightarrow 1 - s$. The poles are at $0$ and $1$ only. The second form follows from the reflection
$\Gamma(s)\Gamma(1 - s) = \frac\pi{\sin\pi s}$ and the duplication formula. $\square$

**Corollary 6.** (i) $\zeta$ is meromorphic on $\mathbb C$, with a single simple pole at $s = 1$ (residue 1): the pole of $\Lambda$ at 0 comes from $\Gamma(\frac s2)$. (ii) $\zeta(-2k) = 0$: $\Lambda(-2k) = \Lambda(1 + 2k)$ is finite and
nonzero while $\Gamma(-k)$ has a pole. (iii) For $\sigma < 0$, $\zeta(s) \ne 0$ except at the trivial zeros (from $\zeta(1 - s) \ne 0$ and the functional equation). (iv) All other zeros lie in $0 \le \sigma \le 1$ and are
symmetric under $s \mapsto 1 - s$ (functional equation) and $s \mapsto \overline s$ ($\zeta(\overline s) = \overline{\zeta(s)}$), so they come in groups of four, or pairs on the critical line.

### The zeros and the primes

**Theorem 7 (Hadamard, de la Vallée Poussin, 1896).** $\zeta(1 + it) \ne 0$ for real $t$. Consequently the prime number theorem $\pi(x) \sim \frac x{\log x}$ holds.

*Idea.* From the Euler product, $\log|\zeta(\sigma + it)| = \sum_p\sum_k\frac{\cos(kt\log p)}{kp^{k\sigma}}$, and $3 + 4\cos\theta + \cos2\theta = 2(1 + \cos\theta)^2 \ge 0$ gives $|\zeta(\sigma)^3\zeta(\sigma + it)^4\zeta(\sigma + 2it)| \ge 1$ for $\sigma > 1$.
If $\zeta(1 + it) = 0$, as $\sigma \to 1^+$ the left side behaves like $(\sigma - 1)^{-3}(\sigma - 1)^4 \to 0$, a contradiction. The prime number theorem then follows by a Tauberian argument or by contour
integration; see <Ref to="math/number-theory/analytic-number-theory">Analytic number theory</Ref>. $\square$

**Riemann's explicit formula (stated).** For $x > 1$ not a prime power, with $\psi(x) = \sum_{p^k\le x}\log p$,
$$\psi(x) = x - \sum_\rho\frac{x^\rho}\rho - \log2\pi - \tfrac12\log(1 - x^{-2}),$$
the sum over nontrivial zeros $\rho$ taken symmetrically ($|\mathrm{Im}\,\rho| < T$, $T \to \infty$). Proof: apply the residue theorem to $-\frac1{2\pi i}\int\frac{\zeta'}\zeta(s)\frac{x^s}sds$ over a tall rectangle; the poles are $s = 1$ (giving $x$),
$s = \rho$ (giving $-x^\rho/\rho$), $s = 0$ and the trivial zeros. A zero $\rho = \beta + i\gamma$ contributes an oscillation of size $x^\beta/|\rho|$; so $\psi(x) - x = O(x^{\theta + \epsilon})$ iff no zero has real part above $\theta$.

**The Riemann hypothesis.** All nontrivial zeros satisfy $\mathrm{Re}\,\rho = \frac12$. Equivalent forms: $\psi(x) = x + O(\sqrt x\log^2x)$; $\pi(x) = \mathrm{li}(x) + O(\sqrt x\log x)$ (von Koch, 1901); $\sum_{n\le x}\mu(n) = O(x^{1/2+\epsilon})$ for
the Möbius function. What is known: the zeros counted up to height $T$ number $N(T) = \frac T{2\pi}\log\frac T{2\pi e} + \frac78 + O(\log T)$ (Riemann–von Mangoldt; 10 zeros below 50 and 29 below 100);
infinitely many lie on the line (Hardy, 1914), at least 40% of them do (Conrey, 1989, improved since); there are none with $\sigma \ge 1 - \frac c{\log|t|}$ (the classical zero-free region); and more than $10^{13}$ of them
have been checked to lie on the line. Hardy's function $Z(t) = e^{i\theta(t)}\zeta(\frac12 + it)$, with $\theta(t) = \mathrm{Im}\log\Gamma(\frac14 + \frac{it}2) - \frac t2\log\pi$, is real for real $t$, so zeros on the line are
found as sign changes of $Z$. The simulation finds the ten zeros below height 50 this way.

### Going deeper

- *$L$-functions.* Dirichlet characters $\chi$ give $L(s, \chi) = \sum\chi(n)n^{-s} = \prod_p(1 - \chi(p)p^{-s})^{-1}$, with continuation and functional equation; $L(1, \chi) \ne 0$ proves Dirichlet's theorem on primes in progressions.
  Elliptic curves and modular forms have $L$-functions too (see the BSD conjecture in <a href="/math/number-theory/elliptic-curves/">Elliptic curves</a>).
- *Riemann surfaces.* The many values of a function continued along all paths form a single-valued function on a surface spread over the plane; see <a href="/math/complex/riemann-surfaces/">Riemann surfaces</a>.
- *Random matrices.* Montgomery (1973) found that the spacings of zeros on the critical line follow the same statistics as eigenvalues of large random unitary matrices, a fact Dyson recognised over tea; Odlyzko's computations confirmed it to high precision.

## 8. Pitfalls

- **Continuation is not summation.** $1 + 2 + 3 + \cdots$ diverges; $\zeta(-1) = -\frac1{12}$ is a value of the continued function, not a sum of the series. Different summation methods can give different values for other series.
- **Connectedness matters.** The identity theorem needs $U$ connected and the limit point inside $U$: $\sin\frac1z$ vanishes at $\frac1{k\pi} \to 0$, but $0 \notin$ its domain.
- **Continuations need not exist.** $\sum z^{2^n}$ has the unit circle as a natural boundary.
- **Path dependence.** Continuation along a path is unique, but different paths can give different results when the domain isn't simply connected.
- **Trivial vs nontrivial zeros.** RH is about the zeros in the critical strip; the zeros at $-2, -4, \ldots$ come from the Gamma factor and are fully understood.
- **Numerical evidence is not proof.** Some statements about primes fail first at enormous heights (Skewes' number, for $\pi(x) < \mathrm{li}(x)$).

## 9. Simulation

[`sims/zeta.py`](sims/zeta.py) computes exact Bernoulli numbers and $\zeta$ by Euler–Maclaurin summation; checks $\zeta(2k)$, $\zeta(1 - 2k) = -B_{2k}/2k$, the trivial zeros and Euler's constant at the pole; checks the
Euler product and the alternating series; implements $\Gamma$ (Lanczos) and checks the functional equation and the symmetry of $\xi$; finds the ten zeros below height 50 as sign changes of Hardy's $Z(t)$ and checks the
Riemann–von Mangoldt count; continues $\log z$ and $\sqrt z$ around the circle by re-expanding power series in 16 discs; and re-expands the geometric series about $-\frac12$.

## 12. Connections

- ← <Ref to="math/complex/holomorphic-functions">Holomorphic functions</Ref>: power series and analyticity.
- ← <Ref to="math/complex/residues">Residues</Ref>: the residue theorem and the argument principle, for the explicit formula and for counting zeros.
- ↔ <Ref to="math/number-theory/divisibility-and-primes">Divisibility and primes</Ref>: unique factorisation gives the Euler product.
- → <Ref to="math/number-theory/analytic-number-theory">Analytic number theory</Ref>: the prime number theorem and primes in progressions.
- → <a href="/math/complex/riemann-surfaces/">Riemann surfaces</a>: where multivalued continuations become single-valued.

### Further reading

- Needham, *Visual Complex Analysis*, ch. 2 and 5: pictures of branch points and of continuation.
- Stein and Shakarchi, *Complex Analysis*, ch. 6–7: Gamma, zeta, the functional equation and a complete proof of the prime number theorem.
- Edwards, *Riemann's Zeta Function*: Riemann's paper explained, with the explicit formula and the computation of zeros.
