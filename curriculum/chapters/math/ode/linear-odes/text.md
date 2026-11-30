# Linear differential equations

A linear differential equation separates the response to an initial state from the response to subsequent inputs. The time evolution from <Ref to="math/ode/odes-and-flows">ODE flows</Ref> becomes a linear map for a homogeneous linear system. A forcing term adds the contributions injected along the trajectory.

## 1. Multiplying by an integrating factor

Take $\mu(t)=\exp(\int_{t_0}^t a(s)\,ds)$. Integrating yields $y(t)=\mu(t)^{-1}[y_0+\int_{t_0}^t\mu(s)b(s)\,ds]$. For $y''+cy'+ky=0$, substituting $e^{rt}$ gives $r^2+cr+k=0$. Distinct roots give independent modes. At a repeated root $r$, $te^{rt}$ supplies a second solution.

## 2. A matrix propagates the state

The <Ref to="math/linalg/matrix-exponential">matrix exponential</Ref> gives the transition operator. Convert a second-order equation to first order by stacking position and velocity. If $A=V\Lambda V^{-1}$, the propagator becomes $Ve^{t\Lambda}V^{-1}$. A Jordan block $A=rI+N$ with $N^2=0$ instead yields $e^{rt}(I+tN)$. This is the same polynomial factor seen in a repeated scalar root.

## 3. Reading eigenvalues

In Jordan coordinates a component is an exponential times a bounded-degree polynomial. Negative real parts dominate every such polynomial. A positive real part gives a growing solution, while a nonzero imaginary-axis eigenmode cannot decay. Pure imaginary-axis eigenvalues can permit bounded motion if their Jordan blocks are semisimple. Even a stable nonnormal matrix can amplify some inputs transiently.

## 4. Adding past inputs

Differentiate $e^{-At}x(t)$ for $x'=Ax+b(t)$. The homogeneous terms cancel. Integrate and multiply by $e^{At}$ to recover the formula. For the unit oscillator the impulse response in position is $\sin(t-s)$. At exact resonance the input projects repeatedly into the same natural mode and the bounded particular-solution ansatz fails; the limiting solution satisfies both the forcing and initial conditions.

## Worked experiment

Run **sims/experiment.py** for $x''+x=\cos(\omega t)$ from rest. On a grid through $t=40$, the largest observed absolute displacements at frequencies 0.8, 1 and 1.2 are 5.5555, 19.6411 and 4.5454. Grid maxima are samples. The exact expression below gives the long-time distinction.

## Faded example

For $\omega\ne1$ try $a\cos(\omega t)$. Substitution gives $a=1/(1-\omega^2)$. Add a homogeneous solution to satisfy rest at time zero: subtract $a\cos t$. Now take the limit as $\omega\to1$ to recover $t\sin(t)/2$.

## Quick check

A repeated characteristic root at $-1$ contributes $te^{-t}$. Must the polynomial factor destroy stability? No. The exponential still forces decay.

## Pitfalls and connections

<Ref to="physics/mechanics/oscillators">Mechanical oscillators</Ref> add damping and physical units to the same mode calculation. Undamped exact resonance and the finite peak response of a damped driven oscillator have different assumptions.
