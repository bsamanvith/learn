# Interference and diffraction

## 1. Superposition is at the field level

Use a monochromatic scalar electric field with complex amplitude $A$. At a detector averaging over many optical cycles, intensity is proportional to $|A|^2$. Two coherent contributions give $I=I_1+I_2+2\sqrt{I_1I_2}\cos\delta$ for matched polarisations, where $\delta$ is their relative phase. A dark fringe redistributes intensity across directions. When relative phases vary independently during detection, the cross term can average to zero.

## 2. A pair of narrow openings

Let the centre separation be $d$ and illuminate both slits normally. In the Fraunhofer limit, the path difference towards direction $\theta$ is $d\sin\theta$. Put $q=d\sin\theta/\lambda$. Equal amplitudes add as $1+e^{2\pi iq}=2e^{i\pi q}\cos(\pi q)$. Thus maxima occur at integer $q$ and minima at half-integers. At small angles on a screen a distance $L$ away, adjacent maxima have spacing approximately $\lambda L/d$. Oblique illumination carries an additional incident phase difference.

## 3. Phasors for an array

For $N$ equally illuminated narrow slits with spacing $d$, the normalised field is $S_N=N^{-1}\sum_{j=0}^{N-1}e^{2\pi ijq}$. The finite geometric series gives $|S_N|^2=[\sin(N\pi q)/(N\sin\pi q)]^2$ away from integer $q$. At integers use the original sum or its continuous limit, which gives one. At fixed illumination per slit the unnormalised peak intensity scales as $N^2$ while each main lobe narrows.

## 4. One continuous slit

Now integrate over a uniform opening of width $a$. A strip at transverse coordinate $x$ contributes phase $2\pi x\sin\theta/\lambda$. The normalised integral equals $\mathrm{sinc}(a\sin\theta/\lambda)$ with $\mathrm{sinc}(y)=\sin(\pi y)/(\pi y)$. First intensity minima satisfy $a|\sin\theta|=\lambda$ when those angles are accessible. In the small-angle limit the central lobe width between minima is $2\lambda/a$, twice its half-width.

## 5. Combine two length scales

A repeated slit shape separated by shifts $jd$ has a Fourier transform equal to the single-slit transform times the sum of the shift phases. Writing $\eta=a/d$, the normalised intensity is $\mathrm{sinc}^2(\eta q)|S_N(q)|^2$. Array nulls nearest a principal order at integer $m$ lie at $q=m\pm1/N$ unless the envelope has removed the peak. Envelope zeros instead occur when $\eta q$ is a nonzero integer. A missing order occurs when an envelope zero coincides with an integer $q$.

## 6. What a grating resolves

The angle of a selected order depends on wavelength through $d\sin\theta=m\lambda$. Linearising gives a separation in $\sin\theta$ of $m\,\delta\lambda/d$ for two nearby wavelengths. The width from an array peak to its adjacent null is about $\lambda/(Nd)$. Equating them gives the ideal Rayleigh grating resolving power $\lambda/\delta\lambda\simeq |m|N$. This assumes uniform coherent illumination across the grating and separated spectral orders. Slit width, finite input beam and detector response can further limit contrast.

## 7. Circular pupils

The point amplitude from an ideal circular pupil is proportional to $2J_1(z)/z$ with $z=\pi D\sin\theta/\lambda$. The first positive zero of $J_1$ gives $\sin\theta\simeq1.22\lambda/D$. Two equal incoherent point objects add intensity point responses, producing the usual Rayleigh peak-to-first-zero criterion in the small-angle limit. Coherent points instead add fields with a relative phase. The coefficient for a circular pupil differs from that of a straight slit.

## 8. Visibility and identifiability

Even a perfect angular pattern must be sampled and detected with finite photon counts. Whether a source pair can be distinguished depends on its brightness ratio, the noise model, the available measurements and parameter assumptions. Conversely, an isolated source position can be estimated to a precision finer than a single diffraction spot when enough independent data are available. Resolution of two unknown objects and localisation of one specified object are different statistical questions.

## 9. Reproduce the missing order

The script sums complex phasors for the centres and separately checks the single-slit amplitude by quadrature. For $\eta=1/2$, the first order has relative intensity $0.405285$ while the second is missing. Going from two to eight slits moves the first central array null from $q=0.5$ to $q=0.125$. The displayed curve is indexed by $q$; a physical angle exists only where $|\lambda q/d|\le1$. Its peak is normalised to one for each array size.

## 12. Connections

<Ref to="physics/waves/waves-on-a-string">Waves on a string</Ref> establishes superposition for a linear wave. <Ref to="math/fourier/fourier-series">Fourier series</Ref> explains the algebra of sums of complex exponentials.

## Further reading

Hecht, *Optics*, chapters 9–10, and Feynman, Leighton and Sands, *The Feynman Lectures on Physics*, volume I, chapters 28–30, develop the phasor picture and diffraction patterns. [Feynman lectures on diffraction](https://www.feynmanlectures.caltech.edu/I_30.html)
