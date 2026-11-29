# Moment generating and characteristic functions

Adding independent random variables means convolving their distributions. Convolution is awkward to
compute and almost impossible to iterate a thousand times by hand. A transform turns it into
multiplication: replace a law by $\mathbb E[s^X]$, $\mathbb E[e^{tX}]$ or $\mathbb E[e^{itX}]$, and the transform of an independent sum is
the product of the transforms. Taking $n$-th powers and limits is easy. That is why the central limit
theorem, which is a statement about $n$-fold convolutions, has a two-line proof once characteristic functions
are available.

This chapter covers:
- probability generating functions for counts, and random sums (the combinatorial side is in
  [combinatorics and generating functions](/math/discrete/generating-functions/));
- moment generating functions, cumulants, and when moments determine a law;
- characteristic functions: existence, inversion, uniqueness, and what smoothness and decay say;
- Lévy's continuity theorem and the proof of the central limit theorem;
- the Berry–Esseen bound and the Edgeworth correction;
- the Cauchy law, stable laws and infinitely divisible laws.

## 1. Hook: ten dice

Roll ten fair dice. What is the chance that they total exactly 35?

One die has probability generating function $G(s) = \frac16(s + s^2 + \dots + s^6)$: the coefficient of $s^k$ is
$P(\text{face} = k)$. For independent dice the exponents add when the powers of $s$ multiply, so the sum of ten
dice has generating function $G(s)^{10}$, and

$$P(S = 35) = [s^{35}]\,G(s)^{10} = \frac{4\,395\,456}{6^{10}} = 0.07269.$$

The normal approximation with mean 35 and variance $10 \cdot \frac{35}{12} = 29.17$ gives 0.07376, which is close.
In the tail it is worse: $P(S \ge 50)$ is $2.89 \times 10^{-3}$ exactly against $3.63 \times 10^{-3}$ from the normal.
The polynomial gives the exact answer. Its continuous relative, the characteristic function, explains *why*
the normal approximation works at all.

## 2. Intuition: a transform makes independence multiplicative

The exponential turns sums into products: $e^{t(x + y)} = e^{tx}e^{ty}$. So if $X$ and $Y$ are independent,

$$\mathbb E\,e^{t(X + Y)} = \mathbb E\,e^{tX}\,\mathbb E\,e^{tY}.$$

Any function of the form $u \mapsto e^{tu}$, $s^u$ or $e^{itu}$ does the same. Each choice of $t$ is one "probe" of the
law. The whole family of probes turns out to determine the law, and the probe near $t = 0$ sees the moments:
$e^{tX} = 1 + tX + t^2X^2/2 + \cdots$.

For the CLT the picture is this. Standardise the sum, $Z_n = (S_n - n\mu)/(\sigma\sqrt n)$. Its transform is the $n$-th
power of the transform of one term, evaluated at $t/\sqrt n$, where it is $1 - t^2/2n + o(1/n)$. And
$(1 - t^2/2n)^n \to e^{-t^2/2}$, which is the transform of $N(0, 1)$. Everything about one term except its mean and
variance is in the $o(1/n)$ and disappears in the limit.

## 3. Definitions

Let $X$ be a real random variable.

**Probability generating function** (for $X$ with values in $\{0, 1, 2, \dots\}$):
$G_X(s) = \mathbb E\,s^X = \sum_{k \ge 0}P(X = k)s^k$, defined at least for $\lvert s\rvert \le 1$.

**Moment generating function:** $M_X(t) = \mathbb E\,e^{tX} \in (0, \infty]$. It is always finite at $t = 0$ and may be infinite
everywhere else.

**Cumulant generating function:** $K_X(t) = \log M_X(t) = \sum_{r \ge 1}\kappa_r t^r/r!$, where it is finite near 0. The
coefficients $\kappa_r$ are the **cumulants**: $\kappa_1 = \mathbb E X$, $\kappa_2 = \operatorname{Var}X$, $\kappa_3 = \mathbb E(X - \mu)^3$, and
$\kappa_4 = \mathbb E(X - \mu)^4 - 3\sigma^4$.

**Characteristic function:** $\varphi_X(t) = \mathbb E\,e^{itX} = \mathbb E\cos tX + i\,\mathbb E\sin tX$, for $t \in \mathbb R$. If $X$ has density $f$,
$\varphi_X(t) = \int e^{itx}f(x)\,dx$ is the Fourier transform of $f$ (with the sign convention of probabilists).

For a random vector $X \in \mathbb R^d$, $\varphi_X(t) = \mathbb E\,e^{i\langle t, X\rangle}$ for $t \in \mathbb R^d$.

| law | PGF / MGF | characteristic function |
|---|---|---|
| Bernoulli($p$) | $1 - p + ps$ | $1 - p + pe^{it}$ |
| Binomial($n, p$) | $(1 - p + ps)^n$ | $(1 - p + pe^{it})^n$ |
| Poisson($\lambda$) | $e^{\lambda(s - 1)}$ | $e^{\lambda(e^{it} - 1)}$ |
| Geometric on $\{0, 1, \dots\}$, $P(k) = (1 - p)^kp$ | $p/(1 - (1 - p)s)$ | $p/(1 - (1 - p)e^{it})$ |
| Uniform($-1, 1$) | $\sinh t/t$ | $\sin t/t$ |
| Exponential($\lambda$) | $\lambda/(\lambda - t)$, $t < \lambda$ | $\lambda/(\lambda - it)$ |
| Gamma($k, \lambda$) | $(\lambda/(\lambda - t))^k$ | $(\lambda/(\lambda - it))^k$ |
| $N(\mu, \sigma^2)$ | $e^{\mu t + \sigma^2t^2/2}$ | $e^{i\mu t - \sigma^2t^2/2}$ |
| Cauchy (standard) | $\infty$ for $t \ne 0$ | $e^{-\lvert t\rvert}$ |

## 4. Worked examples

### Example 1: moments of the exponential

$M(t) = \frac{1}{1 - t} = \sum_k t^k$ for $\lvert t\rvert < 1$. Matching with $\sum_k \mathbb E X^k\,t^k/k!$ gives $\mathbb E X^k = k!$. The cumulants
come from $K(t) = -\log(1 - t) = \sum_r t^r/r$, so $\kappa_r = (r - 1)!$: mean 1, variance 1, third cumulant 2, fourth 6.

The sum $S_n$ of $n$ independent Exp(1) variables has $M = (1 - t)^{-n}$, which is the Gamma($n$, 1) MGF, so $S_n$ is
Gamma($n$, 1). Cumulants add, so $\kappa_r(S_n) = n(r - 1)!$. The standardised sum has skewness
$\kappa_3/\kappa_2^{3/2} = 2n/n^{3/2} = 2/\sqrt n$ and excess kurtosis $\kappa_4/\kappa_2^2 = 6/n$. With $n = 10$ that is 0.63 and 0.6;
with $n = 100$, 0.2 and 0.06. The skewness is what the normal approximation misses first.

### Example 2: a random sum

A shop gets $N \sim$ Poisson($\lambda$) customers a day, and each independently buys with probability $p$. The number
of buyers is $B = \sum_{j \le N}\xi_j$ with $\xi_j \sim$ Bernoulli($p$). Conditioning on $N$,

$$G_B(s) = \mathbb E\big[\mathbb E[s^B \mid N]\big] = \mathbb E\big[G_\xi(s)^N\big] = G_N(G_\xi(s)) = e^{\lambda(1 - p + ps - 1)} = e^{\lambda p(s - 1)}.$$

So $B \sim$ Poisson($\lambda p$): thinning a Poisson count gives a Poisson count. In general a random sum has PGF
$G_N \circ G_\xi$. Iterating the same composition gives the branching process, whose extinction probability is the
smallest root of $q = G(q)$ (see [random graphs](/math/probability/random-graphs/)).

### Example 3: the sum of twelve uniforms

Let $U_1, \dots, U_{12}$ be independent uniform on $(0, 1)$. Each $U_j - \frac12$ has variance $\frac1{12}$ and characteristic function
$\frac{\sin(t/2)}{t/2}$. So $Z = U_1 + \dots + U_{12} - 6$ has mean 0, variance 1, and

$$\varphi_Z(t) = \Big(\frac{\sin(t/2)}{t/2}\Big)^{12} = \Big(1 - \frac{t^2}{24} + \frac{t^4}{1920} - \cdots\Big)^{12} = 1 - \frac{t^2}2 + \frac{t^4}{8}\Big(1 - \frac{1}{30}\Big) - \cdots$$

against $e^{-t^2/2} = 1 - \frac{t^2}2 + \frac{t^4}8 - \cdots$. The fourth cumulant is $12 \cdot (-\frac1{120}) = -0.1$. This was a standard
way to generate normal variables. Its density is within 0.005 of the normal density everywhere, but it is
zero beyond $\pm6$ and has only $1.7 \times 10^{-5}$ of probability beyond $\pm4$, against $6.3 \times 10^{-5}$ for the normal.

### Example 4: inversion recovers a Poisson law

For an integer-valued $X$, $\varphi$ is $2\pi$-periodic and $P(X = k) = \frac1{2\pi}\int_{-\pi}^{\pi}\varphi(t)e^{-itk}\,dt$, the Fourier
coefficient. For Poisson(3), $\varphi(t) = e^{3(e^{it} - 1)}$, and numerical integration gives $P(X = 2) = 0.224042$, equal to
$e^{-3}\cdot 9/2$ to six figures. This is also how the FFT computes the law of a sum of many independent
integer-valued variables: transform, raise to a power, transform back.

## 5. Faded example

Let $S_n$ be the number of heads in $n$ fair coin flips, and $Z_n = (S_n - n/2)/(\sqrt n/2)$.

1. The characteristic function of one flip, centred, $\xi = B - \frac12$, is $\frac12(e^{it/2} + e^{-it/2}) =$ ____.
2. So $\varphi_{Z_n}(t) = \big(\cos(t/\sqrt n)\big)^{n}$, and $\log\varphi_{Z_n}(t) = n\log\cos(t/\sqrt n) = n\big(-\frac{t^2}{2n} - \frac{t^4}{12n^2} + \cdots\big) \to$ ____.
3. By Lévy's continuity theorem, $Z_n \to$ ____ in distribution.
4. The $t^4$ term shows the fourth cumulant of $Z_n$ is ____, which is the first correction.

(Answers: $\cos(t/2)$; $-t^2/2$; $N(0, 1)$; $-2/n$. Check: each $2\xi$ is $\pm1$ with $\kappa_4 = -2$, and the
standardised sum has $\kappa_4 = n \cdot (-2)/n^2$.)

## 6. Quick checks

1. Why does every random variable have a characteristic function, but not every one an MGF? *($\lvert e^{itX}\rvert = 1$ is bounded; $e^{tX}$ is not.)*
2. What is $\varphi_{aX + b}(t)$? *($e^{ibt}\varphi_X(at)$.)*
3. If $\varphi_X$ is real, what can you say about $X$? *(Its law is symmetric: $\varphi_{-X} = \overline{\varphi_X} = \varphi_X$, so $-X$ has the same law.)*
4. Which cumulants does a normal law have? *(Only $\kappa_1$ and $\kappa_2$; all higher cumulants are zero, since $K$ is quadratic.)*
5. If $\varphi_n(t) \to e^{-t^2/2}$ for each $t$, what follows? *($X_n \to N(0, 1)$ in distribution, by Lévy's continuity theorem.)*

## 7. Theory

### 7.1 Probability generating functions

For a count $X$, $G_X$ is a power series with non-negative coefficients summing to 1, so it converges on
$\lvert s\rvert \le 1$ and determines the law: $P(X = k) = G^{(k)}(0)/k!$. Moments come from the other end:
$G'(1^-) = \mathbb E X$ and $G''(1^-) = \mathbb E X(X - 1)$, finite or infinite together with the moments. Independence gives
$G_{X + Y} = G_XG_Y$, and a random sum $S_N$ with $N$ independent of the i.i.d. $\xi_j$ has $G_{S_N} = G_N \circ G_\xi$, which
gives Wald's identity $\mathbb E S_N = \mathbb E N\,\mathbb E\xi$ by the chain rule.

The combinatorial uses (recurrences, Catalan numbers, singularity analysis) are in
[combinatorics and generating functions](/math/discrete/generating-functions/), and branching processes in
[random graphs](/math/probability/random-graphs/).

### 7.2 Moment generating functions and the moment problem

**Theorem.** If $M_X(t) < \infty$ for $\lvert t\rvert < \delta$, then $X$ has moments of all orders,
$M_X(t) = \sum_k \mathbb E X^k\,t^k/k!$ on that interval, and $M_X$ determines the law of $X$: if $M_Y = M_X$ on some
neighbourhood of 0, then $Y \overset{d}= X$.

The first two claims follow from $e^{\lvert tx\rvert} \le e^{tx} + e^{-tx}$ and dominated convergence. The uniqueness is best
proved through characteristic functions: $M$ extends to an analytic function of $z = t + iu$ in the strip
$\lvert\operatorname{Re}z\rvert < \delta$, and its values on the imaginary axis are $\varphi$.

**Moments do not always determine the law.** If $X$ is lognormal, $\log X \sim N(0, 1)$, then
$\mathbb E X^k = e^{k^2/2}$ for every $k$, but the density $f(x)\big(1 + \sin(2\pi\log x)\big)$ has the same moments: substituting
$x = e^y$, $\int e^{ky}\phi(y)\sin(2\pi y)\,dy = e^{k^2/2}\,\mathbb E\sin(2\pi(Z + k)) = 0$, because $\mathbb E\sin(2\pi Z) = 0$ by symmetry and
the shift by an integer $k$ does not change the sine. The moments grow too fast. **Carleman's condition**
$\sum_k (\mathbb E X^{2k})^{-1/2k} = \infty$ is sufficient for the moments to determine the law, and a finite MGF near 0
implies it.

**Cumulants** add over independent sums, because $K_{X + Y} = K_X + K_Y$, and scale as $\kappa_r(aX) = a^r\kappa_r(X)$. So
for $Z_n = (S_n - n\mu)/(\sigma\sqrt n)$,

$$\kappa_1(Z_n) = 0, \quad \kappa_2(Z_n) = 1, \quad \kappa_r(Z_n) = \frac{n\kappa_r}{(\sigma\sqrt n)^r} = \frac{\kappa_r}{\sigma^r}\,n^{1 - r/2} \to 0 \quad (r \ge 3).$$

All the higher cumulants vanish in the limit, and the only law with $\kappa_r = 0$ for $r \ge 3$ is the normal. This is
the CLT by cumulants, valid when the MGF exists. It also shows the order of the corrections: the skewness
decays like $n^{-1/2}$ and the excess kurtosis like $n^{-1}$.

### 7.3 Characteristic functions

**Properties.** For every $X$:

1. $\varphi(0) = 1$, $\lvert\varphi(t)\rvert \le 1$, and $\varphi(-t) = \overline{\varphi(t)}$.
2. $\varphi$ is uniformly continuous: $\lvert\varphi(t + h) - \varphi(t)\rvert \le \mathbb E\lvert e^{ihX} - 1\rvert \to 0$ as $h \to 0$, by dominated convergence,
   and the bound does not depend on $t$.
3. If $\mathbb E\lvert X\rvert^k < \infty$, then $\varphi$ is $k$ times continuously differentiable, $\varphi^{(k)}(0) = i^k\,\mathbb E X^k$, and
   $\varphi(t) = \sum_{j \le k}\frac{(it)^j}{j!}\mathbb E X^j + o(\lvert t\rvert^k)$.
4. If $X$ and $Y$ are independent, $\varphi_{X + Y} = \varphi_X\varphi_Y$.
5. If $\int\lvert\varphi\rvert < \infty$, then $X$ has a bounded continuous density. More generally, the faster $\varphi$ decays, the
   smoother the density; a law with an atom has $\limsup_{t\to\infty}\lvert\varphi(t)\rvert > 0$, and a lattice law has $\lvert\varphi\rvert = 1$ at a
   non-zero $t$.

The bound behind property 3 is the one used in the CLT. For real $x$,

$$\Big\lvert e^{ix} - \sum_{j=0}^{k}\frac{(ix)^j}{j!}\Big\rvert \le \min\Big(\frac{\lvert x\rvert^{k+1}}{(k+1)!}, \frac{2\lvert x\rvert^k}{k!}\Big),$$

proved by integrating by parts in $e^{ix} = \sum_{j \le k}(ix)^j/j! + \frac{i^{k+1}}{k!}\int_0^x(x - s)^ke^{is}\,ds$.

**Inversion theorem.** For $a < b$,

$$\lim_{T \to \infty}\frac1{2\pi}\int_{-T}^{T}\frac{e^{-ita} - e^{-itb}}{it}\,\varphi(t)\,dt = P(a < X < b) + \tfrac12P(X = a) + \tfrac12P(X = b).$$

If $\int\lvert\varphi\rvert < \infty$, then $X$ has the density $f(x) = \frac1{2\pi}\int e^{-itx}\varphi(t)\,dt$.

*Proof sketch.* Insert $\varphi(t) = \mathbb E e^{itX}$ and swap the integrals (Fubini is fine on $[-T, T]$, since the integrand
is bounded by $b - a$). The inner integral is $\int_{-T}^{T}\frac{\sin t(X - a) - \sin t(X - b)}{t}\,dt$, which is bounded and
tends to $\pi(\operatorname{sgn}(X - a) - \operatorname{sgn}(X - b))$, because $\int_{-T}^{T}\frac{\sin u}{u}du \to \pi$. Dominated convergence finishes.
$\square$

**Corollary (uniqueness).** The characteristic function determines the law: the intervals $(a, b)$ whose endpoints are not atoms determine the
distribution function. The same holds in $\mathbb R^d$, and gives the **Cramér–Wold device**: the law of a random vector
$X$ is determined by the laws of all its projections $\langle t, X\rangle$, since $\varphi_X(t) = \varphi_{\langle t, X\rangle}(1)$.

**Bochner's theorem** characterises the functions that arise: $\varphi$ is a characteristic function if and only if it
is continuous, $\varphi(0) = 1$, and positive semi-definite, $\sum_{j,k}c_j\bar c_k\varphi(t_j - t_k) \ge 0$. This is the same
statement as "a stationary covariance function is the Fourier transform of a spectral measure", and the
reason random Fourier features approximate shift-invariant kernels
([kernels and RKHS](/math/functional/kernels-and-rkhs/)).

### 7.4 Lévy's continuity theorem

**Theorem (Lévy).** Let $X_n$ have characteristic functions $\varphi_n$.

1. If $X_n \to X$ in distribution, then $\varphi_n(t) \to \varphi_X(t)$ for every $t$.
2. If $\varphi_n(t) \to \varphi(t)$ for every $t$ and $\varphi$ is continuous at 0, then $(X_n)$ is tight, $\varphi$ is the characteristic
   function of some $X$, and $X_n \to X$ in distribution.

Part 1 is immediate, because $x \mapsto e^{itx}$ is bounded and continuous. Part 2 has two steps.

*Tightness.* For $u > 0$, a computation with Fubini gives

$$\frac1u\int_{-u}^{u}\big(1 - \varphi_n(t)\big)\,dt = 2\,\mathbb E\Big[1 - \frac{\sin uX_n}{uX_n}\Big] \ge P\big(\lvert X_n\rvert > 2/u\big),$$

since $1 - \frac{\sin y}{y} \ge \frac12$ when $\lvert y\rvert > 2$. By dominated convergence the left side tends to
$\frac1u\int_{-u}^{u}(1 - \varphi)$, which is small for small $u$ because $\varphi$ is continuous at 0 with $\varphi(0) = 1$. So the mass
escaping beyond $2/u$ is uniformly small: the sequence is tight.

*Identification.* By Prokhorov (Helly's selection theorem), every subsequence has a further subsequence
converging in distribution to some $Y$. By part 1, $\varphi_Y = \varphi$. By uniqueness every such $Y$ has the same law, so
the whole sequence converges. $\square$

The continuity condition matters. If $X_n \sim N(0, n)$, then $\varphi_n(t) = e^{-nt^2/2}$ tends to $\mathbf 1\{t = 0\}$, which is not
continuous at 0, and indeed $X_n$ does not converge: its mass escapes to infinity.

### 7.5 The central limit theorem

**Theorem.** If $X_1, X_2, \dots$ are i.i.d. with mean $\mu$ and variance $\sigma^2 \in (0, \infty)$, then
$Z_n = \frac{S_n - n\mu}{\sigma\sqrt n} \to N(0, 1)$ in distribution.

*Proof.* Let $\psi$ be the characteristic function of $(X_1 - \mu)/\sigma$. By property 3 with $k = 2$,
$\psi(u) = 1 - \frac{u^2}{2} + o(u^2)$ as $u \to 0$. By independence,

$$\varphi_{Z_n}(t) = \psi\Big(\frac{t}{\sqrt n}\Big)^n = \Big(1 - \frac{t^2}{2n} + o\Big(\frac1n\Big)\Big)^n \to e^{-t^2/2}$$

for each fixed $t$. (For complex $z_n$ with $n z_n \to z$, $(1 + z_n)^n \to e^z$, using $\lvert\prod a_j - \prod b_j\rvert \le \sum\lvert a_j - b_j\rvert$ when all
$\lvert a_j\rvert, \lvert b_j\rvert \le 1$.) The limit is the characteristic function of $N(0, 1)$, continuous at 0, so Lévy's theorem gives the
claim. $\square$

The same argument proves the **Lindeberg–Feller** CLT for independent, non-identical summands under
Lindeberg's condition, and the **multivariate CLT** with Cramér–Wold. The proof says nothing about the speed.

**Berry–Esseen.** If $\rho = \mathbb E\lvert X - \mu\rvert^3 < \infty$, then

$$\sup_x\big\lvert P(Z_n \le x) - \Phi(x)\big\rvert \le \frac{C\rho}{\sigma^3\sqrt n},$$

with an absolute constant $C$; the best known value is below 0.48. The proof compares $\varphi_{Z_n}$ with $e^{-t^2/2}$ on
$\lvert t\rvert \lesssim \sqrt n$, and converts that into a bound on distribution functions with Esseen's smoothing
inequality. For Exp(1), $\rho = 12/e - 2 = 2.41$, so at $n = 16$ the bound is 0.29; the actual distance is 0.033. The
rate $n^{-1/2}$ is sharp for lattice laws such as coin flips, where the distribution function of $Z_n$ jumps by
about $0.4/\sqrt n$ at each atom.

**Edgeworth expansion.** One more term of the cumulant expansion gives

$$P(Z_n \le x) = \Phi(x) - \phi(x)\,\frac{\kappa_3}{6\sigma^3\sqrt n}(x^2 - 1) + O(n^{-1})$$

for non-lattice laws with a finite third moment. For a sum of ten Exp(1) variables at $x = 0$: the CLT gives 0.5,
the exact value is 0.54207 and the one-term Edgeworth value 0.54205. The correction is exactly the skewness
from Example 1.

### 7.6 Stable and infinitely divisible laws

The **Cauchy** law has $\varphi(t) = e^{-\lvert t\rvert}$. The mean of $n$ independent copies has
$\varphi_{\bar X_n}(t) = (e^{-\lvert t\rvert/n})^n = e^{-\lvert t\rvert}$: it is again standard Cauchy. In simulation,
$P(\lvert\bar X_n\rvert > 10)$ is 0.062, 0.064 and 0.061 for $n = 1, 10, 1000$, against the exact 0.0635 for every $n$. There is
no law of large numbers: the mean is not defined, and $\varphi$ is not differentiable at 0.

A law is **stable** if for independent copies $X_1, X_2$ and all $a, b > 0$ there are $c > 0$, $d$ with
$aX_1 + bX_2 \overset{d}= cX + d$. The stable laws are exactly the possible limits of $(S_n - b_n)/a_n$ for i.i.d. summands.
The symmetric ones have $\varphi(t) = e^{-c\lvert t\rvert^\alpha}$ with $0 < \alpha \le 2$: $\alpha = 2$ is the normal and $\alpha = 1$ the Cauchy. For
$\alpha < 2$ the tails are $P(\lvert X\rvert > x) \sim C x^{-\alpha}$, and they are the limits for summands whose tails are like that
(the generalised CLT, with $a_n = n^{1/\alpha}$ instead of $\sqrt n$). For $\alpha > 2$ the function $e^{-\lvert t\rvert^\alpha}$ is not a characteristic
function: it would have zero variance.

A law is **infinitely divisible** if for every $n$ it is the law of a sum of $n$ i.i.d. pieces, that is, $\varphi^{1/n}$ is a
characteristic function. Normal, Poisson, Gamma, Cauchy and compound Poisson laws are; uniform and binomial
laws are not (a characteristic function with a zero, like $\sin t/t$, cannot be). The **Lévy–Khintchine** formula
describes them all:

$$\log\varphi(t) = ibt - \frac{\sigma^2t^2}{2} + \int_{\mathbb R\setminus\{0\}}\big(e^{itx} - 1 - itx\mathbf 1\{\lvert x\rvert < 1\}\big)\,\nu(dx),$$

a drift, a Gaussian part and a jump part with Lévy measure $\nu$. These are exactly the laws of $L_1$ for Lévy
processes, which is why Brownian motion and the Poisson process are the two building blocks
([Brownian motion](/math/probability/brownian-motion/), [Poisson processes](/math/probability/poisson-processes/)).

## 8. Pitfalls

- **Using the MGF for heavy tails.** Cauchy, Pareto, lognormal and $t$ laws have no MGF on any neighbourhood of
  0 (the lognormal has all moments but $M(t) = \infty$ for $t > 0$). Use the characteristic function.
- **Matching moments and concluding equal laws.** Equal moments determine the law only under a growth
  condition such as Carleman's; the lognormal is the standard counterexample.
- **Pointwise convergence to a discontinuous limit.** Lévy's theorem needs the limit continuous at 0;
  otherwise mass is escaping to infinity.
- **Reading the CLT as a statement about densities or tails.** Convergence of $\varphi_n$ gives convergence of
  distribution functions. Local limit theorems for densities need extra conditions (and lattice laws have
  none), and relative errors in the far tail are governed by [large deviations](/math/probability/large-deviations/), not by the CLT.
- **Forgetting independence.** $\varphi_{X+Y} = \varphi_X\varphi_Y$ for all $t$ needs independence; uncorrelated is not enough.
  (Conversely, $\varphi_{X + Y} = \varphi_X\varphi_Y$ does not imply independence: there are dependent counterexamples, such as $X = Y$ Cauchy.)

## 9. Simulation

[`sims/transforms.py`](../sims/transforms.py) computes every number in this chapter: the ten-dice law by
multiplying polynomials, the twelve-uniforms density against the normal, the uniform distance between the
characteristic function of a standardised Exp(1) sum and $e^{-t^2/2}$ (which is $0.387/\sqrt n$), Kolmogorov distances
and the Berry–Esseen bound, Cauchy sample means, inversion of the Poisson characteristic function, the
Edgeworth correction and the lognormal moment counterexample.

## 12. Connections

- ← Transforms of random variables: <Ref to="math/probability/random-variables">random variables</Ref>.
- ← $\varphi$ is the Fourier transform of the law, and inversion is Fourier inversion: <Ref to="math/fourier/fourier-transform">the Fourier transform</Ref>.
- → The CLT and its proof: <Ref to="math/probability/limit-theorems">the limit theorems</Ref>.
- ↔ PGFs for counting, recurrences and asymptotics: [combinatorics and generating functions](/math/discrete/generating-functions/).
- ↔ $\log M$ is the function whose Legendre transform is the rate function: [large deviations](/math/probability/large-deviations/).
- ↔ The log-MGF of the sufficient statistic is the log-partition function: [exponential families](/math/statistics/exponential-families/).
- → Convergence in distribution and its tools: [modes of convergence](/math/probability/modes-of-convergence/).

## Further reading

Grimmett and Stirzaker, ch. 5, is the friendliest full account, with branching processes and many
exercises. Durrett, §3.3, proves inversion and the continuity theorem carefully, and §3.7–3.8 cover infinitely
divisible and stable laws. Billingsley, §26–30, treats the moment problem. Feller, volume II, ch. XV–XVII,
is still the best source for stable laws and the Berry–Esseen theorem.
