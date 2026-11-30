# Waveguides and cavities

## 1. Boundary conditions select a transverse scale

Consider a straight, uniform, perfectly conducting hollow guide with rectangular sides $a>b$ and vacuum interior. At a perfect conductor the tangential electric field vanishes. In a source-free guide write a time-harmonic field component as $\psi(x,y)e^{i(\beta z-\omega t)}$. The wave equation gives the transverse eigenproblem $\nabla_\perp^2\psi=-k_c^2\psi$ with $k_c^2=\omega^2/c^2-\beta^2$. Walls select allowed $k_c$ even though the guide is translation invariant along $z$.

## 2. TE and TM modes

A transverse magnetic mode has $H_z=0$ and nonzero $E_z$, which vanishes on the side walls. Separation therefore gives $E_z\propto\sin(m\pi x/a)\sin(n\pi y/b)$ with $m,n\ge1$. For a transverse electric mode $E_z=0$ and $H_z$ has zero normal derivative at the side walls, giving cosines with $m,n\ge0$ and at least one positive index. A hollow single-conductor guide has no nontrivial TEM mode. A transverse electrostatic potential for a TEM mode would have a constant potential on its single connected conductor and hence zero transverse field by uniqueness.

## 3. Cutoff and axial motion

For either family $k_c=\pi\sqrt{(m/a)^2+(n/b)^2}$ and $\omega_c=ck_c$. Above cutoff a real $\beta=\sqrt{\omega^2/c^2-k_c^2}$ gives a travelling phase along the guide. Below it $\beta=i\alpha$ with $\alpha=\sqrt{k_c^2-\omega^2/c^2}$. The branch bounded far along a semi-infinite guide is proportional to $e^{-\alpha z}$. A finite below-cutoff section between other guides can transmit by coupling across a short evanescent region.

## 4. Phase and group speeds

Differentiate $\omega^2=c^2(\beta^2+k_c^2)$ for a fixed mode. Its axial group speed is $v_g=c^2\beta/\omega$, whereas $v_p=\omega/\beta$. Hence $v_pv_g=c^2$. A narrowband pulse on one mode has its envelope move approximately at $v_g$ in the ideal guide. As cutoff is approached from above, $\beta$ and $v_g$ tend to zero while $v_p$ increases without bound. The field remains causal.

## 5. A closed cavity

Add conducting end walls a distance $L$ apart. Allowed longitudinal standing-wave numbers are integer multiples of $\pi/L$ with allowed indices determined by the vector boundary conditions. The rectangular cavity frequencies take the form $\omega=c\pi\sqrt{(m/a)^2+(n/b)^2+(p/L)^2}$ for the admissible field families. A TE mode with longitudinal magnetic component vanishing normally at the end plates needs variation along the guide. A TM mode can in suitable geometry have zero longitudinal index. Arbitrarily choosing all three indices zero does not produce an electromagnetic resonance.

## 6. Energy lifetime and line width

Define $Q=\omega_0 U/P_{\rm loss}$ for energy $U$ and mean power loss. A freely decaying weakly damped single mode then has $U(t)=U_0e^{-\omega_0t/Q}$ if $Q$ is approximately constant. Its field amplitude decays at half the energy-decay rate. Fourier transforming the decaying field gives a Lorentzian power line with full angular-frequency width $\Delta\omega=\omega_0/Q$ in the narrow-resonance approximation. Coupling energy out through an aperture contributes to the loaded loss.

## 7. A dielectric fibre

A core of refractive index $n_1$ surrounded by cladding with $n_2<n_1$ has guided modes satisfying $n_2\omega/c<\beta<n_1\omega/c$ in a lossless step-index model. The field is oscillatory in the core and evanescent in the cladding. In the ray limit a sufficiently oblique internal ray meets the interface beyond the critical angle from its normal, $\sin\theta_c=n_2/n_1$. The lowest guided fibre mode does not share the nonzero cutoff of a hollow rectangular guide in the ideal step-index model.

## 8. Pulse bandwidth

Different guided modes can have different group delays, producing intermodal dispersion. Within a single mode, variation of $d\beta/d\omega$ spreads a pulse with finite spectral width. Both material refractive-index dispersion and waveguide geometry can contribute. A single-mode fibre eliminates the first mechanism in its operating band while retaining possible chromatic dispersion. A cavity used for microwave heating can also support spatially nonuniform fields, because its boundaries and contents set its modes.

## 9. Reproduce the cutoff transition

The script uses $b/a=0.6$ and frequency units of $f_{10}=c/(2a)$. For TE₁₀ at $f/f_{10}=0.8$ the decaying solution has $\alpha a=1.884956$. At frequency ratio $1.25$ it has $\beta a=2.356194$, $v_g/c=0.6$ and $v_p/c=1.666667$. The model also checks a TM transverse eigenvalue by differencing its two-dimensional shape. Its cavity example with $\omega_0=1000$ rad/s and $Q=200$ has energy lifetime $0.2$ s and angular line width $5$ rad/s.

## 12. Connections

<Ref to="physics/em/em-waves">Electromagnetic waves and energy</Ref> gives the source-free wave equation, transverse vacuum fields and energy transport.

## Further reading

Feynman treats guided waves and the boundary conditions selecting cavity modes. [Waveguides](https://www.feynmanlectures.caltech.edu/II_24.html) · [Cavity resonators](https://www.feynmanlectures.caltech.edu/II_23.html)
