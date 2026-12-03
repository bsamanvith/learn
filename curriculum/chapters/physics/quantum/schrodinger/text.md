# The Schrödinger equation

## 1. Specify a state and a generator

For a particle of mass $m$ in a real local potential, the coordinate Hamiltonian is $H=-\hbar^2\partial_x^2/(2m)+V(x,t)$. Schrödinger evolution obeys $i\hbar\partial_t\psi=H\psi$. Initial data and the operator domain, including boundary conditions, are part of the problem. Multiplying a solution by a constant phase preserves its measurement predictions.

## 2. Prove norm conservation

For two evolving states $u,v$, differentiation gives $d\langle u,v\rangle/dt=(i/\hbar)(\langle Hu,v\rangle-\langle u,Hv\rangle)=0$ for a self-adjoint generator on its domain. For constant $H$, differentiating $U(t)=e^{-iHt/\hbar}$ gives the evolution equation and $U^\dagger U=I$. For time-dependent Hamiltonians the propagator is time ordered when Hamiltonians at distinct times fail to commute.

## 3. Local conservation

Subtract the complex-conjugate equation multiplied by $\psi$ from the equation multiplied by $\psi^*$. The real potential cancels, giving $\partial_t|\psi|^2+\partial_xj=0$, where $j=(\hbar/m)\operatorname{Im}(\psi^*\partial_x\psi)$. The rate of change of probability in an interval is current entering minus current leaving. In a stationary circulating state the density can be constant despite nonzero constant current.

## 4. Separate variables

For time-independent $V$, assume $\psi=u(x)T(t)$. Dividing the equation by $uT$ separates a time-only quantity from a position-only quantity, each equal to a constant $E$. Thus $Hu=Eu$ and $T=e^{-iEt/\hbar}$ up to normalization. Expanding initial data in energy eigenstates gives $\psi(t)=\sum_n c_nu_ne^{-iE_nt/\hbar}$ for a discrete spectrum. Differences $E_n-E_k$ govern the observable interference frequencies.

## 5. Quantise an infinite well

For walls at zero and $L$, set $u(0)=u(L)=0$. The interior positive-energy solution is a sine and cosine combination. The left wall removes the cosine and the right requires $k=n\pi/L$. The zero-energy linear solution also vanishes identically under both conditions. Hence $u_n=\sqrt{2/L}\sin(n\pi x/L)$ and $E_n=\hbar^2 n^2\pi^2/(2mL^2)$ for positive integers $n$. The eigenfunctions are orthonormal by sine orthogonality.

## 6. Calculate a moving mean

Write $y=x/L$, $f_n(y)=\sqrt2\sin(n\pi y)$ and $\psi\sqrt L=\sqrt p f_1+\sqrt{1-p}e^{-i\phi}f_2$ after removing a global phase. The phase is $(E_2-E_1)t/\hbar$ for a real initial superposition. Each diagonal position mean is one half. Product-to-sum integration gives $\int_0^1 y f_1f_2\,dy=-16/(9\pi^2)$, so $\langle y\rangle=1/2-32\sqrt{p(1-p)}\cos\phi/(9\pi^2)$. At equal weights it moves from $0.31987$ to $0.68013$ over a half turn. Integrating the numerical density verifies both values.

## 7. A different ladder

For the harmonic oscillator put $q=\sqrt{m\omega/\hbar}\,x$ and $a=(q+\partial_q)/\sqrt2$. Using $[\partial_q,q]=1$ gives $H=\hbar\omega(a^\dagger a+1/2)$ and $[a,a^\dagger]=1$. Lowering decreases energy by $\hbar\omega$ with a nonnegative squared norm. The normalizable bottom state satisfies $a\psi_0=0$, yielding a Gaussian. Raising builds energies $\hbar\omega(n+1/2)$.

## 8. Through a finite barrier

In a rectangular barrier of height $V_0>E>0$, $\psi''=\kappa^2\psi$ with $\kappa=\sqrt{2m(V_0-E)}/\hbar$. For equal free potentials on both sides, continuity of $\psi$ and $\psi'$ at both faces gives $T=[1+V_0^2\sinh^2(\kappa a)/(4E(V_0-E))]^{-1}$ for width $a$. The thick-barrier limit therefore gives $T\propto e^{-2\kappa a}$. The stationary transmitted particle has the incident energy. Exponential decay alone does not determine the matching prefactor.

## 9. Test the evolution

The companion program sums the two complex box modes on a position grid and integrates their probability to test normalization and mean position. At an intermediate quarter period the relative phase produces finite current even when the interference term in the density vanishes. Current vanishes at the endpoints because both modes vanish there. A measurement that distinguishes and then forgets the two modes removes the relative coherence and this moving mean.

## 12. Connections

<Ref to="physics/quantum/operators-and-measurement">Operators and measurement</Ref> identifies the Hamiltonian as the energy observable. <Ref to="math/ode/pde-basics">PDE basics</Ref> develops separation of variables. <Ref to="physics/mechanics/oscillators">Classical oscillators</Ref> gives the frequency scale in the quantum ladder.

## Further reading

Griffiths and Schroeter solve the standard wells and hydrogen atom. The MIT course treats probability flow, stationary states and confinement. [MIT 8.04](https://ocw.mit.edu/courses/8-04-quantum-physics-i-spring-2016/)
