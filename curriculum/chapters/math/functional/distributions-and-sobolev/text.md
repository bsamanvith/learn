# Distributions and Sobolev spaces

A derivative can be useful even when it fails to be an ordinary function. Distributions record how an object acts on smooth probes. Sobolev spaces pick out functions whose distributional derivatives can themselves be represented by integrable functions of a specified class.

## 1. Measurements before point values

Test functions are smooth and compactly supported inside the domain. For sequences with support in one compact set, their derivatives of every order must converge uniformly to zero for convergence to zero in the test topology. A distribution gives outputs tending to zero for such sequences. A locally integrable $u$ defines $\langle T_u,\phi\rangle=\int u\phi$. The compact support and <Ref to="math/calculus/lebesgue-integration">local integrability</Ref> make this finite. Point evaluation is also continuous in the test topology. It cannot be represented by an ordinary locally integrable density carrying unit mass on a single point.

## 2. Moving a derivative

The derivative of a test function is still a test function, and differentiation is continuous in its topology. Thus the negative transpose of differentiation defines $DT$. For the step $H=1_{(0,\infty)}$, testing gives $-\int_0^\infty\phi'(x)\,dx=\phi(0)$. For a piecewise smooth function the regular derivatives within pieces are supplemented by point masses weighted by jump sizes. A function has a weak derivative in the function sense when the distributional derivative equals some locally integrable function.

## 3. A norm that measures slopes

For $1\le p<\infty$, combine $\|u\|_p^p$ and all $\|\partial_i u\|_p^p$ under a $p$th root. Completeness follows from completeness of $L^p$. If both functions and weak derivatives converge in $L^p$, take limits in each distribution identity against a fixed test function using Hölder. The derivative limits therefore belong to the limiting function. This closedness argument produces a <Ref to="math/functional/banach-spaces">Banach space</Ref>. With $p=2$ the usual sum of $L^2$ inner products gives Hilbert structure.

## 4. Solving with one derivative

Start with a smooth solution on $(0,1)$. Multiply by a test function with zero boundary values and integrate by parts. The boundary term vanishes. The resulting bilinear identity makes sense for $u$ in $H_0^1$, the closure of smooth compactly supported functions in $H^1$. Poincaré's inequality controls the function by its derivative there, making $\int |u'|^2$ coercive. The Hilbert representation theorem then gives a unique weak solution for a continuous load on the energy space. Smoothness beyond this requires separate regularity estimates.

## Worked experiment

Run **sims/narrow_ramp.py**. For $h=1/2,1/4,1/8,1/16$, midpoint quadrature of the box derivative against cosine gives 0.9588511, 0.9896158, 0.9973979 and 0.9993491. Exact integration gives $\sin(h)/h$. The squared $L^2$ norms are 1, 2, 4 and 8. For a compactly supported test on the real line, multiply cosine by a smooth cutoff equal to one on $[-1,1]$; every displayed measurement is identical.

## Faded example

Take $u(x)=|x|$. Split the integration by parts at zero. The two boundary terms involving $u(0)$ vanish, leaving weak derivative $\operatorname{sgn}(x)$. Differentiate once more: its jump has size two, so the second derivative is $2\delta_0$.

## Quick check

Can the value assigned to a step at its single jump change the resulting distribution? A point has zero Lebesgue measure, so integrating against a test function gives the same answer.

## Pitfalls and connections

Moving derivatives to probes underlies <Ref to="math/ode/elliptic-pdes">weak elliptic equations</Ref>. A weak formulation must also encode boundary conditions. Boundary values in this setting are understood using traces or membership in the zero-boundary space.
