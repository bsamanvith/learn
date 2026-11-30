# Path integrals

## 1. Insert intermediate alternatives

For a basis $\{|j\rangle\}$ and $N$ intervals of duration $\epsilon$, insert $I=\sum_j|j\rangle\langle j|$ between factors of the evolution operator. Matrix multiplication gives $\langle b|U^N|a\rangle=\sum_{j_1,\ldots,j_{N-1}}U_{bj_{N-1}}\cdots U_{j_1a}$. Each term is a history, with its intermediate alternatives unobserved. Continuous coordinates replace each intermediate sum with an integral.

## 2. A solvable transfer matrix

For $H=\hbar\omega X$ on two sites, $X^2=I$ separates the power series into its even and odd terms. Thus $U(\epsilon)=I\cos(\omega\epsilon)-iX\sin(\omega\epsilon)$. Starting on the left, a stay contributes $c=\cos(\theta/N)$ and a flip contributes $s=-i\sin(\theta/N)$, where $\theta=\omega N\epsilon$. Returning paths have even flip counts and transfer paths have odd counts.

## 3. Sum before squaring

There are $\binom Nk$ histories with exactly $k$ flips. Their combined contribution is $\binom Nk c^{N-k}s^k$. The even sum is $[(c+s)^N+(c-s)^N]/2=\cos\theta$. The odd sum is $[(c+s)^N-(c-s)^N]/2=-i\sin\theta$. The probabilities sum to unity. At $\theta=\pi/2$, return has zero amplitude even though its no-flip history generally has nonzero amplitude. An actual measurement at each intermediate time removes interference between histories with different records.

## 4. Move to a continuous coordinate

For $H=p^2/(2m)+V(x)$, approximate one short step by kinetic and potential factors. The product formula converges under appropriate operator-domain and potential assumptions. A momentum resolution of the identity and a Gaussian integral give the free kernel $K_0(x',x;\epsilon)=\sqrt{m/(2\pi i\hbar\epsilon)}\,\exp[im(x'-x)^2/(2\hbar\epsilon)]$. Treat the oscillatory integral with the usual convergence prescription.

## 5. What the formal measure means

Multiply the free kernels and potential factors $\exp[-i\epsilon V(x_j)/\hbar]$ and integrate over all interior coordinates. Their product phase contains the discretised action $\sum_j[m(x_{j+1}-x_j)^2/(2\epsilon)-\epsilon V(x_j)]$. The factors of $\epsilon^{-1/2}$ from the free kernels are part of the measure. The continuum notation $\int \mathcal D x\, e^{iS[x]/\hbar}$ abbreviates such a prescribed limit. A real-time complex amplitude cannot be sampled as an ordinary positive probability density.

## 6. Stationary action

Vary $S=\int L(x,\dot x,t)\,dt$ along $x+\eta$ with fixed endpoints. Integration by parts makes the first variation $\int [\partial_x L-d(\partial_{\dot x}L)/dt]\eta\,dt$. It vanishes for arbitrary smooth interior variations precisely on Euler–Lagrange solutions. In a stationary-phase approximation small variations near each isolated, nondegenerate classical solution produce no linear phase change. Contributions from multiple classical paths can still interfere.

## 7. When the approximation needs care

Away from a stationary point of a smooth phase, integration by parts in an oscillatory integral suppresses the interior contribution as $\hbar$ decreases, given a smooth amplitude and controlled boundaries. Near a stationary point the quadratic term sets the width and phase of its leading contribution. Coalescing stationary points, boundaries and flat directions require a different approximation. Even in a free-particle propagator, all fluctuations about the straight path contribute to the prefactor.

## 8. Imaginary time and diffusion

Set $t=-i\tau$ with $\tau>0$. Evolution becomes $e^{-\tau H/\hbar}$ and the scalar kernel obeys $\partial_\tau K=(\hbar/2m)\partial_x^2K-(V/\hbar)K$. The free kernel is a normalized Gaussian with variance $\hbar\tau/m$. A potential introduces a path-dependent weighting by $\exp[-\int V\,d\tau/\hbar]$. The resulting kernel generally does not conserve total probability mass. For sign-changing or complex weights in more general systems the positive scalar picture needs revision.

## 9. Read the propagator as a spectrum

Insert energy eigenstates into the imaginary-time kernel. Each energy $E_n$ has factor $e^{-\tau E_n/\hbar}$. Relative to a ground component, an excited level is suppressed by $e^{-\tau(E_n-E_0)/\hbar}$. Normalized long-time evolution therefore filters a unique ground state when the initial overlap is nonzero and there is a gap. The finite-temperature trace follows on setting $\tau=\hbar/(k_BT)$ and identifying the initial and final coordinates.

## 12. Connections

<Ref to="physics/quantum/schrodinger">Schrödinger evolution</Ref> supplies the propagator and <Ref to="physics/analytical/least-action">stationary action</Ref> determines its semiclassical paths. Euclidean path weights connect to <a href="/physics/stochastic/time-reversal/">stochastic path measures</a>.

## Further reading

Feynman develops propagation by summing space-time histories and derives the Schrödinger equation from a short-time kernel. [Original paper](https://doi.org/10.1103/RevModPhys.20.367)
