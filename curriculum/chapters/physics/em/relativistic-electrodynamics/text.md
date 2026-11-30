# Relativistic electrodynamics

## 1. Fix signs and coordinates

Use contravariant coordinates $x^\mu=(ct,x,y,z)$ and metric $\eta_{\mu\nu}=\operatorname{diag}(1,-1,-1,-1)$. A lower spatial index on a four-vector changes sign. Write $\partial_\mu=(c^{-1}\partial_t,\nabla)$ and $A^\mu=(\phi/c,\mathbf A)$. Define $F^{\mu\nu}=\partial^\mu A^\nu-\partial^\nu A^\mu$. These choices give $F^{0i}=-E_i/c$ and $F^{ij}=-\varepsilon_{ijk}B_k$, where $E_i,B_i$ on the right are ordinary Cartesian components.

## 2. One tensor, six components

Antisymmetry eliminates four diagonal components and pairs the remaining twelve. Of the six independent components, three involve time and three use distinct spatial axes. If $x'=\Lambda x$, the tensor transforms as $F'=\Lambda F\Lambda^\mathsf T$. Mixing time and space coordinates can therefore mix electric and magnetic components. A spatial rotation alone rotates each three-vector in its usual way. Fields from different observers must refer to the same spacetime event for this comparison.

## 3. Boost along the x axis

Let the primed frame move at speed $v$ along $+x$ with $\beta=v/c$ and $\gamma=(1-\beta^2)^{-1/2}$. The time–x block of $\Lambda$ has diagonal entries $\gamma$ and off-diagonal entries $-\gamma\beta$. Multiplying out gives $E'_y=\gamma(E_y-vB_z)$, $E'_z=\gamma(E_z+vB_y)$, $B'_y=\gamma(B_y+vE_z/c^2)$ and $B'_z=\gamma(B_z-vE_y/c^2)$. The parallel components are unchanged. Reversing the relative velocity gives the inverse transformation.

## 4. Two invariant tests

Write $\mathbf b=c\mathbf B$ in electric-field units. The quantities $I=|\mathbf E|^2-|\mathbf b|^2$ and $J=\mathbf E\cdot\mathbf b$ agree under proper Lorentz transformations. For an x boost, square and subtract the transformed transverse components. All cross terms cancel, leaving $\gamma^2(1-\beta^2)=1$ multiplying the original difference. Expanding the dot product gives the same factor. Equivalently they come from contractions of $F$ with itself and its dual, up to conventional factors. The dot product is a pseudoscalar under parity.

## 5. Classify crossed fields

If $J=0$ and $I>0$, choose a frame moving along $\mathbf E\times\mathbf B$ with $\mathbf v=c^2\mathbf E\times\mathbf B/E^2$ when the fields are perpendicular. Its magnetic field vanishes and its speed is below $c$. For $I<0$, $\mathbf v=\mathbf E\times\mathbf B/B^2$ removes the electric field. If $J\ne0$, neither field can vanish in any inertial frame. If both invariants vanish for a nonzero field, equal-magnitude perpendicular fields persist under a finite boost.

## 6. Write Maxwell covariantly

With $J^\mu=(c\rho,\mathbf J)$ the sourced equations are $\partial_\mu F^{\mu\nu}=\mu_0J^\nu$. For $\nu=0$ the spatial divergence is $\nabla\cdot\mathbf E/c$, recovering Gauss’s law. The spatial equations give Ampère–Maxwell. The identity $\partial_\lambda F_{\mu\nu}+\partial_\mu F_{\nu\lambda}+\partial_\nu F_{\lambda\mu}=0$ follows from commuting second derivatives of the potentials. It yields zero magnetic divergence and Faraday induction. Taking $\partial_\nu$ of the sourced equation gives $\partial_\nu J^\nu=0$ because the symmetric derivatives contract an antisymmetric tensor.

## 7. Four-force

For four-velocity $u^\mu=dx^\mu/d\tau$, a charged particle satisfies $dp^\mu/d\tau=qF^{\mu\nu}u_\nu$. Its spatial components reproduce $d\mathbf p/dt=q(\mathbf E+\mathbf v\times\mathbf B)$, and its time component gives the electric work rate. Contracting the four-force with $u_\mu$ gives zero by antisymmetry. For fixed rest mass this is consistent with the constant Minkowski norm $u_\mu u^\mu=c^2$.

## 8. Action and gauge

With these signs a particle action is $S=-mc^2\int d\tau-q\int A_\mu dx^\mu$. In ordinary time the interaction term is $q\mathbf A\cdot\mathbf v-q\phi$. Vary the path at fixed endpoints and integrate by parts. Derivatives of the potential combine into its antisymmetric derivative, giving the Lorentz four-force. The gauge change $\mathbf A\mapsto\mathbf A+\nabla\chi$, $\phi\mapsto\phi-\partial_t\chi$ adds $q\,d\chi/dt$ to the ordinary Lagrangian, so the action changes only by $q[\chi_f-\chi_i]$.

## 9. Reconstruct the boost

The script builds both antisymmetric matrices and the boost explicitly, then independently extracts electric and magnetic components and checks both invariants. With $E_y=1,cB_z=0.5$ and other components zero, $\beta=0.5$ gives $E'_y=0.866025$ and $B'=0$ in scaled units. For $E_y=cB_z=1$ the same boost instead gives $E'_y=cB'_z=0.577350$. The explorer uses the component formulas, so these examples test two representations of the same transformation.

## 12. Connections

<Ref to="physics/em/gauge-invariance">Potentials and gauge invariance</Ref> introduces the gauge transformation in components. <Ref to="physics/relativity/four-vectors">Four-vectors</Ref> develops the metric, boosts and proper time.

## Further reading

Feynman assembles electric and magnetic fields into a relativistic tensor and writes Maxwell’s equations with spacetime indices. [Electrodynamics in relativistic notation](https://www.feynmanlectures.caltech.edu/II_25.html)
