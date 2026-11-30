# Dielectrics and polarisation

## 1. A dipole density

Coarse-grain a neutral insulating material over volumes large compared with a molecule and small compared with the field variation. Its electric dipole moment per volume is $\mathbf P$, measured in coulombs per square metre. Polarization can come from small changes in charge distributions or partial alignment of permanent dipoles. The continuum description does not require actual molecular-scale sheets of charge at every internal surface drawn in a calculation.

## 2. Bound charge from the potential

The potential of a dipole density is proportional to $\int_V \mathbf P(\mathbf r')\cdot\nabla'[1/|\mathbf r-\mathbf r'|]\,dV'$. Apply the product rule and divergence theorem. A volume term has source $\rho_b=-\nabla\cdot\mathbf P$, and a surface term has source $\sigma_b=\mathbf P\cdot\hat{\mathbf n}$ on an interface to vacuum. For two polarized media include both facing surfaces. For a bounded polarized body the two contributions integrate to zero in total, as follows by applying the divergence theorem once more.

## 3. Displacement and its source

Gauss’s law for total charge is $\epsilon_0\nabla\cdot\mathbf E=\rho_f+\rho_b$. Substitute the volume bound charge and define $\mathbf D=\epsilon_0\mathbf E+\mathbf P$ to obtain $\nabla\cdot\mathbf D=\rho_f$. Integrating through a thin pillbox with normal pointing from medium one to two gives $\hat{\mathbf n}\cdot(\mathbf D_2-\mathbf D_1)=\sigma_f$. The electrostatic circulation law gives continuity of tangential $\mathbf E$ across the same boundary. A divergence equation alone does not determine an arbitrary vector field.

## 4. A constitutive relation

In a local, homogeneous, isotropic linear dielectric, $\mathbf P=\epsilon_0\chi_e\mathbf E$ and $\mathbf D=\epsilon\mathbf E$ with $\epsilon=\epsilon_0(1+\chi_e)$. The dimensionless relative permittivity is $\kappa=\epsilon/\epsilon_0$. An anisotropic material may require a tensor. Frequency dependence, loss, spontaneous polarization and nonlinear response require additional constitutive information. The explorer assumes a lossless static response with $\kappa\ge1$.

## 5. Plane capacitor with a gap

Take parallel plates of area $A$, spacing $d$, and ignore edge fields. A uniform layer of thickness $fd$ adjoins the positive plate. The rest is vacuum. There is no free charge at the internal interface, so $D=Q/A$ throughout the gap by planar symmetry. The fields are $D/(\kappa\epsilon_0)$ in the material and $D/\epsilon_0$ in vacuum. The potential decreases continuously across both regions, with a steeper slope in vacuum.

## 6. Effective capacitance

Integrating the field gives $V=(Dd/\epsilon_0)[f/\kappa+(1-f)]$. Hence $C/C_0=[f/\kappa+1-f]^{-1}$ with $C_0=\epsilon_0 A/d$. The inverse capacitances of the two layers add because they share free charge flux and their voltage drops add. For a plane geometry tiled side by side across plate area with both materials spanning the whole spacing, a different parallel-capacitance construction applies.

## 7. Which quantity is held fixed?

Use initial vacuum reference values $Q_0=C_0V_0$, $D_0=Q_0/A$, $E_0=V_0/d$. For $f=0.5$ and $\kappa=4$, $C/C_0=1.6$. Under fixed $Q=Q_0$ the voltage is $0.625 V_0$, while the fields are $0.25 E_0$ and $E_0$. Under fixed $V=V_0$ the source supplies more charge, giving $D=1.6 D_0$ and fields $0.4 E_0$ and $1.6 E_0$. The presence of a dielectric therefore does not imply that the field falls everywhere in every experimental arrangement.

## 8. Surface charge and energy

The uniform interior polarization is $P=D(1-1/\kappa)$. For field to the right its left face carries $-P$ and right face $+P$. At the right face $\epsilon_0(E_{\rm vac}-E_{\rm mat})=P$ as required by total surface charge. For a reversible linear response the stored energy density is $\int_0^{\mathbf D}\mathbf E\cdot d\mathbf D'=\mathbf E\cdot\mathbf D/2$, integrated along the charging path. The capacitor stores $QV/2$. With a voltage source attached, an energy balance for material motion must also include the source work.

## 9. Reproduce the profiles

The script divides the spacing into constant-permittivity cells and sums their voltage drops using a common displacement. In units of $Q_0V_0$, the stored energies of the preceding fixed-charge and fixed-voltage examples are $0.3125$ and $0.8$. Summing the cell energy densities agrees with $QV/2$. In both cases free charge density inside the gap vanishes. Bound charge at the material faces accounts for the field discontinuities.

## 12. Connections

<Ref to="physics/em/potential-and-capacitance">Potential and capacitance</Ref> introduces the terminal relation and the integral of field along the gap.

## Further reading

Purcell and Morin develop matter polarization and capacitance. Feynman derives the relation between induced charge and a material’s polar response. [Dielectrics](https://www.feynmanlectures.caltech.edu/II_10.html)
