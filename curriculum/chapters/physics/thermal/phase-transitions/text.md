# Phase transitions and critical phenomena

## 1. What counts as a transition

For a finite system with finitely many configurations and bounded energies the partition function is a finite sum of positive analytic weights at finite temperature. Consequently its logarithm is analytic there. A sharp bulk transition is possible when an unbounded sequence of systems approaches a limit in which that analyticity fails. Finite samples still show rounded signatures such as peaks in response functions.

## 2. Symmetry and the order of limits

Write $m=N^{-1}\sum_i s_i$. Reversing all spins at zero field pairs every configuration with another of equal weight and opposite $m$. Hence $\langle m\rangle=0$ in a finite symmetric ensemble. Spontaneous magnetisation probes $\lim_{h\to0^+}\lim_{N\to\infty}\langle m\rangle_h$. A small positive field selects one ordered phase before it is removed. A histogram of $m$ or the average of $|m|$ is informative in a finite sample.

## 3. A local expansion

Near a scalar symmetry-breaking transition model the uniform free-energy density by $f(m)=rm^2/2+bm^4/4+cm^6/6-hm$, with $c>0$. At zero field spin reversal excludes odd powers. The coefficient $r$ usually crosses zero approximately linearly in temperature. This is a coarse-grained ansatz for uniform states. Spatial fluctuations, additional order parameters and cubic invariants allowed by other symmetries can change its predictions.

## 4. A continuous onset

For $b>0,h=0$, stationarity requires $m(r+bm^2+cm^4)=0$. At $r>0$ the origin is the unique minimum. Just below zero a positive solution for $m^2$ emerges with $m^2=-r/b+O(r^2)$. The symmetry-related minima approach the origin continuously. Defining $m\sim(-r)^\beta$ gives the Landau exponent $\beta=1/2$. Here $\beta$ labels a critical exponent, independently of the notation for inverse temperature elsewhere.

## 5. A discontinuous onset

For $b<0$ positive roots of $r+by+cy^2=0$, $y=m^2$, can exist even at $r>0$. At coexistence require $f(m)=f(0)$ as well as stationarity. Substituting $r=-by-cy^2$ gives $0=-by^2/4-cy^3/3$. Thus $y=-3b/(4c)$ and $r=3b^2/(16c)$. The order parameter jumps at this positive $r$. Disappearance of the outer pair instead occurs at the discriminant threshold $r=b^2/(4c)$, while the central minimum loses stability at zero.

## 6. Response exponents

A weak field satisfies $h=rm+bm^3+cm^5$. Above a continuous transition implicit differentiation at $m=0$ gives $\chi=\partial m/\partial h=1/r$, or $\gamma=1$. On the critical isotherm with $b>0$, $h\simeq bm^3$ gives $\delta=3$. Setting $b=0$ as well as $r=0$ changes the leading nonlinearity to fifth order. Approaching along $b=0$ from $r<0$ gives $m=(-r/c)^{1/4}$, the uniform tricritical prediction.

## 7. Correlations have a length

Allow $m$ to vary in space and add $\kappa|\nabla m|^2/2$ with $\kappa>0$. In the Gaussian disordered regime the small-amplitude response at wave vector $q$ is proportional to $1/(r+\kappa q^2)$. This defines a length $\xi=\sqrt{\kappa/r}$ and predicts $\nu=1/2$. Near a critical point correlations over many microscopic lengths can invalidate the uniform calculation. A finite sample of linear size $L$ rounds the bulk singularity once $\xi$ approaches $L$.

## 8. Why materials can share exponents

Coarse-graining suppresses short-distance distinctions if the associated couplings decay under changes of scale. Systems approaching the same critical fixed point share its exponent spectrum, even when their critical temperatures or amplitudes differ. Dimension, range of interactions, and order-parameter symmetry help determine the class. A liquid–gas density difference can play the role of a scalar order parameter near its critical endpoint.

## 9. Test coexistence numerically

The NumPy model uses $c=1$ and solves the stationary polynomial in $y=m^2$. For $b=-1,r=0.1875$, the origin and $m=\pm0.866025$ have equal minimal energy. At $r=0.22$ the global minimum is the origin while the outer solutions persist. The script also approaches the continuous transition with $b=1$ and checks that $m/\sqrt{|r|}$ tends to one. A grid search alone can miss the exact degeneracy between off-grid minima.

## 12. Connections

<Ref to="physics/thermal/partition-functions">Partition functions</Ref> turn state weights into free energy. <Ref to="physics/thermal/mean-field">Mean-field theory</Ref> provides a microscopic approximation whose expansion gives a Landau polynomial.

## Further reading

David Tong, *Statistical Physics*, chapter 5, treats coexistence, the Ising model and Landau theory. His *Statistical Field Theory*, chapters 1–3, develops the fluctuation and scaling arguments. [Lecture notes](https://davidtong.org/teaching/statistical-field-theory/)
