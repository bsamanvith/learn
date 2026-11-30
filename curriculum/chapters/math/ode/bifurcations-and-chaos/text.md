# Bifurcations and chaos

A bifurcation is a qualitative change in dynamics as a parameter crosses a critical value. Start with the <Ref to="math/ode/stability-and-phase-portraits">linear stability test</Ref>, then inspect what behaves differently on the two sides of the critical parameter.

## 1. How equilibria change

For $\dot x=\mu-x^2$, positive $\mu$ gives equilibria $\pm\sqrt\mu$ and only the positive one is stable. They collide at zero. For $\dot x=\mu x-x^2$, the branches zero and $\mu$ exist on both sides and exchange stability. For $\dot x=\mu x-x^3$, symmetry creates two attracting branches when zero loses stability. A supercritical Hopf normal form has radial equation $\dot r=\mu r-r^3$ and a nonzero angular speed, producing a small attracting cycle for $\mu>0$.

## 2. Doubling the period

For $0\le r\le4$ the map keeps $[0,1]$ invariant because its peak is $r/4$. Past the first flip bifurcation an attracting period-two orbit appears. Successive doublings can accumulate at a finite parameter; in the quadratic unimodal universality class, ratios of successive parameter interval lengths approach Feigenbaum's constant, about 4.669. The chaotic regime also has periodic windows. The parameter is not a monotone dial for a single orbit's irregularity.

## 3. Exponential sensitivity

By the chain rule the derivative of $f^T$ is the product of the derivatives along the orbit. Its log divided by $T$ estimates exponential growth of infinitesimal separations. A positive exponent indicates local stretching along this orbit. Finite separations eventually saturate in a bounded state space. A stable periodic orbit has negative average log multiplier, with minus infinity possible if its multiplier is zero.

## 4. Stretching in a bounded region

In $\dot x=\sigma(y-x)$, $\dot y=x(\rho-z)-y$, $\dot z=xy-\beta z$, positive parameters give divergence $-\sigma-1-\beta$. Small volumes contract exponentially, even though one tangent direction can expand. A strange attractor combines attraction of nearby states with complicated invariant geometry. A butterfly-shaped projection illustrates trajectories; rigorous claims about an invariant set require more than a single plot.

## Worked experiment

Run **sims/experiment.py**. From $x_0=0.217$, discard 1,000 iterates and measure the next 5,000. At $r=2.8,3.2,3.5$ the log-growth estimates are −0.2231, −0.9163 and −0.8725. The traces settle to periods one, two and four. At $r=3.8$ the estimate is 0.4242 and at four it is 0.6931 for this run.

## Faded example

The nonzero logistic fixed point is $1-1/r$. Substitute it into $r(1-2x)$ to obtain $2-r$. Find the interval where its magnitude is below one. For $1<r<3$ the fixed point attracts nearby orbits, and the multiplier reaches minus one at three.

## Quick check

Why need a burn-in? Initial approach can dominate a short average. Burn-in reduces this bias but cannot rule out a much longer transient.

## Pitfalls and connections

Bounded irregular motion, a positive finite-time exponent and a proved strange attractor are distinct observations. Finite-precision iteration has only finitely many machine states and eventually repeats, even when the exact map has aperiodic dynamics.
