# Nonlinear waves and solitons

## 1. Balancing two effects

A reduced model for weakly nonlinear, weakly dispersive, predominantly one-way long waves in shallow water is $u_t+6uu_x+u_{xxx}=0$ in a moving frame and scaled units. Nonlinear advection makes propagation depend on amplitude. The third derivative gives the linearised branch $\omega=-k^3$ for the convention $e^{i(kx-\omega t)}$. Each term separately distorts general initial data. Special localised profiles can balance the two.

## 2. Travelling-wave reduction

Seek $u(x,t)=U(z)$ with $z=x-ct$ and all fields decaying at infinity. Substitution and one integration yield $U''-cU+3U^2=0$. Multiply by $2U'$ and integrate again to obtain $(U')^2=cU^2-2U^3$. The integration constants vanish at infinity. A positive localised maximum with $U'=0$ must have $U_{\max}=c/2$. Real exponential tails require $c>0$ in this convention.

## 3. The solitary profile

Set $c=4\kappa^2$ with $\kappa>0$. Substitution, using $(\mathrm{sech}^2 y)''=4\mathrm{sech}^2 y-6\mathrm{sech}^4 y$, gives $U(z)=2\kappa^2\,\mathrm{sech}^2[\kappa(z-z_0)]$. Increasing $\kappa$ increases both amplitude and speed and decreases width. The integral is $4\kappa$, using the antiderivative of $\mathrm{sech}^2$. Unlike an arbitrary hump, these parameters cannot all be varied independently while preserving this exact solution.

## 4. Conservation and a diagnostic

KdV is in conservation form $u_t+\partial_x(3u^2+u_{xx})=0$. Integrate over a line with decaying boundaries or over a periodic interval to see that $\int u\,dx$ is constant. Multiplying by $u$ and integrating by parts likewise preserves $\int u^2dx$ under suitable smoothness and boundary assumptions. Conservation of one integral cannot prove a candidate satisfies the PDE. A residual check measures another independent condition.

## 5. Two-soliton structure

Take $u=2\partial_x^2\log\tau$, with $\tau=1+e^{\eta_1}+e^{\eta_2}+A e^{\eta_1+\eta_2}$, $\eta_i=2\kappa_i(x-4\kappa_i^2t-x_i)$ and $A=[(\kappa_1-\kappa_2)/(\kappa_1+\kappa_2)]^2$. For distinct positive parameters this is a two-soliton solution. Substitution can be organised by the bilinear identity $\tau\tau_{xt}-\tau_x\tau_t+\tau\tau_{xxxx}-4\tau_x\tau_{xxx}+3\tau_{xx}^2=0$: each single exponential satisfies the dispersion term and the mixed exponential fixes $A$. Differentiating the corresponding logarithmic identity gives KdV.

## 6. What the collision leaves

Follow the faster pulse with $\kappa_1>\kappa_2$. Before the encounter $e^{\eta_2}$ becomes negligible in that moving frame, so its profile depends on $1+e^{\eta_1}$. Long after, factor the large $e^{\eta_2}$ out of $\tau$. Its logarithm is linear in $x$ and vanishes under two derivatives, leaving $1+Ae^{\eta_1}$. The faster centre therefore advances by $-\log A/(2\kappa_1)>0$. A similar argument gives the slower centre a negative shift $\log A/(2\kappa_2)$. Neither asymptotic speed changes.

## 7. A complex envelope model

For the dimensionless focusing equation $i\psi_t+\tfrac12\psi_{xx}+|\psi|^2\psi=0$, substitution of $\psi=a\,\mathrm{sech}(ax)e^{ia^2t/2}$ verifies an envelope of fixed magnitude. Here dispersion is second order and the cubic term acts through a local nonlinear phase. A general optical or water-wave envelope has coefficients fixed by the medium and carrier. Defocusing signs do not admit this same bright solution on zero background. Integrability and ideal boundary conditions matter to elastic-collision conclusions.

## 8. Extreme events in irregular waves

Modulational instability refers to growth of small sidebands of a nearly uniform wave train under suitable dispersive and nonlinear dynamics. Directional spread, spectral width and other ocean conditions can change its relevance. A large observed crest alone does not identify that mechanism. Fedele and coauthors examined particular field records and found constructive interference with weak nonlinear corrections could account for their extreme events without invoking modulational instability. Diagnose the background distribution, temporal evolution and directional spectrum before drawing a mechanistic conclusion.

## 9. Numerical verification

The script evaluates $2\partial_x^2\log\tau$ as twice the variance of the four exponential terms’ slopes under weights proportional to those exponentials. Subtracting the largest log weight avoids overflow. For $\kappa_1=0.85,\kappa_2=0.5$ the isolated speeds are $2.89$ and $1$. The integrated field at times $-4,0,4$ is $5.4$ while the peak changes during their encounter. A finite-difference residual provides a numerical cross-check at the displayed resolution.

## 12. Connections

<Ref to="physics/waves/dispersion-and-group-velocity">Dispersion and group velocity</Ref> shows how linear spectral phase spreads a packet. Nonlinear solitary waves require an additional, amplitude-dependent term to balance that spreading.

## Further reading

Nicholas Benes, Alex Kasman and Kevin Young analyse ways to describe the KdV two-soliton. Fedele and coauthors compare mechanisms against ocean records. [Two-soliton analysis](https://kasmana.people.charleston.edu/solitons.pdf) · [Ocean-wave observations](https://doi.org/10.1038/srep27715)
