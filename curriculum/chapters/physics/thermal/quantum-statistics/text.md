# Quantum statistics: Fermi–Dirac and Bose–Einstein

## 1. Identical particles in orbitals

For noninteracting identical particles label single-particle states by $j$, with energy $\epsilon_j$. A many-particle energy is $\sum_j n_j\epsilon_j$. In an occupation-number basis each allowed list of $n_j$ occurs once. Antisymmetry restricts $n_j$ to zero or one for fermions. Symmetry allows every nonnegative integer for bosons. A pair of opposite spin projections at one spatial orbital counts as two distinct single-particle states.

## 2. Grand canonical factorisation

Introduce $u_j=e^{-\beta(\epsilon_j-\mu)}$. Because number and energy add over states, the grand sum factorises as $\Xi=\prod_j\sum_{n_j}u_j^{n_j}$. For fermions the sum is $1+u_j$. For bosons it is $1/(1-u_j)$, requiring $\mu<\epsilon_0$ for a finite equilibrium system. Using $\langle n_j\rangle=u_j\,\partial\log\Xi_j/\partial u_j$ gives $1/[e^{\beta(\epsilon_j-\mu)}+1]$ for fermions and $1/[e^{\beta(\epsilon_j-\mu)}-1]$ for bosons.

## 3. Dilution and fluctuations

For $u_j\ll1$ both occupations reduce to $u_j$ to first order. Quantum statistics matters when typical states have appreciable occupancy. Differentiating the mean once more gives $\mathrm{Var}(n_j)=\langle n_j\rangle(1-\langle n_j\rangle)$ for fermions and $\langle n_j\rangle(1+\langle n_j\rangle)$ for bosons. These results refer to independent grand canonical modes and need modification when conditioning on a fixed total number.

## 4. The Fermi sphere

At zero temperature the ideal Fermi gas fills states with $\epsilon<\mu$. In a large three-dimensional periodic box each allowed wave vector occupies volume $(2\pi)^3/V$ in wave-vector space. For internal degeneracy $g$, integration over the filled sphere gives $N/V=g k_F^3/(6\pi^2)$. For a nonrelativistic dispersion $\epsilon=\hbar^2k^2/(2m)$ the top energy is $E_F=\hbar^2 k_F^2/(2m)$. Finite temperature rounds the occupation step over an energy interval of order $k_BT$.

## 5. Pressure without thermal motion of the centre of mass

Weighting the sphere integral by $\epsilon(k)$ gives $U/N=3E_F/5$ since the integrals contain $k^4$ and $k^2$, respectively. At fixed $N$, $U\propto V^{-2/3}$, so $P=-\partial U/\partial V=2U/(3V)$. Compression raises the momentum scale of the occupied orbitals even at zero temperature. Electron degeneracy pressure contributes to white-dwarf support. Relativistic dispersion changes the pressure law at sufficiently high density.

## 6. Capacity of Bose excited states

Set the uniform gas ground energy to zero and let $\mu$ approach zero from below. The excited density in three dimensions tends to $n_{\rm ex}=g\int d^3k/(2\pi)^3[\exp(\beta\hbar^2 k^2/2m)-1]^{-1}$. Expand the denominator as a sum of exponentials and integrate each Gaussian to obtain $n_{\rm ex}=g\,\zeta(3/2)/\lambda_T^3$, where $\lambda_T=\sqrt{2\pi\hbar^2/(mk_BT)}$. The sum converges. A separate ground-state term is essential once the imposed density exceeds this value.

## 7. Condensed fraction and dimensional limits

At fixed uniform density the saturation condition defines $T_c$. Below it the excited density scales as $T^{3/2}$ and $N_0/N=1-(T/T_c)^{3/2}$ in the ideal thermodynamic limit. For quadratic dispersion in $d$ dimensions the small-$k$ excited integral behaves as $\int k^{d-3}dk$. It diverges in one and two dimensions, so the same uniform ideal-gas saturation argument fails there. Traps can change the density of states, and finite samples round true singularities.

## 8. The finite trap in the figure

In a three-dimensional isotropic harmonic trap count energies from the ground level. Shell $n$ has energy $n\hbar\omega$ and degeneracy $g_n=(n+1)(n+2)/2$, the number of triples of nonnegative integers summing to $n$. We retain shells zero through 36 and one internal spin state. Given mean total 50, solve $\sum_n g_n\langle n_{\rm orbital}\rangle=50$ by bisection in $\mu$ at each temperature. This explicit finite spectrum is a comparison experiment. Its temperature dependence differs from the uniform bulk gas.

## 9. Reproduce the populations

With $k_BT/(\hbar\omega)=1.5$, the simulation finds ground occupation $40.1488$ for bosons and $0.9402$ for fermions. The corresponding chemical potentials in units of $\hbar\omega$ are $-0.03690$ and $4.13256$. Check the sum of the bars before interpreting their heights. Extending the cutoff in the script tests sensitivity to omitted excited shells; restricting the sum to one state per shell would instead change the physical model.

## 12. Connections

<Ref to="physics/thermal/ensembles">Ensembles</Ref> explains how a chemical potential fixes the average particle number. <Ref to="physics/quantum/identical-particles">Identical particles</Ref> supplies the exchange symmetry behind occupation counting.

## Further reading

Schroeder, *An Introduction to Thermal Physics*, chapter 7, develops ideal quantum gases. Tong derives the continuum Fermi and Bose results and discusses white dwarfs in chapter 3 of his [Statistical Physics lecture notes](https://davidtong.org/teaching/statistical-physics/).
