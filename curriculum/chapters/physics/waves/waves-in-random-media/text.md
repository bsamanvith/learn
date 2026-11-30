# Waves in random media

## 1. Two descriptions of a diffuse sample

The complex field carries an amplitude and phase. A detector measures intensity proportional to squared field magnitude. Averaging many realizations can give a smooth mean intensity while individual images retain speckle. Which quantity is averaged matters. For example, an ensemble of phases can have zero mean field and positive mean intensity.

## 2. A random flight of energy

For a conserved scalar density $w$, let the coarse-grained flux be $\mathbf J=-D\nabla w$ after directional memory has decayed. Continuity then gives $\partial_t w=D\nabla^2w$. With vanishing boundary terms, integrating by parts twice gives $d\langle r^2\rangle/dt=2dD$ in $d$ dimensions for a normalized pulse. For isotropic scattering in three dimensions with transport velocity $v$ and exponential decorrelation time $\tau$, the velocity autocorrelation integral gives $D=v^2\tau/3$. Early ballistic motion, absorption, sample boundaries and coherent interference can each require a different description.

## 3. Fields execute a phasor walk

Let $E=N^{-1/2}\sum_{j=1}^N e^{i\phi_j}$ with independent phases uniform around the circle. Rotational symmetry gives $\langle E\rangle=0$. In $\langle |E|^2\rangle$ all off-diagonal terms average to zero, leaving one. For many equal weak contributions the real and imaginary components approach independent centred Gaussian variables with variance one half. A coherent background or a dominant single path changes that field distribution.

## 4. Distribution of the grains

In the circular Gaussian limit, the joint density of the field components is $\pi^{-1}\exp[-(x^2+y^2)]$. Switch to polar coordinates and set $I=x^2+y^2$. Integration over angle gives $p(I)=e^{-I}$ for $I\ge0$ in units of mean intensity. It follows by integration that the mean and standard deviation both equal one. The dimensionless speckle contrast is $C=\sqrt{\operatorname{Var}(I)}/\langle I\rangle$. This one-point law determines neither how wide each grain is nor the correlation between neighbouring pixels.

## 5. Finite path count

Count phase-cancelling terms in $\langle |E|^4\rangle$. Each of two positive phase indices must pair with a negative one, allowing two pairings of $N^2$ assignments each. The $N$ assignments with all indices equal were counted twice. Division by $N^2$ gives $2-1/N$. Consequently $C=\sqrt{1-1/N}$ for the finite equal-phasor ensemble. For a single phasor the intensity is constant even though its phase is completely random.

## 6. Average intensities

For $M$ independent exposures of equal mean, $\bar I=M^{-1}\sum I_j$ retains that mean while its variance decreases by $M$. For exponential unit-mean intensities its density is $p_M(s)=M^M s^{M-1}e^{-Ms}/(M-1)!$ for $s\ge0$. This follows by multiplying the Laplace transforms $(1+t/M)^{-1}$ for the scaled independent variables. For correlated exposures the variance contains all pairwise covariances divided by $M^2$. Averaging a stationary pattern therefore leaves its ideal contrast unchanged.

## 7. A chain with random site energies

On a finite chain with open ends use $(H\psi)_j=\psi_{j-1}+\psi_{j+1}+\epsilon_j\psi_j$, measuring energies in hopping units. In the ordered chain the normalized eigenvectors are standing sines. Independent static site offsets can instead produce modes whose envelopes decrease exponentially away from a centre. Relative amplitudes interfere across alternative scattering paths. In the infinite standard one-dimensional model generic independent site disorder localizes states even at weak disorder, although the localization length can exceed the length of an experiment.

## 8. Measure participation

For a normalized eigenvector define $P=1/\sum_j|\psi_j|^4$. Equal weights on $K$ sites give $P=K$. Cauchy–Schwarz gives $P\le L$ on $L$ sites, while $\sum p_j^2\le(\sum p_j)^2=1$ gives $P\ge1$. Compare $P$ for similar energies as length increases. Extended states have participation proportional to length. A mode localized far from both boundaries eventually has nearly length-independent participation. A single small sample or a single dim transmitted image cannot establish asymptotic localization.

## 9. Reproduce two measurements

The script draws independent phases for $24$ equal paths. With one exposure its measured contrast is $0.9740$, close to the finite-path prediction $0.9789$. With four exposures those values are $0.4860$ and $0.4895$. A separate calculation diagonalizes chains with $64$ and $128$ sites and reports median participation for ten near-zero-energy modes. In one seeded disorder sample per size with offsets uniform on $[-4,4]$, the medians are about $2.446$ and $2.593$. The ordered medians are $43.333$ and $86.000$. These small finite examples illustrate the scaling diagnostic and its sampling limitations.

## 12. Connections

<Ref to="physics/waves/interference-and-diffraction">Interference and diffraction</Ref> describes coherent field addition. <Ref to="physics/stochastic/random-walks">Random walks</Ref> provides the connection between loss of directional memory and diffusive spread.

## Further reading

Goodman derives single-point speckle statistics and contrast reduction under averaging. Anderson studies suppression of diffusion in a random lattice. [Goodman, 1976](https://opg.optica.org/josa/abstract.cfm?uri=josa-66-11-1145) · [Anderson, 1958](https://doi.org/10.1103/PhysRev.109.1492)
