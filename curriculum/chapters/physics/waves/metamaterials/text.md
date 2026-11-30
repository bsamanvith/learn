# Plasmonics and metamaterials

## 1. What homogenisation asks

Average fields over a unit cell much smaller than the macroscopic scale of variation. A local linear effective dielectric description seeks $\langle\mathbf D\rangle=\epsilon_0\boldsymbol\epsilon_{\rm eff}\langle\mathbf E\rangle$ for appropriate macroscopic fields. Material symmetry can make this a tensor. Comparing cell size only with the vacuum wavelength can be insufficient near a resonance or for a mode with very short internal wavelength.

## 2. Parallel dielectric response

Consider planar layers A and B occupying fractions $f$ and $1-f$, with positive relative permittivities $\epsilon_A,\epsilon_B$. In the quasistatic parallel-field configuration tangential $E$ is continuous and uniform. Thus $\langle D\rangle/\epsilon_0=[f\epsilon_A+(1-f)\epsilon_B]E$. The effective in-plane permittivity is the arithmetic mean $\epsilon_\parallel$. This derivation chooses a field orientation for which the interface condition fixes the quantity to average.

## 3. Normal dielectric response

With no free surface charge the normal component of $\mathbf D$ is continuous. For uniform normal displacement the fields are $D/(\epsilon_0\epsilon_A)$ and $D/(\epsilon_0\epsilon_B)$. Averaging gives $\epsilon_\perp^{-1}=f/\epsilon_A+(1-f)/\epsilon_B$. The less polarisable layer carries a larger local field and contributes more to the total potential drop per unit thickness. The result is the series-capacitor analogue of the parallel-field calculation.

## 4. Why the effective medium is anisotropic

For positive constituents, multiplying $\epsilon_\parallel$ by $\epsilon_\perp^{-1}$ and collecting terms gives $1+f(1-f)(\epsilon_A-\epsilon_B)^2/(\epsilon_A\epsilon_B)\ge1$. Hence the parallel effective response is at least the normal response, with equality for equal constituent values or a pure material. This simple laminate has positive components in both directions. Artificial magnetism, resonant dispersion and effective negative index require a different physical model.

## 5. Phase direction in a bulk wave

For a homogeneous isotropic local medium a plane wave obeys $k^2=k_0^2\epsilon_r\mu_r$. Maxwell's equations also give $\mathbf H=(\mathbf k\times\mathbf E)/(\omega\mu)$ in a transparent lossless idealisation. The time-averaged Poynting vector therefore points along $\mathbf k/\mu$ for a transverse plane wave. When both relative parameters are negative, phase and energy directions are opposite. In passive lossy media the physical branch is selected by causality, decay and outgoing energy, rather than an unqualified square-root convention.

## 6. Refraction and limits

At a planar interface, phase matching conserves the tangential wave number. For the transmitted negative-index wave choose energy flowing into the second material; its normal phase component then points oppositely. A signed phase index gives the corresponding signed Snell construction. Effective parameters vary with frequency and often have significant loss near resonances. An anisotropic medium can show unusual energy refraction without having one isotropic negative index. A single measured angle cannot distinguish all these mechanisms.

## 7. A surface TM mode

Let two nonmagnetic half-spaces have relative permittivities $\epsilon_d>0$ and $\epsilon_m<0$. Seek a TM field varying along the interface as $e^{i\beta x}$ and decaying away from it with constants $\kappa_j>0$. In each half-space $\kappa_j^2=\beta^2-\epsilon_j k_0^2$. Continuity of tangential magnetic and electric fields gives $\kappa_d/\epsilon_d+\kappa_m/\epsilon_m=0$. Squaring and substituting yields $\beta^2=k_0^2\epsilon_m\epsilon_d/(\epsilon_m+\epsilon_d)$. Check the unsquared boundary condition because squaring can introduce unphysical branches.

## 8. Confinement and observation

In the lossless planar model a bound travelling solution exists for $\epsilon_m<-\epsilon_d$. Its $\beta$ exceeds the propagating dielectric wave number, giving decay into the dielectric rather than a radiating far field. Short surface wavelength does not by itself give unlimited far-field image resolution. Absorption gives complex propagation constants, finite propagation distance and blurred fine structure. Strong localisation also tests the local continuum approximation. These effects matter when interpreting near-field microscopy or sensing measurements.

## 9. Check both models

With $\epsilon_A=8,\epsilon_B=2$ and equal fractions the script obtains $\epsilon_\parallel=5$ and $\epsilon_\perp=3.2$ by averaging local dielectric and inverse dielectric profiles. A separate surface-mode example at $\epsilon_d=1,\epsilon_m=-4$ yields $\beta/k_0=1.154701$ with positive decay constants on both sides and checks the signed TM boundary condition numerically. The first experiment is a static laminate; the second is a single idealised metal–dielectric interface.

## 12. Connections

<Ref to="physics/em/em-waves">Electromagnetic waves in matter</Ref> supplies plane-wave dispersion and the tangential field boundary conditions.

## Further reading

Griffiths, *Introduction to Electrodynamics*, develops boundary conditions and wave propagation in media. Mark Stockman derives the surface-plasmon mode in his [Varenna nanoplasmonics lectures](https://static.sif.it/SIF/resources/public/files/va2010/stockman_0716a.pdf).
