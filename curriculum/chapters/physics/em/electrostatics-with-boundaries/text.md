# Electrostatics with boundaries

## 1. State a boundary-value problem

In electrostatics $\mathbf E=-\nabla V$ and $\nabla\cdot\mathbf E=\rho/\epsilon_0$, so $\nabla^2 V=-\rho/\epsilon_0$. In a charge-free region $V$ is harmonic. A Dirichlet problem specifies potential on the boundary, including suitable behavior at infinity for an exterior region. A Neumann problem specifies normal derivative instead. The latter needs a consistent total flux and leaves an additive constant undetermined.

## 2. Why Dirichlet data give uniqueness

Let $V_1,V_2$ solve the same Poisson equation with the same Dirichlet data and source singularities. Their difference $w$ is harmonic and zero on the boundary. Integrate $\nabla\cdot(w\nabla w)=|\nabla w|^2+w\nabla^2w$ over the region. The surface term vanishes, so the integral of the nonnegative squared gradient vanishes. Consequently $w$ is constant on each connected component, and the boundary data give zero. In the half-space example apply this argument with a large hemisphere and use decay at infinity to remove its surface term.

## 3. Mean value and extrema

For a harmonic function the outward derivative integrated over a sphere inside the charge-free region vanishes by Gauss’s theorem. Dividing by the area shows that the derivative with respect to radius of its spherical average is zero. Shrinking the radius to zero gives the value at the centre. Thus an interior maximum would require all points on each sufficiently small surrounding sphere to have that same maximum. In a connected region this forces constancy. The same argument applies to a minimum. Saddles and stationary points remain possible.

## 4. Image construction

A charge $q$ at $z=h>0$ faces a grounded infinite conducting plane at $z=0$. In the region $z>0$ try $V=kq[(s^2+(z-h)^2)^{-1/2}-(s^2+(z+h)^2)^{-1/2}]$, where $s$ is distance from the axis. The first term supplies the physical point source. The second is harmonic throughout the physical half-space. The terms cancel on the plane and decay at infinity. By uniqueness this is the exterior solution, with the interior of the conductor handled by its own zero potential.

## 5. Measure charge on the plane

With the normal into the exterior, $\sigma(s)=\epsilon_0 E_z(0^+)=-\epsilon_0\,\partial_z V(0^+)$. Differentiating gives $\sigma=-qh/[2\pi(s^2+h^2)^{3/2}]$. Its sign is opposite the real charge and its magnitude peaks below that charge. Integrate $2\pi s\sigma(s)\,ds$ from zero to $R$ to get $Q(<R)=-q[1-h/\sqrt{R^2+h^2}]$. The infinite plane thus holds total charge $-q$. Half lies within $R=\sqrt3 h$. The profile spreads when the charge moves farther from the plane.

## 6. Force and interaction energy

At the real charge, omit its singular self-field and evaluate the field of the negative image a distance $2h$ away. Its vertical force is $F_z=-kq^2/(4h^2)$. Integrating $F_z=-dU/dh$ with $U(\infty)=0$ gives $U=-kq^2/(4h)$. Directly taking the energy of two independently prescribed point charges at separation $2h$ would double the result. The conductor's induced charge changes when the real charge moves.

## 7. Far-field hierarchy

For a localized source contained inside radius $a$ and an observation radius $r>a$, expand $1/|\mathbf r-\mathbf r'|=r^{-1}\sum_{\ell\ge0}(r'/r)^\ell P_\ell(\hat{\mathbf r}\cdot\hat{\mathbf r}')$. The monopole coefficient is total charge, and the dipole coefficient gives $V_1=k\,\mathbf p\cdot\hat{\mathbf r}/r^2$ with $\mathbf p=\int \rho(\mathbf r')\mathbf r'\,d^3r'$. The quadrupole term has potential proportional to $r^{-3}$. Powers here describe potential. Each spatial gradient gives an additional inverse length for the electric field.

## 8. Using symmetry in the exterior

Expand the two image-construction terms about the origin on the plane for $r>h$. Their even orders cancel and the leading potential is $2kqh\cos\theta/r^2$. This follows directly from the exact half-space solution, even though the physical induced distribution extends to arbitrarily large radius. If the boundary is finite, floating rather than grounded, or curved, the original image pair generally fails the new boundary data.

## 9. Numerical verification

The script calculates the exterior normal field using a one-sided finite difference and integrates the resulting surface charge over annuli. In units $q=k=h=1$, the charge inside radius three is $-0.6837722$, matching the analytic disk integral. The predicted half-charge radius is $1.732051$ and the vertical force is $-0.25$. The potential on all sampled plane points vanishes. In the explorer each drawn contour solves a constant-potential equation in the physical region.

## 12. Connections

<Ref to="physics/em/potential-and-capacitance">Potential and capacitance</Ref> supplies the relation between potential and electric field. <Ref to="physics/foundations/special-functions">Special functions</Ref> develops the Legendre polynomials in the exterior expansion.

## Further reading

Purcell and Morin treat conductor boundary conditions and image charges. Feynman describes the electrostatic potential and dipole fields in space. [The electric field in various circumstances](https://www.feynmanlectures.caltech.edu/II_06.html)
