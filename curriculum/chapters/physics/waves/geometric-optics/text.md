# Geometric optics

## 1. Rays as a short-wavelength approximation

Let the optical phase be $k_0 S(\mathbf r)$. A slowly varying amplitude and a large phase gradient lead, at leading order in a smooth isotropic medium, to the eikonal equation $|\nabla S|^2=n^2$. Rays follow the normal to constant-phase surfaces. Near sharp apertures, caustics or structures comparable with wavelength, ray diagrams alone cannot predict detailed intensity.

## 2. Stationary optical length

For fixed endpoints and a prescribed refractive-index profile, Fermat's principle states $\delta\int n\,ds=0$ on a physical ray. For reflection at a flat surface, vary the position of the reflection point tangentially. The two segment-length derivatives cancel only when the incidence and reflection angles to the normal agree. Stationarity is the general statement; a curved optical system can possess several stationary paths.

## 3. Snell's law by variation

Put the source a distance $a$ on one side of a horizontal planar interface and the receiver a distance $b$ on the other, horizontally separated by $L$. The optical length via boundary coordinate $x$ is $n_1\sqrt{a^2+x^2}+n_2\sqrt{b^2+(L-x)^2}$. Differentiation yields $n_1 x/\sqrt{a^2+x^2}=n_2(L-x)/\sqrt{b^2+(L-x)^2}$. These ratios are the sines of the two angles to the normal. Thus $n_1\sin\theta_1=n_2\sin\theta_2$.

## 4. Thin lenses and sign convention

Assume small slopes, a thin lens, identical uniform media on either side and travel to the right. Write $u>0$ for a real object's distance before the lens, $v>0$ for a real image after it, and $f>0$ for a converging lens. A ray through the optical centre retains its slope in this approximation. A ray incident parallel to the axis at height $y$ emerges with slope $-y/f$. Backward propagation is allowed as a geometric extension and gives $v<0$ for a virtual image.

## 5. Derive the imaging equation

From an object of height $h$ the centre ray has height $-vh/u$ at the trial image plane. The initially parallel ray has height $h-vh/f$. Equating gives $1/u+1/v=1/f$ and transverse magnification $m=-v/u$. For $u=f$ the equations give equal slopes and no finite image plane. At $u=2f$ the real image is equally large and inverted. For $0<u<f$ the virtual image is upright and enlarged.

## 6. Reflection in a spherical mirror

A spherical concave mirror of radius $R$ has normals directed towards its centre of curvature. For a nearly axial parallel ray striking at small height $h$, the normal tilt is about $h/R$ and reflection deflects the ray by twice that tilt. The axial crossing distance is therefore $R/2$ to paraxial accuracy. With distances signed relative to the reflected outgoing direction, the same conjugate relation holds with $f=R/2$. Far-off-axis rays give spherical aberration, so the entire surface need not share one focus.

## 7. Ray transfer matrices

A free drift by $d$ sends $(y,\theta)$ to $(y+d\theta,\theta)$; a lens sends it to $(y,\theta-y/f)$. Acting on column vectors their matrices are $P(d)=\begin{pmatrix}1&d\\0&1\end{pmatrix}$ and $L(f)=\begin{pmatrix}1&0\\-1/f&1\end{pmatrix}$. For the object-to-image train $P(v)L(f)P(u)$ the upper-right entry is $B=u+v(1-u/f)$. Imaging requires $B=0$ so output height is independent of launch angle. Solving reproduces the lens equation and the upper-left entry gives $m$.

## 8. What the determinant measures

Each drift or lens above has determinant one; so does their product. The area of a small bundle in height–slope phase space is preserved in equal refractive indices under first-order lossless transport. The relation changes if angle is used across unequal indices; reduced angle $n\theta$ is then a convenient canonical coordinate. Apertures can discard rays, and aberrations take us outside a single linear ray matrix.

## 9. Reproduce the three regimes

The NumPy script propagates a fan of rays through the drift and lens matrices, finds the plane in which their heights agree, and independently checks magnification. In focal-length units $u=2$ gives $v=2,m=-1$, and $u=0.6$ gives $v=-1.5,m=2.5$. At $u=1$ the ray slopes agree. The figure clips rays to a fixed window as $v$ becomes large, and the readout retains the calculated distance.

## 12. Connections

<Ref to="physics/em/light">Light</Ref> supplies the refractive-index and interface picture underlying geometric optics.

## Further reading

Hecht, *Optics*, develops Fermat’s principle, paraxial imaging and compound systems. OpenStax gives worked examples of real and virtual images in [Thin Lenses](https://openstax.org/books/university-physics-volume-3/pages/2-4-thin-lenses).
