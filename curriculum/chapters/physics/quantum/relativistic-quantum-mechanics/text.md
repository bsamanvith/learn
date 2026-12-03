# Relativistic quantum mechanics

## 1. From an invariant to a wave equation

Use metric signature $(+,-,-,-)$. A massive free particle satisfies $E^2=p^2c^2+m^2c^4$. With $E\mapsto i\hbar\partial_t$ and $\mathbf p\mapsto-i\hbar\nabla$, this yields $(c^{-2}\partial_t^2-\nabla^2+m^2c^2/\hbar^2)\phi=0$. Plane waves obey $\omega=\pm\sqrt{c^2k^2+m^2c^4/\hbar^2}$. The relativistic invariant gives both branches without specifying a spin representation.

## 2. A conserved scalar current

Multiply the scalar equation by $\phi^*$, subtract its complex conjugate times $\phi$ and use the product rule. This gives $\partial_\mu j^\mu=0$ for $j^\mu$ proportional to $i(\phi^*\partial^\mu\phi-\phi\partial^\mu\phi^*)$. Its temporal component changes sign with the frequency of a plane wave. It cannot in general be interpreted as a positive local one-particle probability density. For a quantized complex scalar field the current instead describes a conserved charge.

## 3. Factor the Hamiltonian

Seek $H=c\sum_i\alpha_i p_i+\beta mc^2$ with constant Hermitian matrices. On squaring, the required dispersion identity for every momentum forces $\{\alpha_i,\alpha_j\}=2\delta_{ij}I$, $\{\alpha_i,\beta\}=0$ and $\beta^2=I$. A four-component spinor supports the ordinary massive Dirac representation in three spatial dimensions. These relations are stronger than a formal scalar square root and yield a local first-order differential equation.

## 4. A calculable block

For collinear motion in a fixed spin sector a basis can be chosen so $H/(mc^2)=uX+Z$, where $u=p/(mc)$. Since $XZ+ZX=0$, its eigenvalues are $\pm\sqrt{1+u^2}$. For the positive branch the two-component Bloch direction is $(u,0,1)/\sqrt{1+u^2}$, yielding lower-component weight $(1-1/\sqrt{1+u^2})/2$ in this basis. These two components mix large and small components within a spin sector; the full four-component equation has both spin sectors.

## 5. Current and speed

For the free Dirac equation its adjoint and the product rule give $\partial_t(\psi^\dagger\psi)+\nabla\cdot(c\psi^\dagger\boldsymbol\alpha\psi)=0$. The density is positive. In the collinear positive-energy eigenvector $\langle c\alpha_x\rangle=c u/\sqrt{1+u^2}$ for an axis represented by $X$. This matches $dE/dp=c^2p/E$ and lies below $c$ for finite momentum of a massive particle. At $u=1$ the model gives $E/(mc^2)=1.41421$, $v/c=0.70711$ and lower-component probability $0.14645$.

## 6. A slow particle and its spin

On the positive branch $E=mc^2+p^2/(2m)-p^4/(8m^3c^2)+\cdots$. Coupling a charged Dirac field minimally to an electromagnetic potential and taking the nonrelativistic limit yields the Pauli Hamiltonian. Algebraically $(\boldsymbol\sigma\cdot\boldsymbol\pi)^2=\boldsymbol\pi^2-q\hbar\boldsymbol\sigma\cdot\mathbf B$ for kinetic momentum $\boldsymbol\pi=\mathbf p-q\mathbf A$. The magnetic term $-q\hbar\boldsymbol\sigma\cdot\mathbf B/(2m)$ corresponds to spin gyromagnetic factor two at this order. Interactions in quantum electrodynamics correct this value.

## 7. How rotations act

Pauli matrices generate a spin-half rotation $U(\theta)=\exp[-i\theta\hat n\cdot\boldsymbol\sigma/2]$. Under spatial rotations the Dirac spinor contains two spin-half doublets in the usual basis, and total angular momentum combines spin and orbital parts. One full rotation gives a spinor sign change. A common phase disappears from single-path probabilities, but a relative sign between paths can matter. Relativistic theories also admit scalar, vector and higher-spin fields.

## 8. Antimatter and its evidence

Historically Dirac explored a filled sea of negative-energy electron states and identified a hole with a positively charged excitation. Anderson's cosmic-ray cloud-chamber observations in 1932 provided evidence for a light positively charged particle. Modern field quantization expands a charged field into particle-annihilation and antiparticle-creation terms. Their excitations above the vacuum have positive energies. The literal sea picture does not furnish a general account for bosonic antiparticles.

## 9. Where a fixed-particle description ends

For prescribed external potentials and suitable energies a one-particle Dirac equation can describe positive-energy wave packets and precision atomic structure. When processes create or annihilate pairs, amplitudes span sectors of different particle number. Quantum field theory supplies those sectors and operators connecting them. The explorer checks a free, fixed-momentum dispersion and current. It has no pair-production dynamics.

## 12. Connections

<Ref to="physics/quantum/spin-and-qubits">Spin and qubits</Ref> supplies the Pauli algebra used in the two-component block. <Ref to="physics/relativity/four-vectors">Four-vectors</Ref> explains the invariant energy–momentum relation and current conservation.

## Further reading

Dirac developed the first-order relativistic electron equation. Anderson’s Nobel lecture recounts the cosmic-ray evidence for positive electrons. [Dirac’s paper](https://doi.org/10.1098/rspa.1928.0023) · [Anderson’s lecture](https://www.nobelprize.org/uploads/2018/06/anderson-lecture.pdf)
