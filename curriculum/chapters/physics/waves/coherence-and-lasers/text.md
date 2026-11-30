# Coherence and lasers

## 1. A detector averages fast oscillations

Represent scalar light of fixed polarisation by its positive-frequency complex field $E(t)$. Write intensity in units where $I=\langle |E|^2\rangle$. The average can be over repeated realisations or over sufficiently long time for an ergodic stationary field. Superposing two arms and scanning a phase $\phi$ produces $I(\phi)=I_1+I_2+2\operatorname{Re}[e^{i\phi}\Gamma_{12}]$, with $\Gamma_{12}=\langle E_1^* E_2\rangle$. Orthogonal polarisations have no scalar interference term at a polarisation-insensitive detector.

## 2. First-order coherence

Define $g^{(1)}_{12}=\Gamma_{12}/\sqrt{I_1 I_2}$ for illuminated arms. Cauchy–Schwarz gives $|g^{(1)}_{12}|\le1$. A same-point measurement with a variable time delay probes temporal coherence. A simultaneous measurement between separated points probes spatial coherence. A stationary narrow spectrum may give long temporal coherence even if a broad extended source has little transverse coherence at a large baseline.

## 3. The visibility formula

Scanning $\phi$ yields extrema $I_1+I_2\pm2|\Gamma_{12}|$. Their difference divided by their sum gives $\mathcal V=2\sqrt{I_1 I_2}|g^{(1)}_{12}|/(I_1+I_2)$. The prefactor is one only for equal intensities. If one arm is blocked the modulation vanishes. With both arms open measure their separate intensities before using visibility to infer mutual coherence.

## 4. Bandwidth sets a delay scale

For a stationary field its autocorrelation and power spectrum form a Fourier pair. For a mixture with uncorrelated frequency amplitudes the averaged cross-frequency terms vanish, leaving $g^{(1)}(\tau)=\int S(\omega)e^{-i\omega\tau}\,d\omega/\int S(\omega)\,d\omega$ in one sign convention. A Gaussian spectrum with RMS width $\sigma_\omega$ about $\omega_0$ gives $g^{(1)}=e^{-i\omega_0\tau}e^{-\sigma_\omega^2\tau^2/2}$. Scanning a separate phase absorbs the carrier phase without changing the envelope of visibility.

## 5. Light and matter

For a transition coupled to a field mode with $n$ photons, the emission matrix element contains $\langle n+1|a^\dagger|n\rangle=\sqrt{n+1}$. Squaring produces a factor $n+1$, with a spontaneous contribution even for an empty mode and a stimulated contribution proportional to its occupation. Absorption instead carries $n$. For equal level degeneracies the net small-signal stimulated gain is proportional to the excess upper-state population. More generally compare populations per degenerate substate.

## 6. From gain to coherence

Stimulated emission favours the already populated optical mode, sharing its mode function, frequency and polarisation. Feedback in a laser cavity favours resonant modes. Oscillation requires round-trip gain to compensate losses, and a sustained steady state includes gain saturation. Spontaneous emission and technical fluctuations give real lasers finite coherence times. Different longitudinal modes can also beat. These statements describe a mode selection mechanism, not a guarantee that any amplified field is perfectly coherent.

## 7. Holographic recording

For coherent object field $O$ and reference $R$, intensity is $|O+R|^2=|O|^2+|R|^2+R^*O+RO^*$. The reference converts phase differences into an observable fringe pattern. With a tilted reference the two conjugate cross terms are shifted in opposite directions in spatial-frequency space. If their bands do not overlap each other or the central terms, isolating one sideband recovers the object field relative to the reference, up to known scaling and phase. Recording intensity without a reference generally leaves phase ambiguities.

## 8. What a low-contrast hologram means

Path delay longer than the temporal coherence scale suppresses the recorded cross term. Insufficient spatial coherence, polarisation mismatch, finite detector sampling and motion during an exposure can also reduce contrast. The limiting step can be identified by varying one condition and measuring the two separate arm intensities. The phase of an absolute optical carrier is unnecessary; the relative object–reference phase must survive the averaging.

## 9. Reproduce a fringe scan

The script integrates over a Gaussian spectrum numerically and scans the interferometer phase. Scaled delay $d=\sigma_\omega\tau=1$ gives visibility $0.606531$ for equal arms. At $d=0$ an arm intensity ratio of $0.25$ gives visibility $0.8$, despite perfect first-order coherence. Combining both changes gives $0.485225$. The figure normalises by $I_1+I_2$, so the mean of the phase scan stays one at every setting.

## 12. Connections

<Ref to="physics/waves/interference-and-diffraction">Interference and diffraction</Ref> develops field superposition. <Ref to="physics/quantum/states-as-vectors">States as vectors</Ref> introduces the mode and atomic states appearing in an emission amplitude.

## Further reading

Hecht, *Optics*, covers interference, temporal and spatial coherence, and holography. For interferometric applications see the [Roscoff optical interferometry lecture](https://arxiv.org/abs/1907.07443).
