# Exercises — Moment generating and characteristic functions

🟢 warm-up · 🟡 core · 🔴 stretch · 🟣 proof · 🔁 callback · 💻 simulate. Solutions at the bottom.

---

### GC.1 🟢 Sums of Poissons
Find the PGF of Poisson($\lambda$) and use it to show that the sum of independent Poisson($\lambda$) and Poisson($\mu$) variables is
Poisson($\lambda + \mu$).

### GC.2 🟢 Two characteristic functions
Compute $\varphi$ for Exp(1) and for the uniform law on $(-1, 1)$. Then write down $\varphi$ for Exp($\lambda$) and for the uniform
law on $(a, b)$ using $\varphi_{cX + d}(t) = e^{idt}\varphi_X(ct)$.

### GC.3 🟢 The geometric law
Let $P(X = k) = (1 - p)^{k-1}p$ for $k \ge 1$. Find $G_X$, and from it $\mathbb E X$ and $\operatorname{Var}X$.

### GC.4 🟢 Three dice
Use the PGF to find the probability that three fair dice total 10.

### GC.5 🟡 A geometric number of exponentials
Let $N$ be geometric on $\{1, 2, \dots\}$ with parameter $p$, independent of i.i.d. $\xi_j \sim$ Exp($\lambda$). Show with MGFs that
$\xi_1 + \dots + \xi_N \sim$ Exp($p\lambda$). Interpret this for a Poisson process thinned with probability $p$.

### GC.6 🟡 Poisson cumulants and the Poisson CLT
Show that all cumulants of Poisson($\lambda$) equal $\lambda$. Use characteristic functions to prove that
$(X_\lambda - \lambda)/\sqrt\lambda \to N(0, 1)$ as $\lambda \to \infty$, and give the skewness of $X_\lambda$.

### GC.7 🟡 Poisson's limit, by generating functions
Show that the PGF of Binomial($n, \lambda/n$) converges to that of Poisson($\lambda$) for every $s \in [0, 1]$, and explain why this
implies convergence of every $P(X_n = k)$.

### GC.8 🟡 Real characteristic functions
Show that $\varphi_X$ is real if and only if $X \overset d= -X$. Show that $\lvert\varphi_X\rvert^2$ is always a characteristic function, and
name the random variable. Which law has $\varphi(t) = \cos t$?

### GC.9 🟣 Tightness from the characteristic function
Prove that for every random variable $X$ and $u > 0$,
$P(\lvert X\rvert > 2/u) \le \frac1u\int_{-u}^{u}\big(1 - \varphi(t)\big)\,dt$.

### GC.10 🟣 A second derivative means a finite variance
Suppose $\varphi_X''(0)$ exists. Show that $\mathbb E X^2 < \infty$ and $\mathbb E X^2 = -\varphi''(0)$.
*(Hint: look at $\frac{2 - \varphi(h) - \varphi(-h)}{h^2}$ and use Fatou's lemma.)*

### GC.11 🟣 The lognormal moment problem
Let $\log X \sim N(0, 1)$ with density $f$. Show that for every integer $k \ge 0$,
$\int_0^\infty x^kf(x)\sin(2\pi\log x)\,dx = 0$, so $f_a(x) = f(x)\big(1 + a\sin(2\pi\log x)\big)$ for $\lvert a\rvert \le 1$ are different
densities with the same moments. Why does Carleman's condition fail?

### GC.12 🔴 Which powers are allowed?
Show that $e^{-\lvert t\rvert^\alpha}$ is not a characteristic function when $\alpha > 2$. *(Use GC.10.)* For $\alpha = 2$ and $\alpha = 1$, which
laws do you get?

### GC.13 🔴 The weak law by characteristic functions
Let $X_i$ be i.i.d. with $\mathbb E\lvert X\rvert < \infty$ and mean $\mu$. Show $\varphi_{\bar X_n}(t) \to e^{i\mu t}$, and deduce that $\bar X_n \to \mu$ in
probability. Where does the argument fail for Cauchy variables?

### GC.14 🔁 Gaussian vectors
A random vector $X \in \mathbb R^d$ is called Gaussian if $\langle t, X\rangle$ is normal for every $t$. Show that then
$\varphi_X(t) = \exp\big(i\langle t, \mu\rangle - \frac12t^\top\Sigma t\big)$, so the law is determined by $\mu$ and $\Sigma$. Deduce that uncorrelated
components of a Gaussian vector are independent. (See [the Gaussian](/math/probability/the-gaussian/).)

### GC.15 💻 A hundred dice by FFT
Compute the exact law of the sum of 100 fair dice by raising the discrete Fourier transform of one die to the 100th
power. Compare $P(S = 350)$ with the local normal approximation $1/\sqrt{2\pi\sigma^2}$, and $P(S \ge 400)$ with the normal
tail. Which approximation is better, and why?

---

## Solutions

<details><summary>GC.1</summary>

$G(s) = \sum_k e^{-\lambda}\lambda^ks^k/k! = e^{\lambda(s - 1)}$. By independence $G_{X + Y}(s) = e^{\lambda(s-1)}e^{\mu(s-1)} = e^{(\lambda + \mu)(s - 1)}$,
which is the Poisson($\lambda + \mu$) PGF, and a PGF determines the law.

</details>

<details><summary>GC.2</summary>

Exp(1): $\int_0^\infty e^{itx}e^{-x}\,dx = \frac{1}{1 - it}$. Uniform$(-1, 1)$: $\frac12\int_{-1}^1e^{itx}\,dx = \frac{\sin t}{t}$.
Exp($\lambda$) is $X/\lambda$ with $X \sim$ Exp(1), so $\varphi(t) = \frac{1}{1 - it/\lambda} = \frac{\lambda}{\lambda - it}$. Uniform$(a, b)$ is
$\frac{a + b}2 + \frac{b - a}2U$, so $\varphi(t) = e^{it(a + b)/2}\frac{\sin((b - a)t/2)}{(b - a)t/2} = \frac{e^{itb} - e^{ita}}{it(b - a)}$.

</details>

<details><summary>GC.3</summary>

$G(s) = \sum_{k \ge 1}(1 - p)^{k-1}ps^k = \frac{ps}{1 - (1 - p)s}$. Then $G'(s) = \frac{p}{(1 - (1 - p)s)^2}$, so $\mathbb E X = G'(1) = 1/p$.
$G''(s) = \frac{2p(1 - p)}{(1 - (1 - p)s)^3}$, so $\mathbb E X(X - 1) = 2(1 - p)/p^2$ and
$\operatorname{Var}X = \frac{2(1 - p)}{p^2} + \frac1p - \frac1{p^2} = \frac{1 - p}{p^2}$.

</details>

<details><summary>GC.4</summary>

$[s^{10}]\big(\frac{s + \dots + s^6}{6}\big)^3 = \frac{1}{216}[s^7](1 + s + \dots + s^5)^3$. Write
$(1 - s^6)^3(1 - s)^{-3} = (1 - 3s^6 + \dots)\sum_m\binom{m + 2}{2}s^m$. The coefficient of $s^7$ is
$\binom92 - 3\binom32 = 36 - 9 = 27$. So the probability is $27/216 = 0.125$.

</details>

<details><summary>GC.5</summary>

$M_\xi(t) = \frac{\lambda}{\lambda - t}$ and $G_N(s) = \frac{ps}{1 - (1 - p)s}$. The random sum has
$M(t) = G_N(M_\xi(t)) = \frac{p\lambda/(\lambda - t)}{1 - (1 - p)\lambda/(\lambda - t)} = \frac{p\lambda}{\lambda - t - (1 - p)\lambda} = \frac{p\lambda}{p\lambda - t}$, the Exp($p\lambda$) MGF.
In a Poisson process of rate $\lambda$, keep each point with probability $p$: the waiting time to the first kept point
is a geometric number of Exp($\lambda$) gaps, and the kept points form a Poisson process of rate $p\lambda$.

</details>

<details><summary>GC.6</summary>

$K(t) = \log e^{\lambda(e^t - 1)} = \lambda(e^t - 1) = \lambda\sum_{r \ge 1}t^r/r!$, so $\kappa_r = \lambda$ for all $r$. For the standardised
variable, $\log\varphi(t) = \lambda(e^{it/\sqrt\lambda} - 1) - it\sqrt\lambda = \lambda\big(-\frac{t^2}{2\lambda} + O(\lambda^{-3/2})\big) \to -t^2/2$, so Lévy's theorem
gives $N(0, 1)$. The skewness is $\kappa_3/\kappa_2^{3/2} = \lambda^{-1/2}$.

</details>

<details><summary>GC.7</summary>

$G_n(s) = (1 + \lambda(s - 1)/n)^n \to e^{\lambda(s - 1)}$. Convergence of PGFs on $[0, 1]$ implies convergence of the coefficients:
the functions are power series with non-negative coefficients summing to 1, so they are uniformly bounded
analytic functions on $\lvert s\rvert < 1$ and converge locally uniformly there (Vitali), hence so do all derivatives at 0.
More elementarily, $P(X_n = k) = \binom nk(\lambda/n)^k(1 - \lambda/n)^{n-k} \to e^{-\lambda}\lambda^k/k!$ directly.

</details>

<details><summary>GC.8</summary>

$\varphi_{-X}(t) = \varphi_X(-t) = \overline{\varphi_X(t)}$, so $\varphi_X$ is real iff $\varphi_{-X} = \varphi_X$ iff (by uniqueness) $-X \overset d= X$. If $X'$
is an independent copy, $\varphi_{X - X'} = \varphi_X\overline{\varphi_X} = \lvert\varphi_X\rvert^2$: it is the characteristic function of the symmetrised
variable $X - X'$. $\cos t = \frac12(e^{it} + e^{-it})$ is the law of $\pm1$ with probability $\frac12$ each.

</details>

<details><summary>GC.9</summary>

By Fubini, $\frac1u\int_{-u}^u(1 - e^{itX})\,dt = 2 - \frac{2\sin(uX)}{uX}$ (the imaginary part integrates to 0), so
$\frac1u\int_{-u}^u(1 - \varphi(t))\,dt = 2\,\mathbb E\big[1 - \frac{\sin uX}{uX}\big]$. The integrand is non-negative, and when $\lvert uX\rvert > 2$
it is at least $1 - \frac1{\lvert uX\rvert} \ge \frac12$. So the right side is at least $2 \cdot \frac12P(\lvert uX\rvert > 2) = P(\lvert X\rvert > 2/u)$.

</details>

<details><summary>GC.10</summary>

$\frac{2 - \varphi(h) - \varphi(-h)}{h^2} = \mathbb E\frac{2 - 2\cos hX}{h^2} \to -\varphi''(0)$ as $h \to 0$ (a symmetric second difference
quotient converges to $\varphi''(0)$ when it exists). The integrand is non-negative and tends to $X^2$. By Fatou,
$\mathbb E X^2 \le \liminf_h\mathbb E\frac{2 - 2\cos hX}{h^2} = -\varphi''(0) < \infty$. With a finite second moment, property 3 gives
$\varphi''(0) = -\mathbb E X^2$.

</details>

<details><summary>GC.11</summary>

Substitute $x = e^y$: $\int_0^\infty x^kf(x)\sin(2\pi\log x)\,dx = \int e^{ky}\phi(y)\sin(2\pi y)\,dy$. Complete the square,
$e^{ky}\phi(y) = e^{k^2/2}\phi(y - k)$, and substitute $y = z + k$: the integral is
$e^{k^2/2}\int\phi(z)\sin(2\pi z + 2\pi k)\,dz = e^{k^2/2}\int\phi(z)\sin(2\pi z)\,dz = 0$ by symmetry. Since $\lvert a\sin\rvert \le 1$, $f_a \ge 0$
and integrates to 1 ($k = 0$). Carleman: $\mathbb E X^{2k} = e^{2k^2}$, so $(\mathbb E X^{2k})^{-1/2k} = e^{-k}$, and $\sum_k e^{-k} < \infty$. The
moments grow too fast for them to pin down the law.

</details>

<details><summary>GC.12</summary>

If $\varphi(t) = e^{-\lvert t\rvert^\alpha}$ with $\alpha > 2$, then $\varphi(t) = 1 - \lvert t\rvert^\alpha + o(\lvert t\rvert^\alpha)$, so $\varphi'(0) = 0$ and $\varphi''(0) = 0$. By GC.10,
$\mathbb E X^2 = 0$, so $X = 0$ almost surely and $\varphi \equiv 1$, a contradiction. $\alpha = 2$ gives $N(0, 2)$ and $\alpha = 1$ the standard
Cauchy law.

</details>

<details><summary>GC.13</summary>

With $\mathbb E\lvert X\rvert < \infty$, $\varphi(u) = 1 + i\mu u + o(u)$. So
$\varphi_{\bar X_n}(t) = \varphi(t/n)^n = (1 + i\mu t/n + o(1/n))^n \to e^{i\mu t}$, the characteristic function of the constant $\mu$. Lévy's theorem
gives $\bar X_n \to \mu$ in distribution, and convergence in distribution to a constant is convergence in
probability. For Cauchy variables $\varphi(u) = e^{-\lvert u\rvert}$ is not differentiable at 0, there is no mean, and
$\varphi(t/n)^n = e^{-\lvert t\rvert}$ for every $n$.

</details>

<details><summary>GC.14</summary>

$\langle t, X\rangle$ is normal with mean $\langle t, \mu\rangle$ and variance $t^\top\Sigma t$, where $\mu = \mathbb E X$ and $\Sigma = \operatorname{Cov}X$. So
$\varphi_X(t) = \mathbb E e^{i\langle t, X\rangle} = \varphi_{\langle t, X\rangle}(1) = \exp(i\langle t, \mu\rangle - \frac12t^\top\Sigma t)$, which depends only on $(\mu, \Sigma)$; by
uniqueness, so does the law. If $\Sigma$ is diagonal, $\varphi_X(t) = \prod_j\exp(it_j\mu_j - \frac12\Sigma_{jj}t_j^2) = \prod_j\varphi_{X_j}(t_j)$, which is
the characteristic function of a vector with independent components having the same marginals. By
uniqueness, the components are independent.

</details>

<details><summary>GC.15</summary>

Pad one die's probabilities to length 601 (enough to hold sums up to 600 without wrap-around), take the FFT,
raise it to the 100th power, and invert. The result is $P(S = 350) = 0.023323$, against
$1/\sqrt{2\pi \cdot 291.67} = 0.023360$: a relative error of 0.16%. In the tail, $P(S \ge 400) = 1.823 \times 10^{-3}$ against the
normal $1.875 \times 10^{-3}$, a relative error of 2.9%. The centre is better because the leading correction there is the
fourth cumulant, of order $1/n$ (the die is symmetric, so $\kappa_3 = 0$). In the tail, 2.9 standard deviations out,
the correction terms have grown with powers of $x$, and further out still the error is governed by
[large deviations](/math/probability/large-deviations/).

</details>
