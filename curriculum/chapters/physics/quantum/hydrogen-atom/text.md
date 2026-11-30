# The hydrogen atom

## 1. Reduce two particles to one relative coordinate

For a point proton and electron interacting through $V(r)=-ke^2/r$, the nonrelativistic Hamiltonian separates into free centre-of-mass and relative motion. The relative mass is $\mu=m_em_p/(m_e+m_p)$. Its natural length is $a=\hbar^2/(\mu k e^2)$ and its energy unit is $E_h=\mu k^2e^4/\hbar^2$. These are the reduced-mass analogues of the Bohr radius and Hartree energy. The model omits spin couplings, relativistic corrections and radiative level shifts.

## 2. Separate angular and radial motion

Because $V$ depends only on separation, choose $\psi=R_{n\ell}(r)Y_\ell^m(\theta,\phi)$. The spherical harmonics diagonalize $L^2$ with eigenvalue $\ell(\ell+1)\hbar^2$. Substituting into the stationary equation and writing $u=rR$ eliminates the radial first derivative. The half-line problem is $-\hbar^2u''/(2\mu)+[\hbar^2\ell(\ell+1)/(2\mu r^2)-ke^2/r]u=Eu$. The regular Coulomb solution satisfies $u(0)=0$, and a bound solution decays at infinity.

## 3. Quantize the energy

In reduced units write $x=r/a$ and $E/E_h=-\kappa^2/2$. At small $x$ the regular solution behaves as $x^{\ell+1}$ and at large $x$ it is exponentially decreasing. Substitute $u=x^{\ell+1}e^{-\kappa x}v(2\kappa x)$. With $y=2\kappa x$ the resulting equation is $yv''+(2\ell+2-y)v'+(1/\kappa-\ell-1)v=0$. For the regular-at-zero solution to avoid an exponentially growing tail its series must terminate at a nonnegative integer degree $n_r=1/\kappa-\ell-1$. Thus $n=n_r+\ell+1$ and $E_n=-E_h/(2n^2)$.

## 4. Quantum numbers and degeneracy

The radial polynomial has $n_r=n-\ell-1$ positive internal nodes. For a given $n$, $\ell=0,\ldots,n-1$ and $m=-\ell,\ldots,\ell$. The spin-free degeneracy is $\sum_{\ell=0}^{n-1}(2\ell+1)=n^2$. Independent electron-spin projections double this count if spin is included as a spectator. Rotational symmetry explains the $m$ degeneracy. Equality across different $\ell$ at the same $n$ is special to the ideal Coulomb problem and is lifted by some omitted effects.

## 5. Probability per radius

With angular functions normalized on the sphere, the probability of a shell $dr$ is $P(r)dr=r^2|R_{n\ell}(r)|^2dr=|u(r)|^2dr$. Integrating this from zero to a probe radius produces a dimensionless probability. By contrast $|\psi(\mathbf r)|^2$ is probability per volume and depends on angle for many orbitals. An angular nodal surface can occur even for a state with no interior radial nodes.

## 6. Three explicit orbitals

In units $a^{-3/2}$ the radial functions are $R_{10}=2e^{-x}$, $R_{20}=(2-x)e^{-x/2}/(2\sqrt2)$ and $R_{21}=xe^{-x/2}/(2\sqrt6)$. For 1s the shell density is proportional to $x^2e^{-2x}$ and its nonzero maximum lies at $x=1$. For 2p it is proportional to $x^4e^{-x}$ and peaks at $x=4$. The 2s radial node is at $x=2$ and separates two lobes. A zero at the origin due to the shell measure is excluded when counting interior radial nodes.

## 7. Bound-state spectra

An emitted photon in a transition from $n_i$ to $n_f<n_i$ has $hc/\lambda=(E_h/2)(n_f^{-2}-n_i^{-2})$. Hence its vacuum wavenumber is $R_H(n_f^{-2}-n_i^{-2})$ with the reduced-mass Rydberg constant. Final levels $1,2,3$ define the Lyman, Balmer and Paschen series. At fixed lower level the lines approach a finite series limit as the upper level increases. Observed wavelengths also reflect fine structure, isotope and other corrections.

## 8. Which lines have strength?

Electric-dipole transition amplitudes depend on $\langle f|\mathbf r|i\rangle$. The dipole operator has odd parity and angular rank one. The angular integral requires $\Delta\ell=\pm1$ and $\Delta m=0,\pm1$ with photon polarization selecting the allowed component. Level spacings alone therefore do not guarantee a strong spectral line. Magnetic-dipole, multiphoton and other processes have different rules and strengths.

## 9. Check the atom

The script normalizes all three radial densities numerically and diagonalizes a finite-difference half-line Hamiltonian. For $\ell=0$ the first energies are approximately $-0.499391$ and $-0.124962$ in reduced Hartree units, near $-0.5$ and $-0.125$. For $\ell=1$ its lowest is $-0.125013$. Grid spacing, finite outer radius and the near-origin singularity control the small numerical differences. The gross-structure reduced-mass prediction for the $3\to2$ transition is about $656.4696$ nm in vacuum.

## 12. Connections

<Ref to="physics/quantum/angular-momentum">Angular momentum</Ref> gives the spherical quantum numbers. <Ref to="physics/quantum/wave-mechanics-in-1d">Wave mechanics in one dimension</Ref> supplies the bound-state reasoning used on the radial half-line.

## Further reading

Griffiths and Schroeter derive the Coulomb radial spectrum. OpenStax compares the angular and radial probability distributions and quantum numbers. [The hydrogen atom](https://openstax.org/books/university-physics-volume-3/pages/8-1-the-hydrogen-atom)
