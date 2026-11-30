# Optimal control

A trajectory optimisation includes a dynamics constraint. Choosing an action changes the states at which later costs are paid. We study deterministic models first, then compare the Riccati recursion for control with the covariance recursion for estimation.

## 1. States, inputs and costs

For continuous time choose admissible $u(t)$ and solve $\dot x=f(t,x,u)$ from $x(0)=x_0$. Minimise $\int_0^T\ell(t,x,u)\,dt+g(x(T))$. A feedback policy maps time and observed state to an action; an open-loop policy specifies inputs as a function of time. Even in a deterministic model, feedback can describe optimal actions for many initial states. In the inventory example constraints and uncertainty are omitted to expose the algebra.

## 2. A value for every remaining state

Over a short interval $\Delta t$ write $V(t,x)=\inf_u[\ell\Delta t+V(t+\Delta t,x+f\Delta t)]+o(\Delta t)$. First-order expansion and cancellation yield the Hamilton–Jacobi–Bellman equation. Smoothness can fail when the best action changes abruptly, motivating viscosity solutions. In discrete time the Bellman recursion is exact and uses next-state values directly.

## 3. Following one optimal path

The costate acts as a time-dependent multiplier for the dynamics. Vary the state in the augmented integral and integrate by parts, as in <Ref to="math/calculus/calculus-of-variations">variational calculus</Ref>. Interior variations give the adjoint equation; with free terminal state the boundary condition is $p(T)=\nabla g(x(T))$. Pontryagin conditions are generally necessary. A smooth HJB solution supplies the global feedback and, along a suitable optimal path, $p=\nabla_x V$. These statements need the usual regularity and normality assumptions.

## 4. Quadratic regulation

Assume $Q,P\succeq0$ and $R\succ0$. Expand the one-step expression. Its Hessian in $u$ is $2(R+B^\top PB)\succ0$, so completing the square produces a unique feedback action. The new value matrix is $Q+A^\top PA-A^\top PBK$. Backward recursion starts from the terminal cost matrix. Constraints may clip or change the feedback, so the unconstrained gain cannot simply be presumed globally optimal there.

## 5. Estimation as a dual recursion

For linear Gaussian dynamics and measurements with independent zero-mean noises, write the prior covariance as $\Sigma$. An observation with matrix $C$ and noise covariance $R_v$ gives posterior covariance $\Sigma-\Sigma C^\top(C\Sigma C^\top+R_v)^{-1}C\Sigma$. Propagate this with $A$ and add process noise covariance. The resulting recursion matches the algebra of the control Riccati map under transposition and exchange of weights and noise covariances. Estimation propagates uncertainty forward; finite-horizon control propagates value backward.

## Worked experiment

Run **sims/model.py**. For $x_{t+1}=x_t+u_t$ sum $x_t^2+u_t^2$ before the terminal penalty $x_H^2$. From $x_0=2$, horizons one, two and four yield first gains 0.5, 0.6 and 0.617647. At horizon four the terminal deviation is 0.058824 and the accumulated cost 6.470588, equal to the computed value $4P_0$.

## Faded example

Start with terminal $P_H=1$. One Bellman step minimises $x^2+u^2+P_H(x+u)^2$. Collect powers of $u$ and differentiate to get $u=-P_H x/(1+P_H)$. Substitute to find $P_{H-1}=1+P_H/(1+P_H)$. Now take one more backward step.

## Quick check

Why can total cost increase when the horizon increases? Here an extra period adds another nonnegative state-and-effort cost. Raw values across horizons measure different objectives.

## Pitfalls and connections

The dynamics extend <Ref to="math/ode/linear-odes">linear evolution equations</Ref> with an input. <Ref to="rl/planning/model-predictive-control">Model-predictive control</Ref> repeatedly solves a finite-horizon problem and executes only the first control before replanning.
