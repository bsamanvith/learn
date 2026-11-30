# Optical instruments

## 1. Forming an image

A thin imaging element approximately obeys $1/f=1/u+1/v$ for a real object in front of it, with the usual signed image distance. A camera focuses by making an object plane conjugate to the detector. The eye focuses on the retina using the combined refractive powers of the cornea and crystalline lens, with accommodation changing lens shape. Real instruments can have many elements, curved focal surfaces and aberrations; the conjugate-plane argument describes their paraxial behaviour.

## 2. Aperture and defocus

Consider a cone from a circular aperture of diameter $D$ narrowing to an ideal point a distance $v$ from it. At a sensor displaced axially by $\Delta v$ near focus, similar triangles give a geometric blur diameter roughly $D|\Delta v|/v$. Decreasing $D$ thus reduces blur for a given defocus. Meanwhile diffraction gives a focal blur proportional to $\lambda v/D$. Depth of field refers to the object range meeting a stated blur criterion; specifying the criterion and detector matters.

## 3. An afocal telescope

For a distant object at small angle $\alpha$, an objective of focal length $f_o$ forms an intermediate image at height approximately $f_o\alpha$ in its focal plane, up to coordinate signs. Put this plane one eyepiece focal length $f_e$ before a converging eyepiece. The emergent collimated angle has opposite sign and magnitude $f_o|\alpha|/f_e$. The angular magnification is $-f_o/f_e$, while the paraxial element spacing for a Keplerian telescope is $f_o+f_e$. The sign denotes inversion.

## 4. A compound microscope

A microscope objective forms a magnified intermediate image of a nearby specimen with transverse magnification $m_o=-v_o/u_o$ in a simple finite-conjugate model. The eyepiece acts as an angular magnifier. Relative to viewing at a reference near distance $L_{\rm ref}$, its relaxed-eye angular magnification is approximately $L_{\rm ref}/f_e$. The total magnification in this model is their product. Infinity-corrected instruments use a tube lens to form the intermediate image; their objective magnification depends on that tube lens.

## 5. Circular-pupil diffraction

For a uniformly illuminated unobstructed circular pupil, scalar Fraunhofer diffraction gives normalised point amplitude $A(z)=2J_1(z)/z$, $z=\pi D\sin\theta/\lambda$. One derivation integrates $e^{-i\mathbf q\cdot\mathbf r}$ over the disk: the azimuthal integral gives $2\pi J_0(qr)$ and $\int rJ_0(qr)dr=rJ_1(qr)/q$. The first positive zero of $J_1$ gives $\theta\simeq1.22\lambda/D$ for small angles. The point intensity is $|A|^2$, including rings outside the central spot.

## 6. Two equal incoherent stars

For separation $\delta$ along one axis the ideal line cut is $I(\theta)=|A[z(\theta-\delta/2)]|^2+|A[z(\theta+\delta/2)]|^2$ in the small-angle approximation. Under Rayleigh's convention a star's principal maximum coincides with the other star's first zero. This produces a measurable dip for equal-brightness stars. The convention is specific to the pupil, brightness ratio and measurement assumptions. Air turbulence, pupil obstruction, photon noise and aberration can alter practical performance.

## 7. Microscope resolution

For collection in a medium of refractive index $n$, numerical aperture is $\mathrm{NA}=n\sin\alpha$ with cone half-angle $\alpha$. In scalar imaging with an ideal circular pupil the Rayleigh lateral separation for incoherent point emitters is roughly $0.61\lambda_0/\mathrm{NA}$ for vacuum wavelength $\lambda_0$. It measures specimen-plane distance, while $\lambda/D$ is an angle for distant objects. Angular magnification beyond adequate sampling enlarges the image but transfers no frequencies lost at the objective.

## 8. What additional measurements change

A finite pixel integrates light over its area and the pixel grid samples the resulting image. An instrument needs both optical bandwidth and appropriate sampling to avoid losing contrast or aliasing. Super-resolution methods introduce extra information, for example multiple known structured illuminations to shift specimen frequencies into the detected band, or temporally isolated emitters whose positions can be estimated. Such measurements have assumptions about illumination, labeling or specimen stability. They do not make a single ordinary point-spread function arbitrarily narrow.

## 9. Reproduce the star pair

The script computes $J_1$ by angular quadrature and finds the first Airy zero at $1.219670$ in units of $\lambda/D$. At that separation the summed intensity at the midpoint divided by its peak is $0.735035$ for this ideal pair. At separation $0.5$ the ratio is one, while at $1.8$ it is $0.158364$. The lab uses fixed angular units $\lambda/D_0$, varies $D/D_0$, and normalises each single star to unit peak for shape comparison; it does not model how total photon throughput changes with aperture.

## 12. Connections

<Ref to="physics/waves/geometric-optics">Geometric optics</Ref> locates the intermediate image and conjugate planes. <Ref to="physics/waves/interference-and-diffraction">Interference and diffraction</Ref> explains the circular-pupil point response and its resolution criterion.

## Further reading

Hecht, *Optics*, develops the eye, compound instruments and aperture diffraction. OpenStax discusses the angular and specimen-plane interpretations in [Limits of Resolution](https://openstax.org/books/university-physics-volume-3/pages/4-5-circular-apertures-and-resolution).
