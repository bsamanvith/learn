# Electric potential and capacitance

## 1. Potential difference

For a static electric field with zero circulation, define $V(b)-V(a)=-\int_a^b\mathbf E\cdot d\mathbf l$. An infinitesimal displacement gives $dV=-\mathbf E\cdot d\mathbf l$, hence $\mathbf E=-\nabla V$. Only differences enter the work done by or against a field. The electrostatic potential energy of a test charge changes by $q\Delta V$. Its units are joules, while potential has units joules per coulomb.

## 2. Point source and equipotentials

For $\mathbf E=kQ\hat{\mathbf r}/r^2$, integration from infinity gives $V=kQ/r$. Potentials from fixed sources add as scalars. The tangential derivative along an equipotential vanishes, so a nonzero electrostatic field crosses it normally. A point where the potential is zero may have a nonzero gradient. Conversely, an equipotential conductor can sit at nonzero potential and still have zero field in its bulk.

## 3. Capacitance and linearity

For a two-conductor capacitor with charges $+Q,-Q$ and fixed geometry in a linear dielectric, define $C=Q/(V_+-V_-)$. Scaling the charges scales the solution of the linear electrostatic equations and the voltage difference by the same factor. Thus $C$ is independent of the charge amplitude under these assumptions. It depends on geometry and permittivity. Nonlinear dielectrics or moving electrodes can make the charge–voltage relation nonlinear.

## 4. Parallel plates

For two large plane electrodes separated by distance $d$ with a homogeneous linear dielectric, edge effects are small away from the rim. The displacement field is nearly $Q/A$, so $E=Q/(\epsilon A)$ and $\Delta V=Qd/(\epsilon A)$. The capacitance is $\epsilon A/d$. With a vacuum gap take $\epsilon=\epsilon_0$. The approximation requires spacing small compared with lateral dimensions and does not resolve the field at edges.

## 5. A coaxial capacitor

Let the inner conductor have radius $a$ and the inner face of the outer conductor radius $b>a$. Ignore end effects over length $\ell$, with inner charge per length $\lambda$ and outer charge $-\lambda$. Gauss’s law gives $E_r=\lambda/(2\pi\epsilon r)$ in the gap. Taking $V(b)=0$ yields $V(r)=\lambda\ln(b/r)/(2\pi\epsilon)$. Therefore $C/\ell=2\pi\epsilon/\ln(b/a)$. The conductor interiors are equipotentials, while the field in the gap decreases with radius.

## 6. Energy during assembly

With geometry fixed, transfer charge in small increments. At intermediate charge $q$ the required reversible work is $(q/C)dq$. Integrating from zero gives $U=Q^2/(2C)=Q\Delta V/2=C(\Delta V)^2/2$. Which form is convenient depends on the specified charge or voltage. When a source holds voltage fixed while geometry varies, the source can exchange energy as well as charge.

## 7. A local energy density

In vacuum, integrating $\epsilon_0|\nabla V|^2/2$ over space and integrating by parts gives $\int\rho V/2$ for localized smooth sources with boundary term zero at infinity. The latter is the reversible assembly energy because the potential increases linearly as the charges are built up. Thus electric energy density can be written $\epsilon_0 E^2/2$. A reversible linear isotropic dielectric has density $\epsilon E^2/2$. For ideal point charges self-energy diverges, so finite conductor solutions or interaction energies require appropriate treatment.

## 8. Equal energy per logarithmic interval

A coaxial shell of radius $r$ and thickness $dr$ has volume $2\pi r\ell\,dr$. Multiplying by $\epsilon E_r^2/2$ gives $dU=\lambda^2\ell\,dr/(4\pi\epsilon r)$. Therefore the energy fraction inside probe radius $r$ is $\ln(r/a)/\ln(b/a)$. Half of the energy lies inside $r=\sqrt{ab}$. The normalized remaining voltage there is also one half. Both results depend on cylindrical geometry and a uniform dielectric.

## 9. Reproduce the energy

The script samples the gap on a logarithmic radial mesh and separately integrates $E\,dr$ for voltage and $\epsilon E^2(2\pi r\,dr)/2$ for energy per length. In units $a=\epsilon=\Delta V=1$, choosing $b=4$ yields $C/\ell=4.532360$ and $U/\ell=2.266180$. The half-energy radius is two inner radii. The field integral agrees with the terminal energy even though their integrands refer to different local physical quantities.

## 12. Connections

<Ref to="physics/em/fields-and-gauss">Fields and Gauss’s law</Ref> gives the radial field from enclosed charge. <Ref to="physics/foundations/vector-calculus-for-physics">Vector calculus for physics</Ref> connects local gradients to path integrals.

## Further reading

Griffiths develops electrostatic potential and field energy. Feynman relates electrostatic energy to the field. [Electrostatic energy](https://www.feynmanlectures.caltech.edu/II_08.html)
