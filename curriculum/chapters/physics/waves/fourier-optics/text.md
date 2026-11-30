# Fourier optics

## 1. Field, intensity and coordinates

Consider monochromatic scalar paraxial propagation at wavelength $\lambda$, with transverse coordinate $x$ and spatial frequency $\nu$ in cycles per length. Our transform uses $e^{-2\pi i\nu x}$. An aperture transmits a complex field $A(x)$ including its illumination. Propagation is linear in complex field. Detected irradiance is proportional to squared magnitude after summing mutually coherent contributions.

## 2. The Fraunhofer limit

In the Fresnel approximation propagation through distance $z$ gives an integral with phase $k(X-x)^2/(2z)$, where $k=2\pi/\lambda$. Expand the square into an output-only term, a linear mixed term and an input quadratic term. If the last term varies by much less than a radian over the illuminated aperture, it can be neglected. The remaining integral is proportional to $\widehat A(X/(\lambda z))$, up to an output phase. A rough small parameter for aperture radius $a$ is $a^2/(\lambda z)$; its numerical criterion depends on tolerated error.

## 3. Slit example

A uniform slit of width $a$ has far-field amplitude proportional to $\int_{-a/2}^{a/2}e^{-2\pi i\nu x}dx=a\,\mathrm{sinc}(a\nu)$ with $\mathrm{sinc}(y)=\sin(\pi y)/(\pi y)$. The intensity therefore has a squared-sinc profile, and its first zeros occur at $|\nu|=1/a$. Increasing the illuminated width narrows the far-field lobe. The zeros follow from amplitude cancellation across the slit.

## 4. The focal-plane transform

A thin lens of focal length $f$ multiplies the incoming field by $P(x)e^{-ikx^2/(2f)}$, with $P$ its pupil. Fresnel-propagate by $f$ and expand the square again. The quadratic phase in $x$ cancels the lens phase exactly within the paraxial model. The remaining Fourier integral is evaluated at $\nu=X/(\lambda f)$, along with an output-only phase and scale factor. A lens-plane field extending beyond the pupil is clipped before transformation.

## 5. From a filter to a point response

In a coherent Fourier-processing arrangement let $M(\nu)$ multiply the field spectrum and let a subsequent stage image it back with the appropriate scaling and parity. Then $U_{\rm out}=\mathcal F^{-1}(M\widehat U)=m*U$, $m=\mathcal F^{-1}M$. A hard low-pass mask removes high-frequency field components and can cause ringing through its long oscillatory impulse response. Discarded frequencies cannot in general be recovered by division through a zero transfer value.

## 6. Coherent and incoherent imaging

A coherent system acts on complex object amplitude by convolution with amplitude impulse response $h$. An incoherent object consists of mutually uncorrelated emitting points. In the time average of the squared output field, cross terms between distinct points vanish. Image intensity is then the convolution of object intensity with the normalised intensity point-spread function $|h|^2$. The two linear systems act on different physical quantities and have different transfer functions.

## 7. Autocorrelation of the pupil

In scaled frequency coordinates let $P$ be the coherent pupil transfer and $h=\mathcal F^{-1}P$. Fourier transforming $|h|^2$ converts the product into a correlation of pupil functions. Normalising at zero gives $H(\nu)=\int P(u+\nu)P^*(u)\,du/\int|P(u)|^2du$. Its magnitude is the modulation transfer function. For the real rectangular pupil on $[-q_c,q_c]$, the overlap of the two shifted intervals has length $\max(2q_c-|\nu|,0)$. Thus $H(\nu)=\max(1-|\nu|/(2q_c),0)$. A circular or aberrated pupil has a different curve.

## 8. Test chart as a measurement

For incoherent object intensity $I_o=1+m\cos(2\pi \nu x)$ and a normalised symmetric real point-spread function, the DC term is retained and the cosine is multiplied by $H(\nu)$. Image contrast is $m|H(\nu)|$. More generally a complex optical transfer function also shifts the phase of the sinusoid. These results assume local shift invariance and unit magnification or appropriately rescaled coordinates. A wide-field instrument with position-dependent aberrations can require separate measurements in different regions.

## 9. Reproduce the chart

The simulation autocorrelates a sampled rectangular pupil, compares its values with the overlap formula, then independently filters a periodic chart by FFT. For $q_c=1$ and input contrast $0.8$, frequencies $0.5,1,1.5,2.5$ produce contrasts $0.6,0.4,0.2,0$. A uniform output at the last frequency follows from the zero of the transfer function. In the lab the horizontal frequency units are cycles per reduced object length; the pupil edge is the coherent cutoff, and the incoherent cutoff is twice that edge.

## 12. Connections

<Ref to="physics/waves/interference-and-diffraction">Interference and diffraction</Ref> explains summing aperture fields. <Ref to="math/fourier/fourier-transform">The Fourier transform</Ref> relates object position to spatial frequency. <Ref to="math/fourier/convolution-theorem">The convolution theorem</Ref> converts a frequency mask into an image-plane filter.

## Further reading

Goodman, *Introduction to Fourier Optics*, chapters 2–6, develops scalar propagation and coherent and incoherent image formation. Hecht, *Optics*, chapter 11, treats spatial frequency filtering and optical processing.
