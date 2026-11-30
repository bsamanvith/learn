# Central forces and orbits

## 1. Reading a comet’s clock

Photograph a comet once a night. Around perihelion its successive positions are far apart. Far from the Sun the points crowd together. Draw two radii from the Sun to consecutive positions and include the intervening arc. These sectors all have the same area if solar gravity is the only force. Even a different radial force would keep that clock running. The ellipse carries extra information about how gravity depends on distance.

Use an inertial frame, point masses and Newtonian gravity throughout, except for the explicitly identified precession correction below. Write $k$ for the gravitational parameter, $\varepsilon$ for energy per unit mass, and $h$ for specific angular momentum. For an isolated pair the unit mass in these definitions is the reduced mass.

## 2. The area theorem

**Theorem.** A body under a central acceleration sweeps equal areas in equal times about the force centre. If its angular momentum is nonzero, it moves in a fixed plane.

**Proof.** Differentiate $\mathbf h=\mathbf r\times\dot{\mathbf r}$. The term $\dot{\mathbf r}\times\dot{\mathbf r}$ vanishes. The other term, $\mathbf r\times\ddot{\mathbf r}$, vanishes because the acceleration is radial. Thus $\mathbf h$ is fixed and $\mathbf r$ always lies in its perpendicular plane. Orient polar angle in the direction of motion. The limiting area of the triangle spanned by $\mathbf r$ and $\dot{\mathbf r}\,dt$ yields

$$
\dot A=\tfrac12|\mathbf r\times\dot{\mathbf r}|=\tfrac12 r^2\dot\theta=h/2.
$$

A purely radial trajectory has zero swept area. For $h>0$, $\theta$ increases monotonically until the trajectory ends, so we can later use angle as our independent variable.

## 3. How to read an effective potential

In a time-independent specific potential $V(r)$, write the kinetic energy as the sum of radial and transverse terms. Substituting $\dot\theta=h/r^2$ gives

$$
\varepsilon=\tfrac12\dot r^2+V_{\rm eff}(r),\qquad
V_{\rm eff}(r)=V(r)+\frac{h^2}{2r^2}.
$$

The inequality $V_{\rm eff}\leq\varepsilon$ gives the accessible radii. At an ordinary turning point the radial speed reaches zero while the transverse speed is $h/r$. For gravity, $V=-k/r$ with $k>0$ and zero potential at infinity. The angular term dominates near zero when $h>0$. The potential rises to zero from below at infinity. Hence energies between the minimum and zero have two turning points. Nonnegative energies allow escape.

A circular orbit sits at $V'_{\rm eff}=0$ with zero radial speed. Solving gives $r_c=h^2/k$. The curvature $V''_{\rm eff}(r_c)=k/r_c^3$ is positive, so small radial displacements oscillate. The minimum energy is $-k^2/(2h^2)$.

## 4. Why the orbit is a conic

**Theorem.** For inverse-square attraction and $h>0$, the orbit is a conic with the force centre at a focus.

**Proof.** Put $u=1/r$ and denote differentiation in $\theta$ by a prime. Since $\dot\theta=hu^2$, the radial velocity is $\dot r=-hu'$. Newton’s radial equation $\ddot r-r\dot\theta^2=-k/r^2$ reduces to

$$
-h^2u^2(u''+u)=-ku^2.
$$

Solve the constant-forcing oscillator and choose the direction of closest approach as $\theta=0$. Then

$$
r=\frac{p}{1+e\cos\theta},\qquad p=\frac{h^2}{k}.
$$

This is the focus-based polar equation of a conic. Substituting $u$ and $u'$ into $\varepsilon=h^2[(u')^2+u^2]/2-ku$ gives $e^2=1+2\varepsilon h^2/k^2$. The circle has $e=0$. Negative energy gives an ellipse, zero energy a parabola, and positive energy a hyperbola on the branch where $r>0$.

## 5. What determines the year?

For an ellipse the extreme radii are $p/(1+e)$ and $p/(1-e)$. Their average is the semimajor axis $a=p/(1-e^2)$. Thus $\varepsilon=-k/(2a)$, and the semiminor axis is $b=a\sqrt{1-e^2}$. It follows that $h^2=kb^2/a$. Divide the full area by the constant areal speed to obtain Kepler’s period theorem,

$$
T=\frac{2\pi ab}{h},\qquad T^2=\frac{4\pi^2a^3}{k}.
$$

In the accompanying simulation with $k=a=1$ and $e=0.6$, radius ranges from $0.400$ to $1.600$ while speed falls from $2.000$ to $0.500$. Each tenth of a period sweeps $0.25133$ area units. With $a=2.500$ the measured period is $24.8365$ and $T^2/a^3=39.4784$. A fit of the conic alone would miss the timing test.

## 6. From two stars to one separation

Set $M=m_1+m_2$, $\mu=m_1m_2/M$, $\mathbf r=\mathbf r_2-\mathbf r_1$ and $\mathbf R=(m_1\mathbf r_1+m_2\mathbf r_2)/M$. Adding Newton’s equations gives $M\ddot{\mathbf R}=0$. Subtracting the accelerations gives

$$
\ddot{\mathbf r}=-GM\,\frac{\mathbf r}{r^3}.
$$

In the centre-of-mass frame the individual positions are $-(m_2/M)\mathbf r$ and $(m_1/M)\mathbf r$. Each ellipse has the same eccentricity and period. Kepler’s third law uses their **relative** semimajor axis, the sum of their individual semimajor axes. Multiplying the specific energy by $\mu$ recovers internal orbital energy with potential $-Gm_1m_2/r$.

At the Earth–Moon separation used in the simulation, the barycentre is $4{,}668$ km from Earth's centre. Using both masses predicts a lunar period of $27.29$ days. The analogous Sun–Jupiter calculation puts their pair barycentre at $1.067$ solar radii for the separation used.

## 7. When the apses shift

Let the radial acceleration be $-Ar^n$ with $A>0$. A circle obeys $\Omega^2=Ar_c^{n-1}$. Linearising the radial acceleration at fixed $h$ gives a squared radial frequency $\kappa^2=(n+3)\Omega^2$. For $n>-3$, the angle from minimum to maximum radius tends to $\pi\Omega/\kappa=\pi/\sqrt{n+3}$ as eccentricity tends to zero. With $n=-2.3$ the small-oscillation prediction is $215.14^\circ$, and the perturbed orbit in the simulation gives $215.20^\circ$. Its direction of closest approach changes on successive revolutions.

Mercury offers a different perturbation. The leading weak-field relativistic correction adds $3ku^2/c^2$ to the right of $u''+u=1/p$. Insert the unperturbed conic into this small term. Its resonant cosine component is $6ke\cos\theta/(c^2p^2)$, producing a term proportional to $\theta\sin\theta$. Expanding a slightly slower cosine in angle then gives an advance $6\pi k/(c^2p)$ per orbit. The supplied Mercury parameters give $43.0$ arcseconds per century for this contribution.

## 8. A third star breaks the two-body reduction

The acceleration of a relative coordinate in a triple includes the difference of the third star’s accelerations on the first two. It need not point along their separation. Total momentum, angular momentum and energy still obey their conservation laws, but they no longer specify a separate conic for each pair.

Special initial conditions admit periodic solutions. In the equal-mass figure eight, the three bodies follow one curve in succession. Other triples undergo repeated close encounters. In the numerical Pythagorean example, shifting one coordinate by $10^{-9}$ gives a largest coordinate difference of roughly $10^{-1}$ at $t=60$. This compares two finite-time integrations. A quantitative prediction through close encounters also needs a step-refinement study.

## 9. Reproduce the measurements

Run the chapter’s Python script in the **Playground** tab with NumPy. Its leapfrog update alternates radial velocity kicks with straight position drifts. A kick leaves $\mathbf r\times\mathbf v$ unchanged because it is parallel to $\mathbf r$. A drift preserves the same product because the displacement is parallel to $\mathbf v$. This explains the near-roundoff variation in $h$ even though the computed trajectory departs slightly from its exact ellipse.

For a timing test, bracket an upward crossing of the horizontal axis and interpolate between the two sample times. Halve the step while holding the physical observation interval fixed. For the Pythagorean triple, the script already shrinks its step in close encounters according to the local gravitational time scale $r^{3/2}$ in its chosen units. Refine its step factor too before assigning significant figures to late positions.

## 12. Connections

<Ref to="physics/mechanics/energy-and-momentum">Energy and momentum</Ref> supplies the conserved energy and uniform centre-of-mass motion used to reduce the pair. <Ref to="math/ode/odes-and-flows">ODEs and flows</Ref> explains how changing the independent variable can turn a trajectory problem into a solvable linear equation. For a related symmetry argument, see <a href="/physics/analytical/noether/">Noether’s theorem</a>.

## Further reading

Morin, *Introduction to Classical Mechanics*, develops the effective radial problem. Curtis, *Orbital Mechanics for Engineering Students*, chapter 2, treats the two-body equations. For the existence proof behind the figure-eight playground, see [Chenciner and Montgomery, *Annals of Mathematics*](https://annals.math.princeton.edu/articles/12364).
