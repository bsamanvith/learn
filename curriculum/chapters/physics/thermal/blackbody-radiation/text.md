# Blackbody radiation

## 1. What escapes from a small hole?

Photons entering a small hole in a large opaque cavity typically encounter the walls many times before they can escape. Absorption and re-emission bring the radiation towards equilibrium with the walls. In thermal equilibrium its spectrum depends only on temperature. The hole samples that radiation if leakage is small enough to leave the cavity near equilibrium.

A spectrometer measures energy within bins. Let $B_\nu\,d\nu$ be radiance in a frequency bin, where radiance measures power per projected area and solid angle. Let $B_\lambda\,d\lambda$ describe a wavelength bin. These are different densities of the same radiation field.

## 2. Counting electromagnetic modes

Temporarily impose periodic boundary conditions in a large cubical volume $V$. Each allowed wavevector occupies volume $(2\pi)^3/V$ in wavevector space. A shell of radius $q$ and width $dq$ has volume $4\pi q^2dq$. The electromagnetic field has two transverse polarisations. Using $q=2\pi\nu/c$ gives a mode count per unit volume

$$
g(\nu)d\nu=\frac{8\pi\nu^2}{c^3}\,d\nu .
$$

This continuum count applies when the cavity is large relative to the wavelengths of interest. The leading bulk result is independent of the choice of walls. Classical equipartition would give each mode thermal energy $k_BT$. Integrating the resulting density proportional to $\nu^2$ would require infinite energy.

## 3. Filling a mode thermally

Set $\beta=1/(k_BT)$. Adding one photon of frequency $\nu$ increases energy by $h\nu$. The cavity walls can exchange photons freely, with zero photon chemical potential in equilibrium. Write $q=e^{-\beta h\nu}$. Normalising a geometric series gives $P(n)=(1-q)q^n$. Differentiating its sum yields $\langle n\rangle=q/(1-q)$.

The energy density per unit frequency is the mode count times the thermal energy per mode,

$$
u_\nu=\frac{8\pi h\nu^3}{c^3}\frac{1}{e^{h\nu/(k_BT)}-1}.
$$

The temperature-independent zero-point term plays no part in the thermal radiation exchanged between surfaces.

## 4. From stored energy to radiance

For an isotropic field, energy per unit volume per solid angle is $u_\nu/(4\pi)$. In time $dt$ rays at angle $\theta$ to the normal cross a surface from a layer of normal thickness $c\,dt\cos\theta$. Comparing with the definition of radiance gives Planck's law

$$
B_\nu=\frac{cu_\nu}{4\pi}=\frac{2h\nu^3}{c^2(e^{h\nu/(k_BT)}-1)}.
$$

At $h\nu\ll k_BT$, expanding the exponential gives the Rayleigh–Jeans result $2k_BT\nu^2/c^2$. At $h\nu\gg k_BT$, thermal occupation is exponentially rare. This restores integrability at the upper limit.

## 5. Two peaks for the same light

Bin energies agree on changing variables. Since $\nu=c/\lambda$,

$$
B_\lambda=B_\nu(c/\lambda)\frac{c}{\lambda^2}
=\frac{2hc^2}{\lambda^5(e^{hc/(\lambda k_BT)}-1)}.
$$

**Displacement law.** The peak of the wavelength density obeys $\lambda_{\max}T=\text{constant}$, while the peak of the frequency density obeys $\nu_{\max}/T=\text{constant}$.

**Proof.** Put $x=h\nu/(k_BT)=hc/(\lambda k_BT)$. At fixed $T$ the two spectra have shapes $x^m/(e^x-1)$ with $m=3$ and $m=5$, respectively. The positive stationary point solves $x=m(1-e^{-x})$. The right side rises from zero with slope $m>1$, is strictly concave and tends to $m$. Thus it crosses $x$ exactly once for $x>0$. The density vanishes at both ends, so this is the maximum. The simulation finds $x=2.821439$ for frequency and $4.965114$ for wavelength. Their unequal values explain why converting one peak coordinate gives the wrong location for the other density’s peak.

## 6. Total emission

The outward hemispheric integral of $\cos\theta\,d\Omega$ is $\pi$. Hence a black surface emits spectral flux $\pi B_\nu$. Substituting $x=h\nu/(k_BT)$ into its frequency integral gives the Stefan–Boltzmann law,

$$
F=\frac{2\pi k_B^4T^4}{h^3c^2}\int_0^\infty\frac{x^3}{e^x-1}\,dx=\sigma T^4 .
$$

To evaluate the constant, expand $1/(e^x-1)=\sum_{n\ge1}e^{-nx}$. Positivity permits termwise integration. Each term integrates to $6/n^4$, so the integral is $6\zeta(4)=\pi^4/15$. Temperature enters only through the fourth power. For a surface exchanging radiation with a black enclosure at $T_e$, the net outward flux is $\sigma(T^4-T_e^4)$.

## 7. A numerical thermometer

At $3000$ K the chapter simulation gives a peak wavelength of $0.9659$ µm and a frequency peak of $176.368$ THz. At $6000$ K those numbers become $0.4830$ µm and $352.736$ THz. Total emitted flux changes from $4.593\times10^6$ to $7.349\times10^7$ W/m². Run the Playground example and compare the orange curve to the grey reference at a fixed coordinate. Its vertical scale stays fixed when the temperature slider moves.

If the emissivity is constant over wavelength, it scales radiance without moving the peak. Wavelength-dependent emissivity or intervening absorption changes the shape. A temperature inferred from colour then depends on the model used to correct the measurement.

## 8. Stars and the microwave sky

A stellar photosphere can yield a continuum close to thermal radiation, with spectral lines carrying separate information about the overlying gas. A star's effective temperature is defined by its bolometric surface flux through $F=\sigma T_{\rm eff}^4$. A temperature inferred by fitting a narrow colour band can differ.

The cosmic microwave background is a more precise blackbody example. COBE's FIRAS team compared the sky against a calibrator and measured residual departures from a thermal curve. Uniform cosmological redshift preserves a Planck occupation because photon frequency and radiation temperature scale together. [FIRAS spectrum and residuals](https://lambda.gsfc.nasa.gov/product/cobe/firas_monopole_spect.html)

## 9. Reproduce the spectrum

The NumPy script in Playground locates each positive stationary point by bisection away from the endpoint root. It integrates the dimensionless Planck spectrum by the trapezoid rule and obtains $6.49393940$, agreeing to the reported precision with $\pi^4/15$. To test truncation separately from discretisation, extend the upper limit while holding the spacing fixed, then halve the spacing at fixed limits. Using the exponential-minus-one function avoids cancellation in the low-frequency tail.

## 12. Connections

The <Ref to="physics/thermal/boltzmann-distribution">Boltzmann distribution</Ref> sets the ratio of probabilities of adjacent photon occupations. The energy spacing belongs to one mode, while the frequency-squared factor counts how many different modes are available.

## Further reading

Daniel Schroeder, *An Introduction to Thermal Physics*, §7.4, derives the photon gas and its radiation. Fixsen and colleagues describe the astronomical comparison in [*The Cosmic Microwave Background Spectrum from the Full COBE FIRAS Data Set*](https://lambda.gsfc.nasa.gov/data/cobe/firas/doc/FES4_APP_A.pdf).
