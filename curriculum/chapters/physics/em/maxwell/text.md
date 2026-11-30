# Maxwell’s equations

## 1. Equations with sources

In vacuum in SI units, $\nabla\cdot\mathbf E=\rho/\epsilon_0$ and $\nabla\cdot\mathbf B=0$. The curl equations are $\nabla\times\mathbf E=-\partial_t\mathbf B$ and $\nabla\times\mathbf B=\mu_0\mathbf J+\mu_0\epsilon_0\partial_t\mathbf E$. The sources are total charge and current densities. Constitutive descriptions of matter can help model these sources. The Lorentz force law separately connects the fields to charged-particle motion.

## 2. Flux and circulation

Integrate the divergence equations over a volume to obtain electric flux $Q/\epsilon_0$ and zero net magnetic flux through its closed boundary. Integrate Faraday’s law over a fixed surface using Stokes’s theorem to get $\oint\mathbf E\cdot d\boldsymbol\ell=-d\Phi_B/dt$. The contour and normal follow the right-hand rule. Both flux laws and both circulation laws apply without assuming symmetric fields. Symmetry is needed only to turn an integral into an easy local field calculation.

## 3. Charge compatibility

Taking the divergence of the Ampère–Maxwell law gives $0=\mu_0\nabla\cdot\mathbf J+\mu_0\epsilon_0\partial_t\nabla\cdot\mathbf E$. Gauss’s law reduces this to $\partial_t\rho+\nabla\cdot\mathbf J=0$. The added term precisely permits time-dependent charge accumulation. Conversely, if sources satisfy continuity and electric Gauss’s law holds initially, the curl evolution preserves that constraint. The divergence of Faraday’s law similarly preserves zero magnetic divergence.

## 4. Why the surface choice works

Define $\mathbf J_{\rm tot}=\mathbf J+\epsilon_0\partial_t\mathbf E$. The previous identity gives $\nabla\cdot\mathbf J_{\rm tot}=0$. If two oriented surfaces share the same boundary, joining one to the reverse of the other makes a closed surface. Total current flux through this closed surface is zero, so both open surfaces give the same value. Maxwell's integral law is $\oint\mathbf B\cdot d\boldsymbol\ell=\mu_0\int\mathbf J_{\rm tot}\cdot d\mathbf A$.

## 5. Charge a capacitor

Assume nearly parallel circular plates of area $A=\pi a^2$ with a narrow vacuum gap and negligible fringe-field contribution. The interior field is nearly uniform, $E=Q/(\epsilon_0A)$. Displacement current through the full gap is $\epsilon_0 A\dot E=\dot Q=I_{\rm lead}$. In the ideal circuit comparison, the surface through the feed carries this as conduction current, whereas the deformed surface through the gap carries it as changing flux. Real fringe fields can distribute the two terms less simply while preserving the same total.

## 6. Field within the gap

For approximate axial symmetry a circle of radius $r<a$ in the gap bounds electric flux $\pi r^2 E$. Therefore $2\pi rB_\phi=\mu_0I r^2/a^2$ and $B_\phi=\mu_0Ir/(2\pi a^2)$. Within this model the field grows linearly with radius inside the plate footprint. For example a concentric disk of radius half the plate radius includes one quarter of the full displacement current. The circuit approximation requires changes slow compared with light transit across the apparatus.

## 7. Energy crossing the rim

Poynting’s theorem is $\partial_t u+\nabla\cdot\mathbf S=-\mathbf J\cdot\mathbf E$ with $u=(\epsilon_0E^2+B^2/\mu_0)/2$ and $\mathbf S=\mathbf E\times\mathbf B/\mu_0$. The two curl laws give it by the divergence identity for a cross product. During quasistatic charging, the axial electric field and azimuthal magnetic field give inward radial flux at the rim. Multiplying its magnitude at $r=a$ by side area $2\pi a d$ gives $EId=VI=d(CV^2/2)/dt$ to the accuracy of the quasistatic model.

## 8. Vacuum waves and momentum

In a source-free region take another curl and apply $\nabla\times\nabla\times\mathbf E=\nabla(\nabla\cdot\mathbf E)-\nabla^2\mathbf E$. The fields obey wave equations with speed $1/\sqrt{\epsilon_0\mu_0}$. Energy and momentum can travel even far from their sources. Vacuum field momentum density is $\epsilon_0\mathbf E\times\mathbf B=\mathbf S/c^2$, and the Maxwell stress tensor accounts for momentum transmitted across boundaries.

## 9. Compare with a transient

Use time in RC units, plate charge in final-charge units and current in the initial charging-current units. Charging gives $q=1-e^{-t}$ and $i=e^{-t}$, while discharge from full charge gives $q=e^{-t}$ and $i=-e^{-t}$. The script differences flux and field energy in time and compares with $i$ and $qi$ independently. At one time constant of charging $q=0.632121$, $i=0.367879$, and normalized inward power is $0.232544$. During discharge the power sign reverses.

## 12. Connections

<Ref to="physics/em/fields-and-gauss">Fields and Gauss’s law</Ref> gives the electrostatic flux constraint. <Ref to="math/calculus/vector-calculus">Vector calculus</Ref> connects integral laws to the local divergences and curls.

## Further reading

Griffiths develops the displacement-current term and field conservation laws. Feynman brings the four equations together. [The Maxwell equations](https://www.feynmanlectures.caltech.edu/II_18.html)
