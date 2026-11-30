# Dispersion, group velocity and wave packets

## 1. Plane modes

In a translation-invariant linear medium seek solutions $e^{i(kx-\omega t)}$. Substitution into the governing wave equation yields one or more branches $\omega(k)$. For example $u_{tt}=c^2u_{xx}$ gives $\omega^2=c^2k^2$; a right-moving branch has constant slope $c$. A branch specifies phase evolution. Mode amplitudes, boundaries, sources and sometimes polarisation are additional inputs.

## 2. Phase and beat motion

For a single mode a crest satisfies $kx-\omega t=\mathrm{constant}$, hence $v_p=\omega/k$ when $k\ne0$. Add two neighbouring equal-amplitude modes. Their sum is twice a carrier cosine at the mean frequency and wave number times a cosine of half their phase difference. The beat envelope travels at $\Delta\omega/\Delta k$. Shrinking the spectral separation on a smooth branch gives $v_g=d\omega/dk$ independently of the ratio defining phase speed.

## 3. Translate a narrow band

Write $k=k_0+q$ and $\omega(k)=\omega_0+v_g q+O(q^2)$. Factoring off the carrier $e^{i(k_0x-\omega_0t)}$ leaves an envelope integral $\int A(q)e^{iq(x-v_gt)}\,dq$ to first order. Its shape translates at $v_g$. The approximation requires accumulated phase error from neglected terms to stay small over the occupied bandwidth, not merely a nominally small bandwidth at the initial time.

## 4. What curvature changes

With $D=\omega''(k_0)$ retain $Dq^2/2$ in the frequency. The envelope spectrum now acquires the factor $e^{-iDq^2t/2}$. Its magnitude stays fixed in a lossless medium but its phase changes with $q$. Equivalently, the local group speeds are $v_g+Dq$. The extra phase distorts the translated packet. The dimensionless combination $|D|t(\Delta k)^2$ estimates when spreading becomes appreciable.

## 5. An exact Gaussian

Choose $a(x,0)=\exp[-x^2/(4s^2)]$. Its spectral amplitude is proportional to $\exp[-s^2q^2]$. Inserting the quadratic propagation phase and completing the square yields $a(x,t)=(1+iu)^{-1/2}\exp[-(x-v_gt)^2/(4s^2(1+iu))]$, where $u=Dt/(2s^2)$. This is exact for the quadratic model and approximate for a more general branch. Its intensity is Gaussian with centroid $v_gt$ and RMS width $s\sqrt{1+u^2}$. A chirped initial packet need not attain its minimum width at time zero.

## 6. Two speeds in familiar media

For deep-water gravity waves with negligible capillarity, positive wave numbers satisfy $\omega^2=gk$. Differentiating gives $v_g=v_p/2$. Individual water-wave crests can appear at the rear of a group and disappear at the front. For a free nonrelativistic matter wave $\omega=\hbar k^2/(2m)$ instead gives $v_g=2v_p$. Neither ratio is a universal property of waves.

## 7. Information and energy

In many transparent, weakly dispersive settings group speed describes transport of narrow-band packet energy. An operational signal front is the first response to a previously absent disturbance. It generally requires frequencies outside a narrow-band expansion. Absorption or strong reshaping can move a pulse maximum in ways that do not track either front or energy transport. A Gaussian has nonzero tails everywhere, so locating its maximum cannot measure a first arrival.

## 8. Propagation on a grid

The script samples a Gaussian on a long periodic spatial grid, Fourier transforms it, multiplies each coefficient by the exact phase of the quadratic branch and transforms back. Parseval guarantees conservation of the envelope's integrated squared magnitude for unit-modulus multipliers. Periodic wraparound, aliasing and insufficient spectral resolution can still spoil moment estimates. Check the domain and grid against the entire packet at the latest plotted time.

## 9. Read the model

In the figure $k_0=3,\omega_0=4,v_g=1$ and the initial RMS intensity width is one in reduced units. The independent FFT example at $t=4,D=0.5$ finds centroid $4$ and width $1.414214$. At $D=-0.5$ the width is identical but the quadratic envelope phase reverses. At zero curvature the width remains one. The dot marks the maximum of the envelope magnitude, not a particular oscillating crest.

## 12. Connections

<Ref to="physics/waves/fourier-analysis-of-waves">Fourier analysis of waves</Ref> explains the initial spectrum and Parseval identity used to propagate the packet.

## Further reading

French, *Vibrations and Waves*, treats superposition of travelling disturbances. MIT 8.03SC demonstrates the distinction between phase and group velocity. [Dispersive medium lecture](https://ocw.mit.edu/courses/8-03sc-physics-iii-vibrations-and-waves-fall-2016/pages/part-ii-electromagnetic-waves/lecture-13/)
