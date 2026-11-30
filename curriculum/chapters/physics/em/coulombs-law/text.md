# Electric charge and Coulomb’s law

## 1. Charge accounting

An isolated system conserves its total electric charge. Moving charge from one object to another changes their individual charges by opposite amounts. For ordinary isolated objects, charge imbalance is an integer multiple of the elementary charge $e$. This statement concerns total charge on such objects. Quarks carry fractional charges in units of $e$ and are confined in ordinary matter.

## 2. Conduction and induction

In a metal mobile electrons rearrange under an applied field. For an isolated neutral metal this redistribution leaves the net charge zero. With a grounded conductor, charge can flow to or from the surroundings. Disconnecting ground while the external source is present can leave a net charge behind. An insulating molecule can also polarize through small relative shifts of positive and negative charge without moving free charge across the object.

## 3. A vector force

Let $\mathbf r=\mathbf r_2-\mathbf r_1$ point from the source to the receiving charge. In vacuum the electrostatic force is $\mathbf F_{2\leftarrow1}=kq_1q_2\mathbf r/r^3$, with $k=1/(4\pi\epsilon_0)$. Its magnitude varies as $1/r^2$. Reversing the displacement and exchanging the two charges reverses the force. This static point-charge model does not include finite-size redistribution, radiation or magnetic forces from motion.

## 4. Build a field

Define $\mathbf E(\mathbf x)=k\sum_j q_j(\mathbf x-\mathbf r_j)/|\mathbf x-\mathbf r_j|^3$ at points away from all sources. A test charge experiences $\mathbf F=q_{\rm test}\mathbf E$ when its influence on the sources is negligible. The sum is vectorial. Halfway between equal like charges the two fields cancel. Between opposite charges the two fields instead point from positive to negative. A zero field at one point has no implication that both source charges are zero.

## 5. Potential as a shortcut

The scalar potential with zero at infinity is $V=k\sum_j q_j/|\mathbf x-\mathbf r_j|$. Since $\nabla(1/r)=-\mathbf r/r^3$ away from the origin, $\mathbf E=-\nabla V$ reproduces the vector sum. On the perpendicular bisector of an opposite-charge pair $V$ vanishes by symmetry. The normal derivative there generally does not vanish, so the field can be nonzero on that equipotential.

## 6. An exact axial calculation

Put $+q$ at $x=d/2$ and $-q$ at $x=-d/2$. For $r>d/2$, the axial field is $kq[(r-d/2)^{-2}-(r+d/2)^{-2}]=2kqdr/(r^2-d^2/4)^2$. Its leading term is $2kqd/r^3$. The script takes $k=q=d=1$. At $r=2$ the exact field is $0.2844444$, which is $1.137778$ times the leading approximation. At $r=16$ this ratio is $1.001956$. The approximation improves as the pair's separation becomes small relative to distance.

## 7. The dipole field at any angle

Write $\mathbf p=q\mathbf d$ from negative to positive charge. Expand each inverse distance to first order in source displacement. The monopole terms cancel and $V\simeq k\,\mathbf p\cdot\hat{\mathbf r}/r^2$. Differentiation gives $\mathbf E\simeq k[3(\mathbf p\cdot\hat{\mathbf r})\hat{\mathbf r}-\mathbf p]/r^3$. On the equator it points opposite to $\mathbf p$ and its magnitude is half the axial value at the same large distance.

## 8. Force couple

In a uniform external field, $\mathbf F_++\mathbf F_-=0$. Taking moments about the midpoint gives $\boldsymbol\tau=(\mathbf d/2)\times q\mathbf E+(-\mathbf d/2)\times(-q\mathbf E)=\mathbf p\times\mathbf E$. This torque is independent of the choice of origin because the resultant force vanishes. An energy $U=-\mathbf p\cdot\mathbf E$ has the same torque and is minimized at alignment. Spatial variation of the external field can produce a net force as well.

## 9. Apply the model

Compute fields by first defining signed source charges and the vector from each source to the observation point. Sum in components and convert to direction or magnitude last. The explorer keeps the probe outside both charges so its axial value remains finite. Its arrows compress the large dynamic range near each source. The companion script compares exact vector sums against the axial formula and checks the torque of an opposite-charge pair in a perpendicular external field.

## 12. Connections

<Ref to="physics/mechanics/kinematics-and-newton">Kinematics and Newton’s laws</Ref> connects the charge force to vector addition and motion.

## Further reading

Purcell and Morin introduce superposition, electrostatic potential and electric dipoles. Feynman develops the field and potential from electrostatic forces. [Electrostatics](https://www.feynmanlectures.caltech.edu/II_04.html)
