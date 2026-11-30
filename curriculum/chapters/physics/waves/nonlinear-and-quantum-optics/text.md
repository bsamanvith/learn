# Nonlinear and quantum optics

## 1. A medium beyond linear response

For a scalar polarisation component write $P=\epsilon_0(\chi^{(1)}E+\chi^{(2)}E^2+\cdots)$ as a weak-nonlinearity expansion at the frequencies of interest. Actual susceptibilities are tensors and can depend on all participating frequencies. With $E=E_0\cos\omega t$, the identity $\cos^2\omega t=(1+\cos2\omega t)/2$ gives both a zero-frequency and second-harmonic source in the quadratic term. A harmonic source in the material need not produce a large outgoing harmonic signal.

## 2. Symmetry and phase addition

For a centrosymmetric bulk material in the electric-dipole approximation $P(-E)=-P(E)$, forcing even-order coefficients to vanish. When a quadratic term is symmetry-allowed, contributions generated at distinct positions acquire different phases. An ideal uniform lossless region of length $L$ with constant undepleted driving amplitude has harmonic amplitude proportional to $\int_0^L e^{i\Delta k z}dz=L e^{i\Delta kL/2}\sin(\Delta kL/2)/(\Delta kL/2)$. This is a sum of phased contributions; depletion, absorption and pulsed propagation require richer models.

## 3. One quantised optical mode

Let $[a,a^\dagger]=1$ and define $X=(a+a^\dagger)/\sqrt2$, $P_q=(a-a^\dagger)/(i\sqrt2)$. The commutator is $[X,P_q]=i$. In vacuum both means vanish and both variances equal one half by applying $a|0\rangle=0$. Cauchy–Schwarz on centred operators gives $\mathrm{Var}(X)\mathrm{Var}(P_q)\ge1/4$. Here $P_q$ denotes a quadrature, not material polarisation.

## 4. Squeezing and loss

An ideal aligned quadrature squeeze maps $X\mapsto e^{-r}X$ and $P_q\mapsto e^{r}P_q$, preserving their commutator. Squeezed-vacuum variances are $e^{-2r}/2$ and $e^{2r}/2$. Mixing with independent vacuum through efficiency $\eta$ gives measured variance $\eta V+(1-\eta)/2$ in the selected quadrature. Squeezed vacuum has been used in gravitational-wave interferometry to reduce readout noise. Choosing the relevant quadrature and accounting for losses are essential to that interpretation.

## 5. Number statistics and antibunching

For one mode with nonzero mean number define $g^{(2)}(0)=\langle n(n-1)\rangle/\langle n\rangle^2$. A pure one-photon state has $n=1$ and zero same-mode two-photon factorial moment. A coherent state has Poisson statistics and unit normalised moment. For a classical random nonnegative intensity with ideal conditional Poisson detection, the same ratio is $\langle I^2\rangle/\langle I\rangle^2\ge1$. A value below one excludes that classical statistical model under the assumed detection conditions.

## 6. The balanced beam splitter

Choose phases so $a^\dagger=(c^\dagger+d^\dagger)/\sqrt2$, $b^\dagger=(c^\dagger-d^\dagger)/\sqrt2$. One identical-mode photon in each input gives $a^\dagger b^\dagger|0\rangle=[(c^\dagger)^2-(d^\dagger)^2]|0\rangle/2$. The cross terms cancel since creation operators commute, leaving $(|2,0\rangle-|0,2\rangle)/\sqrt2$. Both output ports have mean count one but the coincidence probability is zero. Different beam-splitter phase conventions can change the written relative phase without changing this probability.

## 7. Partial overlap

For normalised input modes $f$ and $g$, the part of the output with one photon in each port is proportional to $|g\rangle_c|f\rangle_d-|f\rangle_c|g\rangle_d$. Taking its norm with the beam-splitter factor gives $P_{\rm coin}=(1-|\langle f|g\rangle|^2)/2$. Completely distinguishable photons give the classical independent routing baseline one half. For identical internal modes and equal Gaussian intensity durations $\sigma$, a temporal displacement $\tau$ gives amplitude overlap $e^{-\tau^2/(8\sigma^2)}$ by completing the square. Independent internal distinguishability multiplies its squared magnitude by the internal squared overlap.

## 8. What is actually compared

The figure assumes exactly one pure photon in each input and a balanced, lossless splitter. Delay controls temporal mode overlap, while the second slider models a separate internal label, such as polarisation. Multiphoton contamination, timing jitter, unequal transmission, and detector background can also change a measured dip. Neither a dark interference fringe in mean intensity nor a classical coincidence dip alone establishes the specific ideal two-photon preparation. State preparation and the normalised baseline matter.

## 9. Reproduce the dip

The NumPy experiment numerically overlaps two sampled Gaussian temporal amplitudes. At complete internal overlap a delay of two intensity RMS durations yields $P_{\rm coin}=0.316060$; zero delay yields zero. At zero delay and internal squared overlap $0.6$, it finds $0.2$. The independent quadrature check at $r=0.5$ yields variances $0.183940$ and $1.359141$, whose product is one quarter.

## 12. Connections

<Ref to="physics/waves/coherence-and-lasers">Coherence and lasers</Ref> describes field correlations and mode selection. <Ref to="physics/quantum/quantum-harmonic-oscillator">The quantum harmonic oscillator</Ref> supplies the ladder operators and quadrature algebra.

## Further reading

Hong, Ou and Mandel used two-photon interference to measure short relative delays. The LIGO Scientific Collaboration describes squeezed-vacuum readout in a gravitational-wave interferometer. [Hong, Ou and Mandel](https://doi.org/10.1103/PhysRevLett.59.2044) · [LIGO](https://ligo.org/science-summaries/squeezedvacuum/)
