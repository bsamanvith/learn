# Electric fields and Gauss’s law

## 1. Fields and test charges

In vacuum a static point source $Q$ produces $\mathbf E=kQ\hat{\mathbf r}/r^2$ with $k=1/(4\pi\epsilon_0)$. For many prescribed sources add their fields. A test charge $q$ feels $\mathbf F=q\mathbf E$. Keeping the field independent of the test charge assumes the probe does not significantly rearrange the sources.

## 2. Potential and its zero

The electrostatic force is conservative. Define $V(b)-V(a)=-\int_a^b\mathbf E\cdot d\mathbf l$. For an isolated point charge and zero potential at infinity, radial integration gives $V=kQ/r$. Then $\mathbf E=-\nabla V$. A test charge's potential-energy change is $q\Delta V$. Adding a common constant to $V$ changes neither force nor potential difference.

## 3. Why the inverse square gives a flux law

For a surface patch $dA$ with outward normal $\hat n$, its oriented solid angle as seen from a point charge is $d\Omega=(\hat{\mathbf r}\cdot\hat n)dA/r^2$. Thus $d\Phi_E=kQ\,d\Omega$. A closed surface winding once around the source subtends total oriented angle $4\pi$. For an exterior point the entering and exiting intersections cancel in oriented solid angle. Superposition gives $\oint\mathbf E\cdot d\mathbf A=Q_{\rm enclosed}/\epsilon_0$ when no point source lies on the surface.

## 4. A local statement

For a smooth charge density, replace the enclosed charge by $\int_V\rho\,dV$. The divergence theorem converts flux to $\int_V\nabla\cdot\mathbf E\,dV$. Equality for arbitrary sufficiently small volumes implies $\nabla\cdot\mathbf E=\rho/\epsilon_0$. At a point source this identity is distributional. Away from it the divergence vanishes, although any closed surface enclosing it has nonzero flux.

## 5. When symmetry pays

For a spherically symmetric charge distribution the electric field is radial and its magnitude depends only on radius. On a concentric sphere the flux then reduces to $4\pi r^2E_r$, giving $E_r=Q_{\rm enc}(r)/(4\pi\epsilon_0r^2)$. For a uniform volume charge density inside a ball, enclosed charge grows as $r^3$, so the interior field grows linearly. Using the same division by area for an off-centre source gives only an area-averaged normal component.

## 6. An off-centre flux integral

Place a unit charge on the polar axis at offset $d$ in a unit-radius model with $k=1$. For $\mu=\cos\theta$ the normal field is $E_n=(1-d\mu)/(1+d^2-2d\mu)^{3/2}$. The ring element is $2\pi\,d\mu$ when integrated from $-1$ to $1$. At $d=0.5$ the near and far poles have $E_n=4$ and approximately $0.444$. At $d=1.5$ they have $-4$ and $0.160$. The script integrates the full normal field with Gauss–Legendre quadrature, obtaining flux $4\pi$ and zero respectively.

## 7. A conductor in equilibrium

A sustained electric field in an ideal conducting bulk would move mobile charge, contradicting electrostatic equilibrium. The bulk is therefore equipotential and excess charge resides at surfaces. An infinitesimal pillbox across a conductor–vacuum face gives $E_{\rm out,n}=\sigma/\epsilon_0$. The tangential field vanishes in equilibrium. A Gaussian surface entirely in the metal surrounding an empty cavity has zero flux. The detailed field in the cavity also depends on its sources and boundary potential.

## 8. Spherical capacitor

Concentric conducting spheres of radii $a<b$ carry charges $+Q,-Q$. Gauss’s law gives $E_r=kQ/r^2$ in the gap. Integration gives the positive inner-to-outer potential difference $\Delta V=kQ(1/a-1/b)$. Hence $C=Q/\Delta V=4\pi\epsilon_0ab/(b-a)$. At $k=Q=a=1$, $b=2$, the script obtains $\Delta V=0.5$ and $C=2$. The exterior field vanishes by both total charge and symmetry in this configuration.

## 9. Energy of charging

Transfer charge in small increments while keeping geometry fixed. At intermediate charge $q$ the voltage difference is $q/C$, so the reversible external work is $U=\int_0^Q (q/C)dq=Q^2/(2C)=C(\Delta V)^2/2$. For the model capacitor the energy is $0.25$. The same result follows by integrating $\epsilon_0E^2/2$ in the gap. Flux determines the field here only after the symmetries of these concentric conductors have been established.

## 12. Connections

<Ref to="math/calculus/vector-calculus">Vector calculus</Ref> supplies the divergence theorem linking local and integral Gauss laws. <Ref to="physics/mechanics/energy-and-momentum">Energy and momentum</Ref> connects conservative work with changes in potential energy.

## Further reading

Purcell and Morin develop flux using electrostatic field geometry. Griffiths derives the differential and integral laws and applies them to conductors. [The Feynman Lectures, volume II, Electrostatics](https://www.feynmanlectures.caltech.edu/II_04.html)
