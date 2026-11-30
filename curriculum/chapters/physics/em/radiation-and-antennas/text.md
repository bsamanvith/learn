# Radiation and antennas

## 1. Far from an accelerating charge

For a nonrelativistic point charge in vacuum the radiation term at large $r$ is $\mathbf E_{\rm rad}=q\,\hat n\times(\hat n\times\mathbf a)/(4\pi\epsilon_0 c^2 r)$ evaluated at retarded time. It is perpendicular to $\hat n$ and has magnitude $|q|a\sin\theta/(4\pi\epsilon_0 c^2r)$. The associated magnetic field is $\hat n\times\mathbf E_{\rm rad}/c$. Velocity-dependent near fields fall faster with distance and do not contribute finite far-zone radiated power.

## 2. Integrate the angular pattern

Use outward far-zone energy flux $\epsilon_0cE_{\rm rad}^2$. Multiplication by $r^2 d\Omega$ gives $dP/d\Omega=q^2a^2\sin^2\theta/(16\pi^2\epsilon_0 c^3)$. Integrate over azimuth and put $\mu=\cos\theta$ to find $\int\sin^2\theta\,d\Omega=2\pi\int_{-1}^1(1-\mu^2)d\mu=8\pi/3$. The result $P=q^2a^2/(6\pi\epsilon_0c^3)$ is Larmor’s formula for the nonrelativistic regime. Relativistic beaming requires a different expression.

## 3. A localized neutral source

For a small source region compared with wavelength, radiation from its parts adds coherently at leading electric-dipole order. Replacing $q\mathbf a$ by the second derivative $\ddot{\mathbf p}$ of its total electric dipole moment gives the same transverse projection and angular law. If the electric dipole vanishes by symmetry, magnetic dipole and electric quadrupole terms can become relevant. The dipole approximation also requires observation far from the source compared with its size and, for radiation dominance, its reduced wavelength.

## 4. A sinusoidal dipole

For $\mathbf p=p_0\cos\omega t\,\hat z$, the cycle mean of $\ddot p^2$ is $\omega^4p_0^2/2$. Therefore $\langle P\rangle=\omega^4p_0^2/(12\pi\epsilon_0 c^3)$. This fourth-power claim holds at fixed dipole-moment amplitude. A small time-dependent current distribution in a short idealized transmitting antenna can create such an oscillating moment. Changing frequency can also change the actual current and effective moment of a given physical antenna.

## 5. Polarization and observation

The electric radiation field lies along the local transverse projection of the source axis up to an overall sign. A receiving dipole couples to the electric component along its length, so both the source pattern and receiver orientation can affect a signal. The two-lobed polar trace is a section through a three-dimensional surface of revolution. Each interval of polar angle contributes solid angle $2\pi\sin\theta\,d\theta$, so integrating the radius of a drawing directly against angle would miscount power.

## 6. An induced molecular dipole

For a small isotropic scatterer in a weak optical field let the dipole amplitude be $\mathbf p_0=\alpha(\omega)\mathbf E_0$. If the scatterer is much smaller than the wavelength and $\alpha$ changes little over the band, then at fixed incident irradiance the scattered power scales as $\omega^4$ or $\lambda^{-4}$ in vacuum. Near a material resonance the frequency dependence of polarizability matters. Larger particles can have different angular and spectral responses.

## 7. Average the two polarizations

Let the incident beam travel along $z$. In a scattering plane through $x,z$, a detector at polar angle $\theta$ sees a factor $1-\sin^2\theta=\cos^2\theta$ for a dipole driven along $x$ and one for a dipole driven along $y$. Unpolarized incident light is an incoherent equal-weight mixture of these two polarizations, giving $(1+\cos^2\theta)/2$. At a right angle only the drive perpendicular to the scattering plane contributes, so ideal single scattering there produces linearly polarized light.

## 8. Sky colour

Molecular Rayleigh scattering preferentially sends shorter visible wavelengths out of the direct solar beam and into other directions. Longer optical paths near sunset can leave the direct beam relatively red. Perceived sky colour also depends on the incident spectrum, ozone and aerosols, multiple scattering and human visual response. The wavelength law by itself gives a relative scattering tendency, not a complete model of perceived colour.

## 9. Reproduce the angular average

The script independently integrates both normalized patterns over solid angle with Gauss–Legendre quadrature. Both integrals are $8.37758041$, consistent with $8\pi/3$ despite different angular shapes. For equal incident irradiance and constant polarizability, $450$ nm scatters $4.353147$ times as intensely as $650$ nm at the same nonzero angular factor. The explorer keeps the outline normalized so its shape can be compared across wavelengths. The readout includes the wavelength factor.

## 12. Connections

<Ref to="physics/em/em-waves">Electromagnetic waves and energy</Ref> connects transverse radiation fields to far-zone energy flux. <Ref to="physics/em/gauge-invariance">Potentials and gauge invariance</Ref> supplies retarded potentials for a time-dependent localized source.

## Further reading

Griffiths derives electric-dipole radiation and Larmor power. Feynman discusses light scattering by driven charges. [Radiation damping and light scattering](https://www.feynmanlectures.caltech.edu/I_32.html)
