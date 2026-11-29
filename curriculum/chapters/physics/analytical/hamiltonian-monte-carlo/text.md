# Hamiltonian Monte Carlo

The tour gave a point a random momentum, rolled it across the landscape $U = -\log\pi$ with leapfrog steps,
and accepted the end point with a Metropolis test. It watched HMC sweep along a narrow ridge that a random
walk only shuffles along, and met divergences, resonant path lengths, NUTS and the one-step Langevin limit.
This text proves all of it. It shows that the extended target has the right marginal, that leapfrog is
reversible and volume-preserving, and that these two facts make HMC satisfy detailed balance exactly. It
proves $\mathbb E[e^{-\Delta H}] = 1$, solves leapfrog on a Gaussian exactly to get the stability limit
and the energy error, and turns that into the $d^{-1/4}$ scaling of the step size and the acceptance
formula $2\Phi(-s/2)$. It ends with the Langevin limit and what HMC does in machine learning.

Notation: the target is $\pi(x) \propto e^{-U(x)}$ on $\mathbb R^d$, with $U$ smooth. The momentum is
$p \in \mathbb R^d$, the phase-space point is $z = (x, p)$, and $H(x, p) = U(x) + \tfrac12|p|^2$. The
leapfrog step size is $\varepsilon$ and the number of steps is $L$. $\Phi$ is the standard normal
distribution function. $R(x, p) = (x, -p)$ flips the momentum.

## 1. Hook: why random walks are slow

Random-walk Metropolis proposes $x' = x + s\xi$ with $\xi \sim \mathcal N(0, I)$. To be accepted, the step
must stay inside the region where $\pi$ is large. In a long, thin valley of widths
$\sigma_{\min} \ll \sigma_{\max}$, that forces $s \lesssim \sigma_{\min}$. A random walk covers a distance
of order $s\sqrt n$ in $n$ steps, so crossing the valley takes about $(\sigma_{\max}/\sigma_{\min})^2$ steps.
In $d$ dimensions it gets worse: the step must shrink like $d^{-1/2}$, so the cost of an independent sample
grows like $d$.

What is missing is direction. The gradient $\nabla U$ knows which way the valley runs, and Hamiltonian
dynamics uses it to keep moving in a consistent direction for many steps. The result, for well-behaved
targets, is a cost per independent sample that grows like $d^{1/4}$ instead of $d$.

## 2. Intuition: a frictionless skateboard

Think of $U$ as the height of a landscape and $x$ as the position of a skateboarder. Give them a random
push $p$, then let them roll without friction for a fixed time $T = L\varepsilon$. They speed up downhill and
slow down uphill, and they follow the valley because the valley walls push them back towards its floor.
Total energy $H = U + \tfrac12|p|^2$ stays constant, so the end point has the same $H$ as the start.

Energy conservation is why the end point is plausible. The joint density is $e^{-H}$, and if $H$ is unchanged
the Metropolis ratio is exactly 1. The random push is how the sampler changes energy level: a fresh
$p \sim \mathcal N(0, I)$ lands on a new level set, and the dynamics then explores along it. The push
moves between level sets, and the roll moves within one.

A computer can't roll exactly. Leapfrog rolls approximately, with an energy error of order $\varepsilon^2$
that stays bounded instead of drifting, and the Metropolis test then corrects that small error exactly.

## 3. Definition

**Hamiltonian Monte Carlo.** Given the current $x$, one iteration is:

1. **Refresh** the momentum: draw $p \sim \mathcal N(0, I)$.
2. **Integrate**: starting from $(x_0, p_0) = (x, p)$, take $L$ leapfrog steps
$$p_{k+1/2} = p_k - \tfrac\varepsilon2\nabla U(x_k),\qquad x_{k+1} = x_k + \varepsilon\,p_{k+1/2},\qquad p_{k+1} = p_{k+1/2} - \tfrac\varepsilon2\nabla U(x_{k+1}).$$
Call the result $(x', p') = \Phi_{\varepsilon,L}(x, p)$.
3. **Accept** $x'$ with probability $\alpha = \min\big(1, e^{-\Delta H}\big)$, where $\Delta H = H(x', p') - H(x, p)$.
Otherwise keep $x$.

Consecutive half-kicks merge, so $L$ steps cost $L$ gradient evaluations (plus one, which can be cached).
A **divergence** is a trajectory whose $\Delta H$ is huge or not finite, a sign that leapfrog went
unstable somewhere along it. Samplers flag these rather than silently rejecting them, because they mark
regions the chain can't explore.

With a **mass matrix** $M$, the kinetic energy is $\tfrac12 p^\top M^{-1}p$, the refresh is
$p \sim \mathcal N(0, M)$ and the drift is $x_{k+1} = x_k + \varepsilon M^{-1}p_{k+1/2}$. That is the same
algorithm in the coordinates $y = M^{1/2}x$. Choosing $M^{-1}$ close to the target's covariance makes the
target round, and Stan and PyMC estimate it during warm-up.

## 4. Worked examples

**A 1-D Gaussian with the exact flow.** Take $U = x^2/2$. Hamilton's equations $\dot x = p$, $\dot p = -x$
rotate phase space: $(x(t), p(t)) = (x\cos t + p\sin t,\ -x\sin t + p\cos t)$. $H$ is exactly conserved, so
every proposal is accepted, and $x_{n+1} = x_n\cos T + p_n\sin T$ with $p_n$ fresh. This is an AR(1)
chain with coefficient $\cos T$. At $T = \pi/2$ consecutive samples are independent. At $T = \pi$ the
chain alternates $x \to -x$, and at $T = 2\pi$ it never moves. The sim measures lag-1 autocorrelations of
$+0.879$, $-0.036$, $-0.999$, $-0.009$ and $+0.999$ at $T = 0.5, 1.6, 3.1, 4.7, 6.3$, against
$\cos T = 0.878, -0.029, -0.999, -0.012, 1.000$.

**The same target with leapfrog.** One leapfrog step on $U = x^2/2$ is a linear map. Theorem 5 below
shows that it conserves
$$\tilde H(x, p) = \tfrac12 x^2 + \frac{p^2}{2(1 - \varepsilon^2/4)}$$
exactly, for every $\varepsilon < 2$. Since $H = \tilde H - \tfrac\kappa2 p^2$ with
$\kappa = \varepsilon^2/(4 - \varepsilon^2)$, the energy error of a whole trajectory is
$$\Delta H = \tfrac\kappa2\big(p_0^2 - p_L^2\big).$$
It depends on $L$ only through where the momentum ends up, so it never grows with trajectory length. At
$\varepsilon = 0.2$, $\kappa \approx 0.0101$, so $|\Delta H| \lesssim 0.03$ for typical momenta.

**A correlated 2-D Gaussian.** Take correlation $\rho = 0.95$ and unit variances. The covariance has
eigenvalues $1 \pm \rho$, so $\sigma_{\min} = \sqrt{0.05} = 0.224$ and $\sigma_{\max} = \sqrt{1.95} = 1.396$.
Leapfrog is stable for $\varepsilon < 2\sigma_{\min} = 0.447$, and at $\varepsilon = 0.62$ the sim accepts
nothing. Over 20,000 steps, random-walk Metropolis at its best step (1.0, acceptance 0.236) gets 29 effective
samples per 1000 steps. HMC with $\varepsilon = 0.2$, $L = 10$ accepts 95% of trajectories and gets 668
effective samples per 1000 iterations, which is 67 per 1000 gradient evaluations. Even counting each
gradient as a step, HMC is more than twice as efficient here, and the gap widens with dimension and
with the ratio $\sigma_{\max}/\sigma_{\min}$.

## 5. Faded example: one step is Langevin

Run HMC with $L = 1$ from $(x, p)$.

- The half kick gives $p_{1/2} = p - \tfrac\varepsilon2\nabla U(x)$.
- The drift gives $x' = x + \varepsilon p_{1/2} = x - \tfrac{\varepsilon^2}{2}\nabla U(x) + \varepsilon p$.
- Since $p \sim \mathcal N(0, I)$, the proposal is $x' \sim \mathcal N\big(x - h\nabla U(x),\ 2h\,I\big)$ with $h = \underline{\quad}$.

*Your turn:* identify $h$, and recognise the proposal as one Euler–Maruyama step of the Langevin equation
$dX = -\nabla U\,dt + \sqrt2\,dW$. Then show that the HMC acceptance ratio $e^{-\Delta H}$ equals the
Metropolis–Hastings ratio $\pi(x')q(x \mid x')/\big(\pi(x)q(x' \mid x)\big)$ for this Gaussian proposal $q$.
(Answer: $h = \varepsilon^2/2$. For the second part, write $p' = p_{1/2} - \tfrac\varepsilon2\nabla U(x')$
and note that $q(x \mid x') \propto e^{-|p'|^2/2}$ and $q(x' \mid x) \propto e^{-|p|^2/2}$; exercise HC.6 does it in full.)

## 6. Quick checks

1. HMC samples $(x, p)$. Why do the $x$'s have the right distribution?
2. Which two properties of leapfrog make the acceptance rule $\min(1, e^{-\Delta H})$ correct, with no proposal-density ratio?
3. Why does the acceptance rate fall to zero when $\varepsilon > 2\sigma_{\min}$?
4. On a standard Gaussian with exact dynamics, which path length gives independent samples, and which gives a chain that never moves?
5. What does HMC become with $L = 1$?

(Answers: 1. $e^{-H}$ factorises into $e^{-U(x)}e^{-|p|^2/2}$. 2. Volume preservation and reversibility. 3. Leapfrog's
amplification of the narrowest mode exceeds 1, so $\Delta H$ grows exponentially in $L$. 4. $T = \pi/2$; $T = 2\pi$. 5. MALA.)

## 7. Theory

### The extended target

**Theorem 1 (marginal).** If $(x, p)$ has density proportional to $e^{-H(x,p)}$, then $x \sim \pi$ and $p \sim \mathcal N(0, I)$, independently.

*Proof.* $e^{-H(x,p)} = e^{-U(x)}\cdot e^{-|p|^2/2}$ is a product of a function of $x$ and a function of $p$,
so the joint density factorises. Integrating out $p$ leaves $e^{-U(x)}$ up to a constant. ∎

Each HMC iteration is a composition of two Markov kernels on $(x, p)$:

- $K_1$: replace $p$ by a fresh draw from $\mathcal N(0, I)$. This is a Gibbs step, since by Theorem 1 the conditional of $p$ given $x$ is $\mathcal N(0, I)$. It leaves $e^{-H}$ invariant.
- $K_2$: the leapfrog proposal plus the accept test, followed by a momentum flip on acceptance. Theorem 3 shows it leaves $e^{-H}$ invariant.

A composition of kernels that each leave a density invariant leaves it invariant too. The flip in $K_2$ is
harmless, because $K_1$ throws the momentum away next. So the $x$-chain has $\pi$ as a stationary
distribution.

### Leapfrog is reversible and volume-preserving

**Theorem 2.** For any $\varepsilon$ and $L$, the leapfrog map $\Phi = \Phi_{\varepsilon,L}$ satisfies

(a) $\det D\Phi = 1$ (volume preservation), and

(b) $R\circ\Phi\circ R\circ\Phi = \mathrm{id}$ (reversibility: flip, run again, flip, and you are back).

Hence $F = R\circ\Phi$ is a volume-preserving **involution**, $F\circ F = \mathrm{id}$.

*Proof.* One step is the composition $K_{\varepsilon/2}\circ D_\varepsilon\circ K_{\varepsilon/2}$ of a kick
$K_\tau(x, p) = (x, p - \tau\nabla U(x))$ and a drift $D_\tau(x, p) = (x + \tau p, p)$. Each is a shear: its
Jacobian is block-triangular with identity blocks on the diagonal, so its determinant is 1. Determinants
multiply, giving (a).

For (b), note $R K_\tau R = K_{-\tau}$, because $R K_\tau R(x, p) = R(x, -p - \tau\nabla U(x)) = (x, p + \tau\nabla U(x))$,
and similarly $R D_\tau R = D_{-\tau}$. Also $K_{-\tau} = K_\tau^{-1}$ and $D_{-\tau} = D_\tau^{-1}$. So
$$R\,\Phi_{\varepsilon,1}\,R = K_{-\varepsilon/2}D_{-\varepsilon}K_{-\varepsilon/2} = \big(K_{\varepsilon/2}D_\varepsilon K_{\varepsilon/2}\big)^{-1} = \Phi_{\varepsilon,1}^{-1}.$$
The palindromic order is what makes this work. For $L$ steps, $R\Phi^L R = (R\Phi R)^L = \Phi^{-L}$, using $R^2 = \mathrm{id}$. ∎

These are discrete versions of two facts from <Ref to="physics/analytical/hamiltonian">Hamiltonian mechanics</Ref>:
the exact flow preserves volume (Liouville) and is time-reversible because $H$ is even in $p$. Leapfrog
inherits both exactly, which no Runge–Kutta method does.

### Detailed balance

**Theorem 3.** Let $F$ be a volume-preserving involution and $\rho \propto e^{-H}$. The kernel that moves $z$
to $F(z)$ with probability $\alpha(z) = \min\big(1, \rho(F(z))/\rho(z)\big)$ and otherwise stays at $z$
satisfies detailed balance with respect to $\rho$. In particular $K_2$, with $F = R\circ\Phi$ and
$\rho(F(z))/\rho(z) = e^{-\Delta H}$ (as $H\circ R = H$), leaves $e^{-H}$ invariant.

*Proof.* Detailed balance means that for all measurable sets $A, B$, the probability flow from $A$ into $B$
equals the flow from $B$ into $A$. Rejections stay put and contribute equally to both sides, so it is enough
to show
$$\int_A \rho(z)\,\alpha(z)\,\mathbf 1_B(F(z))\,dz = \int_B \rho(w)\,\alpha(w)\,\mathbf 1_A(F(w))\,dw.$$
Substitute $z = F(w)$ in the left side. Because $|\det DF| = 1$, $dz = dw$, and because $F(F(w)) = w$ the
indicator $\mathbf 1_B(F(z))$ becomes $\mathbf 1_B(w)$. The left side becomes
$\int_B \rho(F(w))\,\alpha(F(w))\,\mathbf 1_A(F(w))\,dw$. Finally,
$$\rho(F(w))\,\alpha(F(w)) = \min\big(\rho(F(w)),\ \rho(w)\big) = \rho(w)\,\alpha(w),$$
again using $F(F(w)) = w$. ∎

This is the <Ref to="math/statistics/mcmc">Metropolis–Hastings</Ref> argument with a deterministic proposal.
Volume preservation removes the Jacobian, and the involution property replaces the symmetry of the
proposal density. If either fails, for example with an integrator whose steps change with the state, the
simple acceptance rule is wrong and the chain targets the wrong distribution.

Stationarity does not by itself mean the chain converges. HMC is irreducible and aperiodic on smooth,
positive targets once $L$ or $\varepsilon$ is randomised slightly, which removes the exact periodicities of
the Gaussian example. Fixed $(\varepsilon, L)$ can fail on special targets, and the 1-D Gaussian at
$T = 2\pi$ is the extreme case.

### The energy error

**Theorem 4.** If $z \sim e^{-H}$, then $\mathbb E\big[e^{-\Delta H}\big] = 1$, where $\Delta H = H(\Phi(z)) - H(z)$.
Consequently $\mathbb E[\Delta H] \ge 0$, and the mean acceptance rate is $\mathbb E\min(1, e^{-\Delta H}) = 1 - \tfrac12\mathbb E\,|1 - e^{-\Delta H}|$.

*Proof.* With $\rho = e^{-H}/Z$ and $F = R\circ\Phi$ (note $H\circ\Phi = H\circ F$),
$$\mathbb E\,e^{-\Delta H} = \int \rho(z)\,\frac{\rho(F(z))}{\rho(z)}\,dz = \int\rho(F(z))\,dz = \int \rho(w)\,dw = 1,$$
substituting $w = F(z)$ with unit Jacobian. Jensen's inequality, $e^{-\mathbb E\Delta H} \le \mathbb E e^{-\Delta H} = 1$, gives $\mathbb E\Delta H \ge 0$.
For the last claim, $\min(1, y) = \tfrac12(1 + y - |1 - y|)$ with $y = e^{-\Delta H}$, and $\mathbb E y = 1$. ∎

So leapfrog's energy errors are biased upward on average, and the acceptance rate is a direct measure
of how far $e^{-\Delta H}$ spreads around 1. The sim checks $\mathbb E e^{-\Delta H} = 1.000$, $1.001$ and $0.999$ in $d = 10$, $100$ and $1000$.

### Leapfrog on a Gaussian

**Theorem 5.** Let $U(x) = \tfrac12\omega^2x^2$ in one dimension, and $\theta = \varepsilon\omega$. One leapfrog step is the
linear map
$$\begin{pmatrix}x'\\p'\end{pmatrix} = \begin{pmatrix}1 - \tfrac{\theta^2}{2} & \varepsilon\\ -\omega^2\varepsilon\big(1 - \tfrac{\theta^2}{4}\big) & 1 - \tfrac{\theta^2}2\end{pmatrix}\begin{pmatrix}x\\p\end{pmatrix}.$$
(a) If $\theta < 2$, it conserves $\tilde H = \tfrac12\omega^2x^2 + \dfrac{p^2}{2(1 - \theta^2/4)}$ and is a rotation in suitable coordinates, so orbits stay bounded.
(b) If $\theta > 2$, it has a real eigenvalue of modulus greater than 1, and $|z_L|$ grows exponentially in $L$.

*Proof.* Multiply out $K_{\varepsilon/2}D_\varepsilon K_{\varepsilon/2}$ to get the matrix $A$. Its determinant is 1 by Theorem 2,
and its trace is $2 - \theta^2$. The eigenvalues solve $\lambda^2 - (2 - \theta^2)\lambda + 1 = 0$. If $|2 - \theta^2| < 2$, that is
$\theta < 2$, they are $e^{\pm i\phi}$ with $\cos\phi = 1 - \theta^2/2$, so $A$ is conjugate to a rotation. To check that $\tilde H$ is
conserved, write $c = 1 - \theta^2/2$ and $s = 1 - \theta^2/4$, so $x' = cx + \varepsilon p$ and $p' = -\varepsilon\omega^2 s\,x + cp$. In
$\omega^2x'^2 + p'^2/s$ the cross terms are $2c\varepsilon\omega^2xp$ and $-2c\varepsilon\omega^2xp$, which cancel. The $x^2$ terms are $\omega^2(c^2 + \theta^2 s)x^2$
and the $p^2$ terms are $(c^2 + \theta^2 s)p^2/s$, and $c^2 + \theta^2 s = 1 - \theta^2 + \tfrac{\theta^4}4 + \theta^2 - \tfrac{\theta^4}4 = 1$. If $\theta > 2$, the trace is
below $-2$, the eigenvalues are real with product 1, and one has modulus greater than 1. ∎

For a Gaussian target with covariance $\Sigma$ the coordinates decouple along the eigenvectors of $\Sigma$, with
$\omega_i = 1/\sigma_i$. So leapfrog is stable iff $\varepsilon < 2\sigma_{\min}$: **the narrowest direction sets the step.**
Writing $H = \tilde H - \tfrac{\kappa}{2}p^2$ with $\kappa = \tfrac{\theta^2/4}{1 - \theta^2/4}$, each coordinate contributes
$$\Delta H_i = \tfrac{\kappa_i}{2}\big(p_{i,0}^2 - p_{i,L}^2\big),$$
which is bounded for all $L$. This is the exact form of the bounded energy error of symplectic integrators,
which the <Ref to="physics/analytical/hamiltonian">previous chapter</Ref> explains with the modified Hamiltonian.

### Scaling with dimension

Take the standard Gaussian in $d$ dimensions. By Theorem 5, $\Delta H = \sum_{i=1}^d \Delta H_i$ is a sum of $d$
independent, identically distributed terms. Each has size of order $\kappa \approx \varepsilon^2/4$, so its
standard deviation is of order $\varepsilon^2$. By Theorem 4 applied to one coordinate, its mean is of order
$\varepsilon^4$ (for small $\varepsilon$, $\mathbb E\Delta H_i \approx \tfrac12\operatorname{Var}\Delta H_i$). Hence
$$\operatorname{sd}(\Delta H) \asymp \sqrt d\,\varepsilon^2.$$
To keep acceptance bounded away from 0 as $d\to\infty$, $\varepsilon$ must scale as $d^{-1/4}$, and the number of
leapfrog steps for a fixed path length grows as $d^{1/4}$. Beskos et al. proved this for product targets,
and showed that the efficiency is maximised at an acceptance rate of 0.651. Random-walk Metropolis needs a
step of $d^{-1/2}$ (optimal acceptance 0.234) and MALA one of $d^{-1/6}$ (optimal acceptance 0.574).

**Proposition 6.** If $\Delta H \sim \mathcal N(\mu, s^2)$ and $\mathbb E e^{-\Delta H} = 1$, then $\mu = s^2/2$ and the mean acceptance rate is $2\Phi(-s/2)$.

*Proof.* $\mathbb E e^{-\Delta H} = e^{-\mu + s^2/2} = 1$ gives $\mu = s^2/2$. Then
$\mathbb E\min(1, e^{-X}) = P(X < 0) + \mathbb E[e^{-X}; X > 0]$. The first term is $\Phi(-\mu/s) = \Phi(-s/2)$. For the second,
$e^{-x}$ times the $\mathcal N(\mu, s^2)$ density equals $e^{-\mu + s^2/2}$ times the $\mathcal N(\mu - s^2, s^2)$ density, and
$\mu - s^2 = -s^2/2$. So the second term is $P(\mathcal N(-s^2/2, s^2) > 0) = \Phi(-s/2)$. ∎

By the central limit theorem $\Delta H$ is close to Gaussian for large $d$, and the sim confirms the formula
at $\varepsilon = 0.2$, $L = 10$. In $d = 10$, $100$ and $1000$ the standard deviation of $\Delta H$ is $0.029$,
$0.092$ and $0.289$, close to the $\sqrt d$ growth, and the measured mean acceptance is $0.989$, $0.964$ and
$0.885$, against $2\Phi(-s/2) = 0.989$, $0.963$ and $0.885$. The mean $0.0426$ at $d = 1000$ matches $s^2/2 = 0.042$.
At the same proposal noise scale (0.2), random-walk Metropolis accepts $0.761$, $0.323$ and $0.002$.

### Path length, periodicity and NUTS

The step is set by the narrowest direction, but the path length must suit the widest. Along a direction of
width $\sigma$, the exact dynamics oscillates with period $2\pi\sigma$, and the worked example shows the
lag-1 correlation of that coordinate is $\cos(T/\sigma)$. A good $T$ is a quarter to a half of the longest
period: long enough that the widest direction decorrelates, short enough not to come back. For a target
with $\sigma_{\max}/\sigma_{\min} = \kappa_\Sigma$, that takes $L \approx T/\varepsilon \gtrsim \tfrac\pi4\kappa_\Sigma$ steps,
which is why a good mass matrix, making $\kappa_\Sigma$ close to 1, matters so much.

Any fixed $T$ resonates with some direction whose period divides it. Randomising $\varepsilon$ or $L$ by
a few tens of percent ("jitter") breaks the resonance, and the sim jitters $L$ for this reason.

The **No-U-Turn Sampler** of Hoffman and Gelman chooses $T$ per iteration. It builds a trajectory by
repeated doubling, each time extending forwards or backwards in time at random, and stops when the two ends
start to approach each other, that is when $(x_+ - x_-)\cdot p_- < 0$ or $(x_+ - x_-)\cdot p_+ < 0$. It
then samples a point from the trajectory (current implementations use weights proportional to $e^{-H}$), using a construction
that is symmetric in which end it started from, so detailed balance holds. Combined with dual-averaging
adaptation of $\varepsilon$ to a target acceptance (0.8 in Stan), it has no hand-tuned parameters, and it is
the default in Stan, PyMC and NumPyro.

### The Langevin limit

**Theorem 7.** HMC with $L = 1$ is exactly the Metropolis-adjusted Langevin algorithm with time step $h = \varepsilon^2/2$.

*Proof.* The proposal was computed in §5: $x' = x - h\nabla U(x) + \sqrt{2h}\,\xi$ with $\xi = p$. For the
acceptance ratio, MALA's proposal density is $q(x' \mid x) \propto \exp\big(-|x' - x + h\nabla U(x)|^2/4h\big) = \exp(-|p|^2/2)$,
since $x' - x + h\nabla U(x) = \varepsilon p$ and $4h = 2\varepsilon^2$. For the reverse move,
$x - x' + h\nabla U(x') = -\varepsilon p_{1/2} + \tfrac{\varepsilon^2}{2}\nabla U(x') = -\varepsilon p'$, so $q(x \mid x') \propto e^{-|p'|^2/2}$. The MH ratio is therefore
$$\frac{e^{-U(x')}e^{-|p'|^2/2}}{e^{-U(x)}e^{-|p|^2/2}} = e^{-\Delta H}. \qquad\blacksquare$$

Langevin dynamics, $dX = -\nabla U\,dt + \sqrt2\,dW$, is what HMC becomes when the momentum is refreshed
after every step: the inertia is thrown away and only the drift and noise remain. The
<a href="/physics/stochastic/langevin/">Langevin chapter</a> takes the opposite view and derives it from a
heavy particle in a heat bath, where friction gradually damps the momentum. Underdamped Langevin with
friction $\gamma$ sits between the two: $\gamma \to \infty$ (after rescaling time) gives the overdamped equation, $\gamma \to 0$
gives pure Hamiltonian motion, and partial momentum refreshment in HMC is its discrete form.

### Where HMC struggles

- **Varying curvature.** A single $\varepsilon$ must be stable in the narrowest region the chain visits. In
Neal's funnel, $v \sim \mathcal N(0, 3^2)$ and $x_i \mid v \sim \mathcal N(0, e^v)$, the width $e^{v/2}$ of $x$ varies from
$e^{-4.5}$ to $e^{4.5}$ as $v$ ranges over three standard deviations. The sim's 10-d run with $\varepsilon = 0.2$, $L = 20$ accepts 88%, but over
6000 iterations it never goes below $v = -4.56$, while 1% of the target lies below $v = -6.98$. The fraction with
$v < -3$ is $0.136$ instead of $0.159$. Four divergences were the only warning. The cure is to reparametrise:
sample $\tilde x_i \sim \mathcal N(0, 1)$ and set $x_i = e^{v/2}\tilde x_i$, which makes the target a plain Gaussian.
- **Multimodality.** A trajectory conserves $H$ approximately, so to cross a barrier of height $\Delta U$ the
momentum refresh must supply kinetic energy $\Delta U$, which has probability about $e^{-\Delta U}$. HMC
mixes between modes no faster than other local samplers. Tempering is the usual fix.
- **Discrete or non-smooth targets.** HMC needs $\nabla U$. Discontinuities in $U$ ruin the energy
conservation, and discrete variables have to be marginalised out or handled by another sampler.

### Machine learning

<Ref to="ml/generative/energy-based-models">Energy-based models</Ref> define $p_\theta(x) \propto e^{-E_\theta(x)}$ and need
samples from it to estimate the gradient of the log-likelihood,
$\nabla_\theta\log p_\theta(x) = -\nabla_\theta E_\theta(x) + \mathbb E_{p_\theta}\nabla_\theta E_\theta$. The second term is estimated with
short runs of Langevin or HMC on $E_\theta$, usually unadjusted (no accept test) and started from noise or a
replay buffer. That is cheap but biased, and the bias is part of why EBMs were hard to train.

Bayesian neural networks were the first big application: Neal's 1995 thesis sampled network weights with
HMC. At modern scale, full-batch gradients are too expensive, and stochastic-gradient variants (SGLD, SGHMC)
replace $\nabla U$ with a minibatch estimate and drop the accept test. Score-based
<a href="/ml/generative/diffusion/">diffusion models</a> sample with unadjusted Langevin steps on a learned
$\nabla\log p$, and some samplers add a momentum variable, which is HMC's idea again.

## 8. Pitfalls

- **Using an asymmetric integrator.** Symplectic Euler (kick, then drift) preserves volume, but it is not reversible: $R(K_\varepsilon D_\varepsilon)R = K_\varepsilon^{-1}D_\varepsilon^{-1}$, which is not $(K_\varepsilon D_\varepsilon)^{-1}$. With it, $\min(1, e^{-\Delta H})$ is the wrong acceptance rule, and the chain samples the wrong distribution with no visible symptom. Palindromic compositions such as leapfrog are safe.
- **Tuning $\varepsilon$ from the mean $\Delta H$ alone.** Acceptance depends on the spread of $e^{-\Delta H}$ (Theorem 4). A run with acceptance 0.99 may have a step far smaller than needed, and one with 0.6 in high dimension may be close to optimal.
- **Ignoring divergences.** A few divergences mean a region exists where $\varepsilon$ is unstable. The chain avoids that region, so the samples are biased even though every diagnostic computed on the samples looks fine.
- **Adapting forever.** Changing $\varepsilon$ or $M$ based on the chain's history breaks the Markov property. Adapt during warm-up, then freeze.
- **Not preconditioning.** Without a mass matrix, the step is set by $\sigma_{\min}$ and the path by $\sigma_{\max}$. Cost grows with their ratio, and a diagonal or dense $M$ estimated in warm-up can remove most of it.
- **Expecting HMC to cross modes.** Long trajectories do not climb energy barriers; see the two-mode target in the playground.

## 9. Simulation

[`sims/hmc.py`](/physics/analytical/hamiltonian-monte-carlo/sims/hmc/) implements leapfrog, HMC (optionally jittering $L$),
random-walk Metropolis and MALA, with a Geyer initial-sequence estimate of the effective sample size. It
compares them on the $\rho = 0.95$ Gaussian, checks that HMC recovers the mean and covariance
($[0.003, -0.001]$ and $[[0.987, 0.938], [0.938, 0.986]]$ from 39,000 draws), and shows that acceptance
drops to 0 above $\varepsilon = 2\sigma_{\min}$. It measures the resonance of a fixed path length on a 1-D Gaussian,
and the acceptance of the three samplers as $d$ goes from 10 to 1000. It confirms that one leapfrog step
equals the MALA proposal exactly, runs Neal's funnel, and verifies $\Delta H = \tfrac\kappa2(|p_0|^2 - |p_L|^2)$, $\mathbb E e^{-\Delta H} = 1$
and the acceptance formula $2\Phi(-s/2)$ in three dimensions.

## 12. Connections

- **← <Ref to="physics/analytical/hamiltonian">Hamiltonian mechanics</Ref>:** leapfrog, Liouville's theorem, time reversal and the bounded energy error of symplectic maps are the whole engine.
- **← <Ref to="math/statistics/mcmc">MCMC</Ref>:** HMC is Metropolis–Hastings with a deterministic, involutive, volume-preserving proposal, composed with a Gibbs step for the momentum.
- **→ <Ref to="ml/generative/energy-based-models">Energy-based models</Ref>:** sampling $e^{-E_\theta}$ for the negative phase of maximum likelihood.
- **↔ <a href="/physics/stochastic/langevin/">Langevin dynamics</a>:** HMC with one step, or with momentum refreshed continuously.
- **↔ <a href="/physics/thermal/boltzmann-distribution/">The Boltzmann distribution</a>:** $e^{-H}$ at temperature 1, and the reason physicists invented the method.
- **→ <a href="/ml/generative/diffusion/">Diffusion models</a>:** Langevin sampling with a learned score.

## Further reading

- Neal, "MCMC using Hamiltonian dynamics" (2011): the classic, with proofs, tuning advice and variants.
- Betancourt, "A conceptual introduction to Hamiltonian Monte Carlo" (2017): the geometric picture, typical sets, and why divergences matter.
- Hoffman and Gelman, "The No-U-Turn Sampler" (2014): NUTS and dual-averaging step-size adaptation.
- Beskos, Pillai, Roberts, Sanz-Serna and Stuart, "Optimal tuning of the hybrid Monte Carlo algorithm" (2013): the $d^{-1/4}$ scaling and the 0.651 acceptance rate.
- Duane, Kennedy, Pendleton and Roweth, "Hybrid Monte Carlo" (1987): the original, for lattice QCD.
