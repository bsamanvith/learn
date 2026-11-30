# Sturm–Liouville boundary problems

Initial-value problems propagate data forward from one point. A boundary-value problem instead imposes restrictions at separate endpoints. The homogeneous equation may allow a nontrivial solution only at special parameter values, and these eigenfunctions organise the forced problem.

## 1. A condition at either end

Use the constant-coefficient solutions from <Ref to="math/ode/linear-odes">linear ODEs</Ref>. For $\lambda>0$ the solution satisfying the left endpoint is $a\sin(\sqrt\lambda x)$. The right endpoint then forces $\sqrt\lambda=k\pi$. For zero or negative $\lambda$ integration by parts gives $\int|u'|^2=\lambda\int|u|^2$, ruling out nontrivial solutions. Nonhomogeneous boundary data are often reduced to homogeneous data by subtracting an explicit function with the desired trace.

## 2. Symmetry after integration

On a finite interval assume real regular coefficients and positive $p,w$. The natural inner product is $\int u\overline v w$. Subtract the integrated expressions for a pair of test functions; the interior terms cancel, leaving a boundary Wronskian involving $p$. Separated homogeneous Dirichlet, Neumann or real Robin conditions make this boundary form vanish. Symmetry then forces real eigenvalues and orthogonality in the weighted product for distinct eigenvalues.

## 3. Resolving the load into modes

Let $L=w^{-1}[-(p\,d/dx)'+q]$ in operator notation and expand $f=\sum f_k e_k$ for its orthonormal eigenfunctions. Then $Lu=f$ has coefficients $u_k=f_k/\lambda_k$ whenever zero is outside the spectrum. Completeness is an $L^2$ statement; pointwise or differentiated series require further regularity. For the fixed-end constant load the sine-series terms decay cubically, so the displacement series converges uniformly by comparison with $\sum k^{-3}$.

## 4. A kernel for the inverse

For fixed $y$, choose a linear function on each side, zero at the outer endpoints and continuous at $y$. Integrating $-G_{xx}=\delta_y$ across the source forces $G_x(y^+,y)-G_x(y^-,y)=-1$. These conditions give $x(1-y)$ on the left and $y(1-x)$ on the right. Integrating this kernel for constant $f=1$ recovers $x(1-x)/2$. Its symmetry reflects the self-adjoint boundary problem.

## Worked experiment

Run **sims/experiment.py** for $-u''=1$, $u(0)=u(1)=0$. The exact midpoint is 0.125. Using largest modes 1, 3, 7 and 15 gives midpoint values 0.12900614, 0.12422813, 0.12488407 and 0.12498460. On a grid of 1,001 points the maximum observed errors shrink from 0.00531930 to 0.00009642.

## Faded example

For the constant load, first compute its sine coefficient $2\int_0^1\sin(k\pi x)\,dx$. It vanishes for even $k$ and equals $4/(k\pi)$ for odd $k$. Divide each surviving coefficient by its eigenvalue to recover the lab's $4/(k\pi)^3$.

## Quick check

Can you impose arbitrary forcing on a Neumann problem whose homogeneous operator has constant functions in its kernel? Integrating the equation with zero endpoint flux requires zero total forcing.

## Pitfalls and connections

The weighted inner product comes from <Ref to="math/functional/hilbert-spaces">Hilbert spaces</Ref>. Boundary conditions decide which modes are available. Changing them can alter invertibility even when the differential expression is identical.
