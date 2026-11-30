# Exercises · Central forces and orbits

### OR.1 Equal-time observations

At periapsis and apoapsis the radii are $r_p$ and $4r_p$. Find the speed ratio and the angular-speed ratio.

<details>
<summary>Solution</summary>

The radial velocity vanishes at both apses. Thus $v_p/v_a=r_a/r_p=4$ and $\dot\theta_p/\dot\theta_a=(r_a/r_p)^2=16$.

</details>

### OR.2 Areal speed

Prove that equal areas in equal times can hold even when mechanical energy changes.

<details>
<summary>Solution</summary>

A time-dependent central force has $\mathbf r\times\mathbf F=0$. Hence $h$ and $\dot A=h/2$ stay fixed. For $V(r,t)$ the energy changes at the rate $\partial_t V$.

</details>

### OR.3 Two turning points

In units $k=h=1$, find the turning radii at $\varepsilon=-3/8$.

<details>
<summary>Solution</summary>

Multiply the turning equation by $8r^2$ to obtain $3r^2-8r+4=0$. The roots are $2/3$ and $2$.

</details>

### OR.4 Stability of a circle

Find the minimum of $V_{\rm eff}$ for inverse-square gravity and its curvature.

<details>
<summary>Solution</summary>

Solve $k/r^2-h^2/r^3=0$ to obtain $r_c=h^2/k$. The second derivative there is $k/r_c^3>0$.

</details>

### OR.5 Reconstruct a conic

An observed ellipse has apses $r_p,r_a$. Recover $a,e,p$ without timing it.

<details>
<summary>Solution</summary>

The apses are $a(1\mp e)$. Add and subtract to get $a=(r_a+r_p)/2$, $e=(r_a-r_p)/(r_a+r_p)$ and $p=a(1-e^2)=2r_ar_p/(r_a+r_p)$.

</details>

### OR.6 Escape boundary

At fixed $r$, find the speed for a parabolic flyby. Which launch directions have zero angular momentum?

<details>
<summary>Solution</summary>

Set $\varepsilon=v^2/2-k/r=0$, obtaining $v=\sqrt{2k/r}$. Purely radial velocities have $h=0$, a degenerate case outside the conic derivation using angle.

</details>

### OR.7 An orbital clock

Derive how the period changes when all lengths in a bound orbit triple at fixed total mass.

<details>
<summary>Solution</summary>

Kepler III gives $T_{\rm new}/T_{\rm old}=3^{3/2}$. Equivalently the velocity scale falls as $1/\sqrt{3}$ and the path grows by three.

</details>

### OR.8 Binary mass from a telescope

A resolved binary has deprojected relative semimajor axis $a$ and period $T$. What mass information does the orbit yield?

<details>
<summary>Solution</summary>

The sum is $4\pi^2a^3/(GT^2)$. The relative orbit alone cannot separate the masses. Measuring the individual barycentric axes supplies their ratio.

</details>

### OR.9 Energy bookkeeping

Derive the split of total kinetic energy into centre-of-mass and relative terms.

<details>
<summary>Solution</summary>

Use $\mathbf v_1=\mathbf V-(m_2/M)\mathbf v$ and $\mathbf v_2=\mathbf V+(m_1/M)\mathbf v$. The cross terms cancel. The remaining terms are $M V^2/2+\mu v^2/2$.

</details>

### OR.10 Perturb the force

For acceleration $-Ar^n\hat{\mathbf r}$, derive the small radial frequency at a circle.

<details>
<summary>Solution</summary>

At $r_c$, $h^2=Ar_c^{n+3}$. Differentiate $V_{\rm eff}$ twice to get $\kappa^2=(n+3)Ar_c^{n-1}$. The circle is linearly stable for $n>-3$.

</details>

### OR.11 Closing angle

Use the preceding result to predict the angle from one apsis to the next for an isotropic spring.

<details>
<summary>Solution</summary>

For $n=1$ the radial frequency is twice the angular frequency. Half a radial cycle takes $\pi/\kappa$, giving an angular advance $\pi/2$.

</details>

### OR.12 Discrete conservation

Prove that a central kick followed by a straight drift preserves angular momentum in exact arithmetic.

<details>
<summary>Solution</summary>

Adding a multiple of $\mathbf r$ to $\mathbf v$ leaves $\mathbf r\times\mathbf v$ fixed. Adding a multiple of the updated $\mathbf v$ to $\mathbf r$ also leaves it fixed.

</details>

### OR.13 Figure-eight diagnostic

Would a small centre-of-mass error alone establish that a numerical choreography is periodic? Give a stronger test.

<details>
<summary>Solution</summary>

Internal pair forces cancel even on a nonperiodic orbit. Compare every labelled position and velocity with its initial value after the proposed period and repeat with a refined timestep.

</details>

### OR.14 Shadow experiment

A close encounter causes two simulated triples to part. Specify a control experiment and what it would establish.

<details>
<summary>Solution</summary>

Run both initial states with successively smaller steps at the same physical times. If each converges and the difference between them persists well above its numerical error, the separation is resolved over that interval. An asymptotic chaos claim requires additional evidence.

</details>
