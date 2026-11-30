# Magnetic materials

## 1. Magnetic moments

A small current loop has dipole moment $\mathbf m=IA\hat n$ and potential energy $-\mathbf m\cdot\mathbf B$ in a prescribed uniform field. In matter, orbital motion and intrinsic spin contribute to magnetic moments. The magnetization $\mathbf M$ is the net magnetic dipole moment per unit volume. Domain averages can cancel over an entire specimen even when the microscopic moments in each domain are strongly aligned.

## 2. Bound currents

Neighbouring model current loops on a uniform patch circulate in opposite directions along their common edge and cancel there. Summing loops in a continuum gives bound volume current $\mathbf J_b=\nabla\times\mathbf M$ and surface current $\mathbf K_b=\mathbf M\times\hat n$. For a uniformly magnetized cylinder along its axis, bulk bound current vanishes while its curved surface carries azimuthal current. This produces a field like that of a solenoid.

## 3. The auxiliary field

In magnetostatics $\nabla\times\mathbf B=\mu_0(\mathbf J_f+\nabla\times\mathbf M)$ in a smooth bulk region. Define $\mathbf H=\mathbf B/\mu_0-\mathbf M$ to obtain $\nabla\times\mathbf H=\mathbf J_f$. A loop enclosing free current fixes the circulation of $\mathbf H$. Boundary conditions, shape and a material response law are also needed to determine local fields. In a linear isotropic material $\mathbf M=\chi_m\mathbf H$ gives $\mathbf B=\mu_0(1+\chi_m)\mathbf H$.

## 4. Independent thermal moments

Consider a moment of magnitude $m$ allowed to point along or opposite a weak externally specified field. With $\beta=1/(k_BT)$ its partition function is $Z=e^{\beta mB}+e^{-\beta mB}$. The mean signed moment is $\beta^{-1}\partial_B\ln Z=m\tanh(\beta mB)$. For density $n$ and $|\beta mB|\ll1$, $M\simeq nm^2B/(k_BT)$. In a dilute medium where $B\simeq\mu_0H$, susceptibility is proportional to $1/T$, Curie’s law. Other moment spectra change the coefficient.

## 5. Diamagnetic response

Applied field can induce changes in orbital currents whose magnetic moment opposes it. In the weak linear regime this gives a negative susceptibility. Diamagnetism does not require permanent local moments with an orientable two-state population. An actual susceptibility measurement combines orbital, spin and sometimes collective contributions. The sign of the total describes the sample response in the measurement regime.

## 6. Ferromagnetic order

Exchange interactions can favor parallel microscopic moments. Below an ordering temperature, a sufficiently large system can sustain spontaneous magnetization in distinct symmetry-related states. Magnetostatic energy, anisotropy and domain-wall energy influence the domain configuration of a specimen. Walls can move or become pinned by defects. Increasing the field can enlarge favored domains and rotate moments toward saturation. A finite zero-field net magnetization is history- and geometry-dependent.

## 7. A switching model

Give each model region a positive threshold $h_c$. Starting from negative saturation it switches up at $h_c$. Starting from positive saturation it switches down at $-h_c$. Average the signed region moments to obtain a major loop. The increasing and decreasing branches reach opposite magnetizations at zero field, a remanence. The field required to bring a previously saturated sample's net magnetization back to zero is a coercive field. This deterministic threshold model describes history phenomenologically and omits thermal activation, interactions between regions, and detailed wall motion.

## 8. Work in a cycle

For the standard quasistatic magnetic work per volume consider $\oint H\,dB$. With $B=\mu_0(H+M)$ along a fixed axis, the $H\,dH$ term integrates to zero and the loop area is $\mu_0|\oint H\,dM|$. A normalized two-state region jumping from $-1$ to $+1$ at $h_c$ and back at $-h_c$ encloses area $4h_c$. Averaging equally weighted regions therefore gives area four times mean threshold in the normalized plot. Real measured dynamic loops can also include rate-dependent losses.

## 9. Check both limits

The script integrates the area between sampled branches for thresholds evenly spaced from $0.15$ to $0.85$ times a scale. At unit scale it obtains $1.99930$, close to the analytic value of two. It also differences the equilibrium curve near the origin. Halving the scaled temperature from one to $0.5$ doubles the slope from one to two. The explorer's scale control changes the switching thresholds in the domain view and temperature in the equilibrium view.

## 12. Connections

<Ref to="physics/em/magnetic-fields">Magnetic fields</Ref> introduces dipole moments and current circulation. <Ref to="physics/thermal/ising-model">The Ising model</Ref> gives a statistical-mechanical example of collective ordering.

## Further reading

Griffiths discusses magnetization, bound currents and the H field. Feynman explains material response and domain behavior. [Magnetic materials](https://www.feynmanlectures.caltech.edu/II_37.html)
