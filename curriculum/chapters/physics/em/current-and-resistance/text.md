# Current, resistance and Ohm’s law

## 1. A current counts charge

Orient a surface and define $I=\int_A\mathbf J\cdot d\mathbf A$. Positive current counts positive charge crossing along the normal or negative charge crossing opposite it. For uniform carriers of density $n$ and drift speed along the normal $v_d$, a slab of volume $Av_d\,dt$ crosses during $dt$, giving $I=nqAv_d$. For several carrier species sum their signed contributions.

## 2. Conservation along a wire

Charge in a fixed region changes at the negative of its outward flux. The divergence theorem gives $\partial_t\rho_q+\nabla\cdot\mathbf J=0$. In steady state enclose the join between two segments with a surface carrying no lateral current. Then $I_1=I_2$. In the one-dimensional uniform-section approximation $J_2/J_1=A_1/A_2$. Close to a real abrupt junction, transverse current components can invalidate the assumption of uniform density.

## 3. How fast does charge move?

The magnitude of electron drift speed is $I/(neA)$. For the model's $0.1$ A, $1$ square millimetre and $5\times10^{28}$ carriers per cubic metre, this is $0.012483$ mm/s. This is an average directed velocity. An electrical disturbance propagates via electromagnetic fields at a speed determined by the material and circuit geometry, and can reach a remote part long before any one drifting carrier does.

## 4. A constitutive law

A simple relaxation model is $m\dot{\mathbf v}_d=q\mathbf E-m\mathbf v_d/\tau$. At steady state $\mathbf v_d=q\tau\mathbf E/m$. Multiplying by $nq$ gives $\mathbf J=\sigma\mathbf E$ with $\sigma=nq^2\tau/m$. The squared charge yields positive conductivity for either carrier sign. This elementary model provides a linear-response picture. Band structure, scattering and anisotropy affect measured conductivity.

## 5. From field to voltage

Write resistivity $\rho=1/\sigma$ for an isotropic ohmic material. A uniform segment of length $\ell$ and area $A$ has longitudinal field $E=\rho I/A$ and voltage drop $\Delta V=E\ell$. Thus $R=\rho\ell/A$. When area or resistivity varies slowly, $R=\int\rho(x)\,dx/A(x)$ within the one-dimensional approximation. Contact resistance and spreading fields require separate treatment when important.

## 6. Power from work

An electric field exerts force $q\mathbf E$ on each carrier. Multiplying by drift velocity and summing over carriers gives the field work rate per volume $\mathbf J\cdot\mathbf E$. In an ohmic material it equals $\rho J^2\ge0$. Over a uniform segment, integrating gives $P=I\Delta V=I^2R$. Under steady dissipative conditions energy is transferred to the material and surroundings. Predicting a temperature rise also requires heat capacity and heat flow.

## 7. Two segments, one current

In the model both segments have length $0.5$ m and resistivity $10^{-6}$ ohm metres. The left area is $1$ square millimetre. Halving that area on the right gives segment resistances $0.5$ and $1$ ohm. At $0.1$ A the drops are $0.05$ and $0.10$ V, and powers are $0.005$ and $0.010$ W. Potential is continuous across the ideal join, while the slopes on either side differ by a factor of two.

## 8. Specify the drive

For a fixed-current source total dissipated power is $I^2R_{\rm total}$. For a fixed voltage it is $V^2/R_{\rm total}$. The two formulas describe the same physics with different quantities held fixed. In the preceding two-segment example a $0.1$ V source supplies $0.066667$ A. The power ratio between segments stays equal to their resistance ratio. Either drive is an idealized boundary condition for the calculation.

## 9. Test an ohmic model

Record current and voltage across a sample over a range where its temperature and geometry stay approximately fixed. An ohmic sample has a straight line through the origin, with slope $R$ for voltage plotted against current. If temperature changes appreciably during the sweep, the relationship can curve even when the local law is linear at fixed temperature. The companion script checks local field work against total terminal power for both drives.

## 12. Connections

<Ref to="physics/em/potential-and-capacitance">Potential and capacitance</Ref> supplies voltage as energy difference per charge and connects a voltage slope to electric field.

## Further reading

Purcell and Morin derive current and resistance from field quantities. OpenStax develops drift in metals. [Model of conduction in metals](https://openstax.org/books/university-physics-volume-2/pages/9-2-model-of-conduction-in-metals)
