# The quantum harmonic oscillator

## 1. Scale a quadratic trap

Near a stable smooth one-dimensional potential minimum the leading nonconstant term is quadratic, $V(x)\simeq m\omega^2x^2/2$ after choosing the origin and energy zero. Define $q=x/\ell$ and $p=\ell p_x/\hbar$ with $\ell=\sqrt{\hbar/(m\omega)}$. The dimensionless commutator is $[q,p]=i$, and $H=\hbar\omega(p^2+q^2)/2$. Higher potential terms limit the oscillator description for large displacements.

## 2. Factor the energy

Let $a=(q+ip)/\sqrt2$ and $a^\dagger=(q-ip)/\sqrt2$. Expanding and using the commutator gives $[a,a^\dagger]=1$ and $a^\dagger a=(q^2+p^2-1)/2$. Hence $H=\hbar\omega(N+1/2)$ with $N=a^\dagger a$. For any state in its domain $\langle N\rangle=\|a\psi\|^2\ge0$, a direct lower bound on energy.

## 3. Prove the ladder

The identities $[N,a]=-a$ and $[N,a^\dagger]=a^\dagger$ follow by expanding products. Lowering a normalized $N$ eigenstate of eigenvalue $\nu$ therefore gives eigenvalue $\nu-1$ if the result is nonzero, with squared norm $\nu$. Continued lowering must reach zero to avoid a negative norm. Thus $\nu$ is a nonnegative integer. Raising gives $a^\dagger|n\rangle=\sqrt{n+1}|n+1\rangle$ with a conventional phase choice, and all successive rungs are separated by $\hbar\omega$.

## 4. Solve for the vacuum

In the coordinate representation $p=-i\,d/dq$. The ground equation $a\psi_0=0$ reads $d\psi_0/dq=-q\psi_0$. Normalization fixes $\psi_0(q)=\pi^{-1/4}e^{-q^2/2}$ up to a phase. Applying $a^\dagger$ repeatedly gives Hermite polynomials multiplying this Gaussian. These Hermite functions form a complete basis for square-integrable states on the line.

## 5. Why the zero-point energy remains

In the ground state $\langle q^2\rangle=\langle p^2\rangle=1/2$. The dimensional spreads obey $\sigma_x\sigma_{p_x}=\hbar/2$. An independent energy bound follows from $\langle q^2+p^2\rangle\ge\sigma_q^2+\sigma_p^2\ge2\sigma_q\sigma_p\ge1$. It is attained by the centered minimum-uncertainty Gaussian. The lowest energy is $\hbar\omega/2$ even though both mean position and mean momentum vanish.

## 6. Construct a coherent state

Solve $a|\alpha\rangle=\alpha|\alpha\rangle$ by expanding in number eigenstates. The coefficients obey $c_{n+1}\sqrt{n+1}=\alpha c_n$, yielding $c_n=e^{-|\alpha|^2/2}\alpha^n/\sqrt{n!}$ after normalization. Occupation thus has a Poisson distribution of mean and variance $|\alpha|^2$. The mean energy is $\hbar\omega(|\alpha|^2+1/2)$.

## 7. Evolve the packet

Time evolution multiplies $c_n$ by $e^{-i\omega t(n+1/2)}$. The resulting state is $|\alpha e^{-i\omega t}\rangle$ times a global phase. Since $q=(a+a^\dagger)/\sqrt2$ and $p=(a-a^\dagger)/(i\sqrt2)$, their means are $\sqrt2$ times the real and imaginary parts of that evolving amplitude. They obey the same linear equation as a classical oscillator. The free evolution leaves all number probabilities unchanged.

## 8. A moving density

For a coherent state the position density is $\pi^{-1/2}\exp[-(q-\sqrt2\operatorname{Re}\alpha)^2]$. The phase gradient of the wavefunction carries the mean momentum. The position and momentum variances stay at one half in the chosen units. At initial real $\alpha=1$, the mean energy is $1.5\hbar\omega$. One quarter period later the mean position vanishes while mean momentum is negative. The number distribution alone cannot distinguish those phases.

## 9. Check a truncated calculation

An exact oscillator has infinitely many rungs. A finite number-basis matrix omits transitions past its highest rung and cannot obey the canonical commutator everywhere because a finite commutator has zero trace. The script uses a cutoff well above the populated tail and checks the ladder residual, normalization and both variances. Raising the displacement without increasing the basis eventually invalidates that numerical approximation.

## 12. Connections

<Ref to="physics/quantum/operators-and-measurement">Operators and measurement</Ref> supplies commutators and moments. <Ref to="physics/mechanics/oscillators">Classical oscillators</Ref> supplies the trajectory followed by the coherent-state center.

## Further reading

Griffiths and Schroeter solve the oscillator in one dimension. Glauber develops the coherent-state description of quantized modes. [Coherent states](https://doi.org/10.1103/PhysRev.131.2766)
