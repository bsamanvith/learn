# Magnetic fields and forces

## 1. Force and work

The Lorentz force is $\mathbf F=q(\mathbf E+\mathbf v\times\mathbf B)$. Dot with velocity to obtain $dK/dt=q\mathbf E\cdot\mathbf v$ for a particle acted on by these fields. The magnetic term vanishes because a cross product is perpendicular to its factors. Magnetic forces can redirect charged motion and exchange momentum with sources. Work in a changing-field system must also include induced electric fields.

## 2. Motion in a uniform field

Decompose $\mathbf v$ into components parallel and perpendicular to a uniform static $\mathbf B$, with $\mathbf E=0$. The parallel component stays constant. For nonrelativistic motion the perpendicular component rotates with $m v_\perp^2/r=|q|v_\perp B$, giving $r=mv_\perp/(|q|B)$ and angular-frequency magnitude $|q|B/m$. Combining the two components yields a helix. The sign of charge reverses the sense of rotation.

## 3. From carriers to a wire force

In a short straight wire segment with cross-sectional area $A$ and carrier number density $n$, summing the carrier forces gives a magnetic force density $\mathbf J\times\mathbf B$. Integrating a segment carrying conventional current $I$ gives $d\mathbf F=I\,d\boldsymbol\ell\times\mathbf B$ for the applied field. A closed small loop in a uniform field has zero resultant force because $\oint d\boldsymbol\ell=0$. It can still experience torque $\mathbf m\times\mathbf B$ with moment $\mathbf m=IA\hat n$.

## 4. The Biot–Savart integral

For a steady thin current path in vacuum, $\mathbf B(\mathbf r)=(\mu_0 I/4\pi)\int d\boldsymbol\ell'\times\mathbf R/R^3$ with $\mathbf R=\mathbf r-\mathbf r'$. A single segment contribution has an inverse-square distance factor. The integral over an infinitely long straight wire instead gives $\mu_0 I/(2\pi s)$ at radial distance $s$. An isolated open current element is a mathematical part of a complete steady current distribution.

## 5. A circular loop

For a circular loop of radius $a$ the transverse field components cancel at an axial point height $z$. The axial part of $d\boldsymbol\ell'\times\mathbf R$ integrates to $2\pi a^2$ and $R$ is constant on the loop. Thus $B_z=\mu_0 I a^2/[2(a^2+z^2)^{3/2}]$. The script sums the vector contributions independently. With unit $a,I,\mu_0$ it obtains $0.5$ at the centre and $0.176777$ at one radius along the axis.

## 6. Ampère’s law

In magnetostatics in vacuum $\nabla\times\mathbf B=\mu_0\mathbf J$. Stokes’s theorem gives $\oint_C\mathbf B\cdot d\boldsymbol\ell=\mu_0 I_{\rm enc}$ for the oriented spanning surface. The value of the circulation is insensitive to which surface is used because steady current has zero divergence. Time-varying electric flux requires the additional displacement-current term studied in Maxwell’s equations.

## 7. Solid and hollow cylinders

For an infinitely long cylindrically symmetric axial current, the field is azimuthal and constant around a concentric circle. Hence $B_\phi=\mu_0I_{\rm enc}/(2\pi s)$. Let outer radius be $a$ and inner radius $b$, with uniform current density in the annulus. For $b<s<a$ the fraction of current enclosed is $(s^2-b^2)/(a^2-b^2)$ by area. Inside the core it is zero, and outside it is one. At $b=0$ this gives a field proportional to $s$ inside.

## 8. Probe the distribution

Let $B_a=\mu_0 I/(2\pi a)$. At $s=0.75a$ a solid wire gives $B/B_a=0.75$. For a tube of inner radius $0.5a$, the same probe reads $0.555556$. At $s=2a$ each reads $0.5$. Thus a probe can distinguish the two current profiles at suitable interior radii. Integrating current density or using circulation gives a continuous field at the edges here because the model has bounded volume current and no surface sheet current.

## 9. Where symmetry ends

For a bent finite circuit or a return conductor nearby, the magnetic field generally varies along a trial integration circle. Ampère’s law still constrains its circulation, but pulling a field magnitude out of the integral is then unjustified. Biot–Savart integration with the actual paths is one way to find the local field. The ideal tube neglects return paths, end effects, magnetic material and frequency-dependent redistribution of current.

## 12. Connections

<Ref to="physics/em/current-and-resistance">Current and resistance</Ref> defines current density and its area integral. <Ref to="physics/foundations/vector-calculus-for-physics">Vector calculus for physics</Ref> relates curl to circulation.

## Further reading

Griffiths develops magnetostatic forces, the Biot–Savart law and current symmetry. Feynman works through fields in several current geometries. [The magnetic field in various situations](https://www.feynmanlectures.caltech.edu/II_14.html)
