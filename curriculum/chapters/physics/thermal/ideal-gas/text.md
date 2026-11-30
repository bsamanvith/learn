# Temperature, heat and the ideal gas

## 1. Defining the thermometer

Temperature is a property of thermal equilibrium. In a dilute classical gas it determines the velocity distribution of each molecule’s centre of mass. The relation between temperature and average translational energy follows from that distribution. Heat is energy crossing a system boundary because of a temperature difference. Once inside, the energy is part of the system’s internal energy.

## 2. Momentum flux at a wall

Consider $N$ noninteracting point particles in a rectangular box with elastic walls. A molecule with velocity component $v_x$ gives an impulse $2m|v_x|$ to the right wall each time it arrives, and traverses distance $2L$ in the $x$ direction between successive hits there. Its average force is $mv_x^2/L$. Summation and division by wall area gives $p=(N/V)m\langle v_x^2\rangle$. In isotropic equilibrium $\langle v_x^2\rangle=\langle v^2\rangle/3$. Weak intermolecular collisions can establish this equilibrium while leaving ideal-gas pressure accurate in the dilute limit.

## 3. Equipartition theorem

**Theorem.** A classical quadratic energy term $a x^2/2$, with $x$ free over the real line and independent of the other terms, contributes $k_BT/2$ to the mean energy. **Proof.** The Gaussian integral $Z_x=\int e^{-\beta a x^2/2}dx$ is proportional to $\beta^{-1/2}$. Therefore $-\partial_\beta\log Z_x=1/(2\beta)$. Applying this to the three independent momentum components gives $\langle v^2\rangle=3k_BT/m$. The argument requires classical access to the coordinate’s thermal range.

## 4. The ideal equation of state

Inserting $m\langle v_x^2\rangle=k_BT$ into the momentum flux gives $pV=Nk_BT$. Species mass changes the typical speed as $m^{-1/2}$, so molecules of different mass have the same average translational energy at the same temperature. For a dilute mixture the partial pressures add. At high density excluded volume and intermolecular forces can produce deviations.

## 5. Heat capacities at fixed volume and pressure

For monatomic gas without internal excitations, $U=3Nk_BT/2$ and $C_V=3Nk_B/2$. At constant volume with only pressure–volume work, energy required to warm the sample is $dU$. At fixed pressure the gas also expands. Define $H=U+pV$. For an ideal gas with temperature-dependent internal energy alone, $dH=dU+Nk_B\,dT$, hence $C_P-C_V=Nk_B$. Specify the process and amount of gas when reporting a heat capacity.

## 6. Rotations of a linear molecule

An ideal linear rigid rotor has levels $E_j=k_B\theta_r j(j+1)$ of degeneracy $2j+1$ in this model of a heteronuclear molecule. Thermal weights are proportional to $(2j+1)e^{-E_j/(k_BT)}$. At low temperature only the lowest state is appreciably populated. At high temperature the sum approaches an integral: substituting $u=j(j+1)$ gives $Z_r\simeq T/\theta_r$. Then $U_r\simeq k_BT$ per molecule, the value for two quadratic rotational degrees of freedom. Nuclear spin statistics can change level weights for identical nuclei.

## 7. One vibrational mode

Model the bond stretch as a quantum harmonic oscillator with spacing $k_B\theta_v$. Its excitation energy above the ground state is $k_B\theta_v/(e^x-1)$ with $x=\theta_v/T$, obtained by summing the geometric occupation probabilities. Differentiating gives $C_{V,v}/k_B=x^2e^{-x}/(1-e^{-x})^2$. For $x\gg1$ excitations are suppressed; for $x\ll1$ the result tends to one. A classical vibration has both a kinetic and an elastic quadratic term. Its zero-point energy has zero temperature derivative.

## 8. A model calorimetry run

The model takes a rotational temperature of 2 K and a vibrational temperature of 3000 K. At 30 K its heat capacity in units of $Nk_B$ is 2.50010. At 300 K it is 2.50454, since the vibration contributes only 0.00454 in those units. At 3000 K the vibration contributes 0.92067 and the total is 3.42067. These values refer to independent idealised molecules in equilibrium. A real substance also has phase boundaries and finite bond strength.

## 9. Numerical checks

The NumPy calculation sums the rotor partition function and uses $C_V=\mathrm{Var}(E)/(k_BT^2)$ for the rotational part. To derive this relation, differentiate the Boltzmann mean with respect to $\beta$ at fixed levels; the result is $-\mathrm{Var}(E)$. The script separately samples isotropic Gaussian velocities in units where $k_BT/m=1$. Its wall-normal mean square is 0.9959, versus 0.9974 for the three-component average. Increasing sample size suppresses this sampling difference. Neither pressure measurement alone resolves internal molecular excitations.

## 12. Connections

<Ref to="physics/mechanics/energy-and-momentum">Energy and momentum</Ref> supplies both the impulse transferred at a wall and the kinetic terms averaged in equipartition. The link between pressure and heat capacity then depends on which parts of a molecule can store energy.

## Further reading

Schroeder, *An Introduction to Thermal Physics*, §§1.2–1.6 and 6.3, develops ideal-gas kinetic theory, heat capacity and equipartition.
