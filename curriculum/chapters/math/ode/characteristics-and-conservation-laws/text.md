# Characteristics and conservation laws

A conservation law describes how an interval gains or loses a quantity through its endpoints. Pointwise differentiation is convenient as long as the solution is smooth. The integral balance remains meaningful when a jump forms.

## 1. A profile on a conveyor

For differentiable $u_0$, the chain rule gives $-cu_0'+cu_0'=0$, and setting $t=0$ recovers the initial data. Characteristics are the parallel lines $x=x_0+ct$. At a finite boundary, data are prescribed on inflow because those lines enter there. The initial-data requirement is an example of the distinctions made in <Ref to="math/ode/pde-basics">PDE basics</Ref>.

## 2. A moving coordinate system

Apply the chain rule to $u(x(t),t)$. Choosing $\dot x=a$ turns the partial differential equation into a coupled ODE. The solution in physical coordinates requires recovering the initial label from the current position. For instance $a=x$, $b=0$ gives $x(t)=e^t x_0$, so $u(x,t)=u_0(e^{-t}x)$. The profile stretches while characteristic values stay constant.

## 3. After characteristics collide

For smooth Burgers solutions, $u$ stays constant on its own characteristic, so an initial negative gradient compresses the rays. Beyond crossing, the classical solution fails. A weak solution satisfies conservation when integrated against smooth test functions. The admissible shock for $u_L>u_R$ has $u_L>s>u_R$, with information entering from both sides. For $u_L<u_R$, the self-similar fan has $u=x/t$ between the two bounding rays and the constant states outside.

## 4. Mass carried by a flow

Expanding the divergence separates advection from compression. If the flow map is $X_t$, conservation also reads $\rho(t,X_t(a))|\det DX_t(a)|=\rho_0(a)$ for a smooth invertible flow. Integrate the PDE over a fixed region and apply the divergence theorem to obtain the outward boundary flux. Zero net flux, or sufficient decay on the whole space, preserves total mass. Spatially varying density can move under a divergence-free velocity without changing along each particle.

## Worked experiment

Run **sims/experiment.py**. In $[-3,3]$ each initial profile has mass six. Its endpoint fluxes remain constant for the times shown. With left and right states two and zero, the net inflow is two, so the masses at $t=0.25,0.5,1$ are 6.5, 7 and 8. Reversing the states produces 5.5, 5 and 4. Midpoint integration of the shock and fan agrees with both balances.

## Faded example

Let Burgers' initial data be $u_0(\xi)$ and label trajectories by $\xi$. Each carries its initial speed. Differentiate $x=\xi+t u_0(\xi)$ in $\xi$. A negative minimum slope causes the first loss of invertibility at $t_*=-1/\min u'_0$, when the minimum exists and is negative.

## Quick check

Why can the two states zero and two mathematically support a jump moving at speed one? It satisfies conservation, but characteristics move away from it. The entropy condition selects the fan.

## Pitfalls and connections

The characteristic equations use <Ref to="math/ode/odes-and-flows">ODE flow maps</Ref>. For densities, the continuity equation used in <Ref to="ml/generative/flow-matching">flow matching</Ref> additionally accounts for volume change. Transporting a scalar label and transporting mass differ in a compressible flow.
