# Nonlinear partial differential equations

A nonlinear PDE can look very different depending on the question. Linearisation detects onset of instability, an exact travelling wave tests a balance of terms, and an energy inequality controls a norm without resolving every derivative.

## 1. A diffusion-driven instability

Linearise $\partial_t u=F(u)+D\Delta u$ about a constant equilibrium. Insert $\delta u=e^{\lambda t}e^{ikx}v$ to get $(J-|k|^2D)v=\lambda v$. With equal scalar diffusivity, each eigenvalue merely loses $d|k|^2$. Unequal diagonal diffusivities can change stability relative to the coupled reactions. A finite domain samples only certain wavenumbers, and a linear instability diagnoses early growth rather than a fully formed nonlinear pattern.

## 2. Travelling without spreading

Set $u(x,t)=U(x-ct)$ in the Korteweg–de Vries equation and integrate once. Decay gives $U''=cU-3U^2$. Multiplying by $U'$ yields $(U')^2=cU^2-2U^3$ after a second integration. At the peak the derivative vanishes and $U=c/2$. The exact pulse width scales as $1/\sqrt c$. In the integrable KdV model solitons also emerge from collisions with their shapes and speeds preserved, up to phase shifts.

## 3. Momentum, pressure and energy

The velocity equation is $u_t+(u\cdot\nabla)u=-\nabla p+\nu\Delta u$, with $\nabla\cdot u=0$ and constant density absorbed into pressure. Dot with $u$ and integrate. The nonlinear term becomes the divergence of $u|u|^2/2$. Pressure contributes the divergence of $pu$. On a periodic domain both integrate to zero. Integration by parts turns the viscosity term into negative squared gradient. An external body force would add its work to the balance.

## 4. The regularity question

A classical solution has enough derivatives to satisfy the equation pointwise. A weak solution moves derivatives to test functions and may satisfy an energy inequality. Existence in this weaker class does not establish that every initially smooth trajectory has globally bounded derivatives. In the three-dimensional vorticity equation, stretching $(\omega\cdot\nabla)u$ can amplify vorticity. In the usual two-dimensional incompressible setting this stretching term vanishes, enabling stronger regularity results. A finite-grid computation cannot rule out concentration on smaller scales.

## Worked experiment

Run **sims/experiment.py**. The abstract two-field reaction Jacobian is $\left(\begin{smallmatrix}1&-2\\2&-3\end{smallmatrix}\right)$. Its homogeneous modes have eigenvalue minus one. With diffusivities 0.02 and one, the scan finds a peak near $q=10.64$ with rate 0.50440. At $q=49$ the rate is −0.05701. With equal unit diffusivities the rate at $q=4$ is −5. The scan is a linear dispersion calculation, with $q=|k|^2$. Actual admissible modes depend on the domain and boundary conditions.

## Faded example

For $D=\operatorname{diag}(d,1)$ the mode matrix is $J-qD$. Work out its trace $-2-(1+d)q$. Its determinant is $1+(3d-1)q+dq^2$. Since the trace stays negative, a negative determinant gives one growing eigenvalue. At $d=0.02,q=4$ check that the determinant is negative.

## Quick check

Does a positive linear growth rate determine the amplitude of a final pattern? No. Nonlinear terms, boundary conditions and the initial disturbance affect what develops after the onset.

## Pitfalls and connections

Diffusion uses the Laplacian from <Ref to="math/ode/elliptic-pdes">elliptic PDEs</Ref>. Nonlinear advection uses the transport and steepening mechanisms from <Ref to="math/ode/characteristics-and-conservation-laws">conservation laws</Ref>. Energy estimates must be read with their actual domains, dimensions and regularity assumptions.
