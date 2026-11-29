# State-space models and the Kalman filter

Many time series are noisy views of something we can't see directly: a vehicle's position behind GPS
noise, the "true" level of unemployment behind survey error, a spacecraft's velocity from radar ranges.
A **state-space model** says how the hidden state evolves and how the measurements relate to it. If both
relations are linear with Gaussian noise, every belief about the state stays Gaussian, and Bayesian
updating reduces to updating a mean vector and a covariance matrix. That recursion is the **Kalman
filter**: predict where the state will be, then correct the prediction by a weighted share of the
surprise in the new measurement. It runs in constant time per step and is exact. It needs Gaussian
vectors and their linear transformations (<Ref to="math/probability/the-gaussian">the Gaussian</Ref>),
and it models a time series in the sense of
<Ref to="math/statistics/time-series-basics">stationarity and autocorrelation</Ref>.

## 1. Hook: tracking through noise

An object drifts as a random walk with step variance $q = 0.5$. We measure its position each second with
noise of variance $r = 4$ (standard deviation 2). How well can we track it? Root-mean-square error, over
500 runs of 200 steps:

| estimate | RMSE |
|---|---|
| the raw measurement | 2.00 |
| average of the last 5 measurements | 1.18 |
| Kalman filter (uses past and present) | 1.09 |
| Kalman smoother (uses all the data) | 0.83 |

The filter halves the measurement error, and does better than an ad hoc moving average because it weights
each measurement by how informative it is. Its own uncertainty is honest: its 95% bands covered the true
position 95.1% of the time. Once all the data are in, the smoother does better still.

## 2. Intuition: predict, then correct

Hold a belief about the state as a Gaussian: a best guess and an uncertainty. Each time step has two moves.

**Predict.** The state moves according to the dynamics, plus fresh noise. The best guess moves with it,
and the uncertainty grows, since the noise adds variance.

**Update.** A measurement arrives. Compare it with what the prediction expected; the difference is the
**innovation**, the genuinely new information. Move the guess towards the measurement by a fraction $K$ of
the innovation. $K$ depends on the relative uncertainties: if the prediction is vague and the sensor
precise, trust the measurement ($K$ near 1); if the prediction is sharp and the sensor noisy, mostly ignore
it ($K$ near 0). The uncertainty shrinks.

In one dimension, with prior $N(m^-, P^-)$ and measurement $y$ with noise variance $r$, this is the Normal–Normal
conjugate update (<Ref to="math/statistics/conjugate-priors">conjugate priors</Ref>):

$$K = \frac{P^-}{P^- + r}, \qquad m = m^- + K(y - m^-), \qquad P = (1 - K)P^-.$$

The posterior mean is a precision-weighted average of prediction and measurement, and the posterior
precision is the sum of the two precisions. The filter repeats this every step, with the dynamics between
steps spreading the posterior out into the next prior.

## 3. Definitions

A **linear-Gaussian state-space model** has a hidden state $x_t \in \mathbb R^d$ and observations
$y_t \in \mathbb R^k$:

$$x_t = Fx_{t-1} + w_t, \quad w_t \sim N(0, Q), \qquad y_t = Hx_t + v_t, \quad v_t \sim N(0, R),$$

with $x_0 \sim N(m_0, P_0)$ and all noises independent. ($F, H, Q, R$ may depend on $t$, and a known input
$Bu_t$ can be added to the state equation.) The states are a Markov chain, and each $y_t$ depends only on
$x_t$.

- **Filtering distribution**: $p(x_t \mid y_{1:t}) = N(m_t, P_t)$.
- **Predictive distribution**: $p(x_t \mid y_{1:t-1}) = N(m_t^-, P_t^-)$.
- **Innovation**: $v_t = y_t - Hm_t^-$, with covariance $S_t = HP_t^-H^\top + R$.
- **Kalman gain**: $K_t = P_t^-H^\top S_t^{-1}$.
- **Kalman filter**: predict $m_t^- = Fm_{t-1}$, $P_t^- = FP_{t-1}F^\top + Q$; update
  $m_t = m_t^- + K_tv_t$, $P_t = (I - K_tH)P_t^-$.
- **Smoothing distribution**: $p(x_t \mid y_{1:n}) = N(m_t^s, P_t^s)$.

Standard examples:

- **Local level**: $x_t = x_{t-1} + w_t$, $y_t = x_t + v_t$ (a random walk seen through noise).
- **Local linear trend / constant velocity**: state (position, velocity),
  $F = \begin{pmatrix}1 & \Delta\\0 & 1\end{pmatrix}$, $H = (1\ \ 0)$.
- **ARMA models** can be written in state-space form, which is how software computes their likelihoods.

## 4. Worked examples

### (a) One update

Prior $N(10, 4)$, measurement $y = 13$ with variance 1. Then $K = 4/(4 + 1) = 0.8$, the posterior mean is
$10 + 0.8 \times 3 = 12.4$, and the posterior variance is $0.2 \times 4 = 0.8$. The sensor is four times as precise
as the prior, so it gets four fifths of the weight.

### (b) The local level model settles down

With $q = 0.5$ and $r = 4$, the variances converge whatever $P_0$ is. In steady state the predicted variance
$M = P^-$ satisfies $M = Mr/(M + r) + q$, i.e. $M^2 = qM + qr$, so

$$M = \frac{q + \sqrt{q^2 + 4qr}}{2} = 1.686, \qquad K = \frac{M}{M + r} = 0.297, \qquad P = Kr = 1.186.$$

The filter's standard deviation is $\sqrt{1.186} = 1.09$, matching the hook's RMSE. In steady state the update
is $m_t = m_{t-1} + K(y_t - m_{t-1}) = (1 - K)m_{t-1} + Ky_t$: **simple exponential smoothing** with
$\alpha = K$. Forecasters' oldest method is the optimal filter for a random walk plus noise, with the
smoothing constant set by the signal-to-noise ratio $q/r$. (For $q = r$, $K = 0.618$, the golden ratio's
reciprocal.)

### (c) Seeing velocity without measuring it

Constant-velocity tracking with $\Delta = 1$, acceleration noise intensity $0.1$
(so $Q = 0.1\begin{pmatrix}1/3 & 1/2\\1/2 & 1\end{pmatrix}$), and position measured with variance 1. The
steady-state gain is $K = (0.549, 0.213)^\top$: a position surprise of 1 moves the position estimate by 0.55
and the velocity estimate by 0.21. On a simulated track the velocity, never measured, is estimated with
RMSE 0.36. The off-diagonal entries of $P^-$ carry the information: the filter has learned that position
errors and velocity errors are correlated.

## 5. Faded example

A constant is measured twice with noise variance 1: $y_1 = 4.8$, $y_2 = 5.6$. The prior is $N(0, 100)$, and
the "dynamics" are $F = 1$, $Q = 0$.

1. First update: $K_1 = 100/101 = 0.990$, $m_1 = 0.990 \times 4.8 = 4.752$, $P_1 = 0.990$.
2. Predict: $m_2^- = \dots$, $P_2^- = \dots$
3. Second update: $K_2 = \dots$, $m_2 = \dots$, $P_2 = \dots$
4. Compare with the sample mean of the two measurements. Why are they nearly equal?

<details><summary>Answers</summary>

2. $m_2^- = 4.752$, $P_2^- = 0.990$ (nothing moves).
3. $K_2 = 0.990/1.990 = 0.4975$, $m_2 = 4.752 + 0.4975 \times 0.848 = 5.174$, $P_2 = 0.4975$.
4. The sample mean is 5.2 with variance $1/2$. With a nearly flat prior, the filter is computing the
   posterior of a constant from two measurements, which is (almost) the running mean. The prior pulls it
   slightly towards 0.
</details>

## 6. Quick checks

1. What happens to $K$ as the measurement noise $r \to \infty$? As $r \to 0$?
2. Which step increases the covariance, and which decreases it?
3. What is the innovation, and what should its sequence look like if the model is right?
4. Why is the smoother's variance smaller than the filter's?
5. What does the steady-state local-level filter reduce to?

<details><summary>Answers</summary>

1. $K \to 0$ (ignore the sensor); $K \to$ a full correction onto the measurement ($K \to 1$ in the scalar case).
2. Prediction adds $Q$; the update subtracts $KHP^-$.
3. $y_t - Hm_t^-$, the part of the measurement the prediction didn't foresee. Under the model the innovations are
   independent $N(0, S_t)$: white noise.
4. It conditions on more data (the future as well as the past), and conditioning on more never increases the
   posterior variance.
5. Exponential smoothing with $\alpha = K$.
</details>

## 7. Theory

### The filter is Gaussian conditioning

**Lemma.** If $\begin{pmatrix}a\\b\end{pmatrix} \sim N\Big(\begin{pmatrix}\mu_a\\\mu_b\end{pmatrix}, \begin{pmatrix}\Sigma_{aa} & \Sigma_{ab}\\\Sigma_{ba} & \Sigma_{bb}\end{pmatrix}\Big)$
then $a \mid b \sim N\big(\mu_a + \Sigma_{ab}\Sigma_{bb}^{-1}(b - \mu_b),\ \Sigma_{aa} - \Sigma_{ab}\Sigma_{bb}^{-1}\Sigma_{ba}\big)$
(<Ref to="math/probability/joint-and-conditional">joint and conditional distributions</Ref>).

**Theorem.** In the linear-Gaussian model, $p(x_t \mid y_{1:t}) = N(m_t, P_t)$ with $m_t, P_t$ given by the
Kalman recursion.

*Proof.* By induction. Suppose $x_{t-1} \mid y_{1:t-1} \sim N(m_{t-1}, P_{t-1})$. Since $w_t$ is independent of
$x_{t-1}$ and of the past observations, $x_t = Fx_{t-1} + w_t$ given $y_{1:t-1}$ is Gaussian with mean $Fm_{t-1}$ and
covariance $FP_{t-1}F^\top + Q$: the predict step. Next, given $y_{1:t-1}$, $(x_t, y_t)$ is jointly Gaussian with

$$\begin{pmatrix}x_t\\y_t\end{pmatrix} \sim N\Big(\begin{pmatrix}m_t^-\\Hm_t^-\end{pmatrix}, \begin{pmatrix}P_t^- & P_t^-H^\top\\HP_t^- & HP_t^-H^\top + R\end{pmatrix}\Big),$$

because $y_t = Hx_t + v_t$ with $v_t$ independent of everything else. Apply the lemma with $a = x_t$, $b = y_t$:
the conditional mean is $m_t^- + P_t^-H^\top S_t^{-1}(y_t - Hm_t^-)$ and the covariance
$P_t^- - P_t^-H^\top S_t^{-1}HP_t^- = (I - K_tH)P_t^-$. $\square$

Three remarks follow from the proof.

- **The covariances don't depend on the data.** $P_t^-$, $S_t$, $K_t$ and $P_t$ can be computed in advance. For
  time-invariant, detectable and stabilisable models they converge to a steady state solving the
  **discrete algebraic Riccati equation** $P^- = F\big(P^- - P^-H^\top(HP^-H^\top + R)^{-1}HP^-\big)F^\top + Q$.
- **Without Gaussianity** the same recursion gives the best *linear* estimator (minimum mean squared error among
  linear functions of the data), since only means and covariances were used.
- **Numerical form.** $(I - KH)P^-$ can lose symmetry and positive definiteness in floating point. The Joseph
  form $(I - KH)P^-(I - KH)^\top + KRK^\top$ is algebraically equal and stays positive semidefinite; square-root
  filters propagate a Cholesky factor instead.

### Innovations and the likelihood

The innovations $v_t$ are independent with $v_t \sim N(0, S_t)$: each is the part of $y_t$ not predictable from
$y_{1:t-1}$. The joint density of the data therefore factorises as

$$\log p(y_{1:n}) = \sum_{t=1}^n\log p(y_t \mid y_{1:t-1}) = -\frac12\sum_{t=1}^n\Big(\log\det(2\pi S_t) + v_t^\top S_t^{-1}v_t\Big),$$

the **prediction error decomposition**. Unknown parameters in $F, H, Q, R$ are estimated by maximising it
numerically, or by EM using the smoother. For a local-level series of 300 points simulated with $q = 0.5$,
$r = 4$ (and $r$ known), the likelihood over a grid of $q$ peaks at $0.2$, with $0.5$ only 1.7 log-units lower:
variance parameters are estimated imprecisely from a single series.

Innovations are also the model check. If the model is right, standardised innovations are white noise with
unit variance. With $q$ set 50 times too small, the filter is too sluggish, and its innovations had standard
deviation 1.26 and lag-1 autocorrelation 0.37: the filter kept being surprised in the same direction.

### Smoothing

To use all of $y_{1:n}$, run the filter forwards, then the **Rauch–Tung–Striebel** recursion backwards from
$m_n^s = m_n$, $P_n^s = P_n$:

$$G_t = P_tF^\top(P_{t+1}^-)^{-1}, \qquad m_t^s = m_t + G_t(m_{t+1}^s - m_{t+1}^-), \qquad P_t^s = P_t + G_t(P_{t+1}^s - P_{t+1}^-)G_t^\top.$$

*Derivation.* Given $y_{1:t}$, $(x_t, x_{t+1})$ is jointly Gaussian, and by the Markov property $x_t$ is
conditionally independent of $y_{t+1:n}$ given $x_{t+1}$. So
$p(x_t \mid x_{t+1}, y_{1:n}) = p(x_t \mid x_{t+1}, y_{1:t})$, a Gaussian conditional with mean
$m_t + G_t(x_{t+1} - m_{t+1}^-)$ by the lemma. Averaging over $x_{t+1} \mid y_{1:n} \sim N(m_{t+1}^s, P_{t+1}^s)$ gives the
recursion. In the hook, the smoother's mid-series variance is 0.70 against the filter's 1.19.

### Duality with control

The linear-quadratic regulator minimises $\sum(x_t^\top Q_cx_t + u_t^\top R_cu_t)$ for $x_{t+1} = Ax_t + Bu_t$; its
optimal feedback gain comes from a Riccati recursion run backwards in time. The Kalman filter's covariance
recursion is the same Riccati equation under the substitution $A \leftrightarrow F^\top$, $B \leftrightarrow H^\top$,
$Q_c \leftrightarrow Q$, $R_c \leftrightarrow R$, run forwards. Estimation and control are dual problems, and for
linear-Gaussian systems with quadratic cost they separate: estimate the state with the Kalman filter, then
apply the LQR gain to the estimate (the separation principle;
<Ref to="math/optimisation/optimal-control">optimal control</Ref>).

### Nonlinear models

For $x_t = f(x_{t-1}) + w_t$, $y_t = h(x_t) + v_t$, the posterior is no longer Gaussian.

- **Extended Kalman filter (EKF)**: replace $F$ and $H$ by the Jacobians of $f$ and $h$ at the current estimate.
  Cheap and widely used (it guided Apollo), but it can diverge when the functions curve strongly over the
  scale of the uncertainty.
- **Unscented Kalman filter (UKF)**: push $2d + 1$ deterministically chosen sigma points through $f$ and $h$
  exactly, and match the mean and covariance of the results. It is accurate to second order with no Jacobians.
- **Particle filters**: represent the posterior by weighted samples, propagate them through the dynamics,
  reweight by the likelihood and resample. They handle multimodal and non-Gaussian posteriors, at a cost
  that grows quickly with the state dimension; see
  [sequential Monte Carlo](/ml/probabilistic/sequential-monte-carlo/).

### Going deeper

- **Structural time-series models** combine level, trend, seasonal and regression components in one state
  vector and fit them by maximum likelihood (Durbin and Koopman, Harvey).
- **Missing data** cost nothing: skip the update step when $y_t$ is missing.
- **The information filter** propagates $P^{-1}$ and $P^{-1}m$, convenient when there are many measurements or
  a diffuse prior.
- **Continuous time**: the Kalman–Bucy filter replaces the recursion by a Riccati differential equation.
- **Deep state-space models** keep the linear recurrence $x_t = Ax_{t-1} + Bu_t$ as a sequence layer, learned
  end to end and computed as a convolution or a parallel scan
  (<Ref to="ml/arch/state-space-models">state-space models</Ref>).

## 8. Pitfalls

- **Overconfident filters.** If $Q$ is too small, the gain shrinks, the filter stops listening to the data and
  its reported covariance is far too small. Check the innovations.
- **Wrong initialisation.** A confident wrong prior ($P_0$ small, $m_0$ far off) takes many steps to forget. Use
  a diffuse prior when unsure.
- **Covariance losing positive definiteness.** Use the Joseph form or a square-root filter in long runs.
- **Treating EKF covariances as exact.** They are linearisation-based and often too small for strongly
  nonlinear systems.
- **Smoother output in real time.** The smoother uses future data; it is for analysis after the fact, not for
  decisions at time $t$.

## 9. Simulation

`sims/kalman_filter.py` implements the filter, the likelihood and the RTS smoother in NumPy and recomputes
every number above: the single update, the tracking RMSE table and the filter's coverage, the steady state of
the local level model and its exponential-smoothing gain, the constant-velocity gain and velocity RMSE, the
likelihood profile for $q$, the innovation diagnostics, and the exercises' values. The tour's first figure
tracks a random walk live, with filter and smoother bands and a mis-specified noise slider; the second shows
a single predict–update step as three Gaussians.

## 12. Connections

- Each step manipulates Gaussian vectors (<Ref to="math/probability/the-gaussian">the Gaussian</Ref>), and the
  update is Gaussian conditioning (<Ref to="math/probability/joint-and-conditional">joint and
  conditional</Ref>).
- One update is the Normal–Normal conjugate update (<Ref to="math/statistics/conjugate-priors">conjugate
  priors</Ref>).
- Local level and trend models are random walks observed with noise
  (<Ref to="math/statistics/time-series-basics">time series basics</Ref>); ARIMA models have state-space forms
  ([ARIMA](/math/statistics/arima/)).
- The Riccati recursion is shared with <Ref to="math/optimisation/optimal-control">optimal control</Ref>.
- Particle filters generalise the filter beyond Gaussians
  ([sequential Monte Carlo](/ml/probabilistic/sequential-monte-carlo/)), and deep
  <Ref to="ml/arch/state-space-models">state-space models</Ref> reuse its recurrence.

## Further reading

- Särkkä, *Bayesian Filtering and Smoothing*, ch. 4 and 8: the cleanest derivations, free online.
- Durbin and Koopman, *Time Series Analysis by State Space Methods*: the local level model in loving detail,
  then everything else.
- Shumway and Stoffer, *Time Series Analysis and Its Applications*, ch. 6: filtering, smoothing and estimation
  with R.
- Kalman (1960): short and surprisingly readable.
