# Scattering theory

## 1. Define the experiment

For distinguishable spinless particles interacting through a short-range potential, pass to the relative coordinate with reduced mass $\mu$. At incoming wave number $k$, the relative speed is $\hbar k/\mu$. The differential cross section is the rate into a solid-angle element divided by incident flux and that solid angle, per scatterer. A dilute target and negligible multiple scattering justify summing rates over separate scatterers.

## 2. Read flux from a wave

At large radius the stationary state is asymptotically $e^{ikz}+f(\theta,\phi)e^{ikr}/r$. With current $\mathbf j=(\hbar/\mu)\operatorname{Im}(\psi^*\nabla\psi)$ the incident flux is $\hbar k/\mu$. The outgoing spherical contribution has radial flux $(\hbar k/\mu)|f|^2/r^2$ to leading order. Multiplication by $r^2d\Omega$ and division by incident flux gives $d\sigma/d\Omega=|f|^2$. The amplitude has units of length.

## 3. Why angular momentum separates

For a central scalar potential the Hamiltonian commutes with $L^2$ and $L_z$. Each radial channel sees the potential plus $\hbar^2\ell(\ell+1)/(2\mu r^2)$. Far outside a short-range interaction its radial standing wave is proportional to $\sin(kr-\ell\pi/2+\delta_\ell)$. The phase shift is measured relative to the free wave at the same energy. For elastic scattering the incoming and outgoing radial fluxes match, giving $S_\ell=e^{2i\delta_\ell}$ of unit magnitude.

## 4. Sum the partial waves

Matching incoming and outgoing components against the partial-wave expansion of the incident plane wave gives $f(\theta)=k^{-1}\sum_\ell(2\ell+1)e^{i\delta_\ell}\sin\delta_\ell P_\ell(\cos\theta)$. The factor $e^{i\delta}\sin\delta=(e^{2i\delta}-1)/(2i)$ is the change of the outgoing radial component. With zero shift that channel contributes nothing. At low energy for a finite-range potential, higher angular momenta are typically suppressed by the centrifugal barrier.

## 5. Two competing channels

In the explorer $kf=a+3b\cos\theta$ with $a=e^{i\delta_0}\sin\delta_0$ and $b=e^{i\delta_1}\sin\delta_1$. The cross term in $|kf|^2$ is $6\operatorname{Re}(a^*b)\cos\theta$, odd in $\cos\theta$. It redistributes counts between hemispheres. For shifts of $45^\circ$ and $25^\circ$, numerical quadrature gives $k^2\sigma=13.01648$, while the scaled forward and backward differential values are respectively $3.79234$ and $0.42257$.

## 6. Integrate and check unitarity

Legendre orthogonality gives $\int P_\ell P_n\,d\Omega=4\pi\delta_{\ell n}/(2\ell+1)$. Inserting the expansion yields $\sigma_{\rm el}=4\pi k^{-2}\sum_\ell(2\ell+1)\sin^2\delta_\ell$. Since $P_\ell(1)=1$ and $\operatorname{Im}(e^{i\delta}\sin\delta)=\sin^2\delta$, this proves the optical theorem $\sigma_{\rm tot}=(4\pi/k)\operatorname{Im}f(0)$ in the purely elastic setting. The optical theorem also applies with inelastic channels, where total and elastic cross sections differ.

## 7. First Born approximation

The outgoing Green function for the Helmholtz equation leads to $f(\mathbf k',\mathbf k)=-[\mu/(2\pi\hbar^2)]\int e^{-i\mathbf k'\cdot\mathbf r}V(\mathbf r)\psi_{\mathbf k}(\mathbf r)\,d^3r$ for unit incident plane-wave amplitude. Replace the distorted wave inside the integral by $e^{i\mathbf k\cdot\mathbf r}$ for the first Born term. This samples the Fourier transform of $V$ at $\mathbf q=\mathbf k'-\mathbf k$. For elastic scattering $q=2k\sin(\theta/2)$.

## 8. A smooth test potential

For $V=V_0e^{-r^2/(2a^2)}$ the Fourier transform factorizes into three Gaussian integrals, giving $V_0(2\pi)^{3/2}a^3 e^{-a^2q^2/2}$. The Born intensity therefore falls as $e^{-a^2q^2}$. Broader real-space structure produces narrower angular structure at fixed $k$. A first-order amplitude for a real potential is real at forward angle, while its intensity starts at second order. Testing the optical theorem order by order therefore requires the second-order forward amplitude.

## 9. Model boundaries

Strong multiple distortion or a near-threshold resonance can invalidate the first Born term even at low incident energy. A long-range Coulomb potential requires modified asymptotic phases. Identical-particle detection adds exchange amplitudes with an appropriate symmetry and solid-angle accounting. The numerical model instead assumes distinguishable particles, specified real phase shifts and only two elastic partial waves; it verifies the angular integral independently of the forward-amplitude identity.

## 12. Connections

<Ref to="physics/quantum/angular-momentum">Angular momentum</Ref> supplies the partial-wave labels and spherical harmonics. <Ref to="physics/mechanics/classical-scattering">Classical scattering</Ref> defines the same flux-based cross section using trajectories.

## Further reading

Griffiths and Schroeter derive partial waves, the optical theorem and the Born expansion in their scattering chapter.
