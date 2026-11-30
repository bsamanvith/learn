# Kinetic theory and the Boltzmann equation

## 1. A distribution instead of particle tracks

Take $f(\mathbf x,\mathbf v,t)d^3x\,d^3v$ as the expected particle count in a phase-space element. Integrating over velocities gives number density. Velocity, momentum flux and energy flux follow from velocity moments. A one-particle density does not encode all correlations between particles about to collide.

## 2. Streaming and acceleration

Without collisions the density is constant along trajectories under a velocity-independent external force. The chain rule gives $\partial_t f+\mathbf v\cdot\nabla_x f+(\mathbf F/m)\cdot\nabla_v f=0$. Short-range binary collisions supply a source $C[f]$ on the right. This description is appropriate for a dilute gas with collisions brief on the scale of transport times.

## 3. Gain and loss in an elastic pair

For incoming velocities $v,v_1$ and elastic counterparts $v',v_1'$, a schematic collision operator integrates $B(f'f'_1-ff_1)$ over partner velocities and scattering angles. The nonnegative kernel $B$ includes relative speed and differential cross section. Microscopic reversibility supplies the same kernel and measure under interchange of the pre- and post-collision states. The product closure for incoming pairs is the molecular-chaos assumption. Collision invariants $\psi$ obey $\psi(v)+\psi(v_1)=\psi(v')+\psi(v'_1)$, giving $\int \psi C[f]\,dv=0$ by pair relabelling. Number, momentum and kinetic energy are examples.

## 4. A solvable velocity model

Take four equal-speed directions and one collision channel $E+W\leftrightarrow N+S$. At zero mean velocity write $f_E=f_W=a$, $f_N=f_S=b$, so $2a+2b=1$. With unit rate constants, $\dot a=b^2-a^2=1/4-a$. Thus $a(t)=1/4+[a(0)-1/4]e^{-t}$. The interactive uses this exact solution. At $a=b$ there is no net directional transfer; forward and reverse events still have equal positive rates. This restricted model only illustrates angular redistribution on one energy shell.

## 5. The H theorem

**Theorem.** For homogeneous dilute-gas Boltzmann dynamics with positive $f$, microreversible elastic collisions and convergent integrals, $H=\int f\log f\,dv$ cannot increase. Take a fixed reference density inside the logarithm if units are needed. Conservation of number removes the constant part of the derivative. Symmetrise $\int C[f]\log f\,dv$ over incoming labels and over reversal of each collision. With $A=ff_1$, $B'=f'f'_1$, the result is $-\frac14\int B(A-B')\log(A/B')\,dv\,dv_1\,d\Omega\le0$. The sign follows from monotonicity of the logarithm. For an inhomogeneous gas integrate over position as well and account for entropy flux through the boundaries.

## 6. Equality and equilibrium

Equality requires $ff_1=f'f'_1$ on allowed collisions almost everywhere. Thus $\log f$ is a collision invariant. For a regular three-dimensional gas with sufficiently rich elastic scattering, the invariant functions are linear combinations of $1$, the velocity components and $|v|^2$. Normalisability gives a negative quadratic coefficient; completing the square yields a Maxwellian centred at the mean flow velocity. For the four-direction model equality only enforces $f_Ef_W=f_Nf_S$. Conservation constraints and the set of permitted velocities matter to the equilibrium conclusion.

## 7. From free paths to diffusion

Consider independent isotropic flights at constant speed $v$, with exponential lengths of mean $\ell$. After $n$ complete flights, cross terms average to zero and $E[r^2]=nE[L^2]=2n\ell^2$. Mean elapsed time is $n\ell/v$. In $d$ dimensions matching the long-time growth $2dDt$ gives $D=v\ell/d$ in this model. It identifies the roles of speed and path length. The prefactor for interacting gases depends on collision kinematics and on which quantity is transported.

## 8. Momentum and energy transport

Across a slow flow gradient, molecules carry typical tangential momentum from a distance of order $\ell$ on each side. The imbalance in momentum flux gives dynamic viscosity of order $\rho v_{\rm th}\ell$. Across a temperature gradient the analogous thermal conductivity is of order $c_{\rm vol}v_{\rm th}\ell$, with heat capacity per volume $c_{\rm vol}$. In a dilute hard-sphere gas $\ell$ decreases inversely with number density at fixed cross section. Increasing density can therefore leave viscosity roughly unchanged at fixed temperature. These estimates require gradients varying slowly on the scale of a free path.

## 9. Reproduce the relaxation

The Python experiment advances the four rate equations with Runge–Kutta and compares each step group with the exact exponential. From an initial horizontal fraction of 0.90000 it gives 0.64715 at unit time and 0.50270 at time 5, with constant mass. Independently, seeded exponential flight lengths in two dimensions give a diffusivity estimate 0.49644 in units with mean free path and speed equal to one, near the exact 0.5. Vary the sample size and timestep separately to distinguish sampling variability from integration error.

## 12. Connections

<Ref to="physics/thermal/ideal-gas">Ideal gas theory</Ref> relates the velocity distribution to pressure and temperature. <Ref to="physics/thermal/entropy-and-arrow-of-time">Entropy and the arrow of time</Ref> asks which information is lost when the dynamics keeps only one-particle probabilities.

## Further reading

David Tong derives the collision integral, H theorem and transport coefficients in his [Lectures on Kinetic Theory](https://www.damtp.cam.ac.uk/user/tong/kintheory/).
