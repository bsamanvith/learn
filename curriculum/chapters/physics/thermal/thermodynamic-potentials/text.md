# Thermodynamic potentials and Maxwell relations

## 1. Start with a fundamental relation

For a closed simple compressible system at fixed composition, reversible neighbouring equilibrium states satisfy $dU=T\,dS-p\,dV$. Thus $T=(\partial U/\partial S)_V$ and $p=-(\partial U/\partial V)_S$. Stable equilibrium minimises energy over accessible internal rearrangements at fixed total entropy and volume. The fundamental relation is an equilibrium state identity; the heat along an irreversible path need not equal $T\,dS$.

## 2. Four natural variable pairs

Define $H=U+pV$, $F=U-TS$, and $G=U-TS+pV$. Applying the product rule and substituting the fundamental relation gives $dH=T\,dS+V\,dp$, $dF=-S\,dT-p\,dV$, and $dG=-S\,dT+V\,dp$. Hence $U,H,F,G$ have natural variables $(S,V),(S,p),(T,V),(T,p)$ respectively at fixed particle number. When composition varies add $\sum_i\mu_i\,dN_i$ to each differential.

## 3. Why the bath changes the minimum

Place the system in an isolated composite with a large heat and pressure reservoir. To leading order in reservoir changes, $dS_R=(dU_R+p\,dV_R)/T=(-dU-p\,dV)/T$. Maximising total entropy at fixed reservoir parameters is then equivalent to minimising $U-TS+pV$ over admissible system states. Holding volume fixed removes the pressure-work variation and gives the Helmholtz minimum. Holding entropy fixed and supplying a constant-pressure mechanical reservoir gives the corresponding enthalpy minimum. Energy conservation and the exchange constraints determine the variational principle.

## 4. The transform as an envelope

At fixed $T$ minimise $F(T,V)+p_{\rm ext}V$ with respect to $V$. The derivative is $p_{\rm ext}-p_{\rm int}$. At a smooth interior minimum $p_{\rm int}=p_{\rm ext}$. Differentiating the minimised expression with respect to $p_{\rm ext}$ gives $V$, since the derivative through the optimiser vanishes by stationarity. This recovers $(\partial G/\partial p)_T=V$. Coexisting global minima can make this derivative discontinuous in the bulk limit.

## 5. Four Maxwell relations

Equality of the mixed derivatives of $U$ gives $(\partial T/\partial V)_S=-(\partial p/\partial S)_V$. Those of $H$ give $(\partial T/\partial p)_S=(\partial V/\partial S)_p$. From $F$ obtain $(\partial S/\partial V)_T=(\partial p/\partial T)_V$. From $G$ obtain $(\partial S/\partial p)_T=-(\partial V/\partial T)_p$. In each case start from the natural variables and take derivatives within a twice differentiable single phase. Crossing a first-order boundary requires a coexistence argument.

## 6. Response coefficients and curvature

At fixed volume $C_V=T(\partial S/\partial T)_V=-TF_{TT}$, and at fixed pressure $C_p=-TG_{TT}$. Isothermal compressibility $\kappa_T=-(1/V)(\partial V/\partial p)_T$ gives $F_{VV}=1/(V\kappa_T)$ and $G_{pp}=-V\kappa_T$. For a stable ordinary phase with finite positive responses, $F$ is convex in $V$ and concave in $T$, while $G$ is concave in $p$ and in $T$. These signs concern derivatives under stated controls. The stability test for an internal variable uses the curvature with respect to that variable.

## 7. An observable heat-capacity difference

Consider $S(T,V)$ along a path of constant pressure. The chain rule gives $C_p-C_V=T(\partial S/\partial V)_T(\partial V/\partial T)_p$. Replace the first derivative by $(\partial p/\partial T)_V$ using the Helmholtz Maxwell relation. Writing $\alpha=(1/V)(\partial V/\partial T)_p$, the differential $dV=V\alpha\,dT-V\kappa_T\,dp$ implies $(\partial p/\partial T)_V=\alpha/\kappa_T$. Hence $C_p-C_V=TV\alpha^2/\kappa_T$. It is nonnegative under the ordinary stability assumptions even if the expansion coefficient is negative.

## 8. A gas with explicit reference units

Choose reduced units with $Nk_B=1$ and express $T,V$ relative to reference values so logarithms are dimensionless. Let $F=C\,T(1-\log T)-T\log V$ with constant $C>0$. Direct differentiation gives $S=C\log T+\log V$, $p=T/V$, and $U=CT$. Minimising $F+p_{\rm ext}V$ yields $V_*=T/p_{\rm ext}$. Subtracting the minimum gives $T[x-1-\log x]$ with $x=V/V_*$. Since $\log x\le x-1$ for $x>0$, this minimum is global. In these units $C_p-C_V=1$.

## 9. Reproduce the piston calculation

At $C=1.5,T=1.5,p=1.25$ the simulation gives $V_*=1.2$ and curvature $1.041667$. Centred differences give both $(\partial S/\partial V)_T$ and $(\partial p/\partial T)_V$ as $0.833333$. A second check gives $(\partial V/\partial T)_p=-(\partial S/\partial p)_T=0.8$. The figure subtracts the value at the minimum and rescales its horizontal range as the piston moves. Use the labelled volume and curvature to compare settings.

## 12. Connections

<Ref to="physics/thermal/laws-of-thermodynamics">The laws of thermodynamics</Ref> supply the composite entropy principle. <Ref to="physics/analytical/hamiltonian">Hamiltonian mechanics</Ref> uses another Legendre transform to exchange a variable for its conjugate.

## Further reading

Schroeder, *An Introduction to Thermal Physics*, chapter 5, treats free-energy minima and phase equilibria. David Tong derives the potentials and Maxwell relations in the classical thermodynamics chapter of his [Statistical Physics notes](https://davidtong.org/teaching/statistical-physics/).
