# Fourier analysis of waves

## 1. Choose a convention

For a finite-energy complex envelope $u(t)$ use $U(\omega)=\int u(t)e^{-i\omega t}\,dt$ and $u(t)=(2\pi)^{-1}\int U(\omega)e^{i\omega t}\,d\omega$. The signs and factors come as a pair. Angular frequency has units radians per time and equals $2\pi f$. Real signals have conjugate-symmetric spectra. A complex envelope separates slow modulation from a carrier and need not have this symmetry.

## 2. Energy and phase

For sufficiently regular pulses, inserting the inverse transform into the inner product gives $\int u^*v\,dt=(2\pi)^{-1}\int U^*V\,d\omega$. Extension by density gives the square-integrable form of Parseval's identity. The energy distributions used below are proportional to $|u|^2$ and $|U|^2$. Replacing $u(t)$ by $u(t-t_0)$ multiplies $U$ by $e^{-i\omega t_0}$, preserving the power spectrum despite changing arrival time.

## 3. Build a spatial packet

Write a linear wave on one dispersion branch as $\psi(x,t)=\int A(k)e^{i[kx-\omega(k)t]}dk$. At fixed time, localisation follows from interference across $k$. Factoring $e^{ik_0x}$ shifts to the envelope spectrum in $q=k-k_0$. For a nondispersive right-moving branch $\omega=ck$, substitution gives $\psi(x,t)=\psi(x-ct,0)$. Width in wave number controls spatial localisation; width in angular frequency controls temporal localisation at a fixed receiver.

## 4. Scaling and modulation

Let $v(t)=u(t/a)$ for $a>0$. Changing variables gives $V(\omega)=aU(a\omega)$, so time dilation narrows the spectrum. Multiplication by a constant sinusoidal carrier $e^{i\omega_0t}$ translates $U$ to $\omega_0$ without altering its shape. A quadratic phase is different: its time derivative varies across the pulse, giving a frequency sweep called chirp.

## 5. Define widths before multiplying them

Normalise the energy density to a probability density, then define $\sigma_t^2$ as its second central time moment. Define $\sigma_\omega^2$ analogously in angular frequency. For a finite-energy differentiable pulse with finite moments these widths obey $\sigma_t\sigma_\omega\ge1/2$. Widths at half maximum and widths in cycles per second give different numerical constants. A pulse with slowly decaying spectral tails can lack a finite RMS bandwidth altogether.

## 6. Proof of the bound

Translate and modulate to centre both means at zero, and normalise $\int |u|^2dt=1$. For a smooth decaying pulse integration by parts yields $2\operatorname{Re}\int t u^*u'\,dt=-1$. Cauchy–Schwarz bounds the squared modulus of that integral by $\int t^2|u|^2\,dt\int|u'|^2\,dt$. The derivative transforms to $i\omega U$, so Parseval identifies the second factor with $\sigma_\omega^2$. Combining the inequalities proves the bound. Equality occurs for a transform-limited Gaussian, up to translations, modulation, scaling and constant phase.

## 7. A soluble chirp

Take $u(t)=\exp[-(1-ib)t^2/(4s^2)]$. Its temporal intensity is a Gaussian with variance $s^2$. Fourier transformation of the complex Gaussian gives spectral intensity proportional to $\exp[-2s^2\omega^2/(1+b^2)]$. Thus $\sigma_\omega=\sqrt{1+b^2}/(2s)$ and the width product increases with $|b|$. Opposite chirps have identical intensity in both domains but opposite temporal phase curvature.

## 8. What a sampled spectrum measures

Sampling on an equally spaced grid of interval $\delta t$ and duration $L$ produces discrete frequency bins spaced by $2\pi/L$. The Nyquist angular frequency is $\pi/\delta t$. A finite window multiplies the signal in time, convolving its spectrum with that of the window. Zero padding gives more plotted samples of the same windowed transform; extending a useful observation window can distinguish nearby frequencies. Check both time-domain truncation and spectral aliasing before interpreting widths.

## 9. Reproduce the numerical transform

The NumPy calculation constructs the complex pulse, evaluates its FFT, normalises the two energy distributions, and compares Parseval's identity and the predicted bandwidth. For $s=1,b=0$ it obtains widths $1$ and $0.5$. Holding $s=1$ and setting $b=2$ gives spectral width $1.118034$ at the same temporal width. The figure peak-normalises the two views separately; its dashed lines mark one standard deviation of the corresponding energy distribution.

## 12. Connections

<Ref to="math/fourier/fourier-transform">The Fourier transform</Ref> sets the convention and energy identity. <Ref to="physics/waves/waves-on-a-string">Waves on a string</Ref> provides a nondispersive example in which each initial packet propagates rigidly.

## Further reading

Osgood develops Fourier conventions, scaling, and uncertainty in the Stanford EE261 notes. French discusses superpositions as physical waves. [Stanford EE261](https://see.stanford.edu/Course/EE261)
