# Waves in 2D and 3D

## 1. From a string to a sheet

Let $u(x,y,t)$ be a small transverse displacement of a uniformly tensioned membrane with tension per unit length $T$ and areal mass density $\sigma$. On a small rectangle, opposite edges exert almost cancelling transverse forces. The net force is $T(u_{xx}+u_{yy})\,dx\,dy$ to linear order in slope. Newton's law gives $u_{tt}=c^2\nabla^2u$ with $c^2=T/\sigma$. A clamped position imposes $u=0$ on the rim in this ideal membrane model.

## 2. Separate a disk

Take a disk of radius $a$ and write $u=R(r)\Phi(\theta)\cos\omega t$. Substitution into the polar Laplacian gives $\Phi''+m^2\Phi=0$ and $r^2R''+rR'+(k^2r^2-m^2)R=0$, where $k=\omega/c$. Single-valued angular motion admits integer $m\ge0$ with shapes $\cos m\theta$ and $\sin m\theta$ for $m>0$. Requiring regularity at the centre selects the radial Bessel function $J_m(kr)$.

## 3. Quantise the radial wave number

The fixed rim requires $J_m(ka)=0$. If $j_{m,n}$ is the $n$th positive zero of $J_m$, the allowed frequencies are $f_{m,n}=cj_{m,n}/(2\pi a)$. The angular factor gives $m$ nodal diameters. There are $n-1$ interior radial zeros, each a nodal ring. For $m>0$ the two angular solutions have equal frequency, so rotating a mode is possible without changing its frequency on a perfect disk.

## 4. Hear a drum spectrum

The first non-axisymmetric mode has frequency $1.593341$ times the fundamental, while the second axisymmetric mode has ratio $2.295417$. The angular and radial boundary conditions generate distinct families of frequencies. A strike at the exact centre couples only to modes that are nonzero there. An off-centre strike can excite additional families, changing the sound even if the tension stays fixed. The modal amplitude depends on the overlap of the initial velocity with each shape, integrated with area element $r\,dr\,d\theta$.

## 5. Turn a spherical wave into a line wave

Outside the source, a spherically symmetric field satisfies $u_{tt}=c^2(u_{rr}+2u_r/r)$. Differentiate $w=ru$ twice in radius to get $w_{rr}=ru_{rr}+2u_r$. It follows that $w_{tt}=c^2 w_{rr}$. The outgoing part is $u=F(t-r/c)/r$ for $r>0$. The point-source singularity signals where the exterior solution must be matched to an actual source.

## 6. Geometric spreading

For a monochromatic outgoing wave far from a source, local mean intensity is proportional to squared amplitude. Flux through a sphere is intensity times $4\pi r^2$, hence constant power gives amplitude proportional to $r^{-1}$. For a long uniform line source power per unit length crosses a cylindrical surface proportional to $r$, giving asymptotic amplitude $r^{-1/2}$. This argument concerns spreading in a lossless medium. Absorption can reduce the power crossing successive surfaces.

## 7. The causal cone

Consider the impulse response of the constant-speed wave operator in free space, with zero field before the impulse. In three dimensions it is proportional to $\delta(t-r/c)/r$. After integrating over a compact source history, a detector sees retarded values at propagation delay $r/c$. For point initial-velocity data the three-dimensional solution has support on the spherical front. This precise support statement is the strong Huygens principle. It holds for odd spatial dimension at least three in this setting.

## 8. A tail in the plane

Construct a two-dimensional point source by integrating three-dimensional point impulses along an infinite perpendicular line. A point on the line at height $z$ contributes after time $\sqrt{r^2+z^2}/c$. The earliest time is $r/c$, but more distant points contribute at all later times. Integrating the delta function over the two roots gives a kernel proportional to $\Theta(ct-r)/\sqrt{c^2t^2-r^2}$ for $t>0$. The interior tail is present without dissipation, dispersion of plane waves, or reflecting walls.

## 9. Reproduce a mode

The companion script evaluates $J_m(z)$ by periodic quadrature of $\cos(m\theta-z\sin\theta)$ and bisects sign-changing brackets. The first two axisymmetric roots are $2.4048256$ and $5.5200781$. As an independent check it integrates the product of the corresponding radial shapes with weight $r$ on a unit disk. The computed overlap has magnitude below $10^{-6}$, consistent with orthogonality of the fixed-rim eigenmodes.

## 12. Connections

<Ref to="physics/waves/waves-on-a-string">Waves on a string</Ref> introduces separation of standing modes. <Ref to="physics/foundations/special-functions">Special functions</Ref> supplies Bessel functions and the radial inner product.

## Further reading

French, *Vibrations and Waves*, treats normal modes and wave propagation. The Stanford Math 220A notes derive the free-space kernels by spherical means and descent. [Wave equation notes](https://web.stanford.edu/class/math220a/handouts/waveequation3.pdf)
