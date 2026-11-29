# The Gaussian

The Gaussian (normal) distribution is the default model for noise, the limit of averages, the
prior in a VAE and the forward process of a diffusion model. This chapter covers:
- the density and where its constant comes from;
- all of its moments and its MGF;
- why sums of Gaussians stay Gaussian;
- how fast its tails fall, with bounds you can use;
- two identities that modern generative models rely on (Stein's lemma and Tweedie's formula);
- why the Gaussian is the "least informative" law of a given variance;
- what a Gaussian looks like in a thousand dimensions.

The central limit theorem's proof is in <a href="/math/probability/limit-theorems/">limit theorems</a>.
Here we take the CLT as the reason the Gaussian is everywhere, and study the distribution itself.

## 1. Hook: a six-sigma day

A stock index moves each day by a random amount with standard deviation $\sigma$, about 1%. If the
moves were Gaussian, how often would you see a day of $6\sigma$ or more, up or down? Guess before
reading on.

$P(|Z| > 6) = 1.97 \times 10^{-9}$. At 252 trading days a year, that's once in about **two million
years**. Markets have had several such days in living memory; the 1987 crash is usually quoted as a
move of around $20\sigma$, which a Gaussian puts at $10^{-89}$.

The Gaussian isn't wrong about sums of many small independent effects, which is what the CLT
guarantees. But its tails fall like $e^{-t^2/2}$, faster than almost anything real. A Student-$t$
with 3 degrees of freedom, scaled to the same variance, gives a $6\sigma$ day about once every two
years. Knowing exactly how thin Gaussian tails are, and when to believe them, is half of this chapter.

## 2. Intuition: a parabola in the exponent

Take the log of the density:
$\log f(x) = -\frac{(x-\mu)^2}{2\sigma^2} + \text{const}$. That's a downward parabola. Every property
of the Gaussian comes from this one fact:
- **Tails.** Being $t$ standard deviations out costs $e^{-t^2/2}$: a factor 90 at $3\sigma$ and
  $6.6 \times 10^7$ at $6\sigma$.
- **Products.** Multiplying two Gaussian densities adds two parabolas, which gives another parabola,
  so the product is a Gaussian too. This is why Bayesian updating with Gaussians stays in closed form.
- **Sums.** A sum of independent Gaussians is Gaussian, because the 2-D density
  $e^{-(x^2+y^2)/2}$ is round, and a round hill looks the same from every direction.
- **Fewest assumptions.** Among all distributions with a given mean and variance, the Gaussian is
  the most spread-out in the entropy sense: it assumes nothing beyond those two numbers.

## 3. Definition

A random variable $X$ is **normal** (Gaussian) with mean $\mu$ and variance $\sigma^2 > 0$, written
$X \sim N(\mu, \sigma^2)$, if

$$f(x) = \frac{1}{\sigma\sqrt{2\pi}}\exp\Big(-\frac{(x - \mu)^2}{2\sigma^2}\Big).$$

The **standard normal** $Z \sim N(0, 1)$ has density $\varphi(z) = e^{-z^2/2}/\sqrt{2\pi}$ and CDF
$\Phi(z) = \int_{-\infty}^z\varphi$. Every normal is a standard one shifted and stretched:
$X = \mu + \sigma Z$, so $P(X \le x) = \Phi\big((x - \mu)/\sigma\big)$.

The **$z$-score** $(x - \mu)/\sigma$ says how many standard deviations $x$ is from the mean. Values
worth knowing:

| | $\pm1\sigma$ | $\pm1.96\sigma$ | $\pm2\sigma$ | $\pm2.576\sigma$ | $\pm3\sigma$ |
|---|---|---|---|---|---|
| mass inside | 0.6827 | 0.9500 | 0.9545 | 0.9900 | 0.9973 |

A random vector $\mathbf X \in \mathbb R^d$ is **jointly Gaussian**, $N(\boldsymbol\mu, \Sigma)$, if
every linear combination $\mathbf a^\top\mathbf X$ is univariate normal. Its density, conditioning
and marginals are in <a href="/math/probability/joint-and-conditional/">joint and conditional distributions</a>.

## 4. Worked examples

### (a) Reading a normal table

Heights are $N(170, 10^2)$ cm.
- $P(\text{height} > 190) = P(Z > 2) = 0.0228$.
- $P(165 < \text{height} < 185) = \Phi(1.5) - \Phi(-0.5) = 0.6247$.
- The 90th percentile is $170 + 10\,\Phi^{-1}(0.9) = 170 + 12.82 = 182.8$ cm.

### (b) Tolerances add in quadrature

Two rods with lengths $N(50, 0.3^2)$ and $N(30, 0.4^2)$ are joined end to end, independently. The
total is $N(80, 0.3^2 + 0.4^2) = N(80, 0.5^2)$. Its standard deviation is $0.5$, not $0.7$. The
assembly misses $80 \pm 1$ with probability $P(|Z| > 2) = 0.0455$. Engineers call this "root sum of
squares".

### (c) Gaussian prior times Gaussian likelihood

The prior is $\mu \sim N(0, 4)$, and one observation $y = 3$ has $y \mid \mu \sim N(\mu, 1)$. The
posterior is proportional to $\exp(-\mu^2/8)\exp(-(3-\mu)^2/2)$, a sum of two parabolas in the
exponent. Complete the square: **precisions add**, $1/4 + 1 = 5/4$, so the posterior variance is
$0.8$. The posterior mean is the precision-weighted average
$(0 \cdot \tfrac14 + 3 \cdot 1)/\tfrac54 = 2.4$. This calculation is the core of the Kalman filter
and of Gaussian-process regression.

### (d) Denoising a single number (Tweedie)

Let $x \sim N(0, \tau^2)$ be a clean signal and $y = x + \sigma\varepsilon$ a noisy one. From (c),
$\mathbb E[x \mid y] = \frac{\tau^2}{\tau^2 + \sigma^2}y$. The marginal of $y$ is
$N(0, \tau^2 + \sigma^2)$, so $\frac{d}{dy}\log p(y) = -y/(\tau^2 + \sigma^2)$, and

$$\mathbb E[x \mid y] = y + \sigma^2\frac{d}{dy}\log p(y).$$

This is **Tweedie's formula**. It holds for *any* prior on $x$, not just a Gaussian one (section 7).
With $\tau = 2$, $\sigma = 1$ and $y = 3$, both sides give 2.40 (2.41 in simulation). It says the
best denoiser is the noisy input moved along the **score** $\nabla\log p$. That is why a diffusion
model trained to denoise has learned the score.

## 5. Faded example

The mean absolute deviation of a Gaussian, $\mathbb E|Z|$.

1. By symmetry, $\mathbb E|Z| = 2\int_0^\infty z\,\varphi(z)\,dz$.
2. Notice $z\,\varphi(z) = -\varphi'(z)$, because $\varphi'(z) = -z\varphi(z)$.
3. So $\mathbb E|Z| = 2\big[-\varphi(z)\big]_0^\infty = 2\varphi(0) = \_\_\_$.
4. Your turn: use the same identity to find $\mathbb E[Z\,\mathbf 1\{Z > a\}]$, and so the mean of a
   Gaussian truncated to $Z > a$.

<details><summary>Answers</summary>

3: $2/\sqrt{2\pi} = \sqrt{2/\pi} = 0.798$. For $N(\mu, \sigma^2)$ it is $0.798\sigma$, a little less than $\sigma$.
4: $\int_a^\infty z\varphi = \varphi(a)$, so $\mathbb E[Z \mid Z > a] = \varphi(a)/(1 - \Phi(a))$, the inverse Mills ratio. It is about $a$ for large $a$: a Gaussian conditioned to be far out is barely beyond the cutoff.

</details>

## 6. Quick checks

1. Exam scores are $N(65, 12^2)$. Which score is at the 97.5th percentile?
2. $X \sim N(1, 4)$ and $Y \sim N(2, 5)$ are independent. What's the distribution of $X - Y$?
3. Why does $\log f$ being a parabola imply that the product of two Gaussian densities is Gaussian?
4. Roughly what is $P(Z > 4)$: $10^{-3}$, $10^{-5}$ or $10^{-7}$?
5. $\mathbf Z \sim N(0, I_{1000})$. About how long is $\mathbf Z$?
6. Which has more entropy at variance 1: a uniform, a Laplace or a Gaussian?

<details><summary>Answers</summary>

1. $65 + 1.96 \cdot 12 = 88.5$.
2. $N(-1, 9)$: the means subtract, but the variances still add.
3. The sum of two quadratics in $x$ is a quadratic. Its leading coefficient is negative, so it is the log of a Gaussian.
4. $3.2 \times 10^{-5}$, so $10^{-5}$.
5. About $\sqrt{1000} = 31.6$, with standard deviation about $0.71$: it lies in a thin shell.
6. The Gaussian (1.419 nats), then the Laplace (1.347), then the uniform (1.243).

</details>

## 7. Theory

### The normalising constant

Let $I = \int_{\mathbb R}e^{-x^2/2}dx$. By Fubini and polar coordinates (see
<Ref to="math/calculus/multiple-integrals">multiple integrals</Ref>),

$$I^2 = \iint_{\mathbb R^2}e^{-(x^2+y^2)/2}\,dx\,dy = \int_0^{2\pi}\!\!\int_0^\infty e^{-r^2/2}\,r\,dr\,d\theta = 2\pi.$$

So $I = \sqrt{2\pi}$. The Jacobian factor $r$ is what makes the integral elementary.

### Moments and the moment generating function

**MGF.** Complete the square in the exponent:

$$M_Z(t) = \mathbb E e^{tZ} = \int\frac{e^{tz - z^2/2}}{\sqrt{2\pi}}\,dz = e^{t^2/2}\int\frac{e^{-(z-t)^2/2}}{\sqrt{2\pi}}\,dz = e^{t^2/2}.$$

So $M_X(t) = e^{\mu t + \sigma^2t^2/2}$ for $X = \mu + \sigma Z$. The cumulant generating function
$\log M_X = \mu t + \sigma^2t^2/2$ is exactly quadratic. Every cumulant beyond the second is zero,
which is one way to say "the Gaussian is determined by its mean and variance".

**Moments.** Expanding $e^{t^2/2} = \sum_k t^{2k}/(2^kk!)$ and matching
$\mathbb E Z^{2k}\,t^{2k}/(2k)!$ gives

$$\mathbb E Z^{2k} = \frac{(2k)!}{2^kk!} = (2k-1)!! = 1 \cdot 3 \cdot 5\cdots(2k-1),$$

so $\mathbb E Z^4 = 3$, $\mathbb E Z^6 = 15$ and $\mathbb E Z^8 = 105$. The odd moments vanish by
symmetry. The **kurtosis** $\mathbb E Z^4 = 3$ is the benchmark that "excess kurtosis" measures
heavy tails against.

**Stein's lemma.** For differentiable $g$ with $\mathbb E|g'(Z)| < \infty$,
$\mathbb E[Z\,g(Z)] = \mathbb E[g'(Z)]$.

*Proof.* Integrate by parts using $\varphi'(z) = -z\varphi(z)$:
$\int g(z)\,z\varphi(z)\,dz = -\big[g\varphi\big] + \int g'(z)\varphi(z)\,dz$, and the boundary term
vanishes. $\square$

With $g(z) = z^{2k-1}$ this gives the moment recursion $\mathbb E Z^{2k} = (2k-1)\mathbb E Z^{2k-2}$.
The converse also holds: if $\mathbb E[Xg(X)] = \mathbb E[g'(X)]$ for all bounded smooth $g$, then
$X \sim N(0, 1)$. That characterisation is the starting point of Stein's method for proving CLTs
with explicit error bounds.

### Sums, and rotation invariance

**Theorem.** If $X_1, \dots, X_n$ are independent with $X_i \sim N(\mu_i, \sigma_i^2)$, then
$\sum_i a_iX_i \sim N\big(\sum a_i\mu_i, \sum a_i^2\sigma_i^2\big)$.

*Proof.* The MGF of the sum is the product
$\prod_i e^{a_i\mu_it + a_i^2\sigma_i^2t^2/2}$, which is the MGF of the claimed normal. MGFs that
are finite near 0 determine the distribution. $\square$

Geometrically, the density of $\mathbf Z = (Z_1, \dots, Z_n)$ is
$(2\pi)^{-n/2}e^{-\|\mathbf z\|^2/2}$, which depends only on $\|\mathbf z\|$. So $Q\mathbf Z$ has the
same law for any orthogonal $Q$, and any unit-vector projection $\mathbf u^\top\mathbf Z$ is $N(0, 1)$.

The **Herschel–Maxwell theorem** gives the converse. If the coordinates of a random vector are
independent and its law is rotation-invariant, the coordinates are Gaussian. Maxwell used exactly
this to derive the velocity distribution of gas molecules.

In diffusion models, adding independent noise $\sqrt{\beta_s}\,\varepsilon_s$ at each step and
shrinking by $\sqrt{1-\beta_s}$ compounds into one Gaussian:
$\mathbf x_t = \sqrt{\bar\alpha_t}\,\mathbf x_0 + \sqrt{1-\bar\alpha_t}\,\varepsilon$ with
$\bar\alpha_t = \prod_{s \le t}(1 - \beta_s)$. See <Ref to="ml/generative/diffusion">diffusion models</Ref>.

### Tail bounds

**Theorem (Mills ratio).** For $t > 0$,

$$\Big(\frac1t - \frac1{t^3}\Big)\varphi(t) \;\le\; 1 - \Phi(t) \;\le\; \frac{\varphi(t)}{t}.$$

*Proof.* Upper: on $[t, \infty)$ we have $z/t \ge 1$, so
$1 - \Phi(t) \le \int_t^\infty \frac zt\varphi(z)\,dz = \varphi(t)/t$, using $z\varphi = -\varphi'$.
Lower: $\frac{d}{dz}\big[-\varphi(z)(\frac1z - \frac1{z^3})\big] = \varphi(z)(1 - \frac3{z^4}) \le \varphi(z)$.
Integrate from $t$ to $\infty$. $\square$

At $t = 3$ the bounds are $1.313 \times 10^{-3} \le 1.350 \times 10^{-3} \le 1.477 \times 10^{-3}$,
and at $t = 6$ they agree to 3%. So $1 - \Phi(t) \sim \varphi(t)/t$, and the Chernoff bound
$e^{-t^2/2}$ from <a href="/math/probability/concentration/">concentration</a> has the right exponent
but is off by the factor $t\sqrt{2\pi}$.

A useful consequence: the maximum of $n$ independent standard normals is about $\sqrt{2\ln n}$.
The convergence is slow. At $n = 10^4$ the mean maximum is 3.84, against $\sqrt{2\ln n} = 4.29$.

### Maximum entropy

**Theorem.** Among all densities on $\mathbb R$ with variance $\sigma^2$, the Gaussian has the
largest differential entropy, $h = \frac12\log(2\pi e\sigma^2)$.

*Proof.* Let $f$ have mean $\mu$ and variance $\sigma^2$, and let $g$ be the
$N(\mu, \sigma^2)$ density. Then $-\log g(x) = \frac12\log(2\pi\sigma^2) + (x-\mu)^2/(2\sigma^2)$ is
a quadratic, so $\int f(-\log g) = \int g(-\log g) = h(g)$: both have the same first two moments.
Hence

$$0 \le \mathrm{KL}(f\Vert g) = \int f\log f - \int f\log g = -h(f) + h(g).$$

Equality holds iff $f = g$. $\square$

At variance 1: Gaussian 1.419 nats, Laplace 1.347, uniform 1.243. The Gaussian is the choice that
assumes nothing beyond a mean and variance. It is also why Gaussian noise is the *worst case* for a
communication channel with a power limit (<a href="/math/information/entropy-and-kl/">entropy and KL</a>).

### Tweedie's formula

**Theorem.** Let $x$ have any distribution $p_0$, $y = x + \sigma\varepsilon$ with
$\varepsilon \sim N(0, I)$ independent, and $p$ the density of $y$. Then
$\mathbb E[x \mid y] = y + \sigma^2\nabla\log p(y)$.

*Proof.* $p(y) = \int p_0(x)\,\varphi_\sigma(y - x)\,dx$ with
$\nabla_y\varphi_\sigma(y - x) = -\frac{y - x}{\sigma^2}\varphi_\sigma(y - x)$. Differentiate under
the integral:

$$\sigma^2\nabla p(y) = \int(x - y)\,p_0(x)\varphi_\sigma(y - x)\,dx = p(y)\big(\mathbb E[x \mid y] - y\big).$$

Divide by $p(y)$. $\square$

Training a network $D(y)$ to minimise $\mathbb E\|D(y) - x\|^2$ makes $D(y) = \mathbb E[x \mid y]$,
because the conditional mean minimises squared error. So $(D(y) - y)/\sigma^2$ estimates the score.
This is the bridge between denoising and <Ref to="ml/generative/score-and-guidance">score-based models</Ref>.

### Going deeper

- **High dimensions.** For $\mathbf Z \sim N(0, I_d)$, $\|\mathbf Z\|^2$ is $\chi^2_d$ with mean $d$
  and variance $2d$, so $\|\mathbf Z\| = \sqrt d + O(1)$. At $d = 1000$ it is $31.6 \pm 0.71$. The
  density is highest at the origin, but essentially no mass is near it, because there is so little
  volume there. Samples live on a thin shell, and two independent samples are nearly orthogonal.
- **The reparameterisation trick.** $X = \mu + \sigma\varepsilon$ moves the randomness into a fixed
  $\varepsilon$, so $\nabla_{\mu,\sigma}\mathbb E f(X) = \mathbb E\nabla_{\mu,\sigma}f(\mu + \sigma\varepsilon)$.
  This is how <Ref to="ml/generative/vaes">VAEs</Ref> backpropagate through sampling.
- **Gaussian noise and least squares.** If $y = f(x) + \varepsilon$ with
  $\varepsilon \sim N(0, \sigma^2)$, the negative log-likelihood is $\frac{1}{2\sigma^2}\sum(y_i - f(x_i))^2 + \text{const}$.
  Maximum likelihood is least squares, as in <Ref to="ml/classical/linear-regression">linear regression</Ref>.
  Laplace noise gives absolute error instead.
- **Berry–Esseen.** The CLT's Gaussian approximation has error at most $0.48\,\rho/(\sigma^3\sqrt n)$
  in the CDF, with $\rho = \mathbb E|X - \mu|^3$. Skewed populations converge more slowly, as in the
  "lopsided" option of the tour.
- **Stable laws.** The Gaussian is the only stable law with finite variance. Cauchy and the other
  $\alpha$-stable laws are the limits of sums when the variance is infinite.

## 8. Pitfalls

- **Assuming Gaussian tails for heavy-tailed data.** Losses, returns, file sizes and gradient norms
  often have far fatter tails. A "$5\sigma$ outlier" may be routine.
- **Adding standard deviations.** For independent terms, variances add, so sds add in quadrature.
- **Uncorrelated Gaussians that aren't independent.** If $X \sim N(0, 1)$ and $Y = SX$ with an
  independent random sign $S$, then $Y$ is $N(0, 1)$ and uncorrelated with $X$, but $|Y| = |X|$. Zero
  correlation implies independence only for *jointly* Gaussian vectors.
- **Treating the mode as typical in high dimensions.** The most likely point of $N(0, I_{1000})$ is
  the origin, yet samples are at distance about 31.6. Interpolating between two Gaussian latent
  codes linearly passes through atypically short vectors, which is why diffusion and GAN work uses
  spherical interpolation.
- **Using $\pm2\sigma$ for small samples.** With $\sigma$ estimated from a few points, use the $t$
  distribution (<a href="/math/statistics/confidence-and-testing/">confidence intervals</a>).

## 9. Simulation

[`sims/the_gaussian.py`](sims/the_gaussian.py) recomputes every number above:
- the six-sigma and Student-$t$ tail rates;
- the 68–95–99.7 table;
- $\sqrt{2\pi}$ and the moments by quadrature;
- the Mills-ratio bounds at $t = 1, \dots, 6$;
- the worked examples;
- the three entropies;
- Stein's lemma and Tweedie's formula by Monte Carlo;
- the thin shell in $d = 2, \dots, 1000$;
- the exercise answers, including the slow growth of the Gaussian maximum.

## 12. Connections

- ← Expectation, variance and the variance of sums come from
  <Ref to="math/probability/random-variables">random variables</Ref>. The constant comes from
  <Ref to="math/calculus/multiple-integrals">polar coordinates</Ref>.
- → The CLT proof is in <a href="/math/probability/limit-theorems/">limit theorems</a>. The
  multivariate Gaussian and its conditionals are in
  <a href="/math/probability/joint-and-conditional/">joint distributions</a>.
- → <Ref to="ml/classical/linear-regression">Least squares</Ref> is Gaussian maximum likelihood
  (see also <a href="/math/statistics/likelihood/">likelihood</a>).
- → <Ref to="ml/generative/vaes">VAEs</Ref> reparameterise Gaussians,
  <Ref to="ml/generative/diffusion">diffusion models</Ref> compose Gaussian noise, and
  <Ref to="ml/generative/score-and-guidance">score-based models</Ref> rely on Tweedie's formula.

## Further reading

- Blitzstein and Hwang, *Introduction to Probability*, ch. 5–6 and 10: the normal distribution, MGFs
  and the CLT.
- Cover and Thomas, *Elements of Information Theory*, ch. 8 and 12: differential entropy and maximum
  entropy.
- Vershynin, *High-Dimensional Probability*, ch. 3: Gaussian vectors in high dimension.
- Efron, "Tweedie's formula and selection bias", *JASA* 106 (2011): Tweedie's formula as an
  empirical-Bayes tool, a decade before it became a diffusion-model staple.
