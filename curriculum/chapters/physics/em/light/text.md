# Light as an electromagnetic wave

## 1. A wave from the curl laws

In source-free vacuum take the curl of $\nabla\times\mathbf E=-\partial_t\mathbf B$. Substitute $\nabla\times\mathbf B=\mu_0\epsilon_0\partial_t\mathbf E$ and $\nabla\cdot\mathbf E=0$. The curl-of-curl identity gives $\nabla^2\mathbf E=\mu_0\epsilon_0\partial_t^2\mathbf E$. The magnetic field satisfies the same wave equation. The remaining divergence and curl conditions constrain the amplitudes, so an arbitrary pair of componentwise wave-equation solutions need not solve Maxwell’s equations.

## 2. Light speed and units

A travelling plane wave satisfies $\omega^2=c^2k^2$ with $c=1/\sqrt{\epsilon_0\mu_0}$. Historically the agreement of this electrical propagation speed with optical measurements supported the electromagnetic theory of light. In the modern SI the numerical value of vacuum light speed is fixed at $299\,792\,458$ m/s. The script divides this value by $600$ nm and obtains $499.654097$ THz. A vacuum wavelength and frequency specify the same period and phase scale.

## 3. Transverse components

For propagation along $+z$ take a normalized complex electric amplitude $\mathbf e=(\cos\alpha,e^{i\delta}\sin\alpha)$ in the $x,y$ basis. At a fixed position the physical components are proportional to $\cos\alpha\cos\omega t$ and $\sin\alpha\cos(\omega t-\delta)$. The magnetic field follows by rotation and division by $c$. Multiplying both complex components by a common phase shifts the time origin and preserves polarization.

## 4. The ellipse

For nonzero component amplitudes put $X=E_x/(E_0\cos\alpha)$ and $Y=E_y/(E_0\sin\alpha)$. Eliminate time to obtain $X^2+Y^2-2XY\cos\delta=\sin^2\delta$. A relative phase of zero or $\pi$ collapses the curve to a line. With equal amplitudes and relative phase $\pm\pi/2$ the tip follows a circle. Reversing that relative phase reverses the sense of traversal. A static trace shows the same geometric locus for opposite senses.

## 5. A linear analyser

An ideal transmitting axis $\hat n=(\cos\theta,\sin\theta)$ projects the electric amplitude onto $\hat n$. Because intensity is proportional to squared complex amplitude, $I_{\rm out}/I_{\rm in}=|\cos\theta\cos\alpha+\sin\theta\,e^{i\delta}\sin\alpha|^2$. For linearly polarized input at angle $\alpha$ with $\delta=0$, this is $\cos^2(\theta-\alpha)$, Malus’s law. An analyser tilted $30^\circ$ relative to a linearly polarized input passes $0.75$ of the incident intensity.

## 6. Phase information

For circular polarization the two terms of the projection are in quadrature with equal component amplitudes. The resulting intensity fraction is $(\cos^2\theta+\sin^2\theta)/2=1/2$. An equal incoherent mixture of orthogonal linear polarization states gives the same linear-analyser mean. A quarter-wave plate can convert circular input to a definite linear polarization, allowing a subsequent analyser to distinguish it from an unpolarized mixture. The Jones vector above describes a fully polarized monochromatic state.

## 7. One spectrum, many interactions

In vacuum different frequencies obey the same linear dispersion relation. Radio and microwaves have long wavelengths relative to visible light. Infrared, visible, ultraviolet, X-rays and gamma rays extend across progressively shorter characteristic wavelengths, with conventional boundaries and some overlapping source-based names. Frequency matters in matter. Molecular resonances and electronic transitions, for example, change attenuation and refractive response. A classical polarization wave is useful when describing coherent propagation, while individual counts by a detector can call for a quantum treatment.

## 8. Frame changes

If one assumed ordinary Galilean addition, an observer chasing a light pulse at speed $v$ would assign it speed $c-v$. Lorentz transformations instead give $u'=(u-v)/(1-uv/c^2)$ for collinear velocities. Setting $u=c$ gives $u'=c$ for any inertial observer with $|v|<c$. Their measured frequencies, wavelengths and field components can differ. Describing vacuum light as a wave therefore requires no material rest frame for an ether.

## 9. Numerical polarimetry

The NumPy script samples real electric fields through an entire cycle, projects each sample onto a selected axis, and divides the mean projected square by mean total squared field. It independently evaluates the complex projection formula. For $\alpha=30^\circ,\delta=60^\circ,\theta=20^\circ$ both methods yield $0.830679$. The explorer uses the same axis convention and shows the field-tip curve directly. The geometric projection changes with analyser angle while phase difference determines the underlying polarization state.

## 12. Connections

<Ref to="physics/em/maxwell">Maxwell’s equations</Ref> gives the curl constraints and vacuum propagation law. <Ref to="physics/waves/waves-on-a-string">Waves on a string</Ref> introduces phase, superposition and wavelength.

## Further reading

Griffiths and Hecht develop electromagnetic plane waves and polarization. Feynman treats projection of polarized fields, and the BIPM specifies the modern SI units. [Polarization](https://www.feynmanlectures.caltech.edu/I_33.html) · [SI base units](https://www.bipm.org/en/measurement-units/si-base-units)
