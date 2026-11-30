# Elliptic partial differential equations

An elliptic equation relates a field across an entire region at once. The <Ref to="math/ode/pde-basics">Poisson equation</Ref> combines an interior source with boundary conditions. Its homogeneous form has a geometric signature: the value at a point agrees with the average on surrounding spheres.

## 1. A function equal to its averages

Write the spherical average $M(r)$ by integrating $u(x+r\omega)$ over unit directions. Differentiating gives the average radial derivative. The divergence theorem converts its surface integral to $\int_{B_r}\Delta u$, zero for harmonic $u$. Thus $M(r)$ is constant, and its limit as $r$ tends to zero is $u(x)$. Integrating in radius also gives the ball-average property. This argument assumes an isotropic Laplacian.

## 2. Extremes at the boundary

The mean-value property implies that the set attaining an interior maximum is open around every maximum point and is closed relative to the domain. Connectedness makes it the whole domain. Applying this to $-u$ handles minima. The difference of two harmonic fields with equal Dirichlet data has zero boundary values, hence vanishes. On a grid the same argument propagates equality to each neighbouring node and then to the boundary.

## 3. The response to a source

By superposition a zero-boundary solution is $u(x)=\int_\Omega G(x,y)f(y)\,dy$ under suitable hypotheses. The free-space fundamental solution depends only on $x-y$, while a domain Green function generally depends on both positions. For nonzero boundary data add the harmonic extension of those data. In one dimension on $(0,1)$, $G=\min(x,y)-xy$ explicitly displays both dependencies.

## 4. The least-energy field

For $u+\epsilon v$ the derivative at zero is $\int\nabla u\cdot\nabla v-\int fv$. Thus stationarity gives the weak equation. The remaining energy difference is $\epsilon^2\int|\nabla v|^2/2$, proving minimality. With fixed Dirichlet trace a constant perturbation is admissible only if zero, giving uniqueness under the usual assumptions. In a resistor-grid analogue the analogous sum of squared differences yields the four-neighbour average at each unconstrained node.

## Worked experiment

Run **sims/experiment.py**. On a square with eight grid intervals per side, fix the seven noncorner north-edge nodes at one. Other boundary values are zero. No interior five-point stencil touches a corner. From a cold interior, the central value reaches 0.04797363 at sweep eight, 0.21860483 at sweep 32 and 0.24750794 at sweep 64. At sweep 256 it rounds to 0.25000000. The maximum averaging residual is 0.00019689 at sweep 64.

## Faded example

If the warm side instead had value $b$ and the three cooler sides shared value $a$, first subtract the constant $a$. Scale the previous solution by $b-a$. Restore $a$ to find the centre $a+(b-a)/4$.

## Quick check

Does the discrete rule average over a continuous circle? It uses four grid neighbours and approximates the Laplacian through central differences. The exact continuum sphere-average theorem is a separate statement.

## Pitfalls and connections

The divergence theorem from <Ref to="math/calculus/vector-calculus">vector calculus</Ref> links sources to boundary flux. In <Ref to="physics/em/fields-and-gauss">electrostatics</Ref>, Poisson's equation relates charge to potential and requires compatible boundary information.
