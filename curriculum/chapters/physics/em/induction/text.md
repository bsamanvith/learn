# Induction and Faraday’s law

## 1. Choose a sign

For an oriented contour $C$ choose its spanning surface normal by the right-hand rule. Magnetic flux is $\Phi=\int_S\mathbf B\cdot d\mathbf A$. The emf $\mathcal E$ is work per unit charge along the oriented circuit. For a fixed loop it is $\oint_C\mathbf E\cdot d\mathbf l$. The Maxwell–Faraday law and Stokes’s theorem give $\mathcal E=-d\Phi/dt$. Flipping the chosen orientation reverses both signed quantities.

## 2. Moving circuits

For a material loop moving with local velocity $\mathbf u$, the magnetic force on a carrier contributes the motional term. For a smoothly moving thin circuit the emf is $\oint_C(\mathbf E+\mathbf u\times\mathbf B)\cdot d\mathbf l=-d\Phi/dt$. To see the boundary term, sweep each line element through $\mathbf u\,dt$. Its oriented swept ribbon changes the flux by the negative of the line integral of $\mathbf u\times\mathbf B$ times $dt$. Combine this with the explicit time derivative of the magnetic field. This distinguishes rotating a loop in a steady field from keeping it fixed in a changing field.

## 3. Lenz’s sign

Choose the positive current to create positive self-flux. An increasing positive applied flux drives a negative emf. In a passive resistive loop the resulting current makes a magnetic response opposing the change. If the applied flux is instead decreasing, the sign reverses. The induced response need not cancel the applied field, and circuit impedance controls the actual current.

## 4. A rotating generator

A coil of $N$ equal turns with area $A$ and unit normal at angle $\theta$ to uniform $\mathbf B$ has linkage $\lambda=NBA\cos\theta$. For angular velocity $\omega$, differentiation gives $\mathcal E=NBA\omega\sin\theta$. Its extrema occur when flux crosses zero. The explorer and script use $20$ turns, $0.05$ T and $0.002$ square metres. At two revolutions per second the linkage peak is $2$ mWb turn and the emf peak is $25.132741$ mV. These are illustrative small-signal model parameters.

## 5. Converting mechanical power

Connect the ideal generator to a resistor $R$ and neglect self-inductance. The electric power is $\mathcal E^2/R$. Its period mean is $\mathcal E_{\rm peak}^2/(2R)$, which the script obtains as $31.582734$ microwatts for $10$ ohms at the preceding speed. The current in the magnetic field exerts a torque opposing the imposed rotation. An external drive must supply the mechanical power in a steady lossless generator/load balance.

## 6. Self-inductance

In a fixed geometry with a linear magnetic medium define $\lambda=Li$. The induced emf is $-L\dot i$. In the passive terminal-voltage convention an ideal inductor instead has drop $v=L\dot i$. The signs describe induced emf and externally sustained voltage respectively. Integrated terminal work is $\int vi\,dt=\int_0^i Li'\,di'=Li^2/2$. If geometry or permeability varies, differentiate the full flux linkage before applying a constant-$L$ expression.

## 7. Mutual inductance

For reciprocal linear stationary coils, $\lambda_1=L_1i_1+Mi_2$ and $\lambda_2=Mi_1+L_2i_2$. Winding orientations set the sign of $M$. The energy is $U=(L_1i_1^2+2Mi_1i_2+L_2i_2^2)/2$, found by integrating $\sum i_j\,d\lambda_j$ from zero. Nonnegative energy for all currents implies $M^2\le L_1L_2$. The numerical example with inductance matrix diagonal $0.04,0.02$ H, mutual coefficient $0.01$ H and currents $0.1,0.2$ A has energy $0.8$ mJ.

## 8. Ideal transformer

If the same time-dependent flux threads every turn of each winding, their induced voltages have magnitude ratio $|v_2/v_1|=N_2/N_1$. For an ideal lossless transformer delivering power, primary input and secondary output powers match, giving the inverse current-magnitude ratio. Winding dots and current-reference conventions determine signs. Real transformers have leakage flux, winding resistance, core losses and finite magnetizing inductance. Constant flux gives zero induced voltage.

## 9. Reproduce the derivative

The NumPy script samples a full generator cycle and differentiates linkage with a second-order finite difference. The result agrees with the sinusoidal emf to within $5\times10^{-8}$ V at its sample resolution. In the explorer orientation and signed rotation speed specify the instantaneous flux and its derivative. Selecting a different orientation at zero speed compares static states. Any transition physically executed over time would require using its actual angular velocity.

## 12. Connections

<Ref to="physics/em/magnetic-fields">Magnetic fields</Ref> supplies the flux and force laws for a current loop.

## Further reading

Purcell and Morin relate induction to magnetic energy and circuit response. Feynman distinguishes motional and fixed-loop contributions to induced emf. [The laws of induction](https://www.feynmanlectures.caltech.edu/II_17.html)
